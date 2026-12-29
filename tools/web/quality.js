// The embedded plates are usable at once. Decoding a larger drawing must
// never blank the smaller one, even if the reader turns a page mid-request.
const printQuality=(()=>{
 let active=false
 const drawing=new Map()
 const image=name=>{
  const sample=openingPlates[name]
  return 'decoding="sync" data-plate="'+name+'" src="'+(drawing.get(name)?.complete&&drawing.get(name).naturalWidth?pictures[name]:sample.url)+'"'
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
  const pages=document.getElementById('rPages')
  const observeBook=()=>pages.querySelectorAll('img[data-plate]').forEach(img=>observer.observe(img))
  new MutationObserver(records=>{
   for(const record of records)for(const node of record.removedNodes){
    node.querySelectorAll?.('img[data-plate]').forEach(img=>observer.unobserve(img))
   }
   observeBook()
  }).observe(pages,{childList:true})
  observeBook()
  const slot=document.getElementById('read')
  const refresh=()=>{
   const img=slot.querySelector('img[data-plate]')
   if(img&&img.offsetWidth)replace(img)
  }
  new MutationObserver(refresh).observe(slot,{childList:true})
  new ResizeObserver(refresh).observe(slot)
  refresh()
 }
 // The first view keeps its native fonts and drawings until the reader
 // requests the print edition. No layout shift or late font download.
 const option=()=>active?'':'<button data-act="quality">载入精细底图与原图<small>含宋体字库</small></button>'
 function inspect(){
  // Keep the local drawing beneath a detailed inspection, even if offline.
  const img=document.querySelector('#overlay img[data-plate]')
  if(img&&(active||location.protocol!=='file:'))replace(img)
 }
 return {enhance,image,option,inspect}
})()
