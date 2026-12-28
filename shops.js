// Keep the map (WGS 84), the route destination (GCJ-02) and the printed address separate.
// A nearby reference point is never used as a shop's route endpoint.
function shopCatalogue(){
 const precise={
  xibei:[120.626408,31.322166],aozao:[120.955401,31.385617],
  louwai:[120.140723,30.250209],fuchun:[119.442174,32.390616],
  lianhu:[118.789581,32.021032],cu:[119.479624,32.102326],
  gongcha:[119.806622,31.128766],sanshui:[120.775832,30.758062],
  fengmen:[120.647640,31.298894]
 }
 const byName={
  erquan:['无锡','惠山古镇 万卷楼','院落示意'],
  tao:['无锡','阳山水蜜桃交易市场 桃溪路','路口示意'],
  dongshan:['苏州','东山 江南茶文化博物馆','按馆名核对'],
  qianyuan:['宜兴','太华镇 乾元茶场','村庄示意'],
  xingfu:['常熟','兴福望岳楼老面馆 寺路街','寺旁问路']
 }
 const result=[]
 for(const [i,v] of window.TODAY.entries()){
   const brand=window.VENDORS[v.id],family=[]
   const original={...v,gcj:precise[v.id]??v.gcj}
   for(const field of ['name','address','gcj','note','years','anchors'])if(brand?.[field]!=null)original[field]=brand[field]
   for(const member of [original,...brand?.branches||[]].sort((a,b)=>Number(!!a.dated)-Number(!!b.dated))){
    const main=member===original
    const street=member.id==='xibei'?{lon:120.622219,lat:31.324326,note:'门牌为西北街十一号。红点示意所在街段，未实测店门。'}:window.STREETS[member.id]||
     (member.anchors?{lon:member.anchors[0],lat:member.anchors[1],note:member.note||'地点只标附近区域，请按文字核对。',approximate:true}:null)
    const key=member.id==='xibei'?'venue':'visit-'+member.id
    const name=member.name,shortName=name.split(' · ').at(-1)
    const st={...v,...member,gcj:member.gcj,anchors:member.anchors,key,root:v.id,main,brand,family,shortName,ordinal:family.length+1,num:i+1,
     title:brand?name:v.city+' · '+v.food,kind:'stop',street,lon:street?.lon,lat:street?.lat,label:v.city,
     years:original.years,origin:original}
    st.mode=member.gcj?(member.id==='fengmen'?'街市位置':brand?'门店位置':member.region?'公开位置':'场馆位置'):byName[member.id]?.[2]||(member.anchors?'按名称查找':'按门牌核对')
    st.route=shopRoute(st,byName[member.id])
    family.push(st);result.push(st)
   }
 }
 return result
}
function shopRoute(v,lookup){
 const encode=encodeURIComponent
 const name=v.name.replace(' · ',' ')
 const city=lookup?.[0]||v.city
 const query=lookup?.[1]||name
 const exact=!!v.gcj&&!v.dated
 // Use text for Apple Maps so the system geocoder interprets the address locally.
 const apple=((lookup||v.street?.approximate)&&!exact||v.dated||v.id==='ao-meicun')?'https://maps.apple.com/?q='+encode(city+' '+query):
   'https://maps.apple.com/directions?destination='+encode(v.address.replace(/（.*?）/g,''))
 const endpoint=exact?'navigation?to='+v.gcj.map(n=>Number(n.toFixed(6))).join(',')+','+encode(name)+'&mode=walk':
   'search?keyword='+encode(query)+'&city='+encode(city)+'&view=map'
 return {amap:'https://uri.amap.com/'+endpoint+'&src=shiyouji&callnative=1',apple,exact}
}
if(typeof module!=='undefined'&&module.exports)module.exports=shopCatalogue

