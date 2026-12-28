// Keep the extent of all 578 street surveys available for zoom limits.
function onlineStreets(pages,makeSurvey){
 const all=pages.flatMap(page=>page.keys).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])
 // Unloaded neighbours are still neighbours. Only the true perimeter
 // of the survey gets a feathered edge, even when panning across batches.
 const render=sheets=>makeSurvey(sheets,all)
 const coverage=render(all)
 const loaded=new Map()
 let current=render([])
 function rebuild(){
  // Preserve Z, X, Y order. Only loaded roads can clip out the coarser survey.
  current=render(all.map(key=>loaded.get(key.join('/'))).filter(Boolean))
 }
 function load(page){
  surveys.ensure(page,data=>{
   if(data.length!==page.keys.length||!data.every((row,i)=>
      row.slice(0,3).join('/')===page.keys[i].join('/')&&Array.isArray(row[3])&&Array.isArray(row[4])))throw Error('street data')
   for(const row of data)loaded.set(row.slice(0,3).join('/'),row)
   return rebuild
  })
 }
 function fetchVisible({x,y,s},w,h){
  if(s<295)return
  const dx=w/(2*s*factor),dy=h/(2*s)
  for(const page of pages){
   if(page.complete||page.z===12&&s<1560)continue
   const [l,t,r,b]=page.bounds
   if(l<x+dx&&r>x-dx&&t>y-dy&&b<y+dy)load(page)
  }
 }
 return {
  detailAt:coverage.detailAt,
  clipFiner(...args){return current.clipFiner(...args)},
  ink(ctx,view,w,h){
   fetchVisible(view,w,h)
   return current.ink(ctx,view,w,h)
  },
  words(...args){return current.words(...args)}
 }
}
