# /// script
# dependencies = ["shapely>=2.1,<3","mapbox-vector-tile>=2.1,<3","numpy","pillow"]
# ///
"""Regional hydrography and topography. Run with uv run tools/basin-data.py."""
from pathlib import Path
import base64, gzip, json, math, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
import mapbox_vector_tile as mvt
import shapely as shp
from shapely import geometry as geo

cache=Path(tempfile.gettempdir())/'atlas-geography'
cache.mkdir(exist_ok=True)
snapshot='20261214_190122_pt'
agent='Shiyouji-Atlas/0.9 (Artisticfoodmap; offline illustrated geography)'
def fetch(k):
    x,y,z,kind=k
    path=cache/f'{z}-{x}-{y}.{kind}'
    if not path.exists():
        url=(f'https://tiles.openfreemap.org/planet/{snapshot}/{z}/{x}/{y}.pbf'
            if kind=='pbf' else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png')
        result=subprocess.check_output(['curl','-A',agent,'-fsSL','--compressed','--max-time','33','--retry','3',url])
        path.write_bytes(gzip.decompress(result) if result.startswith(b'\x1f\x8b') else result)
    return path

def tile(lon,lat,z):
    return int((lon+180)/360*2**z),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*2**(z-1))

def ll(x,y,z):
    return x*360/2**z-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y/2**z))))

def lines(g):
    if g.is_empty: return
    if hasattr(g,'geoms'):
        for el in g.geoms: yield from lines(el)
    elif g.geom_type=='Polygon':
        if g.area>920:
            yield g.exterior
            for hole in g.interiors:
                if hole.length>125: yield hole
    elif g.length>22:
        yield g

def build(name,w,n,e,s,z,terrain):
    l,t=tile(w,n,z)
    r,b=tile(e,s,z)
    keys=[(x,y,z) for y in range(t,b+1) for x in range(l,r+1)]
    print(name,z,l,t,r,b,len(keys),flush=True)
    raw=[(*k,'pbf') for k in keys]
    if terrain: raw += [(*k,'png') for k in keys]
    with ThreadPoolExecutor(4) as pool: files=dict(zip(raw,pool.map(fetch,raw)))
    a,top=ll(l,t,z)
    c,bot=ll(r+1,b+1,z)
    # Convert tile y into latitude before simplifying. One affine transform then
    # suffices at every atlas zoom, including the modern map in the reader.
    def project(v):
        x=a+v[:,0]/4096*(360/2**z)
        y=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(t+v[:,1]/4096)/2**z))))
        return np.column_stack(((x-a)*4096*2**z/360,(top-y)*4096*2**z/360))
    fields=[[],[],[]]
    names={}
    for i,j,_ in keys:
        data=mvt.decode(files[(i,j,z,'pbf')].read_bytes(),default_options={'y_coord_down':True})
        for layer in ['water','waterway','place','water_name']:
            for feat in data.get(layer,{}).get('features',[]):
                prop=feat['properties']
                typ=prop.get('class')
                if layer=='place' and typ not in ('city','town'): continue
                g=geo.shape(feat['geometry'])
                if not g.is_valid:g=shp.make_valid(g)
                g=g.intersection(shp.box(0,0,4096,4096))
                if g.is_empty: continue
                g=shp.transform(g,lambda v:project(v+np.array([(i-l)*4096,(j-t)*4096])))
                label=prop.get('name:zh') or prop.get('name')
                if label and 2<=len(label)<=6 and (layer in ('place','water_name') or typ=='river'):
                    pt=g.representative_point()
                    weight=10_000 if layer=='place' and typ=='city' else 1000 if layer=='place' else g.length+200
                    if label not in names or weight>names[label][0]:
                        names[label]=[weight,round(pt.x),round(pt.y),int(layer=='place')]
                if layer=='water':fields[0 if typ!='ocean' else 2].append(g)
                if layer=='waterway':fields[1].append(g)
    def path(gs,linear):
        aggregate=shp.union_all(gs,grid_size=.2)
        if linear:aggregate=shp.line_merge(aggregate)
        return ''.join('M'+' '.join(f'{round(x)},{round(y)}' for x,y in line.coords)+('' if linear else 'Z')
                       for line in lines(aggregate.simplify(2.05 if z==8 else 1.15)))
    record=dict(id=name,bounds=[a,top,c,bot],z=z,water=[path(gs,num==1) for num,gs in enumerate(fields)],
                names=[[k,*v[1:]] for k,v in sorted(names.items(),key=lambda p:-p[1][0])][:140])
    if terrain:
        def dem(i,j):
            m=np.array(Image.open(files[(i,j,z,'png')]),dtype=float)
            return np.sqrt(np.maximum(m[:,:,0]*256+m[:,:,1]-32768,0))*3.3
        zraw=np.block([[dem(i,j) for i in range(l,r+1)] for j in range(t,b+1)])
        step=4
        q=zraw.reshape(zraw.shape[0]//step,step,zraw.shape[1]//step,step).mean(axis=(1,3)).clip(0,255).astype(np.uint8)
        record['dem']=dict(x=l,y=t,z=z,step=step,cols=q.shape[1],rows=q.shape[0],data=base64.b64encode(q.tobytes()).decode())
    print(name,[len(x) for x in record['water']],len(record['names']),flush=True)
    return record

areas=[
    ('bashu',101.65,32.75,110.82,27.25,8,True),
    ('lingnan',107.8,26.42,118,18.85,8,True),
    ('bian',113.85,35.16,114.85,34.42,10,True),
    ('zhouqiao',114.235,34.853,114.444,34.717,12,False)
]
out=Path(__file__).resolve().parents[1]/'assets/basin-data.js'
out.write_text('window.BASIN_DATA='+json.dumps([build(*a) for a in areas],ensure_ascii=False,separators=(',',':'))+'\n')
print(out.stat().st_size)
