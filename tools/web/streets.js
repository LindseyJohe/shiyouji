// Web delivery only. The book already contains all 578 surveys.
// Keep the projection and drawing code shared with the offline edition.
function onlineStreets(pages, render){
 const all=pages.flatMap(page=>page.keys).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])
 const coverage=render(all)
 const status=document.getElementById('atlasNetwork')
 const message=status.querySelector('span')
 const retry=status.querySelector('button')
 const loaded=new Map(),requests=new Map(),failed=new Set()
 let current=render([]),pendingFrame=0,showTimer
 const ready=()=>{
  pendingFrame=0
  // Preserve the original Z, X, Y order. Only fully received streets
  // participate in clipping out a coarser river or road.
  const sheets=all.map(key=>loaded.get(key.join('/'))).filter(Boolean)
  current=render(sheets)
  if(W&&H)drawBase()
  window.dispatchEvent(new Event('atlas:streets'))
 }
 function announce(){
  clearTimeout(showTimer)
  if(failed.size){
   message.textContent='部分街巷图未载入'
   retry.hidden=false;status.hidden=false
  }else if(!requests.size){
   status.hidden=true
  }else{
   showTimer=setTimeout(()=>{
    message.textContent='正在载入街巷'
    retry.hidden=true;status.hidden=false
   },650)
  }
 }
 async function read(page){
  const deadline=new AbortController()
  const timer=setTimeout(()=>deadline.abort(),25000)
  try{
   const res=await fetch(page.src,{signal:deadline.signal,credentials:'same-origin'})
   if(!res.ok)throw Error('street response')
   const data=await res.json()
   if(data.length!==page.keys.length||!data.every((row,i)=>
      row.slice(0,3).join('/')===page.keys[i].join('/')&&Array.isArray(row[3])&&Array.isArray(row[4])))throw Error('street data')
   for(const row of data)loaded.set(row.slice(0,3).join('/'),row)
   page.complete=true
   if(!pendingFrame)pendingFrame=requestAnimationFrame(ready)
  }catch{
   failed.add(page)
  }finally{
   clearTimeout(timer);requests.delete(page);announce()
  }
 }
 function load(page){
  if(page.complete||requests.has(page)||failed.has(page))return
  requests.set(page,read(page));announce()
 }
 function fetchVisible({x,y,s},w,h){
  if(s<295)return
  const dx=w/(2*s*factor),dy=h/(2*s)
  for(const page of pages){
   if(page.complete||page.z===12&&s<1560)continue
   const [l,t,r,b]=page.bounds
   if(l<x+dx&&r>x-dx&&t>y-dy&&b<y+dy)load(page)
  }
 }
 function resume(){
  for(const page of [...failed]){failed.delete(page);load(page)}
  announce()
 }
 retry.addEventListener('click',resume)
 window.addEventListener('online',resume)
 return {
  detailAt:coverage.detailAt,
  clipFiner(...args){return current.clipFiner(...args)},
  ink(ctx,view,w,h){
   fetchVisible(view,w,h)
   return current.ink(ctx,view,w,h)
  },
  words(...args){return current.words(...args)}
 }
}
