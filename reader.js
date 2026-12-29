// Geographic view, book position and article selection are independent.
function createReader(){
 const pane=$('#reader'),pages=$('#rPages'),panel=$('#rPanel'),foot=$('#rFoot')
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const pad=n=>String(n).padStart(2,'0'),cn=['序','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四']
 const texts=[...window.ATLAS_POEMS.map(p=>({...p,poem:true})),...window.SHORT_TEXTS]
 const {parts,editions}=window.SUIYUAN
 const articles=[],starts=[],records=new Map(),cross=new Map()
 const locations={'银鱼':'yinyu','蟹':'crab','常州阳羡茶':'yangxian','煨鲜菱':'ling','松蕈':'xun','苏州陈三白':'crab','炒蟹粉':'crab','蟹羹':'crab','剥壳蒸蟹':'crab'}
 const parallels={
  lnGuilin:['酒','不喝酒的人，倒更懂酒？'],bsRong:['四川郫筒酒','酒行万里，味道怎么留？'],chengdu:['四川郫筒酒','把川酒带远些'],lnShunde:['鲥鱼','鲥鱼可不可以切？'],
  bsXi:['芋','把芋藏到来春'],huizhou:['荔枝肉','菜名有荔枝，锅里呢？'],bsFu:['荔枝肉','「荔枝」在这里指什么？'],
  lnChaozhou:['茶','谁来管水，谁来管火？'],jianxi:['武夷茶','再访闽中茶客'],yinsheng:['茶','换一种办法煮茶'],
  chamdo:['冻豆腐','豆腐过冬'],bsMeng:['常州阳羡茶','两处山，各有茶缘'],fengshan:['梨炒鸡','再看一味果子入菜']
 }
 const aliases={'火腿根肉':'火腿煨肉','樟肉':'獐肉','溧阳鸟饭酒':'溧阳乌饭酒'}
 parts.forEach(({title,part,items},g)=>{
  starts.push(articles.length)
  items.forEach((item,k)=>{
   const idx=articles.length
   const a={...item,g,k,section:title,part,key:'sy'+idx,idx,point:locations[item.title]}
   a.query=[a.title,aliases[a.title]||'',...a.paras].join(' ')
   articles.push(a)
  })
 })
 const findTitle=t=>articles.find(a=>a.title===t)
 for(const [id,[title]] of Object.entries(parallels)){
  const a=findTitle(title)
  if(a)(a.parallel??=[]).push(id)
 }
 const byKey=new Map(articles.map(a=>[a.key,a]))
 for(const {d,v,i} of all){
  const work=d.afar?{...v.work,era:v.era,who:v.who}:texts.find(t=>t.who===v.who&&t.point===d.id)
  const guide=window.GUIDES[d.id+':'+v.who]
  const from=v.who==='袁枚'?findTitle(d.id==='crab'?'蟹':'银鱼'):null
  const key=from?.key||'p-'+d.id+'-'+i
  const record={key,d,v,i,work,guide,from,podcast:v.who==='王恺',point:d.id}
  records.set(d.id+'-'+i,record)
  if(from)cross.set(from.idx,record)
  else byKey.set(key,record)
 }
 crab.extras.forEach(([title,sub,url],i)=>byKey.set('pod'+i,{title,key:'pod'+i,point:'crab',sub,url,podcast:true}))
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('atlas.'+key))??fallback}catch{return fallback}}
 function store(key,value){try{localStorage.setItem('atlas.'+key,JSON.stringify(value));return true}catch{return false}}
 const stored=get('marks',[])
 const marked=new Set()
 const journey=readingJourney({articles,byKey,esc,highlight,credit,returnTo,marked})
 const collection=createBookshelf({byKey,esc,credit,returnTo,journey,findTitle,highlight})
 // All bookmarkable pages must be registered before restoring a selection.
 if(Array.isArray(stored))for(const key of stored)if(byKey.has(key))marked.add(key)
 let resume=get('resume',null)
 let font=clamp(Number(get('font',0))||0,-1,2),page=null,prior=null,openedBy=null,lastQuery='',route=[],list=[],boundaries=[],scrollPending=0
 pane.style.setProperty('--delta',font*2+'px')
 const isBook=a=>a?.idx!=null
 const caption=a=>isBook(a)?a.title:a.work?.title||a.guide?.title||a.title||a.v.source
 function reference(d,i){
  const r=records.get(d.id+'-'+i),v=r.v
  const label=r.from?'读全书':r.work?'读原文':r.podcast?'节目索引':'读札记'
  return `<div class="refer">${v.quote?`<blockquote><button data-passage data-open="${r.key}" aria-label="读原文 · ${esc(v.source)}">「${v.quote}」</button></blockquote>`:''}
  <button class="citation" data-open="${r.key}"><span>${v.era} · ${esc(v.source)}</span><b>${label}${icon('next')}</b></button></div>`
 }
 function alongside(d,i){
  if(parallels[d.id]){
   const [title,linkText]=parallels[d.id],a=findTitle(title)
   if(a)return `<div class="more"><h3>随园食单 · 对读</h3><button data-open="${a.key}">${linkText}<span>${title}</span>${icon('next')}</button></div>`
  }
  if(d!==crab&&d!==lakeCrab)return ''
  const readings=[['crab-2','一人六只，轮番煮蟹'],['crab-3','蟹秋与买命钱'],['crab-0','清蒸还是淡盐煮'],['lakeCrab-0','席上谁是对手']]
  const rows=readings.filter(([id])=>id!==d.id+'-'+i).slice(0,3).map(([id,label])=>{
   const r=records.get(id)
   return `<button data-open="${r.key}">${label}<span>${r.v.who} · ${r.work?.title||r.from.title}</span>${icon('next')}</button>`
  })
  return `<div class="more"><h3>同题异读 · 蟹</h3>${rows.join('')}</div>`
 }
 function headline(a){
  if(a.supplement)return collection.name(a)
  if(isBook(a))return '随园食单'
  return a.kind==='directory'?'山河卷':a.kind==='stop'?'今日寻味':a.podcast?'节目索引':a.work?'诗文原典':'编者导读'
 }
 function markRow(a,q=''){
  return `<button data-open="${a.key}" data-query="${esc(q)}"><span>${esc(caption(a))}</span><small>${isBook(a)?a.section:headline(a)}</small></button>`
 }
 function marks(){
  return marked.size?'<h4>我的书签</h4>'+[...marked].reverse().map(k=>markRow(byKey.get(k))).join('')+(saved.size?'<h4>地图藏签</h4>':''):''
 }
 const fullBook=()=>`<button data-open="sy0" class="fullbook">${icon('pair')}<span>随园食单<small>清 · 袁枚　序及十四单</small></span><b>读全书 ${icon('next')}</b></button>`
 function shelf(){
  const last=byKey.get(resume?.key)
  function group(title,match){
   return '<h4>'+title+'</h4>'+[...records.values()].filter(match).map(({d,v,i,key})=>`<button data-open="${key}" data-id="${d.id}" data-index="${i}"><span>${v.source}</span><small>${v.who==='无锡市档案史志馆'?'无锡':v.who}</small></button>`).join('')
  }
  return fullBook()+(isBook(last)?`<button data-r="resume">接着读 · ${esc(last.title)}<small>${last.section}</small></button>`:'')+
  `<button data-open="sy3" data-atplace="zhenjiang">循地名读 · 作料须知<small>镇江的醋 ${icon('next')}</small></button>`+
  collection.teaser()+group('图中原文',r=>r.work||r.from)+group('地方资料与转引 · 编者导读',r=>r.guide&&!r.work)+group('节目索引',r=>r.podcast)
 }
 const terms=q=>q.trim().replace(/隨園食單|随园食单|《随园》|[《》〈〉「」·]/g,' ').split(/\s+/).filter(t=>t&&t!=='袁枚')
 function search(q){
  const keys=terms(q)
  if(!keys.length)return []
  return articles.map(a=>{
    const selected=keys.every(t=>a.query.includes(t)||a.section.includes(t))
    const rank=keys.some(t=>t===a.title)?0:keys.some(t=>a.title.includes(t))?1:2
    return {a,selected,rank}
  }).filter(e=>e.selected).sort((a,b)=>a.rank-b.rank).map(e=>e.a)
 }
 function bookMatch(q,first){
  if(!q.trim())return ''
  const requested=/随园|隨園|食单|食單/.test(q)
  if(first!==requested)return ''
  const hits=search(q)
  if(requested&&(!terms(q).length||/^(随园|隨園|食单|食單)$/.test(q.replace(/[《》\s]/g,''))))return fullBook()
  if(!hits.length)return ''
  return '<h4>随园食单 · '+hits.length+' 处</h4>'+hits.slice(0,4).map(a=>markRow(a,q)).join('')+
  (hits.length>4?`<button data-search="${esc(q)}">查看书中全部结果 ${icon('next')}</button>`:'')
 }
 function credit(url,label){
  return `<button class="credit" data-copy="${esc(url)}" title="复制来源网址">${esc(label)}</button>`
 }
 function citation(source,url,note=''){
  return `<details class="sourceNote"><summary>出处与版本</summary><p>${esc(source)}</p>${note?`<p>${esc(note)}</p>`:''}
   <label>${credit(url,'复制来源网址')}<input readonly aria-label="来源网址" value="${esc(url)}"></label></details>`
 }
 const labelOf=id=>dict[id].place+' · '+dict[id].title
 function returnTo(id,reason='',i=0){
  return `<button class="toPoint" data-point="${id}" data-index="${i}"><span>${icon('recenter')}${labelOf(id)}</span>${reason?`<small>${esc(reason)}</small>`:''}${icon('arrow')}</button>`
 }
 function highlight(t,keys){
  const words=keys.filter(k=>k&&t.includes(k))
  if(!words.length)return esc(t)
  const pattern=words.map(w=>w.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')).join('|')
  return t.split(new RegExp('('+pattern+')','g')).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('')
 }
 function bookPage(a){
  const note=cross.get(a.idx)?.v.quote.replace(/[。！？]$/,'')||''
  const detail=a.g?`<span class="ordinal">第${cn[a.g]}单</span> ${a.section}`:'清　袁枚'
  const ink=({'鲥鱼':'shad','四川郫筒酒':'wine','酒':'wine','茶':'cup','蟹':'crab','常州阳羡茶':'tea','银鱼':'junk'})[a.title]
  const flag=a.k?`<span class="counter">${pad(a.k)} / ${parts[a.g].items.length-1}</span>`:''
  return `<article class="entry ${a.k?'':'sectionStart'}" data-n="${a.idx}">
   ${ink?`<img class="woodcut" src="${pictures[ink]}" alt="${artNames[ink]}">`:''}<div class="entryMeta">${detail} ${flag}</div>
   <h2>${a.idx===0?journey.print(a,0).slice(0,-1)+'<span>序</span>':journey.print(a,0)}</h2>
   ${a.paras.map((t,i)=>`<p>${journey.print(a,i+1,[note])}</p>`).join('')}
   ${journey.forEntry(a)}
   ${collection.recipeLinks(a)}
   ${(a.parallel||[]).map(id=>`<button class="inMap" data-point="${id}">${icon('recenter')}图中对读　${labelOf(id)}${icon('next')}</button>`).join('')}
   ${a.point?`<button class="inMap" data-point="${a.point}">${icon('recenter')}图中对读　${labelOf(a.point)}${icon('next')}</button>`:''}
  </article>`
 }


 function opening(a){
  const {v,d,work:t,guide:g}=a
  const flag=t?.poem?'诗词原文':t?'原文选篇':'编者导读'
  const meta=`<div class="entryMeta">${t?t.era+' · '+t.who:'食游记'}　${flag}</div>`
  const body=t?`<div class="${t.poem?'verse':'prose'}">${t.lines.map(x=>`<p>${highlight(x,[v.quote.replace(/[。！]$/,'').replaceAll('「','“').replaceAll('」','”')])}</p>`).join('')}</div>`:''
  const more=g?`<div class="guide">${t?`<div class="entryMeta">编者导读</div><h3>${g.title}</h3>`:''}${g.paras.map(p=>`<p>${p}</p>`).join('')}</div>`:''
  const cite=t?citation(t.source,t.url,[t.note,t.url.startsWith('https://zh.wikisource.org/')?'公版作品，电子录文据维基文库及其贡献者，依 CC BY-SA 4.0 共享。简体分行，标点随读本。':''].filter(Boolean).join(' ')):citation(g.source,v.url,'此处为图册编者撰写的读书札记。')
  const match=parallels[d.id]?.[0]||({'crab':'蟹','lakeCrab':'蟹','yinyu':'银鱼','yangxian':'常州阳羡茶','ling':'煨鲜菱','xun':'松蕈'})[d.id]
  const next=g?.related||themes[d.id][0]
  const back=match?`<button class="toPoint" data-open="${findTitle(match).key}"><span>${icon('pair')}随园食单 · ${match}</span>${icon('arrow')}</button>`:''
  return `<article class="entry solo">${meta}<h2>${esc(caption(a))}</h2>${body}${more}${cite}
   <div class="further"><h3>循文读图</h3>${back}${returnTo(d.id,'',a.i)}${returnTo(next,g?.reason)}</div></article>`
 }
 function programmes(a){
  const items=[
    {key:records.get('crab-1').key,num:'512',sec:'02:54',name:'苏州蟹宴与待客的分寸',body:crab.voices[1].body,url:podcast},
    {key:records.get('lakeCrab-1').key,num:'512',sec:'08:13',name:'阳澄湖的蟹，论多还是论大',body:lakeCrab.voices[1].body,url:podcast},
    {key:'pod1',num:'512',sec:'18:21',name:crab.extras[1][0],body:'循十二花神碟与堂会昆曲的线索，找一九六八年的苏州年景。这里谈的是另一场家宴，与前面那席蟹宴分开看。',url:podcast},
    {key:'pod0',num:'458',sec:'04:35',name:crab.extras[0][0],body:'一边是旧菜谱，一边是今天听来颇有古意的菜名。循着陆文夫这条线索，可以再翻袁枚笔下的〈炒蟹粉〉。',url:crab.extras[0][2]}
  ]
  const c=items.find(item=>item.key===a.key)
  return `<article class="entry solo"><div class="entryMeta">忽左忽右　${c.num} 期　·　${c.sec}</div><h2>${c.name}</h2>
   <h4>编者札记</h4><p>${c.body}</p>
   ${citation('JustPod ·《忽左忽右》第 '+c.num+' 期，嘉宾王恺。',c.url,'时间据节目目录，供在原节目中定位。本站仅收索引与编者札记。')}
   ${a.key==='pod0'?'<button class="toPoint" data-open="filmCrabRice"><span>《风味人间》 · 秃黄油拌饭</span><small>书与影</small>'+icon('arrow')+'</button>':''}
   <div class="further"><h3>节目索引</h3>${items.map(o=>`<button data-open="${o.key}" class="toPoint ${o===c?'on':''}"><span>${o.name}</span><small>${o.num} 期 · ${o.sec}</small></button>`).join('')}
   <button class="toPoint" data-open="${findTitle('炒蟹粉').key}"><span>${icon('pair')}随园食单 · 炒蟹粉</span>${icon('arrow')}</button></div></article>`
 }
 function version(){
   return `<div class="edition"><h3>随园食单</h3>
    <p>清 · 袁枚撰。按中文维基文库简体录文五节合编，依书中次序收序、十四单与 361 个小目。每单开头的题解也一并保留。</p>
    <p>「蘑菇煨鸡」和「虾饼」各有两个同名条目。保留底本文字，整理了分行、括号与数字编号。图中引句以朱线标出。小目上方的序数与地名点线为本版所加。「图中对读」是编者联想，并非作者足迹。</p>
    <p>古籍原著属公有领域。电子录文据中文维基文库及其贡献者，依 ${credit('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')} 共享。可点下列版本复制网址。</p>
    ${editions.map(({rev},i)=>`<button class="toPoint" data-copy="https://zh.wikisource.org/w/index.php?oldid=${rev}"><span>第${cn[i+1]}节　修订 ${rev}</span><small>复制网址</small></button>`).join('')}</div>`
 }
 function contents(){
  return parts.map((p,g)=>{
   const selected=page.g===g
   if(!g)return `<button class="preface" data-open="sy0">序　随园食单序</button>`
   return `<details ${selected?'open':''}><summary><em>${pad(g)}</em>${p.title}<small>${p.items.length-1} 目</small></summary><div class="tocItems">
    ${p.items.map((item,k)=>`<button data-open="sy${starts[g]+k}" ${page.idx===starts[g]+k?'class="on"':''}><i>${k?pad(k):'引'}</i>${k?esc(item.title):'单前小引'}</button>`).join('')}</div></details>`
  }).join('')
 }
 function results(q){
  if(!q.trim())return '<div class="tryWords">试读'+['蟹','银鱼','火候','苏州','茶'].map(w=>`<button data-word="${w}">${w}</button>`).join('')+'</div>'
  const hits=search(q),keys=terms(q)
  return `<p class="hitCount">${hits.length?'全书共 '+hits.length+' 处':'未找到，试试更短的字词。'}</p>`+hits.map(a=>{
    const t=a.paras.join(' '),idx=Math.max(0,...keys.map(k=>t.indexOf(k))),from=Math.max(0,idx-16)
    return `<button data-open="${a.key}" data-query="${esc(q)}" class="hit"><span>${highlight(a.title,keys)}<small>${a.section} · ${a.k?'第 '+a.k+' 目':'篇首'}</small></span>
    <span>${from?'…':''}${highlight(t.slice(from,from+58),keys)}${t.length>from+58?'…':''}</span></button>`
  }).join('')
 }
 function hidePanel(){
  panel.hidden=true;panel.innerHTML='';panel.dataset.mode=''
  $('[data-r=contents]').setAttribute('aria-expanded','false')
  $('.rbar [data-r=find]').setAttribute('aria-expanded','false')
  $('.rbar [data-r=places]').setAttribute('aria-expanded','false')
 }
 function showPanel(mode){
  if(panel.dataset.mode===mode&&mode!=='local'){hidePanel();return}
  hidePanel()
  panel.hidden=false;panel.dataset.mode=mode
  const lookup=mode==='find',toc=mode==='contents'
  const names=mode==='places',local=mode==='local'
  const title=names?'书中地名':local?'循地读书':lookup?'书内检索':toc?'全书目录':'底本说明'
  const control=$('.rbar [data-r='+mode+']')
  if(control)control.setAttribute('aria-expanded','true')
  const count=toc?'　序 · 十四单':names?'　'+journey.places.filter(p=>p.entries.length).length+' 处':''
  panel.innerHTML=`<div class="panelTitle"><strong>${title}</strong><span>${count}</span><button data-r="hide" aria-label="返回原文">${icon('exit')}</button></div>
   ${names?'<input type="search" aria-label="检索地名" placeholder="今名、旧称或菜名">':lookup?'<input type="search"  aria-label="检索随园食单" placeholder="搜篇名、菜名或原文中的一句话">':''}
   <div class="panelBody">${names?journey.placeIndex():local?journey.detail():lookup?results(lastQuery):toc?contents():version()}</div>`
  if(names){
   const input=panel.querySelector('input'),body=panel.querySelector('.panelBody')
   input.oninput=()=>{body.innerHTML=journey.placeIndex(input.value);body.scrollTop=0}
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)body.querySelector('button')?.click()}
   if(!mobile())input.focus()
  }else if(lookup){
   const input=panel.querySelector('input')
   input.value=lastQuery;input.focus();input.select()
   input.oninput=()=>{
    lastQuery=input.value
    const body=panel.querySelector('.panelBody')
    body.innerHTML=results(lastQuery);body.scrollTop=0
   }
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)panel.querySelector('button.hit')?.click()}
  }else{
    const inner=panel.querySelector('.panelBody'),currentItem=inner.querySelector('.on')
    if(currentItem)inner.scrollTop=currentItem.offsetTop-inner.clientHeight*.42
    panel.querySelector('[data-r=hide]').focus({preventScroll:true})
  }
 }


 function refreshFoot(){
  const isMarked=marked.has(page.key)
  const bookmark=`<button data-r="mark" aria-label="${isMarked?'移除书签':'加入书签'}" title="${isMarked?'移除书签':'加入书签'}" aria-pressed="${isMarked}">${icon('saved')}</button>`
  const priorWork=route.length?`<button data-r="prior" title="返回上一篇">${icon('prev')}前文</button>`:''
  if(page.supplement){
    foot.style.setProperty('--progress','0%')
    foot.innerHTML=collection.footer(page,priorWork,bookmark)
  }else if(page.kind){
    const stop=page.kind==='stop'
    const wish=journey.records.filter(v=>marked.has(v.key))
    foot.style.setProperty('--progress','0%')
    foot.innerHTML=(priorWork||'<button data-r="close">'+icon('prev')+'回图</button>')+(stop?
     `<button data-r="mark" aria-pressed="${isMarked}">${icon('saved')}${isMarked?'已收藏':'想去'}</button><button data-open="today">全部去处 ${icon('next')}</button>`:
     (wish.length?`<button data-copy="${esc(wish.map(v=>v.name+'　'+v.address).join('\n'))}">${icon('saved')}复制想去清单 · ${wish.length}</button>`:`<button data-open="sy3" data-atplace="zhenjiang">读袁枚评醋 ${icon('next')}</button>`))
  }else if(isBook(page)){
    const prev=articles[page.idx-1],next=articles[page.idx+1]
    foot.innerHTML=`<button data-r="prev" ${prev?'':'disabled'} title="上一目">${icon('prev')}${prev?esc(prev.title):'篇首'}</button>
      <div class="footMid">${priorWork}${bookmark}<button data-r="edition">底本</button></div>
      <button data-r="next" ${next?'':'disabled'} title="下一目">${next?esc(next.title):'全书终'}${icon('next')}</button>`
    foot.style.setProperty('--progress',100*(page.idx+1)/articles.length+'%')
  }else{
    foot.innerHTML=`${priorWork||'<button data-r="shelf">'+icon('grid')+'文献</button>'}${bookmark}<button data-point="${page.point}" data-index="${page.i||0}">${dict[page.point].place} · 看风物笺 ${icon('next')}</button>`
    foot.style.setProperty('--progress','0%')
  }
 }
 // While a text is open only its own anchor is marked. No text invents a location.
 function locateText(a,focus,mode){
  if(a.supplement){collection.show(a);return}
  if(a.kind){journey.showStops(a,mode);return}
  const id=a.point
  if(!id)return
  current=dict[id];voice=a.i||0
  fixed=null;filter=null
  if(!book.classList.contains('immersive')&&W&&H){
   if(focus)camera(current.lon,current.lat,current.afar?textScale(current):Math.max(1.92,Math.min(3,prior.z)))
   mark()
  }
 }
 function activate(a){
  page=a
  document.title=a.supplement?a.title+' · 食游记':atlasTitle
  $('#shelfLink').setAttribute('aria-pressed',String(!!a.supplement))
  $('#todayLink').setAttribute('aria-pressed',String(!!a.kind))
  $('#rTitle').textContent=headline(a)
  pane.classList.toggle('readingBook',isBook(a))
  pages.setAttribute('aria-label',headline(a)+' · '+caption(a))
  refreshFoot()
 }
 function measurePage(){
   boundaries=list.map(el=>el.offsetTop)
 }
 function position(){
  if(!isBook(page))return {key:page.key,top:pages.scrollTop,...journey.getState()}
  const from=boundaries[page.idx],to=boundaries[page.idx+1]||from+list[page.idx].offsetHeight
  return {key:page.key,...journey.getState(),portion:clamp((pages.scrollTop-from)/Math.max(1,to-from),0,.99)}
 }
 function remember(){
  if(!isBook(page))return
  resume=position();store('resume',resume)
 }
 function scan(){
  scrollPending=0
  if(!isBook(page))return
  const y=pages.scrollTop+Math.min(22,pages.clientHeight*.06)
  let n=boundaries.findLastIndex(x=>x<=y)
  n=Math.max(0,n)
  if(n!==page.idx){activate(articles[n]);locateText(page,false)}
  remember()
 }
 pages.onscroll=()=>{if(!scrollPending&&isBook(page))scrollPending=requestAnimationFrame(scan)}
 function jump(a,pos){
   cancelAnimationFrame(scrollPending);scrollPending=0
   activate(a)
   if(isBook(a)){
     measurePage()
     const h=(boundaries[a.idx+1]-boundaries[a.idx])||list[a.idx].offsetHeight
     pages.scrollTop=boundaries[a.idx]+(pos?.portion||0)*h
     remember()
   }else pages.scrollTop=pos?.top||0
 }
 function arrange(fn){
  const pos=position()
  fn()
  jump(page,pos)
 }
 const observer=new ResizeObserver(()=>{
  if(!isBook(page)||pages.clientWidth===0)return
  const pos=resume?.key===page.key?resume:null
  jump(page,pos)
 })
 observer.observe(pages)
 let found=null
 function markQuery(a,q){
  const paint=(item,words)=>{
   for(const [i,p] of [...list[item.idx].querySelectorAll('p')].entries())p.innerHTML=journey.print(item,i+1,words)
  }
  if(found!=null&&list[found]){
   const quote=cross.get(found)?.v.quote.replace(/[。！]$/,'')||''
   paint(articles[found],[quote])
  }
  found=null
  if(q&&isBook(a)){
   found=a.idx
   paint(a,terms(q))
  }
 }
 // Each work gets one browser history entry. Scrolling or paging through
 // the book stays in that entry. Embedded copies leave the parent history alone.
 const session='reader.'+Math.random().toString(36).slice(2),atlasTitle=document.title
 const visits=[]
 let depth=0
 function saveVisit(){
  if(depth&&page)visits[depth]={...position(),route:route.slice()}
 }
 function openHash(){
  const a=byKey.get(location.hash.slice(1))
  if(!a?.supplement)return
  if(window.top===window){
   try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  }
  open(a.key)
 }
 function enterWork(a){
  if(window.top!==window)return
  try{
   const hash=a.supplement?'#'+a.key:''
   // A pasted fragment already has a navigation entry of its own.
   const method=hash&&location.hash===hash?'replaceState':'pushState'
   history[method]({[session]:depth+1},'',location.pathname+location.search+hash)
   depth++
   visits.length=depth
  }catch{} // file readers may restrict the History API
 }
 window.addEventListener('popstate',e=>{
  const to=e.state?.[session]||0
  if(!to&&e.state==null){
   const link=byKey.get(location.hash.slice(1))
   if(link?.supplement){open(link.key);return}
  }
  if(!to&&!depth)return
  saveVisit()
  depth=to
  const previous=visits[to]
  if(!previous){closeMenu();close();return}
  route=previous.route.slice()
  open(previous.key,previous,true)
 })
 function revealPassage(a){
  const mark=(isBook(a)?list[a.idx]:pages).querySelector('mark')
  if(!mark)return
  const rect=mark.getBoundingClientRect(),box=pages.getBoundingClientRect()
  if(rect.bottom>box.bottom-8||rect.top<box.top){
   pages.scrollTop+=rect.top-box.top-.26*box.height
   remember()
  }
 }
 function open(key,pos=null,reverse=false,q='',passage=false){
  const a=byKey.get(key)
  if(!a)return
  clearTip();closeMenu();hidePanel()
  cancelAnimationFrame(travel)
  const another=page&&a!==page&&!(isBook(a)&&isBook(page))
  if(!reverse&&(!page||another)){
   saveVisit()
   enterWork(a)
  }
  if(!page){
   prior={...state,overview:atNation(),scroll:read.scrollTop,wide:isWide(),current,voice,fixed,filter}
   openedBy=document.activeElement
   book.classList.remove('wide')
   book.classList.add('reading')
   pane.hidden=false
   size()
  }else{
   remember()
   if(!reverse&&another)route.push(position())
  }
  if(!a.kind||isBook(page))journey.hide()
  if(isBook(a)){
   if(!isBook(page)){
    pages.innerHTML=articles.map(bookPage).join('')+'<div class="endMark">随园食单　终</div>'
    list=[...pages.querySelectorAll('.entry')]
   }
  }else{
   list=[]
   if(a.kind==='directory'&&!pos?.category)journey.clearCategory()
   pages.innerHTML=a.supplement?collection.html(a,q):a.kind==='directory'?journey.directory(pos?.category,pos):a.kind==='stop'?journey.address(a,pos?.tab):a.podcast?programmes(a):opening(a)
  }
  markQuery(a,q)
  jump(a,pos)
  if(passage||q&&!terms(q).some(t=>a.title?.includes(t)))revealPassage(a)
  pages.focus({preventScroll:true})
  locateText(a,true,pos?.mapMode)
  if(pos?.loc&&isBook(a))journey.showPlace(pos.loc,pos.from??a.idx,null,pos.grouped)
 }
 function close(){
  if(!page)return
  cancelAnimationFrame(travel)
  if(depth){
   saveVisit()
   const count=depth
   depth=0
   history.go(-count)
  }
  remember();hidePanel();journey.hide()
  $('#shelfLink').setAttribute('aria-pressed','false')
  $('#todayLink').setAttribute('aria-pressed','false')
  page=null;route=[];list=[];boundaries=[];found=null
  document.title=atlasTitle
  pages.innerHTML='';pane.hidden=true
  book.classList.remove('reading','immersive')
  const expandButton=$('[data-r=expand]')
  expandButton.title='展开阅读';expandButton.setAttribute('aria-label','展开阅读');expandButton.setAttribute('aria-pressed','false')
  current=prior.current;voice=prior.voice;filter=prior.filter;fixed=prior.fixed
  book.classList.toggle('wide',prior.wide)
  Object.assign(state,{x:prior.x,y:prior.y,z:prior.z})
  size();if(prior.overview)camera(prior.x,prior.y,nationZoom());mark();read.scrollTop=prior.scroll
  if(openedBy?.isConnected)openedBy.focus({preventScroll:true})
  else map.focus({preventScroll:true})
 }
 function stepEntry(d){
  const dest=articles[page.idx+d]
  if(dest){journey.hide();jump(dest);locateText(dest,true)}
 }
 function expand(){
  arrange(()=>{
   const expand=book.classList.toggle('immersive')
   const b=$('[data-r=expand]')
   b.setAttribute('aria-pressed',String(expand))
   b.title=expand?'图文并读':'展开阅读'
   b.setAttribute('aria-label',b.title)
   if(!expand){size();if(!journey.getState().loc)locateText(page,true)}
  })
 }
 async function copy(b){
  const text=b.dataset.copy
  try{
   await navigator.clipboard.writeText(text)
   if(dialog.open){
    const orig=b.textContent;b.textContent='已复制';setTimeout(()=>b.textContent=orig,1300)
   }else toast(text.startsWith('https:')?'已复制来源网址':b.textContent.includes('清单')?'已复制想去清单':'已复制地址')
  }catch{
   const parent=b.parentElement
   if(b.closest('#rFoot')){
    info('<p>想去 · 地址清单</p><textarea class="copyFallback" readonly rows="8" aria-label="地址清单"></textarea>')
    const field=dialog.querySelector('textarea')
    field.value=text;field.focus();field.select();return
   }
   let input=parent.querySelector('input[readonly]')
   if(!input){input=document.createElement('input');input.className='copyFallback';input.readOnly=true;b.after(input)}
   input.value=text;input.focus();input.select()
   if(!dialog.open)toast('已选中，可直接复制')
  }
 }
 function act(name){
  if(name==='close')close()
  else if(name==='shelf')showMenu($('[data-menu=source]'))
  else if(name==='hide'){hidePanel();pages.focus({preventScroll:true})}
  else if(name==='resume')open(resume.key,resume)
  else if(name==='expand')expand()
  else if(name==='prior'){
   if(depth>1)history.back()
   else{const p=route.pop();if(p)open(p.key,p,true)}
  }
  else if(name==='mark'){
   if(marked.has(page.key))marked.delete(page.key)
   else marked.add(page.key)
   const saved=store('marks',[...marked])
   refreshFoot()
   toast((page.kind==='stop'?(marked.has(page.key)?'已加入想去':'已移出想去'):marked.has(page.key)?'已加入藏签':'已移除书签')+(saved?'':' · 仅本次浏览'))
  }
  else if(name==='font'){
   arrange(()=>{
    font=font>=2?-1:font+1
    store('font',font)
    pane.style.setProperty('--delta',font*2+'px')
   })
   toast(['小字','标准字号','大字','特大字'][font+1])
  }
  else if(name==='prev'||name==='next'){hidePanel();stepEntry(name==='prev'?-1:1)}
  else showPanel(name)
 }
 function showName(id,idx,word,seek=false){
  const p=journey.places.find(p=>p.id===id)
  if(!p)return
  hidePanel()
  if(book.classList.contains('immersive'))expand()
  journey.showPlace(id,idx,word)
  if(seek){
   const b=list[idx]?.querySelector('.placeWord.isHere')
   if(b){
    const r=b.getBoundingClientRect(),clip=pages.getBoundingClientRect()
    if(r.top<clip.top||r.bottom>clip.bottom-12)pages.scrollTop+=r.top-clip.top-clip.height*.29
   }
  }
  remember()
 }
 function handle(b){
  const data=b.dataset
  if(data.copy){copy(b);return true}
  if(data.chrFilter||data.chrBrand||data.chrDot!=null||data.chrStep){journey.handleChronicle(b);return true}
  if(data.tab){journey.chooseTab(data.tab);pages.scrollTop=0;return true}
  if(data.qr){journey.scanCode(byKey.get(data.qr));return true}
  if(data.zoomstore!=null||data.across!=null){
   journey.showStops(page,b.getAttribute('aria-pressed')==='true'?'town':data.across!=null?'all':'close')
   return true
  }
  if(data.cityjump){
   const row=$$('.sibling').find(r=>r.dataset.city===data.cityjump)
   if(row){row.focus({preventScroll:true});pages.scrollTop+=row.getBoundingClientRect().top-pages.getBoundingClientRect().top-12}
   return true
  }
  if(data.open){
   if(page?.kind==='stop'&&page.key===data.open&&b.closest('.sibling')){
     pages.scrollTop=0
     $('#gazHead [data-zoomstore]')?.click()
     return true
   }
   if(page?.kind==='stop'&&page.key===data.open&&b.closest('#gazPins')){
    $('.street>button')?.click();return true
   }
   open(data.open,null,false,data.query,data.passage!=null)
   if(data.atplace)showName(data.atplace,page.idx,null,true)
   return true
  }
  if(data.pick){
   pages.innerHTML=journey.directory(data.pick);pages.scrollTop=0;journey.showStops(page);return true
  }
  if(data.together!=null){journey.toggleGroup();return true}
  if(data.street){
   const stop=byKey.get(data.street)
   info(`<img alt="${stop.name}街巷图" src="${(b.querySelector('img')||$('.street img')).src}"><small>${stop.name}　${stop.street.note}<br>OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors</small>`,true)
   return true
  }
  if(data.gazclose!=null){journey.hide();hidePanel();remember();return true}
  if(data.loc){
   const fromPanel=panel.contains(b),inMap=$('#gazPins').contains(b)
   const p=journey.places.find(p=>p.id===data.loc)
   if(inMap&&journey.getState().loc===p.id){showPanel('local');return true}
   if(fromPanel&&!page.places.includes(p))open(p.entries[0].key)
   const idx=b.closest('[data-n]')?.dataset.n
   showName(p.id,idx==null?page.idx:Number(idx),idx!=null?b.textContent:null,fromPanel||idx!=null)
   return true
  }
  if(data.word){
   const input=panel.querySelector('input')
   input.value=data.word;input.oninput();input.focus();return true
  }
  if(data.search){
   lastQuery=data.search
   open(search(lastQuery)[0].key);showPanel('find');return true
  }
  if(data.r){if(menu)closeMenu();act(data.r);return true}
  if(!page)return false
  if(data.point||data.id){
    if(block&&map.contains(b))return true
    closeMenu();close()
    const d=dict[data.point||data.id]
    if(data.point)fixed=null
    select(d,data.index==null?undefined:Number(data.index))
    return true
  }
  if(data.act==='wide'){close();wide(true);return true}
  if(data.by||['clear','home','nation','jiangnan',...Object.keys(chapters)].includes(data.act))close()
  return false
 }
 function key(e){
  if(!page)return false
  if(e.key==='Escape'){
    e.preventDefault()
    if(!panel.hidden)act('hide')
    else if(book.classList.contains('immersive'))expand()
    else if(journey.getState().loc){journey.hide();remember()}
    else close()
  }else if(e.target.tagName!=='INPUT'&&isBook(page)){
    if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='f')){
     e.preventDefault()
     if(panel.dataset.mode!=='find')showPanel('find')
     else panel.querySelector('input').focus()
    }else if(panel.hidden&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
     e.preventDefault();stepEntry(e.key==='ArrowLeft'?-1:1)
    }
  }
  return true
 }
 function extraSearch(q){
  const keys=q.trim().split(/\s+/)
  if(!q.trim())return ''
  const hits=[...records.values()].filter(({work:w,guide:g,d,v})=>{
   if(!w&&!g)return false
   const extra=[w?.title,w?.lines.join(''),g?.title,g?.paras.join('')].join(' ')
   const main=[d.title,d.place,d.kind,d.season,v.who,v.era,v.source,v.quote,v.body].join(' ')
   return !keys.every(k=>main.includes(k))&&keys.every(k=>main.includes(k)||extra.includes(k))
  })
  return hits.length?'<h4>原文与导读</h4>'+hits.map(r=>markRow(r)).join(''):''
 }
 return {collection,openHash,close,reference,alongside,places:journey.places,stops:journey.records,forMap:journey.forMap,locateButton:journey.locateButton,todaySearch:journey.todaySearch,credit,marks,bookMatch,shelf,open,handle,key,extraSearch}
}
