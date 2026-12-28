// Inline and independent of the application, so a failed core script has a retry.
;(()=>{
 const cover=document.getElementById('atlasOpening')
 const progress=cover.querySelector('progress'),message=cover.querySelector('p'),retry=cover.querySelector('button')
 const stalled=()=>{message.textContent='地图载入较慢，请检查网络';retry.hidden=false}
 const timer=setTimeout(stalled,18000)
 retry.onclick=()=>location.reload()
 function onLoad(e){
  if(!e.target.matches?.('script[data-sheet]'))return
  progress.value++
 }
 document.addEventListener('load',onLoad,true)
 document.addEventListener('DOMContentLoaded',()=>{
  clearTimeout(timer)
  document.removeEventListener('load',onLoad,true)
  if(cover.dataset.ready==='yes'){
   document.getElementById('folio').inert=false
   cover.remove()
  }else{
   message.textContent='地图没有载入完整，请重试'
   retry.hidden=false
  }
 },{once:true})
})()
