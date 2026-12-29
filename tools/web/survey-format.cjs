// All edits here are lossless. The build runs the browser decoder against
// every sheet and compares the complete object, including the original paths.
const assert=require('node:assert/strict')
const {pack,unpackLines}=require('./overview.cjs')

function linework(path){
 if(!path)return ''
 const close=path.endsWith('Z')
 const lines=path.slice(1,close?-1:undefined).split(close?'ZM':'M')
 const points=lines.map(line=>line.split(' ').map(pair=>pair.split(',').map(Number)))
 return (close?'Z':'M')+pack(points,1)
}
function shorelines(paths){
 // A few Taihu polygons have seven decimal places. Keep their original
 // points separate so the rest of the sheet can use four-decimal deltas.
 const precise=[]
 const regular=paths.filter((line,i)=>{
  if(line.every(pt=>pt.every(n=>Math.round(n*10000)/10000===n)))return true
  precise.push([i,line])
  return false
 })
 return [pack(regular,10000),precise]
}
function elevations(sheet){
 const {data,...meta}=sheet
 const bytes=Buffer.from(data,'base64')
 for(let i=bytes.length-1;i>=sheet.cols;i--)bytes[i]-=bytes[i-sheet.cols]
 return {...meta,delta:bytes.toString('base64')}
}
function shrink(sheet){
 if(Array.isArray(sheet))return {tiles:sheet.map(([z,x,y,paths,names])=>[z,x,y,paths.map(linework),names])}
 if(sheet.water)return {basin:sheet.water.map(linework),dem:sheet.dem&&elevations(sheet.dem)}
 if(sheet.relief)return {...sheet,relief:elevations(sheet.relief)}
 if(sheet.lakes){
  const {bounds,...layers}=sheet
  return {bounds,coast:Object.entries(layers).map(([k,v])=>[k,...shorelines(v)])}
 }
 if(sheet.cols&&sheet.data)return elevations(sheet)
 throw Error('Unknown survey')
}
// Included in the browser. Retain the original renderer for every map scale.
function restoreSurvey(data){
 function path(s){
  if(!s)return ''
  const end=s[0]==='Z'?'Z':''
  return unpackLines(s.slice(1),1).map(points=>'M'+points.join(' ')+end).join('')
 }
 function height({delta,...meta}){
  const pixels=Uint8Array.from(atob(delta),c=>c.charCodeAt(0))
  if(pixels.length!==meta.cols*meta.rows)throw Error('Incomplete height layer')
  for(let i=meta.cols;i<pixels.length;i++)pixels[i]+=pixels[i-meta.cols]
  const parts=[]
  for(let i=0;i<pixels.length;i+=8192)parts.push(String.fromCharCode(...pixels.subarray(i,i+8192)))
  return {...meta,data:btoa(parts.join(''))}
 }
 if(data.tiles)return data.tiles.map(([z,x,y,paths,names])=>[z,x,y,paths.map(path),names])
 if(data.basin){
  const result={water:data.basin.map(path)}
  if(data.dem)result.dem=height(data.dem)
  return result
 }
 if(data.coast){
  const result=data.bounds?{bounds:data.bounds}:{}
  for(const [key,lines,precise] of data.coast){
   const paths=unpackLines(lines,10000)
   for(const [i,original] of precise)paths.splice(i,0,original)
   result[key]=paths
  }
  return result
 }
 if(data.relief?.delta)return {...data,relief:height(data.relief)}
 return data.delta?height(data):data
}
function encodeSurvey(sheet){
 const encoded=JSON.stringify(shrink(sheet))
 assert.deepEqual(restoreSurvey(JSON.parse(encoded)),JSON.parse(JSON.stringify(sheet)))
 return encoded
}
module.exports={encodeSurvey,restoreSurvey}
