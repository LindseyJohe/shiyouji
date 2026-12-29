// Exercise real HTML streaming and Cache Storage, which request interception
// alone cannot reproduce. The temporary fixture listens on loopback only.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),zlib=require('node:zlib')
const {once}=require('node:events')
const launch=require('./atlas-browser.cjs')
const worker=require('./web/cache.cjs')
const root=path.resolve('docs')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
assert.equal(worker(root,html),fs.readFileSync(path.join(root,'sw.js'),'utf8'))
const types={html:'text/html; charset=utf-8',js:'text/javascript',svg:'image/svg+xml',json:'application/json',woff2:'font/woff2',png:'image/png'}
assert(!/<script[^>]+src=|id="atlasOpening"|<link rel="preload"/.test(html))
const blocks=html.split('</script>')
const lengths=blocks.slice(0,-1).map((_,i)=>zlib.gzipSync(blocks.slice(0,i+1).join('</script>')+'</script>').length)
assert(lengths[0]<3500&&lengths.at(-1)<365000,lengths.join(', '))
console.log('Cumulative gzip bytes after inline scripts',lengths)
// Deliver the recovery excerpt, drawings, template and a partial application
// separately. A slow connection must never display a second, inert interface.
const cut=html.indexOf('</script>')+'</script>'.length
const split=html.indexOf('</template>')+'</template>'.length
const late=html.lastIndexOf('const desk=createReader()')
assert(cut>0&&split>cut&&late>split)
const chunks=[html.slice(0,cut),html.slice(cut,split),html.slice(split,late),html.slice(late)]
const requests=[]
let phase='stream',next,edition=html
const fixture=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const file=url.pathname.slice('/book/'.length)||'index.html'
 const local=path.resolve(root,file)
 if(!url.pathname.startsWith('/book/')||!local.startsWith(root+path.sep)||!fs.existsSync(local)||!fs.statSync(local).isFile()){
  res.writeHead(404);res.end();return
 }
 requests.push(file)
 if(phase==='unreachable'&&file!=='sw.js'){res.destroy();return}
 if(phase==='leaving'&&file.endsWith('.json')){
  // The client must cancel these requests on navigation. No response yet.
  res.on('error',()=>{})
  return
 }
 if(phase==='images'&&file!=='index.html'&&file!=='sw.js'){
  res.writeHead(503);res.end();return
 }
 const index=file==='index.html'
 const content=index?edition:file==='sw.js'?worker(root,edition):fs.readFileSync(local)
 const type=types[path.extname(file).slice(1)]||'text/plain'
 res.writeHead(200,{'Content-Type':type,'Cache-Control':phase==='stream'||file==='sw.js'?'no-store':'max-age=600'})
 if(index&&phase==='reload'){
  setTimeout(()=>res.end(content),450)
  return
 }
 if(index&&phase==='cut'){res.end(chunks[0]);return}
 if(index&&phase==='stream'){
  let i=0
  next=()=>{
   if(i<chunks.length-1)res.write(chunks[i++])
   else res.end(chunks[i])
  }
  next()
 }else res.end(content)
})
async function run(){
 const b=await launch()
 try{
  fixture.listen(0,'127.0.0.1')
  await once(fixture,'listening')
  const url='http://127.0.0.1:'+fixture.address().port+'/book/'
  const errors=[]
  function observe(p){
   // A closed WebKit tab can still have requests in flight at the fixture.
   // Attribute each resource to its own page when checking the critical path.
   p.resources=[]
   p.on('request',request=>{
    if(!request.isNavigationRequest()&&request.url().startsWith(url))p.resources.push(request.url().slice(url.length))
   })
   p.setDefaultTimeout(8000)
   p.on('pageerror',e=>errors.push(e.message))
   return p
  }
  for(const [width,hash] of [[1366,''],[390,''],[390,'#shelf'],[390,'#noodles'],[1366,'#proseGaoyou']]){
   const p=observe(await b.newPage({serviceWorkers:'block',viewport:{width,height:800},reducedMotion:'no-preference',isMobile:width<500,hasTouch:width<500}))
   await p.addInitScript(()=>{
    window.seenFrames=[]
    const record=()=>{
     const sheet=document.getElementById('folio')
     if(sheet?.offsetWidth){
      const images=[...sheet.querySelectorAll('img')].filter(img=>img.getBoundingClientRect().width)
      const view=[sheet.dataset.ready,document.querySelectorAll('#names .dot').length,
       document.getElementById('terrain').width,!!document.querySelector('#read p')?.textContent,
       document.getElementById('imprint').innerText,document.getElementById('rPages').textContent.length,
       images.map(i=>!!i.naturalWidth),document.getAnimations().length]
      const key=JSON.stringify(view)
      if(key!==seenFrames.at(-1))seenFrames.push(key)
     }
     requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
   })
   await p.goto(url+hash,{waitUntil:'commit'})
   await p.locator('#atlasResume').waitFor({state:'attached'})
   next()
   await p.locator('#atlasSpread').waitFor({state:'attached'})
   next()
   // WebKit may withhold animation callbacks while the parser is waiting
   // for the rest of an inline script.
   await p.waitForTimeout(160)
   assert.equal(await p.locator('#folio').count(),0)
   assert(await p.locator('#atlasResume').isHidden())
   assert.deepEqual(p.resources,[])
   next()
   await p.locator('#folio[data-ready=yes]').waitFor()
   await p.waitForFunction(()=>seenFrames.length>0)
   const early=await p.screenshot()
   await p.waitForTimeout(350)
   assert(early.equals(await p.screenshot()),'Opening spread changed after becoming interactive')
   const frames=await p.evaluate(()=>seenFrames.map(s=>JSON.parse(s)))
   assert.equal(frames.length,1,JSON.stringify(frames))
   const [ready,dots,canvas,text,title,reading,images,animations]=frames[0]
   assert(ready==='yes'&&dots===54&&canvas>320&&text&&title.includes('山河食事'))
   assert(images.every(Boolean)&&animations===0,JSON.stringify(frames))
   assert.deepEqual(p.resources,[])
   if(!hash){
    assert(images.length>=2)
    await p.locator('#read [data-voice="2"]').click()
    assert.match(await p.locator('#read p').first().innerText(),/六只/)
   }else if(hash==='#shelf'){
    assert.equal(await p.locator('.pairLine').count(),15)
    await p.locator('.pairLine[data-open=noodles]').click()
    assert.equal(await p.locator('.shortReading').count(),3)
    await p.goBack()
    await p.locator('.pairLine').first().waitFor()
   }else if(hash==='#proseGaoyou'){
    await p.locator('.notePage details summary').first().click()
    assert(await p.locator('.notePage details[open]').count())
   }else{
    assert.equal(await p.evaluate(()=>location.hash),'#noodles')
    assert.equal(await p.locator('.shortReading').count(),3)
    assert(reading>0)
   }
   console.log(width,hash||'home','first visible frame is complete, steady and interactive')
   await p.close()
  }
  phase='cut'
  const interrupted=observe(await b.newPage({serviceWorkers:'block'}))
  await interrupted.goto(url)
  await interrupted.locator('#atlasResume button').waitFor()
  assert.match(await interrupted.locator('#atlasResume blockquote').innerText(),/淡盐汤/)
  await interrupted.close()
  console.log('Interrupted before the application. Passage and reload available')
  phase='noScript'
  const plain=observe(await b.newPage({javaScriptEnabled:false,serviceWorkers:'block'}))
  await plain.goto(url)
  assert.match(await plain.locator('noscript article').innerText(),/姑苏蟹宴/)
  await plain.close()
  console.log('First reading available without JavaScript')
  phase='images'
  const p=observe(await b.newPage({viewport:{width:1366,height:800},serviceWorkers:'block',reducedMotion:'reduce'}))
  await p.goto(url)
  await p.locator('#folio[data-ready=yes]').waitFor()
  await p.locator('#read .figure img').evaluate(e=>e.decode())
  assert.equal(await p.evaluate(()=>Object.keys(openingPlates).length),13)
  await p.locator('#read .figure').click()
  await p.locator('#overlay img').evaluate(e=>e.decode())
  assert.match(await p.locator('#overlay img').getAttribute('src'),/^data:image\/webp/)
  await p.locator('#dialog .close').click()
  await p.locator('[data-menu=layers]').click()
  await p.locator('[data-act=quality]').click()
  await p.locator('#atlasNetwork button').waitFor()
  await p.locator('#shelfLink').click()
  await p.locator('.pairLine[data-open=noodles]').click()
  await p.locator('.shortReading [data-open=filmSuzhou]').first().click()
  assert.match(await p.locator('#rPages').innerText(),/苏州/)
  await p.locator('#rFoot [data-r=prior]').click()
  assert.equal(await p.locator('.shortReading').count(),3)
  await p.locator('#backToMap').click()
  await p.locator('[data-menu=search]').click()
  await p.locator('#drawer input').fill('汪曾祺')
  await p.locator('#drawer [data-open=proseGaoyou]').first().waitFor()
  await p.close()
  console.log('All optional server requests failed. Drawing, book, full note and search OK')
  phase='slow'
  const lite=observe(await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'}))
  await lite.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
  await lite.goto(url)
  await lite.locator('#folio[data-ready=yes]').waitFor()
  assert.deepEqual(lite.resources,[])
  await lite.locator('[data-menu=layers]').click()
  await lite.locator('[data-act=quality]').click()
  await lite.waitForFunction(()=>NATION_DATA.complete)
  await lite.locator('#read img[src*=".svg"]').first().waitFor()
  await lite.close()
  console.log('Save-data first spread and explicit full resolution OK')
  // Simulate crossing a complete idle deadline with flowing data, and
  // a connection stuck before the first byte. Only the latter needs a retry.
  for(const stall of [false,true]){
   const steady=observe(await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'}))
   await steady.addInitScript(stall=>{
    const native=window.fetch,delay=window.setTimeout.bind(window)
    window.setTimeout=(fn,ms,...args)=>delay(fn,ms===30000?350:ms,...args)
    window.attempts=0
    window.fetch=async(resource,options)=>{
     if(!String(resource).includes('detail/nation.'))return native(resource,options)
     window.attempts++
     if(stall&&window.attempts===1)return new Promise((resolve,reject)=>{
      options.signal.addEventListener('abort',()=>reject(options.signal.reason))
     })
     const r=await native(resource,options)
     if(stall)return r
     const bytes=new Uint8Array(await r.arrayBuffer())
     let n=0
     const body=new ReadableStream({
      async pull(stream){
       await new Promise(resolve=>delay(resolve,120))
       if(options.signal.aborted){stream.error(options.signal.reason);return}
       const slice=Math.ceil(bytes.length/6)
       stream.enqueue(bytes.subarray(n*slice,++n*slice))
       if(n===6)stream.close()
      }
     })
     return new Response(body)
    }
   },stall)
   await steady.goto(url)
   await steady.locator('[data-menu=layers]').click()
   await steady.locator('[data-act=quality]').click()
   await steady.waitForFunction(()=>NATION_DATA.complete)
   assert.equal(await steady.evaluate(()=>window.attempts),stall?2:1)
   assert.equal(await steady.evaluate(()=>NATION_DATA.relief.cols),768)
   await steady.close()
   console.log(stall?'One stalled request recovered automatically':'Streaming beyond idle deadline completed without restart')
  }
  // WebKit cancels pending fetches before firing pagehide. Unconditional
  // retries from the outgoing page will raise a page error during the delay.
  phase='leaving'
  const turning=observe(await b.newPage({serviceWorkers:'block',viewport:{width:1366,height:800}}))
  await turning.goto(url)
  await turning.locator('#folio[data-ready=yes]').waitFor()
  const sent=turning.waitForRequest(r=>r.url().endsWith('.json'))
  await turning.evaluate(()=>{camera(120.62,31.298,1.1);drawBase()})
  await sent
  await turning.waitForTimeout(80)
  const active=turning.resources.filter(file=>file.endsWith('.json'))
  assert(active.length>1)
  phase='reload'
  await turning.reload({waitUntil:'domcontentloaded'})
  await turning.locator('#folio[data-ready=yes]').waitFor()
  assert.deepEqual(turning.resources.filter(file=>file.endsWith('.json')),active)
  assert.deepEqual(errors,[])
  await turning.close()
  console.log('Navigation during',active.length,'pending map requests. No obsolete retries')
  phase='normal'
  const context=await b.newContext({reducedMotion:'reduce'})
  const a=observe(await context.newPage())
  requests.length=0
  await a.goto(url+'?v=0.11.1#shelf')
  const supported=await a.evaluate(()=>isSecureContext&&'serviceWorker' in navigator)
  if(supported){
   await a.waitForFunction(()=>navigator.serviceWorker.controller)
   const installed=await a.evaluate(async()=>!!(await caches.match(location.origin+location.pathname)))
   assert(installed)
   console.log('Document transfers including installation',requests.filter(name=>name==='index.html').length)
   phase='unreachable'
   const revisit=observe(await context.newPage())
   for(const suffix of ['#shelf','?v=0.10.1#sauce','?v=0.10.2#sauce','?v=0.11.0#sauce','?v=0.11.1#sauce']){
    const r=await revisit.goto(url+suffix,{waitUntil:'domcontentloaded'})
    assert.equal(r.status(),200)
    await revisit.locator('#folio[data-ready=yes]').waitFor()
    assert.match(await revisit.locator('#rPages').innerText(),suffix.includes('shelf')?/同题对读/:/西瓜酱/)
   }
   console.log('Reopened root and version link with origin unavailable')
   phase='normal'
   edition=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-update="ok">')
   // Wait for activation rather than racing the old controller between
   // updatefound and clients.claim(). A pending install can still fail.
   await a.evaluate(async()=>{
    window.previousWorker=navigator.serviceWorker.controller
    const registration=await navigator.serviceWorker.ready
    await registration.update()
   })
   await a.waitForFunction(()=>navigator.serviceWorker.controller!==window.previousWorker&&
     navigator.serviceWorker.controller?.state==='activated')
   const updated=await a.evaluate(async()=>{
    const response=await caches.match(location.origin+location.pathname)
    return response&&(await response.text()).includes('data-update="ok"')
   })
   assert(updated)
   await revisit.goto(url,{waitUntil:'domcontentloaded'})
   await revisit.locator('html[data-update=ok]').waitFor({state:'attached'})
   console.log('Updated edition reachable from the same bookmark')
  }else console.log('No service worker support in this browser context')
  await context.close()
  assert.deepEqual(errors,[])
 }finally{
  await b.close()
  fixture.closeAllConnections()
  fixture.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
