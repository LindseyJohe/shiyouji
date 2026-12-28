#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["mapbox-vector-tile>=2.1,<3", "shapely>=2,<3"]
# ///
"""Generate street plates and source notes. uv run tools/streets.py [inspect]"""

import hashlib
import html
import json
import subprocess
import sys
import tempfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from math import (
    asinh,
    atan,
    atan2,
    cos,
    degrees,
    floor,
    pi,
    radians,
    sin,
    sinh,
    sqrt,
    tan,
)
from pathlib import Path
from xml.etree import ElementTree

import mapbox_vector_tile as mvt
import shapely.geometry as g
from shapely.affinity import scale, translate
from shapely.ops import unary_union


def gcj(lon, lat):
    x, y = lon - 105, lat - 35
    t = 2 / 3 * (20 * sin(x * 6 * pi) + 20 * sin(x * 2 * pi))
    a = (
        -100
        + 2 * x
        + 3 * y
        + 0.2 * y * y
        + 0.1 * x * y
        + 0.2 * sqrt(abs(x))
        + t
        + 2
        / 3
        * (20 * sin(pi * y) + 40 * sin(pi * y / 3) + 160 * sin(pi * y / 12) + 320 * sin(pi * y / 30))
    )
    b = (
        300
        + x
        + 2 * y
        + 0.1 * x * x
        + 0.1 * x * y
        + 0.1 * sqrt(abs(x))
        + t
        + 2
        / 3
        * (20 * sin(pi * x) + 40 * sin(pi * x / 3) + 150 * sin(pi * x / 12) + 300 * sin(pi * x / 30))
    )
    q = 1 - 0.00669342162296594323 * sin(radians(lat)) ** 2
    return lon + b * 180 * sqrt(q) / (6378245 * cos(radians(lat)) * pi), lat + a * 180 * q**1.5 / (
        6378245 * (1 - 0.00669342162296594323) * pi
    )


def wgs(lx, ly):
    lon, lat = lx, ly
    for _ in range(5):
        x, y = gcj(lon, lat)
        lon, lat = lon + lx - x, lat + ly - y
    return lon, lat


data = [
    ("aozao", "奥灶馆", "亭林路一五五号", 120.955401, 31.385617, "B020001ORI", 860, ""),
    ("fuchun", "富春茶社", "得胜桥三十五号", 119.442174, 32.390616, "B0FFFEIFQ7", 860, ""),
    ("louwai", "楼外楼", "孤山路三十号", 120.140723, 30.250209, "B023B09325", 860, ""),
    (
        "erquan",
        "天下第二泉",
        "惠山泉",
        120.26518,
        31.58119,
        "https://zh.wikipedia.org/wiki/天下第二泉",
        960,
        "红点标惠山泉庭院一带。万卷楼在泉旁，未实测楼门。",
    ),
    (
        "xingfu",
        "兴福禅寺",
        "寺路街一带",
        120.719788,
        31.666049,
        "B020007KUZ",
        1100,
        "以兴福禅寺为参照，面馆在寺旁。红点为寺院，未定位面馆门口。",
    ),
    ("lianhu", "莲湖糕团店", "贡院西街廿四号", 118.789581, 32.021032, "B0019072AN", 860, ""),
    ("cu", "醋文化博物馆", "恒顺大道六十六号", 119.479624, 32.102326, "B01FF023AH", 1800, ""),
    ("gongcha", "大唐贡茶院", "顾渚村", 119.806622, 31.128766, "B023C0P2L4", 2100, ""),
    (
        "fengmen",
        "葑门横街",
        "河边市集",
        120.647640,
        31.298894,
        "BZAGQU00D0",
        1120,
        "红点取葑门横街的道路参考位置。各摊铺沿街分布。",
    ),
    (
        "dongshan",
        "江南茶文化博物馆",
        "碧螺景区",
        120.387464,
        31.059769,
        "B0200166PP",
        2000,
        "红点示意茶博馆一带。另有资料记作环山路1号，请按景区和馆名寻访。",
    ),
    (
        "qianyuan",
        "乾元村",
        "宜兴太华镇",
        119.5555,
        31.17346,
        "https://geographic.org/streetview/china/zh/jiangsu/wuxi/yixing/taihua.html",
        7600,
        "虚圈大致标示乾元村一带。村庄参考坐标存在偏差，茶场入口未核。",
    ),
    (
        "tao",
        "水蜜桃市场",
        "路口西南侧",
        120.155214794,
        31.610796352,
        "https://m.thepaper.cn/newsDetail_forward_33274743",
        1880,
        "红点标桃溪路与锡西大道的交叉口。市场在路口西南侧，未实测入口。",
    ),
    ("sanshui", "三水湾菜场", "东塔路", 120.775832, 30.758062, "B023D01EHH", 1150, ""),
]

W, H = 480, 300
src = "https://tiles.openfreemap.org/planet/20261214_190122_pt/14/"
cache = Path(tempfile.gettempdir()) / "atlas-streets-20261214"
cache.mkdir(exist_ok=True)


def tile_coords(lon, lat):
    return ((lon + 180) / 360 * 16384, (1 - asinh(tan(radians(lat))) / pi) * 8192)


def latlon(tx, ty):
    return tx * 360 / 16384 - 180, degrees(atan(sinh(pi * (1 - ty / 8192))))


class View:
    def __init__(self, record):
        self.id, self.name, self.loc, lx, ly, u, width, self.note = record
        self.coordinate = f"{lx}, {ly}"
        self.src = "https://ditu.amap.com/place/" + u if u.startswith("B") else u
        self.lon, self.lat = wgs(lx, ly) if u.startswith("B") else (lx, ly)
        self.tx, self.ty = tile_coords(self.lon, self.lat)
        self.mppu = 40075016.686 * cos(radians(self.lat)) / 16384 / 4096
        self.scale = self.mppu * W / width
        self.width = width
        self.features = defaultdict(list)
        self.tiles = [
            (i, j)
            for i in range(
                floor(self.tx - (W / 2 + 18) / self.scale / 4096),
                floor(self.tx + (W / 2 + 18) / self.scale / 4096) + 1,
            )
            for j in range(
                floor(self.ty - (H / 2 + 18) / self.scale / 4096),
                floor(self.ty + (H / 2 + 18) / self.scale / 4096) + 1,
            )
        ]

    def read(self):
        for i, j in self.tiles:
            tile = tiles[(i, j)]
            x0, y0 = (self.tx - i) * 4096 - W / 2 / self.scale, (self.ty - j) * 4096 - H / 2 / self.scale
            area = g.box(
                x0 - 12 / self.scale,
                y0 - 12 / self.scale,
                x0 + (W + 12) / self.scale,
                y0 + (H + 12) / self.scale,
            ).intersection(g.box(0, 0, 4096, 4096))
            if area.is_empty:
                continue
            for k in [
                "water",
                "waterway",
                "transportation",
                "transportation_name",
                "landcover",
                "landuse",
                "building",
                "poi",
                "place",
                "water_name",
            ]:
                if k not in tile:
                    continue
                assert tile[k]["extent"] == 4096
                for f in tile[k]["features"]:
                    p = f["properties"]
                    a = g.shape(f["geometry"])
                    if not a.is_valid:
                        a = a.buffer(0)
                    if not a.intersects(area):
                        continue
                    a = a.intersection(area)
                    if a.is_empty:
                        continue
                    a = scale(translate(a, -x0, -y0), self.scale, self.scale, origin=(0, 0))
                    self.features[k].append((a, p))

    def inspect(self):
        print("\n", self.id, self.lon, self.lat, self.tiles)
        for k in ["transportation_name", "water_name", "place", "poi"]:
            words = []
            for a, p in self.features[k]:
                name = p.get("name:zh") or p.get("name")
                if not name:
                    continue
                x, y = a.centroid.coords[0]
                if k == "transportation_name" and a.length < 30:
                    continue
                if k == "poi" and p.get("class") in (
                    "bank",
                    "fast_food",
                    "parking",
                    "atm",
                    "clothes",
                    "pharmacy",
                    "convenience",
                    "hotel",
                    "office",
                ):
                    continue
                if k == "poi" and len(name) > 14:
                    continue
                words.append(f"{name}({round(x)},{round(y)})")
            print(k, " ".join(words))
        print(
            "classes",
            sorted(
                {
                    (p.get("class", ""), p.get("subclass", ""))
                    for k in ["transportation"]
                    for a, p in self.features[k]
                }
            ),
        )


if "tao" in sys.argv:
    data = [
        (
            "tao",
            "桃溪路",
            "",
            120.15,
            31.607,
            "https://www.ourjiangsu.com/a/20221227/1672127173725.shtml",
            5200,
            "",
        )
    ]
# Optional second set of plates, with independent name, address and location.
vendors = "--vendors" in sys.argv
vendor_data={}
if vendors:
    root=Path(__file__).resolve().parents[1]
    stops=json.loads(subprocess.check_output(["node","tools/shop-list.cjs"],cwd=root))
    data=[]
    for st in stops:
        if (st["main"] and st["id"]!="xingfu" and not st.get("region")) or not st.get("gcj"):
            continue
        key=st["id"]
        vendor_data[key]=st
        x,y=wgs(*st["gcj"])
        name=st.get("brand") or st["name"].split(" · ")[0]
        loc=st["shortName"] if st.get("brand") else st["city"]
        if key=="xingfu":
            name,loc="兴福望岳楼","寺路街146号"
        width=980
        data.append((key,name,loc,x,y,st["sources"][0][1],width,"红点取公开地点坐标，未实测入口。" if st.get("region") else "红点取公开门店坐标，未实测入口。"))
views = [View(r) for r in data]


def fetch(t):
    i, j = t
    path = cache / f"{i}-{j}.pbf"
    if not path.exists():
        raw = subprocess.check_output(
            ["curl", "-A", "Shiyouji-Atlas/0.9 (offline illustrated geography)", "--compressed", "--retry-all-errors", "--retry", "3", "--max-time", "18", "-fsSL", f"{src}{i}/{j}.pbf"]
        )
        path.write_bytes(raw)
    return t, mvt.decode(path.read_bytes(), default_options={"y_coord_down": True})


with ThreadPoolExecutor(4) as pool:
    tiles = dict(pool.map(fetch, sorted({t for v in views for t in v.tiles})))
if "tao" in sys.argv:
    v = views[0]
    v.read()

    def road(name):
        return unary_union([a for a, p in v.features["transportation_name"] if p.get("name") == name])

    pts = road("桃溪路").intersection(road("锡西大道"))
    print(
        "center",
        pts.centroid,
        latlon(
            v.tx + (pts.centroid.x - W / 2) / v.scale / 4096,
            v.ty + (pts.centroid.y - H / 2) / v.scale / 4096,
        ),
    )
    sys.exit()
if "inspect" in sys.argv:
    for v in views:
        v.read()
        v.inspect()
    sys.exit(0)


# A label may move along a road, never off the actual road geometry.
layouts = {
    "aozao": (
        322,
        88,
        "亭林路 西塘街 东塘街 县后街 柴王弄 中山路 环城北路 北后街上塘",
        "昆山市柏庐高级中学 昆山市实验小学东校区",
    ),
    "fuchun": (
        327,
        93,
        "得胜桥 国庆路 广陵路 甘泉路 二圈门 湾子街 参府街 南柳巷 鸡鸭巷 东营 永胜街 石牌楼 花局巷 三祝巷 新胜街",
        "",
    ),
    "louwai": (
        314,
        220,
        "孤山路 孤山后山路 苏堤 北山街",
        "西泠印社 西泠桥 浙江省博物馆 孤山 中山公园 苏小小墓 文澜阁 白堤",
    ),
    "erquan": (
        134,
        107,
        "秦园街 听松街 绣嶂街 观泉街",
        "寄畅园 惠山寺 映山湖 华彦钧墓 锡惠公园 春申涧 东岳行庙",
    ),
    "xingfu": (150, 104, "寺路街 破龙涧路 中山南路 虞山索道", "四高僧墓 虞山索道下站 云栖塔院 归虎亭"),
    "lianhu": (
        126,
        111,
        "贡院西街 贡院街 平江府路 瞻园路 琵琶巷 建康路 小石坝街 大石坝街",
        "南京夫子庙 夫子庙画舫码头 江南贡院 东牌坊",
    ),
    "cu": (344, 83, "恒顺大道 盛园路 恒园路", ""),
    "gongcha": (137, 92, "水顾线", ""),
    "fengmen": (
        336,
        216,
        "葑门路 莫邪路 十全街 二郎巷 夏家浜路 葑门横街 东环路",
        "带城实验小学 葑门换乘站南",
    ),
    "dongshan": (331, 96, "启园路", "紫金庵"),
    "tao": (134, 228, "桃溪路 锡西大道 藕杨路 洛南大道", ""),
    "qianyuan": (161, 71, "太华大道 虞宜线 南山大道", "太华镇 太华车站 御水温泉 马地村 宜兴一线天情侣崖"),
    "sanshui": (145, 88, "东塔路 泾水路 中环东路 景湖路 农翔路", "三水湾公园 嘉兴市三水湾中学 钧儒小学"),
}
paper, ink, red = "#faf8f1", "#383b33", "#9d3525"


def geom(a):
    if a.is_empty:
        return ""
    if hasattr(a, "geoms"):
        return "".join(geom(k) for k in a.geoms)
    if a.geom_type == "Polygon":
        if a.area < 2:
            return ""
        return geom(a.exterior) + "".join(geom(k) for k in a.interiors)
    if a.geom_type not in ("LineString", "LinearRing"):
        return ""
    points = list(a.coords)
    if len(points) < 2:
        return ""
    ring = points[0] == points[-1]
    return (
        "M"
        + " ".join(f"{x:.1f},{y:.1f}" for x, y in (points[:-1] if ring else points))
        + ("Z" if ring else "")
    )


def draw(v):
    tx, ty, roads, spots = layouts[v.id]
    out = [
        f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" role="img" aria-label="{v.name}一带 · 北向在上" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Songti SC,STSong,Noto Serif CJK SC,SimSun,serif">
<title>{v.name} · {v.loc}</title>
<desc>{v.note} 北向在上。OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors。</desc>
<metadata>https://openfreemap.org/ | https://openmaptiles.org/ | https://www.openstreetmap.org/copyright | https://opendatacommons.org/licenses/odbl/1-0/ | {html.escape(v.src)}</metadata>
<defs>
<pattern id="ripple" width="13" height="3.1" patternUnits="userSpaceOnUse"><path d="M0 1h6m3 0h4" stroke="#88a199" stroke-width=".5"/></pattern>
<pattern id="leaf" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M1 1h.2m2.6 2h.3" stroke="#878d75" stroke-width=".84"/></pattern>
<pattern id="roof" width="2.55" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(29)"><path d="M.5 0V3" stroke="#9a9586" stroke-width=".45"/></pattern>
<radialGradient id="wash"><stop stop-color="{paper}"/><stop offset=".65" stop-color="{paper}" stop-opacity=".95"/><stop offset="1" stop-color="{paper}" stop-opacity="0"/></radialGradient>
</defs><rect width="480" height="300" fill="{paper}"/>'''
    ]
    add = out.append

    def path(d, c, w, f="none", alpha=1):
        if d:
            add(
                f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="{f}" fill-rule="evenodd" opacity="{alpha}"/>'
            )

    def project(k, pred=lambda p: True, tol=0.58):
        lines = [
            a for a, p in v.features[k] if pred(p) and (k != "transportation" or "Line" in a.geom_type)
        ]
        if not lines:
            return ""
        return (
            geom(unary_union(lines).simplify(tol))
            if k != "transportation"
            else "".join(geom(a.simplify(tol)) for a in lines)
        )

    path(project("landuse", lambda p: p.get("class") not in ["residential"]), "#b7b3a6", 0.7, "none", 0.85)
    path(
        project(
            "landcover",
            lambda p: p.get("class") in ("grass", "wood", "farmland") or p.get("subclass") == "garden",
        ),
        "#899177",
        0.52,
        "url(#leaf)",
        0.82,
    )
    path(project("building", tol=0.4), "#827f71", 0.53, "url(#roof)", 0.86)
    path(project("water", tol=0.35), "#577670", 0.88, "url(#ripple)")
    path(project("waterway"), "#718c82", 1.7)
    path(
        project(
            "transportation",
            lambda p: p.get("class") in ["path", "track"] and p.get("subclass") != "pedestrian",
        ),
        "#817b6f",
        0.86,
        "none",
        0.84,
    )
    path(project("transportation", lambda p: p.get("class") == "aerialway"), "#817b6f", 1.2)
    carriageways = []
    for cls, c, w in [
        ("service", "#a39c8a", 2),
        ("minor", "#868470", 3.2),
        ("tertiary", "#726f61", 4.6),
        ("secondary", "#525447", 6.4),
        ("primary", "#393d37", 7.2),
        ("trunk", "#3e423a", 7.6),
    ]:
        d = project(
            "transportation",
            lambda p, cls=cls: (
                p.get("class") == cls or (cls == "tertiary" and p.get("subclass") == "pedestrian")
            ),
            0.4,
        )
        path(d, c, w)
        carriageways.append((d, w))
    for d, w in carriageways:
        path(d, paper, w - (1.22 if w < 5 else 1.75))

    def wash(x, y, rx, ry):
        add(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="url(#wash)"/>')

    def text(x, y, t, size=14, c=ink, angle=0, gap=1, weight=550):
        add(
            f'<text transform="translate({x:.1f} {y:.1f}) rotate({angle:.1f})" text-anchor="middle" y="{size * 0.325:.1f}" font-weight="{weight}" font-size="{size}" letter-spacing="{gap}" fill="{c}" stroke="{paper}" stroke-width="4" paint-order="stroke">{html.escape(t)}</text>'
        )

    length = max(len(v.name) * 24, len(v.loc) * 15) / 2 + 3
    units = 100 if v.width < 1200 else (200 if v.width < 3000 else 1000)
    s = units * W / v.width
    an = tx + min(66, length) if tx < 240 else tx - min(66, length)
    occupied = [
        g.box(10, 6, 49, 68),
        g.box(16, 256, 99 + s, 300),
        g.box(tx - length - 3, ty - 33, tx + length + 3, ty + 29),
        g.Point(240, 150).buffer(13),
        g.LineString([(240, 150), (an, ty)]).buffer(5),
    ]
    frame = g.box(6, 7, 474, 293)

    def fits(rect):
        if not frame.contains(rect) or any(rect.intersects(z) for z in occupied):
            return False
        occupied.append(rect)
        return True

    def lengths(a):
        if hasattr(a, "geoms"):
            for l in a.geoms:
                yield from lengths(l)
        elif a.geom_type == "LineString":
            yield a

    labels = []
    for tag in spots.split():
        choices = [
            a.centroid
            for k in ["poi", "place", "water_name"]
            for a, p in v.features[k]
            if (p.get("name:zh") or p.get("name")) == tag
        ]
        if not choices:
            continue
        pt = choices[0]
        x, y = pt.x, pt.y
        name = tag.replace("昆山市", "").replace("嘉兴市", "")
        half = len(name) * 8.3
        for dx, dy in [
            (0, -18),
            (0, 18),
            (half + 11, 0),
            (-half - 11, 0),
            (half - 6, -18),
            (-half + 6, -18),
            (-half + 6, 18),
            (half - 6, 18),
        ]:
            cx, cy = x + dx, y + dy
            if not fits(g.box(cx - half - 2, cy - 11, cx + half + 2, cy + 11).union(pt.buffer(5))):
                continue
            wash(cx, cy, half + 12, 15)
            text(cx, cy, name, 15, "#506e67" if tag == "映山湖" else ink)
            if tag not in ["映山湖", "孤山", "白堤"]:
                add(
                    f'<rect x="{x - 2.5:.1f}" y="{y - 2.5:.1f}" width="5" height="5" fill="{ink}" stroke="{paper}" stroke-width="1"/>'
                )
            labels.append(name)
            break
    for tag in roads.split():
        candidates = sorted(
            [l for a, p in v.features["transportation_name"] if p.get("name") == tag for l in lengths(a)],
            key=lambda l: -l.length,
        )
        half = len(tag) * 8
        for l in candidates:
            if l.length < half * 1.55:
                continue
            for f in [0.5, 0.33, 0.67, 0.2, 0.8, 0.1, 0.9, 0.42, 0.58]:
                t = l.length * f
                if t < half * 0.68 or t > l.length - half * 0.68:
                    continue
                left, right = l.interpolate(max(0, t - half)), l.interpolate(t + half)
                if left.distance(right) < half * 1.4:
                    continue
                mid = l.interpolate(t)
                theta = atan2(right.y - left.y, right.x - left.x)
                dx, dy = cos(theta) * half, sin(theta) * half
                line = g.LineString([(mid.x - dx, mid.y - dy), (mid.x + dx, mid.y + dy)])
                if not fits(line.buffer(10, cap_style=2)):
                    continue
                rot = (degrees(theta) + 90) % 180 - 90
                text(mid.x, mid.y, tag, 13.7, "#4f5146", rot, 1.7, 560)
                labels.append(tag)
                break
            else:
                continue
            break
    wash(tx, ty, length + 26, 48)
    target = "226 111" if v.id == "qianyuan" else "240 150"
    path(f"M{tx - (length - 3)} {ty}H{tx + (length - 3)} M{an} {ty}L{target}", red, 1.1)
    text(tx, ty - 16, v.name, 22.5, red, 0, 1.2, 680)
    text(tx, ty + 15, v.loc, 14, red)
    if v.id == "qianyuan":
        add(
            f'<circle cx="240" cy="150" r="42" fill="none" stroke="{red}" stroke-width="1.2" stroke-dasharray="5,5"/>'
        )
    else:
        add(
            f'<circle cx="240" cy="150" r="8.3" fill="{paper}" stroke="{red}" stroke-width="1.1"/><circle cx="240" cy="150" r="5.1" fill="{red}"/>'
        )
    wash(30, 38, 29, 45)
    text(30, 19, "北", 13)
    path("M30 31L22 60L30 55L38 60Z", ink, 0.8, paper)
    path("M30 31L22 60L30 55Z", ink, 0.5, ink)
    wash(64 + s / 2, 276, 60 + s / 2, 24)
    path(f"M37 275h{s:.2f}v5H37Z", ink, 0.85, paper)
    path(f"M37 275h{s * 0.5:.2f}v5H37Z", ink, 0.65, ink)
    text(26, 277, "0", 11)
    text(s + 67, 277, "1 千米" if units == 1000 else f"{units} 米", 12)
    add(
        '<rect x=".5" y=".5" width="479" height="299" fill="none" stroke="#8c8979" stroke-width=".7"/></svg>'
    )
    print(v.id, len("".join(out)), labels)
    return "".join(out).replace('id="', f'id="st-{v.id}-').replace("url(#", f"url(#st-{v.id}-")


book = {}
for v in views:
    if not v.note:
        v.note = "红点按公开坐标标示附近位置，未实测入口。"
    if v.id == "dongshan":
        v.src = "https://www.yyxbj.com/jingdian/city/jiangsu-suzhou/B0200166PP.html"
    item = book[v.id] = {"lon": round(v.lon, 6), "lat": round(v.lat, 6), "note": v.note}
    v.read()
    if vendors:
        st=vendor_data[v.id]
        roads=dict()
        for a,p in v.features["transportation_name"]:
            word=p.get("name:zh") or p.get("name") or ""
            if 1<len(word)<=8 and "/" not in word:
                roads[word]=max(roads.get(word,0),a.length+500*(word in st["address"]))
        landmarks=[p.get("name:zh") or p.get("name","") for a,p in v.features["poi"]
                   if p.get("class") in ("railway","park","attraction","college","place_of_worship","museum")]
        road_names=' '.join(sorted(roads,key=roads.get,reverse=True)[:12])
        layouts[v.id]=(300 if len(v.loc)<9 else 270,78,road_names,' '.join(n for n in landmarks if n and len(n)<8)[:150])
        item["gcj"]=st["gcj"]
    item["svg"] = draw(v)
    ElementTree.fromstring(item["svg"])
assets = Path(__file__).resolve().parents[1] / "assets"
if vendors:
    assets.joinpath("vendor-streets.js").write_text("Object.assign(window.STREETS,"+json.dumps(book,ensure_ascii=False,separators=(",",":"))+")\n")
    lines=["# 门店街巷图","", "使用 [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，原始数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。瓦片取自 "+src+" 。门店坐标均为公开资料位置，转换至近似 WGS 84 后仅作示意。兴福望岳楼本次按面馆坐标重新绘制。其他说明见[街巷图集](streets.md)。","", "运行 uv run tools/streets.py --vendors 重建。", "", "| 店名 | GCJ-02 | WGS 84 | 瓦片 |","| --- | --- | --- | --- |"]
    for v in views:
        st=vendor_data[v.id]
        urls=" · ".join(f"[{i+1}]({u})" for i,(_,u) in enumerate(st["sources"]))
        lines.append(f"| {st['name']} {urls} | {st['gcj'][0]}, {st['gcj'][1]} | {v.lon:.6f}, {v.lat:.6f} | "+'、'.join(f"{i}/{j}" for i,j in v.tiles)+" |")
    assets.joinpath("vendor-streets.md").write_text("\n".join(lines)+"\n")
    sys.exit()
assets.joinpath("streets.js").write_text(
    "window.STREETS=" + json.dumps(book, ensure_ascii=False, separators=(",", ":")) + "\n"
)


# Record the exact source tiles and coordinate transformations alongside the plates.
signature = hashlib.sha256()
for i, j in sorted(tiles):
    signature.update((cache / f"{i}-{j}.pbf").read_bytes())
notes = [
    """# 今日寻味 · 街巷与山乡

[街巷图集](streets.js)收录十三幅局部图，另有一幅[苏州西北街](xibei.md)。所有图件北向在上，使用同一套标记。路名随道路方向排列，黑方点标附近地标。红线连接图注与所指地点，不能用作步行路线。请按实地路牌辨认入口。

## 图面资料

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。原始地理数据库使用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。展示时保留可见的数据署名和来源信息。

数据取自 [OpenFreeMap 矢量瓦片](https://tiles.openfreemap.org/planet)，版本 20261214_190122_pt。道路、水系、建筑、土地利用、植被、地标及其名称经裁切、拼合和简化。地标以底图参考点定位，小巷、摊铺和建筑可能不全。按图心纬度计算墨卡托投影的比例尺，路宽与红色标记尺寸只示意层级。

## 各图取点

原始坐标与图心坐标均先列东经，后列北纬。高德系坐标以迭代法近似转换至 WGS 84。公开坐标可能存在偏差，尤其是地标内的店面、山村与街市。旧址、用餐建议和营业方面的资料另见[当代去处说明](today.md)。

| 地名与取点来源 | 公开坐标 | 图心近似坐标 | 图幅宽度 | 定位范围 |
| --- | --- | --- | --- | --- |"""
]
for v in views:
    kind = {"erquan": "公开地标", "tao": "道路交点", "qianyuan": "村庄参考"}.get(v.id, "GCJ-02")
    notes.append(
        f"| [{v.name}]({v.src}) | {v.coordinate}（{kind}） | {v.lon:.6f}, {v.lat:.6f} | {v.width} 米 | {v.note} |"
    )
notes.append(f"""
- 阳山新市场据[无锡发布](https://m.thepaper.cn/newsDetail_forward_33274743)所述位置。红点取桃溪路中心线与锡西大道两条车道中心线在底图上的两个交点的均值。可用 “uv run tools/streets.py tao” 复核。
- 东山茶博馆按碧螺景区内同名地标制图，另见[携程所列环山路地址](https://gs.ctrip.com/html5/you/foods/Taihu2603/5131765.html)。该点只用于辨认紫金庵附近的方位。
- [太华镇政务服务网](https://yxth.jszwfw.gov.cn/art/2018/7/25/art_158173_15778.html)载乾元村概况。村庄参考坐标的坐标系未注明，按经纬度近似落图。虚圈只作区域示意，不代表村界或茶场范围。

## 重建方式

在项目根目录执行 “uv run tools/streets.py”。瓦片模板为 {src}x/y.pbf。使用 z14 级数据，x、y 顺序见下表。按 x、y 升序拼接去重后的 {len(tiles)} 个解压瓦片，其 SHA-256 为 {signature.hexdigest()}。

| 画面 | 瓦片 x/y |
| --- | --- |""")
for v in views:
    notes.append(f"| {v.name} | " + "、".join(f"{i}/{j}" for i, j in v.tiles) + " |")
assets.joinpath("streets.md").write_text("\n".join(notes) + "\n")
