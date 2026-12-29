// A separate viewport keeps the original Taihu comparison and camera intact.
function journeyMap(){
 const host=$('#journey'),area=$('#gazMap'),land=$('#gazTerrain'),pins=$('#gazPins')
 // A label can be omitted at small scales. Every row still locates its own stop.
 const cue=document.createElement('div')
 cue.id='stopCue';cue.hidden=true;area.append(cue)
 function hoverStop(event){
  const reading=model?.kind==='reading'
  if(!view||(!reading&&model?.kind!=='today'))return
  const button=event.target.closest('.stopRows button, .sibling, .gazPin[data-open], .bookLine[data-town]')
  const town=button?.dataset.town
  const stop=button&&model.points.find(p=>town?p.name===town:p.key===button.dataset.open)
  const off=event.type==='pointerout'||event.type==='focusout'
  if(stop&&reading){
   for(const row of $$('.bookLine[data-town]'))if(row.dataset.town===stop.name)row.classList.toggle('lit',!off)
  }else if(stop){
   const row=$('.stopRows [data-open="'+stop.key+'"],.sibling[data-open="'+stop.key+'"]')
   row?.classList.toggle('lit',!off)
  }
  cue.hidden=true
  if(!stop||off||model.focus===stop)return
  const [x,y]=project(stop)
  if(x<0||y<0||x>w||y>h)return
  cue.textContent=reading?stop.name+' · '+stop.items.length+' 则':model.stores?stop.name:stop.city+' · '+stop.food
  cue.hidden=false
  cue.style.setProperty('--side',clamp(x-cue.offsetWidth/2,5,w-cue.offsetWidth-5)-x+'px')
  cue.classList.toggle('below',y<56)
  put(cue,x,y)
 }
 for(const event of ['pointerover','pointerout','focusin','focusout'])book.addEventListener(event,hoverStop)
 const geography=[
  ['北京',116.39,39.91],['成都',104.06,30.66],['广州',113.26,23.13],['武汉',114.3,30.57],
  ['上海',121.47,31.23],['西安',108.94,34.26],['南京',118.79,32.06],['杭州',120.16,30.25],
  ['福州',119.3,26.08],['长沙',112.94,28.2],['南昌',115.86,28.68],['郑州',113.63,34.75],
  ['济南',117.01,36.67],['合肥',117.27,31.86],['太原',112.55,37.87],['重庆',106.55,29.56],
  ['徐州',117.18,34.26],['宁波',121.55,29.87],['苏州',120.62,31.3],['扬州',119.42,32.39],
  ['湖州',120.09,30.87],['嘉兴',120.75,30.76],['无锡',120.3,31.57],['常州',119.97,31.78],
  ['绍兴',120.58,30],['芜湖',118.38,31.33],['南通',120.86,32.02],['镇江',119.45,32.2],
  ['金华',119.65,29.08],['温州',120.65,28],['泉州',118.59,24.91],['淮安',119.02,33.59]
 ].map(([name,lon,lat])=>({name,lon,lat}))
 const waterNames=[['太湖',120.18,31.14],['鄱阳湖',116.25,29.15],['洞庭湖',112.93,29.24],['黄海',123.5,34.4],['东海',123.6,29],['杭州湾',121.52,30.37],['洪泽湖',118.54,33.3],['巢湖',117.51,31.61]]
 let view,model=null,w,h,cameraFrame=0,requested=0
 const project=({lon,lat})=>[w/2+(lon-view.x)*view.s*factor,h/2+(view.y-lat)*view.s]
 function cap(v){
  const s=clamp(v.s,Math.max(4,w/76,h/53),26000),x=w/(2*factor*s),y=h/(2*s)
  return {x:clamp(v.x,56+x,155-x),y:clamp(v.y,-8+y,63-y),s}
 }
 function draw(){
  if(!model||!w||!h||host.hidden||!view)return
  cue.hidden=true
  const ratio=Math.min(2.5,window.devicePixelRatio||1.5),ctx=land.getContext('2d')
  if(land.width!==Math.round(w*ratio)||land.height!==Math.round(h*ratio)){
   land.width=Math.round(w*ratio);land.height=Math.round(h*ratio)
  }
  const {x,y,s}=view
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.fillStyle='#faf9f2';ctx.fillRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2,h/2)
  ctx.scale(s,s)
  ctx.translate((120-x)*factor,y-31.5)
  ctx.lineCap='round';ctx.lineJoin='round'
  const stroke=(path,c,pen)=>{ctx.lineWidth=pen/s;ctx.strokeStyle=c;ctx.stroke(path)}
  atlasBase(ctx,stroke,view,s,w,h,true)
  ctx.restore()
  const streets=citySurvey.ink(ctx,view,w,h)
  const step=[.01,.02,.05,.1,.25,.5,1,2,5,10,20].find(n=>n*s>104)||20
  ctx.strokeStyle='#766d574f';ctx.fillStyle='#606458';ctx.lineWidth=.56;ctx.setLineDash([1.5,5])
  ctx.font='italic 10.5px Georgia,serif'
  ctx.save()
  ctx.shadowColor='#faf9f2';ctx.shadowBlur=3*ratio
  ctx.beginPath()
  for(let i=Math.ceil((x-w/(2*factor*s))/step)*step;i<=x+w/(2*factor*s);i+=step){
   const u=project({lon:i,lat:y})[0]
   ctx.moveTo(u,0);ctx.lineTo(u,h)
   if(u>(model.foot?172:28)&&u<w-55&&h>168)ctx.fillText(+i.toFixed(3)+'° E',u+3,14)
  }
  for(let i=Math.ceil((y-h/(2*s))/step)*step;i<y+h/(2*s);i+=step){
   const v=project({lon:x,lat:i})[1]
   ctx.moveTo(0,v);ctx.lineTo(w,v)
   if(v>24&&v<h-42&&h>168)ctx.fillText(+i.toFixed(3)+'° N',5,v-4)
  }
  ctx.restore()
  ctx.stroke();ctx.setLineDash([])
  const dist=[.1,.2,.5,1,2,5,10,20,25,50,100,200,500,1000].filter(d=>d*s/111<Math.min(w*.19,92)).at(-1)||1
  $('#gazScale').innerHTML=`<i style="width:${s*dist/111}px"></i>${dist<1?(dist*1000)+" m":dist+" km"}`
  placeLabels(ctx,streets)
 }
 function placeLabels(ctx,streets){
  const mini=h<200
  const occupied=[[0,h-30,w*.22+42,h],[w-48,h-(mini?101:127),w,h],[0,0,model.foot?146:48,model.foot?34:mini?4:74]]
  const overlap=([l,t,r,b])=>l<4||t<(mini?3:15)||r>w-3||b>h-3||occupied.some(([a,c,d,e])=>l<d&&t<e&&r>a&&b>c)
  let html=''
  function label(p,active=false,context=false){
   const [x,y]=project(p)
   if(x<4||x>w-4||y<3||y>h-4)return
   const grouped=model.group?.includes(p)
   if(!active&&!grouped&&occupied.some(([l,t,r,b])=>x>l-3&&x<r+3&&y>t-3&&y<b+3))return
   const txt=model.stores&&!context?p.shortName:p.kind==='stop'&&!context&&!grouped&&view.s>760?p.shortName:(grouped&&p.terms)?p.terms[0]:(p.brand&&grouped?p.brand.brand:p.label||p.name)
   const num=model.stores&&!context?String(p.ordinal).padStart(2,'0'):p.num&&w>=470?String(p.num).padStart(2,'0'):''
   const font=model.stores&&!context?(active?(mini?14:17):(mini?12:14)):(active?(mini?17:w>495?23:20):context?(mini?11:13):mini?13:w>495?16:14)
   const width=txt.length*font*1.12+5+(num?17:0),height=font+9
   let at
   const offsets=[[x+11,y-height/2],[x-10-width,y-height/2],[x-width/2,y-10-height],[x-width/2,y+10]]
   if(grouped){
    for(let radius=18;radius<=165;radius+=11){
     for(let i=0;i<12;i++){
      const theta=Math.PI*i/6
      offsets.push([x+(radius+width/2)*Math.cos(theta)-width/2,y+(radius+height/2)*Math.sin(theta)-height/2])
     }
    }
   }
   for(const [u,v] of offsets){
    const box=[u-2,v-2,u+width+1,v+height]
    if(!overlap(box)&&(!grouped||!model.group.some(other=>{
     const [xx,yy]=project(other)
     return xx>u-7&&xx<u+width+6&&yy>v-6&&yy<v+height+6
    }))){
     at=[u,v];occupied.push(box);break
    }
   }
   if(!at&&(model.stores||grouped&&p.kind==='stop')&&!context){
    const k='data-open="'+p.key+'"'
    html+=`<button class="gazPin miniPin${active?' focus':''}" aria-label="${p.name}" style="left:${x-8}px;top:${y-8}px" ${k}><i></i></button>`
    occupied.push([x-9,y-9,x+9,y+9])
    return
   }
   if(!at){
    if(!context&&!overlap([x-3,y-3,x+3,y+3])){
      ctx.fillStyle='#7b7968';ctx.fillRect(x-1.4,y-1.4,2.8,2.8)
    }
    return
   }
   if(grouped){
    const endX=clamp(x,at[0],at[0]+width-4),endY=clamp(y,at[1]+4,at[1]+height-4)
    if(Math.hypot(endX-x,endY-y)>14){
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,endY)
     ctx.strokeStyle=active?'#a13b29':'#6e7062';ctx.lineWidth=.8;ctx.stroke()
    }
   }
   occupied.push([x-10,y-10,x+10,y+10])
   const k=p.key?'data-open="'+p.key+'"':'data-loc="'+p.id+'"'
   const tag=context?'span':'button'
   html+=`<${tag} class="gazPin${active?' focus':''}${context?' scenery':''}" style="left:${x-8}px;top:${y-8}px;font-size:${font}px" ${context?'':k}><i></i><b style="left:${at[0]-x+8}px;top:${at[1]-y+8}px;height:${height}px">${txt}${num?`<sup>${num}</sup>`:""}</b></${tag}>`
  }
  if(model.focus)label(model.focus,true)
  for(const item of model.group||model.points)if(item!==model.focus)label(item)
  if(model.stores)for(const p of model.points)if(!model.group?.includes(p)&&p!==model.focus)label(p)
  for(const [name,lon,lat] of waterNames){
    const [x,y]=project({lon,lat})
    if(view.s<83||overlap([x-22,y-10,x+22,y+11]))continue
    occupied.push([x-22,y-10,x+22,y+11])
    html+=`<em style="left:${x}px;top:${y}px">${name}</em>`
  }
  if(view.s>40)for(const p of geography){
   if((model.group||model.points).some(o=>o.name===p.name||o.label===p.name||Math.hypot(o.lon-p.lon,o.lat-p.lat)*view.s<19))continue
   label(p,false,true)
  }
  if(streets.length)citySurvey.words(ctx,streets,occupied,w,h,view.s)
  pins.innerHTML=html
 }
 function stop(){cancelAnimationFrame(cameraFrame);cameraFrame=0}
 function moveTo(target,animate=false){
  stop()
  target=cap(target)
  if(!view||reduce.matches||!animate){view=target;draw();return}
  const start=performance.now(),origin=view
  const tick=now=>{
   const u=clamp((now-start)/395,0,1),t=1-(1-u)**3
   view=cap({x:origin.x+(target.x-origin.x)*t,y:origin.y+(target.y-origin.y)*t,s:origin.s+(target.s-origin.s)*t})
   draw()
   if(u<1)cameraFrame=requestAnimationFrame(tick)
  }
  cameraFrame=requestAnimationFrame(tick)
 }
 function fit(animate){
  if(!model||!w||!h)return
  const p=model.focus
  if(!model.points.length){moveTo({x:120,y:31.28,s:Math.min(w/3,h/2)},animate);return}
  if(model.stores){
   if(model.townOnly){
     const city=geography.find(t=>t.name===model.townOnly)
     if(city){moveTo({x:city.lon,y:city.lat,s:Math.min(w/.46,h/.28)},animate);return}
   }
   const region=model.group||model.points
   const spot=model.closeUp&&p||region.length===1&&region[0]
   if(spot){
    moveTo({x:spot.lon,y:spot.lat,s:Math.min(w/.058,h/.033)},animate)
   }else{
    const xs=region.map(m=>m.lon),ys=region.map(m=>m.lat)
    const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
    const s=Math.min((w-106)/(Math.max(...xs)-Math.min(...xs)||.01)/factor,Math.max(h-95,60)/(Math.max(...ys)-Math.min(...ys)||.01),7800)
    moveTo({x:cx+.01*w/s,y:cy+.025*h/s,s},animate)
   }
   return
  }
  if(p&&!model.group?.length){
   const scale=p.kind==='stop'&&!p.street?.approximate?Math.min(w/.123,h/.081):Math.min(w/2.45,h/1.68)
   const broad=/区域|大区|省|流域|地区/.test(p.scope)
   moveTo({x:p.lon,y:p.lat,s:broad?scale/3.4:scale},animate)
  }else{
   const region=model.group||model.points
   const xs=region.map(p=>p.lon),ys=region.map(p=>p.lat)
   const dx=Math.max(...xs)-Math.min(...xs),dy=Math.max(...ys)-Math.min(...ys)
   const city=model.kind==='today'&&dx<.52&&dy<.3
   moveTo({x:Math.min(...xs)+dx/2,y:Math.min(...ys)+dy/2,s:Math.min((w-90)/(Math.max(dx,city?.045:.3)*factor),Math.max(40,h-72)/Math.max(dy,city?.041:.4),city?8600:260)},animate)
  }
 }
 function resize(){
  if(!model)return
  const width=area.clientWidth,height=area.clientHeight
  if(!width||!height||width===w&&height===h)return
  w=width;h=height;fit(false)
 }
 new ResizeObserver(resize).observe(area)
 function zoom(f,x=w/2,y=h/2){
  const target=cap({...view,s:view.s*f})
  const ds=1/view.s-1/target.s
  moveTo({...target,x:view.x+(x-w/2)*ds/factor,y:view.y-(y-h/2)*ds})
 }
 function show(next){
  const animate=!!model&&model.kind===next.kind&&model.stores===next.stores&&(!next.stores||model.focus?.city===next.focus?.city)
  model=next;host.hidden=false;book.classList.add('withGaz')
  $('#gazHead').innerHTML=next.header
  $('#gazText').innerHTML=next.caption
  $('#gazText').hidden=!next.caption
  host.dataset.kind=next.kind
  $('#townHint').innerHTML=next.foot||''
  host.classList.toggle('shopMap',!!next.stores)
  w=area.clientWidth;h=area.clientHeight
  fit(animate)
 }
 function hide(){
  if(!model)return
  stop();model=null;host.hidden=true;book.classList.remove('withGaz')
  pins.replaceChildren();$('#gazHead').replaceChildren();$('#gazText').replaceChildren()
 }
 const pointers=new Map()
 let pan,dragged=false
 function gesture(){
  const [a,b]=pointers.values()
  if(!a)return null
  const rect=area.getBoundingClientRect()
  return {x:(b?(a[0]+b[0])/2:a[0])-rect.left,y:(b?(a[1]+b[1])/2:a[1])-rect.top,d:b?Math.hypot(b[0]-a[0],b[1]-a[1]):0,v:view}
 }
 area.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('.gazTools'))return
  if(!pointers.size)dragged=false
  stop()
  pointers.set(e.pointerId,[e.clientX,e.clientY]);pan=gesture()
 }
 area.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!pan)return
  pointers.set(e.pointerId,[e.clientX,e.clientY]);const now=gesture()
  if(!dragged&&Math.abs(now.x-pan.x)+Math.abs(now.y-pan.y)<4&&Math.abs(now.d-pan.d)<3)return
  dragged=true
  if(area.hasPointerCapture(e.pointerId)===false)area.setPointerCapture(e.pointerId)
  const s=cap({...pan.v,s:pan.v.s*(pan.d?now.d/pan.d:1)}).s
  view=cap({s,x:pan.v.x+((pan.x-w/2)/pan.v.s-(now.x-w/2)/s)/factor,y:pan.v.y-(pan.y-h/2)/pan.v.s+(now.y-h/2)/s})
  if(!requested)requested=requestAnimationFrame(()=>{requested=0;draw()})
 }
 function release(e){pointers.delete(e.pointerId);pan=gesture()}
 window.addEventListener('pointerup',release)
 window.addEventListener('pointercancel',release)
 area.addEventListener('wheel',e=>{
  e.preventDefault()
  const rect=area.getBoundingClientRect()
  zoom(Math.exp(clamp(-e.deltaY*.002,-.46,.46)),e.clientX-rect.left,e.clientY-rect.top)
 },{passive:false})
 area.addEventListener('click',e=>{
  const tool=e.target.closest('[data-gaz]')
  if(tool){
   const k=tool.dataset.gaz
   if(k==='reset')fit(true)
   else zoom(k==='plus'?1.55:.65)
   e.stopPropagation()
  }else if(dragged&&e.detail){e.stopPropagation();dragged=false}
 })
 return {show,hide}
}
