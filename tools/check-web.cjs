// Cover the custom domain root, the project subdirectory and on-demand map data.
// Default to local fixtures. An explicit public URL runs against the deployed files.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const launch=require('./atlas-browser.cjs')
const remote=process.argv[2]
const docs=path.resolve('docs')
if(!remote)assert.equal(fs.readFileSync(path.join(docs,'CNAME'),'utf8'),'shiyouji.lindseyhe.top\n')

async function visit(browser,width,height,scenario='normal'){
 const folder=width===728||width===360?'/shiyouji/':'/'
 const address=new URL(remote||'https://atlas.invalid'+folder)
 assert(address.pathname.endsWith('/')&&address.protocol==='https:')
 const touch=width<=690,errors=[],seen=[],survey=[]
 const p=await browser.newPage({serviceWorkers:'block',viewport:{width,height},reducedMotion:'reduce',isMobile:touch,hasTouch:touch})
 const limit=remote?90000:12000
 p.setDefaultTimeout(limit)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400&&scenario==='normal')errors.push(r.status()+' '+r.url())})
 await p.addInitScript(()=>{
  window.drawn=0
  window.addEventListener('atlas:surveys',()=>window.drawn++)
 })
 let drop=scenario!=='normal'
 await p.route('**/*',async route=>{
  const req=route.request(),url=req.url()
  if(!url.startsWith(address.href)){errors.push(url);return route.abort()}
  const file=new URL(url).pathname.slice(address.pathname.length)||'index.html'
  seen.push(file)
  if(file.startsWith('streets/'))survey.push(file)
  if(remote)return route.continue()
  if(drop&&(scenario==='address'&&file.startsWith('addresses/')||scenario==='height'&&file.startsWith('terrain/taihu.')||scenario==='street'&&file.startsWith('streets/')||scenario==='region'&&file.startsWith('regions/')||scenario==='code'&&file.startsWith('codes/')||scenario==='survey'&&file.startsWith('detail/nation.'))){
   drop=false
   return route.fulfill({status:503,body:''})
  }
  if(scenario==='slow'&&file.startsWith('regions/lingnan.'))await new Promise(r=>setTimeout(r,2600))
  const local=path.resolve(docs,file)
  if(!local.startsWith(docs+path.sep)||!fs.existsSync(local)){
   errors.push(file)
   return route.abort()
  }
  await route.fulfill({path:local})
 })
 const tap=async selector=>{
  const b=p.locator(selector).first()
  await (touch?b.tap():b.click())
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
 }
 // Playwright's networkidle can stay set from the initial navigation.
 // Wait for the atlas to finish decoding and painting all requested sheets.
 const settled=async()=>{
  await p.locator('#atlasNetwork[data-state=ready]').waitFor({state:'attached'})
  assert(await p.locator('#atlasNetwork').isHidden())
 }
 const response=await p.goto(address.href,{waitUntil:'domcontentloaded'})
 assert.equal(response.status(),200)
 await p.locator('#folio[data-ready=yes]').waitFor()
 assert.equal(await p.locator('#atlasOpening,script[src]').count(),0)
 if(await p.evaluate(()=>!!printQuality.option())){
  await tap('[data-menu=layers]');await tap('[data-act=quality]')
 }
 await p.evaluate(()=>document.fonts.ready)
 assert(!seen.some(s=>s.startsWith('assets/reading-song.')),'reading glyphs should not block launch')
 if(scenario==='survey'){
  await p.locator('#atlasNetwork button').waitFor()
  assert.equal(await p.evaluate(()=>NATION_DATA.relief.cols),128)
  await tap('#shelfLink')
  assert.equal(await p.locator('.pairLine').count(),15)
  await tap('#backToMap')
  await tap('#atlasNetwork button')
 }
 await settled()
 assert.equal(await p.evaluate(()=>NATION_DATA.relief.cols),768)
 assert(!seen.some(s=>s.startsWith('codes/')))
 await p.evaluate(()=>document.fonts.ready)
 assert.deepEqual(await p.evaluate(()=>[document.body.scrollWidth,library.length,all.length,desk.stops.length,atNation()]),[width,54,63,63,true])
 assert.equal(survey.length,0,'no streets on the opening spread')
 assert(!seen.some(s=>/^(regions|addresses|terrain)\//.test(s)),'map details should not block launch')
 assert(seen.some(s=>s.startsWith('assets/opening-song.')),'opening font')
 assert(!seen.some(s=>s.includes('city-data.js')||s.endsWith('.md')||s.includes('archive/')))
 const firstPaint=seen.length
 await tap('#extent [data-act=bian]')
 if(scenario==='street'||scenario==='region'){
  await p.locator('#atlasNetwork button').waitFor()
  assert.equal(await p.evaluate(()=>current.region),'bian')
  await tap('#atlasNetwork button')
  await settled()
  const attempts=seen.filter(s=>s.startsWith(scenario==='street'?'streets/':'regions/'))
  assert(attempts.length>new Set(attempts).size)
 }
 await p.waitForFunction(()=>window.drawn>0)
 await settled()
 assert(seen.some(s=>s.startsWith('regions/bian.')))
 assert(!seen.some(s=>s.startsWith('regions/taihu.')||s.startsWith('regions/lingnan.')))
 const bianCount=survey.length
 assert(bianCount>0&&bianCount<12)
 // On a short screen the main address may give way to a branch label.
 await tap('#country .vendor[data-open^=visit-bjfirst]:visible')
 assert.equal(await p.locator('.sibling').count(),3)
 await tap('.sibling[data-open=visit-bjfirst]')
 assert((await p.locator('.venueEntry h2').innerText()).includes('寺后街总店'))
 await tap('.visitTabs [data-tab=story]')
 const sketch=p.locator('.street img')
 if(scenario==='address')await tap('.street .retryStreet')
 await sketch.evaluate(img=>img.decode())
 assert.match(await sketch.evaluate(img=>new URL(img.src).pathname),/\/addresses\/bjfirst\.[a-f0-9]+\.svg$/)
 assert(seen.some(s=>s.startsWith('assets/reading-song.')))
 await tap('[data-qr]')
 if(scenario==='code')await tap('#overlay .retryStreet')
 await p.locator('#overlay img').evaluate(img=>img.decode())
 assert.equal(seen.filter(s=>s.startsWith('codes/bjfirst.')).length,scenario==='code'?2:1)
 await tap('dialog [data-act=close]')
 assert(seen.some(s=>s.startsWith('addresses/bjfirst.')))
 await tap('.street [data-street]')
 await p.locator('#overlay img').evaluate(img=>img.decode())
 await tap('dialog [data-act=close]')
 await tap('#backToMap')
 const previously=await p.evaluate(()=>window.drawn)
 await tap('#extent [data-act=lingnan]')
 await tap('.label[data-id=lnGuangzhou]')
 await tap('#read [data-act=locate]')
 await p.waitForFunction(n=>window.drawn>n,previously)
 await tap('#country .vendor[data-open=visit-lnTao]')
 await tap('.sibling[data-open=visit-lnTaoBeijing]')
 assert((await p.locator('.venueEntry h2').innerText()).includes('北京路'))
 assert.equal(await p.locator('[data-provider=amap]').getAttribute('href'),await p.evaluate(()=>ROUTE_QR.lnTaoBeijing[0]))
 await tap('#backToMap')
 await tap('#extent [data-act=nation]')
 await tap('[data-menu=taste]');await tap('#drawer [data-v=荔枝]')
 await tap('[data-er-stop=bsFu]')
 assert.equal(await p.evaluate(()=>current.id),'bsFu')
 await tap('#read .citation')
 assert((await p.locator('#rPages').innerText()).includes('荔枝'))
 await tap('#backToMap')
 await tap('#eraRibbon [data-act=clear]')
 await tap('#extent [data-act=bian]')
 await settled()
 assert.equal(survey.length-new Set(survey).size,scenario==='street'?1:0)
 assert(seen.some(s=>s.startsWith('regions/lingnan.')))
 if(!remote){
  await tap('#extent [data-act=jiangnan]')
  await settled()
  assert(seen.some(s=>s.startsWith('terrain/level-0.')))
  await tap('#extent [data-act=lake]')
  await tap('#read [data-act=locate]')
  if(scenario==='height')await tap('#atlasNetwork button')
  await settled()
  assert.equal(seen.filter(s=>s.startsWith('terrain/taihu.')).length,scenario==='height'?2:1)
  assert(seen.some(s=>s.startsWith('terrain/level-1.')))
  for(const id of ['taihu','delta'])assert(seen.some(s=>s.startsWith('regions/'+id+'.')),id)
  await tap('#extent [data-act=bashu]')
  await tap('#read [data-act=locate]')
  await settled()
  assert(seen.some(s=>s.startsWith('regions/bashu.')))
 }
 const detail=seen.filter(s=>s.startsWith('regions/'))
 assert.equal(detail.length-new Set(detail).size,scenario==='region'?1:0)
 assert.deepEqual(errors,[])
 console.log(width,scenario,'OK. Initial requests',firstPaint,'Kaifeng street files',bianCount,'unique street files',new Set(survey).size)
 await p.close()
}
;(async()=>{
 const b=await launch()
 try{
  for(const [w,h] of [[1366,800],[390,844],[728,565],[360,668]])await visit(b,w,h)
  if(!remote){
   await visit(b,1366,800,'address')
   await visit(b,390,844,'height')
   await visit(b,1366,800,'street')
   await visit(b,390,844,'region')
   await visit(b,1366,800,'slow')
   await visit(b,390,844,'code')
   await visit(b,360,668,'survey')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
