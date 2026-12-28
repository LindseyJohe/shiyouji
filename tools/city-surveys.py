#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["mapbox-vector-tile>=2.1,<3", "shapely>=2,<3"]
# ///
"""Intermediate river valleys, townships and local streets for the offline atlas."""
import hashlib, json, math, re, subprocess, tempfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import mapbox_vector_tile as mvt
from shapely import geometry as geo, line_merge

base=Path(__file__).resolve().parents[1]
assets=base/'assets'
src="https://tiles.openfreemap.org/planet/20261214_190122_pt/"
cache=Path(tempfile.gettempdir())/'atlas-cities-20261214'
cache.mkdir(exist_ok=True)
stops=json.loads(subprocess.check_output(["node","-e","""
const {readings,shops}=require('./tools/atlas-assets.cjs')
const sites=[...readings.filter(v=>!v.regional),...shops.filter(s=>s.street&&!s.street.approximate)]
// Include the two places defined in register.js, which has presentation logic.
const coords=sites.map(s=>[s.lon,s.lat]).concat([[120.62,31.32],[120.784,31.454]])
console.log(JSON.stringify(coords))
"""],cwd=base))
tiles=set()
for z in (10,12):
    n=2**z
    radius=.75 if z==10 else .84
    for lon,lat in stops:
        x,y=(lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)*n/2
        for i in range(int(x-radius),int(x+radius)+1):
            for j in range(int(y-radius),int(y+radius)+1):
                tiles.add((z,i,j))

def fetch(t):
    z,i,j=t
    path=cache/(f"{i}-{j}.pbf" if z==12 else f"{z}-{i}-{j}.pbf")
    if not path.exists():
        raw=subprocess.check_output(["curl","-A","Shiyouji-Atlas/0.9 (offline illustrated geography)","--compressed","--retry-all-errors","--retry","3","--max-time","18","-fsSL",f"{src}{z}/{i}/{j}.pbf"])
        path.write_bytes(raw)
    return path

def parts(g):
    if hasattr(g,'geoms'):
        for a in g.geoms:
            yield from parts(a)
    elif g.geom_type=="LineString" and not g.is_empty:
        yield g

def dline(line):
    return 'M'+' '.join(f'{round(x)},{round(y)}' for x,y in line.coords)

def compile_tile(t,path):
    z,i,j=t
    data=mvt.decode(path.read_bytes(),default_options={'y_coord_down':True})
    groups=defaultdict(list)
    tags=[]
    for layer in ('transportation','transportation_name','waterway','water','place','water_name','poi'):
        for item in data.get(layer,{}).get('features',[]):
            props=item['properties']
            name=props.get('name:zh') or props.get('name') or ''
            cls=props.get('class')
            if layer=='transportation' and cls not in ('motorway','trunk','primary','secondary','tertiary','rail'):continue
            g=geo.shape(item['geometry'])
            if layer=='water':
                for a in getattr(g,'geoms',[g]):
                    if not isinstance(a,geo.Polygon) or a.area<(2200 if z==10 else 500):continue
                    a=a.simplify(5 if z==10 else 3)
                    groups[4].append(dline(a.exterior)+'Z')
                    for hole in a.interiors:
                        groups[4].append(dline(hole)+'Z')
                continue
            if layer=='transportation':
                key=0 if cls in ('secondary','tertiary') else 2 if cls=='rail' else 1
                if props.get('ramp')==1 or z==10 and cls=='tertiary':continue
                groups[key].extend(parts(g))
                continue
            if layer=='waterway':
                groups[3].extend(parts(g))
            if not re.fullmatch(r'[\u3400-\u9fff·]{2,8}',name):continue
            if layer in ('transportation_name','waterway'):
                if len(name)>6:continue
                for line in parts(g):
                    if line.length<320:continue
                    mid=line.interpolate(.5,normalized=True)
                    a=line.interpolate(.40,normalized=True)
                    b=line.interpolate(.60,normalized=True)
                    angle=round(math.degrees(math.atan2(b.y-a.y,b.x-a.x)))
                    angle=(angle+90)%180-90
                    if 0<mid.x<4096 and 0<mid.y<4096:
                        tags.append([name,round(mid.x),round(mid.y),angle,1 if layer=='waterway' else 0,round(line.length)])
            elif layer=='water_name' or (layer=='place' and cls in ('suburb','town','village','city')) or (layer=='poi' and cls=='railway'):
                pt=g.centroid
                if not (0<pt.x<4096 and 0<pt.y<4096):continue
                typ=1 if layer=='water_name' else 3 if layer=='poi' else 2
                tags.append([name,round(pt.x),round(pt.y),0,typ,800 if cls=='village' else 1800])
    paths=[]
    for k in range(4):
        merged=line_merge(geo.MultiLineString(groups[k]))
        paths.append(''.join(dline(g.simplify(8 if z==10 else 5,preserve_topology=False)) for g in parts(merged) if g.length>(85 if z==10 else 36)))
    paths.append(''.join(groups[4]))
    tags.sort(key=lambda r:-r[-1])
    return [z,i,j,paths,tags]

tiles=sorted(tiles)
with ThreadPoolExecutor(4) as pool:
    paths=list(pool.map(fetch,tiles))
print('tiles',len(paths),flush=True)
survey=[compile_tile(t,p) for t,p in zip(tiles,paths)]
digest=hashlib.sha256(b''.join(p.read_bytes() for p in paths)).hexdigest()
out=assets/'city-data.js'
out.write_text('window.CITY_DATA='+json.dumps(survey,ensure_ascii=False,separators=(',',':'))+'\n')
(assets/'city-data.md').write_text(f"""# 附图 · 城市街路

据 [OpenFreeMap]({src}12/3420/1672.pbf)、[© OpenMapTiles](https://openmaptiles.org/) 与 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 编绘。城市线划数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。按风物笺涉及的城镇和今日去处取材，不代表全国街路覆盖。跨城的山水方位沿用[江南水系](book-map.md)及[分幅水系](basin-data.md)。资料按瓦片版本收录。道路、地名和车站有取舍，线位做过合并与简化，仅供辨认方位。步行、乘车与开车路线请用地图应用另行规划。

运行 `uv run tools/city-surveys.py` 可根据已有点位重建。来源版本为 {src}，共 {len(tiles)} 幅（z10 近郊 {sum(z==10 for z,i,j in tiles)} 幅，z12 城区 {sum(z==12 for z,i,j in tiles)} 幅），按 z/x/y 升序拼接解压瓦片的 SHA-256 为 {digest}。数据为瓦片局部坐标，边长 4096，路径依次表示次干道、主干道、铁路、水道线、水面。

"""+'、'.join(f'{z}/{i}/{j}' for z,i,j in tiles)+'\n')
print(len(tiles),out.stat().st_size)
