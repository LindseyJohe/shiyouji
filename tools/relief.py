"""Extract numeric heights for terrain hachures from AWS Terrarium (z10)."""
import math,json,subprocess,tempfile,concurrent.futures,pathlib,base64
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
cache=pathlib.Path(tempfile.gettempdir())/'lake-dem'
cache.mkdir(exist_ok=True)
bounds=[119.18,32.25,121.99,30.15]
def proj(x,y):return (x+180)/360*1024,(1-math.asinh(math.tan(math.radians(y)))/math.pi)*512
a,b=proj(*bounds[:2])
c,d=proj(*bounds[2:])
X,Y=int(a),int(b)
rows,cols=int(d)+1-Y,int(c)+1-X
print(X,Y,cols,rows)
dem=np.zeros((256*rows,256*cols))
def fetch(pair):
 i,j=pair
 name=cache/f'{i}-{j}.png'
 if not name.exists():
  subprocess.run(['curl','--max-time','24','--retry','3','-fsSL',f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/{i}/{j}.png','-o',str(name)],check=True)
 t=np.array(Image.open(name)).astype(float)
 dem[(j-Y)*256:(j-Y+1)*256,(i-X)*256:(i-X+1)*256]=t[:,:,0]*256+t[:,:,1]+t[:,:,2]/256-32768
with concurrent.futures.ThreadPoolExecutor(7) as pool:list(pool.map(fetch,((x,y) for x in range(X,int(c)+1) for y in range(Y,int(d)+1))))
nx,ny=854,740
xx,yy=np.meshgrid(np.linspace(a-X,c-X,nx)*256-.5, np.array([(proj(0,l)[1]-Y)*256-.5 for l in np.linspace(bounds[1],bounds[3],ny)]))
z=map_coordinates(gaussian_filter(dem,1.55),[yy,xx],order=1)
z=gaussian_filter(z,.73)
data=np.where(z>26,np.clip(z/4,0,255),0).astype(np.uint8)
print(data.shape,data.max(),(data>0).sum())
out=bytearray()
i=0
for x in data.flatten().tolist():
 if not x:
  i+=1
  if i==255:out.extend([0,i]);i=0
 else:
  if i:out.extend([0,i]);i=0
  out.append(x)
if i:out.extend([0,i])
pathlib.Path('assets/relief.js').write_text('// AWS Terrain Tiles / Mapzen, courtesy of USGS, NASA, partners. See assets/geo-sources.md\nwindow.HEIGHTS='+json.dumps(dict(nx=nx,ny=ny,bounds=bounds,rle=base64.b64encode(out).decode()))+';\n')
