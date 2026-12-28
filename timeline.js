// 极简年代细条、多地作者静默虚线与招牌沿革年表。
// 正文与沿革全部直接取自 window.AFAR / WEST / EAST / VENDORS。
(() => {
 const ERA_LIST = ['西晋', '唐', '北宋', '南宋', '明', '清', '现代', '当代']
 function canonicalEra(era) {
  if (!era) return '当代'
  if (era === '晚明旧事') return '明'
  if (era === '清初') return '清'
  return ERA_LIST.includes(era) ? era : '当代'
 }
 function eraMatches(era, target) {
  if (era === target) return true
  if (target === '明' && era === '晚明旧事') return true
  if (target === '清' && era === '清初') return true
  return false
 }

 // 与 selection.js 中的 trails 保持一致，供原生「人物▾」连线与单行停靠条共用
 const AUTHOR_ORDERS = {
  '苏轼': [['huishan', '惠山试泉'], ['lu', '吴江鲈鱼'], ['huangzhou', '黄州鱼笋'], ['bsMei','眉州元修菜'], ['bsFu','涪州贡荔'], ['huizhou', '惠州荔枝'], ['lnDanzhou','儋州炙蚝']],
  '杜甫': [['changan', '长安驼峰'], ['chengdu', '成都旧醅'], ['bsRong','戎州春酒'], ['bsKui','夔州园柑']],
  '白居易': [['guzhu','顾渚茶宴'],['bsMeng','蒙山故旧茶'],['bsZhong','忠州鲜荔']],
  '孟元老': ['bjzhu','bjmei','bianjing','bjxiang','bjcao','bjliang','bjjin'].map(id=>[id,dict[id].place+dict[id].title]),
  '屈大均': [['lnShunde','顺德鲥鱼'],['lnZengcheng','增城人面子']],
  '袁枚': [['yinyu', '太湖银鱼'], ['crab', '自剥河蟹']]
 }

 // 十家招牌沿革在 1848—2026 分段轴上的位置与史料边界提示
 const BRAND_META = [
  {
   id: 'louwai', key: 'visit-louwai', short: '楼外楼',
   points: [
    { x: 1, kind: 'milestone', caveat: '食品公司另辖四十余家直营零售店，不计入酒楼堂食数。' },
    { x: 42, kind: 'milestone' },
    { x: 48, kind: 'move' },
    { x: 67, kind: 'move', caveat: '路名与门牌由 29 号变 30 号，并非二次迁址；与 1958 年迁址分开记录。' },
    { x: 77, kind: 'milestone' },
    { x: 93, kind: 'new' }
   ]
  },
  {
   id: 'aozao', key: 'visit-aozao', short: '奥灶馆',
   points: [
    { x: 8, kind: 'milestone' },
    { x: 43, kind: 'move', caveat: '两说并存：老字号数字博物馆两处分别记迁址于 1956 与 1959 年，本卷保守记作「1950年代」。' },
    { x: 63, kind: 'milestone' },
    { x: 77, kind: 'milestone' },
    { x: 85, kind: 'new' },
    { x: 92, kind: 'new', caveat: '2026.09 集团答复共 15 家（直营 6 / 加盟 9）；旧名录另有 7 处营业待核。' },
    { x: 96, kind: 'new' },
    { x: 99.5, kind: 'new' }
   ]
  },
  {
   id: 'fuchun', key: 'visit-fuchun', short: '富春茶社',
   points: [
    { x: 14, kind: 'milestone' },
    { x: 22, kind: 'move' },
    { x: 28, kind: 'milestone' },
    { x: 34, kind: 'milestone' },
    { x: 75, kind: 'milestone' },
    { x: 89, kind: 'milestone' },
    { x: 99, kind: 'new', caveat: '《扬州日报》2024 记主城区 6 家；2025 报道跨省 6 直营 / 20 余加盟，口径不同。' }
   ]
  },
  {
   id: 'xibei', key: 'venue', short: '裕兴记',
   points: [
    { x: 40, kind: 'move' },
    { x: 77, kind: 'new' },
    { x: 82, kind: 'move' },
    { x: 87, kind: 'milestone' },
    { x: 94, kind: 'new', caveat: '同名店直营/加盟关系待核；山塘街店有暂停营业提示，未列入。' }
   ]
  },
  {
   id: 'lianhu', key: 'visit-lianhu', short: '莲湖糕团',
   points: [
    { x: 30, kind: 'milestone', caveat: '早年记录没有确切纪年，图上只按事件先后排列。' },
    { x: 51, kind: 'move' },
    { x: 56, kind: 'milestone' },
    { x: 64, kind: 'move', caveat: '高德与携程记贡院西街 24 号，另有报道写 26 号，到店请认店招。' },
    { x: 85, kind: 'milestone' }
   ]
  },
  {
   id: 'xingfu', key: 'visit-xingfu', short: '兴福面馆',
   points: [
    { x: 60, kind: 'milestone' },
    { x: 88, kind: 'milestone' },
    { x: 92, kind: 'move', caveat: '确切更名年份未详；门店版已改用面馆本身坐标（寺路街 146 号）。' }
   ]
  },
  {id:'lnTao',key:'visit-lnTao',short:'陶陶居',
   points:[{x:11},{x:29},{x:84,kind:'new'},{x:90},{x:95,caveat:'总店修缮后重开，未另计为分店。'}]},
  {id:'bjfirst',key:'visit-bjfirst',short:'第一楼',
   points:[{x:26},{x:31,kind:'move'},{x:41,kind:'move'},{x:45,kind:'move'},{x:57,kind:'move'},{x:64,kind:'move'},{x:68},{x:72},{x:78,kind:'new',caveat:'金明广场店今况待核，只列沿革。'},{x:83,kind:'new'},{x:89,kind:'new'}]},
  {id:'bsPan',key:'visit-bsPan',short:'盘飧市',
   points:[{x:28},{x:66},{x:76},{x:80}]},
  {id:'bsDong',key:'visit-bsDong',short:'眉州东坡',
   points:[{x:69},{x:95},{x:99.5,caveat:'本册列眉山两店。两处的开业年份待考。'}]}
 ]
 function getChronicleBrands() {
  return BRAND_META.map(meta => {
   const v = window.VENDORS[meta.id]
   const years = v?.years || []
   const events = years.map(([year, desc], idx) => {
    const p = meta.points[idx] || { x: Math.min(98, Math.round((idx + 1) * (90 / Math.max(1, years.length)))), kind: 'milestone' }
    return { idx, year, desc, kind:'milestone', ...p }
   })
   return {
    ...meta,
    name: v?.brand || meta.short,
    scope: v?.scope || '',
    events
   }
  })
 }

 function orderForFilter(){
  if(filter?.key==='course')return courseReadings(filter.value).map(d=>[d.id,d.place+d.title])
  if(filter?.key==='who')return AUTHOR_ORDERS[filter.value]
 }
 // The ribbon, map and page arrows follow the same editorial sequence.
 window.trailReadings=()=>orderForFilter()?.map(([id])=>dict[id])
 window.authorTrailOverlay = function authorTrailOverlay() {
  if (fixed || !['who','course'].includes(filter?.key)) return ''
  const ordered = visible()
  if (ordered.length < 2) return ''
  let svg = ''
  for (let i = 0; i < ordered.length - 1; i++) {
   const c1 = mapPoint(ordered[i]), c2 = mapPoint(ordered[i + 1])
   if (c1.key === c2.key) continue
   const [x, y] = c1.pt, [u, v] = c2.pt
   const bend = i % 2 ? -0.15 : 0.15
   svg += `<path stroke="#9e3927" stroke-opacity=".72" stroke-dasharray="2 5" stroke-width="1.2" fill="none" d="M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + u) / 2 + (v - y) * bend).toFixed(1)} ${((y + v) / 2 - (u - x) * bend).toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}"/>`
  }
  return svg
 }

 window.eraMatches = eraMatches
 window.canonicalEra = canonicalEra
 window.getChronicleBrands = getChronicleBrands

 window.renderChronicleSection = function renderChronicleSection(state) {
  const brands = getChronicleBrands()
  const filter = state.filter || 'all'
  const brand = brands.find(b => b.id === state.brandId) || brands[1]
  let evIdx = Math.max(0, Math.min(brand.events.length - 1, state.eventIdx ?? 0))
  if (filter !== 'all' && brand.events[evIdx]?.kind !== filter) {
   const hit = brand.events.findIndex(e => e.kind === filter)
   if (hit >= 0) evIdx = hit
  }
  const ev = brand.events[evIdx]
  const prevEv = evIdx > 0 ? brand.events[evIdx - 1] : null
  const nextEv = evIdx < brand.events.length - 1 ? brand.events[evIdx + 1] : null

  return `<div class="chrWrap">
   <div class="chrSub">
    <div class="chrFilters" role="group" aria-label="沿革筛选">
     <button data-chr-filter="all" aria-pressed="${filter === 'all'}">全部 ${brands.length} 家</button>
     <button data-chr-filter="move" aria-pressed="${filter === 'move'}">迁址与更名</button>
     <button data-chr-filter="new" aria-pressed="${filter === 'new'}">近年新店</button>
    </div>
    <div class="chrLegend" aria-hidden="true">
     <span><i style="background:var(--red)"></i>迁址/更名</span>
     <span><i style="background:#365f5c"></i>近年新店</span>
    </div>
   </div>
   <div class="chrMatrix">
    <div class="chrAxis">
     <span class="chrAxisSpacer">招牌</span>
     <div class="chrAxisTicks">
      <span style="left:0%">1848</span>
      <span style="left:21%">1910s</span>
      <span style="left:43%">1956</span>
      <span style="left:62%">1986</span>
      <span style="left:80%">2011</span>
      <span style="left:100%">2026</span>
     </div>
    </div>
    <div class="chrTracks">
     ${brands.map(b => {
      const activeRow = b.id === brand.id
      return `<div class="chrRow${activeRow ? ' active' : ''}">
       <button class="chrBrand" data-chr-brand="${b.id}" aria-label="查看${b.name}沿革">${b.short}</button>
       <div class="chrRailWrap">
        <span class="chrRail" aria-hidden="true"></span>
        ${b.events.map(e => {
         const dim = filter !== 'all' && e.kind !== filter
         const pressed = activeRow && e.idx === ev.idx
         return `<button title="${e.year} · ${b.short}" class="chrDot kind-${e.kind}${dim ? ' dim' : ''}" style="left:${e.x}%" data-chr-dot="${e.idx}" data-chr-for="${b.id}" aria-pressed="${pressed}" aria-label="${b.name} ${e.year}"><i></i></button>`
        }).join('')}
       </div>
      </div>`
     }).join('')}
    </div>
    <small class="chrScale">年轴分段，密处错开。请以各条所注年月为准。</small>
   </div>
   <section class="chrDetail" aria-live="polite">
    <div class="chrDetailHead">
     <h3>${brand.name}<em>${ev.year}</em><small>${brand.scope.split('（')[0]}</small></h3>
     <button class="chrOpenStore" data-open="${brand.key}">去门店与街巷图${icon('arrow')}</button>
    </div>
    <p class="chrDetailDesc">${ev.desc}</p>
    ${ev.caveat ? `<p class="chrCaveat">${ev.caveat}</p>` : ''}
    <div class="chrPager">
     <button data-chr-step="prev" ${prevEv ? '' : 'disabled'}>${icon('prev')}${prevEv ? prevEv.year : '最早'}</button>
     <span>${evIdx + 1} / ${brand.events.length}</span>
     <button data-chr-step="next" ${nextEv ? '' : 'disabled'}>${nextEv ? nextEv.year : '最新'}${icon('next')}</button>
    </div>
   </section>
  </div>`
 }

 window.createEraRibbon = function createEraRibbon() {
  const el = $('#eraRibbon')
  const toggleBtn = $('#eraToggle')

  el.addEventListener('click', e => {
   const b = e.target.closest('button')
   if (!b) return
   const d = b.dataset
   if (d.erEra) {
    if (filter?.key === 'era' && canonicalEra(filter.value) === d.erEra) return
    setFilter('era', d.erEra)
   } else if (d.erShift != null) {
    const cur = canonicalEra(filter?.value)
    const i = Math.max(0, ERA_LIST.indexOf(cur))
    const next = ERA_LIST[(i + Number(d.erShift) + ERA_LIST.length) % ERA_LIST.length]
    setFilter('era', next)
   } else if (d.erStop) {
    const target = dict[d.erStop]
    const vIdx = Math.max(0, target.voices.findIndex(v => v.who === filter?.value))
    if(mobile()){sheet(false);size()}
    select(target, vIdx, false)
    if(target.region&&folded(target))resetView(target.region)
    else if(!target.region)move(target.lon,target.lat,readingZoom())
   }
  })

  function isActive() {
   return !fixed && (filter?.key === 'era' || !!orderForFilter())
  }

  function sync() {
   const wasHidden = el.hidden
   const eraMode = !fixed && filter?.key === 'era'
   const authorMode = !fixed && !!orderForFilter()

   toggleBtn?.setAttribute('aria-pressed', String(eraMode))
   toggleBtn?.setAttribute('aria-label', eraMode ? '收起年代细条' : '按年代读图')

   if (eraMode) {
    const active = canonicalEra(filter.value)
    el.hidden = false
    el.innerHTML = `<div class="erList" role="group" aria-label="朝代">
     ${ERA_LIST.map(era => `<button data-er-era="${era}" aria-pressed="${era === active}">${era}</button>`).join('')}
    </div>
    <div class="erTools">
     <button data-er-shift="-1" aria-label="上一朝代">${icon('prev')}</button>
     <button data-er-shift="1" aria-label="下一朝代">${icon('next')}</button>
     <button data-act="clear" aria-label="收起年代细条">${icon('exit')}</button>
    </div>`
   } else if (authorMode) {
    const who = filter.value
    const stops = orderForFilter()
    el.hidden = false
    el.innerHTML = `<span class="erLead">${who}</span>
    <div class="erList" role="group" aria-label="${who} · 作品对读顺序">
     ${stops.map(([id, label]) => `<button data-er-stop="${id}" aria-pressed="${current.id === id}">${label}</button>`).join('')}
    </div>
    <div class="erTools">
     <button data-act="clear" aria-label="清除连读筛选">${icon('exit')}</button>
    </div>`
   } else {
    el.hidden = true
    el.innerHTML = ''
   }

   const picked=el.querySelector('.erList [aria-pressed=true]')
   if(picked){
    const rail=picked.parentElement
    rail.scrollLeft=picked.offsetLeft-rail.offsetLeft+(picked.offsetWidth-rail.clientWidth)/2
   }
   if (W && el.hidden !== wasHidden) size()
  }

  function toggle() {
   if (!fixed && filter?.key === 'era') {
    setFilter()
   } else {
    setFilter('era', canonicalEra(current.voices[voice].era))
   }
  }

  return { sync, toggle, isActive }
 }
})()
