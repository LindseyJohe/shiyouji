// Retest the timeline introduced in v0.8: native author trails, 1-line era ribbon (no duplicate #filter pill, no accidental toggle-off), and above-the-fold diamond chronicle.
const launchAtlasBrowser=require('./atlas-browser.cjs')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const url = pathToFileURL(process.argv[2] || 'output/食游记·书影版.html').href

async function check(browser, width, height) {
 const touch = width < 690
 const p = await launchAtlasBrowser.offlinePage(browser,{ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })
 const errors = []
 p.setDefaultTimeout(6000)
 p.on('pageerror', e => errors.push(e.message))
 p.on('request', r => { if (/^https?:/.test(r.url())) errors.push('external ' + r.url()) })
 const settle = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
 async function tap(s) {
  const el = p.locator(s).first()
  await (touch ? el.tap() : el.click())
  await settle()
 }

 await p.goto(url)
 await p.evaluate(() => document.fonts.ready)

 // 1. Default load stays completely pure (ribbon hidden, zero overflow, zero bloat)
 assert.equal(await p.locator('#eraRibbon').isHidden(), true)
 assert.equal(await p.locator('input[type="range"]').count(), 0)
 assert.equal(await p.evaluate(() => document.body.scrollWidth), width)

 // 2. Native 人物 -> 苏轼 draws multi-stop dashed arcs, shows 1-line author ribbon, and hides duplicate top #filter pill
 await tap('[data-menu="who"]')
 await tap('#drawer [data-v="苏轼"]')
 assert.equal(await p.locator('#eraRibbon').isVisible(), true)
 assert.equal(await p.evaluate(() => $('#filter').innerHTML), '', 'duplicate top #filter hidden while author ribbon open')
 assert((await p.locator('#eraRibbon').evaluate(el => el.offsetHeight)) <= 42, 'author ribbon single line')
 assert((await p.locator('#links path[stroke-dasharray="2 5"]').count()) >= 2, 'sushi multi-stop dashed arcs')
 await tap('#eraRibbon [data-er-stop="huangzhou"]')
 assert.equal(await p.evaluate(() => current.id), 'huangzhou')
 assert.equal(await p.evaluate(() => filter?.value), '苏轼')
 await tap('#eraRibbon [data-act="clear"]')
 assert.equal(await p.locator('#eraRibbon').isHidden(), true)

 // 3. Quiet 年代 toggle opens single-line hairline ribbon, hides duplicate #filter pill, and tapping active era does NOT close ribbon
 await tap('#eraToggle')
 assert.equal(await p.locator('#eraRibbon').isVisible(), true)
 assert.equal(await p.evaluate(() => $('#filter').innerHTML), '', 'duplicate top #filter hidden while era ribbon open')
 assert((await p.locator('#eraRibbon').evaluate(el => el.offsetHeight)) <= 42, 'era ribbon single line')
 assert.equal(await p.evaluate(() => document.body.scrollWidth), width)
 await tap('#eraRibbon [data-er-era="唐"]')
 assert.equal(await p.evaluate(() => current.voices[voice].era), '唐')
 await tap('#eraRibbon [data-er-era="唐"]')
 assert.equal(await p.locator('#eraRibbon').isVisible(), true, 'tapping active era does not close ribbon')
 assert.equal(await p.evaluate(() => filter?.value), '唐', 'active era stays selected')
 await tap('#eraRibbon [data-er-era="北宋"]')
 assert.equal(await p.evaluate(() => current.voices[voice].era), '北宋')
 await tap('#eraRibbon [data-er-era="明"]')
 assert.equal(await p.evaluate(() => visible().some(d => d.id === 'ling') && visible().some(d => d.id === 'crab')), true, '明 includes 晚明旧事')
 await tap('#eraRibbon [data-act="clear"]')
 assert.equal(await p.locator('#eraRibbon').isHidden(), true)

 // 4. 今日寻味 -> native 沿革年表 tab
 await tap('#todayLink')
 await tap('.nowChoices [data-pick="沿革年表"]')
 assert.equal(await p.locator('#gazPins [data-open]').count(), 10)
 assert.equal(await p.evaluate(() => $('#rPages').scrollWidth === $('#rPages').clientWidth), true, 'no horizontal overflow in chronicle')
 assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.chrFilters button[aria-pressed="true"]')).backgroundColor), 'rgba(0, 0, 0, 0)', 'no solid black filter button')

 // Above-the-fold check on 390x844 phone
 if (width === 390) {
  const fold = await p.evaluate(() => {
   const pages = $('#rPages').getBoundingClientRect()
   const head = document.querySelector('.chrDetailHead').getBoundingClientRect()
   const desc = document.querySelector('.chrDetailDesc').getBoundingClientRect()
   return { pagesBottom: pages.bottom, headTop: head.top, descTop: desc.top }
  })
  assert(fold.headTop < fold.pagesBottom - 20 && fold.descTop < fold.pagesBottom - 20, 'detail headline & text visible above the fold on 390px: ' + JSON.stringify(fold))
 }

 // Filters + exact archival caveats
 await tap('[data-chr-filter="move"]')
 await tap('[data-chr-filter="new"]')
 assert(await p.locator('.chrDot.kind-new[aria-pressed=true]').count())
 await tap('[data-chr-brand="bsPan"]')
 assert(await p.locator('[data-chr-filter="all"][aria-pressed=true]').count())
 await tap('[data-chr-filter="move"]')
 assert(await p.locator('.chrDot.kind-move[aria-pressed=true]').count())
 await tap('.chrDot[data-chr-for="bjfirst"][data-chr-dot="0"]')
 assert((await p.locator('.chrDetail').innerText()).includes('1922'))
 await tap('[data-chr-step="next"]')
 assert((await p.locator('.chrDetail').innerText()).includes('1930年代初'))
 await tap('[data-chr-filter="all"]')
 await tap('.chrDot[data-chr-for="aozao"][data-chr-dot="1"]')
 const aoText = await p.locator('.chrDetail').innerText()
 assert(aoText.includes('1956') && aoText.includes('1959'), 'aozao dual-date caveat')
 await tap('.chrDot[data-chr-for="louwai"][data-chr-dot="3"]')
 const lwlText = await p.locator('.chrDetail').innerText()
 assert(lwlText.includes('门牌') && lwlText.includes('并非二次迁址'), 'louwai street-rename caveat')

 // Jump to store page & return to 沿革年表 via prior
 await tap('.chrDot[data-chr-for="aozao"][data-chr-dot="1"]')
 await tap('.chrOpenStore')
 assert((await p.locator('.venueEntry h2').innerText()).includes('奥灶馆'))
 await tap('#rFoot [data-r="prior"]')
 await p.waitForSelector('.chrMatrix')
 assert((await p.locator('.chrDetailHead h3').innerText()).includes('奥灶馆'))

 // Return cleanly to map
 await tap('#backToMap')
 assert.equal(await p.locator('a[href],audio,iframe,video').count(), 0)
 assert.deepEqual(errors, [])
 console.log(width, height, 'timeline pass')
 await p.close()
}

;(async () => {
 const b = await launchAtlasBrowser()
 try {
  for (const [w, h] of [[1366, 800], [728, 565], [390, 844], [360, 668]]) await check(b, w, h)
 } finally {
  await b.close()
 }
})().catch(e => { console.error(e); process.exitCode = 1 })
