// Run in a clean copy. The target must be empty and is suitable for Pages /docs.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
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
 const save=(id,data)=>asset('regions/'+id+'.json',JSON.stringify(data))
 const {delta,relief}=parse('book-map','BOOK_MAP')
 const levels=relief.map((d,i)=>({src:asset('terrain/level-'+i+'.json',JSON.stringify(d))}))
 const book={relief:levels,delta:{bounds:delta.bounds,src:save('delta',delta)}}
 const basins=parse('basin-data','BASIN_DATA').map(({id,bounds,z,names,water,dem})=>({
  id,bounds,z,names,src:save(id,{water,dem})
 }))
 const lake={src:save('taihu',parse('water','JIANGNAN'))}
 const data={BOOK_MAP:book,BASIN_DATA:basins,JIANGNAN:lake}
 return asset('assets/regions.js',Object.entries(data).map(([name,value])=>
  'window.'+name+'='+JSON.stringify(value)+';\n').join(''))
}
function lakeRelief(){
 const data=parse('relief','HEIGHTS')
 const src=asset('terrain/taihu.json',JSON.stringify(data))
 return asset('assets/relief.js','window.HEIGHTS='+JSON.stringify({bounds:data.bounds,src})+';\n')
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
function byScale(file,script){
 // Keep the paper edition intact. Each substitution must match exactly once.
 const edit=(from,to)=>{script=replaceOnce(script,from,to)}
 if(file==='assets/streets.js'||file==='assets/vendor-streets.js')return smallMaps(file,script)
 if(file==='main.js'){
  edit('paper();rose();hachures();install()','paper();rose();install()')
  edit('<img draggable="false" src=', '<img loading="lazy" draggable="false" src=')
 }
 if(file==='atlas.js')edit('<img draggable="false" alt=', '<img loading="lazy" draggable="false" alt=')
 if(file==='art.js'){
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
  edit('for(const d of relief)d.heights=', 'for(const d of relief)if(d.data)d.heights=')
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
  const src=asset('streets/'+key+'.json',JSON.stringify(group))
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
style.push(read('tools/web/loading.css'))
html=html.replace(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>\s*/g,(_,file,text)=>{
 scripts.push({file,text});return ''
})
const geo=['assets/water.js','assets/relief.js','assets/book-map.js','assets/nation-data.js','assets/basin-data.js']
// These files are pure data. Deferred script tags download concurrently and
// execute in order, with the atlas controls initialized after their inputs.
assert(geo.every(file=>scripts.some(s=>s.file===file)))
const app=parts=>parts.join('\n;\n')
const parts=[read('tools/web/surveys.js'),`if(![window.HEIGHTS,window.JIANGNAN,window.BOOK_MAP,window.NATION_DATA,window.BASIN_DATA].every(Boolean)){
 throw new Error('Missing atlas data')
}`]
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
  const hook='new ResizeObserver(resize).observe(area)'
  script=replaceOnce(script,hook,hook+"\n window.addEventListener('atlas:surveys',draw)")
 }
 parts.push(publicAssetPaths(script))
}
parts.push("document.getElementById('atlasOpening').dataset.ready='yes'")
const files=[copy('assets/nation-data.js'),lakeRelief(),regions(),asset('atlas.js',app(parts))]
const mark=html.match(/<symbol id="logo"[^>]*>(.*?)<\/symbol>/)?.[1]
assert(mark)
const favicon=asset('seal.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 44 44" color="#a13b29" fill="none" stroke="currentColor">'+mark+'</svg>')
const desc='循着诗文与纪录片，在地图上读苏州蟹宴、郓城西瓜酱和高邮咸鸭蛋。翻《随园食单》，也看今日街巷。'
const meta=[
 '<meta name="description" content="'+desc+'">',
 '<meta name="theme-color" content="#faf8f1">',
 '<meta property="og:title" content="食游记 · 山河卷">',
 '<meta property="og:description" content="'+desc+'">',
 '<meta property="og:type" content="website">',
 '<meta name="referrer" content="no-referrer">',
 '<link rel="icon" type="image/svg+xml" href="'+favicon+'">',
 '<link rel="preload" as="font" type="font/woff2" crossorigin href="'+copy('assets/opening-song.woff2')+'">',
 '<link rel="preload" as="image" href="'+copy('assets/crab-line.svg')+'">',
 '<style>'+publicAssetPaths(style.join('\n'))+'</style>',
 ...files.map(file=>'<script data-sheet defer src="'+file+'"></script>')
]
html=replaceOnce(html,'</head>',meta.join('\n')+'\n</head>')
const intro=`<div id="atlasOpening" role="status">
 <div><img src="${favicon}" alt=""><h1>食游记</h1><em>山河卷</em></div>
 <progress max="${files.length}" value="0" aria-label="正在载入地图"></progress>
 <p>正在载入山川与篇章</p><button type="button" hidden>重新载入</button>
 <noscript>请打开浏览器的 JavaScript 功能以阅读图册。</noscript>
</div>
<div id="atlasNetwork" role="status" hidden><span></span><button type="button" hidden>重试</button></div>
<script>${read('tools/web/loading.js')}</script>`
html=replaceOnce(html,'<body>','<body>\n'+intro)
html=replaceOnce(html,'<main id="folio"','<main inert id="folio"')

// Ship the original map data credits, editorial sources and font licenses
// with the website as well as with the offline edition.
const credits=fs.readdirSync(path.join(root,'assets')).sort()
 .filter(f=>f.endsWith('.md')||/^(song|brush)-license\.txt$/.test(f))
 .map(f=>'\n'+f+'\n\n'+read('assets/'+f).trimEnd()).join('\n')
write('sources.txt',(read('sources.md')+'\n'+credits).replace(/[ \t]+$/gm,'')+'\n')
html=replaceOnce(html,'</head>','<link rel="license" type="text/plain" href="sources.txt">\n</head>')
write('index.html',html)
write('.nojekyll','')
// Keep the custom domain when replacing the whole Pages publication directory.
write('CNAME','shiyouji.lindseyhe.top\n')
console.log('Bootstrap bytes',Buffer.byteLength(html)+files.reduce((s,file)=>s+fs.statSync(path.join(target,file)).size,0))
