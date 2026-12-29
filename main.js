const pictures={shad:'assets/shad-line.svg',steamer:'assets/steamer-line.svg',cup:'assets/cup-line.svg',wine:'assets/wine-line.svg',oyster:'assets/oyster-line.svg',citrus:'assets/citrus-line.svg',grape:'assets/grape-line.svg',lychee:'assets/lychee-line.svg',crab:'assets/crab-line.svg',lotus:'assets/lotus-line.svg',fish:'assets/fish-line.svg',tea:'assets/tea-line.svg',junk:'assets/junk-line.svg'}
Object.assign(layers,{places:true,stops:true,roads:true})
const home={...state},book=$('#folio'),leaf=$('#leaf'),read=$('#read'),drawer=$('#drawer'),dialog=$('#dialog'),tip=$('#hover')
const kinds=['水鲜','茶','果蔬','席点'],reduce=matchMedia('(prefers-reduced-motion:reduce)')
const icon=k=>`<svg aria-hidden="true"><use href="#${k}"/></svg>`
const btn=(a,label,s=a)=>`<button data-act="${a}" title="${label}" aria-label="${label}">${icon(s)}</button>`
const link=(url,txt)=>desk.credit(url,txt)
const all=library.flatMap(d=>d.voices.map((v,i)=>({d,v,i})))
let current=crab,voice=0,fixed=null,filter=null,saved=new Set(),expanded=false
try {saved=new Set(JSON.parse(localStorage.getItem('taihuMarks')||'[]').filter(id=>dict[id]))} catch{}
let toastTimer
function toast(msg){
 clearTimeout(toastTimer)
 $('#toast').textContent=msg;$('#toast').classList.add('live')
 toastTimer=setTimeout(()=>$('#toast').classList.remove('live'),2200)
}
function matches(d,f=filter){
 if(!f)return true
 if(f.key==='course')return courses[f.value][2].includes(d.id)
 if(f.key==='who')return d.voices.some(v=>v.who===f.value)
 if(f.key==='era')return d.voices.some(v=>eraMatches(v.era,f.value))
 return d[f.key]===f.value
}
const visible=()=>window.trailReadings()||library.filter(d=>matches(d))
const outlying=library.filter(d=>!d.region)
const turnPages=()=>filter||fixed?visible():current.region?chapters[current.region].entries:outlying
const isWide=()=>book.classList.contains('wide')
const compactScreen=matchMedia('(max-width:690px)')
const mobile=()=>compactScreen.matches
const chosen=d=>fixed?.d===d||d===current
const loc=d=>pos(d.lon,d.lat)
function coords(x=state.x,y=state.y){$('#where').textContent=degree(x)+' E　'+degree(y)+' N'}

// Separately anchored vignettes and labels share the same projection as the water and relief.
const scene=[
 ['yangxian','tea',119.79,31.545,.244,-12],
 ['lakeCrab','crab',120.541,31.498,.245,7],
 ['heye','lotus',120.972,31.166,.245,5],
 ['lu','fish',120.484,30.94,.264,-12],
 ['yinyu','junk',120.195,31.22,.12,0]
]
const type=[
 [120.035,31.187,'太湖','big',0],
 [119.864,30.923,'天目余脉','small',-30],
 [120.612,30.882,'江南运河','small',62],
 [120.93,31.057,'汾湖','small',-12],
 [120.378,31.418,'贡湖湾','small',-10],
 [120.3,30.964,'东太湖','small',18]
]
const anchors={crab:'e',lakeCrab:'ne',huishan:'e',yangshan:'w',xun:'e',yinyu:'e',yangxian:'w',guzhu:'w',xisaishan:'w',xishan:'w',biluo:'e',lu:'e',ao:'se',bing:'w',ling:'e',heye:'w'}
const dirs={e:[1,0],w:[-1,0],nw:[-1,-1],ne:[1,-1],sw:[-1,1],se:[1,1],s:[0,1],n:[0,-1]}
// Short editorial headings, one per reading. These are navigation, not quotations.
const captions={
 crab:['自剥自食为妙','做东的体面','分批下锅的工夫','攒钱过蟹秋'],
 lakeCrab:['席上谁是寇仇','一只好蟹多大'],huishan:['来试人间第二泉'],xun:['碗边识远客'],yangshan:['桃熟须吸'],
 yinyu:['一味冰鲜','蚕与银鱼'],yangxian:['百草不敢先开花'],guzhu:['灯前合作一家春','阴岭芽未吐'],
 xisaishan:['桃花流水鳜鱼肥','两处西塞山'],xishan:['玻璃瓶里的夏天'],biluo:['吓杀人香'],
 lu:['吴江水兮鲈鱼肥','直为鲈鱼也自贤'],bing:['一枚棋子的酥'],ling:['菱生百里','无角的绿菱'],heye:['新荷一尺高'],ao:['三张半桌子']
}
for(const v of window.AFAR)captions[v.id]=[v.title]
function note(d,i){
 const v=d.voices[i]
 return `<button data-index="${i}" data-id="${d.id}" aria-label="${d.place} · ${v.who} · ${captions[d.id][i]}"><span>${captions[d.id][i]}</span><small>${d.id==='yinyu'&&i?'无锡传说':v.who}</small></button>`
}
function annotations(ranked,avoid,soft){
 let lines=''
 const near=state.z>=1.44&&P>455
 const details=near||filter&&W>570
 $('#notes').hidden=!layers.notes||(!details&&(W<675||H<510))||H<235
 if($('#notes').hidden)return lines
 const size=W<670?48:56,h=W<670?147:172
 for(let d of ranked){
  const el=d.notes
  el.hidden=true
  if(d.afar||d.label.hidden||!matches(d))continue
  // In the overview two short inscriptions occupy the margins of the sheet.
  if(!details&&!['xisaishan','guzhu','lakeCrab'].includes(d.id))continue
  let count=0
  d.voices.forEach((v,i)=>{
   const a=el.children[i]
   a.hidden=!details?i>0:['who','era'].includes(filter?.key)&&filter.value!==v[filter.key]
   if(!a.hidden)count++
   a.classList.toggle('now',details&&chosen(d)&&i===(current===d?voice:fixed.voice))
  })
  if(!count)continue
  const [x,y]=loc(d),w=size*count+8
  let spots=[[x-w-38,y-h-12],[x+40,y-h-12],[x-w-48,y+24],[x+42,y+28],[x-w*.5,y-h-48],[x-w*.5,y+54]]
  if(!details){
    if(d.id==='guzhu')spots=[[x-w-124,y-42],[x-w-111,y-28],[x-w-76,y-25]]
    else if(d.id==='lakeCrab')spots=[[x+120,y-h-13],[x+95,35],[x+78,y-h-2]]
    else spots=[[x+43,y-33],[x+34,y-53],[x+50,y-h+36]]
  }
  for(let [l,t] of spots){
    const rect=[l,t,l+w,t+h]
    if(l<25||l+w>W-30||t<30||t+h>H-18)continue
    if(avoid.some(b=>intersects(rect,b,6))||soft.some(b=>intersects(rect,b,4)))continue
    put(el,l,t);el.hidden=false
    const u=clamp(x,l,l+w),v=clamp(y,t+6,t+h-12)
    lines+=`<path stroke="#70695f" stroke-width=".78" stroke-dasharray="1.6 2.8" d="M${x} ${y}L${u} ${v}"/>`
    avoid.push(rect)
    break
  }
 }
 return lines
}
function distance(a,b,round=true){
 const hav=u=>Math.sin(u*rad/2)**2
 const km=12742*Math.asin(Math.sqrt(hav(b.lat-a.lat)+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*hav(b.lon-a.lon)))
 return round?Math.round(km):km
}
function digest(d,i,which){
 const v=d.voices[i],text=v.quote||v.body.match(/^.*?[。？]/)?.[0]||captions[d.id][i]
 return `<button class="digest" data-act="${which?'seeCurrent':'seeFixed'}" aria-pressed="${!!which}"><small>${d.place} · ${v.who}</small><b>${d.title}</b><span>${text}</span></button>`
}
function reveal(which){
 $$('.digest').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===which)))
 $$('.pairItem').forEach((el,i)=>el.classList.toggle('show',i===which))
 read.scrollTop=0
}

function install(){
 installAtlas()
 $('#notes').innerHTML=library.map(d=>`<div>${d.voices.map((_,i)=>note(d,i)).join('')}</div>`).join('')
 $('#names').innerHTML=library.map(d=>`<button data-id="${d.id}" class="dot g${kinds.indexOf(d.kind)}" aria-label="${d.place} · ${d.title}"><i></i></button><button tabindex="-1" class="label" data-id="${d.id}"><b>${d.place}</b><sup>${d.num}</sup><small>${d.title}</small></button>`).join('')
 $('#drawings').innerHTML=scene.map(([id,a])=>`<button data-id="${id}" aria-label="图绘 · ${dict[id].title}"><img draggable="false" src="${pictures[a]}" alt=""></button>`).join('')
 $('#legendText').innerHTML=type.map(([,,t,c])=>`<span class="${c}">${t}</span>`).join('')
 $('#facets').innerHTML=kinds.map((k,i)=>`<button data-by="kind" data-v="${k}"><span class="glyph g${i}"><i></i></span>${k}</button>`).join('')
 library.forEach((d,i)=>{
   d.notes=$('#notes').children[i]
   d.dot=$('#names .dot[data-id="'+d.id+'"]')
   d.label=$('#names .label[data-id="'+d.id+'"]')
 })
}
function measure(){
 for(let d of library){d.label.hidden=false;d.label.classList.remove('short')}
 for(let d of library){
   d.w=d.label.offsetWidth;d.h=d.label.offsetHeight
   d.brief=d.label.querySelector('b').offsetWidth+1
 }
}
function intersects(a,b,m=0){return a[0]-m<b[2]&&a[1]-m<b[3]&&a[2]+m>b[0]&&a[3]+m>b[1]}
const centered=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2]
function placeNames(){
 let lines='',avoid=[],soft=[],scale=Math.min(P/Math.pow(state.z,.58),960)
 const {local,cords}=survey(avoid,soft)
 lines+=cords
 const cropped=mobile()&&expanded&&!isWide()
 avoid.push([W-(cropped?75:small?43:70),H-(cropped?76:small?138:185),W,H])
 if(!cropped)avoid.push([0,H*.78,W*.15,H])
 if(filter&&!eraRibbon.isActive()){
   const b=$('#filter').getBoundingClientRect(),origin=map.getBoundingClientRect()
   avoid.push([b.left-origin.left-4,b.top-origin.top-4,b.right-origin.left+4,b.bottom-origin.top+4])
 }
 if(fixed){
   let [x,y]=mapPoint(fixed.d).pt,[u,v]=mapPoint(current).pt
   lines+=`<path stroke="#9e3927" stroke-dasharray="4 4" stroke-width="1.35" d="M${x} ${y}Q${(x+u)/2+(v-y)*.14} ${(y+v)/2-(u-x)*.14} ${u} ${v}"/>`
 }
 lines+=authorTrailOverlay()
 for(let d of library){
  const [x,y]=loc(d),off=folded(d)||alongTrail()&&!matches(d)&&!chosen(d)||x<4||x>W-4||y<5||y>H-5
  d.dot.hidden=off;d.label.hidden=off||(!layers.words&&!chosen(d))
  if(off)continue
  put(d.dot,x,y)
  avoid.push(centered(x,y,15,15))
 }
 if(local)scene.forEach(([id,a,lo,la,k,r],i)=>{
   // Keep the engraved margins clear of the cartouche on tall sheets.
   if(id==='yangxian'){
    lo=Math.max(lo,home.x-W*(W<525?.252:.237)/(base*factor))
    if(W<525)la=31.625
   }
   if(id==='heye')lo=Math.min(lo,home.x+W*.38/(base*factor))
   if(id==='lu'&&W<525)la=30.905
   let el=$('#drawings').children[i],[x,y]=pos(lo,la),w=scale*k
   if(small)w*=.86
   if(W<525&&(id==='yangxian'||id==='heye'))w*=.88
   put(el,x,y);el.style.width=w+'px';el.style.rotate=r+'deg'
   el.style.opacity=matches(dict[id])?1:.22
   if(layers.sketch)soft.push(centered(x,y,w*.89,w*(a==='fish'?.44:.66)))
 })
 const [tx,ty]=pos(type[0][0],type[0][1])
 if(local&&layers.words)soft.push(centered(tx,ty,Math.min(W*.043,60),Math.min(W*.122,140)))
 const ranked=library.slice().sort((a,b)=>priority(b)-priority(a))
 function priority(d){return chosen(d)?5:!matches(d)?0:d.voices.length>1?3:1}
 for(let d of ranked){
  if(d.label.hidden)continue
  const [x,y]=loc(d),s=small?11:14
  let best,loss=Infinity,brief=false
  const pref=anchors[d.id]||({kashgar:'e',chamdo:'w',jianxi:'w',qaidam:'w',fengshan:'e',bsXi:'nw',bsRong:'e',bsMeng:'w',bsFu:'w',bsKui:'se',bsZhong:'ne',lnGuangzhou:'nw',lnXinhui:'se',lnZengcheng:'n',lnShunde:'w',lnDanzhou:'e',bjzhu:'se',bjmei:'sw',bjxiang:'ne',bjcao:'se',bjfan:'ne',bjjin:'w',bjliang:'nw',liangzhou:"w",urumqi:"s",chengdu:"w",liuzhou:"w",beijing:"w",huizhou:"e",changan:"nw",ningguta:"w",huangzhou:"sw",bianjing:"n"})[d.id]||"e",canShort=small&&!chosen(d)
  const spare=atNation()&&small&&!filter&&!chosen(d)&&!['urumqi','kashgar','ningguta'].includes(d.id)
  for(let mode=spare?1:0;mode<=(canShort?1:0);mode++){
   let w=mode?d.brief:d.w,h=mode?18:d.h
   for(let name of [pref,...Object.keys(dirs)]){
    const [i,j]=dirs[name],l=x+i*s-(1-i)*w/2,t=y+j*(i?6:s)-(1-j)*h/2,box=[l,t,l+w,t+h]
    const o=(l<8||t<(layers.grids?22:7)||l+w>W-(layers.grids?21:8)||t+h>H-8)?100:0
    const cost=o+(avoid.some(rect=>intersects(box,rect,3))?60:0)+(soft.some(rect=>intersects(box,rect,4))?8:0)+mode*2
    if(loss>cost){loss=cost;best=box;brief=!!mode}
    if(!cost)break
   }
   if(!loss)break
  }
  d.label.classList.toggle('short',brief)
  if(loss>=60){
    if(!d.afar&&!chosen(d)){d.label.hidden=true;continue}
    const reserve=[[-1,-1],[1,0],[-1,1],[0,-1],[1,1],[-1,0],[1,-1],[0,1]]
    let found
    for(const short of (spare?[true]:[false,true])){
     const ww=short?d.brief+1:d.w,hh=short?19:d.h
     for(let step=25;step<(small?88:118)&&!found;step+=8){
      for(const [a,b] of reserve){
       const box=centered(x+a*step,y+b*step,ww,hh)
       if(box[0]>5&&box[2]<W-8&&box[1]>18&&box[3]<H-9&&!avoid.some(r=>intersects(r,box,3))&&!soft.some(r=>intersects(r,box,2))){found=box;break}
      }
     }
     if(found){d.label.classList.toggle('short',short);break}
    }
    if(!found){d.label.hidden=true;continue}
    best=found
  }
  let [x1,y1,x2,y2]=best
  put(d.label,x1,y1);avoid.push(best)
  let a=clamp(x,x1,x2),b=clamp(y,y1,y2)
  if(!small||d.afar)lines+=`<path stroke="${chosen(d)?'#9e3927':'#72736a'}" opacity="${matches(d)?.85:.25}" d="M${x} ${y}L${a} ${b}"/>`
 }
 if(local)lines+=annotations(ranked,avoid,soft)
 else $('#notes').hidden=true
 lines+=marginalia(avoid,soft,local)
 type.forEach(([lo,la,t,c,r],i)=>{
  const el=$('#legendText').children[i],[x,y]=pos(lo,la)
  el.hidden=!layers.words||(i!==0&&(P<660||avoid.concat(soft).some(rect=>intersects(centered(x,y,t.length*15,22),rect))))
  if(!el.hidden){put(el,x,y);el.style.rotate=r+'deg'}
 })
 nearbyReading(avoid)
 mapExclusions=[...avoid,...soft]
 $('#links').innerHTML=lines
 graticule();coords()
}
function paint(full=false){
 P=base*state.z
 placeNames()
 if(full)drawBase();else refresh()
}
function mark(){
 for(let d of library){
  for(let el of [d.label,d.dot]){
   el.classList.toggle('sel',current===d);el.classList.toggle('pair',fixed?.d===d)
   el.classList.toggle('dim',!matches(d)&&!chosen(d));el.setAttribute('aria-pressed',String(chosen(d)))
  }
 }
 $$('#facets button').forEach(el=>el.setAttribute('aria-pressed',String(filter?.value===el.dataset.v)))
 const ribbonOn=eraRibbon.isActive()
 $('#filter').innerHTML=filter&&!ribbonOn?`<button data-act="clear">${filter.value}　${visible().length} 处 ${icon('exit')}</button>`:''
 eraRibbon.sync()
 if(W){measure();placeNames()}
}
function size(){
 const overview=base?atSpread():'nation'
 if(!map.clientWidth||!map.clientHeight)return
 W=map.clientWidth;H=map.clientHeight
 small=W<670||H<420
 if(state.z===1&&state.x===home.x)state.x=W<525?120.33:120.263
 home.x=W<525?120.33:120.263
 base=Math.min(W*(W<525?.743:.715),H*.81)
 if(overview)Object.assign(state,chartView(overview))
 else state.z=clamp(state.z,nationZoom(),upperZoom())
 map.classList.toggle('compact',small&&state.z<1.48)
 measure();paint(true)
}
let travel=0
function camera(x,y,z){
 z=clamp(z,nationZoom(),upperZoom(x,y))
 state.x=clamp(x,73,136)
 state.y=clamp(y,4,54)
 state.z=z
 if(map.classList.contains('compact')!==(small&&z<1.48)){
   map.classList.toggle('compact',small&&z<1.48);measure()
 }
 paint()
}
function move(x,y,z){
 z=Math.min(z,upperZoom(x,y))
 cancelAnimationFrame(travel);clearTip()
 const from={...state}
 const begin=performance.now()
 const range=Math.max(Math.abs(x-from.x)*factor/W,Math.abs(y-from.y)/H)*base
 const middle=Math.max(nationZoom(),.65/range)
 const via=middle<Math.min(z,from.z)*.68?{x:(x+from.x)/2,y:(y+from.y)/2,z:middle}:null
 const duration=via?850:Math.abs(Math.log(z/from.z))>1.3?720:355
 const to={x,y,z}
 function run(time){
  const t=reduce.matches?1:clamp((time-begin)/duration,0,1)
  const [a,b,u]=!via?[from,to,t]:t<.5?[from,via,t*2]:[via,to,2*t-1]
  const k=u*u*(3-2*u),scale=a.z*(b.z/a.z)**k
  const f=Math.abs(a.z-b.z)<1e-7?k:(1/scale-1/a.z)/(1/b.z-1/a.z)
  if(t===1){camera(x,y,z);if(canvas.style.transform){clearTimeout(redraw);drawBase()}}
  else camera(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,scale)
  if(t<1)travel=requestAnimationFrame(run)
 }
 travel=requestAnimationFrame(run)
}
function zoom(mult,x=W/2,y=H/2,animate=false){
 cancelAnimationFrame(travel)
 const target=upperZoom(state.x+(x-W/2)/(P*factor),state.y-(y-H/2)/P)
 const z=clamp(state.z*mult,nationZoom(),Math.max(upperZoom(),target))
 if(z===state.z&&z!==nationZoom())return
 const dx=(x-W/2)*(1-state.z/z)/P/factor,dy=(y-H/2)*(1-state.z/z)/P
 const go=animate?move:camera
 if(z===nationZoom())go(national.x,national.y,z)
 else go(state.x+dx,state.y-dy,z)
}
function ensure(focus=false){
 if(fixed){
   const a=fixed.d,b=current
   if(a.afar||b.afar){fitReadings([a,b]);return}
   const z=clamp(Math.min(W*.58/(base*factor*Math.abs(a.lon-b.lon)),H*.56/(base*Math.abs(a.lat-b.lat))),1,3.3)
   if(z<=1.2)move(home.x,home.y,1)
   else move((a.lon+b.lon)/2,(a.lat+b.lat)/2,z)
 }else{
   const [x,y]=loc(current)
   if(current.afar){
    if(focus)move(current.lon,current.lat,localScale(current))
    else if(current.region&&(folded(current)||chapterHere()!==current.region&&!alongTrail()))resetView(current.region)
    else if(x<45||x>W-65||y<46||y>H-42)move(current.lon,current.lat,current.region?textScale(current):readingZoom())
   }else if(focus)move(current.lon,current.lat,Math.max(state.z,2.5))
   else if(!lakeOpen())resetView('lake')
   else if(x<45||x>W-65||y<42||y>H-44)move(current.lon,current.lat,Math.max(state.z,1.55))
 }
}

function by(key,value){return `<button data-by="${key}" data-v="${value}">${value}</button>`}
function article(d,i,first=false){
 const v=d.voices[i]
 return `<div class="meta"><button data-act="locate" data-at="${d.id}" title="在图上定位">${icon('recenter')} ${d.place}</button><i></i>${by('season',d.season)}<i></i>${by('kind',d.kind)}${fixed?`<span>${first?'留读':'选读'}</span>`:''}</div>
 <${fixed?'h3':'h2'}>${d.title}</${fixed?'h3':'h2'}>
 <div class="voices">${d.voices.map((u,n)=>`<button data-voice="${n}" data-at="${d.id}" aria-pressed="${i===n}" class="${i===n?'on':''} ${authored(d,n)||u.who==='王恺'?'':'supportVoice'}" title="${d.voices.length>1?'选读':authored(d,n)?'循人读图':'读札记'} · ${u.who}">${u.who}${!authored(d,n)&&d.voices.length===1?' <small>· '+decision(d,n)[0]+'</small>':''}</button>`).join('')}</div>
 ${desk.reference(d,i)}
 <p>${v.body}</p>${rationale(d,i)}`
}
function crossRead(d){
 const links=Object.entries(courses).filter(([k,[,,ids]])=>ids.includes(d.id)&&k!==filter?.value)
 const block=links.map(([k,[q,,ids]])=>`<button data-by="course" data-v="${k}">${q}<span>${ids.length} 笺</span>${icon('arrow')}</button>`).join('')
 return block?`<div class="more readCourse"><h3>循味读图</h3>${block}</div>`:''
}
function folio(keep=false){
 const d=current,art=plates[d.id],scroll=keep?read.scrollTop:0
 const star=saved.has(d.id),pages=turnPages().filter(item=>item!==fixed?.d)
 const ordinal=String(pages.indexOf(d)+1).padStart(2,'0')
 $('#foliohead').innerHTML=`<span>${fixed?'两地对读':d.region&&!filter?`<button class="crumb" title="回到${chapters[d.region].title}" data-act="${d.region}">${chapters[d.region].name}图</button>`:filter?'风物笺':'远方笺'}　<strong>${ordinal}</strong><em> / ${pages.length}</em></span>${btn('prev','上一处')}${btn('next','下一处')}<i class="line"></i><button title="${star?'移出':'加入'}藏签" aria-label="${star?'移出':'加入'}藏签" class="${star?'on':''}" data-act="star" aria-pressed="${star}">${icon('saved')}</button>`
 if(pages.length<2)$$('#foliohead [data-act=prev],#foliohead [data-act=next]').forEach(el=>el.disabled=true)
 if(fixed){
   const showing=keep&&$('.pairItem.show')&&!$('.pairItem.active.show')?0:1
   read.innerHTML=`<div class="parallel">${digest(fixed.d,fixed.voice,0)}${digest(d,voice,1)}</div><div class="dist">${fixed.d.place}　·　直线约 ${distance(fixed.d,current)} 公里　·　${current.place}</div><div class="pairItem">${article(fixed.d,fixed.voice,true)}</div><div class="pairItem active">${article(d,voice)}</div>`
   reveal(showing)
 }else{
   const artHtml=art?`<button class="figure ${art}" data-act="inspect" title="放大图绘"><img src="${pictures[art]}" alt="${artNames[art]}线描"><span class="cap">Fig. ${d.num}</span>${icon('expand')}</button>`:''
   const ex=d.extras&&d.voices[voice].who==='王恺'?`<div class="more"><h3>节目索引 · 忽左忽右</h3>${d.extras.map(([t,n],k)=>`<button data-open="pod${k}">${t}<span>${n}</span>${icon('next')}</button>`).join('')}</div>`:desk.alongside(d,voice)
   read.innerHTML=artHtml+article(d,voice)+crossRead(d)+desk.collection.reverseLink(d)+desk.forMap(d)+ex+`<div class="more"><h3>循味再读</h3>${themes[d.id].map(id=>`<button data-id="${id}">${dict[id].place} · ${dict[id].title} <span>${dict[id].voices[0].who}</span>${icon('arrow')}</button>`).join('')}</div>`
 }
 $('#foot').innerHTML=fixed?`<button data-act="swap">${icon('pair')} 交换留读</button><button data-act="end">结束对读 ${icon('exit')}</button>`:
 `<button data-act="compare">${icon('pair')} 两地对读</button>`+desk.locateButton(d)
 read.scrollTop=scroll
 leaf.setAttribute('aria-label',(fixed?fixed.d.title+'与':'')+d.title+' · '+d.voices[voice].who)
}
function sheet(open){
 expanded=open
 book.classList.toggle('expanded',open)
 $('.handle').setAttribute('aria-expanded',String(open))
}
function wide(on){
 book.classList.toggle('wide',on)
 $('[data-act=wide]').setAttribute('aria-label',on?'收起全图':'展开整幅地图')
 size()
}
function select(d,i,open=true){
 clearTip()
 if(!matches(d)||i!=null&&['who','era'].includes(filter?.key)&&(filter.key==='who'?d.voices[i].who!==filter.value:!eraMatches(d.voices[i].era,filter.value)))filter=null
 if(fixed?.d===d){
  const prev=fixed.voice;fixed={d:current,voice};if(i==null)i=prev
 }
 current=d
 voice=i??Math.max(0,d.voices.findIndex(v=>filter?.key==='era'?eraMatches(v.era,filter.value):v[filter?.key]===filter?.value))
 if(open&&isWide())wide(false)
 if(open&&mobile()){sheet(true);size()}
 folio();mark();ensure()
}
function setFilter(key,value){
 if(!key||(filter?.key===key&&filter.value===value)){
  filter=null;folio(true);mark();return
 }
 filter={key,value};fixed=null
 const d=key==='course'?visible()[0]:matches(current)?current:visible()[0]
 if(mobile())sheet(false)
 select(d,undefined,false)
 fitReadings(visible())
}
function step(delta){
 const set=turnPages().filter(d=>fixed?.d!==d),n=set.indexOf(current)
 if(set.length<2)return
 select(set[(n+delta+set.length)%set.length])
}
function info(html,illustration=false){
 $('#overlay').innerHTML=html;dialog.classList.toggle('illustration',illustration)
 dialog.showModal();dialog.scrollTop=0
}
function meta(){
 info(`<h2>山河食事</h2>
 <p>从王恺谈的苏州蟹宴，读到杜甫笔下的两桌饭。点双圈，摊开太湖、巴蜀、岭南、汴梁。右上角可以直接换图。再点一次选中的笺，或点笺上地名，看水道与街路。青字小圈可点回《随园食单》，朱色小方印可看今日去处。</p>
 <p>先选篇，再列人。哪一笔只有他看见？从哪篇能读到？凭什么落在这里？每则笺末可展开「为何收录」。人物栏按原作署名，节目来宾另列，地方报道、转引和考证归在文献。若仅为文中所写的人，保留在故事里。</p>
 <p>点图上的地名或线描，翻一页风物笺。「循味」可依七个问题读不同地方的吃法，图下的篇名可逐一点选。选「两地对读」留住这一页，再点别处换读。虚线串起所读篇目，方印旁短线指向今地。地点可能是产地，也可能是记忆中的故乡，请勿据线推断古人行程。拖动移图，滚轮、双指或双击缩放。放大后点竖排题签，可以直接读到相应篇目。按左右键翻笺，按 / 检索，Esc 收起。</p>
 <p>山川取自然地貌，未绘行政界线。总图、分幅与街巷的精度不同。汴梁用今开封的街路和水岸读旧闻，桥市只示史料所及的方位。街路详图限于收录的城镇和去处。图幅的放大上限随底图精度而变。读到图上没有题笺的地方，可点下沿「近处一笺」。箭头和直线距离从图心算起。图中 ${library.length} 处收 ${all.length} 则。点位按当代水岸和城镇约略落笔，有些取食物产地，有些取故事所指的地方。比如袁枚的吃法与苏州蟹宴在此对读，原文未记该席。西塞山有异说，详见湖州笺。</p>
 <p>大字引句摘自所列出处，点引句或「读原文」可在图旁翻阅。标「导读」的文章只收编者札记。时代随篇章或所记旧事，时令沿用当地物候与旧历，部分风物四时可读。播客据节目导语与分段目录整理，时间供寻听。</p>
 <p>点「书与影」，同一道菜可以沿着书页和镜头两头读。古籍选录短句，近现代作品与纪录片写成编者札记。点「篇目与出处」可查版本、分集和参考资料。方位图上的地名指向作品中所写的地方，落点只示一带。读到喜欢的，可加入藏签，或复制浏览器地址把这一页寄给朋友。</p>
 <p>《随园食单》里，青色点线标出地名。点一个地名看今日方位，点「同篇」把这一目提及的地点放在一张图上。图中对读和今日去处都是编辑选题，原书没有确指的旧址请勿据此推定。在「今日寻味」点招牌可读沿革、切换门店，按每家店收藏和复制地址。门牌、镇村范围和公开位置分列。仅有区域线索时只按名查找，读「出处」核实所据。导航与扫码由外部地图处理。</p>
 <small>水系　${link('https://openfreemap.org/','OpenFreeMap')} · ${link('https://openmaptiles.org/','© OpenMapTiles')} · ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')} · ${link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')}<br>地貌　${link('https://registry.opendata.aws/terrain-tiles/','Terrain Tiles')} · GMTED2010 / SRTM courtesy of USGS, ETOPO1 © NOAA NCEI。山纹取自高程资料，湖岸平行纹仅作装饰。<br>藏签只存在当前浏览器。正文与街巷图均可离线查看。城区道路按 OpenFreeMap 资料简绘。地名方位图据 ${link('https://www.naturalearthdata.com/','Natural Earth')}、OpenFreeMap 与 Terrain Tiles。今地方位参考 ${link('https://www.geonames.org/','GeoNames')}（CC BY 4.0），旧址不详时只标城镇或山水。点资料名可复制来源网址。</small>`)
}
const actions={
 editorial,seeAo(){dialog.close();if(book.classList.contains('reading'))desk.close();filter=fixed=null;select(dict.ao,0);ensure(true)},
 home(){filter=null;fixed=null;sheet(false);wide(false);current=crab;voice=0;folio();mark();resetView('nation')},
 eraRibbon(){eraRibbon.toggle()},
 nation(){sheet(false);size();resetView('nation')},
 jiangnan(){sheet(false);size();resetView('jiangnan')},
 lake(){enterChapter('lake')},bashu(){enterChapter('bashu')},lingnan(){enterChapter('lingnan')},bian(){enterChapter('bian')},
 unfold(){actions.lake()},
 reset(){resetView(chapterHere()||'nation')},wide(){wide(!isWide())},plus(){zoom(1.48,W/2,H/2,true)},minus(){zoom(.67,W/2,H/2,true)},
 star(){
  const id=current.id,on=saved.has(id)
  if(on)saved.delete(id);else saved.add(id)
  folio(true)
  try{localStorage.setItem('taihuMarks',JSON.stringify([...saved]));toast(on?'已移出藏签':'已加入藏签 · '+current.title)}
  catch{toast(on?'已移出藏签':'本次浏览中已收藏')}
 },
 seeFixed(){reveal(0)},seeCurrent(){reveal(1)},prev(){step(-1)},next(){step(1)},sheet(){sheet(!expanded)},
 inspect(){
   const art=plates[current.id]
   info(`<img alt="${artNames[art]}线描" src="${pictures[art]}"><small>图 ${current.num}　${artNames[art]}　·　${current.title}</small>`,true)
 },
 visit(el){desk.open(el.dataset.dest||'venue')},
 nearest(el){
   if(mobile()){sheet(false);size()}
   const d=dict[el.dataset.to]
   select(d,undefined,false)
   move(d.lon,d.lat,textScale(d))
 },
 nowHere(el){desk.open('today',{category:el.dataset.area})},
 compare(){
   const rest=visible().filter(d=>d!==current)
   const sequence=window.trailReadings()
   const next=sequence?.length>1?sequence[(sequence.indexOf(current)+1)%sequence.length]:null
   const dest=next||themes[current.id].map(id=>dict[id]).find(d=>rest.includes(d))||rest[0]||dict[themes[current.id][0]]
   if(!rest.length)filter=null
   fixed={d:current,voice};select(dest)
 },
 end(){fixed=null;folio();mark();fitReadings([current])},
 swap(){select(fixed.d,fixed.voice)},
 locate(el){
  let d=dict[el.dataset.at]||current
  if(mobile()){sheet(false);size()}
  if(fixed)move(d.lon,d.lat,localScale(d))
  else ensure(true)
 },
 clear(){setFilter()},meta,close(){dialog.close()},dismiss(){closeMenu()}
}
const names={taste:'循味读图',index:'风物索引',who:'人物',source:'文献与札记',time:'时令与年代',layers:'图层',bookmarks:'藏签',search:'检索'}
const layerMap={roads:'城内街路',water:'水系与湖纹',relief:'山脉与丘陵',sketch:'风物线描',grids:'经纬网',words:'地名',notes:'人物题签',places:'随园食单地名',stops:'今日去处'}
let menu=null
function closeMenu(){
 menu=null;drawer.hidden=$('#veil').hidden=true
 $$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'))
}
const row=(d,i)=>`<button data-id="${d.id}" ${i!=null?'data-index="'+i+'"':''} class="${current===d?'on':''}"><em>${d.num}</em>${d.place}　${d.title}<small>${i!=null?d.voices[i].who:d.voices.length+' 则'}</small></button>`
function menuItems(key,q=''){
 if(key==='taste')return '<p class="standard">选一味，点图下的篇名逐处读。虚线连起几段文字，不表示行程。</p>'+Object.entries(courses).map(([k,[question,blurb,ids]])=>
  `<button class="tasteTrail" data-by="course" data-v="${k}" aria-pressed="${filter?.key==='course'&&filter.value===k}"><b>${question}</b><em>${ids.length} 笺</em><span>${blurb}</span><small>${ids.map(id=>dict[id].place).join('　·　')}</small></button>`).join('')
 if(key==='index')return Object.values(chapters).map(c=>`<button class="indexChapter" data-act="${c.id}">${c.title}<small>展开 ${c.entries.length} 笺 ${icon('arrow')}</small></button>`+c.entries.map(d=>row(d)).join('')).join('')+'<h4>山河 · 散笺</h4>'+library.filter(d=>!d.region).map(d=>row(d)).join('')
 if(key==='bookmarks')return desk.marks()+[...saved].reverse().map(id=>row(dict[id])).join('')||'<p>点风物笺右上角的书签，留住想再读的地方。</p>'
 if(key==='layers')return Object.entries(layerMap).map(([k,t])=>`<button data-layer="${k}" aria-pressed="${layers[k]}">${t}<small>${layers[k]?'已显示':'已隐藏'}</small></button>`).join('')
 if(key==='search'){
   const terms=q.trim().split(/\s+/)
   const hits=all.map(({v,d,i})=>{
    const fields=[v.who,d.title,d.place,d.kind,d.season,v.era,v.source,v.quote,v.body,v.work?.lines.join('')||'',chapters[d.region]?.name||'',chapters[d.region]?.title||'',v.why||'']
    const ranks=terms.map(t=>fields.findIndex(f=>f.includes(t)))
    return {d,i,rank:ranks.includes(-1)?-1:ranks.reduce((a,b)=>a+b,0)}
   })
   return (q.trim()&&['郑培凯','头汤面','苏州人吃头汤面','奥灶面为何叫奥灶面','怎么选'].some(a=>a.includes(q.trim()))?editorialButton():'')+desk.bookMatch(q,true)+hits.filter(h=>h.rank>=0).sort((a,b)=>a.rank-b.rank).map(({d,i})=>row(d,i)).join('')+desk.collection.search(q)+desk.todaySearch(q)+desk.bookMatch(q,false)+desk.extraSearch(q)||'<p>这卷里还没找到，试试「蟹」或「苏轼」。</p>'
 }
 if(key==='source')return desk.shelf()
 function facet(k,value){
   const group=library.filter(d=>matches(d,{key:k,value}))
   return `<button data-by="${k}" data-v="${value}" aria-pressed="${filter?.value===value}">${value}<small>${group.length>3?group.slice(0,2).map(d=>d.place).join('、')+'等 '+group.length+' 处':group.map(d=>d.place).join('、')}</small></button>`
 }
 if(key==='time')return ['春','夏','秋','冬','四时'].filter(s=>library.some(d=>d.season===s)).map(s=>facet('season',s)).join('')+'<h4>循年代读</h4>'+[...new Set(['西晋','唐','北宋','南宋','明','晚明旧事','清初','清','现代','当代',...all.map(a=>a.v.era)])].filter(s=>all.some(({v})=>v.era===s)).map(s=>facet('era',s)).join('')
 return contributors(facet)
}
function showMenu(b){
 const key=b.dataset.menu,was=menu;closeMenu();clearTip()
 if(key===was)return
 menu=key;drawer.hidden=$('#veil').hidden=false
 b.setAttribute('aria-expanded','true')
 const label=key==='search'?'<input aria-label="检索" placeholder="地名、风物、人物、书名或片名" type="search">':`<h3>${names[key]}</h3>`
 drawer.innerHTML=`<div class="between">${label}${btn('dismiss','关闭','exit')}</div><div class="rows">${menuItems(key)}</div>`
 const anchor=b.getBoundingClientRect().left-book.getBoundingClientRect().left-20
 drawer.style.left=clamp(anchor,7,book.clientWidth-drawer.offsetWidth-7)+'px'
 drawer.scrollTop=0
 if(key==='search'){
  const input=drawer.querySelector('input')
  input.focus()
  input.oninput=()=>$('#drawer .rows').innerHTML=menuItems('search',input.value)
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#drawer .rows button')?.click()}
 }
}

let hint,block=false
function clearTip(){clearTimeout(hint);tip.hidden=true}
function hover(e){
 const target=e.target.closest('[data-id]')
 const rect=map.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 coords(state.x+(x-W/2)/(P*factor),state.y+(H/2-y)/P)
 if(!target){clearTip();return}
 if(!tip.hidden&&tip.dataset.ref===target.dataset.id+(target.dataset.index||''))return
 clearTip()
 hint=setTimeout(()=>{
   const d=dict[target.dataset.id],v=d.voices[target.dataset.index]||d.voices.find(u=>u[filter?.key]===filter?.value)||d.voices[0]
   tip.dataset.ref=d.id+(target.dataset.index||'')
   tip.innerHTML=`<small>${d.place} · ${d.title}　${v.who}</small>${v.quote||v.body.split('。')[0]+'。'}`
   tip.hidden=false
   put(tip,clamp(x+12,4,W-tip.offsetWidth-6),y+tip.offsetHeight+30>H?y-tip.offsetHeight-16:y+20)
 },350)
}
const fingers=new Map()
let start,wasDrag=false
function pointer(){
 const [a,b=a]=fingers.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(b.x-a.x,b.y-a.y)}
}
function grab(){start={...state,at:pointer(),P}}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 cancelAnimationFrame(travel)
 clearTip()
 if(!fingers.size){wasDrag=false;block=false}
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 e.target.setPointerCapture(e.pointerId);grab()
})
map.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId)){
  if(!fingers.size&&e.pointerType==='mouse')hover(e)
  return
 }
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 let p=pointer(),a=start.at
 if(!wasDrag&&fingers.size===1&&Math.hypot(p.x-a.x,p.y-a.y)<4)return
 wasDrag=true
 const rect=map.getBoundingClientRect(),cx=rect.left+W/2,cy=rect.top+H/2
 const target=upperZoom(start.x+(a.x-cx)/(start.P*factor),start.y-(a.y-cy)/start.P)
 let z=clamp(start.z*(a.gap?p.gap/a.gap:1),nationZoom(),Math.max(upperZoom(start.x,start.y),target))
 camera(start.x+((a.x-cx)-(p.x-cx)*start.z/z)/start.P/factor,start.y-((a.y-cy)-(p.y-cy)*start.z/z)/start.P,z)
})
function release(e){
 if(!fingers.delete(e.pointerId))return
 if(fingers.size)grab()
 block=wasDrag
 if(block)setTimeout(()=>block=false,200)
}
for(let key of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(key,release)
map.onpointerleave=()=>{clearTip();coords()}
map.ondblclick=e=>{
 if(e.target.closest('button'))return
 const r=map.getBoundingClientRect();zoom(1.9,e.clientX-r.left,e.clientY-r.top,true)
}
map.addEventListener('wheel',e=>{
 e.preventDefault();clearTip()
 const r=map.getBoundingClientRect()
 zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1)*(e.ctrlKey?.009:.002),-.46,.46)),e.clientX-r.left,e.clientY-r.top)
},{passive:false})
book.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.menu)return showMenu(b)
 if(block&&map.contains(b))return
 if(desk.handle(b))return
 const {id,act,by,v,index,layer,voice:vi,at}=b.dataset
 if(layer){
  layers[layer]=!layers[layer]
  b.setAttribute('aria-pressed',String(layers[layer]))
  b.querySelector('small').textContent=layers[layer]?'已显示':'已隐藏'
  paint(true);return
 }
 if(menu)closeMenu()
 if(act)return actions[act](b)
 if(by)return setFilter(by,v)
 if(vi!=null){
   if(mobile())sheet(true)
   if(dict[at].voices.length===1&&!fixed){
    if(!authored(dict[at],0))return desk.open('p-'+at+'-0')
    setFilter('who',dict[at].voices[0].who)
    if(mobile())sheet(true)
    return
   }
   if(at===current.id)voice=Number(vi);else fixed.voice=Number(vi)
   if(['era','who'].includes(filter?.key))filter=null
   folio(true);mark();return
 }
 if(id){
   if(index==null&&map.contains(b)&&dict[id]===current&&!fixed&&!isWide()&&(!mobile()||expanded)){
     if(current.afar?state.z>=localScale(current)*.92:state.z>1.5)actions.reset()
     else ensure(true)
     return
   }
   const openRegion=map.contains(b)&&dict[id].afar&&!dict[id].region&&!fixed&&!filter&&state.z<readingZoom()*.42
   select(dict[id],index==null?undefined:Number(index))
   if(openRegion)move(current.lon,current.lat,Math.min(readingZoom(),nationZoom()*2.85))
 }
})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})
document.addEventListener('keydown',e=>{
 if(dialog.open||(!menu&&desk.key(e)))return
 const k=e.key
 if(k==='Escape'){
   if(menu)closeMenu()
   else if(fixed)actions.end()
   else if(isWide())wide(false)
   else if(mobile()&&expanded)sheet(false)
   else actions.reset()
   return
 }
 if(e.target.tagName==='INPUT'||e.altKey)return
 if(k==='/'||((e.metaKey||e.ctrlKey)&&k==='k')){
   e.preventDefault();showMenu($('[data-menu=search]'));return
 }
 if(menu||e.ctrlKey||e.metaKey)return
 const fn={ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus','0':'reset'}[k]
 if(fn){e.preventDefault();actions[fn]()}
})
const desk=createReader()
paper();rose();hachures();install()
const eraRibbon=createEraRibbon()
folio();size();mark()
desk.openHash()
new ResizeObserver(size).observe(map)
window.addEventListener('resize',()=>{if(menu&&!mobile())closeMenu()})
document.fonts.ready.then(size)

