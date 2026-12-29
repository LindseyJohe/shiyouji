const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const factor=.855,rad=Math.PI/180
const map=$('#map'), frame=$('#frame'), canvas=$('#terrain')
const state={x:120.263,y:31.18,z:1}
const layers={water:true,relief:true,grids:true,sketch:true,words:true,notes:true}
let W=0,H=0,P=0,small=false,base=0,imprint=1
function pos(lon,lat){return [W/2+(lon-state.x)*P*factor,H/2+(state.y-lat)*P]}
const put=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px'}
function rng(seed){return ()=>((seed=seed*16807%2147483647)-1)/2147483646}
function paper(){
 const c=document.createElement('canvas');c.width=c.height=480
 let g=c.getContext('2d'),a=g.createImageData(480,480),r=rng(107)
 for(let i=0;i<a.data.length;i+=4){let a0=240*r();a.data.set([a0,a0,a0,6*r()+1],i)}
 g.putImageData(a,0,0);g.strokeStyle='#6046270d';g.lineWidth=.54
 for(let i=0;i<1800;i++){let x=r()*480,y=r()*480;g.beginPath();g.moveTo(x,y);g.lineTo(x+2-r()*5,y+r()*11-4);g.stroke()}
 $('#folio').style.setProperty('--fiber','url('+c.toDataURL()+')')
}
function rose(){
 let str='<svg viewBox="-61 -75 122 145" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".68">'
 for (let r of [21,37,40,46,48])str+='<circle r="'+r+'"/>'
 for(let i=0;i<72;i++){
   str+='<path transform="rotate('+i*5+')" d="M0 -46v'+(i%3?3:6)+'"/>'
 }
 for(let i=0;i<16;i++){
  let a=i%2?23:i%4?36:56,d=i%2?3:i%4?4:6
  str+='<g transform="rotate('+i*22.5+')"><path d="M0 0L-'+d+' -9 0 -'+a+'Z" fill="currentColor"/><path d="M0 0L'+d+' -9 0 -'+a+'Z" fill="#faf8f1"/></g>'
 }
 $('#north').innerHTML=str+'<circle r="5" fill="#faf8f1"/><circle r="2" fill="currentColor"/><text x="0" y="-60" fill="currentColor" stroke="none" font-size="13" text-anchor="middle">北</text></svg>'
}
// Local coordinates in degrees are projected once. Vector strokes are redrawn at screen resolution after a gesture.
const xy0=([lo,la])=>[(lo-120)*factor,31.5-la]
function paths(lines,closed=true){
 const path=new Path2D()
 for(const pts of lines){pts.forEach((ll,i)=>{const [x,y]=xy0(ll);if(i)path.lineTo(x,y);else path.moveTo(x,y)});if(closed)path.closePath()}
 return path
}
const water=window.JIANGNAN
const net=paths(water.rivers,false),pool=paths([...water.lakes.slice(1),...water.sea]),banks=paths(water.islands),tai=paths([water.lakes[0]])
const hills=[new Path2D(),new Path2D(),new Path2D()]
// Short strokes follow the local gradient, with pen weight picked from the slope aspect.
function hachures(){
 const {nx,ny,bounds,rle}=window.HEIGHTS,raw=atob(rle),z=new Uint8Array(nx*ny),r=rng(706)
 let n=0
 for(let i=0;i<raw.length;i++){
  const h=raw.charCodeAt(i)
  if(h)z[n++]=h
  else n+=raw.charCodeAt(++i)
 }
 const dx=(bounds[2]-bounds[0])/(nx-1)*factor,dy=(bounds[1]-bounds[3])/(ny-1)
 const [x0,y0]=xy0(bounds)
 for(let y=2;y<ny-2;y++)for(let x=2;x<nx-2;x++){
   let idx=y*nx+x,h=z[idx]
   if(h<9)continue
   let u=z[idx-1]-z[idx+1],v=z[idx-nx]-z[idx+nx],mag=Math.hypot(u,v)
   if(mag<1.4)continue
   let shade=(u*.62+v*.72)/mag,pen=shade<-.23?0:shade>.24?2:1
   if(pen===0&&r()>.66)continue
   const path=hills[pen],c=x0+(x+r()*.45)*dx,b=y0+(y+r()*.45)*dy
   let length=(.36+Math.min(1.64,mag/12)+r()*.78)*dx
   u/=mag;v/=mag
   path.moveTo(c,b);path.quadraticCurveTo(c+length*(.35*u-.1*v),b+length*(.35*v+.1*u),c+u*length,b+v*length)
 }
}
// A bleed beyond the frame keeps the paper covered during a drag.
const bleed=1.3
function drawBase(view=state){
 const P=base*view.z
 const scale=Math.min(2.5,Math.max(1.65,devicePixelRatio))
 const w=Math.round(W*scale*bleed),h=Math.round(H*scale*bleed)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d')
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h)
 const cx=w/scale/2+(120-view.x)*P*factor,cy=h/scale/2+(view.y-31.5)*P
 ctx.setTransform(scale*P,0,0,scale*P,cx*scale,cy*scale)
 ctx.lineCap='round';ctx.lineJoin='round'
 const stroke=(path,c,pen)=>{ctx.lineWidth=pen/P;ctx.strokeStyle=c;ctx.stroke(path)}
 if(atlasBase(ctx,stroke,view,P,w/scale,h/scale)){
 ctx.save()
 const [west,north,east,south]=window.HEIGHTS.bounds
 ctx.beginPath()
 ctx.rect(...xy0([west,north]).map(k=>k+.8/P),factor*(east-west)-1.6/P,north-south-1.6/P)
 ctx.clip()
 if(layers.relief){
  const k=clamp(Math.sqrt(P/550),.8,2.55)
  hills.forEach((path,i)=>stroke(path,['#52604d3a','#434e4055','#353c3472'][i],k*[.47,.54,.65][i]))
 }
 if(layers.water){
  stroke(net,'#63777261',.57)
  stroke(pool,'#6c817b66',.66)
 }
 // The shore is not a solid colour. Intervals are alternately wiped on an offscreen paper mask.
 ctx.save();ctx.clip(tai)
 if(layers.water){
    const count=small?4:7
    for(let i=count;i>0;i--){
      let width=i*(small?3.35:4.4)
      stroke(tai,'rgba(73,102,97,'+(.57-i*.046)+')',width)
      ctx.globalCompositeOperation='destination-out';stroke(tai,'black',width-.94);ctx.globalCompositeOperation='source-over'
    }
    const waves=new Path2D(),r=rng(99)
    for(let i=0;i<1550;i++){
      let x=-.274+r()*.78,y=-.05+r()*.69,d=.002+r()**2*.027
      waves.moveTo(x,y);waves.quadraticCurveTo(x+d*.5,y+.0009,x+d,y)
    }
    stroke(waves,'#5a777352',.53)
 }
 ctx.restore()
 // Erase shoreline marks from island interiors before tracing the island rims.
 ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fill(banks);ctx.restore()
 stroke(tai,'#425f5d',1.02);stroke(banks,'#58726a99',.72)
 ctx.restore()
 }
 if(P>295&&(layers.roads||layers.water||layers.words)){
  ctx.setTransform(scale,0,0,scale,0,0)
  const tags=citySurvey.ink(ctx,{...view,s:P},w/scale,h/scale)
  const dx=(bleed-1)*W/2,dy=(bleed-1)*H/2
  const boxes=mapExclusions.map(([l,t,r,b])=>[l+dx,t+dy,r+dx,b+dy])
  // Leave the neatline, graticule numbers and screen furniture legible.
  boxes.push([0,0,w/scale,dy+22],[0,dy+H-9,w/scale,h/scale],[0,0,dx+6,h/scale],[dx+W-21,0,w/scale,h/scale])
  if(layers.words)citySurvey.words(ctx,tags,boxes,w/scale,h/scale,P)
 }
 canvas.style.transform=''
 savedBase={...view}
}
let savedBase,redraw,mapExclusions=[]
function refresh(){
 clearTimeout(redraw)
 if(!savedBase){drawBase();return}
 const z=state.z/savedBase.z,dx=(savedBase.x-state.x)*P*factor,dy=(state.y-savedBase.y)*P
 if(z>1.82||(P>236&&base*savedBase.z<=236)||Math.abs(dx)>W*(bleed*z-1)/2+1||Math.abs(dy)>H*(bleed*z-1)/2+1){drawBase();return}
 canvas.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+z+')'
 redraw=setTimeout(drawBase,100)
}
function graticule(){
 let lines='',labels='',ticks=''
 const nav=$('#extent'),zoom=$('#zoom')
 const top=nav.offsetTop<24?14:20
 const zoomTop=zoom.offsetLeft+zoom.offsetWidth>W-23?zoom.offsetTop:H
 const step=[.005,.01,.02,.05,.1,.25,.5,1,2,5,10,15,20,30].find(k=>k*P>97)||30
 const lon=x=>state.x+(x-W*.5)/(P*factor),lat=y=>state.y+(H*.5-y)/P
 for(let i=Math.floor(lon(0)/step)*10;i<lon(W)/step*10;i++){
  const x=pos(i*step/10,31)[0]
  if(x<=5||x>W-5)continue
  const d=i%10?i%5?3:5:8
  ticks+='M'+x+' 0v'+d+'M'+x+' '+H+'v-'+d
  if(i%10===0&&x<W-48&&x>50){
   lines+='M'+x+' 26V'+(H-23)
   if(nav.offsetTop>top+2||x<nav.offsetLeft-28)
    labels+='<text x="'+x+'" y="'+top+'">'+degree(i*step/10)+' E</text>'
  }
 }
 for(let i=Math.floor(lat(H)/step)*10;i<lat(0)/step*10;i++){
  const y=pos(120,i*step/10)[1]
  if(y<=6||y>H-6)continue
  const d=i%10?i%5?3:5:8
  ticks+='M0 '+y+'h'+d+'M'+W+' '+y+'h-'+d
  if(i%10===0&&y>40&&y<H-45){
   lines+='M18 '+y+'H'+(W-20)
   if(y<zoomTop-24)
    labels+='<text transform="translate('+(W-14)+' '+y+')rotate(-90)">'+degree(Math.abs(i*step/10))+(i<0?' S':' N')+'</text>'
  }
 }
 $('#gradules').innerHTML=!layers.grids?'':'<path d="'+ticks+'" stroke="#504e457d" stroke-width=".7"/><path d="'+lines+'" stroke="#82766459" stroke-width=".65" stroke-dasharray="2 6"/><g fill="#696b61" text-anchor="middle">'+labels+'</g>'
 let km=[.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000,2000].find(n=>n*P/111.2>Math.min(52,W*.095))||2000
 $('#rule').innerHTML='<span>0</span><i style="width:'+P*km/111.2+'px"></i><span>'+(km>=1?km+' km':km*1000+' m')+'</span>'
}
function degree(a){let m=Math.round(a*60);return Math.floor(m/60)+'°'+String(m%60).padStart(2,'0')+'′'}
