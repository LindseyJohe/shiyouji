// Run against the self-contained file, local Pages output (--web), or a deployed root.
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const launch=require('./atlas-browser.cjs')
const target=process.argv[2],fixture=target==='--web',live=/^https:\/\//.test(target)
const docs=path.resolve('docs')
const url=fixture?'https://atlas.invalid/shiyouji/':live?target:pathToFileURL(target||'output/食游记·书影版.html').href
const web=fixture||live
async function check(browser,width,height,full){
 const mobile=width<=690
 const options={serviceWorkers:'block',viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}
 const p=web?await browser.newPage(options):await launch.offlinePage(browser,options)
 p.setDefaultTimeout(live?90000:12000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())})
 p.on('request',r=>{if(/^https?:/.test(r.url())&&(!web||!r.url().startsWith(url)))errors.push('external '+r.url())})
 if(fixture)await p.route('**/*',route=>{
  const at=new URL(route.request().url()),root=new URL(url)
  if(at.origin!==root.origin||!at.pathname.startsWith(root.pathname))return route.abort()
  const local=path.resolve(docs,at.pathname.slice(root.pathname.length)||'index.html')
  if(!local.startsWith(docs+path.sep)||!fs.existsSync(local))return route.abort()
  return route.fulfill({path:local})
 })
 const ready=async()=>{
  if(web)await p.locator('#folio[data-ready=yes]').waitFor()
  await p.evaluate(()=>document.fonts.ready)
 }
 async function tap(selector){
  const el=p.locator(selector).first()
  await (mobile?el.tap():el.click())
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 }
 async function where(id){
  await p.waitForFunction(id=>location.hash===(id?'#'+id:''),id)
 }
 await p.goto(url)
 await ready()
 assert.deepEqual(await p.evaluate(()=>[library.length,all.length,desk.stops.length,$('header').scrollWidth<=innerWidth]),[54,63,63,true])
 await tap('#shelfLink')
 await where('shelf')
 assert.equal(await p.locator('.pairLine').count(),15)
 assert.deepEqual(await p.locator('.shelfTabs sup').allTextContents(),['15','12','10','5','31'])
 await tap('.pairLine[data-open=noodles]')
 await where('noodles')
 assert.equal(await p.locator('.shortReading').count(),3)
 assert.equal(await p.locator('#gazPins button').count(),2)
 await tap('#gazPins button[data-open=town-suzhou] b')
 assert.equal(await p.locator('.shelfTown .bookLine').count(),4)
 await tap('.shelfTown [data-open=filmSuzhou]')
 await where('filmSuzhou')
 await tap('.shelfSource summary')
 assert.match(await p.locator('.shelfRef a').first().getAttribute('href'),/^https:\/\/tv\.cctv\.com\//)
 await tap('#rFoot [data-r=prior]')
 await where('town-suzhou')
 await p.goForward()
 await where('filmSuzhou')
 await tap('#gazHead [data-open=shelf]')
 await tap('.shelfTabs [data-open=towns]')
 assert.equal(await p.locator('.townLine').count(),31)
 await tap('.townLine[data-open=town-beijing]')
 assert.equal(await p.locator('.shelfTown .bookLine').count(),4)
 await tap('#backToMap')
 await where('')
 await tap('[data-menu=search]')
 await p.fill('#drawer input','《风味人间》')
 assert.equal(await p.locator('#drawer .shelfHit').count(),3)
 await p.fill('#drawer input','汪曾祺 高邮')
 assert.equal(await p.locator('#drawer .shelfHit').count(),1)
 await tap('#drawer .shelfHit')
 await where('proseGaoyou')
 assert.equal(await p.locator('.workLine mark').first().textContent(),'汪曾祺')
 await tap('#rFoot [data-r=mark]')
 await p.reload()
 await ready()
 assert.equal(await p.locator('#rFoot [data-r=mark]').getAttribute('aria-pressed'),'true')
 await tap('.shelfGo[data-open=sy295]')
 await where('')
 assert.equal(await p.locator('#rPages').getAttribute('aria-label'),'随园食单 · 腌蛋')
 await tap('[data-n="295"] .shelfRecipe')
 await where('proseGaoyou')
 await tap('.notePage [data-point=crab]')
 await where('')
 assert.deepEqual(await p.evaluate(()=>[current.id,voice,$('#reader').hidden]),['crab',0,true])
 await tap('#read .onShelf [data-open=filmCrabRice]')
 await where('filmCrabRice')
 await tap('.notePage [data-open=pod0]')
 assert.match(await p.locator('#rPages .entryMeta').innerText(),/458/)
 await tap('#rPages [data-open=filmCrabRice]')
 await where('filmCrabRice')
 await tap('#backToMap')
 await where('')
 await tap('[data-menu=bookmarks]')
 await tap('#drawer [data-open=proseGaoyou]')
 await tap('#rFoot [data-r=mark]')
 await tap('#backToMap')
 await where('')
 // Following another fragment on the same open tab should work without a reload.
 await p.goto(url+'#sauce')
 await p.locator('.spreadRead').waitFor()
 assert.match(await p.title(),/西瓜酱/)
 assert.equal(await p.locator('.shortReading').count(),2)
 await p.reload()
 await ready()
 assert.equal(await p.locator('.shortReading').count(),2)
 await tap('.shortReading [data-open=proseSauce]')
 await tap('.pairBack [data-open=filmSauce]')
 assert.match(await p.locator('.workLine').textContent(),/家常/)
 await tap('.rbar [data-r=expand]')
 await tap('.rbar [data-r=font]')
 await tap('.rbar [data-r=expand]')
 await tap('#backToMap')
 await where('')
 if(full){
  const problems=await p.evaluate(()=>{
   const notes=[...PROSE_NOTES,...HEARTH_BOOKS,...TASTE_NOTES,...FILM_NOTES,...HEARTH_FILMS]
   const seen=FOOD_PAIRINGS.flatMap(r=>r[3])
   const issues=[]
   const verify=(test,key)=>{if(!test)issues.push(key)}
   const show=id=>{
    desk.open(id)
    verify($('#rPages').scrollWidth<=$('#rPages').clientWidth+1,id+' width')
    verify(!/undefined|\[object Object\]/.test($('#rPages').textContent),id+' text')
    verify($('#gazHead').scrollWidth<=$('#gazHead').clientWidth+1,id+' map width')
   }
   verify(notes.length===40&&new Set(seen).size===40&&seen.length===40,'contents')
   verify(Object.keys(FOOD_RECIPES).length===9,'recipe count')
   for(const [id,title,intro,items] of FOOD_PAIRINGS){
    show(id)
    verify($('.spreadRead h2').textContent===title&&$$('.shortReading').length===items.length,id+' pairing')
    verify(items.every(k=>$('.shortReading [data-open="'+k+'"]')),id+' buttons')
    const places=new Set(items.map(k=>notes.find(n=>n.id===k).place))
    verify($$('#gazPins button').length===places.size,id+' geographic labels')
   }
   for(const [id,count,books] of [['books',15,12],['films',15,5],['classics',10,10]]){
    show(id)
    verify($$('.bookGroup').length===books&&$$('.bookLine').length===count,id+' groups')
    verify($('.shelfTabs').scrollWidth<=$('.shelfTabs').clientWidth+1,id+' tabs')
   }
   for(const n of notes){
    show(n.id)
    const el=$('.notePage'),details=el.querySelector('details')
    details.open=true
    verify(seen.includes(n.id)&&el.dataset.note===n.id&&el.textContent.includes(n.body),n.id+' article')
    verify(n.lon>=73&&n.lon<136&&n.lat>=18&&n.lat<55&&$('.gazPin.focus b')?.textContent===n.place,n.id+' place')
    verify(dict[n.pair]&&el.querySelector('[data-point="'+n.pair+'"]')&&desk.collection.reverseLink(dict[n.pair]).includes('data-open="'+n.id+'"'),n.id+' related')
    verify(!!el.querySelector('blockquote')===!!n.era,n.id+' quotation')
    const sources=[n,...n.refs||[]],links=[...el.querySelectorAll('.shelfRef a')]
    verify(links.length===sources.length&&links.every((a,i)=>a.protocol==='https:'&&a.getAttribute('href')===sources[i].url&&a.target==='_blank'&&a.rel.includes('noopener')&&a.nextElementSibling.dataset.copy===sources[i].url),n.id+' sources')
    verify($('#rPages').scrollWidth<=$('#rPages').clientWidth+1,n.id+' expanded width')
   }
   desk.open('sy0')
   const entries=$$('#rPages article')
   for(const [title,ids] of Object.entries(FOOD_RECIPES)){
    const chapter=entries.find(a=>a.querySelector('h2').textContent===title)
    verify(chapter&&ids.every(k=>chapter.querySelector('.shelfRecipe[data-open="'+k+'"]')),title+' links')
   }
   return issues
  })
  assert.deepEqual(problems,[])
 }
 assert.deepEqual(errors,[])
 console.log(width,web?'Pages':'offline',full?'40 notes, 15 pairings, 9 recipes, 31 places, sources and navigation OK':'navigation, search, sources, links and bookmarks OK')
 await p.close()
}
;(async()=>{
 const browser=await launch()
 try{
  const screens=live?[[1366,800],[390,844]]:[[1366,800],[390,844],[728,565],[320,650]]
  for(const [w,h] of screens)await check(browser,w,h,!live&&(w===1366||w===320))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
