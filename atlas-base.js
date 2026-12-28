// All three survey scales share the same geographic coordinates. Replace
// broad strokes with finer waters only inside the extent of each survey.
const atlasBase=(()=>{
 const nation=window.NATION_DATA,bookMap=window.BOOK_MAP
 const land=paths(nation.land),sea=new Path2D(land)
 sea.rect(-85,-35,133,60)
 const lakes=paths(nation.lakes),arteries=paths(nation.major,false),tributaries=paths(nation.rivers,false)
 const delta=bookMap.delta,wetlands=paths(delta.lakes),canals=paths(delta.rivers,false)
 const sheets=window.BASIN_DATA.map(d=>{
  const [l,n,r,s]=d.bounds,k=360/2**d.z/4096
  const origin=xy0([l,n])
  function trace(){
   const matrix=new DOMMatrix([factor*k,0,0,k,...origin])
   return d.water.map(data=>{const p=new Path2D();p.addPath(new Path2D(data),matrix);return p})
  }
  return {...d,l,n,r,s,trace,min:d.z===12?1080:d.z===10?130:38}
 })
 const relief=[nation.relief,...bookMap.relief,...sheets.map(d=>d.dem).filter(Boolean)]
 for(const d of relief)d.heights=Uint8Array.from(atob(d.data),x=>x.charCodeAt(0))
 const bounds=([l,t,r,b])=>{const p=new Path2D();p.rect(...xy0([l,t]),(r-l)*factor,t-b);return p}
 // A clipped polygon also contains the edge of its tile. Inset
 // the stroke mask by a pixel so that edge never becomes coastline.
 const region=bounds(delta.bounds),lake=bounds(window.HEIGHTS.bounds)
 function inner([l,t,r,b],p){
  const w=.94/(p*factor)
  return bounds([l+w,t-w,r-w,b+w])
 }
 const outside=path=>{const p=new Path2D(path);p.rect(-90,-50,175,120);return p}
 const mainland=outside(region),rim=outside(lake)
 function shade(ctx,view,p,w,h,active){
  const [west,north,east,south]=delta.bounds
  const dots=[new Path2D(),new Path2D(),new Path2D()]
  const step=p>45?3.45:3.15
  for(let y=0;y<h;y+=step){
   const lat=view.y+(h/2-y)/p
   if(lat<-9||lat>64)continue
   const available=active.filter(d=>d.dem&&lat<d.n&&lat>d.s)
   const merc=(1-Math.asinh(Math.tan(rad*lat))/Math.PI)/2
   for(let x=0;x<w;x+=step){
    const lon=view.x+(x-w/2)/(p*factor)
    const d=available.find(d=>lon>d.l&&lon<d.r)?.dem||(p>72&&lon>west&&lon<east&&lat<north&&lat>south?relief[2]:
     p>27&&lon>90&&lon<139&&lat<48&&lat>12?relief[1]:relief[0])
    const q=256/d.step,n=2**d.z
    const U=((lon+180)/360*n-d.x)*q,V=(merc*n-d.y)*q,u=U|0,v=V|0
    if(u<1||v<1||u>d.cols-3||v>d.rows-3)continue
    const at=v*d.cols+u,a=d.heights
    if(a[at]<18)continue
    const sample=i=>(a[i]*(1-U+u)+a[i+1]*(U-u))*(1-V+v)+(a[i+d.cols]*(1-U+u)+a[i+d.cols+1]*(U-u))*(V-v)
    const vx=sample(at-1)-sample(at+1),vy=sample(at-d.cols)-sample(at+d.cols),mag=Math.hypot(vx,vy)
    if(mag<3)continue
    const light=(vx*.6+vy*.8)/mag,seed=Math.imul((U*719|0)^(V*1217|0),1103515245)>>>0,r=(seed%2531)/2531
    // Fade the marks as a sampled elevation cell grows beyond a few strokes.
    const spacing=p*360*factor/(n*q),contrast=clamp(11/spacing,.04,1)
    if(r<1-(.72+light*.16)*contrast)continue
    const len=Math.min(5.4,1.8+mag*.092+r)*.9/mag/p
    const px=(lon-120)*factor+(r-.5)*step/p,py=31.5-lat+(seed%129/129-.5)*step/p
    const pen=dots[light<-.16?0:light>.48?2:1]
    pen.moveTo(px,py);pen.lineTo(px+vx*len,py+vy*len)
   }
  }
  ctx.lineWidth=.69/p
  dots.forEach((path,i)=>{ctx.strokeStyle=['#70665136','#60594253','#544f4368'][i];ctx.stroke(path)})
 }
 return (ctx,stroke,view,p,w,h,book=false)=>{
  const fine=!book&&p>236,regional=p>43
  const dx=w/(p*factor*2),dy=h/(p*2)
  const [l,t,r,b]=window.HEIGHTS.bounds
  if(fine&&view.x-dx>l&&view.x+dx<r&&view.y-dy>b&&view.y+dy<t)return true
  ctx.save()
  if(fine)ctx.clip(rim,'evenodd')
  const active=sheets.filter(d=>p>d.min&&view.x+dx>d.l&&view.x-dx<d.r&&view.y+dy>d.s&&view.y-dy<d.n)
  if(layers.relief&&p<2200)shade(ctx,view,p,w,h,active)
  if(layers.water)citySurvey.clipFiner(ctx,view,p,w,h)
  for(let j=0;j<active.length;j++){
   const d=active[j]
   if(!layers.water)continue
   if(!d.ink)d.ink=d.trace()
   const [waterways,rivers,ocean]=d.ink
   ctx.save()
   ctx.clip(inner(d.bounds,p))
   for(const inset of active.slice(j+1))ctx.clip(outside(bounds(inset.bounds)),'evenodd')
   if(d.water[2]){
    ctx.save();ctx.clip(ocean,'evenodd')
    const waves=new Path2D(),x=(view.x-120)*factor-w/(2*p),y=31.5-view.y-h/(2*p)
    for(let i=0;i<h;i+=3.85){waves.moveTo(x,y+i/p);waves.lineTo(x+w/p,y+i/p)}
    stroke(waves,'#72898142',.45);ctx.restore()
    stroke(ocean,'#48706aa6',.95)
   }
   ctx.fillStyle='#87a6a021';ctx.fill(waterways,'evenodd')
   stroke(waterways,p<200?'#517971a1':'#4b756ec9',p<180?.56:.89)
   stroke(rivers,p<180?'#4d756daa':'#557f75cc',p<180?.72:1.02)
   ctx.restore()
  }
  if(layers.water)for(const d of active)ctx.clip(outside(bounds(d.bounds)),'evenodd')
  ctx.save()
  ctx.save()
  ctx.clip(sea,'evenodd')
  if(layers.water){
   const ocean=new Path2D()
   const x=(view.x-120)*factor-w/(2*p),y=31.5-view.y-h/(2*p)
   for(let i=0;i<h;i+=3.85){ocean.moveTo(x,y+i/p);ocean.lineTo(x+w/p,y+i/p)}
   stroke(ocean,'#72898142',.42)
   ;[13,8,4].forEach((v,i)=>stroke(land,['#647e750d','#647e7513','#647e7521'][i],v))
  }
  ctx.restore()
  stroke(land,'#466560c9',.93)
  if(regional)ctx.clip(mainland,'evenodd')
  if(layers.water){
   stroke(tributaries,'#57787299',p>30?.82:.55)
   stroke(arteries,'#426963e0',p>30?1.32:.98)
   ctx.fillStyle='#6b8a8030';ctx.fill(lakes,'evenodd');stroke(lakes,'#52756edd',.78)
  }
  ctx.restore()
  if(regional&&layers.water){
   ctx.clip(inner(delta.bounds,p));stroke(canals,'#64807a99',.71);stroke(wetlands,'#526d68cc',.76)
  }
  ctx.restore()
  return fine&&view.x+dx>l&&view.x-dx<r&&view.y+dy>b&&view.y-dy<t
 }
})()
