#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["mapbox-vector-tile>=2.1,<3", "shapely>=2,<3"]
# ///
"""Rebuild assets/xibei.svg from one OpenFreeMap vector tile. See assets/xibei.md."""
from pathlib import Path
import hashlib
import mapbox_vector_tile as mvt,subprocess,shapely.geometry as g,math
url='https://tiles.openfreemap.org/planet/20261214_190122_pt/14/13681/6689.pbf'
raw=subprocess.check_output(['curl','--compressed','--retry','2','--max-time','15','-fsSL',url])
assert hashlib.sha256(raw).hexdigest()=="83c589562cae5e5d7603acf90870cefdc8960bbf5f050b90d94feed82c6dbdb7", "Source tile changed; review location, labels and licence."
tile=mvt.decode(raw,default_options={'y_coord_down':True})
from math import sin,cos,sqrt,radians,pi
def gcj(lon,lat):
 x,y=lon-105,lat-35
 t=2/3*(20*sin(x*6*pi)+20*sin(x*2*pi))
 a=-100+2*x+3*y+.2*y*y+.1*x*y+.2*sqrt(abs(x))+t+2/3*(20*sin(pi*y)+40*sin(pi*y/3)+160*sin(pi*y/12)+320*sin(pi*y/30))
 b=300+x+2*y+.1*x*x+.1*x*y+.1*sqrt(abs(x))+t+2/3*(20*sin(pi*x)+40*sin(pi*x/3)+150*sin(pi*x/12)+300*sin(pi*x/30))
 q=1-.00669342162296594323*sin(radians(lat))**2
 return lon+b*180*sqrt(q)/(6378245*cos(radians(lat))*pi),lat+a*180*q**1.5/(6378245*(1-.00669342162296594323)*pi)
lx,ly=lon,lat=120.62640,31.32216
for i in range(5):
 xx,yy=gcj(lon,lat)
 lon,lat=lon+lx-xx,lat+ly-yy
x=((lon+180)/360*16384-13681)*4096
y=((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*8192-6689)*4096
mpu=40075016.686*cos(radians(lat))/16384/4096
print('WGS84',lon,lat,x,y,mpu)

# Coordinates are in the tile's 4096-unit frame, y down. Labels are laid out by hand.
assert all(tile[k]['extent']==4096 for k in ['transportation','building','landcover','water','poi'])
x0,y0=1900,1685
scale=.26
W,H=430,260
clip=g.box(x0-20,y0-20,x0+W/scale+20,y0+H/scale+20)
def pos(x,y):
 return (x-x0)*scale,(y-y0)*scale

def geom(a):
 if a.is_empty: return ''
 if hasattr(a,'geoms'): return ''.join(geom(k) for k in a.geoms)
 if a.geom_type=='Polygon':
  if a.area<12:return ''
  return geom(a.exterior)+''.join(geom(k) for k in a.interiors)
 if a.geom_type not in ('LineString','LinearRing'):return ''
 points=list(a.coords)
 if len(points)<2:return ''
 ring=points[0]==points[-1]
 return 'M'+' '.join(f'{p:.1f},{q:.1f}' for p,q in map(lambda u:pos(*u),points[:-1] if ring else points))+('Z' if ring else '')

def project(k,match,tol=1.25):
 lines=[]
 for f in tile[k]['features']:
  p=f['properties']
  if not match(p): continue
  v=g.shape(f['geometry'])
  if k=='transportation' and 'Line' not in v.geom_type:continue
  if not v.is_valid:v=v.buffer(0)
  if v.intersects(clip):
   lines.append(geom(v.intersection(clip).simplify(tol)))
 return ''.join(lines)

paper='#faf8f1'
ink='#383b33'
red='#9d3525'
out=[f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="name desc" stroke-linejoin="round" stroke-linecap="round" font-family="Songti SC,STSong,Noto Serif CJK SC,SimSun,serif">
<title id="name">苏州西北街十一号 · 裕兴记</title>
<desc id="desc">门店约位在西北街东段，齐门路口以西。路口东北是苏州博物馆和拙政园，东南是狮子林。北向在上。OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors。</desc>
<metadata>https://openfreemap.org/ | https://openmaptiles.org/ | https://www.openstreetmap.org/copyright | https://opendatacommons.org/licenses/odbl/1-0/ | {url} | https://www.amap.com/place/B0200177KR</metadata>
<defs>
<pattern id="ripple" width="13" height="3.1" patternUnits="userSpaceOnUse"><path d="M0 1h6m3 0h4" stroke="#88a199" stroke-width=".5"/></pattern>
<pattern id="leaf" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M1 1h.2m2.6 2h.3" stroke="#878d75" stroke-width=".83"/></pattern>
<pattern id="roof" width="2.55" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(29)"><path d="M.5 0V3" stroke="#9a9586" stroke-width=".4"/></pattern>
<radialGradient id="wash"><stop stop-color="{paper}"/><stop offset=".65" stop-color="{paper}" stop-opacity=".92"/><stop offset="1" stop-color="{paper}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="100%" height="100%" fill="{paper}"/>"""]
add=out.append
def lines(d,stroke,w,fill='none',alpha=1):
 if d:add(f'<path d="{d}" stroke="{stroke}" stroke-width="{w}" fill="{fill}" opacity="{alpha}"/>')
lines(project('landuse',lambda p:p.get('class') not in ('residential',)), '#b7b3a6',.46,'none',.72)
lines(project('landcover',lambda p:p.get('subclass')=='garden'),'#9e9a88',.55,'url(#leaf)',.72)
lines(project('landcover',lambda p:p.get('class')=='wood'),'#889179',.37,'url(#leaf)',.64)
lines(project('building',lambda p:True),'#827f71',.47,'url(#roof)',.82)
lines(project('water',lambda p:True,.66),'#577670',.73,'url(#ripple)')
lines(project('waterway',lambda p:True),'#718c82',1.6)
lines(project('transportation',lambda p:p.get('class')=='path' and p.get('subclass')!='pedestrian'),'#918977',.46,'none',.86)
roads={}
for cls,color,w in [('service','#b2aa98',1.9),('minor','#898477',3.15),('tertiary','#716e61',4.5),('secondary','#4e5148',6.7)]:
 d=project('transportation',lambda p:p.get('class')==cls or (cls=='secondary' and p.get('subclass')=='pedestrian'),.55)
 lines(d,color,w)
 roads[cls]=(d,w)
for cls,(d,w) in roads.items():lines(d,paper,w-(1.15 if cls!='secondary' else 1.65))
def wash(a,b,r,s):add(f'<ellipse cx="{a}" cy="{b}" rx="{r}" ry="{s}" fill="url(#wash)"/>')
def text(a,b,msg,sz=12,angle=0,gap=0,fill=ink,weight=500,halo=4,anchor='middle'):
 add(f'<text transform="translate({a} {b}) rotate({angle})" text-anchor="{anchor}" y="{sz*.33:.1f}" font-weight="{weight}" font-size="{sz}" letter-spacing="{gap}" fill="{fill}" stroke="{paper}" stroke-width="{halo}" paint-order="stroke">{msg}</text>')
# Bearings follow the named OSM centre lines.
for a,b,label,rot in [(104,175,'西北街',-13),(347,114,'东北街',-16),(213,55,'齐门路',76),(254,213,'临顿路',78),(53,223,'皮市街',77),(202,224,'前庙巷',-13)]:
 text(a,b,label,11.4,rot,2,fill='#504f43',weight=600,halo=3.5)
def poi(label):
 p=next(f for f in tile['poi']['features'] if f['properties'].get('name')==label and f['properties'].get('class') in ['garden','museum','attraction'])
 return pos(*p['geometry']['coordinates'])
for label in ['拙政园','苏州博物馆','狮子林']:
 a,b=poi(label)
 if label=='苏州博物馆':
  wash(a+45,b-12,54,15)
  text(a+10,b-13,label,13,0,.5,weight=650,anchor='start')
 else:
  wash(a,b-14,42,15)
  text(a,b-14,label,14,0,1.5,weight=650)
 add(f'<rect x="{a-2.3:.1f}" y="{b-2.3:.1f}" width="4.6" height="4.6" fill="{ink}" stroke="{paper}" stroke-width=".95"/>')
# The leader terminates at the transformed POI, not a snapped street centre.
mx,my=pos(x,y)
wash(146,94,70,41)
lines(f'M98 105H180L{mx:.2f},{my:.2f}',red,.85)
text(138,89,'裕兴记',21,0,2.9,red,680)
text(138,117,'西北街十一号',11.5,0,.75,red,550)
add(f'<circle cx="{mx:.2f}" cy="{my:.2f}" r="7.3" fill="{paper}" stroke="{red}" stroke-width="1.05"/><circle cx="{mx:.2f}" cy="{my:.2f}" r="4.7" fill="{red}"/>')
wash(33,38,29,45)
text(33,16,'北',11)
lines('M33 26L26 52L33 47L40 52Z',ink,.8,paper)
lines('M33 26L26 52L33 47Z',ink,.5,ink)
s=100*scale/mpu;wash(121,238,57,20)
lines(f'M84 236h{s:.3f}v4H84Z',ink,.76,paper)
lines(f'M84 236h{s*.5:.3f}v4H84Z',ink,.56,ink)
text(78,238,'0',10,halo=2)
text(141,238,'100 米',10.5,anchor='start',halo=2)
add(f'<rect x=".5" y=".5" width="429" height="259" fill="none" stroke="#8c8979" stroke-width=".6"/></svg>')
Path(__file__).resolve().parents[1].joinpath('assets/xibei.svg').write_text('\n'.join(out),encoding='utf-8')

