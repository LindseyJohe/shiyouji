// The reading desk owns history and bookmarks. These records use their own
// map, so a book's setting can never move a shop or an existing place label.
function createBookshelf({byKey,esc,credit,returnTo,journey,findTitle,highlight}){
 const sections={shelf:'同题对读',books:'作家',classics:'古籍',films:'纪录片',towns:'地名'}
 const sourceSets={
  books:[...window.PROSE_NOTES,...window.HEARTH_BOOKS],
  classics:window.TASTE_NOTES,
  films:[...window.FILM_NOTES,...window.HEARTH_FILMS]
 }
 const notes=[],topics=[],locations=new Map()
 const city=n=>n.place==='北平'?'北京':n.place
 const pad=n=>String(n).padStart(2,'0')
 const putPage=(key,title,type,props)=>{
  if(byKey.has(key))throw Error('Duplicate reading '+key)
  const record={key,title,supplement:type,...props}
  byKey.set(key,record)
  return record
 }
 const read=id=>{
  const entry=byKey.get(id)
  if(!entry?.note)throw Error('Missing reading '+id)
  return entry
 }
 const register=(table,id,a)=>{
  if(!table.has(id))table.set(id,[])
  table.get(id).push(a)
 }
 for(const [section,items] of Object.entries(sourceSets)){
  const ordered=[]
  for(const n of items){
   const film=section==='films'
   const author=film?'《'+n.book+'》':n.who
   const a=putPage(n.id,n.place+' · '+n.title+'　'+author,'note',{section,note:n,film,author})
   notes.push(a);ordered.push(a)
   register(locations,city(n),a)
  }
  putPage(section,sections[section],'index',{section,items:ordered})
 }
 for(const [id,title,intro,ids] of window.FOOD_PAIRINGS){
  const items=ids.map(read)
  const group=putPage(id,title,'topic',{intro,items,number:topics.length+1,section:'shelf'})
  topics.push(group)
  for(const a of items)a.topic=group
 }
 putPage('shelf','书与影','index',{section:'shelf',items:notes})
 putPage('towns','地名','index',{section:'towns',items:notes})
 for(const [title,ids] of Object.entries(window.FOOD_RECIPES)){
  const section=findTitle(title)
  if(!section)throw Error('Missing recipe '+title)
  section.companions=ids.map(read)
  for(const a of section.companions)a.recipe=section
 }
 const placeKeys={'苏州':'suzhou','南京':'nanjing','扬州':'yangzhou','北京':'beijing','郓城':'yuncheng'}
 const places=[...locations].sort((a,b)=>b[1][0].note.lat-a[1][0].note.lat)
 for(const [place,items] of places){
  if(items.length<2)continue
  if(!placeKeys[place])throw Error('Missing place key '+place)
  const town=putPage('town-'+placeKeys[place],place+' · 同地再读','town',{items,place,section:'towns'})
  for(const a of items)a.town=town
 }
 const unique=items=>new Set(items.map(a=>a.note.book)).size
 const sizes={shelf:[topics.length,'题'],books:[new Set(byKey.get('books').items.map(a=>a.author)).size,'位'],classics:[unique(byKey.get('classics').items),'本'],films:[unique(byKey.get('films').items),'部'],towns:[places.length,'地']}
 const counts=unique(notes.filter(a=>!a.film))+' 本书 · '+sizes.films[0]+' 部纪录片'
 const display=a=>a.film?'纪录片札记':a.note.era?'古籍选读':'作家谈吃'
 const labels={shelf:'同题对读',books:'作家谈吃',films:'纪录片札记',classics:'古籍选读',towns:'循地名读'}
 const name=a=>a.note?display(a):a.place?'同地再读':labels[a.section]
 const attribution=a=>a.film?a.author:a.note.who+'《'+a.note.book+'》'
 const field=a=>a.note.place+' · '+a.note.title
 const keyButton=(key,label,cls='')=>`<button class="${cls}" data-open="${key}">${label}</button>`
 function teaser(section='shelf'){
  const label=section==='shelf'?'书与影':labels[section]
  const items=byKey.get(section).items
  const detail=section==='shelf'?counts:section==='books'?sizes.books[0]+' 位作家':sizes[section].join(' ')+' · '+items.length+' 则'
  return keyButton(section,`<span>${icon('pair')}${label}</span><small>${detail} ${icon('next')}</small>`,'shelfTeaser')
 }
 const byPoint=new Map()
 for(const a of notes){
  register(byPoint,a.note.pair,a)
  const n=a.note
  a.search=[a.author,n.book,n.title,n.heading,n.place,city(n),n.part,n.body,n.kind,n.season,n.era||'',n.quote||'',n.source,n.note,display(a),n.bridge].join(' ').replace(/[《》〈〉「」]/g,'')
 }
 function reverseLink(d){
  const hits=byPoint.get(d.id)
  if(!hits)return ''
  return `<div class="more onShelf"><h3>书与影　·　换一双眼睛</h3>`+hits.map(a=>
   keyButton(a.key,`<span>${esc(field(a))}<small>${esc(a.author)}</small></span>${icon('arrow')}`)).join('')+'</div>'
 }
 function recipeLinks(a){
  return (a.companions||[]).map(item=>keyButton(item.key,
   `${icon('pair')}书与影　${esc(field(item))} · ${esc(item.author)}${icon('next')}`,'inMap shelfRecipe')).join('')
 }
 function row(a,full=false){
  const n=a.note
  return `<button class="bookLine" data-open="${a.key}" data-town="${esc(city(n))}"><span><b>${esc(n.heading)}</b><small>${esc(full?attribution(a):n.part)}</small></span><em>${esc(n.place)}<small>${esc(n.title)}</small></em>${icon('next')}</button>`
 }
 function search(query){
  const words=query.replace(/[《》〈〉「」·]/g,' ').trim().split(/\s+/).filter(Boolean)
  if(!words.length)return ''
  if(['书影','书与影','纪录片','古籍','作家'].includes(query.trim())){
   const tab=Object.keys(sections).find(k=>sections[k]===query.trim())||'shelf'
   return teaser(tab)
  }
  const matches=notes.filter(a=>words.every(w=>a.search.includes(w)))
  const groups=topics.filter(a=>words.every(w=>a.title.includes(w)))
  if(!groups.length&&!matches.length)return ''
  return '<h4>书与影</h4>'+groups.map(g=>keyButton(g.key,esc(g.title)+'<small>同题对读</small>')).join('')+
   matches.map(a=>`<button class="shelfHit" data-query="${esc(query)}" data-open="${a.key}"><span>${esc(field(a))}<small>${esc(a.note.heading)}</small></span><small>${esc(a.author)}</small></button>`).join('')
 }
 function table(items){
  const grouped=new Map()
  for(const a of items)register(grouped,a.note.book,a)
  return [...grouped.entries()].map(([title,entries])=>{
   const {note:n,film}=entries[0]
   const author=film?entries.length+' 则':[n.era,n.who].filter(Boolean).join(' · ')
   return `<section class="bookGroup"><h3><span>《${esc(title)}》</span><small>${esc(author)}</small></h3>${entries.map(a=>row(a)).join('')}</section>`
  }).join('')
 }
 function placeIndex(){
  return places.map(([place,items])=>{
   const id=(items[0].town||items[0]).key
   const foods=[...new Set(items.map(it=>it.note.title))].join('、')
   return `<button class="bookLine townLine" data-open="${id}" data-town="${place}"><span><b>${place}</b><small>${esc(foods)}</small></span><em>${items.length} 则</em>${icon('next')}</button>`
  }).join('')
 }
 function index(a){
  const tabs=Object.entries(sections).map(([key,label])=>
   `<button data-open="${key}" aria-pressed="${key===a.key}" aria-label="${label} · ${sizes[key].join('')}">${label}<sup>${sizes[key][0]}</sup></button>`).join('')
  const body=a.key==='towns'?placeIndex():a.key==='shelf'?topics.map(t=>`<button class="pairLine" data-open="${t.key}"><i>${pad(t.number)}</i><span><b>${t.title}</b><small>${t.items.map(o=>esc(o.author)).join('　')}</small></span>${icon('arrow')}</button>`).join(''):table(a.items)
  return `<article class="entry shelfIndex">
   <h2>书与影 <small>${counts} · ${notes.length} 则</small></h2>
   <nav class="shelfTabs" aria-label="书影目录">${tabs}</nav>
   ${body}<small class="shelfPostscript">古籍附短引，近现代作品与纪录片收编者札记。点篇名查出处，片名下标有季集或片段。地图只示文中或片中所说的一带。</small>
  </article>`
 }
 const routeButton=(key,title,detail)=>`<button class="toPoint shelfGo" data-open="${key}"><span>${esc(title)}</span><small>${esc(detail)}</small>${icon('arrow')}</button>`
 function topic(a){
  return `<article class="entry solo spreadRead">
   <div class="entryMeta">${keyButton('shelf','书与影')}　·　第 ${pad(a.number)} 题</div>
   <h2>${a.title}</h2><p class="pairIntro">${a.intro}</p>
   ${a.items.map(item=>{
    const n=item.note
    return `<section class="shortReading"><button class="pairBy" data-open="${item.key}"><span>${esc(field(item))}</span><small>${esc(attribution(item))}</small>${icon('arrow')}</button>
     ${n.quote?`<blockquote>「${esc(n.quote)}」</blockquote>`:''}
     <p>${esc(n.body)}</p>${keyButton(item.key,'篇目与出处 '+icon('next'),'noteDetail')}</section>`
   }).join('')}
  </article>`
 }
 function sources(a){
  const n=a.note
  const lines=[{label:n.source,url:n.url},...n.refs||[]]
  const license=n.url.includes('zh.wikisource.org/')?'引句据维基文库及其贡献者录文，转简体，依 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> 共享。':''
  return `<details class="sourceNote shelfSource"><summary>出处与${a.film?'分集':'版本'}<span>联网查看 ${icon('out')}</span></summary>
   ${lines.map(({label,url})=>`<div class="shelfRef"><a href="${esc(url)}" rel="noopener noreferrer" referrerpolicy="no-referrer" target="_blank">${esc(label)} ${icon('out')}</a>${credit(url,'复制网址')}</div>`).join('')}
   ${license?`<p>${license}</p>`:''}</details>`
 }
 function detail(a,query){
  const n=a.note,other=a.topic.items.filter(o=>o!==a)
  const lit=query?query.replace(/[《》〈〉「」·]/g,' ').split(/\s+/).filter(Boolean):[]
  const ink=t=>highlight(t,lit)
  const byline=a.film?attribution(a):[n.era,attribution(a)].filter(Boolean).join(' · ')
  return `<article class="entry solo notePage" data-note="${a.key}">
   <div class="entryMeta">${keyButton(a.section,sections[a.section])} <i></i> ${esc(field(a))}</div>
   <h2>${ink(n.heading)}</h2>
   <div class="workLine"><b>${ink(byline)}</b><small>${ink(n.part)}</small></div>
   ${n.quote?`<blockquote>「${ink(n.quote)}」</blockquote>`:''}
   <p>${ink(n.body)}</p>
   <small class="evidence">${esc(n.note)}</small>
   ${sources(a)}
   <section class="pairBack"><h3>${keyButton(a.topic.key,esc(a.topic.title)+' '+icon('arrow'))}</h3>
   ${other.map(o=>row(o,true)).join('')}</section>
   <div class="further"><h3>回到风物笺</h3><p>${esc(n.bridge)}</p>
   ${returnTo(n.pair,dict[n.pair].voices[0].who)}
   ${a.recipe?routeButton(a.recipe.key,'随园食单 · '+a.recipe.title,'读袁枚原文'):''}
   ${a.key==='filmCrabRice'?routeButton('pod0','忽左忽右 · 陆文夫与秃黄油','458 期 · 04:35'):''}
   ${a.town?routeButton(a.town.key,city(n)+' · 同地再读',a.town.items.length+' 则'):''}
   </div>
  </article>`
 }
 function html(a,query){
  if(a.supplement==='index')return index(a)
  if(a.supplement==='topic')return topic(a)
  if(a.supplement==='town')return `<article class="entry solo shelfTown"><div class="entryMeta">书与影　·　同地再读</div><h2>${esc(a.place)}<small>　${a.items.length} 则</small></h2>${a.items.map(it=>row(it,true)).join('')}</article>`
  return detail(a,query)
 }
 function show(a){
  const items=a.items||notes
  const spots=new Map()
  for(const item of items){
   const n=item.note,where=city(n)
   if(!spots.has(where))spots.set(where,{lon:n.lon,lat:n.lat,name:where,label:where,key:item.key,items:[]})
   const loc=spots.get(where)
   loc.items.push(item)
   if(loc.items.length>1)loc.key=item.town.key
  }
  const list=[...spots.values()]
  const focus=a.note?spots.get(city(a.note)):list.length===1?list[0]:null
  if(focus&&a.note){
   Object.assign(focus,{lon:a.note.lon,lat:a.note.lat,label:a.note.place})
  }
  const scope=a.note?field(a):list.length+' 地 · '+items.length+' 则'
  const nav=a.key==='shelf'?keyButton('towns',icon('grid')+'地名索引'):keyButton('shelf',icon('grid')+'书影目录')
  const header=`${nav}<span>${esc(scope)}</span><button data-r="close">回图 ${icon('exit')}</button>`
  const caption=a.note?`<div class="gazLine"><strong>${esc(field(a))}</strong><small>${a.note.season}</small></div><p>${esc(a.note.bridge)}</p><div class="gazActions">${returnTo(a.note.pair)}</div>`:
   `<p>${a.key==='towns'?'从'+places[0][0]+'到'+places.at(-1)[0]+'，按纬度由北往南排。':a.intro?'点地名读这一带的篇目。':'点地名翻书或找片。'}放大地图可见更多地名，落点只示一带。</p>`
  journey.showReadings({points:list,focus,group:a.supplement==='topic'&&list.length>1?list:null,header,caption})
 }
 function footer(a,prior,bookmark){
  const back=prior||keyButton(a.supplement==='index'?'shelf':a.section||'shelf',icon('grid')+(sections[a.section]||'目录'))
  if(a.supplement==='index'){
   const next=a.key==='shelf'?topics[0]:a.key==='towns'?places[0][1][0]:a.items[0]
   return (prior||`<button data-r="close">${icon('prev')}回图</button>`)+keyButton(next.key,(a.key==='shelf'?'读第一题':'读第一则')+icon('next'))
  }
  const order=a.note?byKey.get(a.section).items:topics
  const next=a.place?null:order[order.indexOf(a)+1]
  return back+bookmark+(next?keyButton(next.key,(a.note?'下一则':'下一题')+' · '+esc(a.note?next.note.title:pad(next.number))+icon('next')):keyButton('shelf','书影目录 '+icon('grid')))
 }
 return {html,show,footer,name,teaser,reverseLink,search,recipeLinks}
}
