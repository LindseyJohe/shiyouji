// Run as soon as the first part of the document arrives. The following two
// script blocks add the book pages and map, then the full atlas takes over.
// A slow transfer never replaces the reader's text with a progress screen.
const firstPages=(()=>{
 const node=id=>document.getElementById(id)
 const root=node('folio'),pane=node('reader'),pages=node('rPages'),leaf=node('read')
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const pagesByKey=new Map()
 let shelf,draw,selected=0,requested=location.hash.slice(1),pending,expanded=false
 const trail=[]
 const homeTitle=node('imprint')
 homeTitle.querySelector('.imprintSide').textContent='中国　风物总图'
 homeTitle.querySelector('h1').textContent='山河食事'
 homeTitle.querySelector('.epigraph').innerHTML='人间有味是清欢<div>东坡</div>'
 node('foliohead').innerHTML='<span>太湖图　<strong>01</strong></span>'
 function voice(index){
  selected=index
  const v=crab.voices[index]
  const src=firstCrab.url?'src="'+firstCrab.url+'"':'style="visibility:hidden"'
  leaf.innerHTML='<button class="figure crab" data-act="inspect" title="放大图绘"><img alt="河蟹线描" '+src+'><span class="cap">Fig. 01</span>'+icon('expand')+'</button>'+
   '<div class="meta">'+icon('recenter')+crab.place+'<i></i>'+crab.season+'<i></i>'+crab.kind+'</div><h2>'+crab.title+'</h2>'+
   '<div class="voices">'+crab.voices.map((a,i)=>'<button data-voice="'+i+'" aria-pressed="'+(index===i)+'">'+a.who+'</button>').join('')+'</div>'+
   '<div class="refer">'+(v.quote?'<blockquote>「'+escape(v.quote)+'」</blockquote>':'')+
   '<div class="citation">'+escape(v.era+' · '+v.source)+'</div></div><p>'+escape(v.body)+'</p>'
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
 function ink(plate,outline){
  Object.assign(firstCrab,plate)
  const img=leaf.querySelector('.figure img')
  img.src=plate.url;img.style.visibility=''
  const land=new Path2D(outline.land),water=new Path2D(outline.major)
  draw=()=>{
   const view=node('map'),canvas=node('terrain'),g=canvas.getContext('2d')
   const w=view.clientWidth,h=view.clientHeight,scale=Math.min(w/(67*.855),h/41)
   if(!scale)return
   canvas.width=Math.round(w*1.3);canvas.height=Math.round(h*1.3)
   g.setTransform(scale*.0855,0,0,-scale*.1,canvas.width/2-national.x*scale*.855,canvas.height/2+national.y*scale)
   g.lineWidth=10/scale;g.strokeStyle='#466560ac';g.stroke(land)
   g.lineWidth=7/scale;g.strokeStyle='#4269639f';g.stroke(water)
  }
  draw()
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
   drawBase({...national,z:1})
   W=H=base=0
  }
  draw()
  root.dataset.first='map'
 }
 const retry=node('atlasResume')
 const stalled=setTimeout(()=>{retry.hidden=false},8500)
 retry.querySelector('button').onclick=()=>location.reload()
 function click(event){
  const target=event.target.closest('#folio button')
  if(!target)return
  pending?.removeAttribute('aria-busy');pending=null
  const d=target.dataset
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
 voice(0)
 node('foot').innerHTML='<button data-open="shelf">'+icon('pair')+'书与影</button>'
 root.dataset.first='leaf'
 function handover(){
  clearTimeout(stalled);retry.remove()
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
 return {ink,books,atlas,handover}
})()
