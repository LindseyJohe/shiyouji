// Optional street and QR images can be retried without losing the reading.
;(()=>{
 // The excerpt is a recovery path, even when only the beginning arrives.
 const resume=document.getElementById('atlasResume')
 const show=()=>{if(resume.isConnected)resume.hidden=false}
 const timer=setTimeout(show,8000)
 resume.querySelector('button').onclick=()=>location.reload()
 document.addEventListener('DOMContentLoaded',()=>{
  if(document.querySelector('#atlasSpread[data-assembled]'))return
  clearTimeout(timer)
  show()
 },{once:true})
 document.addEventListener('error',e=>{
  const img=e.target
  if(!img.matches?.('.street img, #overlay img')||!/(addresses|codes)\//.test(img.src))return
  const holder=img.closest('button')||img
  if(!holder.isConnected||holder.hidden)return
  holder.hidden=true
  const retry=document.createElement('button')
  retry.className='retryStreet'
  retry.textContent=(img.src.includes('/codes/')?'导航码':'街巷图')+'未载入，点此重试'
  holder.after(retry)
  retry.onclick=()=>{
   retry.remove();holder.hidden=false
   img.src=img.src
  }
 },true)
})()
