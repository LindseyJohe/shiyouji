// Main map and reader share a request for each regional sheet or street group.
// While a sheet is loading, retain the broader survey underneath it.
const surveys=(()=>{
 const status=document.getElementById('atlasNetwork')
 const message=status.querySelector('span'),retry=status.querySelector('button')
 const pending=new Set(),failed=new Map(),updates=new Set()
 // A file copy can be used without a route to the host. Its owner opts
 // into regional downloads from the layers menu.
 let enabled=location.protocol!=='file:'
 let frame=0,showTimer
 function announce(){
  const busy=pending.size||frame
  status.dataset.state=failed.size?'failed':busy?'loading':'ready'
  if(failed.size){
   clearTimeout(showTimer);showTimer=null
   message.textContent=[...failed.keys()].every(d=>d.background)?'精细底图未载入，仍可用简图':'部分水系或街巷图未载入'
   retry.hidden=false;status.hidden=false
  }else if(!busy||![...pending].some(d=>!d.background)){
   clearTimeout(showTimer);showTimer=null
   status.hidden=true
  }else{
   retry.hidden=true
   message.textContent='正在载入细图'
   if(!showTimer&&status.hidden)showTimer=setTimeout(()=>{status.hidden=false},650)
  }
 }
 function paint(){
  frame=0
  for(const update of updates)update()
  updates.clear()
  if(W&&H)drawBase()
  window.dispatchEvent(new Event('atlas:surveys'))
  announce()
 }
 async function read(sheet,accept){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),30000)
  try{
   const res=await fetch(sheet.src,{signal:controller.signal,credentials:'same-origin',priority:sheet.background?'low':'auto'})
   if(!res.ok)throw Error('survey response')
   const update=accept(await res.json())
   if(update)updates.add(update)
   sheet.complete=true
   if(!frame)frame=requestAnimationFrame(paint)
  }catch{
   failed.set(sheet,accept)
  }finally{
   clearTimeout(timer);pending.delete(sheet);announce()
  }
 }
 function ensure(sheet,accept){
  if(!enabled)return false
  if(sheet.complete)return true
  if(!pending.has(sheet)&&!failed.has(sheet)){
   pending.add(sheet);announce()
   read(sheet,accept)
  }
  return false
 }
 function basin(sheet){
  return ensure(sheet,data=>{
   if(!Array.isArray(data.water)||data.water.length<2)throw Error('basin data')
   if(data.dem)data.dem.heights=Uint8Array.from(atob(data.dem.data),x=>x.charCodeAt(0))
   Object.assign(sheet,data)
  })
 }
 function heights(sheet){
  return ensure(sheet,data=>{
   if(!data.data||!data.cols||!data.rows)throw Error('height data')
   const heights=Uint8Array.from(atob(data.data),x=>x.charCodeAt(0))
   if(heights.length!==data.cols*data.rows)throw Error('height dimensions')
   Object.assign(sheet,data,{heights})
  })
 }
 function resume(){
  for(const [sheet,accept] of [...failed]){
   failed.delete(sheet)
   ensure(sheet,accept)
  }
  announce()
 }
 retry.addEventListener('click',resume)
 window.addEventListener('online',resume)
 announce()
 return {ensure,basin,heights,enable(){enabled=true}}
})()
