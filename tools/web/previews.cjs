// Run only when the original plates change. Use the same browser renderer
// as the live atlas. Keep transparent margins around the line work.
const fs=require('node:fs')
const path=require('node:path')
const launch=require('../atlas-browser.cjs')
const dir=path.resolve(__dirname,'../../assets')
;(async()=>{
 const browser=await launch()
 const out={},extra={}
 try{
  const p=await launch.offlinePage(browser,{viewport:{width:800,height:600}})
  const first=['crab','fish','tea','grape','lychee']
  const local=['lotus','junk','shad','steamer','cup','wine','oyster','citrus']
  for(const name of [...first,...local]){
   const vector=fs.readFileSync(path.join(dir,name+'-line.svg'))
   const {main,small}=await p.evaluate(async({src,width,local})=>{
    const img=new Image()
    img.src='data:image/svg+xml;base64,'+src
    await img.decode()
    const w=img.naturalWidth,h=img.naturalHeight
    // Draw large before reducing, since line weights can be sub-pixel.
    const sheet=document.createElement('canvas')
    sheet.width=w;sheet.height=h
    const ctx=sheet.getContext('2d')
    ctx.drawImage(img,0,0)
    const thumb=document.createElement('canvas')
    function plate(px,quality){
     thumb.width=px;thumb.height=Math.round(px*h/w)
     const g=thumb.getContext('2d')
     g.imageSmoothingQuality='high'
     g.drawImage(sheet,0,0,thumb.width,thumb.height)
     return {w,h,url:thumb.toDataURL('image/webp',quality)}
    }
    return {main:plate(width,.85),small:local?plate(102,.66):null}
   },{src:vector.toString('base64'),local:local.includes(name),width:name==='crab'?292:first.includes(name)?120:158})
   if(![main,small||main].every(item=>item.url.startsWith('data:image/webp;base64,')))throw Error('WebP required')
   out[name]=small||main
   if(small)extra[name]=main
   console.log(name,main.w,main.h,out[name].url.length)
  }
 }finally{await browser.close()}
 fs.writeFileSync(path.join(dir,'pocket-plates.json'),JSON.stringify(extra)+'\n')
 fs.writeFileSync(path.join(dir,'opening-plates.json'),JSON.stringify(out)+'\n')
})().catch(e=>{console.error(e);process.exitCode=1})
