// The first part of the document already contains a usable reading. Each
// later block can finish independently before the full atlas takes over.
// A slow transfer never replaces the reader's text with a progress screen.
const firstPages=(()=>{
 const node=id=>document.getElementById(id)
 const root=node('folio'),pane=node('reader'),pages=node('rPages'),leaf=node('read')
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const pagesByKey=new Map()
 let shelf,draw,selected=0,requested=location.hash.slice(1),pending,expanded=false
 const trail=[]
 const homeTitle=node('imprint')
 const introduction={subtitle:'中国　风物总图',title:'山河食事',verse:'人间有味是清欢',seal:'东坡'}
 const pins=new Map()
 let resize
 function heading(place){
  homeTitle.querySelector('.imprintSide').textContent=place.subtitle
  homeTitle.querySelector('h1').textContent=place.title
  const verse=homeTitle.querySelector('.epigraph'),seal=document.createElement('div')
  seal.textContent=place.seal
  verse.replaceChildren(place.verse,seal)
 }
 heading(introduction)
 function voice(index){
  selected=index
  leaf.innerHTML=firstReading(crab,index,firstCrab,icon)
 }
 function show(key){
  requested=key
  const entry=pagesByKey.get(key)
  if(key&&!shelf)return
  if(!entry)requested=''
  pane.hidden=!entry
  root.classList.toggle('reading',!!entry)
  node('shelfLink').setAttribute('aria-pressed',String(!!entry))
  if(entry){
   pages.innerHTML=shelf.html(entry)
   pages.scrollTop=0
   node('rTitle').textContent=shelf.name(entry)
   node('rFoot').innerHTML=shelf.footer(entry,'','')
   if(trail.at(-1)!==key)trail.push(key)
  }else trail.length=0
  draw?.()
 }
 function ink(plate){
  Object.assign(firstCrab,plate)
  const img=leaf.querySelector('.figure img')
  img.src=plate.url;img.closest('button').style.visibility=''
 }
 function mark(id){
  heading(pins.get(id)?.place||introduction)
  for(const {place,button} of pins.values())button.classList.toggle('lit',place.id===(id||'lake'))
 }
 function trace(outline,places){
  const view=node('map')
  for(const place of places){
   const button=document.createElement('button')
   button.className='chapterSeal'+(place.id==='bashu'?' west':'')
   button.dataset.early=place.id
   const name=document.createElement('span')
   name.textContent=place.name;button.title=place.title
   button.append(document.createElement('i'),name)
   node('country').append(button)
   pins.set(place.id,{place,button})
  }
  mark(pending?.dataset.act)
  resize=new ResizeObserver(()=>draw?.())
  resize.observe(view)
  const land=new Path2D(outline.land),water=new Path2D(outline.major)
  draw=()=>{
   const canvas=node('terrain'),g=canvas.getContext('2d')
   const w=view.clientWidth,h=view.clientHeight,scale=Math.min(w/(67*.855),h/41)
   if(!scale)return
   plot(w,h,scale)
   canvas.width=Math.round(w*1.3);canvas.height=Math.round(h*1.3)
   g.setTransform(scale*.0855,0,0,-scale*.1,canvas.width/2-national.x*scale*.855,canvas.height/2+national.y*scale)
   g.lineWidth=10/scale;g.strokeStyle='#466560ac';g.stroke(land)
   g.lineWidth=7/scale;g.strokeStyle='#4269639f';g.stroke(water)
  }
  draw()
 }
 function plot(w,h,scale){
  for(const {place,button} of pins.values()){
   button.hidden=h<205||w<270
   button.style.left=w/2+(place.x-national.x)*scale*.855+'px'
   button.style.top=h/2+(national.y-place.y)*scale+'px'
  }
 }
 function books(){
  shelf=createBookshelf({byKey:pagesByKey,esc:escape,credit:()=>'',highlight:escape})
  show(requested)
  root.dataset.first='reading'
 }
 function atlas(){
  // Never fetch detailed surveys from an intermediate viewport. The entry
  // map uses the native renderer with the same projection as the final one.
  draw=()=>{
   W=map.clientWidth;H=map.clientHeight
   if(!W||!H)return
   base=Math.min(W/(67*factor),H/41,26)
   plot(W,H,base)
   drawBase({...national,z:1})
   W=H=base=0
  }
  draw()
  root.dataset.first='map'
 }
 function click(event){
  const target=event.target.closest('#folio button')
  if(!target)return
  pending?.removeAttribute('aria-busy');pending=null
  const d=target.dataset
  if(d.early){
   node('extent').querySelector('[data-act="'+d.early+'"]').click()
   return
  }
  if(pins.size)mark(d.act)
  if(d.voice!=null){voice(Number(d.voice));return}
  if(d.act==='sheet'){root.classList.toggle('expanded',expanded=!expanded);draw?.();return}
  if(d.r==='close'||d.act==='home'){show('');return}
  if(d.open&&(d.open==='shelf'||pagesByKey.has(d.open))){show(d.open);return}
  // Preserve a tap on a control (e.g. search) while its handlers arrive.
  if(target.isConnected){
   pending=target
   target.setAttribute('aria-busy','true')
   if(target.id==='todayLink')show('')
  }
 }
 function hash(){show(location.hash.slice(1))}
 root.addEventListener('click',click)
 window.addEventListener('hashchange',hash)
 root.dataset.first='leaf'
 const firstTap=root.querySelector('button[aria-busy]')
 if(firstTap){
  firstTap.removeAttribute('aria-busy')
  firstTap.click()
 }
 function handover(){
  node('atlasResume').remove()
  resize?.disconnect()
  for(const {button} of pins.values())button.remove()
  pins.clear()
  window.removeEventListener('hashchange',hash);root.removeEventListener('click',click)
  const position=pages.scrollTop,scroll=leaf.scrollTop
  const sources=!!pages.querySelector('details[open]')
  const waiting=pending?.dataset
  pending?.removeAttribute('aria-busy')
  root.classList.remove('reading','expanded')
  pane.hidden=true
  node('shelfLink').setAttribute('aria-pressed','false')
  delete root.dataset.first
  const opened=trail.slice()
  return {voice:selected,expanded,restore(reader){
   leaf.scrollTop=scroll
   const original=location.hash.slice(1)
   if(original&&opened[0]===original){reader.openHash();opened.shift()}
   else if(original&&pagesByKey.has(original)){
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
   }
   for(const key of opened)reader.open(key)
   if(sources)pages.querySelector('details')?.setAttribute('open','')
   if(requested)pages.scrollTop=position
   if(pending?.isConnected)pending.click()
   else if(waiting?.act==='inspect')leaf.querySelector('.figure')?.click()
   pagesByKey.clear();shelf=draw=pending=null
  }}
 }
 return {trace,ink,books,atlas,handover}
})()
