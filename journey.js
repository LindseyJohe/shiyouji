// Bind literal names in the transcription to an independently curated gazetteer.
// Geographical mentions, editorial comparisons, and present-day stops stay distinct.
function readingJourney({articles,byKey,esc,highlight,credit,returnTo,marked}){
 const places=window.BOOK_PLACES.map(p=>({...p,entries:[]}))
 const byPlace=new Map(places.map(p=>[p.id,p]))
 const terms=places.flatMap(p=>p.terms.map(t=>[t,p])).sort((a,b)=>b[0].length-a[0].length)
 const valid=(p,n)=>(!p.only||p.only.includes(n))&&!p.skip?.includes(n)
 function mentions(t,n){
  const hits=[]
  for(let i=0;i<t.length;i++){
   const term=terms.find(([word,p])=>t.startsWith(word,i)&&valid(p,n))
   if(!term)continue
   hits.push({offset:i,word:term[0],place:term[1]})
   i+=term[0].length-1
  }
  return hits
 }
 for(const a of articles){
  a.toponyms=[a.title,...a.paras].map(t=>mentions(t,a.idx))
  a.places=[...new Set(a.toponyms.flat().map(hit=>hit.place))]
  for(const p of a.places)p.entries.push(a)
 }
 const gaz=journeyMap()
 const records=shopCatalogue()
 const roots=records.filter(v=>v.main)
 for(const stop of records)byKey.set(stop.key,stop)
 const allStops={key:'today',kind:'directory',title:'今日寻味'}
 byKey.set(allStops.key,allStops)
 let mapMode='town',active=null,selected=null,sourceIdx=null,grouped=false,category='全部'
 const chronicleState={filter:'all',brandId:'aozao',eventIdx:1}
 const pad=n=>String(n).padStart(2,'0')
 const asWord=(p,a)=>a?.toponyms.flat().find(hit=>hit.place===p)?.word||p.terms[0]
 function print(a,index,keys=[]){
  const text=index?a.paras[index-1]:a.title
  const hits=a.toponyms[index]
  if(!hits.length)return highlight(text,keys)
  // Segment at the geographical boundaries first. A search highlight can cross
  // multiple buttons without changing either their accessible names or the text.
  const matches=[]
  for(const term of keys){
   if(!term)continue
   let pos=text.indexOf(term)
   while(pos>=0){matches.push([pos,pos+term.length]);pos=text.indexOf(term,pos+term.length)}
  }
  function fragment(lo,hi){
   let s='',marked=false
   for(let i=lo;i<hi;i++){
    const yes=matches.some(([l,r])=>l<=i&&i<r)
    if(yes!==marked){s+=yes?'<mark>':'</mark>';marked=yes}
    s+=esc(text[i])
   }
   return s+(marked?'</mark>':'')
  }
  let start=0,s=''
  for(const {offset,word,place} of hits){
   s+=fragment(start,offset)
   start=offset+word.length
   s+=`<button class="placeWord" data-loc="${place.id}" aria-label="${word}，查看地图" title="图上看 · ${place.name}">${fragment(offset,start)}</button>`
  }
  return s+fragment(start,text.length)
 }
 const matching=(p,a)=>roots.filter(v=>v.places.some(t=>p.terms.includes(t)||p.name===t||p.name.startsWith(t)))
  .sort((l,r)=>Number(r.entries.includes(a?.idx))-Number(l.entries.includes(a?.idx)))
 function linked(d){return roots.filter(v=>v.points.includes(d.id))}
 function forMap(d){
  const list=linked(d)
  if(!list.length)return ''
  return `<div class="more nowList"><h3>今日寻味</h3>${list.map(v=>`<button data-open="${v.key}">${v.brand?.brand||v.name}<span>${v.food} · ${v.family.length>1?v.family.length+" 店":v.when}</span>${icon('next')}</button>`).join('')}</div>`
 }
 function forEntry(a){
  const stops=roots.filter(v=>v.entries.includes(a.idx))
  return stops.map(v=>`<button class="inMap nowEntry" data-open="${v.key}">${icon('recenter')}今日寻味　${v.city} · ${v.food}${icon('next')}</button>`).join('')
 }
 function todaySearch(q){
  if(!q.trim())return ''
  const hits=records.filter(v=>q.trim().split(/\s+/).every(k=>[v.city,v.name,v.address,v.brand?.brand,v.note,...(v.main?[v.food,v.when,v.story,v.tie,...v.places]:[])].join(' ').includes(k)))
  return hits.length?'<h4>今日寻味</h4>'+hits.map(v=>`<button data-open="${v.key}">${v.name}<small>${v.city}</small></button>`).join(''):''
 }
 const entryLink=(a,p)=>`<button class="toPoint" data-open="${a.key}" ${p?'data-atplace="'+p.id+'"':''}><span>${a.title}</span><small>${a.section}</small>${icon('next')}</button>`
 const venueLink=v=>`<button class="toPoint" data-open="${v.key}"><span>${v.city} · ${v.food}</span><small>${v.when}</small>${icon('next')}</button>`
 function placeIndex(query=''){
  const q=query.trim()
  const items=places.filter(p=>p.entries.length&&(!q||[p.name,...p.terms,...p.entries.map(a=>a.title)].some(n=>n.includes(q))))
   .sort((a,b)=>b.entries.length-a.entries.length)
  return `<p class="gazIndexNote">${q?'找到 '+items.length+' 处':'点原文中带青色点线的地名，或从这里选一处。以今地标示大致方位。'}</p><div class="placeList">${items.map(p=>`<button data-loc="${p.id}"><span>${p.name}${p.terms[0]!==p.name?`<small>${p.terms[0]}</small>`:''}</span><i>${p.entries.length} 目</i></button>`).join('')}</div>`
 }
 function detail(){
  const p=selected,a=articles[sourceIdx],links=matching(p,a)
  return `<div class="placeDetail"><button data-r="places">${icon('prev')}全部地名</button><h3>${p.name}</h3>
    <p>${p.note}</p><small>${p.scope} · 今地方位示意　${p.lon.toFixed(2)}° E　${p.lat.toFixed(2)}° N</small>
    ${links.length?'<h4>今天在这一带</h4>'+links.map(venueLink).join(''):''}
    <h4>《随园食单》 · ${p.entries.length} 目</h4>${p.entries.map(r=>entryLink(r,p)).join('')}</div>`
 }
 function clearInk(){
  $$('.placeWord.isHere').forEach(b=>{b.classList.remove('isHere');b.removeAttribute('aria-pressed')})
 }
 function showPlace(id,idx,word,together=false){
  const p=byPlace.get(id)
  if(!p)return
  active='place';selected=p;sourceIdx=idx;grouped=together
  const a=articles[idx],inText=a?.places.includes(p)
  clearInk()
  $$('.placeWord[data-loc="'+p.id+'"]').forEach(b=>{b.classList.add('isHere');b.setAttribute('aria-pressed','true')})
  const term=word||asWord(p,a),others=inText?a.places:[]
  const relevant=[p,...others.filter(b=>b!==p),...places.filter(b=>b!==p&&!others.includes(b)&&b.entries.length).sort((a,b)=>b.entries.length-a.entries.length)]
  const stops=matching(p,a)
  const link=stops[0]
  const name=p.name.includes(term)?p.name:term+' · '+p.name
  const header=`<button data-r="places">${icon('grid')}书中地名</button>${others.length>1?`<button class="groupControl" data-together aria-pressed="${grouped}">${grouped?'单看此地':'同篇 '+others.length+' 地'}${icon('expand')}</button>`:inText?`<span>${a.title}</span>`:''}<button data-gazclose aria-label="收起地名图">收图 ${icon('exit')}</button>`
  const caption=`<div class="gazLine"><button data-r="local"><strong>${name}</strong><small>${p.entries.length} 目</small>${icon('next')}</button></div>
    <p>${p.note}</p><div class="gazActions"><button data-r="local">同地再读 ${icon('next')}</button>${link?`<button data-open="${link.key}">今日 · ${link.food} ${icon('arrow')}</button>`:''}</div>`
  gaz.show({kind:'place',points:relevant,group:grouped?others:null,focus:p,header,caption})
 }
 function toggleGroup(){
  if(selected)showPlace(selected.id,sourceIdx,null,!grouped)
 }
 function hide(){
  active=selected=sourceIdx=null
  clearInk();gaz.hide()
 }
 function showReadings(model){
  active=selected=sourceIdx=null
  clearInk()
  gaz.show({kind:'reading',...model})
 }
 function filtered(){
  if(category==='想去')return records.filter(v=>marked.has(v.key))
  if(areas[category])return roots.filter(v=>(v.region||'lake')===areas[category])
  return roots.filter(v=>category==='全部'||(category==='堂食门店'?v.brand:groups[category]?.includes(v.id)))
 }
 const areas={'江南':'lake','巴蜀':'bashu','岭南':'lingnan','汴梁':'bian'}
 const groups={'早市与面馆':['aozao','xingfu','fengmen','sanshui','xibei','fuchun','bjzheng','bsGuo','bjfirst'],'茶与山水':['erquan','gongcha','dongshan','qianyuan','bsShan','bsHe','lnTao','lnZaiyang','lnXiangshan'],'时鲜与乡味':['tao','sanshui','fengmen','louwai','cu','lianhu','xibei','bsPan','bsDong','bsJiu','bsGuo','lnZhenlong','lnChengwei','lnGanZhu','lnHengshui','lnRenmin','bjgulou','bjxisi']}
 const located=v=>Number.isFinite(v.lon)&&Number.isFinite(v.lat)
 function showChronicle(){
  active='directory';selected=sourceIdx=null
  const brandRoots=roots.filter(v=>v.brand&&located(v))
  const focus=brandRoots.find(v=>v.id===chronicleState.brandId)||brandRoots[0]||null
  const header=`<button data-pick="全部">${icon('grid')}今日去处</button><span>${brandRoots.length} 个招牌 · 1848—2026</span><button data-r="close">回图 ${icon('exit')}</button>`
  gaz.show({kind:'today',points:brandRoots,focus,header,caption:'',group:brandRoots,stores:false})
 }
 function handleChronicle(b){
  const data=b.dataset
  const brands=window.getChronicleBrands()
  let brand=brands.find(x=>x.id===chronicleState.brandId)||brands[1]
  if(data.chrFilter){
   const kind=data.chrFilter
   chronicleState.filter=kind
   if(kind!=='all'&&brand.events[chronicleState.eventIdx]?.kind!==kind){
    const match=e=>e.kind===kind
    if(!brand.events.some(match))brand=brands.find(b=>b.events.some(match))
    chronicleState.brandId=brand.id
    chronicleState.eventIdx=brand.events.findIndex(match)
   }
  }else if(data.chrBrand){
   chronicleState.brandId=data.chrBrand
   brand=brands.find(x=>x.id===data.chrBrand)||brand
   chronicleState.eventIdx=chronicleState.filter==='all'?0:Math.max(0,brand.events.findIndex(e=>e.kind===chronicleState.filter))
  }else if(data.chrDot!=null){
   chronicleState.brandId=data.chrFor
   chronicleState.eventIdx=Number(data.chrDot)
  }else if(data.chrStep){
   const next=chronicleState.eventIdx+(data.chrStep==='next'?1:-1)
   chronicleState.eventIdx=Math.max(0,Math.min(brand.events.length-1,next))
  }
  // A click on a dimmed date or the adjacent printed year always wins.
  const chosen=brands.find(b=>b.id===chronicleState.brandId)
  if(chronicleState.filter!=='all'&&chosen?.events[chronicleState.eventIdx]?.kind!==chronicleState.filter)chronicleState.filter='all'
  const scroll=$('#rPages').scrollTop
  $('#rPages').innerHTML=directory('沿革年表')
  const pages=$('#rPages'),event=pages.querySelector('.chrDetail')
  pages.scrollTop=scroll
  if(event){
   const box=event.getBoundingClientRect(),frame=pages.getBoundingClientRect()
   if(box.top<frame.top||box.bottom>frame.bottom)pages.scrollTop+=box.top-frame.top-8
  }
  showChronicle()
 }
 function showStops(a,mode='town'){
  if(a.kind==='directory'&&category==='沿革年表'){showChronicle();return}
  mapMode=mode
  const closeUp=mode==='close',across=mode==='all'
  active=a.kind;selected=sourceIdx=null
  const stop=a.kind==='stop'
  const focus=stop&&located(a)?a:null
  const family=stop&&a.brand
  const points=(family?a.family:stop?roots:filtered()).filter(located)
  const town=family?points.filter(p=>p.city===a.city):[]
  const group=family&&(across?points:town)
  const cross=family&&points.length>town.length
  const townOnly=family&&!group.length
  const header=`<button data-open="today">${icon('grid')}今日去处</button>${stop?
    (a.street?.svg||a.street?.src||a.id==='xibei'?`<button class="groupControl" data-street="${a.key}">街巷图 ${icon('expand')}</button>`:'')+
    (cross?`<button class="groupControl" data-across aria-pressed="${across}">${across?'同城':'跨城'}</button>`:'')+
    (town.length>1&&focus?`<button class="groupControl" data-zoomstore aria-pressed="${closeUp}">${closeUp?'同城各店':'放大此店'}</button>`:''):
    `<span>${areas[category]?category:'山河'} · ${points.length} 处</span>`}<button data-r="close">回图 ${icon('exit')}</button>`
  const caption=stop?`<div class="gazLine"><strong>${a.brand?a.name:a.city+' · '+a.food}</strong></div>
    <p>${!focus?'此店只核到门牌，图上不落点。请在地图应用中核对地址。':(a.street.note||'')}</p>`:
   `<p>选一家店读沿革、看分店。资料按公开记录整理，临行请核对营业与供应。</p>`
  const foot=family?`<span>${across?'各城':a.city} · ${group.length?'图示 '+group.length+' 店':'暂无店址坐标'}${!focus&&group.length?'　此店仅门牌':''}</span>`:''
  gaz.show({kind:'today',points,focus,header,caption,group:group?.length?group:null,stores:!!family,closeUp,townOnly:townOnly?a.city:null,foot})
 }
 function clearCategory(){category='全部'}
 function directory(choice,pos){
  if(choice)category=choice
  if(pos?.brandId)chronicleState.brandId=pos.brandId
  if(pos?.eventIdx!=null)chronicleState.eventIdx=pos.eventIdx
  if(pos?.filter)chronicleState.filter=pos.filter
  const inChronicle=category==='沿革年表'
  const list=inChronicle?[]:filtered()
  const scope=inChronicle?roots.filter(v=>v.brand).length+' 个招牌':category==='想去'?list.length+' 址':
   list.length+' 处 · 共 '+list.reduce((n,v)=>n+v.family.length,0)+' 址'
  const tabs=['全部','堂食门店','沿革年表','想去',...Object.keys(areas),...Object.keys(groups)]
  const body=inChronicle?window.renderChronicleSection(chronicleState):`<div class="stopRows">${list.map(v=>`<button data-open="${v.key}"><i>${pad(v.num)}</i><span><b>${v.city}　${v.brand&&category!=='想去'?v.brand.brand:v.name}</b><small>${v.main?v.food+' · '+v.when:v.address}</small></span><em>${v.brand&&category!=='想去'?('列址 '+v.family.length+' 处'):category==='想去'?'':v.when}</em>${icon('next')}</button>`).join('')||'<p class="emptyWish">在去处页点「想去」，就能把想走的街、想尝的味道收在这里。</p>'}</div>
   <small>所列门址含有待核对的旧名录记录，另有街市、茶场与展馆。各店营业、预约与供应请在出发前核实。</small>`
  return `<article class="entry todayDirectory${inChronicle?' inChronicle':''}">
   <h2>今日寻味 <small>${scope}</small></h2>
   <div class="nowChoices">${tabs.map(k=>`<button data-pick="${k}" aria-pressed="${k===category}">${k}${k==='想去'?' '+records.filter(v=>marked.has(v.key)).length:''}</button>`).join('')}</div>
   ${body}</article>`
 }
 function showStreet(v){
  const img=v.street?.src||(v.street?.svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.street.svg):v.id==='xibei'?'assets/xibei.svg':null)
  if(!img)return ''
  return `<figure class="street"><button data-street="${v.key}" title="放大街巷图"><img src="${img}" alt="${v.name}周边街巷图">${icon('expand')}</button>
   <figcaption>${credit('https://openfreemap.org/','OpenFreeMap')} · ${credit('https://openmaptiles.org/','© OpenMapTiles')} · ${credit('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}</figcaption></figure>`
 }
 function routeLink(url,title,provider){
  return `<a href="${esc(url)}" data-provider="${provider}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${title}${icon('arrow')}</a>`
 }
 function qr(v){
  const item=window.ROUTE_QR[v.id]
  return item?.[0]===v.route.amap?'data:image/png;base64,'+item[1]:null
 }
 function scanCode(v){
  const img=qr(v)
  if(!img)return
  info(`<div class="phoneRoute"><small>手机扫码　·　${v.route.exact?'高德步行路线':'高德查找'}</small>
  <h2>${v.name}</h2><img src="${img}" alt="打开高德地图 · ${v.name}">
  <p>${v.address}</p>
  <small>${v.route.exact?'打开后请核对目的地，起点和交通方式在高德里选。':'此处没有可靠的门店坐标，请按上面的名称和地址确认目的地。'}</small>
  <button data-copy="${esc(v.route.amap)}">复制地图链接</button></div>`)
 }
 function stopHeader(v){
  const {exact,amap,apple}=v.route
  const area=v.mode
  const caution=v.dated?v.dated+' 名录 · 营业待核，仅供查找。':v.street?.approximate?'这里只标一带，请按地名核实。':!v.street?'仅有地址，请核对店名与门牌。':area+'，请核对目的地。'
  return `<div class="entryMeta">${v.city}　·　${v.brand?v.brand.brand:v.when}<span>${v.brand?'门址 '+pad(v.ordinal):area}</span></div>
    <h2>${v.name}</h2>
    <div class="shopAddress">${v.address}　<button data-copy="${esc(v.address+'　'+v.name)}">复制地址</button></div>
    <div class="routeRow">
     ${routeLink(amap,exact?'高德导航':'高德查找','amap')}
     ${routeLink(apple,exact?'苹果地图':v.brand&&!v.main&&!v.dated&&v.id!=='ao-meicun'?'苹果导航':'苹果查找','apple')}
     ${qr(v)?`<button data-qr="${v.key}">${icon('qrcode')}手机扫码</button>`:''}</div>
    <div class="routeNote">${exact?(v.id==='fengmen'?'到街市一带，摊位沿街分布。':'以公开坐标为准，入口请认店招。'):caution}将打开外部地图。</div>`
 }
 function shopList(v){
  const list=v.family
  const mapped=list.filter(located).length
  const pending=list.filter(s=>s.dated).length
  const groups=Object.entries(list.reduce((counts,d)=>{counts[d.city]=(counts[d.city]||0)+1;return counts},{}))
  return `<section class="shopList">
   <div class="shopScope"><b>${pending?'历年门址':'本册收录'} ${list.length} 处</b><span>${mapped} 处落图${list.length>mapped?'　'+(list.length-mapped)+' 处仅门牌':''}</span></div>
   ${groups.length>1?`<div class="cityList">${groups.map(([city,n])=>`<button data-cityjump="${city}">${city} ${n}</button>`).join('')}</div>`:''}
   <p>${v.brand.countNote}</p>
   ${list.map((s,i)=>`${s.dated&&!list[i-1]?.dated?`<h4>旧名录 · ${pending} 处营业待核</h4>`:''}<button data-open="${s.key}" data-city="${s.city}" class="sibling"  aria-pressed="${v===s}">
    <i>${pad(s.ordinal)}</i><span>${s.city}　${s.shortName}<small>${s.address}${s.dated?'　· '+s.dated+' 记录':''}</small></span>
    <em>${s.dated?'待核':s===v?'此店':!located(s)?'仅门牌':icon('next')}</em></button>`).join('')}
  </section>`
 }
 function annals(v){
  return `<div class="almanac">${v.brand?`<small>${v.brand.brand}　·　招牌沿革，分店开业时间另计</small>`:''}
    ${v.years.map(([y,t])=>`<div><b>${y}</b><span>${t}</span></div>`).join('')}</div>`
 }
 function sourceList(v){
   const group=(title,rows)=>!rows?.length?'':`<h4>${title}</h4>${rows.map(([title,url])=>`<div>${credit(url,title)}</div>`).join('')}`
   return `<section class="sourceNote"><p>按 2026 年 12 月可查的资料整理。点标题可复制出处，营业状态与菜单请向店家核实。</p>
    ${group('此处地址与风物',v.sources)}${group('招牌与沿革',v.brand?.sources)}
    ${v.main?'':group('食记所据 · '+v.origin.name,v.origin.sources)}
    <p>${v.street?.note||'目前只按门牌查找。'} 地图路线由高德或苹果提供，本册不采集你的位置。</p></section>`
 }
 function panels(v){
  const other=v.main?'':`<h4>食记取自${v.origin.name}，各店供应可能不同</h4>`
  const taste=`<h3>${v.food}　·　${v.when}</h3>${other}<p>${v.story}</p>
    ${showStreet(v)}
    <small>${v.street?.note||''} 出发前请确认开放、预约和供应情况。</small>
    <div class="further"><h3>从今天读回去</h3><p>${v.tie}</p>${v.entries.map(n=>entryLink(articles[n])).join('')}${v.points.map(id=>returnTo(id,'风物笺')).join('')}</div>`
  const sections=[]
  if(v.brand)sections.push(['branches','门址 '+v.family.length,shopList(v)])
  if(v.years.length)sections.push(['history',v.brand?'沿革':v.id==='fengmen'?'时令':'记事',annals(v)])
  sections.push(['story',v.brand?'食记':'寻味',taste],['sources','出处',sourceList(v)])
  return sections
 }
 function chooseTab(key){
  const tabs=$$('.visitTabs button')
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.tab===key))
  for(const panel of $$('.visitPanel'))panel.hidden=panel.dataset.panel!==key
 }
 function address(v,tab){
  const items=panels(v)
  if(!items.some(a=>a[0]===tab))tab=v.family.length>1?'branches':'story'
  return `<article class="entry solo venueEntry">${stopHeader(v)}
   <nav class="visitTabs" aria-label="去处详目">${items.map(([k,title])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${title}</button>`).join('')}</nav>
   ${items.map(([k,,body])=>`<section class="visitPanel" data-panel="${k}" ${k===tab?'':'hidden'}>${v.note&&k!=='sources'&&k!=='history'?`<p class="storeNote">${v.note}</p>`:''}${body}</section>`).join('')}</article>`
 }
 function getState(){
  if(active==='place')return {loc:selected.id,from:sourceIdx,grouped}
  if(active==='directory')return category==='沿革年表'?{category,...chronicleState}:{category}
  if(active==='stop')return {mapMode,tab:$('.visitTabs [aria-pressed=true]')?.dataset.tab}
  return {}
 }
 function locateButton(d){
  const v=linked(d)[0]
  return v?`<button data-act="visit" data-dest="${v.key}">今日寻味 ${icon('arrow')}</button>`:`<button data-act="locate">图中定位 ${icon('recenter')}</button>`
 }
 return {chooseTab,scanCode,places,print,showPlace,showReadings,toggleGroup,hide,detail,placeIndex,allStops,records,address,showStops,directory,handleChronicle,clearCategory,forEntry,forMap,todaySearch,getState,locateButton}
}
