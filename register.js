// A point is a geographic entry to a reading, not every author's itinerary.
const podcast='https://www.xiaoyuzhoufm.com/episode/6ae4546797726cd4675a2ef0'
const crab={id:'crab',place:'苏州',title:'姑苏蟹宴',lon:120.62,lat:31.298,kind:'水鲜',season:'秋',
 voices:[
 {who:'袁枚',era:'清',quote:'最好以淡盐汤煮熟，自剥自食为妙。',source:'《随园食单》· 蟹',url:'https://zh.wikisource.org/zh-hans/隨園食單/第四節#蟹',body:'一锅淡盐汤，火候交给厨人，剥蟹的工夫留给自己。读到这个「妙」字，再听王恺谈苏州蟹宴上主人替客人省去的麻烦，才发觉同一双手，坐在席上和忙在席间，各有各的讲究。'},
 {who:'王恺',era:'当代',quote:'',source:'《忽左忽右》512 期 · 02:54',url:podcast,body:'在苏州的一席蟹宴上，客人该不该自己动手？王恺从黄永松与《汉声》谈起。把它和袁枚那一句「自剥自食」摆在一起读，一边是做东的体面，一边是食客指尖的乐趣。'},
 {who:'张岱',era:'晚明旧事',quote:'河蟹至十月与稻粱俱肥。',source:'《陶庵梦忆》卷八 · 蟹会',url:'https://zh-hant.meirishici.com/poetry/zpnr',body:'约亲友午后相聚，一人竟备下六只。怕冷了腥，蟹要分批下锅。把这席面的钟拨慢些看，客人面前的第一只尚未剥完，灶边的人已要算下一锅的时辰。'},
 {who:'李渔',era:'清初',quote:'予因呼九月、十月为「蟹秋」。',source:'《闲情偶寄》饮馔部 · 蟹',url:'https://zh.wikisource.org/zh-hans/閑情偶寄/飲饌部/肉食第三',body:'蟹还没上市，李渔已经攒起了钱。家人说他爱蟹如命，他索性管这笔积蓄叫「买命钱」。在他自己的历书里，秋天的两个月就这样得了一个私人的名字。'}],
 extras:[['陆文夫与秃黄油','458 期 · 04:35','https://www.xiaoyuzhoufm.com/episode/699d628466e2c303773757a6'],['一九六八年的苏州家宴','512 期 · 18:21',podcast]]}
const lakeCrab={id:'lakeCrab',place:'阳澄湖',title:'湖蟹',lon:120.784,lat:31.454,kind:'水鲜',season:'秋',voices:[
 {who:'黄子云',era:'清',quote:'捧杯大笑号众中，食多我者同寇仇。',source:'《食蟹歌》· 苏州工业园区档案管理中心',url:'https://www.sipac.gov.cn/szdaglzx/yqfzrwls/202102/eeeed04ada82457cb5b2c65d89ba82eb.shtml',body:'黄子云在唯亭亲戚家吃蟹，笑说席上谁比他吃得多，便与他结仇。他诗里的「西湖」也有趣。按地方档案的注解，从湖东人家往西看，眼前这一片阳澄湖就是西湖。'},
 {who:'王恺',era:'当代',quote:'',source:'《忽左忽右》512 期 · 08:13',url:podcast,body:'一只好蟹，该有多大？王恺讲起王武如何让养蟹人从追求数量转向个头。回到黄子云的席上，他赌的是谁吃得多。把两处的「多」和「大」放在一起，挑蟹的眼光也有了一段小史。'}]}
const library=[crab,lakeCrab,...window.WEST,...window.EAST]
const order=['crab','lakeCrab','xun','huishan','yangshan','yinyu','yangxian','guzhu','xisaishan','xishan','biluo','lu','bing','ling','heye','ao']
library.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
const lakeside=library.slice()
for(const d of lakeside)d.region='lake'
const inChapter={bianjing:'bian',chengdu:'bashu',huizhou:'lingnan',liuzhou:'lingnan'}
for(const v of window.AFAR){
 const {id,place,title,lon,lat,kind,season}=v
 library.push({id,place,title,lon,lat,kind,season,afar:true,region:v.region||inChapter[id],regional:v.regional,voices:[v]})
}
const dict=Object.fromEntries(library.map((d,i)=>[d.id,Object.assign(d,{num:String(i+1).padStart(2,'0')})]))
const plates={crab:'crab',lakeCrab:'crab',huishan:'tea',yangxian:'tea',guzhu:'tea',biluo:'tea',lu:'fish',heye:'lotus',yinyu:'junk'}
const artNames={crab:'河蟹',fish:'鲈鱼',tea:'茶枝',junk:'湖船',lotus:'荷'}
const themes={crab:['lakeCrab','lu'],lakeCrab:['crab','yinyu'],xun:['ao','biluo'],huishan:['guzhu','yangxian'],yangxian:['guzhu','huishan'],guzhu:['yangxian','biluo'],yinyu:['lu','xisaishan'],yangshan:['xishan','ling'],xisaishan:['lu','yinyu'],xishan:['biluo','yangshan'],biluo:['guzhu','xishan'],lu:['xisaishan','crab'],bing:['ao','heye'],ling:['heye','xishan'],heye:['ling','bing'],ao:['xun','bing']}

Object.assign(plates,{huizhou:'lychee',liangzhou:'grape',ningguta:'fish',qingzhou:'tea',liuzhou:'lotus',huangzhou:'fish'})
Object.assign(artNames,{lychee:'荔枝',grape:'葡萄'})
Object.assign(themes,{
 urumqi:['beijing','yangshan'],liangzhou:['chengdu','changan'],changan:['chengdu','beijing','bianjing'],
 chengdu:['changan','liangzhou'],bianjing:['changan','ao'],qingzhou:['huishan','guzhu'],
 beijing:['changan','urumqi','yangshan'],ningguta:['huangzhou','lu'],huangzhou:['huizhou','lu'],
 huizhou:['huangzhou','xishan'],liuzhou:['heye','bing']
})
for(const [id,far] of Object.entries({huishan:'qingzhou',lu:'huangzhou',xishan:'huizhou',heye:'liuzhou',ao:'bianjing',yangshan:'beijing',bing:'liuzhou'}))themes[id].push(far)

// Each chapter has an edited order. The folio numbers remain stable across views.
const chapters={
 lake:{name:'太湖',title:'太湖食事',subtitle:'江南卷　第一图',verse:'湖山之胜，亦在杯箸间',seal:'吴中',
  x:120.48,y:31.26,order},
 bashu:{name:'巴蜀',title:'蜀江风物',subtitle:'岷江至三峡　第二图',verse:'重碧拈春酒，轻红擘荔枝',seal:'杜甫',
  x:105.45,y:30.15,order:['chengdu','bsXi','bsMeng','bsMei','bsRong','bsFu','bsZhong','bsKui']},
 lingnan:{name:'岭南',title:'岭南滋味',subtitle:'西江与南海　第三图',verse:'日啖荔枝三百颗',seal:'东坡',
  x:112.58,y:23.29,order:['huizhou','lnZengcheng','lnGuangzhou','lnShunde','lnXinhui','liuzhou','lnGuilin','lnChaozhou','lnDanzhou']},
 bian:{name:'汴梁',title:'东京食事',subtitle:'桥市旧闻　第四图',verse:'夜深灯火上樊楼',seal:'子翚',
  x:114.3451,y:34.7912,order:['bianjing','bjmei','bjzhu','bjxiang','bjfan','bjcao','bjliang','bjjin']}
}
for(const [id,c] of Object.entries(chapters)){
 c.id=id;c.entries=c.order.map(k=>dict[k])
}
Object.assign(artNames,{shad:'鲥鱼',citrus:'柑橘与剖面',steamer:'竹笼包子',cup:'盖碗',oyster:'牡蛎',wine:'执壶与盏'})
Object.assign(plates,{
 bsMeng:'tea',bsRong:'wine',bsZhong:'lychee',bsFu:'lychee',bsKui:'citrus',chengdu:'wine',
 lnChaozhou:'cup',lnGuangzhou:'cup',lnShunde:'shad',lnDanzhou:'oyster',lnGuilin:'wine',lnXinhui:'citrus',
 bianjing:'steamer',bjmei:'steamer',bjjin:'fish',bjcao:'cup',bjliang:'lotus',bjfan:'wine',
 kashgar:'grape',jianxi:'tea',yinsheng:'tea',changan:'wine'
})
Object.assign(themes,{
 bsMeng:['guzhu','huishan','jianxi'],bsXi:['urumqi','bsMei'],bsMei:['bsXi','huangzhou'],
 bsRong:['bsZhong','chengdu','lnGuilin'],bsFu:['bsZhong','huizhou','kashgar'],bsZhong:['bsFu','huizhou','yinyu'],
 bsKui:['lnXinhui','yangshan'],lnGuilin:['bsRong','liangzhou','chengdu'],lnDanzhou:['huizhou','crab','lnShunde'],
 lnGuangzhou:['lnChaozhou','bjcao','qingzhou'],lnChaozhou:['lnGuangzhou','yinsheng','qingzhou'],
 lnShunde:['bjjin','lu','ningguta'],lnZengcheng:['lnXinhui','qingzhou'],lnXinhui:['bsKui','fengshan'],
 bjzhu:['bjmei','urumqi','beijing'],bjmei:['bianjing','bjzhu','bing'],bjxiang:['bjzhu','lnZengcheng'],
 bjfan:['bianjing','chengdu','lnGuilin'],bjjin:['lnShunde','yinyu'],bjliang:['ling','liuzhou'],
 bjcao:['lnGuangzhou','lnChaozhou','bjfan'],kashgar:['bsFu','liangzhou','urumqi'],
 qaidam:['yinsheng','jianxi','chamdo'],chamdo:['qaidam','bsXi','bjliang'],yinsheng:['qaidam','jianxi','bsMeng'],
 jianxi:['yangxian','guzhu','yinsheng'],fengshan:['lnXinhui','lnZengcheng','yangshan']
})
themes.huizhou.unshift('bsZhong','lnDanzhou')
themes.bianjing.unshift('bjmei','bjfan')
themes.chengdu.push('bsRong')

// A question is the connection. No line on the map denotes an itinerary.
const courses={
 荔枝:['一枝荔，能走多远？','刚离枝的颜色、驿路的代价、居处的选择，同一口鲜甜，三种分量。',['bsZhong','bsFu','huizhou','bsRong']],
 茶盏:['一盏茶里，能放什么？','银生添椒姜，柴达木调酥。再看建溪的白沫，潮州的杯数，广州一起喝茶的人。',['yinsheng','qaidam','jianxi','lnChaozhou','lnGuangzhou','qingzhou']],
 酒席:['谁有资格说酒好？','主人家里的旧醅、客人手里的春酒，再读一位不大喝酒的评酒人。',['chengdu','bsRong','lnGuilin','liangzhou','bjfan']],
 水鲜:['一尾鱼，赶得上哪一餐？','池边等鱼上钩，湖边争一口鲜。下游有人等鲥鱼，有人想家。',['bjjin','yinyu','lnShunde','lu','ningguta']],
 桥市:['一条街，怎样从早吃到夜？','果子行、寺市、客店、夜摊。循孟元老的旧闻，读到别人回忆里的酒楼灯火。',['bjzhu','bjxiang','bjmei','bianjing','bjcao','bjfan']],
 果期:['鲜果怎样过季？','从枝上量大小，装瓶留香，晒成干果，或者趁锅热，入菜。',['bsKui','lnXinhui','xishan','kashgar','fengshan']],
 茶山:['新茶先送到谁手里？','同样一封茶，有人看见催贡的公文，有人想起旧相识。',['guzhu','yangxian','bsMeng','huishan','jianxi']]
}
function courseReadings(key){return courses[key][2].map(id=>dict[id])}
