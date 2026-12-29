// Optional street and QR images can be retried without losing the reading.
;(()=>{
 // Leave a way back even if the remainder of the HTML never arrives.
 const resume=document.getElementById('atlasResume')
 const timer=setTimeout(()=>{if(resume.isConnected)resume.hidden=false},8500)
 resume.querySelector('button').onclick=()=>location.reload()
 const capture=event=>{
  const hit=event.target.closest('#folio[data-first=cover] button')
  if(!hit)return
  document.querySelector('#folio button[aria-busy]')?.removeAttribute('aria-busy')
  hit.setAttribute('aria-busy','true')
 }
 document.addEventListener('click',capture)
 document.addEventListener('DOMContentLoaded',()=>{
  clearTimeout(timer)
  document.removeEventListener('click',capture)
  if(resume.isConnected)resume.hidden=false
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
