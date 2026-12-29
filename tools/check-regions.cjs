// Cross the paper, reading desk, and present-day directory without a network.
const assert=require('node:assert/strict')
const launchAtlasBrowser=require('./atlas-browser.cjs')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(process.argv[2]||'output/食游记·书影版.html').href
async function check(browser,width,height){
 const phone=width<=690
 const p=await launchAtlasBrowser.offlinePage(browser,{viewport:{width,height},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
 const errors=[],ev=s=>p.evaluate(s)
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 async function tap(s){
  const b=p.locator(s).first()
  await (phone?b.tap():b.click())
  await settle()
 }
 const chapter=id=>tap('#extent [data-act='+id+']')
 assert.deepEqual(await ev(`[library.length,all.length,new Set(library.map(d=>d.id)).size,document.body.scrollWidth]`),[54,63,54,width])
 const issues=await p.evaluate(()=>{
  const errors=[]
  for(const d of [...library.filter(d=>!d.regional),...desk.stops.filter(s=>s.street&&!s.street.approximate)]){
   if(upperZoom(d.lon,d.lat)*base<24499)errors.push(d.id+'.coverage')
  }
  for(const [k,c] of Object.entries(chapters))if(c.entries.some(d=>!d||d.region!==k)||c.entries.length!==library.filter(d=>d.region===k).length)errors.push(k)
  for(const v of window.AFAR){
   if(!v.work.note||!v.why||!v.url.startsWith('https://')||!v.work.lines.join('').includes(v.quote))errors.push(v.id)
  }
  for(const s of desk.stops){
   if(s.points.some(id=>!dict[id])||!s.sources.length||s.entries.some(n=>n<0||n>=376))errors.push(s.id)
   if(s.street?.approximate&&(!s.route.apple.includes('/?q=')||!s.route.amap.includes('/search?')))errors.push(s.id+'.route')
   if(!s.region)continue
   if(!s.anchors||Math.abs(s.lon-s.anchors[0])>1e-5||Math.abs(s.lat-s.anchors[1])>1e-5)errors.push(s.id+'.map')
   if(!!s.gcj!==!!s.street?.svg||!!s.route.exact===!!s.street?.approximate)errors.push(s.id+'.street')
  }
  for(const b of getChronicleBrands())if(b.events.length!==VENDORS[b.id].years.length||!b.events.every(e=>e.x>0&&e.x<=100))errors.push(b.id)
  return errors
 })
 assert.deepEqual(issues,[])
 // All six multi-work author sequences and seven taste questions must
 // align with the arrows, selected entry, line, and paired reading order.
 const chains=await p.evaluate(()=>{
  const missing=[]
  for(const [key,items] of [['who',trails],['course',courses]]){
   for(const value of Object.keys(items)){
    filter={key,value}
    const stops=window.trailReadings(),order=stops.map(d=>d.id)
    const expected=library.filter(d=>matches(d))
    if(!stops.length||new Set(order).size!==expected.length||!expected.every(d=>stops.includes(d)))missing.push(value)
    if(order.join()!==turnPages().map(d=>d.id).join())missing.push(value+'.pages')
   }
  }
  filter=null
  return missing
 })
 assert.deepEqual(chains,[])
 await ev('camera(88.4,34.4,24500/base)')
 const near=await p.locator('#nearLeaf').getAttribute('data-to')
 assert.equal(near,'qaidam')
 assert(await ev('P<400&&$("#zoom [data-act=plus]").disabled'))
 await tap('#nearLeaf')
 assert.deepEqual(await ev('[current.id,$("#nearLeaf").hidden]'),[near,true])
 await chapter('nation')
 for(const [id,n] of [['bashu',8],['lingnan',9],['bian',8],['lake',16]]){
  await tap('.chapterSeal[data-chapter='+id+'] span')
  assert.deepEqual(await ev(`[atSpread(),chapterHere(),current.region,chapters.${id}.entries.length]`),[id,id,id,n])
  const missing=await p.evaluate(k=>chapters[k].entries.filter(d=>{
   const hit=b=>{
    if(b.hidden)return false
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
    return document.elementFromPoint(x,y)?.closest('button')===b
   }
   return !hit(d.label)&&!hit(d.dot)
  }).map(d=>d.id),id)
  assert.deepEqual(missing,[],width+' '+id+' unreachable')
  assert.equal(await p.locator('#foliohead em').innerText().then(s=>s.trim()),'/ '+n)
  await tap('#foliohead [data-act=next]')
  assert.equal(await p.locator('#foliohead strong').innerText(),'02')
  assert.equal(await ev('current.id'),await ev('chapters.'+id+'.order[1]'))
  await tap('#foliohead .crumb')
  assert.equal(await ev('atSpread()'),id)
  await chapter('nation')
 }
 await tap('[data-menu=who]');await tap('#drawer [data-v=苏轼]')
 await tap('[data-er-stop=huangzhou]')
 await tap('#foliohead [data-act=next]')
 assert.deepEqual(await ev('[current.id,filter.value,$("[data-er-stop][aria-pressed=true]").dataset.erStop]'),['bsMei','苏轼','bsMei'])
 await tap('#eraRibbon [data-act=clear]')
 await chapter('nation')
 await tap('[data-menu=taste]');await tap('#drawer [data-v=荔枝]')
 assert.deepEqual(await ev('[filter.key,current.id,$$("[data-er-stop]").length,$$("#links path[stroke-dasharray=\'2 5\']").length]'),['course','bsZhong',4,3])
 for(const id of ['bsFu','huizhou','bsRong']){
  await tap('[data-er-stop='+id+']')
  assert.deepEqual(await ev('[current.id,filter.value,current.dot.hidden]'),[id,'荔枝',false])
 }
 await tap('#eraRibbon [data-act=clear]')
 await chapter('lingnan')
 await tap('.label[data-id=lnGuilin]')
 await tap('#read [data-open=sy365]')
 assert((await p.locator('[data-n="365"]').innerText()).includes('转能深知酒味'))
 await tap('[data-n="365"] [data-point=lnGuilin]')
 assert.equal(await ev('current.id'),'lnGuilin')
 await p.waitForTimeout(110)
 await chapter('lingnan')
 await tap('.label[data-id=lnGuangzhou]')
 await tap('#read [data-act=locate]')
 await tap('#country .vendor[data-open=visit-lnTao]')
 assert((await p.locator('.venueEntry h2').innerText()).includes('第十甫路'))
 await tap('#backToMap')
 await p.waitForTimeout(120)
 await chapter('bian')
 await tap('#read [data-act=locate]')
 assert(await ev('P>19000&&chapterHere()==="bian"'))
 await tap('#zoom [data-act=reset]')
 assert.equal(await ev('atSpread()'),'bian')
 await tap('#visitRegion')
 assert.equal(await p.locator('.nowChoices [aria-pressed=true]').innerText(),'汴梁')
 assert.equal(await p.locator('.stopRows button').count(),4)
 assert.equal(await p.locator('.todayDirectory h2 small').innerText(),'4 处 · 共 6 址')
 await tap('#backToMap')
 await p.waitForTimeout(120)
 assert.equal(await ev('atSpread()'),'bian')
 await tap('#todayLink')
 for(const [area,count] of [['巴蜀',6],['江南',14],['汴梁',4],['岭南',8]]){
  await tap('[data-pick='+area+']')
  assert.equal(await p.locator('.stopRows button').count(),count)
 }
 await tap('.stopRows [data-open=visit-lnTao]')
 for(const [location,addr] of [['lnTaoZhengjia','正佳'],['lnTaoBeijing','北京路'],['lnTao','第十甫路']]){
  await tap('.sibling[data-open=visit-'+location+']')
  assert((await p.locator('.venueEntry h2').innerText()).includes(addr))
  assert.equal(await p.locator('.gazPin.focus').getAttribute('data-open'),'visit-'+location)
  const route=await p.locator('[data-provider=amap]').getAttribute('href')
  assert.equal(route,await p.evaluate(id=>ROUTE_QR[id][0],location))
  await tap('[data-tab=story]')
  await tap('.street button')
  assert((await p.locator('#dialog img').getAttribute('alt')).includes(addr))
  await tap('#dialog .close')
  await tap('[data-tab=branches]')
 }
 await tap('#rFoot [data-r=mark]')
 await tap('#rFoot [data-open=today]');await tap('[data-pick=想去]')
 assert.equal(await p.locator('.stopRows button').getAttribute('data-open'),'visit-lnTao')
 await tap('[data-pick=沿革年表]')
 await tap('[data-chr-brand=bjfirst]')
 await tap('[data-chr-for=bjfirst][data-chr-dot="1"]')
 const text=await p.locator('.chrDetail').innerText()
 assert(text.includes('1932')&&text.includes('1933'))
 await tap('.chrOpenStore')
 assert.equal(await p.locator('.sibling').count(),3)
 await tap('.sibling[data-open=visit-bjfirst-xihu]')
 assert((await p.locator('.venueEntry h2').innerText()).includes('西湖店'))
 await tap('[data-qr]')
 assert((await p.locator('.phoneRoute h2').innerText()).includes('西湖店'))
 await tap('#dialog .close')
 await tap('#backToMap')
 assert.equal(await ev('atSpread()'),'bian')
 assert.deepEqual(errors,[])
 console.log(width,'offline chapters, 54 labels, intertext, modern locations, store switching, timeline OK')
 await p.close()
}
;(async()=>{
 const b=await launchAtlasBrowser()
 try{
  for(const [w,h] of [[1366,800],[390,844],[728,565],[360,668]])await check(b,w,h)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
