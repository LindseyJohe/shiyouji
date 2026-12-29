const national={x:104.9,y:35.55}
const nationZoom=()=>Math.min(W/(67*factor),H/41)/base
const atNation=()=>!!base&&Math.abs(state.z-nationZoom())<1e-6
const readingZoom=()=>Math.min(.45,Math.min(W,H)/5.3/base)
const lakeOpen=()=>P>Math.min(236,base*.76)
const inLake=()=>Math.abs(state.x-120.45)<1.35&&Math.abs(state.y-31.2)<1.1
const contours=[
 [window.HEIGHTS.bounds,3200],
 [window.BOOK_MAP.delta.bounds,590],
 ...window.BASIN_DATA.map(d=>[d.bounds,d.z===12?4900:d.z===10?1400:580])
]
function upperZoom(x=state.x,y=state.y){
 const size=Math.min(W,H),radius=size*.32
 let p=clamp(size/3,124,290)
 for(const [[l,n,r,s],max] of contours){
  const gap=Math.max(0,(l-x)*factor,(x-r)*factor,s-y,y-n)
  p=Math.max(p,Math.min(max,radius/gap))
 }
 return citySurvey.detailAt(x,y,radius,p)/base
}

// Geographic windows, not clipping boundaries. Wide and tall views use the same
// scale in both axes, retaining the relative positions of the physical features.
const windows={
 bashu:[101.38,32.65,110.88,27.4],
 lingnan:[106.75,26.45,118.15,18.48],
 bian:[114.251,34.830,114.387,34.761]
}
function chartView(id){
 if(id==='nation')return {...national,z:nationZoom()}
 if(id==='lake')return {...home,z:1}
 if(id==='jiangnan')return {x:119.84,y:31.45,z:Math.min(W/6.1,H/4.8)/base}
 const [l,n,r,s]=windows[id]
 const p=Math.min(W*.94/((r-l)*factor),H*.9/(n-s))
 return {x:(l+r)/2,y:(n+s)/2+H*.021/p,z:p/base}
}
function openChapter(id){
 if(id==='lake')return lakeOpen()
 const p=chartView(id).z*base
 return P>=Math.max(nationZoom()*base*1.58,Math.min(p*.75,id==='bian'?2420:56))
}
function chapterHere(){
 if(inLake()&&lakeOpen())return 'lake'
 for(const [id,[l,n,r,s]] of Object.entries(windows))
  if(openChapter(id)&&state.x>l&&state.x<r&&state.y>s&&state.y<n)return id
}
function atSpread(){
 if(!base)return
 if(atNation())return 'nation'
 for(const id of ['jiangnan',...Object.keys(chapters)]){
  const a=chartView(id)
  if(Math.abs(a.z-state.z)<1e-5&&Math.hypot(a.x-state.x,a.y-state.y)<1e-5)return id
 }
}
// A comparison always connects the author's actual places. Do not redirect
// stops to a regional centre once a reading order has been selected.
const alongTrail=()=>!!fixed||['course','who'].includes(filter?.key)
function folded(d){
 if(!d.region||openChapter(d.region))return false
 return fixed?!chosen(d):!alongTrail()
}
function mapPoint(d){
 const c=chapters[d.region]
 return folded(d)?{pt:pos(c.x,c.y),key:c.id}:{pt:loc(d),key:d.id}
}
function resetView(id){
 const {x,y,z}=chartView(id)
 move(x,y,z)
}
function textScale(d){
 if(!d.afar)return 1.92
 if(d.region==='bian')return Math.min(19000,Math.max(8600,W*16))/base
 if(d.regional)return readingZoom()
 return Math.max(500,Math.min(W/.67,H/.46))/base
}
function localScale(d){
 if(d.regional)return Math.max(readingZoom(),Math.min(W/2,H/2)/base)
 if(d.region==='bian')return 22500/base
 if(!d.afar)return 2.5
 return Math.min(12200,Math.max(4100,Math.min(W*.86/(.116*factor),H/.091)))/base
}
function fitReadings(items){
 if(!items.length)return
 if(items.every(d=>!d.afar)){resetView('lake');return}
 if(items.length===1){
  const d=items[0]
  move(d.lon,d.lat,d.region?textScale(d):readingZoom());return
 }
 const id=items[0].region,same=id&&items.every(d=>d.region===id)
 if(same&&items.length>=chapters[id].entries.length*.6){resetView(id);return}
 const xs=items.map(d=>d.lon),ys=items.map(d=>d.lat)
 const w=Math.min(...xs),e=Math.max(...xs),s=Math.min(...ys),n=Math.max(...ys)
 const z=Math.min(W*.65/(factor*(e-w)),H*.62/(n-s),same?16800:1200)/base
 if(z<=nationZoom())resetView('nation')
 else move((e+w)/2,(n+s)/2+H*.025/(base*z),z)
}
function enterChapter(id){
 sheet(false);size()
 const c=chapters[id]
 if(!fixed&&(current.region!==id||!matches(current))){
  const pick=c.entries.find(d=>matches(d))||c.entries[0]
  if(!matches(pick))filter=null
  select(pick,undefined,false)
 }
 resetView(id)
}
const surveyNames=[
 [88.2,38.3,'塔里木盆地',0],[87.3,34.8,'昆仑山',9],[92.5,31,'青藏高原',-5],
 [109,43.85,'阴山',-6],[98.45,38.22,'祁连山',27],[109.78,32.9,'秦岭',3],
 [117.4,40.92,'燕山',-13],[123.4,47.2,'松嫩平原',2],[122.7,50.75,'大兴安岭',64],
 [101.55,27.67,'横断山脉',79],[105,25.63,'云贵高原',-5],[92,28.4,'喜马拉雅山',-9],
 [100,34.5,'黄河',0],[111.8,29.78,'长江',-7],[123.7,35.5,'黄海',0],
 [127,28.6,'东海',0],[113,17.3,'南海',0],[109,23.7,'西江',-2],
 [119.6,32.25,'长江',15,35],[118.85,30.3,'天目山',-20,41],[121.15,30.28,'杭州湾',-18,46],
 [119.2,29.58,'新安江',-21,45],[119.33,33.24,'高邮湖',-10,45],
 [120.25,31.19,'太湖',0,98],[120.52,30.53,'钱塘江',9,65],
 [120.04,32.63,'里下河',0,62],[118.23,31.68,'长江',-51,70],
 [103.65,29.49,'岷江',69,38],[106.03,29.12,'长江',-21,38],[106.37,31.12,'嘉陵江',59,38],
 [109.51,30.77,'三峡',-9,48],[104.95,30.93,'四川盆地',2,44],[102.63,31.02,'邛崃山',75,44],
 [111.62,23.32,'西江',8,41],[110.09,22.26,'云开大山',-45,42],[110.12,20.13,'琼州海峡',-6,42],
 [114.43,22.02,'南海',0,41],[109.16,21.08,'北部湾',0,39],[113.65,21.93,'珠江口',48,56]
]
let geography,cartouche,farFigures,bookPoints,lettering,groups
const waterNotes=window.BASIN_DATA.flatMap(d=>{
 const [l,n]=d.bounds,k=360/2**d.z/4096
 return d.names.filter(([t])=>/^[\u3400-\u9fff·]{2,6}$/.test(t)).map(([t,u,v,town])=>({
   name:t,lon:l+u*k,lat:n-v*k,town,min:d.z===12?1500:d.z===10?280:122
 }))
})
function installAtlas(){
 const node=(tag,cls,html)=>{
  const el=document.createElement(tag)
  el.className=cls;el.innerHTML=html;$('#country').append(el);return el
 }
 geography=surveyNames.map(([lon,lat,t,r,min])=>{
   const el=node('span','ridge',t);el.style.rotate=r+'deg'
   return {lon,lat,min,el,length:t.length,angle:r*rad}
 })
 groups=Object.values(chapters).map(c=>{
  const el=node('button','chapterSeal'+(c.id==='lake'?' lakeGroup':''),'')
  el.dataset.act=c.id==='lake'?'unfold':c.id
  el.dataset.chapter=c.id
  return {c,el}
 })
 cartouche=$('#imprint')
 farFigures=[
  ['liangzhou','grape',97.8,44.25,8.1,8],
  ['huizhou','lychee',104.3,20.22,7.8,-10],
  ['ningguta','fish',129.68,40.14,7.35,16],
  ['crab','crab',129.55,26.25,6.95,-7],
  ['qingzhou','tea',112.25,47,6.4,10],
  ['bsMeng','tea',102.93,31.37,1.22,-14,'bashu'],
  ['bsKui','citrus',108.4,31.62,1.37,9,'bashu'],
  ['bsRong','wine',103.61,28.42,1.21,-4,'bashu'],
  ['bsZhong','lychee',108.5,28.98,1.43,9,'bashu'],
  ['lnShunde','shad',110.31,23.23,1.77,13,'lingnan'],
  ['lnXinhui','citrus',112.33,24.98,1.62,-7,'lingnan'],
  ['lnChaozhou','cup',116.1,24.62,1.43,-4,'lingnan'],
  ['lnDanzhou','oyster',110.92,19.65,1.72,-14,'lingnan'],
  ['lnGuangzhou','junk',114.69,21.52,1.05,-3,'lingnan'],
  ['bjmei','steamer',114.325,34.779,.023,-5,'bian'],
  ['bjfan','wine',114.3105,34.8175,.019,5,'bian'],
  ['bjjin','fish',114.2901,34.787,.025,-10,'bian'],
  ['bjcao','cup',114.363,34.812,.015,-4,'bian']
 ].map(([id,a,lon,lat,k,r,region])=>{
  const el=node('button','flora',`<img draggable="false" alt="${dict[id].place} · ${artNames[a]}线描" src="${pictures[a]}">`)
  if(id==='crab')el.dataset.act='unfold'
  else el.dataset.id=id
  el.style.rotate=r+'deg'
  return {id,lon,lat,k,el,region}
 })
 lettering=library.filter(d=>d.afar).map(d=>{
  const v=d.voices[0],pieces=v.quote.match(/[^，。！？；]+[，。！？；]?/g)||[v.title]
  const line=(pieces.slice(0,2).join('').length<=18?pieces.slice(0,2).join(''):pieces[0]).replace(/[，。；]$/,'')
  const el=node('button','poem-slip',`<b>${line.length<20?line:line.slice(0,17)+'…'}</b><small>${v.who}<span>读原文</span></small>`)
  el.dataset.open='p-'+d.id+'-0'
  el.dataset.line=el.firstChild.textContent
  return {d,el}
 })
 bookPoints=[...desk.stops.filter(v=>v.street),...desk.places.filter(p=>p.entries.length).sort((p,q)=>q.entries.length-p.entries.length)].map(p=>{
   const shop=p.kind==='stop',name=shop?(p.main?p.name.split(' · ')[0]:p.shortName):p.name
   const el=node('button',shop?'toponym vendor':'toponym',`<i></i><span>${name}</span>`)
   el.dataset.open=shop?p.key:p.entries[0].key
   if(!shop)el.dataset.atplace=p.id
   el.title=shop?'今日寻味 · '+p.name:'随园食单 · '+p.name+' · '+p.entries.length+' 目'
   return {p,shop,el,w:name.length*13+17}
 })
}
function survey(avoid,soft){
 const over=atNation(),chapter=chapterHere(),local=chapter==='lake',spread=atSpread()
 map.classList.toggle('over',over)
 const clipNorth=clamp((state.y-64)*P+H/2+18,0,H*.45),clipSouth=clamp((-8-state.y)*P+H/2+18,0,H*.45)
 canvas.style.maskImage=clipNorth||clipSouth?`linear-gradient(transparent ${H*.15+clipNorth}px,#000 ${H*.15+clipNorth+42}px,#000 ${H*1.15-clipSouth-42}px,transparent ${H*1.15-clipSouth}px)`:''
 frame.classList.toggle('lake-window',local)
 $('#drawings').hidden=!local||!layers.sketch
 $('#legendText').hidden=!local
 const page=over?{title:'山河食事',subtitle:'中国　风物总图',verse:'人间有味是清欢',seal:'东坡'}:chapters[spread]
 cartouche.hidden=!page||!!filter||H<220
 if(!cartouche.hidden){
  if(cartouche.dataset.edition!==spread){
   cartouche.dataset.edition=spread
   cartouche.querySelector('h1').textContent=page.title
   cartouche.querySelector('.imprintSide').textContent=page.subtitle
   cartouche.querySelector('.epigraph').innerHTML=page.verse+'<div>'+page.seal+'</div>'
  }
  avoid.push([0,0,cartouche.offsetLeft+cartouche.offsetWidth+5,cartouche.offsetTop+cartouche.offsetHeight+3])
 }
 const active=spread||chapter||(Math.abs(state.x-120)<3&&Math.abs(state.y-31)<3&&P>36?'jiangnan':'')
 for(const b of $$('#extent button'))b.setAttribute('aria-pressed',String(active===b.dataset.act))
 const nav=$('#extent'),nearby=$('#visitRegion')
 const regionId=chapter||(active==='jiangnan'?'lake':'')
 nearby.hidden=!regionId||!!filter||!!fixed||H<248||book.classList.contains('reading')||!layers.stops
 if(!nearby.hidden){
  const category=regionId==='lake'?'江南':chapters[regionId].name
  if(nearby.dataset.area!==category){
   nearby.dataset.area=category
   const count=desk.stops.filter(v=>(v.region||'lake')===regionId).length
   nearby.innerHTML=`<i></i>${category}寻味 <b>${count} 址</b> ${icon('arrow')}`
  }
  const dots=library.filter(d=>!folded(d)).map(d=>centered(...loc(d),31,33))
  const w=nearby.offsetWidth,h=nearby.offsetHeight,y=nearby.offsetTop
  let box
  for(const shift of [0,-w*.58,-w,w*.18,-w*1.5]){
   const x=nearby.offsetLeft+shift
   const candidate=[x-4,y-2,x+w+7,y+h+1]
   if(x>7&&x+w<W-5&&![...avoid,...dots].some(r=>intersects(r,candidate,4))){
    nearby.style.translate=shift+'px';box=candidate;break
   }
  }
  if(box)avoid.push(box)
  else nearby.hidden=true
 }
 if(nav.offsetWidth)avoid.push([nav.offsetLeft-3,nav.offsetTop-3,nav.offsetLeft+nav.offsetWidth+4,nav.offsetTop+nav.offsetHeight+4])
 // Reserve the *text* of grouped readings as well as the ink circle. At
 // national scale the east coast can be an inch wide on a phone.
 let cords=''
 const anchors=library.filter(d=>!folded(d)).map(d=>centered(...loc(d),small?23:26,small?23:26))
 for(const {c,el} of groups){
  const [x,y]=pos(c.x,c.y)
  el.hidden=(fixed?c.entries.some(chosen):alongTrail())||openChapter(c.id)||x<6||x>W-6||y<7||y>H-7
  if(el.hidden)continue
  const members=c.entries.filter(d=>matches(d)),count=members.length
  const title=filter&&count===1?members[0].place:c.name
  const caption=`<i></i><span>${title}<small>${count||c.entries.length}<em> 笺　展开</em> ›</small></span>`
  if(el.dataset.caption!==caption){el.dataset.caption=caption;el.innerHTML=caption}
  el.title=`展开${c.title} · ${members.slice(0,4).map(d=>d.place+d.title).join('、')}`
  el.classList.toggle('lit',current.region===c.id||fixed?.d.region===c.id)
  el.classList.toggle('faint',!count)
  const west=['bashu'].includes(c.id)
  const w=el.offsetWidth,h=el.offsetHeight,tip=small?6:8
  const others=groups.filter(g=>g.c!==c&&!openChapter(g.c.id)).map(g=>centered(...pos(g.c.x,g.c.y),22,22))
  let best
  for(const flip of [west,!west])for(const step of [0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6]){
   const dy=step*(small?10:16)
   const l=x-(flip?w-tip:tip),t=y-h/2+dy,b=[l,t,l+w,t+h]
   const text=flip?[b[0],t,x-tip-4,t+h]:[x+tip+4,t,b[2],t+h]
   const cost=(l<5||l+w>W-5||t<7||t+h>H-8?100:0)+(avoid.some(r=>intersects(r,text,3))?60:0)+
    (others.some(r=>intersects(r,text,2))?45:0)+(anchors.some(r=>intersects(r,text,2))?65:0)+Math.abs(step)*4
   if(!best||cost<best.cost)best={flip,dy,b:text,cost}
  }
  el.classList.toggle('west',best.flip)
  el.style.setProperty('--offset',-best.dy+'px')
  put(el,x,y+best.dy);avoid.push(best.b,centered(x,y,21,21))
  if(best.dy){
   const xx=x+(best.flip?-13:13)
   cords+=`<path d="M${x} ${y}L${xx} ${clamp(y,best.b[1]+7,best.b[3]-7)}" opacity=".85" stroke-width="1.1"/>`
  }
 }
 for(const {id,lon,lat,k,el,region} of farFigures){
  const [x,y]=pos(lon,lat),p0=region?chartView(region).z*base:0
  const w=Math.min(region?174:190,k*(region?Math.sqrt(p0*P):P)*.89)
  el.hidden=!layers.sketch||(alongTrail()&&!matches(dict[id]))||(region?(chapter!==region||P>p0*2.1||w<31):P>38)||x<w*.39||y<w*.28||x>W-w*.39||y>H-w*.25||
   (!region&&W<555&&!['liangzhou','huizhou'].includes(id))
  if(el.hidden)continue
  put(el,x,y);el.style.width=w+'px';el.style.opacity=matches(dict[id])?1:.2
  soft.push(centered(x,y,w*.84,w*.65))
 }
 return {local,cords}
}
// Margin captions belong to a sheet, just like its title. They never move a point.
const inscriptions={
 nation:[['chengdu','盘飧市远无兼味',.183,.565],['jianxi','紫玉瓯心雪涛起',.776,.28]],
 bashu:[['bsMei','君归致其子，囊盛勿函封',.131,.495],['bsKui','园甘长成时，三寸如黄金',.835,.545]],
 lingnan:[['lnDanzhou','分我此美也',.15,.585],['lnXinhui','食橙而不及此，盖不知橙味',.767,.52]],
 bian:[['bjliang','一裹十文，用小新荷叶包',.197,.47],['bjjin','临水砟脍，以荐芳樽',.753,.60]]
}
// Reserve the whole slip, including the byline on short quotations.
function slipSize(d,line){
 const narrow=W<525
 const verse=line.length*(narrow?15:18)*1.18
 const byline=d.voices[0].who.length*(narrow?11:12)*1.14+65
 return [narrow?54:64,22+Math.ceil(Math.max(verse,byline))]
}
function inkInMargin(avoid,soft){
 const sheet=atSpread(),rows=inscriptions[sheet]
 const seen=new Set()
 if(!rows||filter||fixed||!layers.notes||W<573||H<349)return seen
 for(const [id,quote,rx,ry] of rows){
  const {el,d}=lettering.find(x=>x.d.id===id)
  if(!d.voices[0].quote.includes(quote))continue
  const [w,h]=slipSize(d,quote)
  for(const [i,j] of [[0,0],[.04,0],[-.04,0],[.085,0],[-.085,0],[0,.14],[0,-.16],[.08,-.15],[-.095,.11]]){
   const l=W*(rx+i)-8,t=Math.min(H-h-15,Math.max(28,H*(ry+j)-12)),r=[l,t,l+w,t+h]
   if(l<24||t<28||l+w>W-21||avoid.some(b=>intersects(b,r,6))||soft.some(b=>intersects(b,r,3)))continue
   el.firstChild.textContent=quote
   el.hidden=false;put(el,l,t)
   avoid.push(r);seen.add(id);break
  }
 }
 return seen
}
function marginalia(avoid,soft,local){
 let strokes=""
 for(const {el} of bookPoints)el.hidden=true
 // Text takes precedence over ornamental engravings.
 for(const {el} of farFigures){
   if(el.hidden)continue
   const box=centered(parseFloat(el.style.left),parseFloat(el.style.top),parseFloat(el.style.width)*.89,parseFloat(el.style.width)*.67)
   if(avoid.some(a=>intersects(a,box,0)))el.hidden=true
 }
 const fits=b=>b[0]>13&&b[2]<W-19&&b[1]>22&&b[3]<H-13&&!avoid.some(a=>intersects(a,b,4))&&!soft.some(a=>intersects(a,b,2))
 // At neighbourhood scale give living addresses the same priority as text.
 const live=layers.stops&&!filter&&!fixed&&!book.classList.contains('reading')
 if(live&&P>=950){
  const candidates=bookPoints.filter(({shop})=>shop).sort((a,b)=>Number(b.p.points.includes(current.id))-Number(a.p.points.includes(current.id)))
  for(const {p,el,w} of candidates){
   const [x,y]=loc(p)
   if(x<3||y<5||x>W-4||y>H-6)continue
   // If an inscription and a doorway coincide, separate their type with a
   // fine rule. The square at the origin stays on the surveyed coordinate.
   const width=Math.max(w,p.shortName.length*12.5+16)
   let placed=false
   for(const radius of [0,32,57,83,110,139]){
    for(const [sx,sy] of (radius===0?[[1,0],[-1,0]]:[[1,1],[-1,1],[1,-1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]])){
     const l=x+(sx===0?-width/2:sx>0?radius*.55:-width-radius*.55),t=y+sy*radius-12
     const box=[l-3,t,l+width+4,t+24]
     if(!fits(box))continue
     el.hidden=false;el.classList.toggle('west',sx<0)
     put(el,sx<0?l+width-4:l+4,t+12)
     if(radius){
      const xx=sx<0?l+width-4:l+4,yy=t+12
      strokes+=`<path d="M${x} ${y}L${xx} ${yy}" stroke="#963e2a" opacity=".78" stroke-width=".86" stroke-dasharray="2 2.4"/>`
      if(!avoid.some(r=>intersects(r,centered(x,y,5,5))))strokes+=`<rect x="${x-2.5}" y="${y-2.5}" width="5" height="5" fill="#993c27" stroke="#fbfaf5"/>`
     }
     avoid.push(box,centered(x,y,10,10));placed=true;break
    }
    if(placed)break
   }
  }
 }
 const seen=inkInMargin(avoid,soft)
 for(const {d,el} of lettering.slice().sort((a,b)=>Number(chosen(b.d))-Number(chosen(a.d)))){
  el.hidden=true
  if(seen.has(d.id)){el.hidden=false;continue}
  if(el.firstChild.textContent!==el.dataset.line)el.firstChild.textContent=el.dataset.line
  if(folded(d)||!layers.notes||!matches(d)||P<26&&(!chosen(d)||small))continue
  const [x,y]=loc(d)
  if(x<0||y<0||x>W||y>H)continue
  const [w,h]=slipSize(d,el.firstChild.textContent)
  for(let [i,j] of [[-92,-.8],[108,-.5],[-92,-.25],[135,-.9],[-168,-.68],[84,-.5],[-118,-.5]]){
   const box=[x+i,y+h*j,x+i+w,y+h*(1+j)]
   if(box[2]>W-30||!fits(box))continue
   el.hidden=false;put(el,box[0],box[1]);avoid.push(box)
   const tx=i<0?box[2]:box[0],ty=clamp(y,box[1],box[3])
   strokes+=`<path stroke="#806653" stroke-dasharray="1.4 3" opacity=".73" d="M${x} ${y}L${tx} ${ty}"/>`
   break
  }
 }
 for(const {p,el,w,shop} of bookPoints){
  if(shop&&P>=950)continue
  if(book.classList.contains('reading')||filter||fixed||!layers[shop?'stops':'places']||P<(shop?57:23))continue
  if(local&&state.z<1.35||shop&&p.region&&!openChapter(p.region))continue
  const [x,y]=loc(p)
  for(const left of [false,true]){
   const box=[x-(left?w:6),y-10,x+(left?6:w),y+10]
   if(!fits(box))continue
   el.hidden=false;el.classList.toggle('west',left);put(el,x,y);avoid.push(box);break
  }
 }
 const ridgeSize=small?10.5:clamp(W*.014,11,17)
 for(const {lon,lat,min,el,length,angle} of geography){
  el.hidden=true
  if(!layers.words||local||(min?P<min:P>63))continue
  const [x,y]=pos(lon,lat)
  // Keep the original scale threshold. Allow a tilted name to shift up to
  // one character either side of its centre without moving any location.
  if(!fits(centered(x,y,length*19,25)))continue
  const dx=Math.cos(angle),dy=Math.sin(angle)
  const w=length*ridgeSize*(small?1.16:1.33),h=ridgeSize*1.65
  const width=w*Math.abs(dx)+h*Math.abs(dy),height=w*Math.abs(dy)+h*Math.abs(dx)
  for(const shift of angle?[0,.5,-.5,1,-1]:[0]){
   const u=x+dx*shift*ridgeSize,v=y+dy*shift*ridgeSize,box=centered(u,v,width,height)
   if(!fits(box))continue
   el.hidden=false;put(el,u,v);avoid.push(box);break
  }
 }
 if(!local&&layers.words&&P>120&&P<610){
  const n=Math.floor(Math.min(17,W*H/24500))
  let count=0
  for(const mark of waterNotes){
   if(P<mark.min||(!layers.water&&!mark.town))continue
   const [x,y]=loc(mark),b=centered(x,y,mark.name.length*14+9,22)
   if(!fits(b))continue
   let el=surveyLabels[count]
   if(!el){
    el=document.createElement('span')
    $('#country').append(el);surveyLabels.push(el)
   }
   el.textContent=mark.name;el.className='ridge '+(mark.town?'town':'stream')
   el.hidden=false;put(el,x,y);avoid.push(b)
   if(++count>=n)break
  }
  for(const el of surveyLabels.slice(count))el.hidden=true
 }else for(const el of surveyLabels)el.hidden=true
 return strokes
}
const surveyLabels=[]

// A quiet way back from an unannotated stretch of landscape. Distance
// starts at the centre of the visible sheet, never the reader's location.
function nearbyReading(avoid){
 const plus=$('#zoom [data-act=plus]'),near=$('#nearLeaf')
 const atLimit=state.z>=upperZoom()-.000001
 if(plus.disabled!==atLimit){
  plus.disabled=atLimit
  plus.title=atLimit?'此处已到本册最细图幅':'放大'
 }
 if(P<58||H<190||fixed||book.classList.contains('reading')||atSpread()||
    library.some(d=>!d.dot.hidden&&matches(d))||groups.some(({el})=>!el.hidden&&!el.classList.contains('faint'))){
  near.hidden=true
  return
 }
 const centre={lon:state.x,lat:state.y}
 let stop,km=Infinity
 for(const d of visible()){
  const dist=distance(centre,d,false)
  if(dist<km){stop=d;km=dist}
 }
 if(!stop){near.hidden=true;return}
 near.hidden=false
 const angle=Math.atan2(centre.lat-stop.lat,(stop.lon-centre.lon)*factor)/rad
 const label=km<1?'不足 1':String(Math.round(km))
 if(near.dataset.to!==stop.id||near.dataset.km!==label){
  near.dataset.to=stop.id
  near.dataset.km=label
  near.querySelector('b').textContent=stop.place+' · '+stop.title
  near.querySelector('span').textContent=km<1?'< 1 km':label+' km'
  near.title='去读'+stop.place+' · '+stop.title+'，距图心直线'+(km<1?label:'约 '+label)+' 公里'
  near.setAttribute('aria-label',near.title)
 }
 near.querySelector('svg').style.rotate=angle+'deg'
 const w=near.offsetWidth
 const box=[(W-w)/2-4,near.offsetTop-4,(W+w)/2+4,near.offsetTop+near.offsetHeight+4]
 if(avoid.some(r=>intersects(r,box,2)))near.hidden=true
 else avoid.push(box)
}
