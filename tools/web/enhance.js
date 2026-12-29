// Build against a detached fragment. WebKit may otherwise paint the text
// before it finishes decoding data URLs, even with no network requests.
function openSpread(){
 spread.replaceWith(atlasRoot)
 atlasRoot=document
 size()
 desk.openHash()
 document.getElementById('atlasResume').remove()
 // Commit the selected chapter before enabling hover transitions.
 book.getBoundingClientRect()
 book.dataset.ready='yes'
}
spread.dataset.assembled='yes'
const pendingDrawings=[...atlasRoot.querySelectorAll('img[data-plate]')].filter(img=>!img.complete&&img.decode)
if(!pendingDrawings.length)openSpread()
else Promise.allSettled(pendingDrawings.map(img=>img.decode())).then(openSpread)

// Prepare the offline copy independently of the first view.
if(location.protocol!=='file:'&&window.isSecureContext&&'serviceWorker' in navigator){
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
 },{once:true})
}
