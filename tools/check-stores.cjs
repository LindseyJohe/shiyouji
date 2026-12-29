// Verify the self-contained file with external navigation intercepted before any request.
const launchAtlasBrowser=require('./atlas-browser.cjs')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(process.argv[2]||'output/食游记·书影版.html').href
async function check(b,width,height){
 const touch=width<=690
 const p=await launchAtlasBrowser.offlinePage(b,{viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
 async function tap(s){
  const el=p.locator(s).first()
  if(touch)await el.tap()
  else await el.click()
  await settle()
 }
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const result=await p.evaluate(()=>{
  const list=desk.stops,ids=new Set(),problems=[]
  const check=(ok,label)=>{if(!ok)problems.push({id,label})}
  let id
  for(const s of list){
   id=s.id
   check(!ids.has(id),'id');ids.add(id)
   desk.open(s.key)
   const el=$('.venueEntry')
   check(!el.textContent.includes('undefined'),'missing fields')
   check(el.querySelector('h2').textContent===s.name,'heading')
   check($('.shopAddress [data-copy]').dataset.copy.includes(s.address),'address')
   check(!s.brand||s.family.length===$$('.sibling').length,'branches')
   check(!s.brand||$('.almanac')&&s.years.length>=3&&s.brand.sources.length,'history & evidence')
   check(s.sources.length>0,'address evidence')
   check($('#rPages').scrollWidth===$('#rPages').clientWidth,'panel width')
   check($('#gazHead').scrollWidth<=$('#gazHead').clientWidth+1,'map header')
   check(!!s.street===!!$('.gazPin.focus'),'selected pin')
   check(!s.street||$('.gazPin.focus')?.dataset.open===s.key,'pin identity')
   const a=$('[data-provider=amap]'),apple=$('[data-provider=apple]')
   const u=new URL(a.href),other=new URL(apple.href)
   check(a.target==='_blank'&&apple.target==='_blank'&&a.rel.includes('noopener')&&apple.rel.includes('noopener'),'handoff')
   check(u.hostname==='uri.amap.com'&&other.hostname==='maps.apple.com','provider')
   check(!!$('[data-qr]')&&window.ROUTE_QR[id][0]===a.href,'code')
   if(s.gcj){
    const to=u.searchParams.get('to').split(',')
    check(!s.dated&&s.street&&u.pathname==='/navigation'&&u.searchParams.get('mode')==='walk'&&!u.searchParams.has('from'),'directions')
    check(Math.abs(+to[0]-s.gcj[0])<1e-6&&Math.abs(+to[1]-s.gcj[1])<1e-6,'destination')
    check(to[2]===s.name.replace(' · ',' '),'label')
    check(!s.street.gcj||JSON.stringify(s.street.gcj)===JSON.stringify(s.gcj),'street survey')
   }else check(u.pathname==='/search'&&!u.searchParams.has('to')&&u.searchParams.get('city'),'fallback')
   check(other.searchParams.has('destination')?
    other.searchParams.get('destination')===s.address.replace(/（.*?）/g,''):!!other.searchParams.get('q'),'Apple destination or query')
   if(s.dated)check(!s.gcj&&$('.routeNote').textContent.includes(s.dated)&&other.searchParams.has('q'),'dated')
   if(!s.dated&&s.brand&&s.id!=='ao-meicun')check(other.searchParams.get('destination')===s.address.replace(/（.*?）/g,''),'Apple address')
  }
  return [list.length,list.filter(v=>v.brand).length,list.filter(v=>v.brand&&v.gcj).length,list.filter(v=>v.dated).length,problems]
 })
 assert.deepEqual(result,[63,41,28,7,[]])
 await tap('#backToMap')
 await p.waitForTimeout(140)
 await tap('#todayLink')
 await tap('[data-pick=堂食门店]')
 assert.equal(await p.locator('.stopRows button').count(),10)
 await tap('.stopRows [data-open=venue]')
 await tap('[data-tab=history]')
 assert((await p.locator('.almanac').innerText()).includes('2011'))
 await tap('[data-zoomstore]');await tap('[data-zoomstore]')
 await tap('#gazPins [data-open=visit-yx-yanyi] b')
 assert((await p.locator('.venueEntry h2').innerText()).includes('演艺中心'))
 await tap('[data-qr]')
 assert(await p.locator('.phoneRoute img').isVisible())
 await tap('#dialog .close')
 await tap('#rFoot [data-r=mark]')
 await tap('.sibling[data-open=visit-yx-pingjiang]')
 assert.equal(await p.locator('.gazPin.focus').count(),0)
 assert.equal(await p.locator('[data-provider=amap]').innerText().then(t=>t.trim()),'高德查找')
 await tap('#rFoot [data-r=prior]')
 await p.waitForSelector('.sibling[aria-pressed=true][data-open=visit-yx-yanyi]')
 assert(await p.locator('#rFoot [aria-pressed=true]').count())
 await tap('#rFoot [data-open=today]')
 await tap('[data-pick=想去]')
 assert.equal(await p.locator('.stopRows button').count(),1)
 assert((await p.locator('#rFoot [data-copy]').getAttribute('data-copy')).includes('景德路523号'))
 await tap('[data-pick=全部]')
 await tap('.stopRows [data-open=visit-aozao]')
 await tap('[data-across]')
 assert.equal(await p.locator('#gazPins [data-open]').count(),5)
 await tap('[data-cityjump=南京]')
 await tap('.sibling[data-open=visit-ao-xinanli]')
 assert((await p.locator('.shopAddress').innerText()).includes('熙南里'))
 await tap('[data-tab=sources]')
 assert(await p.locator('.sourceNote').isVisible())
 await tap('[data-street=visit-ao-xinanli]')
 await p.locator('#dialog img').evaluate(el=>el.decode())
 await tap('#dialog .close')
 await tap('#backToMap')
 await tap('[data-menu=search]')
 await p.fill('#drawer input','楼外楼 玉泉')
 await tap('#drawer [data-open=visit-lwl-yuquan]')
 assert((await p.locator('.venueEntry h2').innerText()).includes('玉泉'))
 assert.deepEqual(errors,[])
 // No requests are ever sent to a map provider in this test.
 await p.context().route(/^https:\/\/(?:uri\.amap\.com|maps\.apple\.com)\//,r=>r.fulfill({body:'map handoff',contentType:'text/plain'}))
 for(const provider of ['amap','apple']){
   const a=p.locator('[data-provider='+provider+']')
   const href=await a.getAttribute('href')
   // The macOS WebKit test build consumes maps.apple.com before page routing.
   // Observe the real click at the document boundary, then cancel the OS handoff.
   if(provider==='apple'&&b.browserType().name()==='webkit'){
    await p.evaluate(()=>document.addEventListener('click',event=>{
     const target=event.target.closest('a')
     window.mapClick=[target?.href,target?.target,event.isTrusted,event.defaultPrevented]
     event.preventDefault()
    },{once:true}))
    await a.click()
    assert.deepEqual(await p.evaluate(()=>window.mapClick),[href,'_blank',true,false])
    assert.equal(p.url(),url)
    continue
   }
   const [other]=await Promise.all([p.waitForEvent('popup'),a.click()])
   await other.waitForLoadState('domcontentloaded')
   assert.equal(other.url(),href)
   await other.close()
   assert.equal(p.url(),url)
 }
 console.log(width,'passed. 63 locations, 41 restaurant addresses, 28 mapped restaurants, 7 dated.',
  b.browserType().name()==='webkit'?'Amap request intercepted, Apple link click checked before system dispatch.':'Both browser requests intercepted.')
 await p.close()
}
;(async()=>{
 const b=await launchAtlasBrowser()
 try{for(const [w,h] of [[1366,800],[390,844],[728,565],[360,668]])await check(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
