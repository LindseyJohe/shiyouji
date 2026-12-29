// Main map and reader share a request for each regional sheet or street group.
// While a sheet is loading, retain the broader survey underneath it.
const surveys=(()=>{
 const status=atlasRoot.getElementById('atlasNetwork')
 const message=status.querySelector('span'),retry=status.querySelector('button')
 const pending=new Set(),failed=new Map(),updates=new Set()
 // A file copy can be used without a route to the host. Its owner opts
 // into regional downloads from the layers menu.
 let enabled=location.protocol!=='file:'
 // WebKit cancels in-flight fetches as soon as navigation starts, before
 // pagehide. They look like an ordinary network failure to the old document.
 // Listen only during a transfer. Never prompt, or delay the new page.
 let leaving=false
 const active=new Set()
 function leave(){
  leaving=true
  clearTimeout(showTimer);showTimer=null
  status.hidden=true
  for(const controller of active)controller.abort()
 }
 function restore(){
  if(!leaving)return
  leaving=false
  resume()
 }
 let preview=false,detailed=false
 function locator(small,render){
  const prior=preview
  preview=prior||small&&!detailed
  try{return render()}finally{preview=prior}
 }
 let frame=0,coalesce=0,showTimer
 function announce(){
  if(leaving)return
  const busy=pending.size||frame||coalesce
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
 // Sheets often arrive together. Rebuild streets and repaint both maps
 // once for a group, without waiting indefinitely for a slow neighbour.
 function commit(){
  clearTimeout(coalesce)
  coalesce=0
  if(!frame)frame=requestAnimationFrame(paint)
 }
 function paint(){
  frame=0
  for(const update of updates)update()
  updates.clear()
  if(W&&H)drawBase()
  window.dispatchEvent(new Event('atlas:surveys'))
  announce()
 }
 // Keep a long transfer alive as long as it is making progress. A lost
 // connection gets one fresh attempt. HTTP errors and bad maps can be
 // retried by the reader without leaving the current page.
 async function receive(sheet,again=true){
  const controller=new AbortController()
  active.add(controller)
  let timer
  function progress(){
   clearTimeout(timer)
   timer=setTimeout(()=>controller.abort(),30000)
  }
  progress()
  let text
  try{
   const res=await fetch(sheet.src,{signal:controller.signal,credentials:'same-origin',priority:sheet.background?'low':'auto'})
   if(!res.ok)throw new Error('survey response')
   if(!res.body?.getReader)text=await res.text()
   else{
    const reader=res.body.getReader(),decoder=new TextDecoder(),chunks=[]
    for(;;){
     const {done,value}=await reader.read()
     if(done)break
     if(value.byteLength)progress()
     chunks.push(decoder.decode(value,{stream:true}))
    }
    chunks.push(decoder.decode())
    text=chunks.join('')
   }
  }catch(err){
   if(!leaving&&again&&navigator.onLine&&(controller.signal.aborted||err instanceof TypeError))return receive(sheet,false)
   throw err
  }finally{active.delete(controller);clearTimeout(timer)}
  return JSON.parse(text)
 }
 async function read(sheet,accept){
  try{
   const update=accept(await receive(sheet))
   if(update)updates.add(update)
   sheet.complete=true
   if(!coalesce&&!frame)coalesce=setTimeout(commit,75)
  }catch{
   failed.set(sheet,accept)
  }finally{
   pending.delete(sheet)
   if(!pending.size){
    window.removeEventListener('beforeunload',leave)
    if(coalesce)commit()
   }
   announce()
  }
 }
 function request(sheet,accept){
  if(sheet.complete)return true
  if(!enabled||preview||leaving)return false
  if(!pending.has(sheet)&&!failed.has(sheet)){
   if(!pending.size)window.addEventListener('beforeunload',leave)
   pending.add(sheet);announce()
   read(sheet,accept)
  }
  return false
 }
 function ensure(sheet,accept){
  return request(sheet,encoded=>accept(restoreSurvey(encoded)))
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
  if(leaving)return
  for(const [sheet,accept] of [...failed]){
   failed.delete(sheet)
   request(sheet,accept)
  }
  announce()
 }
 retry.addEventListener('click',resume)
 window.addEventListener('online',resume)
 window.addEventListener('pagehide',leave)
 // Back-forward cache, or a cancelled navigation followed by new input.
 window.addEventListener('pageshow',restore)
 window.addEventListener('pointerdown',restore,{capture:true,passive:true})
 window.addEventListener('keydown',restore,true)
 announce()
 return {ensure,basin,heights,locator,enable(){enabled=detailed=true}}
})()
