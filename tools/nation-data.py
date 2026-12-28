# /// script
# dependencies = ["pyshp>=3,<4", "shapely>=2", "numpy", "pillow"]
# ///
"""Build the national-scale physical map. Run with uv run tools/nation-data.py."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import base64
import json
import subprocess
import tempfile
from zipfile import ZipFile
import numpy as np
from PIL import Image
import shapefile
import shapely as shp

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'nation-data.js'
CACHE = Path(tempfile.gettempdir()) / 'atlas-geography'
CACHE.mkdir(exist_ok=True)
# Keep the cut outside the usable viewport, especially at the waterline.
BOUNDS = (56., -10., 156., 65.)
FRAME = shp.box(*BOUNDS)
Z = 5
X = range(21,30)
Y = range(8,17)
STEP = 3

def fetch(url, name):
    path = CACHE / name
    if not path.is_file():
        tmp = path.with_suffix(path.suffix + '.part')
        subprocess.run(['curl','--fail','--silent','--show-error','--location',
                        '--max-time','30','--retry','3',url,'-o',str(tmp)],check=True)
        tmp.replace(path)
    return path

def relief():
    def load(pair):
        x,y = pair
        url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'
        with Image.open(fetch(url,f'{Z}-{x}-{y}.png')) as img:
            rgb = np.asarray(img,dtype=np.float32)
        assert rgb.shape[:2] == (256,256)
        metres = rgb[:,:,0] * 256 + rgb[:,:,1] + rgb[:,:,2] / 256 - 32768
        return 3.3 * np.sqrt(metres.clip(min=0))
    with ThreadPoolExecutor(max_workers=6) as pool:
        patches = list(pool.map(load, [(x,y) for y in Y for x in X]))
    z = np.array(patches).reshape(len(Y),len(X),256,256)
    rows,cols = len(Y)*256//STEP,len(X)*256//STEP
    z = z.transpose(0,2,1,3).reshape(rows,STEP,cols,STEP)
    values = np.rint(z.mean(axis=(1,3))).clip(0,255).astype('uint8')
    assert values.max() >= 245 and 0 < (values == 0).mean() < .6
    return dict(x=X.start,y=Y.start,z=Z,step=STEP,rows=rows,cols=cols,
                data=base64.b64encode(values.tobytes()).decode('ascii'))

def features(layer):
    name = 'ne_10m_' + layer
    if not (CACHE / (name+'.shp')).exists():
        url = 'https://naturalearth.s3.amazonaws.com/10m_physical/' + name + '.zip'
        with ZipFile(fetch(url,layer+'.zip')) as archive:
            for suffix in ('.shp','.shx','.dbf','.VERSION.txt'):
                archive.extract(name+suffix, CACHE)
    with shapefile.Reader(str(CACHE / name)) as src:
        for f in src.iterShapeRecords(bbox=BOUNDS):
            g = shp.geometry.shape(f.shape.__geo_interface__)
            if not g.is_valid:
                g = shp.make_valid(g)
            yield g if FRAME.contains(g) else g.intersection(FRAME), f.record

def pieces(g, kind):
    if g.is_empty:
        return
    if g.geom_type == kind:
        yield g
    elif hasattr(g,'geoms'):
        for part in g.geoms:
            yield from pieces(part,kind)

def coords(shape):
    xy = np.asarray(shape.coords).round(3)
    keep = np.r_[True,np.any(xy[1:] != xy[:-1],axis=1)]
    return xy[keep].tolist()

def rings(name, tol, min_area):
    # Keep the source's offshore islands, including those smaller than a
    # screen pixel. Natural Earth's land layer already includes minor islands.
    def keep(p):
        if p.area >= min_area:
            return True
        if name != 'land':
            return False
        west,south,_,_ = p.bounds
        return 107 <= west <= 126 and 3 <= south <= 42
    polygons = [p for g,_ in features(name) for p in pieces(g,'Polygon') if keep(p)]
    out = []
    # Merge adjoining Natural Earth partitions before simplifying to avoid seams.
    reduced = shp.union_all(polygons).simplify(tol)
    # Snap the complete multipolygon so rounding does not introduce crossing rings.
    for p in pieces(shp.set_precision(reduced, .001),'Polygon'):
        if not keep(p):
            continue
        out.append(coords(p.exterior))
        for line in p.interiors:
            if shp.Polygon(line).area >= min_area:
                out.append(coords(line))
    return out

def rivers():
    small,main = [],[]
    ends = {}
    for geom,fields in features('rivers_lake_centerlines'):
        important = int(fields.scalerank) <= 4 or fields.name in ('Songhua','Di’er Songhua','Tarim')
        for line in pieces(geom,'LineString'):
            path = coords(line.simplify(.006 if important else .010))
            if len(path)<2:
                continue
            # Snap near coincident endpoints within a named watercourse.
            # Leave unrelated streams and larger gaps alone.
            if fields.name and line.length > .05:
                bank = ends.setdefault(fields.name,[])
                for i in (0,-1):
                    x,y = path[i]
                    path[i] = next((pt for pt in bank if (pt[0]-x)**2+(pt[1]-y)**2<.011**2),path[i])
                bank.extend((path[0],path[-1]))
            (main if important else small).append(path)
    return small,main

if __name__ == '__main__':
    data = dict(bounds=BOUNDS,relief=relief())
    data['land'] = rings('land',.009,.001)
    data['lakes'] = rings('lakes',.0075,.001)
    data['rivers'],data['major'] = rivers()
    for k,v in data.items():
        print(k,len(v),len(json.dumps(v,separators=(',',':'))))
    payload = json.dumps(data,separators=(',',':'))
    OUT.write_text('// Natural Earth and Terrain Tiles. See assets/nation-data.md\n'
                   + 'window.NATION_DATA=' + payload + ';\n',encoding='utf-8')
    print(OUT.name,OUT.stat().st_size)
