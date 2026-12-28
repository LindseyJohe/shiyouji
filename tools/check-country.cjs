const launchAtlasBrowser=require('./atlas-browser.cjs')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(process.argv[2]||'output/食游记·全国版.html').href
async function check(b,width,height){
 const touch=width<690
 const p=await b.newPage({viewport:{width,height},offline:true,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const settle=async()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 const get=s=>p.evaluate(s)
 async function click(s){
   const el=p.locator(s).first()
   await (touch?el.tap():el.click());await settle()
 }
 const act=a=>click('[data-act='+a+']')
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 assert.equal(await get('atNation()'),true)
 assert.equal(await get('library.filter(d=>!d.region&&!d.label.hidden).length'),13)
 assert.deepEqual(await get(`library.filter(d=>!d.region).filter(d=>{
   const r=d.dot.getBoundingClientRect()
   return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("button")!==d.dot
 }).map(d=>d.id)`),[])
 assert(await get('all.every(({d,i})=>!!decision(d,i)[1]&&themes[d.id].every(i=>dict[i]))'))
 assert(await get('AFAR.every(v=>v.work.lines.join("").includes(v.quote))'))
 await click('.lakeGroup');assert.equal(await get('state.z'),1)
 await act('minus');assert(await get('state.z<1'))
 await act('nation')
 await click('.dot[data-id=changan]')
 assert.equal(await get('current.id'),'changan')
 assert(await get('state.z>nationZoom()'))
 if(!touch){await click('.rationale summary');assert((await p.locator('.rationale').innerText()).includes('杜甫'))}
 const before=await get('[state.x,state.y,state.z]')
 await click('.citation')
 assert((await p.locator('#rPages').innerText()).includes('犀箸'))
 await click('[data-r=close]')
 assert.deepEqual(await get('[state.x,state.y,state.z]'),before)
 await act('compare')
 assert.deepEqual(await get('[fixed.d.id,current.id]'),['changan','chengdu'])
 await act('end')
 await act('home');await click('[data-menu=who]')
 for(const s of ['陈秀英','茅盾','王兆鹏','郑培凯','文潇'])assert.equal(await p.locator('#drawer [data-v="'+s+'"]').count(),0)
 await act('editorial')
 assert.equal(await p.locator('.casebook [data-copy]').count(),3)
 await act('seeAo');assert.equal(await get('current.id'),'ao')
 await act('jiangnan')
 await click('.toponym:not(.vendor):visible')
 assert(await p.locator('#journey').isVisible())
 await click('[data-r=close]');await settle()
 if(!touch){
   await click('.vendor:visible');await click('[data-tab=story]');assert(await p.locator('.street').isVisible())
   await click('[data-r=close]')
 }
 await act('nation');await act('wide');assert(await get('atNation()&&isWide()'))
 await click('.lakeGroup');assert(await get('state.z===1&&isWide()'))
 await act('nation');await act('wide')
 assert(await get('atNation()&&!isWide()'))
 await act('plus');assert(await get('state.z>nationZoom()'))
 await act('minus');assert(await get('atNation()'))
 assert.equal(await get('document.body.scrollWidth'),width)
 assert.deepEqual(errors,[])
 console.log('Country, texts, selection and regional links passed',width)
 await p.close()
}
;(async()=>{
 const b=await launchAtlasBrowser()
 try{
 for(const [w,h] of [[1366,800],[390,844],[728,565],[360,668]])await check(b,w,h)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
