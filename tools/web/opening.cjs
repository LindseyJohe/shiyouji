// Run only when re-cutting the font. Public builds use the checked-in subsets.
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const launch=require('../atlas-browser.cjs')
;(async()=>{
 const browser=await launch()
 try{
  const page=await browser.newPage({viewport:{width:1366,height:800},offline:true,reducedMotion:'reduce'})
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  await page.evaluate(()=>document.fonts.ready)
  // Labels are measured before they are hidden. Include every name and the
  // first leaf, and reserve the loading and network messages for slow links.
  const text=await page.locator('#folio').textContent()
  if(!text.includes('姑苏蟹宴')||!text.includes('乌鲁木齐'))throw Error('Missing initial text')
  const originals=await page.locator('.poem-slip').evaluateAll(nodes=>nodes.map(el=>el.dataset.line).join(''))
  process.stdout.write(text+originals+'\n')
  // Isolate navigation text from the much larger body font. Include labels
  // that may appear only after laying out a narrow or tall reading map.
  await page.evaluate(()=>desk.open('shelf'))
  const menu=await page.evaluate(()=>[
   document.querySelector('#folio').textContent,
   ...[...PROSE_NOTES,...HEARTH_BOOKS,...TASTE_NOTES,...FILM_NOTES,...HEARTH_FILMS].map(n=>n.place)
  ].join(''))
  process.stdout.write('\f'+menu+'\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
