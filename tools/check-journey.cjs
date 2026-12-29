// Build with node tools/build.cjs first. Run with Playwright + Chrome installed.
const launchAtlasBrowser=require('./atlas-browser.cjs')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(process.argv[2]||'江南食事.html').href
async function check(browser,width,height){
 const touch=width<690
 const p=await launchAtlasBrowser.offlinePage(browser,{viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.on('popup',()=>errors.push('popup'))
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const tap=async s=>{
  const b=p.locator(s).first()
  await (touch?b.tap():b.click());await settle()
 }
 const readout=()=>p.evaluate(()=>[$('#rPages').getAttribute('aria-label'),$('#rPages').scrollTop,$('.gazPin.focus')?.dataset.loc])
 const title=()=>p.locator('#rPages').getAttribute('aria-label')
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 await tap('[data-menu=source]')
 await tap('#drawer [data-atplace=zhenjiang]')
 const first=await readout()
 assert.equal(first[0],'随园食单 · 作料须知')
 assert.equal(first[2],'zhenjiang')
 assert.deepEqual(await p.evaluate(()=>[$$('.entry .placeWord').length,new Set($$('.entry .placeWord').map(b=>b.dataset.loc)).size,$$('.entry:has(.placeWord)').length]),[222,79,113])
 await tap('#rPages [data-n="3"] [data-loc="banpu"]')
 assert.equal((await readout())[2],'banpu')
 await tap('[data-together]')
 if(process.env.SNAPS)await p.screenshot({path:'output/now/group'+width+'.png'})
 const group=await p.evaluate(()=>$$('#gazPins [data-loc]').map(b=>b.dataset.loc))
 assert.deepEqual(group.sort(),['banpu','pukou','suzhou','zhenjiang'])
 await tap('#gazPins [data-loc=zhenjiang]')
 assert.equal((await readout())[2],'zhenjiang')
 await tap('#gazText button[data-open=visit-cu]')
 assert.equal(await title(),'今日寻味 · 镇江 · 镇江香醋')
 await tap('[data-street=visit-cu]')
 assert(await p.locator('dialog img').isVisible())
 await tap('dialog .close')
 await tap('#rFoot [data-r=mark]')
 await tap('#rFoot [data-r=prior]')
 const returned=await readout()
 assert.equal(returned[0],first[0]); assert.equal(returned[2],first[2]); assert(Math.abs(returned[1]-first[1])<=1)
 await tap('#gazText [data-r=local]')
 await tap('#rPanel [data-r=places]')
 await p.fill('#rPanel input','阳羡')
 await tap('#rPanel [data-loc=yixing]')
 assert.equal((await readout())[2],'yixing')
 await tap('.rbar [data-r=expand]')
 await tap('#rPages [data-n="363"] [data-loc=yixing]')
 assert(await p.locator('#gazMap').isVisible())
 await tap('[data-gazclose]')
 await tap('.rbar [data-r=find]')
 await p.fill('#rPanel input','杭州西湖')
 await tap('#rPanel [data-open=sy173]')
 assert.equal(await p.locator('[data-n="173"] .placeWord mark').count(),2)
 await tap('#rPages [data-n="173"] [data-loc=xihu]')
 assert.equal((await readout())[2],'xihu')
 await tap('#backToMap')
 await p.reload();await p.evaluate(()=>document.fonts.ready)
 await tap('#todayLink')
 assert.equal(await p.locator('.stopRows button').count(),32)
 await tap('.nowChoices [data-pick=想去]')
 assert.equal(await p.locator('.stopRows button').count(),1)
 assert(await p.locator('#rFoot [data-copy]').getAttribute('data-copy').then(s=>s.includes('恒顺大道66号')))
 await tap('.nowChoices [data-pick=全部]')
 const records=await p.locator('.stopRows button').evaluateAll(nodes=>nodes.map(n=>n.dataset.open))
 for(const k of records){
   await p.evaluate(key=>desk.open(key),k)
   if(['visit-bsGuo','visit-lnHengshui','visit-lnZhenlong'].includes(k)){
    assert.equal(await p.locator('.street img,[data-street]').count(),0)
    assert(await p.locator('[data-provider=amap]').getAttribute('href').then(u=>new URL(u).pathname==='/search'))
    assert.equal(await p.locator('.gazPin.focus').getAttribute('data-open'),k)
    continue
   }
   await p.locator('.street img').evaluate(img=>img.decode())
   const flags=await p.evaluate(()=>[$('#rPages').scrollWidth-$('#rPages').clientWidth,$('.street img').naturalWidth>0,!!$('.gazPin.focus'),!!$('.shopAddress button[data-copy]'),!!$('.sourceNote .credit')])
   assert.deepEqual(flags,[0,true,true,true,true],k)
 }
 await tap('#backToMap')
 await tap('#read .citation')
 const missing=await p.evaluate(()=>{
  const omitted=[]
  for(const p of window.BOOK_PLACES){
   const b=$('.placeWord[data-loc="'+p.id+'"]')
   b.click()
   if($('.gazPin.focus')?.dataset.loc!==p.id)omitted.push(p.id)
  }
  return omitted
 })
 assert.deepEqual(missing,[])
 await tap('#backToMap')
 assert.equal(await p.locator('a[href],audio,iframe,video').count(),0)
 assert.deepEqual(errors,[])
 console.log(width,'pass, 79 locations, 32 visit entries')
 await p.close()
}
;(async()=>{
 const b=await launchAtlasBrowser()
 try{
  for(const [width,height] of [[360,668],[1366,800],[728,565],[390,844]])await check(b,width,height)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
