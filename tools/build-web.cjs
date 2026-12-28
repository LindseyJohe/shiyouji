// Run in a LayerFS export. The target must be empty and is suitable for Pages /docs.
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
 style.push(read(file));return ''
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
const parts=[`if(![window.HEIGHTS,window.JIANGNAN,window.BOOK_MAP,window.NATION_DATA,window.BASIN_DATA].every(Boolean)){
 throw new Error('Missing atlas data')
}`]
for(const {file,text} of scripts){
 if(!file){parts.push(text);continue}
 if(geo.includes(file)||file==='assets/city-data.js')continue
 let script=read(file)
 if(file==='city.js'){
  // Reuse exactly the same renderer for all tile bounds and for loaded paths.
  assert.equal(script.match(/window\.CITY_DATA/g)?.length,2)
  const renderer=script.replaceAll('window.CITY_DATA','sheets')
  script=read('tools/web/streets.js')+'\nconst citySurvey=onlineStreets('+JSON.stringify(pages)+',sheets=>{\n'+renderer+'\nreturn citySurvey\n})'
 }
 if(file==='journey-map.js'){
  const hook='new ResizeObserver(resize).observe(area)'
  script=replaceOnce(script,hook,hook+"\n window.addEventListener('atlas:streets',draw)")
 }
 parts.push(publicAssetPaths(script))
}
parts.push("document.getElementById('atlasOpening').dataset.ready='yes'")
const files=[...geo.map(copy),asset('atlas.js',app(parts))]
const mark=html.match(/<symbol id="logo"[^>]*>(.*?)<\/symbol>/)?.[1]
assert(mark)
const favicon=asset('seal.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 44 44" color="#a13b29" fill="none" stroke="currentColor">'+mark+'</svg>')
const desc='从一席姑苏蟹宴出发，循着诗文，在太湖、巴蜀、岭南与汴梁之间寻味。'
const meta=[
 '<meta name="description" content="'+desc+'">',
 '<meta name="theme-color" content="#faf8f1">',
 '<meta property="og:title" content="食游记 · 山河卷">',
 '<meta property="og:description" content="'+desc+'">',
 '<meta property="og:type" content="website">',
 '<meta name="referrer" content="no-referrer">',
 '<link rel="icon" type="image/svg+xml" href="'+favicon+'">',
 '<link rel="preload" as="font" type="font/woff2" crossorigin href="'+copy('assets/atlas-song.woff2')+'">',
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
console.log('Bootstrap bytes',Buffer.byteLength(html)+files.reduce((s,file)=>s+fs.statSync(path.join(target,file)).size,0))
