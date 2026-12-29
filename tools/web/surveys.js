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
 // Keep a long transfer alive as long as it is making progress. A lost
 // connection gets one fresh attempt. HTTP errors and bad maps can be
 // retried by the reader without leaving the current page.
 async function receive(sheet,again=true){
  const controller=new AbortController()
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
   if(again&&navigator.onLine&&(controller.signal.aborted||err instanceof TypeError))return receive(sheet,false)
   throw err
  }finally{clearTimeout(timer)}
  return JSON.parse(text)
 }
 async function read(sheet,accept){
  try{
   const update=accept(await receive(sheet))
   if(update)updates.add(update)
   sheet.complete=true
   if(!frame)frame=requestAnimationFrame(paint)
  }catch{
   failed.set(sheet,accept)
  }finally{
   pending.delete(sheet);announce()
  }
 }
 function request(sheet,accept){
  if(!enabled)return false
  if(sheet.complete)return true
  if(!pending.has(sheet)&&!failed.has(sheet)){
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
  for(const [sheet,accept] of [...failed]){
   failed.delete(sheet)
   request(sheet,accept)
  }
  announce()
 }
 retry.addEventListener('click',resume)
 window.addEventListener('online',resume)
 announce()
 return {ensure,basin,heights,enable(){enabled=true}}
})()
