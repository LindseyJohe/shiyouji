// Run in a clean copy. The target must be empty and is suitable for Pages /docs.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const worker=require('./web/cache.cjs')
const {encodeSurvey,restoreSurvey}=require('./web/survey-format.cjs')
const {opening,full,decodeNation,unpackLines}=require('./web/overview.cjs')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const bytes=file=>fs.readFileSync(path.join(root,file))
const target=path.resolve(process.argv[2]||'docs')
fs.mkdirSync(target,{recursive:true})
assert.equal(fs.readdirSync(target).length,0,'Use a new, empty output directory.')
function write(file,data){
 const dest=path.join(target,file)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,data)
 return file
}
function asset(file,data){
 const {dir,name,ext}=path.parse(file)
 const hash=createHash('sha256').update(data).digest('hex').slice(0,12)
 return write(path.posix.join(dir,name+'.'+hash+ext),data)
}
function replaceOnce(input,match,sub){
 assert.equal(input.split(match).length,2,'Expected one location for '+match.slice(0,65))
 return input.replace(match,()=>sub)
}
const paths=new Map()
function copy(file){
 if(!paths.has(file))paths.set(file,asset(file,bytes(file)))
 return paths.get(file)
}
function publicAssetPaths(text){
 return text.replace(/assets\/(?:[\w-]+-line\.svg|xibei\.svg|[\w-]+\.woff2)/g,copy)
}

// The national view needs elevations and the position of the smaller sheets.
// Leave out the old coastlines superseded by the national data. Regional
// hydrography is delivered only when the projected view overlaps each sheet.
function parse(file,key){
 const input=read('assets/'+file+'.js').split('window.'+key+'=')
 assert.equal(input.length,2)
 return JSON.parse(input[1].trim().replace(/;$/,''))
}
function regions(){
 const save=(id,data)=>asset('regions/'+id+'.json',encodeSurvey(data))
 const {delta,relief}=parse('book-map','BOOK_MAP')
 const levels=relief.map((d,i)=>({src:asset('terrain/level-'+i+'.json',encodeSurvey(d))}))
 const book={relief:levels,delta:{bounds:delta.bounds,src:save('delta',delta)}}
 const basins=parse('basin-data','BASIN_DATA').map(({id,bounds,z,names,water,dem})=>({
  id,bounds,z,names,src:save(id,{water,dem})
 }))
 const lake={src:save('taihu',parse('water','JIANGNAN'))}
 const data={BOOK_MAP:book,BASIN_DATA:basins,JIANGNAN:lake}
 return Object.entries(data).map(([name,value])=>
  'window.'+name+'='+JSON.stringify(value)+';\n').join('')
}
function lakeRelief(){
 const data=parse('relief','HEIGHTS')
 const src=asset('terrain/taihu.json',JSON.stringify(data))
 return 'window.HEIGHTS='+JSON.stringify({bounds:data.bounds,src})+';\n'
}
function smallMaps(file,script){
 // The offline text includes all the SVG paths. A web reader only needs
 // the coordinates and caption until opening that particular address.
 const objects=file==='assets/streets.js'?parse('streets','STREETS'):
  JSON.parse(script.trim().slice('Object.assign(window.STREETS,'.length,-1))
 for(const [id,point] of Object.entries(objects)){
  assert(/^[a-zA-Z0-9_-]+$/.test(id)&&point.svg.startsWith('<svg '))
  point.src=asset('addresses/'+id+'.svg',point.svg)
  delete point.svg
 }
 return file==='assets/streets.js'?'window.STREETS='+JSON.stringify(objects):
  'Object.assign(window.STREETS,'+JSON.stringify(objects)+')'
}
// Navigation addresses stay readable without downloading the QR bitmaps.
function codes(){
 const codes=parse('route-qr','ROUTE_QR')
 for(const [id,item] of Object.entries(codes)){
  assert(/^[a-zA-Z0-9_-]+$/.test(id))
  item[1]=asset('codes/'+id+'.png',Buffer.from(item[1],'base64'))
 }
 return 'window.ROUTE_QR='+JSON.stringify(codes)
}
// Keep one application, one set of controls and one layout from the first paint.
// Decode the small local drawings while the browser receives the rest of the book.
const prints=JSON.parse(read('assets/opening-plates.json'))
assert.equal(Object.keys(prints).length,13)
assert(Object.values(prints).every(d=>d.url.startsWith('data:image/webp;base64,')))
const parts=[]
function byScale(file,script){
 // Keep the paper edition intact. Each substitution must match exactly once.
 const edit=(from,to)=>{script=replaceOnce(script,from,to)}
 if(file==='assets/streets.js'||file==='assets/vendor-streets.js')return smallMaps(file,script)
 if(file==='assets/route-qr.js')return codes()
 if(file==='journey.js')edit("'data:image/png;base64,'+item[1]",'item[1]')
 if(file==='reader.js')edit('src="${pictures[ink]}"','${printQuality.image(ink)}')
 if(file==='main.js'){
  edit('paper();rose();hachures();install()','paper();rose();install()')
  // Size the assembled spread only after it reaches the live document.
  edit('folio();size();mark()\ndesk.openHash()','folio();mark()')
  edit("if(key==='layers')return Object.entries(layerMap)", "if(key==='layers')return printQuality.option()+Object.entries(layerMap)")
  edit('${current.title}</small>`,true)','${current.title}</small>`,true)\n   printQuality.inspect()')
  edit('if(act)return actions[act](b)',"if(act==='quality')return printQuality.enhance()\n if(act)return actions[act](b)")
  // The first ResizeObserver callback repeats the synchronous layout.
  edit('new ResizeObserver(size).observe(map)',`new ResizeObserver(()=>{
   if(W!==map.clientWidth||H!==map.clientHeight)size()
  }).observe(map)`)
  edit('document.fonts.ready.then(size)',"document.fonts.addEventListener('loadingdone',size)")
  edit('<img src="${pictures[art]}" alt="${artNames[art]}线描"', '<img ${printQuality.image(art)} alt="${artNames[art]}线描"')
  edit('<img draggable="false" src="${pictures[a]}"', '<img draggable="false" ${printQuality.image(a)}')
  edit('src="${pictures[art]}"><small>','${printQuality.image(art)}><small>')
 }
 if(file==='atlas.js'){
  edit('src="${pictures[a]}"','${printQuality.image(a)}')
 }
 if(file==='art.js'){
  edit('const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]',
   'const $=s=>atlasRoot.querySelector(s),$$=s=>[...atlasRoot.querySelectorAll(s)]')
  // The web plate repeats a smaller patch of the same deterministic grain.
  // The dots and fibres have the same density as in the full paper edition.
  edit('if(atlasBase(ctx,stroke,view,P,w/scale,h/scale)){',
   'if(surveys.locator(atNation(),()=>atlasBase(ctx,stroke,view,P,w/scale,h/scale))){')
  const grain=script.slice(script.indexOf('function paper()'),script.indexOf('function rose()'))
  assert.equal((grain.match(/480/g)||[]).length,5)
  edit(grain,grain.replaceAll('480','160').replace('i<1800','i<200'))
  edit('const net=paths(water.rivers,false),pool=paths([...water.lakes.slice(1),...water.sea]),banks=paths(water.islands),tai=paths([water.lakes[0]])',
   `let net,pool,banks,tai
function prepareTaihu(data){
 net=paths(data.rivers,false)
 pool=paths([...data.lakes.slice(1),...data.sea])
 banks=paths(data.islands)
 tai=paths([data.lakes[0]])
}`)
 }
 if(file==='atlas-base.js'){
  edit('if(layers.water)citySurvey.clipFiner','if(layers.water&&p>=478)citySurvey.clipFiner')
  // Replace all four path sets and the terrain together. The smaller survey
  // stays live through a timeout, failed request, invalid data or retry.
  edit(` const land=paths(nation.land),sea=new Path2D(land)
 sea.rect(-85,-35,133,60)
 const lakes=paths(nation.lakes),arteries=paths(nation.major,false),tributaries=paths(nation.rivers,false)`,
  ` let land,sea,lakes,arteries,tributaries
 function drawNation(data){
  const shore=paths(data.land),ocean=new Path2D(shore)
  ocean.rect(-85,-35,133,60)
  const fresh=[shore,ocean,paths(data.lakes),paths(data.major,false),paths(data.rivers,false)]
  ;[land,sea,lakes,arteries,tributaries]=fresh
 }
 drawNation(nation)`)
  edit('for(const d of relief)d.heights=Uint8Array.from(atob(d.data),x=>x.charCodeAt(0))',`nation.refine=()=>surveys.ensure(nation,data=>{
  const detail=decodeNation(data)
  drawNation(detail)
  relief[0]=detail.relief
  Object.assign(nation,detail)
 })`)
  edit('const [west,north,east,south]=delta.bounds',`const [west,north,east,south]=delta.bounds
  const dx=w/(2*p*factor),dy=h/(2*p)
  const within=(l,n,r,s)=>view.x+dx>l&&view.x-dx<r&&view.y+dy>s&&view.y-dy<n
  const mid=p>27&&within(90,48,139,12)&&surveys.heights(relief[1])?relief[1]:relief[0]
  const high=p>72&&within(...delta.bounds)&&surveys.heights(relief[2])?relief[2]:mid`)
  edit('lat>south?relief[2]:','lat>south?high:')
  edit('lat>12?relief[1]:','lat>12?mid:')
  edit('const delta=bookMap.delta,wetlands=paths(delta.lakes),canals=paths(delta.rivers,false)',
   `const delta=bookMap.delta
 let wetlands,canals
 function prepareDelta(data){
  wetlands=paths(data.lakes)
  canals=paths(data.rivers,false)
 }`)
  // The asynchronous update and the path builder close over the same sheet.
  edit('return {...d,l,n,r,s,trace,min:d.z===12?1080:d.z===10?130:38}',
       'return Object.assign(d,{l,n,r,s,trace,min:d.z===12?1080:d.z===10?130:38})')
  edit('  const fine=!book&&p>236,regional=p>43\n','')
  const bounds='const [l,t,r,b]=window.HEIGHTS.bounds'
  edit(bounds,bounds+`
  const overlaps=([x0,y0,x1,y1])=>view.x+dx>x0&&view.x-dx<x1&&view.y+dy>y1&&view.y-dy<y0
  const regional=p>43&&overlaps(delta.bounds)&&surveys.ensure(delta,prepareDelta)
  const nearLake=!book&&p>236&&overlaps(window.HEIGHTS.bounds)
  const reliefReady=nearLake&&surveys.ensure(window.HEIGHTS,data=>{Object.assign(window.HEIGHTS,data);hachures()})
  const fine=nearLake&&surveys.ensure(water,prepareTaihu)&&reliefReady`)
  edit('view.y-dy<d.n)','view.y-dy<d.n&&surveys.basin(d))')
 }
 return script
}

function streets(){
 const source=read('assets/city-data.js')
 const data=JSON.parse(source.slice(source.indexOf('=')+1).trim().replace(/;$/,''))
 const groups=new Map()
 for(const row of data){
  const [z,x,y]=row
  assert(z===10||z===12)
  const n=2**(z-(z===10?8:9)),key=[z,Math.floor(x/n),Math.floor(y/n)].join('-')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(row)
 }
 // Each file contains a compact cluster of adjacent roads and waterways.
 const pages=[]
 for(const [key,group] of groups){
  const z=group[0][0],n=2**z
  const keys=group.map(t=>t.slice(0,3)),xs=keys.map(t=>t[1]),ys=keys.map(t=>t[2])
  const lon=x=>x*360/n-180,lat=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI
  const bounds=[lon(Math.min(...xs)),lat(Math.min(...ys)),lon(Math.max(...xs)+1),lat(Math.max(...ys)+1)]
  const src=asset('streets/'+key+'.json',encodeSurvey(group))
  pages.push({z,keys,bounds,src})
 }
 console.log(data.length,'city tiles in',pages.length,'on-demand files')
 return pages
}
const pages=streets()
let html=read('index.html')
const scripts=[],style=[]
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{
 const css=read(file)
 style.push(file==='style.css'?replaceOnce(css,'@font-face{font-family:Song;src:url(assets/atlas-song.woff2);font-weight:200 900;font-display:swap}',read('assets/web-fonts.css')):css)
 return ''
})
const notices=read('tools/web/loading.css').split('\n')
const rescue=notices.filter(rule=>rule.startsWith('#atlasResume')).join('\n')
style.push(notices.filter(rule=>!rule.startsWith('#atlasResume')).join('\n'))
html=html.replace(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>\s*/g,(_,file,text)=>{
 scripts.push({file,text});return ''
})
const geo=['assets/water.js','assets/relief.js','assets/book-map.js','assets/nation-data.js','assets/basin-data.js']
// All first-use code, the reader, and the overview arrive with the HTML.
// There are no script dependencies or requests between navigation and use.
assert(geo.every(file=>scripts.some(s=>s.file===file)))
const nation=parse('nation-data','NATION_DATA')
const detail=asset('detail/nation.json',encodeSurvey(full(nation)))
parts.push(read('tools/web/surveys.js'),unpackLines.toString(),restoreSurvey.toString(),decodeNation.toString(),
 'window.NATION_DATA=Object.assign(decodeNation('+JSON.stringify(opening(nation))+'),'+JSON.stringify({src:detail,background:true})+')',
 lakeRelief(),regions())
for(const {file,text} of scripts){
 if(!file){parts.push(text);continue}
 if(geo.includes(file)||file==='assets/city-data.js')continue
 let script=byScale(file,read(file))
 if(file==='city.js'){
  // Reuse exactly the same renderer for all tile bounds and for loaded paths.
  assert.equal(script.match(/window\.CITY_DATA/g)?.length,2)
  const indexed=replaceOnce(script,'new Set(window.CITY_DATA.map','new Set(extent.map')
  const renderer=replaceOnce(indexed,'window.CITY_DATA.map','sheets.map')
  script=read('tools/web/streets.js')+'\nconst citySurvey=onlineStreets('+JSON.stringify(pages)+',(sheets,extent)=>{\n'+renderer+'\nreturn citySurvey\n})'
 }
 if(file==='journey-map.js'){
  // A note's locator uses the same embedded linework as the first map.
  // Take out regional sheets only when the reader zooms or chooses detail.
  const ink='atlasBase(ctx,stroke,view,s,w,h,true)'
  script=replaceOnce(script,ink,"surveys.locator(model.kind==='reading'&&s<=260,()=>"+ink+")")
  const hook='new ResizeObserver(resize).observe(area)'
  script=replaceOnce(script,hook,hook+"\n window.addEventListener('atlas:surveys',draw)")
 }
 parts.push(publicAssetPaths(script))
}
const rules=publicAssetPaths(style.join('\n'))
const faces=rules.match(/@font-face\{[^}]+\}/g).join('\n').replace('font-family:Brush;', 'font-family:Brush;font-display:swap;')
const paper='<style>'+rules.replace(/@font-face\{[^}]+\}/g,'')+'</style>'
const tag=pieces=>'<script>\n'+pieces.join('\n;\n').replace(/<\/script/gi,'<\\/script')+'\n</script>\n'
const plates=tag(['const openingPlates='+JSON.stringify(prints),read('tools/web/first.js')])
parts.unshift("const spread=document.getElementById('atlasSpread')\nlet atlasRoot=document.importNode(spread.content,true)",
 'const fontFaces='+JSON.stringify(faces),read('tools/web/quality.js'))
parts.push(read('tools/web/enhance.js'))
const app=tag(parts)
const mark=html.match(/<symbol id="logo"[^>]*>(.*?)<\/symbol>/)?.[1]
assert(mark)
const favicon='data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 44 44" color="#a13b29" fill="none" stroke="currentColor">'+mark+'</svg>').toString('base64')
const desc='循着诗文与纪录片，在地图上读苏州蟹宴、郓城西瓜酱和高邮咸鸭蛋。翻《随园食单》，也看今日街巷。'
const meta=[
 '<meta name="description" content="'+desc+'">',
 '<meta name="theme-color" content="#faf8f1">',
 '<meta property="og:title" content="食游记 · 山河卷">',
 '<meta property="og:description" content="'+desc+'">',
 '<meta property="og:type" content="website">',
 '<meta name="referrer" content="no-referrer">',
 '<link rel="icon" type="image/svg+xml" href="'+favicon+'">'
]
html=replaceOnce(html,'</head>',meta.join('\n')+'\n</head>')
// Only use this short, non-interactive excerpt if the main response is cut
// short or scripting is off. It must never turn into another loading screen.
const leaf=read('register.js').split('const lakeCrab=')[0]
const crab=require('node:vm').runInNewContext(leaf+'\n;crab')
const first=crab.voices[0]
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const excerpt='<h2>'+escape(crab.title)+'</h2><blockquote>「'+escape(first.quote)+'」</blockquote><p>'+escape(first.who+' · '+first.source)+'</p><p>'+escape(first.body)+'</p>'
const intro='<aside id="atlasResume" hidden><article>'+excerpt+
 '<p role="status">页面接收不完整。<button type="button">重新载入</button></p></article></aside>'+
 '<noscript><article>'+excerpt+'<p>浏览地图请开启 JavaScript。</p></article></noscript>'+
 tag([read('tools/web/loading.js')])
// Even the first small chunk has a usable offline error path. Keep the
// main stylesheet next to its fragment until both can be applied together.
html=replaceOnce(html,'<title>','<style>html{background:#faf8f1}'+rescue+'</style><title>')
html=replaceOnce(html,'<body>','<body>\n'+intro+plates+'<template id="atlasSpread">'+paper)
// Keep retries on the map. A failed survey must never cover the reader's
// bookmark, back button or page controls, especially on a narrow viewport.
html=replaceOnce(html,'<section id="journey"','<div id="atlasNetwork" role="status" hidden><span></span><button type="button" hidden>重试</button></div>\n<section id="journey"')
html=replaceOnce(html,'</body>','</template>\n'+app+'</body>')
// Ship the original map data credits, editorial sources and font licenses
// with the website as well as with the offline edition.
const credits=fs.readdirSync(path.join(root,'assets')).sort()
 .filter(f=>f.endsWith('.md')||/^(song|brush)-license\.txt$/.test(f))
 .map(f=>'\n'+f+'\n\n'+read('assets/'+f).trimEnd()).join('\n')
write('sources.txt',(read('sources.md')+'\n'+credits).replace(/[ \t]+$/gm,'')+'\n')
html=replaceOnce(html,'</head>','<link rel="license" type="text/plain" href="sources.txt">\n</head>')
write('index.html',html)
write('sw.js',worker(target,html))
write('.nojekyll','')
// Keep the custom domain when replacing the whole Pages publication directory.
write('CNAME','shiyouji.lindseyhe.top\n')
console.log('Standalone start',Buffer.byteLength(html),'bytes,',require('node:zlib').gzipSync(html).length,'gzip')
