// Inline and independent of the application, so a failed core script has a retry.
;(()=>{
 // Address illustrations are independent files. Offer a local retry on the
 // current illustration, including its enlarged view in a modal dialog.
 document.addEventListener('error',e=>{
  const img=e.target
  if(!img.matches?.('.street img, #overlay img')||!img.src.includes('/addresses/'))return
  const holder=img.closest('button')||img
  if(!holder.isConnected||holder.hidden)return
  holder.hidden=true
  const retry=document.createElement('button')
  retry.className='retryStreet'
  retry.textContent='街巷图未载入，点此重试'
  holder.after(retry)
  retry.onclick=()=>{
   retry.remove();holder.hidden=false
   img.src=img.src
  }
 },true)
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
