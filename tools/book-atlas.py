# /// script
# dependencies = ["pyshp>=3,<4", "shapely>=2", "mapbox-vector-tile", "numpy", "pillow"]
# ///
"""Build the physical maps used for reading place names. Run with uv run tools/book-atlas.py."""
from pathlib import Path
import json, subprocess, math, concurrent.futures as futures, tempfile, zipfile, base64
import shapefile, shapely as shp, mapbox_vector_tile as mvt, numpy as np
from PIL import Image
cache=Path(tempfile.gettempdir())/'atlas-geography'
cache.mkdir(exist_ok=True)
def fetch(url,name,compressed=False):
 p=cache/name
 if not p.exists():
  subprocess.run(['curl','-fsSL','--max-time','30','--retry','2',*(['--compressed'] if compressed else []),url,'-o',str(p)],check=True)
 return p
def tile(x,y,z):
 return (x/2**z*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y/2**z)))))
def rng(z,x0,x1,y0,y1):
 return [(i,j,z) for i in range(x0,x1) for j in range(y0,y1)]
def terrain(key):
 x,y,z=key
 url=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
 a=np.asarray(Image.open(fetch(url,f'{z}-{x}-{y}.png')),dtype=float)
 return np.sqrt(np.maximum(a[:,:,0]*256+a[:,:,1]-32768,0))*3.3
def water(key):
 x,y,z=key
 url=f'https://tiles.openfreemap.org/planet/20261214_190122_pt/{z}/{x}/{y}.pbf'
 return fetch(url,f'{z}-{x}-{y}.pbf',True)
local=rng(8,211,216,102,107)
high=rng(6,48,57,22,30)
def pack(matrix,k):
 n,m=matrix.shape
 a=matrix.reshape(n//k,k,m//k,k).mean(axis=(1,3)).clip(0,255).astype(np.uint8)
 return dict(rows=n//k,cols=m//k,data=base64.b64encode(a.tobytes()).decode())
def topo(keys,k):
 with futures.ThreadPoolExecutor(6) as pool:
  arr=list(pool.map(terrain,keys))
 x,y,z=keys[0]
 data=np.block([[arr[keys.index((i,j,z))] for i in range(x,keys[-1][0]+1)] for j in range(y,keys[-1][1]+1)])
 return dict(x=x,y=y,z=z,step=k,**pack(data,k))
data={}
with futures.ThreadPoolExecutor(3) as pool:
 a=pool.submit(topo,high,4)
 b=pool.submit(topo,local,2)
 c=pool.submit(lambda:list(map(water,local)))
 box=shp.box(90,12,139,48)
 def tracks(g,area=0):
  if g.is_empty:return
  if hasattr(g,'geoms'):
   for part in g.geoms:yield from tracks(part,area)
  elif g.geom_type=='Polygon':
   if g.area<area:return
   yield from tracks(g.exterior)
   for part in g.interiors:yield from tracks(part)
  elif g.geom_type in ['LinearRing','LineString']:
   yield [[round(x,4),round(y,4)] for x,y in g.coords]
 def ne(name,tol):
  base='ne_10m_'+name
  if not (cache/(base+'.shp')).exists():
   path=fetch('https://naturalearth.s3.amazonaws.com/10m_physical/'+base+'.zip',name+'.zip')
   with zipfile.ZipFile(path) as z:z.extractall(cache)
  src=shapefile.Reader(str(cache/base))
  out=[]
  for record in src.iterShapes(bbox=box.bounds):
   geom=shp.geometry.shape(record.__geo_interface__)
   if not geom.is_valid:geom=geom.buffer(0)
   if geom.intersects(box):
    out.extend(tracks(geom.intersection(box).simplify(tol),.00025))
  print(name,len(out),flush=True)
  return out
 data['land']=ne('land',.0036)
 data['lakes']=ne('lakes',.0028)
 data['rivers']=ne('rivers_lake_centerlines',.0023)
 def local_water(keys,paths):
  areas,streams=[],[]
  for (x,y,z),p in zip(keys,paths):
   tab=mvt.decode(p.read_bytes(),default_options={'y_coord_down':True})
   for field,out in [('water',areas),('waterway',streams)]:
    for line in tab.get(field,{}).get('features',[]):
     geom=shp.geometry.shape(line['geometry'])
     if not geom.is_valid:geom=geom.buffer(0)
     g=geom.intersection(shp.box(0,0,4096,4096))
     out.append(shp.transform(g,lambda m:np.array([tile(x+u/4096,y+v/4096,z) for u,v in m]).reshape((-1,2))))
  region=shp.union_all(areas,grid_size=.00001).simplify(.0012)
  return dict(lakes=list(tracks(region,.000032)),rivers=list(tracks(shp.union_all(streams).simplify(.0008))),bounds=[*tile(211,102,8),*tile(216,107,8)])
 data['delta']=local_water(local,c.result())
 data['relief']=[a.result(),b.result()]
 print(data['delta']['bounds'])
 Path('assets/book-map.js').write_text('// Natural Earth, OpenFreeMap, OpenStreetMap contributors, Terrain Tiles. See assets/book-map.md\nwindow.BOOK_MAP='+json.dumps(data,separators=(',',':'))+';\n')
