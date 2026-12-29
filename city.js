// Reproject both scales for the main atlas and its independent reading desk.
// Every point is in geographic coordinates. Pixel widths are set per tile.
const citySurvey=(()=>{
 const lat=(n,y)=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))/rad
 const index=new Set(window.CITY_DATA.map(([z,i,j])=>z+'/'+i+'/'+j))
 const tiles=window.CITY_DATA.map(([z,i,j,d,names])=>{
  const count=2**z,top=lat(count,j)
  const edges=z===10?[[i-1,j],[i,j-1],[i+1,j],[i,j+1]].map(([x,y])=>!index.has(z+'/'+x+'/'+y)):[]
  return {z,edges,west:i*360/count-180,dx:360/count,top,dy:top-lat(count,j+1),d,names}
 })
 function covers(tile,view,s,w,h){
  return (tile.west-view.x)*factor*s<w/2&&(view.x-tile.west-tile.dx)*factor*s<w/2&&
    (view.y-tile.top)*s<h/2&&(tile.top-tile.dy-view.y)*s<h/2
 }
 function clipFiner(ctx,view,s,w,h,screen=false){
  if(s<(screen?1560:478))return
  const mask=new Path2D()
  if(screen)mask.rect(-1,-1,w+2,h+2)
  else mask.rect(-90,-50,175,120)
  for(const t of tiles){
   if(t.z!==(screen?12:10)||!covers(t,view,s,w,h))continue
   if(screen)mask.rect((t.west-view.x)*factor*s+w/2,(view.y-t.top)*s+h/2,t.dx*factor*s,t.dy*s)
   else mask.rect(...xy0([t.west,t.top]),t.dx*factor,t.dy)
  }
  ctx.clip(mask,'evenodd')
 }
 // Only soften the outer boundary of a survey. The joins between tiles
 // and the transition from the coarse survey to detailed streets stay crisp.
 const wash=document.createElement('canvas')
 function feather(ctx,sides){
  ctx.save()
  ctx.globalCompositeOperation='destination-out'
  for(const [x,y,w,h] of sides){
   const dx=w<0?w:0,dy=h<0?h:0
   const gradient=ctx.createLinearGradient(x,y,x+(Math.abs(w)<Math.abs(h)?w:0),y+(Math.abs(h)<=Math.abs(w)?h:0))
   gradient.addColorStop(0,'#000')
   gradient.addColorStop(1,'#0000')
   ctx.fillStyle=gradient
   ctx.fillRect(x+dx,y+dy,Math.abs(w),Math.abs(h))
  }
  ctx.restore()
 }
 function ink(target,view,w,h){
  const {x,y,s}=view
  if(s<295)return []
  const tags=[],sides=[]
  const nearby=tiles.filter(tile=>(tile.z===10||s>=1560)&&covers(tile,view,s,w,h))
  for(const tile of nearby){
   if(tile.z===12)break
   const dw=tile.dx*factor*s,dh=tile.dy*s
   const l=(tile.west-x)*s*factor+w/2,t=(y-tile.top)*s+h/2
   const r=l+dw,b=t+dh,a=Math.min(94,dw*.27,dh*.27)
   const [west,north,east,south]=tile.edges
   if(west&&l>-a)sides.push([l,t,a,dh])
   if(north&&t>-a)sides.push([l,t,dw,a])
   if(east&&r<w+a)sides.push([r,t,-a,dh])
   if(south&&b<h+a)sides.push([l,b,dw,-a])
  }
  let ctx=target
  if(sides.length){
   if(wash.width!==target.canvas.width||wash.height!==target.canvas.height){
    wash.width=target.canvas.width;wash.height=target.canvas.height
   }
   ctx=wash.getContext('2d')
   ctx.setTransform(target.getTransform())
   ctx.clearRect(0,0,w,h)
   ctx.lineCap=target.lineCap;ctx.lineJoin=target.lineJoin
  }
  ctx.save()
  clipFiner(ctx,view,s,w,h,true)
  let broad=true
  for(const tile of nearby){
   if(tile.z===12&&broad){
    ctx.restore();ctx.save();broad=false
   }
   const dw=tile.dx*factor*s,k=broad?clamp((s-295)/320,0,1):clamp((s-1120)/610,.6,1)
   const l=(tile.west-x)*s*factor+w/2,t=(y-tile.top)*s+h/2,dh=tile.dy*s
   if(!tile.paths)tile.paths=tile.d.map(d=>new Path2D(d))
   ctx.save()
   ctx.translate(l,t)
   ctx.beginPath();ctx.rect(0,0,dw,dh);ctx.clip()
   ctx.scale(dw/4096,dh/4096)
   const draw=(i,color,width,opacity=1)=>{
    ctx.lineWidth=width*4096/dw
    ctx.strokeStyle=color;ctx.globalAlpha=k*opacity
    ctx.stroke(tile.paths[i])
   }
   if(layers.water){
    // Clip the frame edge out of the stroke. Tile edges are not shorelines.
    if(tile.paths[4]){
     ctx.fillStyle='#87a6a0';ctx.globalAlpha=k*.16;ctx.fill(tile.paths[4],'evenodd')
     draw(4,'#557c73',.78,.73)
    }
    draw(3,'#6e9992',1.1,.7)
   }
   const weight=broad?clamp(s/2400,.42,.97):clamp(s/4200,.6,1.8)
   if(layers.roads){
   draw(0,'#827f70',.63*weight,.55)
   draw(1,'#6d6658',1.6*weight,.68)
   draw(1,'#faf8f1',.7*weight)
   ctx.setLineDash([2.4*4096/dw,3*4096/dw]);draw(2,'#716758',.86,.81)
   }
   ctx.restore()
   if(s<445)continue
   for(const [name,u,v,angle,kind,len] of tile.names){
    if(kind===1&&!layers.water||kind===0&&!layers.roads)continue
    const px=l+dw*u/4096,py=t+dh*v/4096
    if(px<7||py<10||px>w-7||py>h-10||kind===3&&s<4300||kind===0&&len*dw/4096<name.length*13)continue
    if(broad&&s>=1560&&tiles.some(other=>other.z===12&&covers(other,{x:x+(px-w/2)/(factor*s),y:y-(py-h/2)/s},s,0,0)))continue
    if(sides.some(([x,y,w,h])=>Math.abs(px-x-w/2)<Math.abs(w)/2&&Math.abs(py-y-h/2)<Math.abs(h)/2))continue
    tags.push({name,px,py,angle,kind,rank:kind===1?8000:kind===2?3500:kind===3?300:len})
   }
  }
  ctx.restore()
  if(sides.length){
   feather(ctx,sides)
   target.save()
   target.resetTransform()
   target.drawImage(wash,0,0)
   target.restore()
  }
  return tags.sort((a,b)=>b.rank-a.rank)
 }
 function words(ctx,tags,blocked,w,h,s){
  const seen=new Set()
  ctx.save()
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
  // The stroke turns with the street name. Canvas shadow blur uses device
  // pixels, so match the backing scale of the current map before rotating.
  ctx.strokeStyle='#faf9f3cd'
  ctx.shadowColor='#faf9f3'
  ctx.shadowBlur=2.6*ctx.getTransform().a
  const max=Math.max(5,w*h/(s>3600?12900:s>1300?21800:37400))
  for(const {name,px,py,angle,kind} of tags){
   if(seen.size>=max)break
   if(seen.has(name))continue
   const fs=kind===2?13:kind===1?12:11
   const len=name.length*fs+6,a=angle*rad
   const bw=(Math.abs(Math.cos(a))*len+Math.abs(Math.sin(a))*fs)/2+5
   const bh=(Math.abs(Math.sin(a))*len+Math.abs(Math.cos(a))*fs)/2+5
   const box=[px-bw,py-bh,px+bw,py+bh]
   if(box[0]<5||box[1]<16||box[2]>w-6||box[3]>h-10||blocked.some(b=>intersects(b,box,5)))continue
   blocked.push(box);seen.add(name)
   ctx.save()
   ctx.translate(px,py);ctx.rotate(a)
   ctx.font=fs+'px Song,"Songti SC",serif'
   ctx.lineWidth=fs*.21
   ctx.strokeText(name,0,0)
   ctx.shadowColor='transparent'
   ctx.fillStyle=['#645f53','#365f5c','#50574f','#60665f'][kind]
   ctx.fillText(name,0,0)
   ctx.restore()
  }
  ctx.restore()
 }
 // As a sheet slips out of view, ease back to the scale of the next
 // available survey. A sliver in the corner should not fill the screen.
 function detailAt(x,y,radius,limit){
  for(const t of tiles){
   const max=t.z===12?24500:3400
   if(max<=limit)continue
   const gap=Math.max(0,(t.west-x)*factor,(x-t.west-t.dx)*factor,y-t.top,t.top-t.dy-y)
   limit=Math.max(limit,Math.min(max,radius/gap))
   if(limit===24500)break
  }
  return limit
 }
 return {ink,words,clipFiner,detailAt}
})()
