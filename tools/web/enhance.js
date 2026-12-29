// Allow the first drawing and any linked text to reach the screen before
// starting optional fetches. The paper grain is independent of the text.
document.getElementById('folio').dataset.ready='yes'
window.addEventListener('DOMContentLoaded',()=>{
 printQuality.start()
 if(location.protocol!=='file:'&&window.isSecureContext&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
 }
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if('requestIdleCallback' in window)window.requestIdleCallback(paper,{timeout:1500})
  else setTimeout(paper,0)
 }))
},{once:true})
