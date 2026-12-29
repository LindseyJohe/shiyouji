// The embedded plates are usable at once. Decoding a larger drawing must
// never blank the smaller one, even if the reader turns a page mid-request.
const printQuality=(()=>{
 let active=false
 const drawing=new Map()
 const image=name=>{
  const sample=openingPlates[name]
  if(!sample)return 'src="'+pictures[name]+'"'
  return 'data-plate="'+name+'" src="'+(drawing.get(name)?.complete&&drawing.get(name).naturalWidth?pictures[name]:sample.url)+'"'
 }
 function replace(img){
  const name=img.dataset.plate
  if(drawing.has(name))return
  const fine=new Image()
  drawing.set(name,fine)
  fine.fetchPriority='low'
  fine.onload=()=>{
   for(const target of document.querySelectorAll('img[data-plate="'+name+'"]'))target.src=fine.src
  }
  fine.onerror=()=>drawing.delete(name)
  fine.src=pictures[name]
 }
 function enhance(){
  if(active)return
  active=true
  const faces=document.createElement('style')
  faces.textContent=fontFaces
  document.head.append(faces)
  surveys.enable()
  window.NATION_DATA.refine()
  // Only fetch artwork that actually appears in this spread. Hidden figures
  // become visible on the next zoom or when the reader returns to the map.
  const observer=new IntersectionObserver(records=>{
   for(const {target,isIntersecting} of records)if(isIntersecting){
    replace(target)
    observer.unobserve(target)
   }
  })
  for(const img of document.querySelectorAll('#country img[data-plate],#drawings img[data-plate]'))observer.observe(img)
  const slot=document.getElementById('read')
  const refresh=()=>{
   const img=slot.querySelector('img[data-plate]')
   if(img&&img.offsetWidth)replace(img)
  }
  new MutationObserver(refresh).observe(slot,{childList:true})
  new ResizeObserver(refresh).observe(slot)
  refresh()
 }
 function start(){
  const link=navigator.connection
  const request=performance.getEntriesByType('navigation')[0]
  const slow=request&&request.transferSize!==0&&
   (request.responseStart>1500||request.responseEnd-request.responseStart>1100)
  const economize=location.protocol==='file:'||slow||!navigator.onLine||link?.saveData||['slow-2g','2g','3g'].includes(link?.effectiveType)
  if(!economize)enhance()
 }
 const option=()=>active?'':'<button data-act="quality">载入精细底图与原图<small>含宋体字库</small></button>'
 const zoom=key=>!active&&location.protocol==='file:'?openingPlates[key].url:pictures[key]
 return {start,enhance,image,option,zoom}
})()
