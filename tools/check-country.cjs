const launchAtlasBrowser=require('./atlas-browser.cjs')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(process.argv[2]||'output/食游记·书影版.html').href
async function check(b,width,height){
 const touch=width<690
 const p=await launchAtlasBrowser.offlinePage(b,{viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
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
 // A shadow follows the glyph. Paper on a line or its parent would also
 // hide the terrain between characters and below short bylines.
 async function checkPaper(){
   const issues=await p.evaluate(()=>{
     const lines=$$('#names .label>*,#country .poem-slip>*,#notes button>*,#imprint>*,#country .ridge,'+
       '#country .chapterSeal span,#country .toponym span,#legendText>*,#rule span,#gazPins em,.gazPin b,#gazScale,#townHint')
       .filter(el=>el.offsetWidth)
     const missing=lines.filter(el=>getComputedStyle(el).textShadow==='none')
     const groups=$$('#names .label,#country .poem-slip,#notes>div,#notes button,#imprint,#rule,#north')
     const blocks=[...lines,...groups].filter(el=>el.offsetWidth&&getComputedStyle(el,'::before').content!=='none')
     return [...missing,...blocks].map(el=>el.textContent)
   })
   assert.deepEqual(issues,[])
 }
 await checkPaper()
 if(width===1366){
   // Draw a slanted street label with a full-width space on clear paper.
   // A strip behind the whole label would also paint the middle of the gap.
   const street=await p.evaluate(()=>{
     const c=document.createElement('canvas')
     c.width=c.height=100
     const ctx=c.getContext('2d')
     citySurvey.words(ctx,[{name:'街　巷',px:50,py:50,kind:2,angle:30}],[],100,100,1600)
     const pixels=ctx.getImageData(0,0,100,100).data
     return [pixels.some((v,i)=>i%4===3&&v>200),ctx.getImageData(50,50,1,1).data[3]<30]
   })
   assert.deepEqual(street,[true,true])
   await click('.poem-slip[data-open="p-chengdu-0"]')
   assert.match(await p.locator('#rPages').innerText(),/盘飧市远无兼味/)
   await click('#backToMap')
   assert(await get('atNation()'))
 }
 assert.deepEqual(await get(`library.filter(d=>!d.region).filter(d=>{
   const r=d.dot.getBoundingClientRect()
   return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("button")!==d.dot
 }).map(d=>d.id)`),[])
 assert(await get('all.every(({d,i})=>!!decision(d,i)[1]&&themes[d.id].every(i=>dict[i]))'))
 assert(await get('AFAR.every(v=>v.work.lines.join("").includes(v.quote))'))
 await click('.lakeGroup');assert.equal(await get('state.z'),1)
 await checkPaper()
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
 await checkPaper()
 await click('.toponym:not(.vendor):visible')
 assert(await p.locator('#journey').isVisible())
 await checkPaper()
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
