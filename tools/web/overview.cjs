// The first response carries its own small, zoomable copy of the same map.
// Coordinates in the full survey have three decimal places. Store successive
// differences and a line length instead of repeating decimal coordinates.
const assert=require('node:assert/strict')
const layers=['land','lakes','major','rivers']
function pack(lines,scale){
 const bytes=[]
 function put(n){
  while(n>=128){bytes.push(128|(n&127));n>>>=7}
  bytes.push(n)
 }
 let x=0,y=0
 for(const line of lines){
  put(line.length)
  for(const [lon,lat] of line){
   const a=Math.round(lon*scale),b=Math.round(lat*scale)
   const dx=a-x,dy=b-y
   put(dx>=0?2*dx:-2*dx-1)
   put(dy>=0?2*dy:-2*dy-1)
   x=a;y=b
  }
 }
 return Buffer.from(bytes).toString('base64')
}
// Maximum perpendicular deviation in degrees. Only the opening sheet is
// simplified. Keep endpoints and avoid filling collapsed islands or lakes.
function reduce(line,closed,tolerance){
 const keep=new Set([0,line.length-1])
 const stack=[[0,line.length-1]]
 while(stack.length){
  const [first,last]=stack.pop()
  const [a,b]=line[first],dx=line[last][0]-a,dy=line[last][1]-b
  const squared=dx*dx+dy*dy
  let far=-1,max=tolerance*tolerance
  for(let i=first+1;i<last;i++){
   const x=line[i][0]-a,y=line[i][1]-b
   const u=squared?Math.min(1,Math.max(0,(x*dx+y*dy)/squared)):0
   const dist=(x-u*dx)**2+(y-u*dy)**2
   if(dist>max){max=dist;far=i}
  }
  if(far<0)continue
  keep.add(far)
  stack.push([first,far],[far,last])
 }
 const pts=line.filter((_,i)=>keep.has(i))
 if(closed&&pts.length<3)return null
 if(!closed&&pts.length===2&&Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1])<tolerance)return null
 return pts
}
function opening(data){
 const d=data.relief,raw=Buffer.from(d.data,'base64')
 const stride=6,cols=d.cols/stride,rows=d.rows/stride
 assert(Number.isInteger(cols)&&Number.isInteger(rows))
 const samples=Buffer.alloc(cols*rows)
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  samples[y*cols+x]=raw[stride*(y*d.cols+x)]
 }
 const relief={...d,step:d.step*stride,cols,rows,data:samples.toString('base64')}
 const map={scale:32,relief}
 for(const key of layers){
  const coarse=data[key].map(line=>reduce(line,key==='land'||key==='lakes',key==='major'?.038:.069)).filter(Boolean)
  map[key]=pack(coarse,map.scale)
 }
 return map
}
function full(data){
 const map={scale:1000,relief:data.relief}
 for(const key of layers)map[key]=pack(data[key],map.scale)
 // Use the same decoder as the browser to check every coordinate at build time.
 const decoded=decodeNation(map)
 for(const key of layers)assert.deepEqual(decoded[key],data[key])
 return map
}
// Included in the public page verbatim. Do not close over build-only state.
function unpackLines(encoded,scale){
 const raw=atob(encoded),lines=[]
 let i=0,x=0,y=0
 function get(){
  let n=0,shift=0,b
  do{
   if(i>=raw.length||shift>28)throw Error('Incomplete line')
   b=raw.charCodeAt(i++)
   n|=(b&127)<<shift;shift+=7
  }while(b&128)
  return n
 }
 const diff=n=>(n>>>1)^-(n&1)
 while(i<raw.length){
  const length=get(),line=[]
  for(let k=0;k<length;k++){
   x+=diff(get());y+=diff(get())
   line.push([x/scale,y/scale])
  }
  lines.push(line)
 }
 if(!lines.length)throw Error('Missing linework')
 return lines
}
function decodeNation(data){
 const {scale,relief}=data
 if(!scale||!relief?.data)throw Error('Missing national survey')
 const heights=Uint8Array.from(atob(relief.data),c=>c.charCodeAt(0))
 if(heights.length!==relief.rows*relief.cols)throw Error('Incomplete terrain')
 const unpack=encoded=>unpackLines(encoded,scale)
 return {relief:{...relief,heights},land:unpack(data.land),lakes:unpack(data.lakes),major:unpack(data.major),rivers:unpack(data.rivers)}
}
// Before the terrain arrives, use the same coastline and major rivers
// at page scale. Decimal-degree coordinates are projected in the browser.
function outline(data){
 const ink=(key,closed)=>data[key].map(line=>reduce(line,closed,.265)).filter(Boolean)
  .map(line=>'M'+line.map(([x,y])=>Math.round(x*10)+' '+Math.round(y*10)).join(' ')+(closed?'Z':'')).join('')
 return {land:ink('land',true),major:ink('major',false)}
}
module.exports={opening,full,decodeNation,outline,pack,unpackLines}
