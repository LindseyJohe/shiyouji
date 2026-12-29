// Main map and reader share a request for each regional sheet or street group.
// While a sheet is loading, retain the broader survey underneath it.
const surveys=(()=>{
 const status=document.getElementById('atlasNetwork')
 const message=status.querySelector('span'),retry=status.querySelector('button')
 const pending=new Set(),failed=new Map(),updates=new Set()
 let frame=0,showTimer
 function announce(){
  const busy=pending.size||frame
  status.dataset.state=failed.size?'failed':busy?'loading':'ready'
  if(failed.size){
   clearTimeout(showTimer);showTimer=null
   message.textContent='部分水系或街巷图未载入'
   retry.hidden=false;status.hidden=false
  }else if(!busy){
   clearTimeout(showTimer);showTimer=null
   status.hidden=true
  }else{
   retry.hidden=true
   message.textContent='正在载入细图'
   if(!showTimer&&status.hidden)showTimer=setTimeout(()=>{status.hidden=false},650)
  }
 }
 function paint(){
  frame=0
  for(const update of updates)update()
  updates.clear()
  if(W&&H)drawBase()
  window.dispatchEvent(new Event('atlas:surveys'))
  announce()
 }
 async function read(sheet,accept){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),30000)
  try{
   const res=await fetch(sheet.src,{signal:controller.signal,credentials:'same-origin'})
   if(!res.ok)throw Error('survey response')
   const update=accept(await res.json())
   if(update)updates.add(update)
   sheet.complete=true
   if(!frame)frame=requestAnimationFrame(paint)
  }catch{
   failed.set(sheet,accept)
  }finally{
   clearTimeout(timer);pending.delete(sheet);announce()
  }
 }
 function ensure(sheet,accept){
  if(sheet.complete)return true
  if(!pending.has(sheet)&&!failed.has(sheet)){
   pending.add(sheet);announce()
   read(sheet,accept)
  }
  return false
 }
 function basin(sheet){
  return ensure(sheet,data=>{
   if(!Array.isArray(data.water)||data.water.length<2)throw Error('basin data')
   if(data.dem)data.dem.heights=Uint8Array.from(atob(data.dem.data),x=>x.charCodeAt(0))
   Object.assign(sheet,data)
  })
 }
 function heights(sheet){
  return ensure(sheet,data=>{
   if(!data.data||!data.cols||!data.rows)throw Error('height data')
   const heights=Uint8Array.from(atob(data.data),x=>x.charCodeAt(0))
   if(heights.length!==data.cols*data.rows)throw Error('height dimensions')
   Object.assign(sheet,data,{heights})
  })
 }
 function resume(){
  for(const [sheet,accept] of [...failed]){
   failed.delete(sheet)
   ensure(sheet,accept)
  }
  announce()
 }
 retry.addEventListener('click',resume)
 window.addEventListener('online',resume)
 announce()
 return {ensure,basin,heights}
})()

;
if(![window.HEIGHTS,window.JIANGNAN,window.BOOK_MAP,window.NATION_DATA,window.BASIN_DATA].every(Boolean)){
 throw new Error('Missing atlas data')
}
;
window.WEST = [
  {
    id: 'huishan', place: '无锡', title: '二泉煎茶', lon: 120.265, lat: 31.581, kind: '茶', season: '四时',
    voices: [
      {
        who: '苏轼', era: '北宋',
        quote: '独携天上小团月，来试人间第二泉。',
        source: '《惠山谒钱道人烹小龙团登绝顶望太湖》',
        url: 'https://www.guwendao.net/shiwenv_035139f285db.aspx',
        body: '茶已带好了，一饼小龙团，圆得像个月亮。上惠山来，要试的是水。最有意思的是苏轼烹罢茶还往上走，走到山顶，看太湖的水光翻动天色。方才一盏茶里，盛得下几分这样的水光？'
      }
    ]
  },
  {
    id: 'yangshan', place: '阳山', title: '水蜜桃', lon: 120.083, lat: 31.58, kind: '果蔬', season: '夏',
    voices: [
      {
        who: '顾岫荫', era: '当代', quote: '',
        source: '《阳山水蜜桃》',
        url: 'https://www.sohu.com/a/574717381_121124703',
        body: '读顾岫荫记阳山的白凤、湖景，最馋人的是一个动词，吸。桃子熟到皮还韧，底下的肉却几乎化尽，撕开一点，嘴就得跟上去。若是讲究体面，切好一碟端出来，至好的一口恐怕留在了砧板上。'
      }
    ]
  },
  {
    id: 'yangxian', place: '宜兴', title: '阳羡茶', lon: 119.82, lat: 31.36, kind: '茶', season: '春',
    voices: [
      {
        who: '卢仝', era: '唐',
        quote: '天子须尝阳羡茶，百草不敢先开花。',
        source: '《走笔谢孟谏议寄新茶》',
        url: 'https://www.guwendao.net/mingju/juv_c11299f6a958.aspx',
        body: '孟谏议送来的阳羡茶，卢仝拆开一数，足有三百片。我们常把这首诗读到第七碗，读到两腋生风，就搁下了。再往后几行，乘风欲去的人忽然向下看，山崖上采茶的那些人，几时才得歇一歇？'
      }
    ]
  },
  {
    id: 'yinyu', place: '太湖', title: '银鱼', lon: 120.075, lat: 31.355, kind: '水鲜', season: '四时',
    voices: [
      {
        who: '袁枚', era: '清',
        quote: '银鱼起水时，名冰鲜。',
        source: '《随园食单·银鱼》',
        url: 'https://zh.wikisource.org/zh-hans/隨園食單/第四節#銀魚',
        body: '银鱼刚离水，袁枚就给它记下一个凉丝丝的名字。转眼进了厨房，要拿鸡汤、火腿汤来煨。两样厚味托住一点嫩，读到末了才见他又许了一条近路，炒着吃也好。'
      },
      {
        who: '无锡市档案史志馆', era: '当代', quote: '',
        source: '《太湖银鱼》',
        url: 'https://daj.wuxi.gov.cn/doc/2012/07/31/2426851.shtml',
        body: '太湖西岸流传一个故事。桑珠家的蚕被人倒进湖里，她捧起蚕来，眼泪落下去，蚕就变作了银鱼。把一尾银鱼搁在掌上，细看那一点白，那一点软。编故事的人，该是见惯了蚕匾的。'
      }
    ]
  },
  {
    id: 'guzhu', place: '长兴', title: '顾渚紫笋', lon: 119.802, lat: 31.131, kind: '茶', season: '春',
    voices: [
      {
        who: '白居易', era: '唐',
        quote: '盘下中分两州界，灯前合作一家春。',
        source: '《夜闻贾常州崔湖州茶山境会想羡欢宴因寄此诗》',
        url: 'https://zh.wikisource.org/zh-hans/夜聞賈常州崔湖州茶山境會想羨歡宴因寄此詩',
        body: '常州、湖州两位刺史相约在茶山尝紫笋，连席上的盘子都摆得有趣，底下正过一条州界。写得这样近的白居易偏偏没能赴席。等到末句，灯火一收，北窗下只剩个病人，对着一杯蒲黄酒。'
      },
      {
        who: '袁高', era: '唐',
        quote: '阴岭芽未吐，使者牒已频。',
        source: '《茶山诗》',
        url: 'https://www.guwendao.net/gushiwen_5bdff0af2b.aspx',
        body: '在顾渚，春天有两种快慢。背阴的山岭上，茶芽迟迟不肯露头，催茶的公文已经到了好几回。袁高跟进山里看，一家人攀藤上崖，忙了一早晨，采下的嫩叶还凑不满两手一捧。'
      }
    ]
  },
  {
    id: 'xishan', place: '西山', title: '杨梅', lon: 120.286, lat: 31.074, kind: '果蔬', season: '夏',
    voices: [
      {
        who: '杨忠明', era: '当代', quote: '',
        source: '《丹实累累照路隅》',
        url: 'https://newsxmwb.xinmin.cn/2017/06/15/31100408.html',
        body: '说到西山杨梅，杨忠明把人领到石公山一带。读到后来，我倒惦记起他外婆的那只大口玻璃瓶。挑紫的、大的，夹进碎冰糖，高粱酒一直倒到没过果子。树上的杨梅吃完，瓶里的还在慢慢变甜。'
      }
    ]
  },
  {
    id: 'xisaishan', place: '湖州', title: '桃花鳜鱼', lon: 120.025, lat: 30.85, kind: '水鲜', season: '春',
    voices: [
      {
        who: '张志和', era: '唐',
        quote: '西塞山前白鹭飞，桃花流水鳜鱼肥。',
        source: '《渔歌子》',
        url: 'https://daj.huzhou.gov.cn/dawh/rwls/msp/20081119/i3926538.html',
        body: '白鹭在天上，桃花在水面，读到一个肥字，眼光忽然沉到水底。张志和连鱼上没上钩都没交代。几百年后，范成大给《西塞渔社图卷》题跋，索性约好等桃花水涨，劳烦主人买鱼沽酒。'
      },
      {
        who: '王兆鹏', era: '当代', quote: '',
        source: '《张志和〈渔父〉词的西塞山考实》',
        url: 'https://zgswh.scu.edu.cn/info/1177/3247.htm',
        body: '这尾鳜鱼究竟游在哪条水里？若随苏轼、黄庭坚去找，要往湖北黄石的长江边走。朱敦儒却把西塞山和吴淞江写在一处。这里随王兆鹏取湖州一说，山的确切位置，连宋代寓居湖州的人也曾遍访不得。'
      }
    ]
  }
];

;
window.EAST = [
  {
    id: 'biluo', place: '东山', title: '碧螺春', lon: 120.414, lat: 31.067, kind: '茶', season: '春',
    voices: [{
      who: '王应奎', era: '清', quote: '茶得热气，异香忽发。',
      source: '《柳南续笔》', url: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Shanghai_%E6%9F%B3%E5%8D%97%E7%BA%8C%E7%AD%86%E5%9B%9B%E5%8D%B7_copy_1.pdf#page=30',
      body: '王应奎记了一桩东山逸事。那年碧螺峰的野茶采得多，竹筐盛不下，采茶人便往怀里揣。隔着衣襟一焐，竟香得叫出声来。碧螺春这三个字很美，我倒舍不得它的旧名，吓杀人香。'
    }]
  },
  {
    id: 'lu', place: '吴江', title: '鲈鱼脍', lon: 120.64, lat: 31.15, kind: '水鲜', season: '秋',
    voices: [{
      who: '张翰', era: '西晋', quote: '秋风起兮木叶飞，吴江水兮鲈鱼肥。',
      source: '《思吴江歌》', url: 'https://dfzb.suzhou.gov.cn/dfzb/szdq/202309/d46fe99f06ae415ea0657520491f20cc.shtml',
      body: '这两句诗，读到一半便走了三千里。吹落树叶的秋风在洛阳，肥起来的鲈鱼却在吴江。张翰在洛阳做官，惦起家乡的菰菜、莼羹、鲈鱼脍，索性辞官回去了。'
    }, {
      who: '苏轼', era: '北宋', quote: '不须更说知几早，直为鲈鱼也自贤。',
      source: '《戏书吴江三贤画像》', url: 'https://dfzb.suzhou.gov.cn/dfzb/szdq/202609/08473b7141994dd78d2414717805e39f.shtml',
      body: '张翰离开洛阳不久，他所依附的齐王司马冏果然败了。后人佩服他见机得早。苏轼偏要替那尾鱼说句话。即便张翰一点风声也没听到，单为想吃鲈鱼就肯回家，也算得一个贤人。'
    }]
  },
  {
    id: 'xun', place: '常熟', title: '蕈油面', lon: 120.73, lat: 31.65, kind: '席点', season: '四时',
    voices: [{
      who: '文潇', era: '当代', quote: '',
      source: '《常熟话休闲》', url: 'https://paper.people.com.cn/rmrbhwb/html/2013-07/19/content_1270564.htm',
      body: '在虞山北麓兴福寺旁吃早茶，看桌上有几只碟子，约略就能猜出谁是远客。常熟人自己来，一碗蕈油面尽够，松蕈出自山里的松林，用素油煨香。请朋友来，碗边便添了爆鱼、生煎大排。'
    }]
  },
  {
    id: 'ao', place: '昆山', title: '奥灶面', lon: 120.96, lat: 31.39, kind: '席点', season: '四时',
    voices: [{
      who: '陈秀英', era: '清', quote: '',
      source: '《昆山奥灶面制作技艺》', url: 'https://szfy.wglj.suzhou.com.cn/fy-project/283',
      body: '咸丰末年，家厨陈秀英接手昆山天香馆，改名颜复兴。店里只摆得下三张半桌子，却分出红白两路，红油配爆鱼，白汤配卤鸭。如今吃面还讲究五热，面、汤、油、浇头都数过了，末了一样是碗。'
    }]
  },
  {
    id: 'ling', place: '嘉兴', title: '南湖菱', lon: 120.76, lat: 30.753, kind: '果蔬', season: '秋',
    voices: [{
      who: '李日华', era: '明', quote: '周遮止百里内耳。',
      source: '《紫桃轩杂缀》· 小青菱', url: 'https://zh.wikisource.org/zh-hans/浙江通志_(四庫全書本)/卷102',
      body: '嘉兴人李日华很想弄清楚，这种菱究竟能长到哪里。他给它寻了四个界标，往东到不了魏塘，往西越不过陡门，南边够不着半路，北边过不了平望。四处连起来，便是明人心里的一幅菱湖图。'
    }, {
      who: '金庸', era: '当代', quote: '',
      source: '《射雕英雄传》', url: 'https://zjnews.zjol.com.cn/zjxc/202310/t20231029_26402856.shtml?mode=m2pc',
      body: '《射雕英雄传》写到嘉兴南湖，金庸让读者尝了一口没角的绿菱，嫩、甜、脆，简直天下第一。若赶上中秋走亲戚，提在手里的却是另一番口感。老菱煮熟，拿针线穿成串，咬开来是糯的。'
    }]
  },
  {
    id: 'bing', place: '乌镇', title: '姑嫂饼', lon: 120.49, lat: 30.746, kind: '席点', season: '四时',
    voices: [{
      who: '茅盾', era: '现代', quote: '',
      source: '《打开茅盾的“朋友圈”》', url: 'https://zjnews.zjol.com.cn/zjnews/202311/t20231116_26449152.shtml?mode=m2pc',
      body: '茅盾回乌镇探亲，常捎上三珍斋的酱鸡，或送人，或留着自己吃。朋友们还记得他待客用的姑嫂饼。小得恰好抵一枚象棋子，白糖、芝麻里搀了椒盐，才尝出一点咸，饼已在嘴里酥化了。'
    }]
  },
  {
    id: 'heye', place: '西塘', title: '荷叶粉蒸肉', lon: 120.89, lat: 30.946, kind: '席点', season: '夏',
    voices: [{
      who: '王太生', era: '当代', quote: '',
      source: '《新荷一尺高》', url: 'https://epaper.file.routeryun.com/zjgrb/2024-07-13/P4/c361266a290c979995a19b1661ce633d.pdf#page=1',
      body: '王太生写初夏的荷，刚出水一尺，像个一早醒来要伸胳膊踢腿的少年。文章写到西塘，荷叶已经大得能包住一份粉蒸肉了。炒香的米粉裹着猪肉，揭开叶子，他记住的却是极淡的一缕清香。'
    }]
  }
];

;
// 古籍原文及节录。地名所据、底本、简化与标点说明见 afar.md。
(() => {
  const wiki = 'https://zh.wikisource.org/zh-hans/';
  window.AFAR = [
    {
      id: 'urumqi', lon: 87.62, lat: 43.82, place: '乌鲁木齐', title: '园蔬', kind: '果蔬', season: '春',
      who: '纪昀', era: '清', source: '《乌鲁木齐杂诗》其六十',
      url: 'https://www.sou-yun.cn/Query.aspx?id=2034044&type=poem1',
      quote: '半带深青半带黄，园蔬已老始登床。',
      body: '乌鲁木齐的菜摊上，一棵菜该长到几时才好卖？纪昀盼着吃一口春芽，卖菜的却得等瓜菜长老了才摘。倘若采早了，买主会嫌它嫩。想尝新，倒要去赴官厨的宴。',
      why: '最有意思的是小注里那句「不可解」。纪昀把买菜人和自己的口味都写了下来，还留下了他没能想明白的地方。',
      work: {
        title: '乌鲁木齐杂诗·其六十', poem: true, source: '搜韵 · 《纪文达公诗集》卷十四，附原注',
        note: '「床」指菜床。按组诗所咏地域落点，搜韵系此诗于巴里坤。诗里的见闻止于当时当地。',
        lines: [
          '半带深青半带黄，园蔬已老始登床。',
          '可怜除却官厨宴，谁识春盘嫩甲香。',
          '原注　鬻菜者谓之「菜床」。瓜菜必极老之后乃采以鬻，否则人嫌其嫩而不食，惟官种之园乃有尝新之事，此亦土俗之不可解者。'
        ]
      }
    },
    {
      id: 'liangzhou', lon: 102.64, lat: 37.93, place: '凉州', title: '葡萄酒', kind: '席点', season: '四时',
      who: '王翰', era: '唐', source: '《凉州词二首》其一',
      url: wiki + '涼州詞_(王翰)',
      quote: '葡萄美酒夜光杯，欲饮琵琶马上催。',
      body: '借曲名把酒杯放在凉州，今甘肃武威。酒斟在杯里，琵琶已经响了。听成催人干杯，这一席便愈发热闹。听成催人上马，那个「欲」字里，连一口酒的工夫都难说。',
      why: '诗里只听见一个「催」字。催酒还是催行，读者一犹豫，就有了端着杯子来不及喝的那一刻。',
      work: {
        title: '凉州词二首·其一', poem: true, source: '维基文库 · 《全唐诗》卷一五六〈凉州词〉',
        note: '录第一首。凉州为曲名中的地名，诗中未交代宴席所在、作者行踪或酒的产地。',
        lines: ['葡萄美酒夜光杯，欲饮琵琶马上催。', '醉卧沙场君莫笑，古来征战几人回。']
      }
    },
    {
      id: 'changan', lon: 108.94, lat: 34.26, place: '长安', title: '驼峰', kind: '席点', season: '春',
      who: '杜甫', era: '唐', source: '《丽人行》',
      url: wiki + '麗人行',
      quote: '犀箸餍饫久未下，銮刀缕切空纷纶。',
      body: '三月三日，长安水边。驼峰出了翠釜，鱼盛在水晶盘里。读到这里，且把目光从盘里挪开。席上有一双筷子，饱得久久不下。厨下有一把刀，还在把肉切成细丝。',
      why: '筷子停了，刀还在动，御厨又在送菜。杜甫把奢侈写成三处动作，最费工夫的那一处，偏偏落了个「空」字。',
      work: {
        title: '丽人行（节选）', poem: true, source: '维基文库 · 杜甫〈丽人行〉中间三联',
        note: '「銮刀」依此本。地点据开篇「三月三日天气新，长安水边多丽人」，以今西安示意。',
        lines: [
          '紫驼之峰出翠釜，水精之盘行素鳞。',
          '犀箸餍饫久未下，銮刀缕切空纷纶。',
          '黄门飞鞚不动尘，御厨络绎送八珍。'
        ]
      }
    },
    {
      id: 'chengdu', lon: 104.03, lat: 30.66, place: '成都', title: '旧醅', kind: '席点', season: '春',
      who: '杜甫', era: '唐', source: '《客至》',
      url: wiki + '客至',
      quote: '盘飧市远无兼味，樽酒家贫只旧醅。',
      body: '成都浣花溪边，杜甫开门迎客，先为两件事赔情。离市远，盘里没几样菜。家里穷，壶里只有陈酒。席面还能添些什么呢？他问客人，愿不愿意隔篱把邻居也叫来。',
      why: '在长安的《丽人行》里，吃饱了还有菜送来。到了自家桌上，杜甫想添的是一位酒伴。一个「肯」字，先征求席上人的意思。',
      work: {
        title: '客至', poem: true, source: '维基文库 · 杜甫〈客至〉',
        note: '依成都草堂时期的写作背景，取浣花溪一带。末联写主人提议，邻翁是否入席，诗到此打住。',
        lines: [
          '舍南舍北皆春水，但见群鸥日日来。',
          '花径不曾缘客扫，蓬门今始为君开。',
          '盘飧市远无兼味，樽酒家贫只旧醅。',
          '肯与邻翁相对饮，隔篱呼取尽馀杯。'
        ]
      }
    },
    {
      id: 'bianjing', lon: 114.3451, lat: 34.7912, place: '汴京', title: '夜市', kind: '席点', season: '四时',
      who: '孟元老', era: '南宋', source: '《东京梦华录》卷二〈州桥夜市〉',
      url: wiki + '東京夢華錄/卷二#州橋夜市',
      quote: '皆用梅红匣儿盛贮。',
      body: '从汴京州桥往南走，过了朱雀门，孟元老忽然把一条街写成了两个时节。夏天有冰雪冷元子、甘草冰雪凉水，冬天换了现烤的猪皮肉。摊子一路摆到龙津桥，夜市开到三更。',
      why: '南渡后再写故都，他记得夜市开到哪座桥、哪一更，甚至记得匣子是梅红的。照着这份清单，眼前会慢慢长出一条街。',
      work: {
        title: '州桥夜市（节选）', poem: false, source: '维基文库 · 孟元老《东京梦华录》卷二〈州桥夜市〉',
        note: '从「夏月」录至篇末。南宋追记北宋汴京。取今开封中山路的州桥及汴河遗址示意起点，摊子从桥边向南延伸，并不聚在一处。',
        lines: [
          '夏月麻腐鸡皮、麻饮细粉、素签纱糖、冰雪冷元子、水晶皂儿、生淹水木瓜、药木瓜、鸡头穰沙糖、绿豆，甘草冰雪凉水、荔枝膏、广芥瓜儿、咸菜、杏片、梅子姜、莴苣笋、芥辣瓜旋儿、细料馉饳儿、香糖果子、间道糖荔枝、越梅、离刀紫苏膏、金丝党梅、香枨元，皆用梅红匣儿盛贮。',
          '冬月盘兔、旋炙猪皮肉、野鸭肉、滴酥水晶鲙、煎夹子、猪脏之类，直至龙津桥须脑子肉止，谓之杂嚼，直至三更。'
        ]
      }
    },
    {
      id: 'qingzhou', lon: 118.48, lat: 36.69, place: '青州', title: '饭后茶', kind: '茶', season: '四时',
      who: '李清照', era: '南宋', source: '《金石录后序》',
      url: wiki + '金石錄後序_(李清照)',
      quote: '中即举杯大笑，至茶倾覆怀中，反不得饮而起。',
      body: '青州归来堂的茶，得凭记性喝。饭后煮好茶，李清照和赵明诚指着满屋的书，猜一件事出在哪一卷、哪一页、第几行。答对的人可以先喝。偏偏一笑，茶全泼进了怀里。',
      why: '她把游戏的规矩交代得那么仔细，最后一笔却让赢家喝不到茶。那一怀热茶让人记住了两个人怎样一同读书。',
      work: {
        title: '金石录后序（节选）', poem: false, source: '维基文库 · 李清照〈金石录后序〉',
        note: '节录归来堂烹茶一段。作者在南宋回忆北宋旧事。今山东青州，取城域示意。',
        lines: [
          '余性偶强记，每饭罢，坐归来堂烹茶，指堆积书史，言某事在某书某卷第几页第几行，以中否角胜负，为饮茶先后。',
          '中即举杯大笑，至茶倾覆怀中，反不得饮而起。甘心老是乡矣，故虽处忧患困穷，而志不屈。'
        ]
      }
    },
    {
      id: 'beijing', lon: 116.39, lat: 39.91, place: '北京', title: '西瓜', kind: '果蔬', season: '夏',
      who: '敦崇', era: '清', source: '《燕京岁时记》〈西瓜〉',
      url: wiki + '燕京歲時記#西瓜',
      quote: '沿街切卖者，如莲瓣，如驼峰，冒暑而行，随地可食。',
      body: '北京旧历六月初，三白、黑皮、黄沙瓤、红沙瓤都上市了。沿街切成片，一瓣像莲花，一瓣像驼峰。行人走得热了，随处吃上一片。敦崇给这块能拿在手上的瓜起了个饮子的名字。',
      why: '一声「清凉饮」，连瓜摊旁走路的人也写进来了。再读长安《丽人行》，同一个驼峰，到了北京街上恰好形容一片瓜。',
      work: {
        title: '燕京岁时记·西瓜', poem: false, source: '维基文库 · 敦崇《燕京岁时记》六月〈西瓜〉',
        note: '录该条全文。月份为旧历。沿街切卖是作者所见的京城风物，未指街巷。解酲一说存其原文。',
        lines: [
          '六月初旬，西瓜已登，有三白、黑皮、黄沙瓤、红沙瓤各种。沿街切卖者，如莲瓣，如驼峰，冒暑而行，随地可食。既能清暑，又可解酲，故予尝呼为清凉饮。'
        ]
      }
    },
    {
      id: 'ningguta', lon: 129.48, lat: 44.34, place: '宁古塔', title: '江鱼', kind: '水鲜', season: '四时',
      who: '杨宾', era: '清', source: '《柳边纪略》卷三',
      url: wiki + '柳邊紀略',
      quote: '若牛鱼，徒肥耳，不甚鲜也。',
      body: '宁古塔城临虎儿哈河，开了冰，城里人便出门捕鱼。杨宾写北地江鱼，翻出一连串辽金旧事，讲一种叫牛鱼的鲟如何贵重。及至说到入口的滋味，他把寻常鲫鱼排到了前头。',
      why: '杨宾肯把鱼的「肥」和「鲜」拆开来尝。史书里记得下受赐的大鱼，他这一口，却替鲫鱼争了先。',
      work: {
        title: '柳边纪略·卷三（节选）', poem: false, source: '维基文库 · 杨宾《柳边纪略》卷三，牛鱼条',
        note: '底本无标点，今加句读。省略号处略典故及行程，夹注从略。宁古塔新城在今黑龙江宁安，所论鱼类兼及数条江河。',
        lines: [
          '牛鱼，鲟鱼也，头略似牛，微与南方有别。然土人直呼为鲟，惟中土人或谓之为牛耳。重数百斤或千斤，混同、黑龙两江、虎儿哈河皆有之。最不易得，得之则群聚而脔食之。……',
          '则牛鱼在辽金时已贵重矣。然其味犹在鲫鱼下。鲫鱼大者三斤，小者若滦鲫，鲜美不可名状。若牛鱼，徒肥耳，不甚鲜也。……',
          '盖宁古塔城临虎儿哈河，冰开后无贵贱大小，以捕鱼为乐，或钓，或网，或以叉，或以枪，每出必车载而归，不须买也。惟冬月凿冰则捕者少，好逸者乃买耳。'
        ]
      }
    },
    {
      id: 'huangzhou', lon: 114.88, lat: 30.45, place: '黄州', title: '鱼笋', kind: '水鲜', season: '春',
      who: '苏轼', era: '北宋', source: '《初到黄州》',
      url: wiki + '初到黃州',
      quote: '长江绕郭知鱼美，好竹连山觉笋香。',
      body: '初到黄州，苏轼先笑自己这一生为嘴忙。抬头看城外，长江环绕，连山好竹。才看见江水，就知道鱼美。才看见竹子，已经觉得笋香。这桌接风饭，凭眼前山水便摆齐了。',
      why: '一个「知」，一个「觉」，把望出去的远景收到了舌尖。诗里连筷子都还没拿起来，这座城已经有了滋味。',
      work: {
        title: '初到黄州', poem: true, source: '维基文库 · 苏轼〈初到黄州〉',
        note: '黄州在今湖北黄冈。季节据元丰三年二月抵黄州。诗未指鱼种与菜式，录正文，略末句原注。',
        lines: [
          '自笑平生为口忙，老来事业转荒唐。',
          '长江绕郭知鱼美，好竹连山觉笋香。',
          '逐客不妨员外置，诗人例作水曹郎。',
          '只惭无补丝毫事，尚费官家压酒囊。'
        ]
      }
    },
    {
      id: 'huizhou', lon: 114.41, lat: 23.1, place: '惠州', title: '荔枝', kind: '果蔬', season: '夏',
      who: '苏轼', era: '北宋', source: '《惠州一绝》',
      url: wiki + '東坡全集_(四庫全書本)/卷029',
      quote: '日啖荔枝三百颗，不妨长作岭南人。',
      body: '在惠州，先有卢橘，接着是杨梅，轮到荔枝，数目一下跳到三百颗。把「次第」与「日啖」连起来读，前头几样果子只来报个时令，最后这一样，竟让人动了长住的念头。',
      why: '在黄州，苏轼写「逐客不妨员外置」，说朝廷怎样安置一个逐客。到了惠州，同样两个字「不妨」，说的是自己往后愿意做哪里人。',
      work: {
        title: '惠州一绝', poem: true, source: '维基文库 · 《东坡全集》四库全书本卷二十九〈惠州一绝〉',
        note: '末句依四库本作「不妨」，另传「不辞」。按诗题取惠州，诗中另见罗浮山。三百颗是诗中夸语。',
        lines: ['罗浮山下四时春，卢橘杨梅次第新。', '日啖荔枝三百颗，不妨长作岭南人。']
      }
    },
    {
      id: 'liuzhou', lon: 109.41, lat: 24.32, place: '柳州', title: '荷叶饭', kind: '席点', season: '四时',
      who: '柳宗元', era: '唐', source: '《柳州峒氓》',
      url: wiki + '柳州峒氓',
      quote: '青箬裹盐归峒客，绿荷包饭趁虚人。',
      body: '柳州城南，归去的人用箬叶裹盐，赶集的人用荷叶包饭。两包东西，两种叶子，两拨人正好迎面走过。读到末尾才知道，看得这样细的柳宗元，和人说话还得请人辗转翻译。',
      why: '他能分辨叶子、食物和行路的方向，却听不懂眼前人的话。这一联值得收，末联透露的隔膜也值得一起留下。',
      work: {
        title: '柳州峒氓', poem: true, source: '维基文库 · 《全唐诗》卷三五二〈柳州峒氓〉',
        note: '「趁虚」即赶集。诗写荷叶包饭，做法未详。取柳州城一带，未指认具体集市或渡口。',
        lines: [
          '郡城南下接通津，异服殊音不可亲。',
          '青箬裹盐归峒客，绿荷包饭趁虚人。',
          '鹅毛御腊缝山罽，鸡骨占年拜水神。',
          '愁向公庭问重译，欲投章甫作文身。'
        ]
      }
    }
  ].map(point => ({
    ...point,
    work: { id: point.id, who: point.who, era: point.era, url: point.url, ...point.work }
  }));
})();

;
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
let net,pool,banks,tai
function prepareTaihu(data){
 net=paths(data.rivers,false)
 pool=paths([...data.lakes.slice(1),...data.sea])
 banks=paths(data.islands)
 tai=paths([data.lakes[0]])
}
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

;
// Original texts in the public domain. Wikisource transcriptions, CC BY-SA 4.0.
window.SUIYUAN={"parts":[{"title":"随园食单序","part":1,"items":[{"title":"随园食单序","anchor":"隨園食單序","paras":["诗人美周公而曰：“笾豆有践”，恶凡伯而曰“彼疏斯稗”。古之于饮食也，若是重乎！他若《易》称鼎烹，《书》称盐梅，《乡党》、《内则》琐琐言之，孟子虽贱饮食之人，而又言饥渴未能得饮食之正。可见凡事须求一是处，都非易言。《中庸》曰：“人莫不饮食也，鲜能知味也”；《典论》曰：“一世长者知居处，三世长者知服食”。古人进鬐离肺，皆有法焉，未尝苟且。子与人歌而善，必使反之，而后和之。圣人于一艺之微，其善取于人也如是。","余雅慕此旨，每食于某氏而饱，必使家厨往彼灶觚，执弟子之礼。四十年来，颇集众美。有学就者，有十分中得六七者，有仅得二三者，亦有竟失传者。余都问其方略，集而存之，虽不甚省记，亦载某家某味，以志景行。自觉好学之心，理宜如是。虽死法不足以限生厨，名手作书亦多有出入，未可专求之于故纸；然能率由旧章，终无大谬，临时治具，亦易指名。","或曰：“人心不同，各如其面，子能必天下之口皆子口乎？”曰：“执柯以伐柯，其则不远。吾虽不能强天下之口与吾同嗜，而姑且推己及物。则饮食虽微，而吾于忠恕之道则已尽矣，吾何憾哉！”若夫《说郛》所载饮食之书三十馀种，眉公、笠翁亦有陈言；曾亲试之，皆阏（音恶）于鼻而蜇于口，大半陋儒附会，吾无取焉。"]}]},{"title":"须知单","part":1,"items":[{"title":"须知单","anchor":"須知單","paras":["——学问之道，先知而后行，饮食亦然。作【须知单】。"]},{"title":"先天须知","anchor":"先天須知","paras":["凡物各有先天，如人各有资禀。人性下愚，虽孔、孟教之，无益也；物性不良，虽易牙烹之，亦无味也。指其大略︰猪宜皮薄，不可腥臊；鸡宜骟嫩，不可老稚；鲫鱼以扁身白肚为佳，乌背者，必倔强于盘中；鳗鱼以湖溪游泳为贵，江生者，必槎枒其骨节；谷喂之鸭，其膘肥而白色；壅土之笋，其节少而甘鲜；同一火腿也，而好丑判若天渊；同一台鲞也，而美恶分为冰炭。其他杂物，可以类推。大抵一席佳肴，司厨之功居其六，买办之功居其四。"]},{"title":"作料须知","anchor":"作料須知","paras":["厨者之作料，如妇人之衣服首饰也。虽有天姿，虽善涂抹，而敝衣褴褛，西子亦难以为容。善烹调者，酱用伏酱，先尝甘否；油用香油，须审生熟；酒用酒酿，应去糟粕；醋用米醋，须求清冽。且酱有清浓之分，油有荤素之别，酒有酸甜之异，醋有陈新之殊，不可丝毫错误。其他葱、椒、姜、桂、糖、盐，虽用之不多，而俱宜选择上品。苏州店卖秋油，有上、中、下三等。镇江醋颜色虽佳，味不甚酸，失醋之本旨矣。以板浦醋为第一，浦口醋次之。"]},{"title":"洗刷须知","anchor":"洗刷須知","paras":["洗刷之法，燕窝去毛，海参去泥，鱼翅去沙，鹿筋去臊。肉有筋瓣，剔之则酥；鸭有肾臊，削之则净；鱼胆破，而全盘皆苦；鳗涎存，而满碗多腥；韭删叶而白存，菜弃边而心出。《内则》曰︰“鱼去乙，鳖去丑。”此之谓也。谚云︰“若要鱼好吃，洗得白筋出。”亦此之谓也。"]},{"title":"调剂须知","anchor":"調劑須知","paras":["调剂之法，相物而施。有酒、水兼用者，有专用酒不用水者，有专用水不用酒者；有盐、酱并用者，有专用清酱不用盐者，有用盐不用酱者；有物太腻，要用油先炙者；有气太腥，要用醋先喷者；有取鲜必用冰糖者；有以干燥为贵者，使其味入于内，煎炒之物是也；有以汤多为贵者，使其味溢于外，清浮之物是也。"]},{"title":"配搭须知","anchor":"配搭須知","paras":["谚曰︰“相女配夫”。《记》曰︰“儗人必于其伦。”烹调之法，何以异焉？凡一物烹成，必需辅佐。要使清者配清，浓者配浓，柔者配柔，刚者配刚，方有和合之妙。其中可荤可素者，蘑菇、鲜笋、冬瓜是也。可荤不可素者，葱韭、茴香、新蒜是也。可素不可荤者，芹菜、百合、刀豆是也。常见人置蟹粉于燕窝之中，放百合于鸡、猪之肉，毋乃唐尧与苏峻对坐，不太悖乎？亦有交互见功者，炒荤菜，用素油，炒素菜，用荤油是也。"]},{"title":"独用须知","anchor":"獨用須知","paras":["味太浓重者，只宜独用，不可搭配。如李赞皇、张江陵一流，须专用之，方尽其才。食物中，鳗也，鳖也，蟹也，鲥鱼也，牛羊也，皆宜独食，不可加搭配。何也？此数物者味甚厚，力量甚大，而流弊亦甚多，用五味调和，全力治之，方能取其长而去其弊。何暇舍其本题，别生枝节哉？金陵人好以海参配甲鱼，鱼翅配蟹粉，我见辄攒眉。觉甲鱼、蟹粉之味，海参、鱼翅分之而不足；海参、鱼翅之弊，甲鱼、蟹粉染之而有馀。"]},{"title":"火候须知","anchor":"火候須知","paras":["熟物之法，最重火候。有须武火者，煎炒是也；火弱则物疲矣。有须文火者，煨煮是也；火猛则物枯矣。有先用武火而后用文火者，收汤之物是也；性急则皮焦而里不熟矣。有愈煮愈嫩者，腰子、鸡蛋之类是也。有略煮即不嫩者，鲜鱼、蚶蛤之类是也。肉起迟则红色变黑，鱼起迟则活肉变死。屡开锅盖，则多沫而少香。火熄再烧，则走油而味失。道人以丹成九转为仙，儒家以无过、不及为中。司厨者，能知火候而谨伺之，则几于道矣。鱼临食时，色白如玉，凝而不散者，活肉也；色白如粉，不相胶粘者，死肉也。明明鲜鱼，而使之不鲜，可恨已极。"]},{"title":"色臭须知","anchor":"色臭須知","paras":["目与鼻，口之邻也，亦口之媒介也。嘉肴到目、到鼻，色臭便有不同。或净若秋云，或艳如琥珀，其芬芳之气，亦扑鼻而来，不必齿决之、舌尝之，而后知其妙也。然求色不可用糖炒，求香不可用香料。一涉粉饰，便伤至味。"]},{"title":"迟速须知","anchor":"遲速須知","paras":["凡人请客，相约于三日之前，自有工夫平章百味。若斗然客至，急需便餐；作客在外，行船落店︰此何能取东海之水，救南池之焚乎？必须预备一种急就章之菜，如炒鸡片，炒肉丝，炒虾米豆腐，及糟鱼、茶腿之类，反能因速而见巧者，不可不知。"]},{"title":"变换须知","anchor":"變換須知","paras":["一物有一物之味，不可混而同之。犹如圣人设教，因才乐育，不拘一律。所谓君子成人之美也。今见俗厨，动以鸡、鸭、猪、鹅，一汤同滚，遂令千手雷同，味同嚼蜡。吾恐鸡、猪、鹅、鸭有灵，必到枉死城中告状矣。善治菜者，须多设锅、灶、盂、钵之类，使一物各献一性，一碗各成一味。嗜者舌本应接不暇，自觉心花顿开。"]},{"title":"器具须知","anchor":"器具須知","paras":["古语云︰“美食不如美器。”斯语是也。然宣、成、嘉、万，窑器太贵，颇愁损伤，不如竟用御窑，已觉雅丽。惟是宜碗者碗，宜盘者盘，宜大者大，宜小者小，参错其间，方觉生色。若板板于十碗八盘之说，便嫌笨俗。大抵物贵者器宜大，物贱者器宜小。煎炒宜盘，汤羹宜碗，煎炒宜铁锅，煨煮宜砂罐。"]},{"title":"上菜须知","anchor":"上菜須知","paras":["上菜之法︰咸者宜先，淡者宜后；浓者宜先，薄者宜后；无汤者宜先，有汤者宜后。且天下原有五味，不可以咸之一味概之。度客食饱，则脾困矣，须用辛辣以振动之；虑客酒多，则胃疲矣，须用酸甘以提醒之。"]},{"title":"时节须知","anchor":"時節須知","paras":["夏日长而热，宰杀太早，则肉败矣；冬日短而寒，烹饪稍迟，则物生矣。冬宜食牛羊，移之于夏，非其时也。夏宜食干腊，移之于冬，非其时也。辅佐之物，夏宜用芥末，冬宜用胡椒。当三伏天而得冬腌菜，贱物也，而竟成至宝矣。当秋凉时而得行鞭笋，亦贱物也，而视若珍馐矣。有先时而见好者，三月食鲥鱼是也。有后时而见好者，四月食芋艿是也。其他亦可类推。有过时而不可吃者，萝卜过时则心空，山笋过时则味苦，刀鲚过时则骨硬。所谓四时之序，成功者退，精华已竭，搴（音千）裳去之也。"]},{"title":"多寡须知","anchor":"多寡須知","paras":["用贵物宜多，用贱物宜少。煎炒之物多，则火力不透，肉亦不松。故用肉不得过半斤，用鸡、鱼不得过六两。或问︰“食之不足如何？”曰︰“俟食毕后另炒可也。”以多为贵者，白煮肉，非二十斤以外，则淡而无味。粥亦然，非斗米则汁浆不厚，且须扣水，水多物少，则味亦薄矣。"]},{"title":"洁净须知","anchor":"潔淨須知","paras":["切葱之刀，不可以切笋；捣椒之臼，不可以捣粉。闻菜有抹布气者，由其布之不洁也；闻菜有砧板气者，由其板之不净也。“工欲善其事，必先利其器。”良厨先多磨刀，多换布，多刮板，多洗手，然后治菜。至于口吸之烟灰，头上之汗汁，竃上之蝇蚁，锅上之烟煤，一玷入菜中，虽绝好烹庖，如西子蒙不洁，人皆掩鼻而过之矣。"]},{"title":"用纤须知","anchor":"用縴須知","paras":["俗名豆粉为纤者，即拉船用纤也，须顾名思义。因治肉者，要作团而不能合，要作羹而不能腻，故用粉以牵合之。煎炒之时，虑肉贴锅，必至焦老，故用粉以护持之。此纤义也。能解此义用纤，纤必恰当，否则乱用可笑，但觉一片糊涂。《汉制考》：齐曲麸为媒。媒即纤矣。"]},{"title":"选用须知","anchor":"選用須知","paras":["选用之法：小炒肉用后臀，做肉圆用前夹心，煨肉用硬短勒。炒鱼片用青鱼、季鱼，做鱼松用𩽼鱼、鲤鱼。蒸鸡用雌鸡，煨鸡用骟鸡，取鸡汁用老鸡；鸡用雌才嫩，鸭用雄才肥；蒪菜用头，芹韭用根︰皆一定之理。馀可类推。"]},{"title":"疑似须知","anchor":"疑似須知","paras":["味要浓厚，不可油腻；味要清鲜，不可淡薄。此疑似之间，差之毫厘，失以千里。浓厚者，取精多而糟粕去之谓也；若徒贪肥腻，不如专食猪油矣。清鲜者，真味出而俗尘无之谓也；若徒贪淡薄，则不如饮水矣。"]},{"title":"补救须知","anchor":"補救須知","paras":["名手调羹，咸淡合宜，老嫩如式，原无需补救。不得已，为中人说法则：调味者，宁淡毋咸；淡可加盐以救之，咸则不能使之再淡矣。烹鱼者，宁嫩毋老，嫩可加火候以补之，老则不能强之再嫩矣。此中消息，于一切下作料时，静观火色便可参详。"]},{"title":"本分须知","anchor":"本分須知","paras":["满洲菜多烧煮，汉人菜多羹汤，童而习之，故擅长也。汉请满人，满请汉人，各用所长之菜，转觉入口新鲜，不失邯郸故步。今人忘其本分，而要格外讨好。汉请满人用满菜，满请汉人用汉菜，反致依样葫芦，有名无实，画虎不成反类犬矣。秀才下场，专作自己文字，务极其工，自有遇合。若逢一宗师而摹仿之，逢一主考而摹仿之，则掇皮无真，终身不中矣。"]}]},{"title":"戒单","part":1,"items":[{"title":"戒单","anchor":"戒單","paras":["——为政者兴一利，不如除一弊，能除饮食之弊，则思过半矣。作【戒单】。"]},{"title":"戒外加油","anchor":"戒外加油","paras":["俗厨制菜，动熬猪油一锅，临上菜时，勺取而分浇之，以为肥腻。甚至燕窝至清之物，亦复受此玷污。而俗人不知，长吞大嚼，以为得油水入腹。故知前生是饿鬼投来。"]},{"title":"戒同锅熟","anchor":"戒同鍋熟","paras":["同锅熟之弊，已载前“变换须知”一条中。"]},{"title":"戒耳餐","anchor":"戒耳餐","paras":["何谓耳餐？耳餐者，务名之谓也。贪贵物之名，夸敬客之意，是以耳餐，非口餐也。不知豆腐得味，远胜燕窝。海菜不佳，不如蔬笋。余尝谓鸡、猪、鱼、鸭，豪杰之士也，各有本味，自成一家。海参、燕窝，庸陋之人也，全无性情，寄人篱下。尝见某太守宴客，大碗如缸，白煮燕窝四两，丝毫无味，人争夸之。余笑曰︰“我辈来吃燕窝，非来贩燕窝也。”可贩不可吃，虽多奚为？若徒夸体面，不如碗中竟放明珠百粒，则价值万金矣。其如吃不得何？"]},{"title":"戒目食","anchor":"戒目食","paras":["何谓目食？目食者，贪多之谓也。今人慕“食前方丈”之名，多盘叠碗，是以目食，非口食也。不知名手写字，多则必有败笔；名人作诗，烦则必有累句。极名厨之心力，一日之中，所作好菜不过四五味耳，尚难拿准，况拉杂横陈乎？就使帮助多人，亦各有意见，全无纪律，愈多愈坏。余尝过一商家，上菜三撤席，点心十六道，共算食品将至四十馀种。主人自觉欣欣得意，而我散席还家，仍煮粥充饥。可想见其席之丰而不洁矣。南朝孔琳之曰︰“今人好用多品，适口之外，皆为悦目之资。”余以为肴馔横陈，熏蒸腥秽，目亦无可悦也。"]},{"title":"戒穿凿","anchor":"戒穿鑿","paras":["物有本性，不可穿凿为之，自成小巧。即如燕窝佳矣，何必捶以为团？海参可矣，何必熬之为酱？西瓜被切，略迟不鲜，竟有制以为糕者。苹果太熟，上口不脆，竟有蒸之以为脯者。他如《遵生八笺》之秋藤饼，李笠翁之玉兰糕，都是矫揉造作，以杞柳为杯棬，全失大方。譬如庸德庸行，做到家便是圣人，何必索隐行怪乎？"]},{"title":"戒停顿","anchor":"戒停頓","paras":["物味取鲜，全在起锅时极锋而试；略为停顿，便如霉过衣裳，虽锦绣绮罗，亦晦闷而旧气可憎矣。尝见性急主人，每摆菜必一齐搬出。于是厨人将一席之菜，都放蒸笼中，候主人催取，通行齐上。此中尚得有佳味哉？在善烹饪者，一盘一碗，费尽心思；在吃者，卤莽暴戾，囫囵吞下，真所谓得哀家梨，仍复蒸食者矣。余到粤东，食杨兰坡明府鳝羹而美，访其故，曰︰“不过现杀现烹、现熟现吃，不停顿而已。”他物皆可类推。"]},{"title":"戒暴殄","anchor":"戒暴殄","paras":["暴者不恤人功，殄者不惜物力。鸡、鱼、鹅、鸭，自首至尾，俱有味存，不必少取多弃也。尝见烹甲鱼者，专取其裙而不知味在肉中；蒸鲥鱼者，专取其肚而不知鲜在背上。至贱莫如腌蛋，其佳处虽在黄不在白，然全去其白而专取其黄，则食者亦觉索然矣。且予为此言，并非俗人借福之谓，假使暴殄而有益于饮食，犹之可也。暴殄而反累于饮食，又何苦为之？至于烈炭以炙活鹅之掌，剸刀以取生鸡之肝，皆君子所不为也。何也？物为人用，使之死可也，使之求死不得不可也。"]},{"title":"戒纵酒","anchor":"戒縱酒","paras":["事之是非，惟醒人能知之；味之美恶，亦惟醒人能知之。伊尹曰︰“味之精微，口不能言也。”口且不能言，岂有呼呶酗酒之人能知味者乎？往往见拇战之徒，啖佳菜如啖木屑，心不存焉。所谓惟酒是务，焉知其馀，而治味之道扫地矣。万不得已，先于正席尝菜之味，后于撤席逞酒之能，庶乎其两可也。"]},{"title":"戒火锅","anchor":"戒火鍋","paras":["冬日宴客，惯用火锅，对客喧腾，已属可厌，且各菜之味，有一定火候，宜文宜武，宜撤宜添，瞬息难差。今一例以火逼之，其味尚可问哉？近人用烧酒代炭，以为得计，而不知物经多滚，总能变味。或问︰“菜冷奈何？”曰︰“以起锅滚热之菜，不使客登时食尽，而尚能留之以至于冷，则其味之恶劣可知矣。”"]},{"title":"戒强让","anchor":"戒強讓","paras":["治具宴客，礼也。然一肴既上，理宜凭客举著，精肥整碎，各有所好，听从客便，方是道理，何必强让之？常见主人以箸夹取，堆置客前，污盘没碗，令人生厌。须知客非无手无目之人，又非儿童、新妇，怕羞忍饿，何必以村妪小家子之见待之？其慢客也至矣！近日倡家尤多此种恶习，以箸取菜，硬入人口，有类强奸，殊为可恶。长安有甚好请客而菜不佳者，一客问曰︰“我与君算相好乎？”主人曰︰“相好！”客跽（音既，跪下之意）而请曰︰“果然相好，我有所求，必允许而后起。”主人惊问︰“何求？”曰︰“此后君家宴客，求免见招。”合坐为之大笑。"]},{"title":"戒走油","anchor":"戒走油","paras":["凡鱼、肉、鸡、鸭，虽极肥之物，总要使其油在肉中，不落汤中，其味方存而不散。若肉中之油，半落汤中，则汤中之味，反在肉外矣。推原其病有三︰一误于火太猛，滚急水干，重番加水；一误于火势急停，既断复续；一病在于太要相度，屡起锅盖，则油必走。"]},{"title":"戒落套","anchor":"戒落套","paras":["唐诗最佳，而五言八韵之试帖名家不选，何也？以其落套故也。诗尚如此，食亦宜然。今官场之菜，名号有“十六碟”、“八簋（音诡）”、“四点心”之称，有“满汉席”之称，有“八小吃”之称，有“十大菜”之称，种种俗名，皆恶厨陋习。只可用之于新亲上门，上司入境，以此敷衍；配上椅披桌裙，插屏香案，三揖百拜方称。若家居欢宴，文酒开筵，安可用此恶套哉？必须盘碗参差，整散杂进，方有名贵之气象。余家寿筵婚席，动至五六桌者，传唤外厨，亦不免落套。然训练之卒，范我驰驱者，其味亦终竟不同。"]},{"title":"戒混浊","anchor":"戒混濁","paras":["混浊者，并非浓厚之谓。同一汤也，望去非黑非白，如缸中搅浑之水。同一卤也，食之不清不腻，如染缸倒出之浆。此种色味令人难耐。救之之法，总在洗净本身，善加作料，伺察水火，体验酸咸，不使食者舌上有隔皮隔膜之嫌。庾子山论文云︰“索索无真气，昏昏有俗心。”是即混浊之谓也。"]},{"title":"戒苟且","anchor":"戒苟且","paras":["凡事不宜苟且，而于饮食尤甚。厨者，皆小人下材，一日不加赏罚，则一日必生怠玩。火齐未到而姑且下咽，则明日之菜必更加生。真味已失而含忍不言，则下次之羹必加草率。且又不止空赏空罚而已也。其佳者，必指示其所以能佳之由；其劣者，必寻求其所以致劣之故。咸淡必适其中，不可丝毫加减；久暂必得其当，不可任意登盘。厨者偷安。吃者随便，皆饮食之大弊。审问慎思明辨，为学之方也；随时指点，教学相长，作师之道也。于是味何独不然？"]}]},{"title":"海鲜单","part":1,"items":[{"title":"海鲜单","anchor":"海鮮單","paras":["——古八珍并无海鲜之说。今世俗尚之，不得不吾从众。作【海鲜单】。"]},{"title":"燕窝","anchor":"燕窩","paras":["燕窝贵物，原不轻用。如用之，每碗必须二两，先用天泉滚水泡之，将银针挑去黑丝。用嫩鸡汤、好火腿汤、新蘑菇三样汤滚之，看燕窝变成玉色为度。此物至清，不可以油腻杂之；此物至文，不可以武物串之。今人用肉丝、鸡丝杂之，是吃鸡丝、肉丝，非吃燕窝也。且徒务其名，往往以三钱生燕窝盖碗面，如白发数茎，使客一撩不见，空剩粗物满碗，真乞儿卖富，反露贫相。不得已，则蘑菇丝、笋尖丝、鲫鱼肚、野鸡嫩片尚可用也。余到粤东，杨明府冬瓜燕窝甚佳，以柔配柔，以清入清，重用鸡汁、蘑菇汁而已。燕窝皆作玉色，不纯白也。或打作团，或敲成面，俱属穿凿。"]},{"title":"海参三法","anchor":"海參三法","paras":["海参，无味之物，沙多气腥，最难讨好。然天性浓重，断不可以清汤煨也。须检小刺参，先泡去沙泥，用肉汤滚泡三次，然后以鸡、肉两汁红煨极烂。辅佐则用香蕈、木耳，以其色黑相似也。大抵明日访客，则先一日要煨，海参才烂。尝见钱观察家，夏日用芥末、鸡汁拌冷海参丝，甚佳。或切小碎丁，用笋丁、香蕈丁入鸡汤煨作羹。蒋侍郎家用豆腐皮、鸡腿、蘑菇煨海参，亦佳。"]},{"title":"鱼翅二法","anchor":"魚翅二法","paras":["鱼翅难烂，须煮两日，才能摧刚为柔。用有二法︰一用好火腿、好鸡汤，加鲜笋、冰糖钱许煨烂，此一法也；一纯用鸡汤串细萝卜丝，拆碎鳞翅搀和其中，飘浮碗面，令食者不能辨其为萝卜丝、为鱼翅，此又一法也。用火腿者，汤宜少；用萝卜丝者，汤宜多。总以融洽柔腻为佳。若海参触鼻，鱼翅跳盘，便成笑话。吴道士家做鱼翅，不用下鳞，单用上半原根，亦有风味。萝卜丝须出水二次，其臭才去。尝在郭耕礼家吃鱼翅炒菜，妙绝！惜未传其方法。"]},{"title":"鳆鱼","anchor":"鰒魚","paras":["鳆鱼炒薄片甚佳。杨中丞家削片入鸡汤豆腐中，号称鳆鱼豆腐，上加陈糟油浇之。庄太守用大块鳆鱼煨整鸭，亦别有风趣。但其性坚，终不能齿决，火煨三日，才拆得碎。"]},{"title":"淡菜","anchor":"淡菜","paras":["淡菜煨肉加汤，颇鲜，取肉去心，酒炒亦可。"]},{"title":"海蝘","anchor":"海蝘","paras":["海蝘，宁波小鱼也，味同虾米，以之蒸蛋甚佳。作小菜亦可。"]},{"title":"乌鱼蛋","anchor":"烏魚蛋","paras":["乌鱼蛋最鲜，最难服事。须河水滚透，撤沙去臊，再加鸡汤、蘑菇煨烂。龚云若司马家制之最精。"]},{"title":"江瑶柱","anchor":"江瑤柱","paras":["江瑶柱出宁波，治法与蚶、蛏同。其鲜脆在柱，故剖壳时多弃少取。"]},{"title":"蛎黄","anchor":"蠣黃","paras":["蛎黄生石子上。壳与石子胶粘不分。剥肉作羹，与蚶、蛤相似。一名鬼眼。乐清、奉化两县土产，别地所无。"]}]},{"title":"江鲜单","part":2,"items":[{"title":"江鲜单","anchor":"江鮮單","paras":["——郭璞《江赋》鱼族甚繁。今择其常有者治之。作【江鲜单】。"]},{"title":"刀鱼二法","anchor":"刀魚二法","paras":["刀鱼用蜜酒酿、清酱，放盘中，如鲥鱼法，蒸之最佳。不必加水。如嫌刺多，则将极快刀刮取鱼片，用钳抽去其刺。用火腿汤、鸡汤、笋汤煨之，鲜妙绝伦。金陵人畏其多刺，竟油炙极枯，然后煎之。谚曰︰“驼背夹直，其人不活。”此之谓也。或用快刀，将鱼背斜切之，使碎骨尽断，再下锅煎黄，加作料，临食时，竟不知有骨，芜湖陶大太法也。"]},{"title":"鲥鱼","anchor":"鰣魚","paras":["鲥鱼用蜜酒蒸食，如治刀鱼之法便佳。或竟用油煎，加清酱、酒酿亦佳。万不可切成碎块，加鸡汤煮；或去其背，专取肚皮，则真味全失矣。"]},{"title":"鲟鱼","anchor":"鱘魚","paras":["尹文端公自夸治鲟鳇最佳，然煨之太熟，颇嫌重浊。惟在苏州唐氏吃炒鳇鱼片甚佳，其法：切片油炮，加酒、秋油滚三十次，下水再滚，起锅加作料，重用瓜姜、葱花。又一法：将鱼白水煮十滚，去大骨，切小方块；取明骨切小方块，鸡汤去沫，先煨明骨八分熟，下酒、秋油，再下鱼肉，煨二分烂起锅，加葱、椒、韭，重用姜汁一大杯。"]},{"title":"黄鱼","anchor":"黃魚","paras":["黄鱼切小块，酱酒郁一个时辰，沥干。入锅爆炒两面黄，加金华豆豉一茶杯，甜酒一碗，秋油一小杯，同滚。候卤干色红，加糖，加瓜姜收起，有沉浸浓郁之妙。又一法，将黄鱼拆碎，入鸡场作羹，微用甜酱水、芡粉收起之，亦佳。大抵黄鱼亦系浓厚之物，不可以清治之也。"]},{"title":"班鱼","anchor":"班魚","paras":["班鱼最嫩，剥皮去秽，分肝、肉二种，以鸡汤煨之，下酒三分、水二分、秋油一分；起锅时，加姜汁一大碗、葱数茎，杀去腥气。"]},{"title":"假蟹","anchor":"假蟹","paras":["煮黄鱼二条，取肉去骨，加生盐蛋四个，调碎，不拌入鱼肉；起油锅炮，下鸡汤滚，将盐蛋搅匀，加香蕈、葱、姜汁、酒，吃时酌用醋。"]}]},{"title":"特牲单","part":2,"items":[{"title":"特牲单","anchor":"特牲單","paras":["——猪用最多，可称“广大教主”。宜古人有持豚馈食之礼。作【特牲单】。"]},{"title":"猪头二法","anchor":"豬頭二法","paras":["洗净五斤重者，用甜酒三斤；七八斤者，用甜酒五斤。先将猪头下锅同酒煮，下葱三十根、八角三钱，煮二百馀滚；下秋油一大杯、糖一两，候熟后，尝咸淡，再将秋油加减；添开水要漫过猪头一寸，上压重物，大火烧一炷香；退出大火，用文火细煨，收干以腻为度；烂后即开锅盖，迟则走油。","一法：打木桶一个，中用铜帘隔开，将猪头洗净，加作料闷入桶中，用文火隔汤蒸之，猪头熟烂，而其腻垢悉从桶外流出，亦妙。"]},{"title":"猪蹄四法","anchor":"豬蹄四法","paras":["蹄膀一只，不用爪，白水煮烂，去汤；好酒一斤，清酱酒杯半，陈皮一钱，红枣四五个煨烂。起锅时，用葱、椒、酒泼入，去陈皮、红枣，此一法也。","又一法︰先用虾米煎汤代水，加酒、秋油煨之。又一法︰用蹄膀一只，先煮熟，用素油灼皱其皮，再加作料红煨。有土人好先掇食其皮，号称“揭单被”。","又一法︰用蹄膀一个，两钵合之，加酒、加秋油，隔水蒸之，以二枝香为度，号“神仙肉”。钱观察家制最精。"]},{"title":"猪爪、猪筋","anchor":"豬爪、豬筋","paras":["专取猪爪，剔去大骨，用鸡肉场清煨之。筋味与爪相同，可以搭配；有好腿爪，亦可搀入。"]},{"title":"猪肚二法","anchor":"豬肚二法","paras":["将肚洗净，取极厚处，去上下皮，单用中心，切骰子块，滚油炮炒，加作料起锅，以极脆为佳。此北人法也。南人白水加酒煨两枝香，以极烂为度，蘸清盐食之亦可；或加鸡汤作料煨烂，熏切亦佳。"]},{"title":"猪肺二法","anchor":"豬肺二法","paras":["洗肺最难，以冽尽肺管血水，剔去包衣为第一著。敲之、仆之，挂之、倒之，抽管割膜，工夫最细。用酒水滚一日一夜。肺缩小如一片白芙蓉，浮于汤面，再加作料，上口如泥。汤崖少宰宴客，每碗四片，已用四肺矣。近人无此工夫，只得将肺拆碎，入鸡汤煨烂亦佳。得野鸡汤更妙，以清配清故也。用好火腿煨亦可。"]},{"title":"猪腰","anchor":"豬腰","paras":["腰片炒枯则木，炒嫩则令人生疑；不如煨烂，蘸椒盐食之为佳。或加作料亦可。只宜手摘，不宜刀切。但须一日工夫，才得如泥耳。此物只宜独用，断不可搀入别菜中，最能夺味而惹腥。煨三刻则老，煨一日则嫩。"]},{"title":"猪里肉","anchor":"豬里肉","paras":["猪里肉，精而且嫩。人多不食。尝在扬州谢蕴山太守席上食而甘之。云以里肉切片，用纤粉团成小把入虾汤中，加香蕈、紫菜清煨，一熟便起。"]},{"title":"白片肉","anchor":"白片肉","paras":["须自养之猪，宰后入锅，煮到八分熟，泡在汤中，一个时辰取起。将猪身上行动之处，薄片上桌。不冷不热，以温为度。此是北人擅长之菜。南人效之，终不能佳。且零星市脯，亦难用也。寒士请客，宁用燕窝，不用白片肉，以非多不可故也。割法须用小快刀片之，以肥瘦相参，横斜碎杂为佳，与圣人“割不正不食”一语，截然相反。其猪身肉之名目甚多。满洲“跳神肉”最妙。"]},{"title":"红煨肉三法","anchor":"紅煨肉三法","paras":["或用甜酱，或用秋油，或竟不用秋油、甜酱。每肉一斤，用盐三钱，纯酒煨之；亦有用水者，但须熬干水气。三种治法皆红如琉璃，不可加糖炒色。早起锅则黄，当可则红，过迟则红色变紫，而精肉转硬。常起锅盖，则油走而味都在油中矣。大抵割肉虽方，以烂到不见锋棱，上口而精肉俱化为妙。全以火候为主。谚云︰“紧火粥，慢火肉。”至哉言乎！"]},{"title":"白煨肉","anchor":"白煨肉","paras":["每肉一斤，用白水煮八分好起出，去汤；用酒半斤，盐二钱半，煨一个时辰。用原汤一半加入滚干，汤腻为度，再加葱、椒、木耳、韭菜之类。火先武后文。又一法︰每肉一斤，用糖一钱，酒半斤，水一斤，清酱半茶杯；先放酒，滚肉一二十次，加茴香一钱，收水闷烂，亦佳。"]},{"title":"油灼肉","anchor":"油灼肉","paras":["用硬短勒切方块，去筋袢，酒酱郁过，入滚油中炮炙之，使肥者不腻，精者肉松。将起锅时，加葱、蒜，微加醋喷之。"]},{"title":"干锅蒸肉","anchor":"乾鍋蒸肉","paras":["用小磁钵，将肉切方块，加甜酒、秋油，装大钵内封口，放锅内，下用文火干蒸之。以两枝香为度，不用水。秋油与酒之多寡，相肉而行，以盖满肉面为度。"]},{"title":"盖碗装肉","anchor":"蓋碗裝肉","paras":["放手炉上。法与前同。"]},{"title":"磁坛装肉","anchor":"磁壇裝肉","paras":["放砻糠中慢煨。法与前同。总须封口。"]},{"title":"脱沙肉","anchor":"脫沙肉","paras":["去皮切碎，每一斤用鸡子三个，青黄俱用，调和拌肉，再斩碎；入秋油半酒杯，葱末拌匀，用网油一张裹之；外再用菜油四两，煎两面，起出去油；用好酒一茶杯，清酱半酒杯闷透，提起切片；肉之面上加韭菜、香蕈、笋丁。"]},{"title":"晒干肉","anchor":"曬乾肉","paras":["切薄片精肉，晒烈日中，以干为度。用陈大头菜夹片干炒。"]},{"title":"火腿根肉","anchor":"火腿根肉","paras":["火腿切方块，冷水滚三次，去汤沥干；将肉切方块，冷水滚二次，去汤沥干；放清水煨，加酒四两、葱、椒、笋、香蕈。"]},{"title":"台鲞煨肉","anchor":"台鯗煨肉","paras":["作法与火腿煨肉同。鲞易烂，须先煨肉至八分，再加鲞；凉之，则号“鲞冻”。绍兴人菜也。鲞不佳者，不必用。"]},{"title":"粉蒸肉","anchor":"粉蒸肉","paras":["用精肥参半之肉，炒米粉黄色，拌面酱蒸之，下用白菜作垫。熟时不但肉美，菜亦美。以不见水，故味独全。江西人菜也。"]},{"title":"熏煨肉","anchor":"燻煨肉","paras":["先用秋油、酒将肉煨好，带汁上木屑略熏之，不可太久，使干湿参半，香嫩异常。吴小谷广文家，制之精极。"]},{"title":"芙蓉肉","anchor":"芙蓉肉","paras":["精肉一斤，切片，清酱拖过，风干一个时辰。用大虾肉四十个，猪油二两，切骰子大，将虾肉放在猪肉上。一只虾，一块肉，敲扁，将滚水煮熟撩起。熬菜油半斤，将肉片放在眼铜勺内，将滚油灌熟。再用秋油半酒杯，酒一杯，鸡汤一茶杯，熬滚，浇肉片上，加蒸粉、葱、椒，糁上起锅。"]},{"title":"荔枝肉","anchor":"荔枝肉","paras":["用肉切大骨牌片，放白水煮二三十滚撩起；熬菜油半斤，将肉放入炮透撩起，用冷水一激，肉皱撩起；放入锅内，用酒半斤，清酱一小杯，水半斤，煮烂。"]},{"title":"八宝肉","anchor":"八寶肉","paras":["用肉一斤，精、肥各半，白煮一二十滚，切柳叶片。小淡菜二两，鹰爪二两，香蕈一两，花海蜇二两，胡桃肉四个去皮，笋片四两，好火腿二两，麻油一两。将肉入锅，秋油、酒煨至五分熟，再加馀物，海蜇下在最后。"]},{"title":"菜花头煨肉","anchor":"菜花頭煨肉","paras":["用台心菜嫩蕊，微腌，晒干用之。"]},{"title":"炒肉丝","anchor":"炒肉絲","paras":["切细丝，去筋袢皮骨，用清酱、酒郁片时，用菜油熬起，白烟变青烟后，下肉炒匀，不停手，加蒸粉，醋一滴，糖一撮，葱白、韭蒜之类；只炒半斤，大火，不用水。又一法︰用油泡后，用酱水加酒略煨，起锅红色，加韭菜尤香。"]},{"title":"炒肉片","anchor":"炒肉片","paras":["将肉精、肥各半，切成薄片，清酱拌之。入锅油炒，闻响即加酱、水、葱、瓜、冬笋、韭芽，起锅火要猛烈。"]},{"title":"八宝肉圆","anchor":"八寶肉圓","paras":["猪肉精、肥各半，斩成细酱，用松仁、香蕈、笋尖、荸荠、瓜姜之类，斩成细酱，加芡粉和捏成团，放八盘中，加甜酒、秋油蒸之。入口松脆。家致华云︰“肉圆宜切，不宜斩。”必别有所见。"]},{"title":"空心肉圆","anchor":"空心肉圓","paras":["将肉捶碎郁过，用冻猪油一小团作馅子，放在团内蒸之，则油流去，而团子空心矣。此法镇江人最善。"]},{"title":"锅烧肉","anchor":"鍋燒肉","paras":["煮熟不去皮，放麻油灼过，切块加盐，或蘸清酱，亦可。"]},{"title":"酱肉","anchor":"醬肉","paras":["先微腌，用面酱酱之，或单用秋油拌郁，风干。"]},{"title":"糟肉","anchor":"糟肉","paras":["先微腌，再加米糟。"]},{"title":"暴腌肉","anchor":"暴醃肉","paras":["微盐擦揉，三日内即用。","（以上三味，皆冬月菜也。春夏不宜。）"]},{"title":"尹文端公家风肉","anchor":"尹文端公家風肉","paras":["杀猪一口，斩成八块，每块炒盐四钱，细细揉擦，使之无微不到。然后高挂有风无日处。偶有虫蚀，以香油涂之。夏日取用，先放水中泡一宵再煮，水亦不可太多太少，以盖肉面为度。削片时，用快刀横切，不可顺肉丝而斩也。此物惟尹府至精，常以进贡。今徐州风肉不及，亦不知何故。"]},{"title":"家乡肉","anchor":"家鄉肉","paras":["杭州家乡肉好丑不同。有上、中、下三等。大概淡而能鲜，精肉可横咬者为上品。放久即是好火腿。"]},{"title":"笋煨火肉","anchor":"筍煨火肉","paras":["冬笋切方块，火肉切方块，同煨。火腿撤去盐水两遍，再入冰糖煨烂。席武山别驾云︰凡火肉煮好后，若留作次日吃者，须留原汤，待次日将火肉投入汤中滚热才好。若干放离汤，则风燥而肉枯；用白水则又味淡。"]},{"title":"烧小猪","anchor":"燒小豬","paras":["小猪一个，六七斤重者，钳毛去秽，叉上炭火炙之。要四面齐到，以深黄色为度。皮上慢慢以奶酥油涂之，屡涂屡炙。食时酥为上，脆次之，硬斯下矣。旗人有单用酒、秋油蒸者，亦惟吾家龙文弟颇得其法。"]},{"title":"烧猪肉","anchor":"燒豬肉","paras":["凡烧猪肉，须耐性。先炙里面肉，使油膏走入皮内，则皮松脆而味不走。若先炙皮，则肉上之油尽落火上，皮既焦硬，味亦不佳。烧小猪亦然。"]},{"title":"排骨","anchor":"排骨","paras":["取肋条排骨精肥各半者，抽去当中直骨，以葱代之，炙用醋、酱，频频刷上，不可太枯。"]},{"title":"罗蓑肉","anchor":"羅蓑肉","paras":["以作鸡松法作之。存盖面之皮。将皮下精肉斩成碎团，加作料烹熟。聂虚能之。"]},{"title":"端州三种肉","anchor":"端州三種肉","paras":["一罗蓑肉；一锅烧白肉，不加作料，以芝麻、盐拌之；切片煨好，以清酱拌之。三种俱宜于家常。端州聂、李二厨所作。特令杨二学之。"]},{"title":"杨公圆","anchor":"楊公圓","paras":["杨明府作肉圆，大如茶杯，细腻绝伦。汤尤鲜洁，入口如酥。大概去筋去节，斩之极细，肥瘦各半，用芡合匀。"]},{"title":"黄芽菜煨火腿","anchor":"黃芽菜煨火腿","paras":["用好火腿削下外皮，去油存肉。先用鸡汤将皮煨酥，再将肉煨酥，放黄芽菜心，连根切段约二寸许长；加蜜、酒酿及水，连煨半日。上口甘鲜，肉菜俱化，而菜根及菜心，丝毫不散。汤亦美极。朝天宫道主法也。"]},{"title":"蜜火腿","anchor":"蜜火腿","paras":["取好火腿，连皮切大方块，用蜜酒煨极烂，最佳。但火腿好丑、高低判若天渊。虽出金华、兰溪、义乌三处，而有名无实者多。其不佳者，反不如腌肉矣。惟杭州忠清里王三房家，四钱一斤者佳。余在尹文端公苏州公馆吃过一次，其香隔户便至，甘鲜异常。此后不能再遇此尤物矣。"]}]},{"title":"杂牲单","part":3,"items":[{"title":"杂牲单","anchor":"雜牲單","paras":["── 牛、羊、鹿三牲，非南人家常时有之物。然制法不可不知，作杂牲单。"]},{"title":"牛肉","anchor":"牛肉","paras":["买牛肉法，先下各铺定钱，凑取腿筋夹肉处，不精不肥；然后带回家中，剔去皮膜，用三分酒、二分水清煨极烂；再加秋油收汤。此太牢独味孤行者也，不可加别物配搭。"]},{"title":"牛舌","anchor":"牛舌","paras":["牛舌最佳。去皮、撕膜、切片，入肉中同煨。亦有冬腌风干者，隔年食之，极似好火腿。"]},{"title":"羊头","anchor":"羊頭","paras":["羊头毛要去净；如去不净，用火烧之。洗净切开，煮烂去骨。其口内老皮俱要去净。将眼楮切成二块，去黑皮，眼珠不用，切成碎丁。取老肥母鸡汤煮之，加香蕈、笋丁，甜酒四两，秋油一杯。如吃辣，用小胡椒十二颗、葱花十二段；如吃酸，用好米醋一杯。"]},{"title":"羊蹄","anchor":"羊蹄","paras":["煨羊蹄，照煨猪蹄法，分红、白二色。大抵用清酱者红，用盐者白。山药配之宜。"]},{"title":"羊羹","anchor":"羊羹","paras":["取熟羊肉斩小块，如骰子大。鸡汤煨，加笋丁、香蕈丁、山药丁同煨。"]},{"title":"羊肚羹","anchor":"羊肚羹","paras":["将羊肚洗净，煮烂切丝，用本汤煨之。加胡椒、醋俱可。北人炒法，南人不能如其脆。钱屿沙方伯家，锅烧羊肉极佳，将求其法。"]},{"title":"红煨羊肉","anchor":"紅煨羊肉","paras":["与红煨猪肉同。加刺眼核桃，放入去膻。亦古法也。"]},{"title":"炒羊肉丝","anchor":"炒羊肉絲","paras":["与炒猪肉丝同。可以用芡，愈细愈佳。葱丝拌之。"]},{"title":"烧羊肉","anchor":"燒羊肉","paras":["羊肉切大块，重五七斤者，铁叉火上烧之。味果甘脆，宜惹宋仁宗夜半之思也。"]},{"title":"全羊","anchor":"全羊","paras":["全羊法有七十二种，可吃者不过十八九种而已。此屠龙之技，家厨难学。一盘一碗，虽全是羊肉，而味各不同才好。"]},{"title":"鹿肉","anchor":"鹿肉","paras":["鹿肉不可轻得。得而制之，其嫩鲜在獐肉之上。烧食可，煨食亦可。"]},{"title":"鹿筋二法","anchor":"鹿筋二法","paras":["鹿筋难烂。须三日前，先捶煮之，绞出臊水数遍，加肉汁汤煨之，再用鸡汁汤煨；加秋油、酒，芡收汤；不搀他物，便成白色，用盘盛之。如兼用火腿、冬笋、香蕈同煨，便成红色，不收汤，以碗盛之。白色者加花椒细末。"]},{"title":"樟肉","anchor":"樟肉","paras":["制樟肉，与制牛、鹿同。可以作脯。不如鹿肉之活，而细腻过之。"]},{"title":"果子狸","anchor":"果子狸","paras":["果子狸鲜者难得。其腌干者，用蜜酒酿蒸熟，快刀切片上桌。先用米泔水泡一日，去尽盐秽。较火腿觉嫩而肥。"]},{"title":"假牛乳","anchor":"假牛乳","paras":["用鸡蛋清拌蜜、酒酿，打掇入化，上锅蒸之。以嫩腻为主。火候迟便老，蛋清太多亦老。"]},{"title":"鹿尾","anchor":"鹿尾","paras":["尹文端公品味，以鹿尾为第一。然南方人不能常得。从北京来者，又苦不鲜新。余尝得极大者，用菜叶包而蒸之，味果不同。其最佳处，在尾上一道浆耳。"]}]},{"title":"羽族单","part":3,"items":[{"title":"羽族单","anchor":"羽族單","paras":["── 鸡功最巨，诸菜赖之。如善人积阴德而人不知。故令领羽族之首，而以他禽附之。作羽族单。"]},{"title":"白片鸡","anchor":"白片雞","paras":["肥鸡白片，自是太羹元酒之味。尤宜于下乡村、入旅店，烹饪不及之时，最为省便。煮时水不可多。"]},{"title":"鸡松","anchor":"雞鬆","paras":["肥鸡一只，用两腿，去筋骨剁碎，不可伤皮，用鸡蛋清、芡粉、松子肉同剁成块。如腿不敷用，添脯子肉，切成方块，用香油灼黄，起放钵头内，加百花酒半斤、秋油一大杯、鸡油一铁勺，加冬笋、香蕈、姜、葱等。将所馀鸡骨皮盖面，加水一大碗，下蒸笼蒸透，临吃去之。"]},{"title":"生炮鸡","anchor":"生炮雞","paras":["小雏鸡斩小方块，秋油、酒拌，临吃时拿起，放滚油内灼之，起锅又灼，连灼三回，盛起，用醋、酒、粉纤、葱花喷之。"]},{"title":"鸡粥","anchor":"雞粥","paras":["肥母鸡一只，用刀将两脯肉去皮细刮，或用刨刀亦可；只可刮刨，不可斩，斩之便不腻矣。再用馀鸡熬汤下之。吃时加细米粉、火腿屑、松子肉，共敲碎放汤内。起锅时放葱、姜，浇鸡油，或去渣，或存渣俱可。宜于老人。大概斩碎者去渣，刮刨者不去渣。"]},{"title":"焦鸡","anchor":"焦雞","paras":["肥母鸡洗净，整下锅煮。用猪油四两、茴香四个，煮成八分熟﹔再拿香油灼黄，还下原汤熬浓，用秋油、酒、整葱收起。临上片碎，并将原卤浇之，或拌蘸亦可。此杨中丞家法也。方辅兄家亦好。"]},{"title":"捶鸡","anchor":"捶雞","paras":["将整鸡捶碎，秋油、酒煮之。南京高南昌太守家制之最精。"]},{"title":"炒鸡片","anchor":"炒雞片","paras":["用鸡脯肉去皮，斩成薄片。用豆粉、麻油、秋油拌之，芡粉调之，鸡蛋清拌。临下锅加酱、瓜姜、葱花末。须用极旺之火炒。一盘不过四两，火气才透。"]},{"title":"蒸小鸡","anchor":"蒸小雞","paras":["用小雏鸡，整放盘中，加秋油、甜酒、香蕈、笋尖，饭锅上蒸之。"]},{"title":"酱鸡","anchor":"醬雞","paras":["生鸡一只，用清酱浸一昼夜而风干之。此三冬菜也。"]},{"title":"鸡丁","anchor":"雞丁","paras":["取鸡脯子，切骰子小块，入滚油炮炒之，用秋油、酒收起；加荸荠丁、笋丁、香蕈丁拌之，汤以黑色为佳。"]},{"title":"鸡圆","anchor":"雞圓","paras":["斩鸡脯子肉为圆，如酒杯大，鲜嫩如虾圆。扬州臧八太爷家制之最精。法用猪油、萝卜、芡粉揉成，不可放馅。"]},{"title":"蘑菇煨鸡","anchor":"蘑菇煨雞","paras":["口蘑菇四两，开水泡去砂，用冷水漂，牙刷擦，再用清水漂四次，用菜油二两炮透，加酒喷。将鸡斩块放锅内滚，去沫，下甜酒、清酱，煨八分功程，下蘑菇，再煨二分功程，加笋、葱、椒起锅，不用水，加冰糖三钱。"]},{"title":"梨炒鸡","anchor":"梨炒雞","paras":["取雏鸡胸肉切片，先用猪油三两熬熟，炒三四次，加麻油一瓢，芡粉、盐花、姜汁、花椒末各一茶匙，再加雪梨薄片、香蕈小块，炒三四次起锅，盛五寸盘。"]},{"title":"假野鸡卷","anchor":"假野雞卷","paras":["将脯子斩碎，用鸡子一个，调清酱郁之，将网油划碎，分包小包，油里炮透，再加清酱、酒作料，香蕈、木耳，起锅加糖一撮。"]},{"title":"黄芽菜炒鸡","anchor":"黃芽菜炒雞","paras":["将鸡切块，起油锅生炒透，酒滚二三十次，加秋油后滚二三十次，下水滚，将菜切块，俟鸡有七分熟，将菜下锅；再滚三分，加糖、葱各料。其菜要另滚熟才用。每一只用油四两。"]},{"title":"栗子炒鸡","anchor":"栗子炒雞","paras":["鸡斩块，用菜油二两炮，加酒一饭碗，秋油一小杯，水一饭碗，煨七分熟；先将栗子煮熟，同笋下之，再煨三分，起锅下糖一撮。"]},{"title":"灼八块","anchor":"灼八塊","paras":["嫩鸡一只，斩八块，滚油炮透，去油，加清酱一杯、酒半斤，煨熟便起，不用水，用武火。"]},{"title":"珍珠团","anchor":"珍珠團","paras":["熟鸡脯子切黄豆大块，清酱、酒拌匀，用干面滚满，入锅炒。炒用素油。"]},{"title":"黄芪蒸鸡治瘵（音债）","anchor":"黃芪蒸雞治瘵（音債）","paras":["取童鸡未曾生蛋者杀之，不见水，取出肚脏，塞黄芪一两，架箸放锅内蒸之，四面封口，熟时取出。卤浓而鲜，可疗弱症。"]},{"title":"卤鸡","anchor":"鹵雞","paras":["囫囵鸡一只，肚内塞葱三十条、茴香二钱，用酒一斤。秋油一小杯半，先滚一枝香，加水一斤、脂油二两，一齐同煨；待鸡熟，取出脂油。水要用熟水，收浓卤一饭碗才取起；或拆碎，或薄刀片之，仍以原卤拌食。"]},{"title":"蒋鸡","anchor":"蔣雞","paras":["童子鸡一只，用盐四钱、酱油一匙、老酒半茶杯、姜三大片，放砂锅内，隔水蒸烂，去骨，不用水。蒋御史家法也。"]},{"title":"唐鸡","anchor":"唐雞","paras":["鸡一只，或二斤，或三斤，如用二斤者，用酒一饭碗、水三饭碗；用三斤者，酌添。先将鸡切块，用菜油二两，候滚熟，爆鸡要透；先用酒滚一二十滚，再水煮约二三百滚；用秋油一酒杯；起锅时加白糖一钱。唐静涵家法也。"]},{"title":"鸡肝","anchor":"雞肝","paras":["用酒、醋喷炒，以嫩为贵。"]},{"title":"鸡血","anchor":"雞血","paras":["取鸡血为条，加鸡汤、酱、醋、芡粉作羹，宜于老人。"]},{"title":"鸡丝","anchor":"雞絲","paras":["拆鸡为丝，秋油、芥末、醋拌之。此杭州菜也。加笋加芹俱可。用笋丝、秋油、酒炒之亦可。拌者用熟鸡，炒者用生鸡。"]},{"title":"糟鸡","anchor":"糟雞","paras":["糟鸡法，与糟肉同。"]},{"title":"鸡肾","anchor":"雞腎","paras":["取鸡肾三十个，煮微熟，去皮，用鸡汤加作料煨之。鲜嫩绝伦。"]},{"title":"鸡蛋","anchor":"雞蛋","paras":["鸡蛋去壳放碗中，将竹箸打一千回蒸之，绝嫩。凡蛋一煮而老，一千煮而反嫩。加茶叶煮者，以两炷香为度。蛋一百，用盐一两；五十，用盐五钱。加酱煨亦可。其他则或煎或炒俱可。斩碎黄雀蒸之亦佳。"]},{"title":"野鸡五法","anchor":"野雞五法","paras":["野鸡披胸肉，清酱郁过，以网油包，放铁奁（音连）上烧之。作方片可，作卷子亦可，此一法也。切片加作料炒，一法也。取胸肉作丁，一法也。当家鸡整煨，一法也。先用油灼拆丝，加酒、秋油、醋，同芹菜冷拌，一法也。生片其肉，入火锅中，登时便吃，亦一法也。其弊在肉嫩则味不入，味入则肉又老。"]},{"title":"赤炖肉鸡","anchor":"赤燉肉雞","paras":["赤炖肉鸡，洗切净，每一斤用好酒十二两、盐二钱五分、冰糖四钱，研酌加桂皮，同入砂锅中，文炭火煨之。倘酒将干，鸡肉尚未烂，每斤酌加清开水一茶杯。"]},{"title":"蘑菇煨鸡","anchor":"蘑菇煨雞_2","paras":["鸡肉一斤，甜酒一斤，盐三钱，冰糖四钱，蘑菇用新鲜不霉者，文火煨两枝线香为度。不可用水，先煨鸡八分熟，再下蘑菇。"]},{"title":"鸽子","anchor":"鴿子","paras":["鸽子加好火腿同煨，甚佳。不用火腿亦可。"]},{"title":"鸽蛋","anchor":"鴿蛋","paras":["煨鸽蛋法与煨鸡肾同。或煎食亦可，加微醋亦可。"]},{"title":"野鸭","anchor":"野鴨","paras":["野鸭切厚片，秋油郁过，用两片雪梨夹住炮烦之。苏州包道台家制法最精，今失传矣。用蒸家鸭法蒸之，亦可。"]},{"title":"蒸鸭","anchor":"蒸鴨","paras":["生肥鸭去骨，内用糯米一酒杯，火腿丁、大头菜丁、香蕈、笋丁、秋油、酒、小磨麻油、葱花，俱灌鸭肚内，外用鸡汤放盘中，隔水蒸透。此真定魏太守家法也。"]},{"title":"鸭糊涂","anchor":"鴨糊塗","paras":["用肥鸭，白煮八分熟，冷定去骨，拆成天然不方不圆之块，下原场内煨，加盐三钱、酒半斤，捶碎山药，同下锅作纤，临煨烂时，再加姜末、香蕈、葱花。如要浓汤，加放粉纤。以芋代山药亦妙。"]},{"title":"卤鸭","anchor":"滷鴨","paras":["不用水，用酒，煮鸭去骨，加作料食之。高要令杨公家法也。"]},{"title":"鸭脯","anchor":"鴨脯","paras":["用肥鸭，斩大方块，用酒半斤、秋油一杯、笋、香蕈、葱花闷之，收卤起锅。"]},{"title":"烧鸭","anchor":"燒鴨","paras":["用雏鸭上叉烧之。冯观察家厨最精。"]},{"title":"挂卤鸭","anchor":"掛鹵鴨","paras":["塞葱鸭腹，盖闷而烧。水西门许店最精。家中不能作。有黄、黑二色，黄者更妙。"]},{"title":"干蒸鸭","anchor":"乾蒸鴨","paras":["杭州商人何星举家干蒸鸭。将肥鸭一只洗净斩八块，加甜酒、秋油，淹满鸭面，放磁罐中封好，置干锅中蒸之；用文炭火，不用水，临上时，其精肉皆烂如泥。以线香二枝为度。"]},{"title":"野鸭团","anchor":"野鴨團","paras":["细斩野鸭胸前肉，加猪油微纤，调揉成团，入鸡汤滚之。或用本鸭汤亦佳。大兴孔亲家制之甚精。"]},{"title":"徐鸭","anchor":"徐鴨","paras":["顶大鲜鸭一只，用百花酒十二两、青盐一两二钱、滚水一汤碗，冲化去渣沫，再兑冷水七饭碗，鲜姜四厚片，约重一两，同入大瓦盖钵内，将皮纸封固口，用大火笼烧透。大炭吉三元︵约二文一个︶；外用套包一个，将火笼罩定，不可令其走气。约早点时炖起，至晚方好。速则恐其不透，味便不佳矣。其炭吉烧透后，不宜更换瓦钵，亦不宜预先开看。鸭破开时，将清水洗后，用洁净无浆布拭干入钵。"]},{"title":"煨麻雀","anchor":"煨麻雀","paras":["取麻雀五十只，以清酱、甜酒煨之，熟后去爪脚，单取雀胸、头肉，连汤放盘中，甘鲜异常。其他鸟鹊俱可类推。但鲜者一时难得。薛生白常劝人︰﹁勿食人间豢养之物。﹂以野禽味鲜，且易消化。"]},{"title":"煨鹌鹑、黄雀","anchor":"煨鵪鶉、黃雀","paras":["鹌鹑用六合来者最佳。有现成制好者。黄雀用苏州糟加蜜、酒煨烂，下作料与煨麻雀同。苏州沈观察煨黄雀，并骨如泥，不知作何制法。炒鱼片亦精。其厨馔之精，合吴门推为第一。"]},{"title":"云林鹅","anchor":"雲林鵝","paras":["倪云林集中，载制鹅法。整鹅一只，洗净后，用盐三钱擦其腹内，塞葱一帚，填实其中，外将蜜拌酒通身满涂之，锅中一大碗酒、一大碗水蒸之，用竹箸架之，不使鹅身近水。灶内用山茅二束，缓缓烧尽为度。俟锅盖冷后，揭开锅盖，将鹅翻身，仍将锅盖封好蒸之，再用茅柴一束，烧尽为度；柴俟其自尽，不可挑拨。锅盖用绵纸糊封，逼燥裂缝，以水润之。起锅时，不但鹅烂如泥，汤亦鲜美。以此法制鸭，味美亦同。每茅柴一束，重一斤八两。擦盐时，搀入葱、椒末子，以酒和匀。《云林集》中，载食品甚多；只此一法，试之颇效，馀俱附会。"]},{"title":"烧鹅","anchor":"燒鵝","paras":["杭州烧鹅为人所笑，以其生也。不如家厨自烧为妙。"]}]},{"title":"水族有鳞单","part":4,"items":[{"title":"水族有鳞单","anchor":"水族有鱗單","paras":["——鱼皆去鳞，惟鲥鱼不去。我道有鳞而鱼形始全。作水族有鳞单。"]},{"title":"边鱼","anchor":"邊魚","paras":["边鱼活者，加酒、秋油蒸之。玉色为度。一作呆白色，则肉老而味变矣。并须盖好，不可受锅盖上之水气。临起加香蕈、笋尖。或用酒煎亦佳。用酒不用水，号﹁假鲥鱼﹂。"]},{"title":"鲫鱼","anchor":"鯽魚","paras":["鲫鱼先要善买。择其扁身而带白色者，其肉嫩而松；熟后一提，肉即卸骨而下。黑脊浑身者，倔强磋枒，鱼中之喇子也，断不可食。照边鱼蒸法最佳。其次煎吃亦妙。拆肉下可以作羹。通州人能煨之，骨尾俱酥，号﹁酥鱼﹂，利小儿食。然总不如蒸食之得真味也。六合龙池出者，愈大愈嫩，亦奇。蒸时用酒不用水，稍稍用糖以起其鲜。以鱼之小大，酌量秋油、酒之多寡。"]},{"title":"白鱼","anchor":"白魚","paras":["白鱼肉最细。用糟鲥鱼同蒸之，最佳。或冬日微腌，加酒酿糟二日，亦佳。余在江中得网起活者，用酒蒸食，美不可言。糟之最佳，不可太久，久则肉木矣。"]},{"title":"季鱼","anchor":"季魚","paras":["季鱼少骨，炒片最佳。炒者以片薄为贵。用秋油细郁后，用纤粉、蛋清搂之，入油锅炒，加作料炒之。油用素油。"]},{"title":"土步鱼","anchor":"土步魚","paras":["杭州以土步鱼为上品。而金陵人贱之，目为虎头蛇，可发一笑。肉最松嫩。煎之、煮之、蒸之俱可。加腌芥作汤、作羹尤鲜。"]},{"title":"鱼松","anchor":"魚鬆","paras":["用青鱼、𩽼鱼蒸熟，将肉拆下，放油锅中灼之，黄色，加盐花、葱、椒、瓜姜。冬日封瓶中，可以一月。"]},{"title":"鱼圆","anchor":"魚圓","paras":["用白鱼、青鱼活者剖半钉板上，用刀刮下肉，留刺在板上；将肉斩化，用豆粉、猪油拌，将手搅之；放微微盐水，不用清酱，加葱、姜汁作团，成后，放滚水中煮熟撩起，冷水养之，临吃入鸡汤、紫菜滚。"]},{"title":"鱼片","anchor":"魚片","paras":["取青鱼、季鱼片，秋油郁之，加芡粉、蛋清，起油锅炮炒，用小盘盛起，加葱、椒、瓜姜，极多不过六两，太多则火气不透。"]},{"title":"鲢鱼豆腐","anchor":"鰱魚豆腐","paras":["用大鲢鱼煎熟，加豆腐，喷酱、水、葱、酒滚之，俟汤色半红起锅，其头味尤美。此杭州菜也。用酱多少，须相鱼而行。"]},{"title":"醋搂鱼","anchor":"醋摟魚","paras":["用活青鱼切大块，油灼之，加酱、醋、酒喷之，汤多为妙。俟熟即速起锅。此物杭州西湖上五柳居最有名。而今则酱臭而鱼败矣。甚矣！宋嫂鱼羹，徒存虚名。︽梦粱录︾不足信也。鱼不可大，大则味不入；不可小，小则刺多。"]},{"title":"银鱼","anchor":"銀魚","paras":["银鱼起水时，名冰鲜。加鸡汤、火腿汤煨之。或炒食甚嫩。干者泡软，用酱水炒亦妙。"]},{"title":"台鲞","anchor":"台鯗","paras":["台鲞好丑不一。出台州松门者为佳，肉软而鲜肥。生时拆之，便可当作小菜，不必煮食也；用鲜肉同煨，须肉烂时放鲞；否则鲞消化不见矣，冻之即为鲞冻。绍兴人法也。"]},{"title":"糟鲞","anchor":"糟鯗","paras":["冬日用大鲤鱼腌而干之，入酒糟，置坛中，封口。夏日食之。不可用烧酒作泡。用烧酒者，不无辣味。"]},{"title":"虾子勒签鲞","anchor":"蝦子勒簽鯗","paras":["夏日选白净带子勒鲞，放水中一日，泡去盐味，太阳晒干，入锅油煎，一面黄取起，以一面未黄者铺上虾子，放盘中，加白糖蒸之，以一炷香为度。三伏日食之绝妙。"]},{"title":"鱼脯","anchor":"魚脯","paras":["活青鱼去头尾，斩小方块，盐腌透，风干，入锅油煎；加作料收卤，再炒芝麻滚拌起锅。苏州法也。"]},{"title":"家常煎鱼","anchor":"家常煎魚","paras":["家常煎鱼，须要耐性。将鲜鱼洗净，切块盐腌，压扁，入油中两面煎黄，多加酒、秋油，文火慢慢滚之，然后收场作卤，使作料之味全入鱼中。第此法指鱼之不活者而言。如活者，又以速起锅为妙。"]},{"title":"黄姑鱼","anchor":"黃姑魚","paras":["徽州出小鱼，长二三寸，晒干寄来。加酒剥皮，放饭锅上，蒸而食之，味最鲜，号黄姑鱼。"]}]},{"title":"水族无鳞单","part":4,"items":[{"title":"水族无鳞单","anchor":"水族無鱗單","paras":["——鱼无鳞者，其腥加倍，须加意烹饪，以姜、桂胜之。作水族无鳞单。"]},{"title":"汤鳗","anchor":"湯鰻","paras":["鳗鱼最忌出骨。因此物性本腥重，不可过于摆布，失其天真，犹鲥鱼之不可去鳞也。清煨者，以河鳗一条，洗去滑涎，斩寸为段，入磁罐中，用酒水煨烂，下秋油起锅，加冬腌新芥菜作汤，重用葱、姜之类以杀其腥。常熟顾比部家用纤粉、山药干煨，亦妙。或加作料直置盘中蒸之，不用水。家致华分司蒸鳗最佳。秋油、酒四六兑，务使汤浮于本身。起笼时尤要恰好，迟则皮皱味失。"]},{"title":"红煨鳗","anchor":"紅煨鰻","paras":["鳗鱼用酒、水煨烂，加甜酱代秋油，入锅收汤煨干，加茴香、大料起锅。有三病宜戒者︰一皮有皱纹，皮便不酥；一肉散碗中，箸夹不起；一早下盐豉，入口不化。扬州朱分司家制之最精。大抵红煨者以干为贵，使卤味收入鳗肉中。"]},{"title":"炸鳗","anchor":"炸鰻","paras":["择鳗鱼大者，去首尾，寸断之。先用麻油炸熟，取起；另将鲜蒿菜嫩尖入锅中，仍用原油炒透，即以鳗鱼平铺菜上，加作料，煨一炷香。蒿菜分量较鱼减半。"]},{"title":"生炒甲鱼","anchor":"生炒甲魚","paras":["将甲鱼去骨，用麻油炮炒之，加秋油一杯、鸡汁一杯。此真定魏太守家法也。"]},{"title":"酱炒甲鱼","anchor":"醬炒甲魚","paras":["将甲鱼煮半熟，去骨，起油锅炮炒，加酱、水、葱、椒，收汤成卤，然后起锅。此杭州法也。"]},{"title":"带骨甲鱼","anchor":"帶骨甲魚","paras":["要一只半斤重者，斩四块，加脂油三两，起油锅煎两面黄，加水、秋油、酒煨；先武火，后文火，至八分熟加蒜，起锅用葱、姜、糖。甲鱼宜小不宜大。俗号﹁童子脚鱼﹂才嫩。"]},{"title":"青盐甲鱼","anchor":"青鹽甲魚","paras":["斩四块，起油锅炮透。每甲鱼一斤，用酒四两、大茴香三钱、盐一钱半，煨至半好，下脂油二两，切小骰块再煨，加蒜头、笋尖，起时用葱、椒，或用秋油，则不用盐。此苏州唐静涵家法。甲鱼大则老，小则腥，须买其中样者。"]},{"title":"汤煨甲鱼","anchor":"湯煨甲魚","paras":["将甲鱼白煮，去骨拆碎，用鸡汤、秋油、酒煨汤二碗收至一碗，起锅，用葱、椒、姜末掺之。吴竹屿家制之最佳。微用芡，才得汤腻。"]},{"title":"全壳甲鱼","anchor":"全殼甲魚","paras":["山东杨参将家，制甲鱼去首尾，取肉及裙，加作料煨好，仍以原壳覆之。每宴客，一客之前以小盘献一甲鱼。见者竦然，犹虑其动。惜未传其法。"]},{"title":"鳝丝羹","anchor":"鱔絲羹","paras":["鳝鱼煮半熟，划丝去骨，加酒、秋油煨之，微用纤粉，用金针菜、冬瓜、长葱为羹。南京厨者辄制鳝为炭，殊不可解。"]},{"title":"炒鳝","anchor":"炒鱔","paras":["拆鳝丝炒之略焦，如炒肉鸡之法，不可用水。"]},{"title":"段鳝","anchor":"段鱔","paras":["切鳝以寸为段，照煨鳗法煨之，或先用油炙，使坚，再以冬瓜、鲜笋、香蕈作配，微用酱水，重用姜汁。"]},{"title":"虾圆","anchor":"蝦圓","paras":["虾圆照鱼圆法。鸡汤煨之，干炒亦可。大概捶虾时不宜过细，恐失真味。鱼圆亦然。或竟剥虾肉，以紫菜拌之，亦佳。"]},{"title":"虾饼","anchor":"蝦餅","paras":["以虾捶烂，团而煎之，即为虾饼。"]},{"title":"醉虾","anchor":"醉蝦","paras":["带壳用酒炙黄捞起，加清酱、米醋煨之，用碗闷之。临食放盘中，其壳俱酥。"]},{"title":"炒虾","anchor":"炒蝦","paras":["炒虾照炒鱼法，可用韭配。或加冬腌芥菜，则不可用韭矣。有捶扁其尾单炒者，亦觉新异。"]},{"title":"蟹","anchor":"蟹","paras":["蟹宜独食，不宜搭配他物。最好以淡盐汤煮熟，自剥自食为妙。蒸者味虽全，而失之太淡。"]},{"title":"蟹羹","anchor":"蟹羹","paras":["剥蟹为羹，即用原汤煨之，不加鸡汁，独用为妙。见俗厨从中加鸭舌，或鱼翅，或海参者，徒夺其味而惹其腥，恶劣极矣！"]},{"title":"炒蟹粉","anchor":"炒蟹粉","paras":["以现剥现炒之蟹为佳。过两个时辰，则肉干而味失。"]},{"title":"剥壳蒸蟹","anchor":"剝殼蒸蟹","paras":["将蟹剥壳，取肉、取黄，仍置壳中，放五六只在生鸡蛋上蒸之。上桌时完然一蟹，惟去爪脚。比炒蟹粉觉有新式。杨兰坡明府以南瓜肉拌蟹，颇奇。"]},{"title":"蛤蜊","anchor":"蛤蜊","paras":["剥蛤蜊肉加韭菜炒之佳。或为汤亦可。起迟便枯。"]},{"title":"蚶","anchor":"蚶","paras":["蚶有三吃法﹕用热水喷之，半熟去盖，加酒、秋油醉之；或用鸡汤滚熟，去盖入汤；或全去其盖作羹亦可。但宜速起，迟则肉枯。蚶出奉化县，品在蛼螯、蛤蜊之上。"]},{"title":"蛼𧑃","anchor":"蛼𧑃","paras":["先将五花肉切片，用作料闷烂。将蛼螯洗净麻油炒，仍将肉片连卤烹之。秋油要重些，方得有味。加豆腐亦可。蛼螯从扬州来，虑坏，则取壳中肉，置猪油中，可以远行。有晒为干者亦佳。入鸡汤烹之，味在蛏干之上。捶烂蛼螯作饼，如虾饼样煎吃，加作料亦佳。"]},{"title":"程泽弓蛏干","anchor":"程澤弓蟶乾","paras":["程泽弓商人家制蛏干，用冷水泡一日，滚水煮两日，撤汤五次。一寸之干，发开有二寸，如鲜蛏一般，才入鸡汤煨之。扬州人学之，俱不能及。"]},{"title":"鲜蛏","anchor":"鮮蟶","paras":["烹蛏法与蛼螯同。单炒亦可。何春巢家蛏汤豆腐之妙，竟成绝品。"]},{"title":"水鸡","anchor":"水雞","paras":["水鸡去身用腿，先用油灼之，加秋油、甜酒、瓜姜起锅。或拆肉炒之，味与鸡相似。"]},{"title":"熏蛋","anchor":"燻蛋","paras":["将鸡蛋加作料煨好，微微熏干，切片放盘中，可以佐膳。"]},{"title":"茶叶蛋","anchor":"茶葉蛋","paras":["鸡蛋百个，用盐一两、粗茶叶煮两枝线香为度。如蛋五十个，只用五钱盐，照数加减。可作点心。"]}]},{"title":"杂素菜单","part":4,"items":[{"title":"杂素菜单","anchor":"雜素菜單","paras":["──菜有荤素，犹衣有表里也。富贵之人，嗜素甚于嗜荤。作《素菜单》。"]},{"title":"蒋侍郎豆腐","anchor":"蔣侍郎豆腐","paras":["豆腐两面去皮，每块切成十六片，晾干，用猪油热灼，清烟起才下豆腐，略洒盐花一撮，翻身后，用好甜酒一茶杯，大虾米一百二十个；如无大虾米，用小虾米三百个；先将虾米滚泡一个时辰，秋油一小杯，再滚一回，加糖一撮，再滚一回，用细葱半寸许长，一百二十段，缓缓起锅。"]},{"title":"杨中丞豆腐","anchor":"楊中丞豆腐","paras":["用嫩豆腐煮去豆气，入鸡汤，同鳆鱼片滚数刻，加糟油、香蕈起锅。鸡汁须浓，鱼片要薄。"]},{"title":"张恺豆腐","anchor":"張愷豆腐","paras":["将虾米捣碎入豆腐中，起油锅，加作料干炒。"]},{"title":"庆元豆腐","anchor":"慶元豆腐","paras":["将豆豉一茶杯，水泡烂，入豆腐同炒起锅。"]},{"title":"芙蓉豆腐","anchor":"芙蓉豆腐","paras":["用腐脑，放开水泡三次，去豆气，入鸡汤中滚，起锅时加紫菜、虾肉。"]},{"title":"王太守八宝豆腐","anchor":"王太守八寶豆腐","paras":["用嫩片切粉碎，加香蕈屑、蘑菇屑、松子仁屑、瓜子仁屑、鸡屑、火腿屑，同入浓鸡汁中炒滚起锅。用腐脑亦可。用瓢不用箸。孟亭太守云︰﹁此圣祖赐徐健庵尚书方也。尚书取方时，御膳房费一千两。﹂太守之祖楼村先生为尚书门生，故得之。"]},{"title":"程立万豆腐","anchor":"程立萬豆腐","paras":["乾隆廿三年，同金寿门在扬州程立万家食煎豆腐，精绝无双。其豆腐两面黄干，无丝毫卤汁，微有蛼螯鲜味。然盘中并无蛼螯及他杂物也。次日告查宣门，查曰：“我能之！我当特请。”已而，同杭菫浦同食于查家，则上箸大笑；乃纯是鸡、雀脑为之，并非真豆腐，肥腻难耐矣。其费十倍于程，而味远不及也。惜其时，余以妹丧急归，不及向程求方。程逾年亡，至今悔之。仍存其名，以俟再访。"]},{"title":"冻豆腐","anchor":"凍豆腐","paras":["将豆腐冻一夜，切方块，滚去豆味，加鸡汤汁、火腿汁、肉汁煨之。上桌时，撤去鸡、火腿之类，单留香蕈、冬笋。豆腐煨久则松，面起蜂窝，如冻腐矣。故炒腐宜嫩，煨者宜老。家致华分司用蘑菇煮豆腐，虽夏月亦照冻腐之法，甚佳。切不可加荤汤，致失清味。"]},{"title":"虾油豆腐","anchor":"蝦油豆腐","paras":["取陈虾油代清酱炒豆腐。须两面煎黄。油锅要热，用猪油、葱、椒。"]},{"title":"蓬蒿菜","anchor":"蓬蒿菜","paras":["取蒿尖用油灼瘪，放鸡汤中滚之，起时加松菌百枚。"]},{"title":"蕨菜","anchor":"蕨菜","paras":["用蕨菜不可爱惜，须尽去其枝叶，单取直根，洗净煨烂，再用鸡肉汤煨。必买矮弱者才肥。"]},{"title":"葛仙米","anchor":"葛仙米","paras":["将米细捡淘净，煮半烂，用鸡汤、火腿汤煨。临上时，要只见米，不见鸡肉、火腿搀和才佳。此物陶方伯家制之最精。"]},{"title":"羊肚菜","anchor":"羊肚菜","paras":["羊肚菜出湖北。食法与葛仙米同。"]},{"title":"石发","anchor":"石髮","paras":["制法与葛仙米同。夏日用麻油、醋、秋油拌之，亦佳。"]},{"title":"珍珠菜","anchor":"珍珠菜","paras":["制法与蕨菜同。上江新安所出。"]},{"title":"素烧鹅","anchor":"素燒鵝","paras":["煮烂山药，切寸为段，腐皮包，入油煎之，加秋油、酒、糖、瓜姜，以色红为度。"]},{"title":"韭","anchor":"韭","paras":["韭，荤物也。专取韭白，加虾米炒之便佳。或用鲜虾亦可，蚬亦可，肉亦可。"]},{"title":"芹","anchor":"芹","paras":["芹，素物也，愈肥愈妙。取白根炒之，加笋，以熟为度。今人有以炒肉者，清浊不伦。不熟者，虽脆无味。或生拌野鸡，又当别论。"]},{"title":"豆芽","anchor":"豆芽","paras":["豆芽柔脆，余颇爱之。炒须熟烂，作料之味才能融洽。可配燕窝，以柔配柔，以白配白故也。然以极贱而陪极贵，人多嗤之。不知惟巢、由正可陪尧、舜耳。"]},{"title":"茭白","anchor":"茭白","paras":["茭白炒肉、炒鸡俱可。切整段，酱、醋炙之，尤佳。爆肉亦佳。须切片，以寸为度，初出瘦细者无味。"]},{"title":"青菜","anchor":"青菜","paras":["青菜择嫩者，笋炒之。夏日芥末拌，加微醋，可以醒胃。加火腿片，可以作汤。亦须现拔者才软。"]},{"title":"台菜","anchor":"台菜","paras":["炒台菜心最糯，剥去外皮，入蘑菇、新笋作汤。炒食加虾肉，亦佳。"]},{"title":"白菜","anchor":"白菜","paras":["白菜炒食，或笋煨亦可。火腿片煨、鸡汤煨俱可。"]},{"title":"黄芽菜","anchor":"黃芽菜","paras":["此菜以北方来者为佳。或用醋搂，或加虾米煨之，一熟便吃，迟则色、味俱变。"]},{"title":"瓢儿菜","anchor":"瓢兒菜","paras":["炒瓢菜心，以干鲜无汤为贵。雪压后更软。王孟亭太守家制之最精。不加别物，宜用荤油。"]},{"title":"菠菜","anchor":"菠菜","paras":["菠菜肥嫩，加酱水、豆腐煮之。杭人名﹁金镶白玉板﹂是也。如此种菜虽瘦而肥，可不必再加笋尖、香蕈。"]},{"title":"蘑菇","anchor":"蘑菇","paras":["蘑菇不止作汤，炒食亦佳。但口蘑最易藏沙，更易受霉，须藏之得法，制之得直。鸡腿蘑便易收拾，亦复讨好。"]},{"title":"松蕈","anchor":"松蕈","paras":["松蕈加口蘑炒最佳。或单用秋油泡食，亦妙。惟不便久留耳，置各菜中，俱能助鲜。可入燕窝作底垫，以其嫩也。"]},{"title":"面筋二法","anchor":"麵筋二法","paras":["一法，面筋入油锅炙枯，再用鸡汤、蘑菇清煨。一法，不炙，用水泡，切条入浓鸡汁炒之，加冬笋、葱花。章淮树观察家制之最精。上盘时宜毛撕，不宜光切。加虾米泡汁，甜酱炒之，甚佳。"]},{"title":"茄二法","anchor":"茄二法","paras":["吴小谷广文家，将整茄子削皮，滚水泡去苦汁，猪油炙之。炙时须待泡水干后，用甜酱水干煨，甚佳。卢八太爷家，切茄作小块，不去皮，入油灼微黄，加秋油炮炒，亦佳。是二法者，俱学之而未尽其妙，惟蒸烂划开，用麻油、米醋拌，则夏间亦颇可食。或煨干作脯，置盘中。"]},{"title":"苋菜","anchor":"莧菜","paras":["苋须细摘嫩尖，干炒，加虾米或虾仁更佳。不可见汤。"]},{"title":"芋羹","anchor":"芋羹","paras":["芋性柔腻，入荤入素俱可。或切碎作鸭羹，或煨肉，或与豆腐加酱水煨。徐兆璜明府家，选小芋子入嫩鸡煨汤，妙极！惜其制法未传。大抵只用作料，不用水。"]},{"title":"豆腐皮","anchor":"豆腐皮","paras":["将腐皮泡软，加秋油、醋、虾米拌之，宜于夏日。蒋侍郎家入海参用，颇妙。加紫菜、虾肉作汤，亦相宜。或用蘑菇、笋煨清汤，亦佳。以烂为度。芜湖敬修和尚，将腐皮卷筒切段，油中微炙，入蘑菇煨烂，极佳。不可加鸡汤。"]},{"title":"扁豆","anchor":"扁豆","paras":["取现采扁豆，用肉汤炒之，去肉存豆。单炒者油重为佳。以肥软为贵。毛糙而瘦薄者，瘠土所生，不可食。"]},{"title":"瓠子黄瓜","anchor":"瓠子黃瓜","paras":["将蛼鱼切片先炒，加瓠子，同酱汁煨。黄瓜亦然。"]},{"title":"煨木耳香蕈","anchor":"煨木耳香蕈","paras":["扬州定慧庵僧，能将木耳煨二分厚，香蕈三分厚。先取蘑菇熬汁卤。"]},{"title":"冬瓜","anchor":"冬瓜","paras":["冬瓜之用最多。拌燕窝、鱼肉、鳗、鳝、火腿皆可。扬州走慧庵所制尤佳。红如血珀，不用荤汤。"]},{"title":"煨鲜菱","anchor":"煨鮮菱","paras":["煨鲜菱，以鸡汤滚之。上时将汤撤去一半。池中现起者才鲜，浮水面者才嫩。加新栗、白果煨烂尤佳﹔或用糖亦可。作点心亦可。"]},{"title":"豇豆","anchor":"豇豆","paras":["豇豆炒肉，临上时去肉存豆。以极嫩者，抽去其筋。"]},{"title":"煨三笋","anchor":"煨三筍","paras":["将天目笋、冬笋、问政笋，煨入鸡汤，号﹁三笋羹﹂。"]},{"title":"芋煨白菜","anchor":"芋煨白菜","paras":["芋煨极烂，入白菜心烹之，加酱水调和，家常菜之最佳者。惟白菜须新摘肥嫩者，色青则老，摘久则枯。"]},{"title":"香珠豆","anchor":"香珠豆","paras":["毛豆至八九月间晚收者，最阔大而嫩，号﹁香珠豆﹂。煮熟以秋油、酒泡之。出壳可，带壳亦可，香软可爱。寻常之豆，不可食也。"]},{"title":"马兰","anchor":"馬蘭","paras":["马兰头菜，摘取嫩者，醋合笋拌食。油腻后食之，可以醒脾。"]},{"title":"杨花菜","anchor":"楊花菜","paras":["南京三月有杨花菜，柔脆与菠菜相似，名甚雅。"]},{"title":"问政笋丝","anchor":"問政筍絲","paras":["问政笋，即徽州笋也。徽州人送者，多是淡笋干，只好泡烂切丝，用鸡肉汤煨用。龚司马取秋油煮笋，烘干上桌，徽人食之，惊为异味。余笑其如梦之方醒也。"]},{"title":"炒鸡腿蘑菇","anchor":"炒雞腿蘑菇","paras":["芜湖大庵和尚，洗净鸡腿蘑菇去沙，加秋油、酒炒熟，盛盘宴客，甚佳。"]},{"title":"猪油煮萝卜","anchor":"豬油煮蘿蔔","paras":["用熟猪油炒萝卜，加虾米煨之，以极熟为度。临起加葱花，色如琥珀。"]}]},{"title":"小菜单","part":5,"items":[{"title":"小菜单","anchor":"小菜單","paras":["——小菜佐食，如府吏胥徒佐六官也。醒脾解浊，全在于斯。作小菜单。"]},{"title":"笋脯","anchor":"筍脯","paras":["笋脯出处最多，以家园所烘为第一。取鲜笋加盐煮熟，上篮烘之。须昼夜环看，稍火不旺则滚矣。用清酱者，色微黑。春笋、冬笋皆可为之。"]},{"title":"天目笋","anchor":"天目筍","paras":["天目笋多在苏州发卖。其篓中盖面者最佳，下二寸便搀入老根硬节矣。须出重价，专买其盖面者数十条，如集狐成腋之义。"]},{"title":"玉兰片","anchor":"玉蘭片","paras":["以冬笋烘片，微加蜜焉。苏州孙春阳家有咸、甜二种，以咸者为佳。"]},{"title":"素火腿","anchor":"素火腿","paras":["处州笋脯号“素火腿”，即处片也。久之太硬，不如买毛笋自烘之为妙。"]},{"title":"宣城笋脯","anchor":"宣城筍脯","paras":["宣城笋尖，色黑而肥，与天目笋大同小异，极佳。"]},{"title":"人参笋","anchor":"人參筍","paras":["制细笋如人参形，微加蜜水。扬州人重之，故价颇贵。"]},{"title":"笋油","anchor":"筍油","paras":["笋十斤，蒸一日一夜，穿通其节，铺板上，如作豆腐法，上加一板压而榨之，使汁水流出，加炒盐一两，便是笋油。其笋晒干仍可作脯。天台僧制以送人。"]},{"title":"糟油","anchor":"糟油","paras":["糟油出太仓州，愈陈愈佳。"]},{"title":"虾油","anchor":"蝦油","paras":["买虾子数斤，同秋油入锅熬之，起锅用布沥出秋油，乃将布包虾子，同放罐中盛油。"]},{"title":"喇虎酱","anchor":"喇虎醬","paras":["秦椒捣烂，和甜酱蒸之，可用虾米掺入。"]},{"title":"熏鱼子","anchor":"燻魚子","paras":["熏鱼子色如琥珀，以油重为贵。出苏州孙春阳家，愈新愈妙，陈则味变而油枯。"]},{"title":"腌冬菜、黄芽菜","anchor":"醃冬菜、黃芽菜","paras":["腌冬菜、黄芽菜，淡则味鲜，咸则味恶。然欲久放，则非盐不可。尝腌一大坛，三伏时开之，上半截虽臭、烂，而下半截香美异常，色白如玉，甚矣！相士之不可但观皮毛也。"]},{"title":"莴苣","anchor":"萵苣","paras":["食莴苣有二法︰新酱者，松脆可爱；或腌之为脯，切片食甚鲜。然必以淡为贵，咸则味恶矣。"]},{"title":"香干菜","anchor":"香乾菜","paras":["春芥心风干，取梗淡腌，晒干，加酒、加糖、加秋油，拌后再加蒸之，风干入瓶。"]},{"title":"冬芥","anchor":"冬芥","paras":["冬芥名雪里红。一法整腌，以淡为佳；一法取心风干、斩碎，后腌入瓶中，熟后杂鱼羹中，极鲜。或用醋煨入锅中作辣菜亦可，煮鳗鱼、鲫鱼最佳。"]},{"title":"春芥","anchor":"春芥","paras":["取芥心风干、斩碎，腌熟入瓶，号称﹁挪菜﹂。"]},{"title":"芥头","anchor":"芥頭","paras":["芥根切片，入菜同腌，食之甚脆。或整腌，晒干作脯，食之尤妙。"]},{"title":"芝麻菜","anchor":"芝麻菜","paras":["腌芥晒干，斩之碎极，蒸而食之，号﹁芝麻菜﹂。老人所宜。"]},{"title":"腐干丝","anchor":"腐乾絲","paras":["将好腐干切丝极细，以虾子、秋油拌之。"]},{"title":"风瘪菜","anchor":"風癟菜","paras":["将冬菜取心风干，腌后榨出卤，小瓶装之，泥封其口，倒放灰上。夏食之，其色黄，其臭香。"]},{"title":"糟菜","anchor":"糟菜","paras":["取腌过风瘪菜，以菜叶包之，每一小包铺一面香糟，重叠放坛内。取食时，开包食之，糟不沾菜，而菜得糟味。"]},{"title":"酸菜","anchor":"酸菜","paras":["冬菜心风干微腌，加糖、醋、芥末，带卤入罐中，微加秋油亦可。席间醉饱之馀食之，醒脾解酒。"]},{"title":"台菜心","anchor":"台菜心","paras":["取春日台菜心腌之，榨出其卤，装小瓶之中。夏日食之。风干其花，即名菜花头，可以烹肉。"]},{"title":"大头菜","anchor":"大頭菜","paras":["大头菜出南京承恩寺，愈陈愈佳。入荤菜中，最能发鲜。"]},{"title":"萝卜","anchor":"蘿蔔","paras":["萝卜取肥大者，酱一二日即吃，甜脆可爱。有侯尼能制为鲞，剪片如蝴蝶，长至丈许，连翩不断，亦一奇也。承恩寺有卖者，用醋为之，以陈为妙。"]},{"title":"乳腐","anchor":"乳腐","paras":["乳腐，以苏州温将军庙前者为佳，黑色而味鲜。有干、湿二种，有虾子腐亦鲜，微嫌腥耳。广西白乳腐最佳。王库官家制亦妙。"]},{"title":"酱炒三果","anchor":"醬炒三果","paras":["核桃、杏仁去皮，榛子不必去皮。先用油炸脆，再下酱，不可太焦。酱之多少，亦须相物而行。"]},{"title":"酱石花","anchor":"醬石花","paras":["将石花洗净入酱中，临吃时再洗。一名“麒麟菜”。"]},{"title":"石花糕","anchor":"石花糕","paras":["将石花熬烂作膏，仍用刀划开，色如蜜蜡。"]},{"title":"小松蕈","anchor":"小松蕈","paras":["将清酱同松蕈入锅滚热，收起，加麻油入罐中。可食二日，久则味变。"]},{"title":"吐蛈","anchor":"吐蛈","paras":["吐蛈出兴化、泰兴。有生成极嫩者，用酒酿浸之，加糖则自吐其油，名为泥螺，以无泥为佳。"]},{"title":"海蜇","anchor":"海蜇","paras":["用嫩海蜇，甜酒浸之，颇有风味。其光者名为白皮，作丝，酒、醋同拌。"]},{"title":"虾子鱼","anchor":"蝦子魚","paras":["子鱼出苏州。小鱼生而有子。生时烹食之，较美于鲞。"]},{"title":"酱姜","anchor":"醬薑","paras":["生姜取嫩者微腌，先用粗酱套之，再用细酱套之，凡三套而始成。古法用蝉蜕一个入酱，则姜久而不老。"]},{"title":"酱瓜","anchor":"醬瓜","paras":["将瓜腌后，风干入酱，如酱姜之法。不难其甜，而难其脆。杭州施鲁箴家制之最佳。据云︰酱后晒干又酱，故皮薄而皱，上口脆。"]},{"title":"新蚕豆","anchor":"新蠶豆","paras":["新蚕豆之嫩者，以腌芥菜炒之，甚妙。随采随食方佳。"]},{"title":"腌蛋","anchor":"醃蛋","paras":["腌蛋以高邮为佳，颜色红而油多。高文瑞公最喜食之。席间先夹取以敬客。放盘中，总宜切开带壳，黄、白兼用；不可存黄去白，使味不全，油亦走散。"]},{"title":"混套","anchor":"混套","paras":["将鸡蛋外壳微敲一小洞，将清、黄倒出，去黄用清，加浓鸡卤煨就者拌入，用箸打良久，使之融化，仍装入蛋壳中，上用纸封好，饭锅蒸熟，剥去外壳，仍浑然一鸡卵，此味极鲜。"]},{"title":"茭瓜脯","anchor":"茭瓜脯","paras":["茭瓜入酱，取起风干，切片成脯，与笋脯相似。"]},{"title":"牛首腐干","anchor":"牛首腐乾","paras":["豆腐干以牛首僧制者为佳。但山下卖此物者有七家，惟晓堂和尚家所制方妙。"]},{"title":"酱王瓜","anchor":"醬王瓜","paras":["王瓜初生时，择细者腌之入酱，脆而鲜。"]}]},{"title":"点心单","part":5,"items":[{"title":"点心单","anchor":"點心單","paras":["——梁昭明以点心为小食，郑修嫂劝叔“且点心”，由来久矣。作《点心单》。"]},{"title":"鳗面","anchor":"鰻麵","paras":["大鳗一条蒸烂，拆肉去骨，和入面中，入鸡汤清揉之，擀成面皮，小刀划成细条，入鸡汁、火腿汁、蘑菇汁滚。"]},{"title":"温面","anchor":"溫麵","paras":["将细面下汤沥干，放碗中，用鸡肉、香蕈浓卤，临吃，各自取瓢加上。"]},{"title":"鳝面","anchor":"鱔麵","paras":["熬鳝成卤，加面再滚。此杭州法。"]},{"title":"裙带面","anchor":"裙帶麵","paras":["以小刀截面成条，微宽，则号﹁裙带面﹂。大概作面，总以汤多为佳，在碗中望不见面为妙。宁使食毕再加，以便引人入胜。此法扬州盛行，恰甚有道理。"]},{"title":"素面","anchor":"素麵","paras":["先一日将蘑菇熬汁，澄清；次日将笋熬汁，加面滚上。此法扬州定慧庵僧人制之极精，不肯传人。然其大概亦可仿求。其纯黑色的，或云暗用虾汁、蘑菇原汁，只宜澄去泥沙，不重换水；一换水，则原味薄矣。"]},{"title":"蓑衣饼","anchor":"簑衣餅","paras":["干面用冷水调，不可多，揉擀薄后卷拢，再擀薄了，用猪油、白糖铺匀，再卷拢，，擀成薄饼，用猪油烙黄。如要咸的，用葱椒盐亦可。"]},{"title":"虾饼","anchor":"蝦餅","paras":["生虾肉，葱盐、花椒、甜酒脚少许，加水和面，香油灼透。"]},{"title":"薄饼","anchor":"薄餅","paras":["山东孔藩台家制薄饼，薄若蝉翼，大若茶盘，柔腻绝伦。家人如其法为之，卒不能及，不知何故。秦人制小锡罐，装饼三十张。每客一罐。饼小如柑。罐有盖，可以贮。馅用炒肉丝，其细如发。葱亦如之。猪、羊并用，号曰﹁西饼﹂。"]},{"title":"松饼","anchor":"松餅","paras":["南京莲花桥教门方店最精。"]},{"title":"面老鼠","anchor":"麵老鼠","paras":["以热水和面，俟鸡汁滚时，以箸夹入，不分大小，加活菜心，别有风味。"]},{"title":"颠不棱（即肉饺也）","anchor":"顛不棱(即肉餃也轓)","paras":["糊面摊开，裹肉为馅蒸之。其讨好处全在作馅得法，不过肉嫩、去筋、作料而已。余到广东，吃官镇台颠不棱甚佳。中用肉皮煨膏为馅，故觉软美。"]},{"title":"肉馄饨","anchor":"肉餛飩","paras":["作馄饨与饺同。"]},{"title":"韭合","anchor":"韭合","paras":["韭菜切末拌肉，加作料，面皮包之，入油灼之。面内加酥更妙。"]},{"title":"糖饼","anchor":"糖餅","paras":["糖水溲面，起油锅令热，用箸夹入；其作成饼形者，号“软锅饼”。杭州法也。"]},{"title":"烧饼","anchor":"燒餅","paras":["用松子、胡桃仁敲碎，加糖屑、脂油和面炙之，以两面煎黄为度，面加芝麻。扣儿会做，面箩至四五次，则白如雪矣。须用两面锅，上下放火，做奶酥更佳。"]},{"title":"千层馒头","anchor":"千層饅頭","paras":["杨参戎家制馒头，其白如雪，揭之如有千层。金陵人不能也。其法扬州得半，常州、无锡亦得其半。"]},{"title":"面茶","anchor":"麵茶","paras":["熬粗茶汁，炒面兑入，加芝麻酱亦可，加牛乳亦可，微加一撮盐。无乳则加奶酥、奶皮亦可。"]},{"title":"杏酪","anchor":"杏酪","paras":["捶杏仁作浆，挍去渣，拌米粉，加糖熬之。"]},{"title":"粉衣","anchor":"粉衣","paras":["如作面衣之法。加糖、加盐俱可，取其便也。"]},{"title":"竹叶粽","anchor":"竹葉粽","paras":["取竹叶裹白糯米煮之。尖小，如初生菱角。"]},{"title":"萝卜汤团","anchor":"蘿蔔湯糰","paras":["萝卜刨丝滚熟，去臭气，微干，加葱、酱拌之，放粉团中作馅，再用麻油灼之，汤滚亦可。春圃方伯家制萝卜饼，扣儿学会，可照此法作韭菜饼、野鸡饼试之。"]},{"title":"水粉汤团","anchor":"水粉湯糰","paras":["用水粉和作汤团，滑腻异常，中用松仁、核桃、猪油、糖作馅，或嫩肉去筋丝捶烂，加葱末、秋油作馅亦可。作水粉法，以糯米浸水中一日夜，带水磨之，用布盛接，布下加灰，以去其渣，取细粉晒干用。"]},{"title":"脂油糕","anchor":"脂油糕","paras":["用纯糯粉拌脂油，放盘中蒸熟，加冰糖捶碎入粉中，蒸好用刀切开。"]},{"title":"雪花糕","anchor":"雪花糕","paras":["蒸糯饭捣烂，用芝麻屑加糖为馅，打成一饼，再切方块。"]},{"title":"软香糕","anchor":"軟香糕","paras":["软香糕，以苏州都林桥为第一。其次虎丘糕，西施家为第二。南京南门外报恩寺则第三矣。"]},{"title":"百果糕","anchor":"百果糕","paras":["杭州北关外卖者最佳。以粉糯，多松仁、胡桃，而不放橙丁者为妙。其甜处非蜜非糖，可暂可久。家中不能得其法。"]},{"title":"栗糕","anchor":"栗糕","paras":["煮栗极烂，以纯糯粉加糖为糕蒸之，上加瓜仁、松子。此重阳小食也。"]},{"title":"青糕、青团","anchor":"青糕、青團","paras":["捣青草为汁，和粉作粉团，色如碧玉。"]},{"title":"合欢饼","anchor":"合歡餅","paras":["蒸糕为饭，以木印印之，如小珙璧状，入铁架熯之，微用油，方不粘架。"]},{"title":"鸡豆糕","anchor":"雞豆糕","paras":["研碎鸡豆，用微粉为糕，放盘中蒸之。临食，用小刀片开。"]},{"title":"鸡豆粥","anchor":"雞豆粥","paras":["磨碎鸡豆为粥，鲜者最佳，陈者亦可。加山药、茯苓尤妙。"]},{"title":"金团","anchor":"金團","paras":["杭州金团，凿木为挑、杏、元宝之状，和粉搦（音诺）成，入木印中便成。其馅不拘荤素。"]},{"title":"藕粉、百合粉","anchor":"藕粉、百合粉","paras":["藕粉非自磨者，信之不真。百合粉亦然。"]},{"title":"麻团","anchor":"麻團","paras":["蒸糯米捣烂为团，用芝麻屑拌糖作馅。"]},{"title":"芋粉团","anchor":"芋粉團","paras":["磨芋粉晒干，和米粉用之。朝天宫道土制芋粉团、野鸡馅极佳。"]},{"title":"熟藕","anchor":"熟藕","paras":["藕须灌米加糖自煮，并汤极佳。外卖者多用灰水，味变，不可食也。余性爱食嫩藕，虽软熟而以齿决，故味在也。如老藕一煮成泥，便无味矣。"]},{"title":"新栗、新菱","anchor":"新栗、新菱","paras":["新出之栗，烂煮之，有松子仁香。厨人不肯煨烂，故金陵人有终身不知其味者。新菱亦然。金陵人待其老方食故也。"]},{"title":"莲子","anchor":"蓮子","paras":["建莲虽贵，不如湖莲之易煮也。大概小熟，抽心去皮，后下汤，用文火煨之，闷住合盖，不可开视，不可停火。如此两炷香，则莲子熟时，不生骨矣。"]},{"title":"芋","anchor":"芋","paras":["十月天晴时，取芋子、芋头晒之极干，放草中，勿使冻伤。春间煮食，有自然之甘。俗人不知。"]},{"title":"萧美人点心","anchor":"蕭美人點心","paras":["仪真南门外，萧美人善制点心，凡馒头、糕、饺之类，小巧可爱，洁白如雪。"]},{"title":"刘方伯月饼","anchor":"劉方伯月餅","paras":["用山东飞面，作酥为皮，中用松仁、核桃仁、瓜子仁为细末，微加冰糖和猪油作馅。食之不觉甚甜，而香松柔腻，迥异寻常。"]},{"title":"陶方伯十景点心","anchor":"陶方伯十景點心","paras":["每至年节，陶方伯夫人手制点心十种，皆山东飞面所为。奇形诡状，五色纷披。食之皆甘，令人应接不暇。萨制军云︰﹁吃孔方伯薄饼，而天下之薄饼可废；吃陶方伯十景点心，而天下之点心可废。﹂自陶方伯亡，而此点心亦成︽广陵散︾矣。呜呼！"]},{"title":"杨中丞西洋饼","anchor":"楊中丞西洋餅","paras":["用鸡蛋清和飞面作稠水，放碗中。打铜夹剪一把，头上作饼形，如蝶大，上下两面，铜合缝处不到一分。生烈火烘铜夹，撩稠水，一糊一夹一熯，顷刻成饼。白如雪。明如绵纸，微加冰糖、松仁屑子。"]},{"title":"白云片","anchor":"白雲片","paras":["南殊锅巴，薄如绵纸，以油炙之，微加白糖，上口极脆。金陵人制之最精，号﹁白云片﹂。"]},{"title":"风枵（音消）","anchor":"風枵(音消轓)","paras":["以白粉浸透，制小片入猪油灼之，起锅时加糖糁之，色白如霜，上口而化。杭人号曰﹁风枵﹂。"]},{"title":"三层玉带糕","anchor":"三層玉帶糕","paras":["以纯糯粉作糕，分作三层；一层粉，一层猪油、白糖，夹好蒸之，蒸熟切开。苏州人法也。"]},{"title":"运司糕","anchor":"運司糕","paras":["卢雅雨作运司，年已老矣。扬州店中作糕献之，大加称赏。从此遂有﹁运司糕﹂之名。色白如雪，点胭脂，红如桃花。微糖作馅，淡而弥旨。以运司衙门前店作为佳。他店粉粗色劣。"]},{"title":"沙糕","anchor":"沙糕","paras":["糯粉蒸糕，中夹芝麻、糖屑。"]},{"title":"小馒头、小馄饨","anchor":"小饅頭、小餛飩","paras":["作馒头如胡桃大，就蒸笼食之。每箸可夹一双。扬州物也。扬州发酵最佳。手捺之不盈半寸，放松仍隆然而高。小馄饨小如龙眼，用鸡汤下之。"]},{"title":"雪蒸糕法","anchor":"雪蒸糕法","paras":["每磨细粉，用糯米二分，粳米八分为则，一拌粉，将粉置盘中，用凉水细细洒之，以捏则如团、撒则如砂为度。将粗麻筛筛出，其剩下块搓碎，仍于筛上尽出之，前后和匀，使干湿不偏枯。以巾覆之，勿令风干日燥，听用。水中酌加上洋糖则更有味，拌粉与市中枕儿糕法同。一锡圈及锡钱，俱宜洗剔极净，临时略将香油和水，布蘸拭之。每一蒸后，必一洗一拭。一锡圈内将锡钱置妥，先松装粉一小半，将果馅轻置当中，后将粉松装满圈，轻轻搅平，套汤瓶上盖之，视盖口气直冲为度。取出覆之，先去圈，后去钱，饰以胭脂。两圈更递为用。一汤瓶宜洗净，置汤分寸以及肩为度。然多滚则汤易涸，宜留心看视，备热水频添。"]},{"title":"作酥饼法","anchor":"作酥餅法","paras":["冷定脂油一碗，开水一碗，先将油同水搅匀，入生面，尽揉要软，如（手＋干）饼一样，外用蒸熟面入脂油，合作一处，不要硬了。然后将生面做团子，如核桃大，将熟面亦作团子，略小一晕，再将熟面团子包在生面团子中，（手＋干）成长饼，长可八寸，宽二三寸许，然后折叠如碗样，包上穰（音嚷）子。"]},{"title":"天然饼","anchor":"天然餅","paras":["泾阳张荷塘明府家制天然饼，用上白飞面，加微糖及脂油为酥，随意搦成饼样，如碗大，不拘方圆，厚二分许。用洁净小鹅子石衬而熯之，随其自为凹凸，色半黄便起，松美异常。或用盐亦可。"]},{"title":"花边月饼","anchor":"花邊月餅","paras":["明府家制花边月饼，不在山东刘方伯之下。余尝以轿迎其女厨来园制造，看用飞面拌生猪油子团百搦，才用枣肉嵌入为馅，裁如碗大，以手搦其四边菱花样。用火盆两个，上下覆而炙之。枣不去皮，取其鲜也；油不先熬，取其生也。含之上口而化，甘而不腻，松而不滞，其工夫全在搦中，愈多愈妙。"]},{"title":"制馒头法","anchor":"制饅頭法","paras":["偶食新明府馒头，白细如雪，面有银光，以为是北面之故。龙云︰不然，面不分南北，只要罗得极细；罗筛至五次，则自然白细，不必北面也。惟做酵最难。请其庖人来教，学之卒不能松散。(按︰“散”疑为“软”之误)。"]},{"title":"扬州洪府粽子","anchor":"揚州洪府粽子","paras":["洪府制粽，取项高糯米，捡其完善长白者，去其半颗散碎者，淘之极熟，用大箬叶裹之，中放好火腿一大块，封锅闷煨一日一夜，柴薪不断。食之滑腻温柔，肉与米化。或云︰即用火腿肥者斩碎，散置米中。"]}]},{"title":"饭粥单","part":5,"items":[{"title":"饭粥单","anchor":"飯粥單","paras":["——粥饭本也，馀菜末也。本立而道生。作饭粥单。"]},{"title":"饭","anchor":"飯","paras":["王莽云：“盐者，百肴之将。”余则曰：“饭者，百味之本。”诗称：“释之溲溲，烝之浮浮。”是古人亦吃烝饭。然终嫌米汁不在饭中。善煮饭者，虽煮如烝，依旧颗粒分明，入口软糯。其诀有四：一要米好，或“香稻”，或“冬霜”，或“晚米”，或“观音籼”，或“桃花籼”，春之极熟，霉天风摊播之，不使惹霉发疹。一要善淘，淘米时不惜工夫，用手揉擦，使水从箩中淋出，竟成清水，无复米色。一要用火先武后文，闷起得宜。一要相米放水，不多不少，燥湿得宜。往往见富贵人家，讲菜不讲饭，逐末忘本，真为可笑。余不喜汤浇饭，恶失饭之本味故也。汤果佳，宁一口吃汤，一口吃饭，分前后食之，方两全其美。不得已，则用茶、用开水淘之，犹不夺饭之正味。饭之百，在百味之上，知味者，遇好饭不必用菜。"]},{"title":"粥","anchor":"粥","paras":["见水不见米，非粥也；见米不见水，非粥也。必使水米融洽，柔腻如一，而后谓之粥。尹文端公曰：“宁人等粥，毋粥等人。”此真名言，防停顿而味变汤干故也。近有为鸭粥者，入以荤腥；为八宝粥者，入以果品，俱失粥之正味。不得已，则夏用绿豆，冬用黍米，以五谷入五谷，尚属不妨。余常食于某观察家，诸菜尚可，而饭粥粗粝，勉强咽下，归而大病。常戏语人曰：“此是五脏神暴落难时，故自禁受不得。”"]}]},{"title":"茶酒单","part":5,"items":[{"title":"茶酒单","anchor":"茶酒單","paras":["——七碗生风，一杯忘世，非饮用六清不可。作茶酒单。"]},{"title":"茶","anchor":"茶","paras":["欲治好茶，先藏好水。水求中泠、惠泉。人家中何能置驿而办？然天泉水、雪水，力能藏之。水新则味辣，陈则味甘。尝尽天下之茶，以武夷山顶所生、冲开白色者为第一。然入贡尚不能多，况民间乎？其次，莫如龙井。清明前者，号“莲心”，太觉味淡，以多用为妙；雨前最好，一旗一枪，绿如碧玉。收法须用小𥿄包，每包四两，放石灰坛中，过十日则换石灰，上用𥿄盖札住，否则气出而色味全变矣。烹时用武火，用穿心罐，一滚便泡，滚久则水味变矣。停滚再泡，则叶浮矣。一泡便饮，用盖掩之则味又变矣。此中消息，间不容发也。山西裴中丞尝谓人曰：“余昨日过随园，才吃一杯好茶。”呜呼！公山西人也，能为此言。而我见士大夫生长杭州，一入宦场便吃熬茶，其苦如药，其色如血。此不过肠肥脑满之人吃槟榔法也。俗矣！除吾乡龙井外，余以为可饮者，胪列于后。"]},{"title":"武夷茶","anchor":"武夷茶","paras":["余向不喜武夷茶，嫌其浓苦如饮药。然丙午秋，余游武夷到曼亭峰、天游寺诸处。僧道争以茶献。杯小如胡桃，壶小如香橼，每斟无一两。上口不忍遽咽，先嗅其香，再试其味，徐徐咀嚼而体贴之。果然清芬扑鼻，舌有馀甘，一杯之后，再试一二杯，令人释躁平矜，怡情悦性。始觉龙井虽清而味薄矣；阳羡虽佳而韵逊矣。颇有玉与水晶，品格不同之故。故武夷享天下盛名，真乃不忝。且可以瀹至三次，而其味犹未尽。"]},{"title":"龙井茶","anchor":"龍井茶","paras":["杭州山茶，处处皆清，不过以龙井为最耳。每还乡上冢，见管坟人家送一杯茶，水清茶绿，富贵人所不能吃者也。"]},{"title":"常州阳羡茶","anchor":"常州陽羡茶","paras":["阳羡茶，深碧色，形如雀舌，又如巨米。味较龙井略浓。"]},{"title":"洞庭君山茶","anchor":"洞庭君山茶","paras":["洞庭君山出茶，色味与龙井相同。叶微宽而绿过之。采掇最少。方毓川抚军曾惠两瓶，果然佳绝。后有送者，俱非真君山物矣。","此外如六安、银针、毛尖、梅片、安化，槩行黜落。"]},{"title":"酒","anchor":"酒","paras":["余性不近酒，故律酒过严，转能深知酒味。今海内动行绍兴，然沧酒之清，浔酒之洌，川酒之鲜，岂在绍兴下哉！大槩酒似耆老宿儒，越陈越贵，以初开镡者为佳，谚所谓“酒头茶脚”是也。顿法不及则凉，太过则老，近火则味变。须隔水顿，而谨塞其出气处才佳。取可饮者，开列于后。"]},{"title":"金坛于酒","anchor":"金壇于酒","paras":["于文襄公家所造，有甜涩二种，以涩者为佳。一清彻骨，色若松花。其味略似绍兴，而清洌过之。"]},{"title":"德州卢酒","anchor":"德州盧酒","paras":["卢雅两转运家所造，色如于酒，而味略厚。"]},{"title":"四川郫筒酒","anchor":"四川郫筒酒","paras":["郫筒酒，清洌彻底，饮之如梨汁蔗浆，不知其为酒也。但从四川万里而来，鲜有不味变者。余七饮郫筒，惟杨笠湖刺史木簰上所带为佳。"]},{"title":"绍兴酒","anchor":"紹興酒","paras":["绍兴酒，如清官廉吏，不参一毫假，而其味方真。又如名士耆英，长留人间，阅尽世故，而其质愈厚。故绍兴酒，不过五年者不可饮，参水者亦不能过五年。余常称绍兴为名士，烧酒为光棍。"]},{"title":"湖州南浔酒","anchor":"湖州南潯酒","paras":["湖州浔酒，味似绍兴，而清辣过之。亦以过三年者为佳。"]},{"title":"常州兰陵酒","anchor":"常州蘭陵酒","paras":["唐诗有“兰陵美酒郁金香，玉碗盛来琥珀光”之句。余过常州，相国刘文定公饮以八年陈酒，果有琥珀之光。然味太浓厚，不复有清远之意矣。宜兴有蜀山酒，亦复相似。至于无锡酒，用天下第二泉所作，本是佳品，而被市井人苟且为之，遂至浇淳散朴，殊可惜也。据云有佳者，恰未曾饮过。"]},{"title":"溧阳鸟饭酒","anchor":"溧陽鳥飯酒","paras":["余素不饮，丙戌年，在溧水叶比部家，饮乌饭酒至十六杯，傍人大骇，来相劝止。而余犹颓然，未忍释手。其色黑，其味甘鲜，口不能言其妙。据云溧水风俗：生一女，必造酒一坛，以青精饭为之。俟嫁此女，才饮此酒。以故极早亦须十五六年。打瓮时只剩半坛，质能胶口，香闻室外。"]},{"title":"苏州陈三白","anchor":"蘇州陳三白","paras":["乾隆三十年，余饮于苏州周慕庵家。酒味鲜美，上口粘唇，在杯满而不溢。饮至十四杯，而不知是何酒，问之，主人曰：“陈十馀年之三白酒也。”因余爱之，次日再送一坛来，则全然不是矣。甚矣！世间尤物之难多得也。按郑康成周官注盎齐云：“盎者翁翁然，如今酂白。”疑即此酒。"]},{"title":"金华酒","anchor":"金華酒","paras":["金华酒，有绍兴之清，无其涩；有女贞之甜，无其俗。亦以陈者为佳。盖金华一路水清之故也。"]},{"title":"山西汾酒","anchor":"山西汾酒","paras":["既吃烧酒，以狠为佳。汾酒乃烧酒之，至狠者。余谓烧酒者，人中之光棍，县中之酷吏也。打礌台，非光棍不可；除盗贼，非酷吏不可；驱风寒、消积滞，非烧酒不可。汾酒之下，山东膏梁烧次之，能藏至十年，则酒色变绿，上口转甜，亦犹光棍做久，便无火气，殊可交也。常见童二树家泡烧酒十斤，用枸𣏌四两、苍本二两、巴戟天一两、布扎一月，开瓮甚香。如吃猪头、羊尾、“跳神肉”之类，非烧酒不可。亦各有所宜也。","此外如苏州之女贞、福贞、元燥，宣州之豆酒，通州之枣儿红，俱不入流品；至不堪者，扬州之木瓜也，上口便俗。"]}]}],"editions":[{"title":"隨園食單/第一節","rev":9733386},{"title":"隨園食單/第二節","rev":1488906},{"title":"隨園食單/第三節","rev":7911742},{"title":"隨園食單/第四節","rev":7911739},{"title":"隨園食單/第五節","rev":7911748}]}
window.SHORT_TEXTS=[{"id":"zhang","point":"crab","who":"张岱","era":"明末清初","title":"蟹会","source":"维基文库 · 《陶庵梦忆》卷八","poem":false,"url":"https://zh.wikisource.org/zh-hans/陶庵夢憶/卷08#蟹會","revision":2703810,"lines":["食品不加盐醋而五味全者，为蚶、为河蟹。河蟹至十月与稻粱俱肥，壳如盘大，坟起，而紫螯巨如拳，小脚肉出，油油如螾。掀其壳，膏腻堆积如玉脂珀屑，团结不散，甘腴虽八珍不及。一到十月，余与友人兄弟辈立蟹会，期于午后至，煮蟹食之，人六只，恐冷腥，迭番煮之。从以肥腊鸭、牛乳酪。醉蚶如琥珀，以鸭汁煮白菜如玉版。果蓏以谢橘、以风栗、以风菱。饮以玉壶冰，蔬以兵坑笋，饭以新馀杭白，漱以兰雪茶。繇今思之，真如天厨仙供，酒醉饭饱，惭愧惭愧。"]},{"id":"liyu","point":"crab","who":"李渔","era":"清初","title":"蟹","source":"维基文库 · 《闲情偶寄》饮馔部 · 肉食第三","poem":false,"url":"https://zh.wikisource.org/zh-hans/閑情偶寄/飲饌部/肉食第三","revision":1373010,"lines":["予于饮食之美，无一物不能言之，且无一物不穷其想象，竭其幽渺而言之；独于蟹螯一物，心能嗜之，口能甘之，无论终身一日皆不能忘之，至其可嗜可甘与不可忘之故，则绝口不能形容之。此一事一物也者，在我则为饮食中痴情，在彼则为天地间之怪物矣。予嗜此一生。每岁于蟹之未出时，即储钱以待，因家人笑予以蟹为命，即自呼其钱为“买命钱”。自初出之日始，至告竣之日止，未尝虚负一夕，缺陷一时。同人知予癖蟹，召者饷者皆于此日，予因呼九月、十月为“蟹秋”。虑其易尽而难继，又命家人涤瓮酿酒，以备糟之醉之之用。糟名“蟹糟”，酒名“蟹酿”，瓮名“蟹瓮”。向有一婢，勤于事蟹，即易其名为“蟹奴”，今亡之矣。蟹乎！蟹乎！汝于吾之一生，殆相终始者乎！所不能为汝生色者，未尝于有螃蟹无监州处作郡，出俸钱以供大嚼，仅以悭囊易汝。即使日购百筐，除供客外，与五十口家人分食，然则入予腹者有几何哉？蟹乎！蟹乎！吾终有愧于汝矣。","蟹之为物至美，而其味坏于食之之人。以之为羹者，鲜则鲜矣，而蟹之美质何地？以之为脍者，腻则腻矣，而蟹之真味不存。更可厌者，断为两截，和以油、盐、豆粉而煎之，使蟹之色、蟹之香与蟹之真味全失。此皆似嫉蟹之多味，忌蟹之美观，而多方蹂躏，使之泄气而变形者也。世间好物，利在孤行。蟹之鲜而肥，甘而腻，白似玉而黄似金，已造色香味三者之至极，更无一物可以上之。和以他味者，犹之以爝火助日，掬水益河，冀其有裨也，不亦难乎？凡食蟹者，只合全其故体，蒸而熟之，贮以冰盘，列之几上，听客自取自食。剖一筐，食一筐，断一螯，食一螯，则气与味纤毫不漏。出于蟹之躯壳者，即入于人之口腹，饮食之三昧，再有深入于此者哉？凡治他具，皆可人任其劳，我享其逸，独蟹与瓜子、菱角三种，必须自任其劳。旋剥旋食则有味，人剥而我食之，不特味同嚼蜡，且似不成其为蟹与瓜子、菱角，而别是一物者。此与好香必须自焚，好茶必须自斟，僮仆虽多，不能任其力者，同出一理。讲饮食清供之道者，皆不可不知也。","宴上客者势难全体，不得已而羹之，亦不当和以他物，惟以煮鸡鹅之汁为汤，去其油腻可也。","瓮中取醉蟹，最忌用灯，灯光一照，则满瓮俱沙，此人人知忌者也。有法处之，则可任照不忌。初醉之时，不论昼夜，俱点油灯一盏，照之入瓮，则与灯光相习，不相忌而相能，任凭照取，永无变沙之患矣。（此法都门有用之者。）　　○零星水族","予担簦二十年，履迹几遍天下。四海历其三，三江五湖则俱未尝遗一，惟九河未能环绕，以其迂僻者多，不尽在舟车可抵之境也。历水既多，则水族之经食者，自必不少，因知天下万物之繁，未有繁于水族者，载籍所列诸鱼名，不过十之六七耳。常有奇形异状，味亦不群，渔人竟日取之，士人终年食之，咨询其名，皆不知为何物者。无论其他，即吴门、京口诸地所产水族之中，有一种似鱼非鱼，状类河〔豚〕而极小者，俗名“斑子鱼”，味之甘美，几同乳酪，又柔滑无骨，真至味也，而《本草》、《食物》诸书，皆所不载。近地且然，况寥廓而迂僻者乎？海错之至美，人所艳羡而不得食者，为闽之“西施舌”、“江瑶柱”二种。“西施舌”予既食之，独“江瑶柱”未获一尝，为入闽恨事。所谓“西施舌”者，状其形也。白而洁，光而滑，入口咂之，俨然美妇之舌，但少朱唇皓齿牵制其根，使之不留而即下耳。此所谓状其形也。若论鲜味，则海错中尽有过之者，未甚奇特，朵颐此味之人，但索美舌而咂之，即当屠门大嚼矣。其不甚著名而有异味者，则北海之鲜鳓，味并鲥鱼，其腹中有肋，甘美绝伦。世人以在鲟鳇腹中者为“西施乳”，若与此肋较短长，恐又有东家西家之别耳。　　河〔豚〕为江南最尚之物，予亦食而甘之。但询其烹饪之法，则所需之作料甚繁，合而计之，不下十余种，且又不可缺一，缺一则腥而寡味。然则河〔豚〕无奇，乃假众美成奇者也。有如许调和之料施之他物，何一不可擅长，奚必假杀人之物以示异乎？食之可，不食亦可。若江南之鲚，则为春馔中妙物。食鲥鱼及鲟鳇有厌时，鲚则愈嚼愈甘，至果腹而犹不能释手者也。"],"note":"电子底本有三处「河」后的字无法显示，依文意暂拟作〔豚〕。"},{"id":"ln2","point":"biluo","who":"王应奎","era":"清","title":"碧螺春","source":"维基文库 · 《柳南续笔》卷二","poem":false,"url":"https://zh.wikisource.org/zh-hans/柳南續筆/卷2#碧螺春","revision":1331978,"lines":["洞庭东山碧螺峰石壁产野茶数株，每岁土人持竹筐采归，以供日用，历数十年如是，未见其异也！康熙某年，按候以采，而其叶较多，筐不胜贮，因置怀间，茶得热气，异香忽发，采茶者争呼“吓杀人香”。“吓杀人”者，吴中方言也，因遂以名是茶云。自是以后，每值采茶，土人男女长幼务必沐浴更衣，尽室而往，贮不用筐，悉置怀间。而土人朱元正，独精制法，出自其家，尤称妙品，每斤价值三两。己卯岁，车驾幸太湖，宋公购此茶以进，上以其名不雅，题之曰碧螺春。自是地方大吏岁必采办，而售者往往以伪乱真。元正没，制法不传，即真者亦不及曩时矣！"]},{"id":"lutong","point":"yangxian","who":"卢仝","era":"唐","title":"走笔谢孟谏议寄新茶","source":"维基文库 · 《全唐诗》卷三百八十八","poem":true,"url":"https://zh.wikisource.org/zh-hans/走筆謝孟諫議寄新茶","revision":1981973,"lines":["日高丈五睡正浓，军将打门惊周公。","口云谏议送书信，白绢斜封三道印。","开缄宛见谏议面，手阅月团三百片。","闻道新年入山里，蛰虫惊动春风起。","天子须尝阳羡茶，百草不敢先开花。","仁风暗结珠琲瓃，先春抽出黄金芽。","摘鲜焙芳旋封裹，至精至好且不奢。","至尊之馀合王公，何事便到山人家。","柴门反关无俗客，纱帽笼头自煎吃。","碧云引风吹不断，白花浮光凝碗面。","一碗喉吻润，两碗破孤闷。","三碗搜枯肠，唯有文字五千卷。","四碗发轻汗，平生不平事， 尽向毛孔散。","五碗肌骨清，六碗通仙灵。","七碗吃不得也，唯觉两腋习习清风生。","蓬来山，在何处，玉川子。","乘此清风欲归去，山上群仙司下土。","地位清高隔风雨，安得知百万亿苍生命，堕在巅崖受辛苦。","便为谏议问苍生，到头还得苏息否。"]},{"id":"yuan","point":"guzhu","who":"袁高","era":"唐","title":"茶山诗","source":"维基文库 · 《全唐诗》卷三百一十四","poem":true,"url":"https://zh.wikisource.org/zh-hans/茶山詩","revision":112077,"lines":["禹贡通远俗，所图在安人。","后王失其本，职吏不敢陈。","亦有奸佞者，固兹欲求伸。","动生千金费，日使万姓贫。","我来顾渚源，得与茶事亲。","甿辍耕农来，采采实苦辛。","一夫且当役，尽室皆同臻。","扪葛上欹壁，蓬头入荒榛。","终朝不盈掬，手足皆鳞皴。","悲嗟遍空山，草木为不春。","阴岭芽未吐，使者牒已频。","心争造化力，先走银台均。","选纳无昼夜，捣声昏继晨。","众工何枯槁，俯视弥伤神。","皇帝尚巡狩，东效路多堙。","周围绕天涯，所献愈艰勤。","况值兵革困，重兹困疲民。","未知供御余，谁合分此珍？","顾省黍邦守，又惭复固循。","茫茫沧海间，丹愤何由申！"]},{"id":"ling","point":"ling","who":"李日华","era":"明","title":"小青菱","source":"维基文库 · 《浙江通志》卷一百二引《紫桃轩杂缀》","poem":false,"url":"https://zh.wikisource.org/zh-hans/浙江通志_(四庫全書本)/卷102","revision":14218851,"lines":["两角而弯者为菱，四角而芒者为芰。吾地小青菱，被水而生，味甘美，熟之可代餐饭。其花鲜白，幽香与𬞟蓼同时，正所谓芰也。春秋时吾地入楚，屈到所嗜，其即此耶？此物东不至魏塘，西不逾𨺗门，南不及半路，北不过平望，周遮止百里内耳。"],"note":"此为《浙江通志》「菱芰」条所引文字，题目与标点为编者所加。「𨺗门」即陡门，南界随引文作「半路」。"},{"id":"song","point":"lakeCrab","who":"黄子云","era":"清","title":"食蟹歌","source":"苏州工业园区档案管理中心 · 〈阳澄湖清水大闸蟹〉所载诗文","poem":true,"url":"https://www.sipac.gov.cn/szdaglzx/yqfzrwls/202102/eeeed04ada82457cb5b2c65d89ba82eb.shtml","revision":null,"lines":["西湖湖蟹兴高秋，品馔独此生平求。","荻枫萧萧鸿叫野，乘兴鼓枻横泾游。","横泾地主我旧姻，门前曲绕西湖流。","村墟九月簖未除，到即先与比邻谋。","仆僮提筐复四出，黄昏归到声啁啾。","青丝挽束授饔人，呼婢取酒须新篘。","酱醋姜韭寻常味，于此佐助皆珍馐。","移时磊落登盘筵，气犹奋怒张两眸。","捧杯大笑号众中，食多我者同寇仇。","灯前攘腕了不顾，老眼久注探其尤。","爰红人手未须臾，砉然擘落轮囷兜。","柔腻或白芙蓉脂，垒块咸赤丹砂毬。","肉房栉比犬牙错，细理剔抉情绸缪。","巨螯荤角霜柔毛，偏旁大小如吴钩。","齿力宛转碎脱之，肌雪入口无停留。","若肥若瘠尽饕餮，毫锐不肯轻弃投。","霜月皑皑光照户，素娥流延久莫收。","从酉至亥始罢席，计觥不觉逾百筹。","醉看坐客恣狼藉，乖脐残爪森戈矛。","左右岂无芻豢列，对之于我行云浮。","齐州盛称淮南闸，岭海一网千万头。","往昔华筵颇餍饫，如斯甘美莫与俦。","吾闻皇天恶不仁，一物戕害非身修。","矧兹百年含糗夫，口腹讵可穷遐搜。","呜呼：君不见，夷齐薇蕨颜箪瓢，未闻寿考封公侯。"],"note":"所据录文在「西湖」后注阳澄湖。注语移至此处，诗文按句分行。"}]

;
// Public-domain originals only. Each record is a complete poem or a complete
// member of a sequence. Text is in simplified Chinese with reading punctuation.
window.ATLAS_POEMS = [
  {
    id: 'wujiang', point: 'lu', who: '张翰', era: '西晋', title: '思吴江歌',
    lines: [
      '秋风起兮木叶飞，吴江水兮鲈鱼肥。',
      '三千里兮家未归，恨难禁兮仰天悲。'
    ],
    source: '苏州市地方志编纂委员会办公室〈昆山市周庄镇〉引文',
    url: 'https://dfzb.suzhou.gov.cn/dfzb/szdq/202309/d46fe99f06ae415ea0657520491f20cc.shtml',
    note: '此处从苏州地方志所引。维基文库《思吴江歌》另作「佳景时」「鲈正肥」「恨难得」。'
  },
  {
    id: 'jiying', point: 'lu', who: '苏轼', era: '北宋', title: '戏书吴江三贤画像三首·张翰',
    lines: [
      '浮世功名食与眠，季鹰真得水中仙。',
      '不须更说知几早，直为鲈鱼也自贤。'
    ],
    source: '维基文库 · 《吴郡志》四库全书本卷十三',
    url: 'https://zh.wikisource.org/zh-hans/吳郡志_(四庫全書本)/卷13',
    note: '组诗第二首，题张翰像。《吴郡志》题作《书三贤画诗》，此处取其「功名」「知几」的写法。'
  },
  {
    id: 'yugezi', point: 'xisaishan', who: '张志和', era: '唐', title: '渔歌子·西塞山前白鹭飞',
    lines: [
      '西塞山前白鹭飞，桃花流水鳜鱼肥。',
      '青箬笠，绿蓑衣，斜风细雨不须归。'
    ],
    source: '维基文库 · 《御定全唐诗》四库全书本卷八百九十',
    url: 'https://zh.wikisource.org/zh-hans/御定全唐詩_(四庫全書本)/卷890',
    note: '《御定全唐诗》题作《渔父》，共五首。此处录第一首。'
  },
  {
    id: 'chashan', point: 'guzhu', who: '白居易', era: '唐',
    title: '夜闻贾常州、崔湖州茶山境会想羡欢宴因寄此诗',
    lines: [
      '遥闻境会茶山夜，珠翠歌钟俱绕身。',
      '盘下中分两州界，灯前合作一家春。',
      '青娥递舞应争妙，紫笋齐尝各斗新。',
      '自叹花时北窗下，蒲黄酒对病眠人。'
    ],
    source: '维基文库 · 《全唐诗》卷四百四十七',
    url: 'https://zh.wikisource.org/zh-hans/夜聞賈常州、崔湖州茶山境會想羨歡宴因寄此詩'
  },
  {
    id: 'erquan', point: 'huishan', who: '苏轼', era: '北宋',
    title: '惠山谒钱道人烹小龙团登绝顶望太湖',
    lines: [
      '踏遍江南南岸山，逢山未免更留连。',
      '独携天上小团月，来试人间第二泉。',
      '石路萦回九龙脊，水光翻动五湖天。',
      '孙登无语空归去，半岭松声万壑传。'
    ],
    source: '维基文库 · 《东坡全集》',
    url: 'https://zh.wikisource.org/zh-hans/惠山謁錢道人烹小龍團登絕頂望太湖'
  }
]

;
// Original reading notes. Keys identify the map entry and its selected voice.
// The person in the key may be the subject of the source rather than its author.
window.GUIDES = {
  'xun:文潇': {
    title: '一座山，先喝后吃',
    source: '文潇《常熟话休闲》 · 《人民日报海外版》2013年7月19日第15版',
    paras: [
      '跟着常建的诗进兴福寺，越往里走越静。文潇借这几句唐诗起头，笔锋一转，寺旁的茶园里竟已找不出一个空座。两幅早晨，隔着一道山门。',
      '我想在这儿要一张临窗的桌子。杯里泡着虞山的绿茶，面上浇着虞山松林里采来的蕈。寻常说到一座山的滋味，多半只许给一盏茶。常熟人肯多坐一会儿，还能把山吃下去。'
    ],
    related: 'ao', reason: '常熟把松林里的鲜味留在油里，昆山的面油又借了谁的鲜？'
  },
  'yangshan:顾岫荫': {
    title: '菜场里舍不得买的桃',
    source: '顾岫荫《阳山水蜜桃——无锡风物志》 · 搜狐号「雨巷深深」2022年8月6日刊载',
    paras: [
      '在崇安寺菜场，顾岫荫记得两样盛桃的家什。阿婆的竹篓里，可以拣几只回去。挑担人把更好的桃子一只只排进笼屉，看了又看，终究舍不得买。',
      '写到篇末，面前已经摆着阳山朋友送来的桃子。读这一头一尾，仿佛看见同一只手，早年在摊前迟疑，过了许多年，终于可以从容地往自家桌上伸去。桃熟得快，有些人的这一口却等得很久。'
    ],
    related: 'xishan', reason: '杨忠明记得的杨梅，有一回熟到落了一地，竟无人去捡。'
  },
  'yinyu:无锡市档案史志馆': {
    title: '借一船桑叶',
    source: '无锡市档案史志馆《太湖银鱼》 · 无锡市党史方志办公室网站，2012年7月31日',
    paras: [
      '传说里有两条船。桑珠不肯嫁给桑园主，一家人便被断了桑叶。父女俩摇着乌篷船，连夜去湖州投亲。那边有位阿姨，肯借给他们一船叶子。',
      '等另一条船出场，蚕已化鱼。桑园主乘着彩船来抢亲，黑龙扫翻了船，小鱼一齐翻起白浪。最牵挂的还是头一条船。它回到岸边，船里装着救急的叶子，家里却已没有一条蚕等着吃了。'
    ],
    related: 'xisaishan', reason: '沿着父女借桑叶的水路去湖州，看看张志和画里的小船。'
  },
  'xisaishan:王兆鹏': {
    title: '隔着两幅画找一座山',
    source: '王兆鹏《张志和〈渔父〉词的西塞山考实》 · 《文学遗产》2024年第1期，参读四川大学中国俗文化研究所所载摘要',
    paras: [
      '王兆鹏找西塞山，找到一幅已经失传的画。张志和自己画过《清江渔钓图》，宋人洪皓曾经收藏。画中小船上的人穿什么衣裳，今天还可以从洪皓的儿子洪迈笔下读到。',
      '有意思的是，洪迈把这段回忆写在另一幅画的跋里。那是李结的《西塞渔社图》。两卷山水在一篇跋里相遇，给湖州说添了一重凭据。至于该把船泊在哪一座山脚，仍可存疑。'
    ],
    related: 'ling', reason: '到嘉兴换一种找法，李日华从一颗菱角的生长范围下笔。'
  },
  'xishan:杨忠明': {
    title: '杨梅落地的声音',
    source: '杨忠明《丹实累累照路隅》 · 《新民晚报》夜光杯，2017年6月15日',
    paras: [
      '一篇写洞庭山杨梅的文章，最先让人听见的声音从广东传来。丹霞山一间宾馆门口，山雀吃不尽树上的杨梅。下着雨，果子熟透了，一颗一颗往地上落。',
      '读到末尾，地点换成江西。那年杨忠明插秧，见山坡上有野杨梅，爬得手脚都划破了。一个人写馋，可以把嘴里的滋味暂且搁下。先让你听见果子落地，再叫你看看他身上的伤。'
    ],
    related: 'yangshan', reason: '果子就在眼前，顾岫荫写的却是另一种伸不出手的时刻。'
  },
  'bing:茅盾': {
    title: '弄堂里也有野火',
    source: '张卓君《打开茅盾的“朋友圈”，桐乡人特别想念他和鲁迅都爱的野火饭》 · 潮新闻，2023年11月16日',
    paras: [
      '姑嫂饼从乌镇带出来，打开就能待客。茅盾家请鲁迅吃的另一样家乡饭，光是名字就有点难为上海的厨房。叫作野火饭，弄堂里上哪儿找一片田？',
      '按孔海珠的记述，茅盾夫人孔德沚想请邻居尝尝家乡菜，和从乌镇来的由珍商量出了这锅饭。笋丁、肉丁跟着米一块儿煮。田野离得远，两家人住得近，出门穿过一条弄堂就到了。'
    ],
    related: 'xun', reason: '到了常熟，看看一桌早茶怎样分得出老邻居和远客。'
  },
  'ling:李日华': {
    title: '一颗菱究竟有几只角',
    source: '明 · 李日华《紫桃轩杂缀》卷三，参校《浙江通志》卷一百二所引',
    paras: [
      '翻到李日华写小青菱的那一条，先要数角。两角弯弯的叫菱，四角带尖的叫芰。偏偏到了自家乡里的小青菱，他端详一番，认定该叫芰。若把今天嘉兴那颗圆滚滚的无角菱放在他掌心，他又会怎么叫？',
      '旧笔记里还留着两件小事。开花时，花色白，香气幽微。等到收菱，煮熟了可以当饭。说起来，花香和饱腹，恰好隔着一季水光。'
    ],
    related: 'heye', reason: '西塘也有一缕水上花叶的香气，揭开蒸肉的荷叶才能闻到。'
  },
  'ling:金庸': {
    title: '说它像馄饨的人',
    source: '金庸《射雕英雄传》相关文字据浙江宣传《小小南湖菱，别样思乡情》转引，2023年10月29日',
    paras: [
      '金庸写到南湖，称这东西为没角菱。平常把「菱角」两个字念得多顺口，到这里，偏要把后一个字拿掉，才认得出嘉兴来。',
      '乡里还给它起了好些小名。说像元宝，眼光落在两头。叫作和尚菱，摸一摸，光溜溜的。我最想认识那个管它叫馄饨菱的人。剥开绿壳之前，他心里大约已经有了一双筷子，和一碗浮着葱花的清汤。'
    ],
    related: 'bing', reason: '从馄饨菱到姑嫂饼，乌镇人拿一枚棋子比大小。'
  },
  'heye:王太生': {
    title: '诗还没写，粥已想好',
    source: '王太生《新荷一尺高》 · 《张家港日报》2024年7月13日第4版',
    paras: [
      '在西塘吃粉蒸肉，荷叶用过一回。到了文章快收尾处，王太生索性在心里摆起一桌酒。约个写诗的朋友到塘边来，拿荷叶包花生米、猪头肉，酒喝到兴头上，就着眼前的荷塘谈诗。',
      '谁知那位朋友望着满塘的好材料，先想到了回去熬粥。读到这里，我倒喜欢这顿想象中的酒席。诗人替荷叶想了许多用处，荷叶也替诗人解了一回围。'
    ],
    related: 'biluo', reason: '再去东山看一看，茶香怎样隔着衣襟透出来。'
  },
  'ao:陈秀英': {
    title: '一条青鱼，吃出三回',
    source: '苏州非物质文化遗产信息网《昆山奥灶面制作技艺》 · 陈秀英为文中所记的面馆经营者',
    paras: [
      '点一碗红油爆鱼面，眼睛先去找那块鱼。昆山的做法偏把它另盛在瓷盘里。先把盘子推远一点，单尝一口面汤，鱼味还在不在？',
      '翻开这门手艺的记录，熬汤的料单里竟有青鱼鳞。再看汤面那层红油，原来是炸过爆鱼的菜油。鳞入汤，香留在油里，末了再夹一筷子盘里的肉。一条鱼分了三路，在吃面的人嘴里才聚齐。'
    ],
    related: 'xun', reason: '沿湖去常熟，换一碗借松蕈的香气来做油的面。'
  }
}

;
// 地名用于书内对照。经纬度为当代大致方位，非清代地址。资料见 places.md。
window.BOOK_PLACES=[
 {"id":"suzhou","name":"苏州","lon":120.62,"lat":31.3,"scope":"城","terms":["苏州","吴门"],"note":"吴门是苏州的旧称。城中卖的是秋油，孙春阳家的玉兰片又分咸甜两种。"},
 {"id":"hangzhou","name":"杭州","lon":120.17,"lat":30.25,"scope":"城","terms":["杭州","杭人"],"note":"袁枚的故乡。杭州的土步鱼，到金陵竟换了个名字。"},
 {"id":"nanjing","name":"南京","lon":118.78,"lat":32.04,"scope":"城","terms":["南京","金陵"],"note":"金陵是南京旧称。书里常把这座城的口味同杭州、扬州放在一起谈。"},
 {"id":"yangzhou","name":"扬州","lon":119.44,"lat":32.4,"scope":"城","terms":["扬州"],"note":"乾隆二十三年，袁枚在城里吃过程立万的煎豆腐。那张没能讨来的方子，他惦记了很久。"},
 {"id":"shaoxing","name":"绍兴","lon":120.58,"lat":30,"scope":"城","terms":["绍兴"],"note":"写台鲞时说的是绍兴人的吃法，读到酒单，「绍兴」又常常代指一杯酒。"},
 {"id":"zhenjiang","name":"镇江","lon":119.46,"lat":32.21,"scope":"城","terms":["镇江"],"note":"袁枚挑剔镇江醋的酸味，却夸镇江人擅做空心肉圆。"},
 {"id":"changshu","name":"常熟","lon":120.75,"lat":31.65,"scope":"城","terms":["常熟"],"note":"今江苏常熟。顾家的鳗鱼用纤粉和山药干煨。"},
 {"id":"changzhou","name":"常州","lon":119.96,"lat":31.78,"scope":"城","terms":["常州"],"note":"袁枚路过常州，主人拿八年陈酒待他。书中常州府的地界也包括宜兴。"},
 {"id":"wuxi","name":"无锡","lon":120.3,"lat":31.57,"scope":"城","terms":["无锡"],"note":"从千层馒头翻到兰陵酒，无锡人和无锡的泉水都出场了。"},
 {"id":"yixing","name":"宜兴","lon":119.82,"lat":31.36,"scope":"城","terms":["宜兴","阳羡"],"note":"阳羡是宜兴古称。先看一片茶叶的形状，再听袁枚拿它和龙井比浓淡。"},
 {"id":"huzhou","name":"湖州","lon":120.1,"lat":30.87,"scope":"城","terms":["湖州"],"note":"浙江湖州。书中说的浔酒，得向东再找南浔。"},
 {"id":"nanxun","name":"南浔","lon":120.42,"lat":30.88,"scope":"镇","terms":["南浔","浔酒"],"note":"浔酒的「浔」指湖州南浔。袁枚品过，觉得比绍兴酒还清辣。"},
 {"id":"xihu","name":"杭州西湖","lon":120.14,"lat":30.24,"scope":"湖","terms":["西湖"],"note":"〈醋搂鱼〉里写到湖上五柳居。袁枚记下那名声，也记下自己吃到的失望。"},
 {"id":"longjing","name":"杭州龙井","lon":120.1,"lat":30.22,"scope":"产区","terms":["龙井"],"note":"龙井在杭州西湖以西。这里标茶区的大致方位，书中也用它指茶。"},
 {"id":"huqiu","name":"苏州虎丘","lon":120.58,"lat":31.34,"scope":"山","terms":["虎丘"],"note":"袁枚给软香糕排了次序，排第二的虎丘糕便来自这里。"},
 {"id":"shushan","name":"宜兴蜀山","lon":119.85,"lat":31.26,"scope":"山","terms":["蜀山"],"note":"宜兴丁蜀镇的蜀山。袁枚从常州的一杯酒，想到了这里的酒。"},
 {"id":"suiyuan","name":"南京随园","lon":118.77,"lat":32.05,"scope":"园址","terms":["随园"],"note":"南京小仓山一带，袁枚居处。读〈茶〉，还能遇见一位过园喝茶的山西客。"},
 {"id":"banpu","name":"连云港板浦","lon":119.24,"lat":34.48,"scope":"镇","terms":["板浦"],"note":"今江苏连云港板浦镇。论米醋，袁枚把这一味排在头里。"},
 {"id":"pukou","name":"南京浦口","lon":118.7,"lat":32.11,"scope":"旧地","terms":["浦口"],"note":"浦口在南京长江北岸。〈作料须知〉里，浦口醋排在板浦之后。"},
 {"id":"guangdong","name":"广东","lon":113.3,"lat":23.5,"scope":"区域","terms":["广东","粤东"],"note":"粤东旧时也可指广东全省。袁枚记录菜肴时，未细说街巷。"},
 {"id":"ningbo","name":"宁波","lon":121.55,"lat":29.87,"scope":"城","terms":["宁波"],"note":"从小鱼海蝘到江瑶柱，食单把两样海味都记在宁波名下。"},
 {"id":"yueqing","name":"乐清","lon":120.96,"lat":28.12,"scope":"城","terms":["乐清"],"note":"今浙江温州乐清。与奉化并提，两地都临海。"},
 {"id":"fenghua","name":"奉化","lon":121.4,"lat":29.66,"scope":"城","terms":["奉化县","奉化"],"note":"今浙江宁波奉化。袁枚谈蚶，特意写了它的来处。"},
 {"id":"wuhu","name":"芜湖","lon":118.37,"lat":31.33,"scope":"城","terms":["芜湖"],"note":"今安徽芜湖。陶家的刀鱼、敬修和尚的豆腐皮，各有解法。"},
 {"id":"jinhua","name":"金华","lon":119.65,"lat":29.08,"scope":"城","terms":["金华"],"note":"金华出火腿，也出豆豉。书末还有一篇专论金华酒。"},
 {"id":"jiangxi","name":"江西","lon":115.7,"lat":27.6,"scope":"区域","terms":["江西"],"note":"袁枚写粉蒸肉，特地在末尾添上一笔，记为江西人的菜。"},
 {"id":"xuzhou","name":"徐州","lon":117.18,"lat":34.26,"scope":"城","terms":["徐州"],"note":"今江苏徐州。袁枚用尹家的风肉来比这里的风肉。"},
 {"id":"duanzhou","name":"肇庆","lon":112.47,"lat":23.05,"scope":"旧地","terms":["端州"],"note":"端州是广东肇庆古称。袁枚夸聂、李二厨的三种肉，也派人去学。"},
 {"id":"lanxi","name":"兰溪","lon":119.46,"lat":29.21,"scope":"城","terms":["兰溪"],"note":"今浙江金华兰溪。袁枚挑火腿，把兰溪和金华、义乌并列。"},
 {"id":"yiwu","name":"义乌","lon":120.07,"lat":29.31,"scope":"城","terms":["义乌"],"note":"今浙江金华义乌。〈蜜火腿〉里，产地的名气只是挑选的第一关。"},
 {"id":"beijing","name":"北京","lon":116.39,"lat":39.91,"scope":"城","terms":["北京"],"note":"从北京运来的鹿尾，袁枚叹它路远失鲜。"},
 {"id":"liuhe","name":"南京六合","lon":118.84,"lat":32.35,"scope":"城","terms":["六合"],"note":"旧六合县，今属南京。一次写鹌鹑，一次写鲫鱼。"},
 {"id":"taizhou","name":"台州","lon":121.43,"lat":28.66,"scope":"区域","terms":["台州","台鲞"],"note":"台州在浙江沿海。袁枚最看重的那一份鲞，出自温岭松门。"},
 {"id":"songmen","name":"温岭松门","lon":121.61,"lat":28.36,"scope":"镇","terms":["松门"],"note":"今浙江温岭市松门镇。台鲞的产地，在台州东南海边。"},
 {"id":"huizhou","name":"徽州","lon":118.43,"lat":29.87,"scope":"旧地","terms":["徽州","上江新安","徽人"],"note":"新安、徽州所指地域历来有变化。这里以旧徽州府治歙县作标记。"},
 {"id":"shandong","name":"山东","lon":118.1,"lat":36.3,"scope":"区域","terms":["山东"],"note":"翻到点心单，在两家人做的月饼和十景点心里，能找到同一种山东飞面。"},
 {"id":"hubei","name":"湖北","lon":112.3,"lat":31,"scope":"区域","terms":["湖北"],"note":"〈羊肚菜〉只记了湖北，产地到省为止。"},
 {"id":"longchi","name":"六合龙池","lon":118.82,"lat":32.32,"scope":"湖","terms":["龙池"],"note":"今南京六合的龙池湖。书里说这里的鲫鱼越大越嫩。"},
 {"id":"chaotian","name":"南京朝天宫","lon":118.77,"lat":32.03,"scope":"旧地","terms":["朝天宫"],"note":"一处写煨火腿，一处写芋粉团，两道菜都出自这座道观。"},
 {"id":"shuiximen","name":"南京水西门","lon":118.76,"lat":32.03,"scope":"街区","terms":["水西门"],"note":"〈挂卤鸭〉里，热闹都在许店的灶上。图中仅标旧城门一带。"},
 {"id":"chengen","name":"南京承恩寺","lon":118.78,"lat":32.02,"scope":"旧地","terms":["承恩寺"],"note":"旧寺在南京三山街附近。翻过大头菜一页，还能读到这里卖的醋萝卜。"},
 {"id":"lianhua","name":"南京莲花桥","lon":118.79,"lat":32.05,"scope":"旧地","terms":["莲花桥"],"note":"旧进香河上的桥。袁枚在桥边记下一家卖松饼的方店，只能约指街区。"},
 {"id":"baoen","name":"南京大报恩寺","lon":118.78,"lat":32,"scope":"旧地","terms":["报恩寺"],"note":"南京城南的大报恩寺一带。书里只说寺边糕点的名次，没说卖糕人的姓名。"},
 {"id":"niushou","name":"南京牛首山","lon":118.74,"lat":31.91,"scope":"山","terms":["牛首"],"note":"袁枚说山下有七家卖豆腐干，独独记住了晓堂和尚。"},
 {"id":"dinghui","name":"扬州定慧庵","lon":119.44,"lat":32.4,"scope":"城","terms":["定慧庵"],"note":"书里两次写到庵中僧人的手艺，木耳和素面各一笔。旧址待考，暂标扬州城。"},
 {"id":"duting","name":"苏州都亭桥","lon":120.61,"lat":31.32,"scope":"旧地","terms":["都林桥"],"note":"都林桥是都亭桥的方言谐称。旧桥曾横跨平门河，位置在今东中市一带。"},
 {"id":"wenjiang","name":"苏州温将军庙","lon":120.62,"lat":31.3,"scope":"城","terms":["温将军庙"],"note":"旧志记在春和坊，卖乳腐的摊店只留下一句「庙前」。暂标苏州城。"},
 {"id":"beiguan","name":"杭州武林门","lon":120.15,"lat":30.27,"scope":"旧地","terms":["北关"],"note":"杭州旧北关门，即武林门。袁枚记得城门外的百果糕，店址未详。"},
 {"id":"zhongqing","name":"杭州忠清里","lon":120.17,"lat":30.25,"scope":"城","terms":["忠清里"],"note":"旧里坊的具体位置有争议，暂标杭州城。这里是袁枚记下的售卖处。"},
 {"id":"wuliu","name":"西湖五柳居","lon":120.14,"lat":30.24,"scope":"湖","terms":["五柳居"],"note":"书中记的是清代杭州西湖边的酒楼。仅示意湖面，旧店所在待考。"},
 {"id":"tianmu","name":"天目山","lon":119.45,"lat":30.36,"scope":"山","terms":["天目"],"note":"由今浙江临安天目山一带说起。袁枚谈这种笋，也写苏州商人如何装篓。"},
 {"id":"wenzheng","name":"歙县问政山","lon":118.45,"lat":29.87,"scope":"山","terms":["问政"],"note":"安徽歙县徽城附近的问政山。袁枚把这里的笋和天目笋、冬笋一同下锅。"},
 {"id":"chuzhou","name":"丽水","lon":119.91,"lat":28.46,"scope":"旧地","terms":["处州"],"note":"处州是浙江丽水旧称。笋脯有了个好听的名字，叫「素火腿」。"},
 {"id":"xuancheng","name":"宣城","lon":118.75,"lat":30.95,"scope":"城","terms":["宣城","宣州"],"note":"今安徽宣城。书里写笋脯时用宣城，写豆酒时用宣州。"},
 {"id":"tiantai","name":"浙江天台","lon":121.03,"lat":29.15,"scope":"区域","terms":["天台"],"note":"天台山在今浙江台州天台县。僧人送来的是笋油，寺名未记。"},
 {"id":"taicang","name":"太仓","lon":121.1,"lat":31.45,"scope":"旧地","terms":["太仓州"],"note":"清代太仓州以今江苏太仓为治所。书里只记糟油的来处。"},
 {"id":"guangxi","name":"广西","lon":108.3,"lat":23.8,"scope":"区域","terms":["广西"],"note":"一篇〈乳腐〉，由苏州庙前的黑色乳腐谈到广西的白乳腐。"},
 {"id":"xinghua","name":"兴化","lon":119.85,"lat":32.93,"scope":"城","terms":["兴化"],"note":"与泰兴并举，这里按今江苏泰州兴化标示。"},
 {"id":"taixing","name":"泰兴","lon":120.02,"lat":32.17,"scope":"城","terms":["泰兴"],"note":"今江苏泰州泰兴。并读兴化一处，看看袁枚记下的泥螺吃法。"},
 {"id":"gaoyou","name":"高邮","lon":119.44,"lat":32.79,"scope":"城","terms":["高邮"],"note":"今江苏扬州高邮。蛋黄的油是好东西，袁枚还叮嘱切蛋时要带着壳。"},
 {"id":"yizheng","name":"仪征","lon":119.18,"lat":32.27,"scope":"旧地","terms":["仪真"],"note":"江苏仪征旧称仪真。书里说萧美人在南门外做点心，未载具体铺址。"},
 {"id":"jingyang","name":"泾阳","lon":108.84,"lat":34.53,"scope":"城","terms":["泾阳"],"note":"陕西泾阳。用以辨识张明府，书里没有交代袁枚在哪里尝到天然饼。"},
 {"id":"zhongling","name":"镇江中泠泉","lon":119.41,"lat":32.21,"scope":"泉","terms":["中泠"],"note":"镇江金山一带。袁枚讲究藏水，先点中泠，后点无锡惠泉。"},
 {"id":"huishan","name":"无锡惠山泉","lon":120.265,"lat":31.581,"scope":"泉","terms":["天下第二泉","惠泉"],"note":"无锡惠山泉又称天下第二泉。泡茶时见过它，论到酿酒又见了一回。"},
 {"id":"wuyi","name":"武夷山","lon":117.96,"lat":27.65,"scope":"山","terms":["武夷山","武夷"],"note":"福建武夷山。袁枚在山中用小杯连试几回，才改了从前对武夷茶的看法。"},
 {"id":"manting","name":"武夷幔亭峰","lon":117.98,"lat":27.65,"scope":"山","terms":["曼亭峰"],"note":"录文作「曼亭峰」，今作幔亭峰。约标武夷山九曲溪一带。"},
 {"id":"tianyou","name":"武夷天游峰","lon":117.95,"lat":27.65,"scope":"山","terms":["天游寺"],"note":"天游峰在武夷山九曲溪畔。书里的天游寺只标山中大致方位。"},
 {"id":"junshan","name":"岳阳君山","lon":113,"lat":29.45,"scope":"岛","terms":["洞庭君山","君山"],"note":"湖南岳阳洞庭湖中的君山岛。袁枚把君山茶和杭州龙井放在一起比。"},
 {"id":"luan","name":"六安","lon":116.52,"lat":31.74,"scope":"城","terms":["六安"],"note":"今安徽六安。茶名随产地，袁枚只在君山茶后略提一笔。"},
 {"id":"anhua","name":"安化","lon":111.22,"lat":28.38,"scope":"城","terms":["安化"],"note":"今湖南益阳安化。此处以地名指茶，未细说做法。"},
 {"id":"shanxi","name":"山西","lon":112.3,"lat":37.5,"scope":"区域","terms":["山西"],"note":"写茶时提山西来的客人，谈到烧酒，山西又随汾酒出现。"},
 {"id":"jintan","name":"金坛","lon":119.57,"lat":31.74,"scope":"城","terms":["金坛"],"note":"今江苏常州金坛。于家的酒有甜、涩两种，袁枚挑了涩的。"},
 {"id":"dezhou","name":"德州","lon":116.3,"lat":37.45,"scope":"城","terms":["德州"],"note":"今山东德州。袁枚拿卢家的酒同金坛于家的酒比较。"},
 {"id":"sichuan","name":"四川","lon":103.8,"lat":30.7,"scope":"区域","terms":["四川","川酒"],"note":"酒从四川远道运来，袁枚念念不忘的是没变味的那一回。"},
 {"id":"pidu","name":"成都郫都","lon":103.88,"lat":30.81,"scope":"产区","terms":["郫筒"],"note":"酒名指向旧郫县，今四川成都郫都区。书里没有记下具体酒坊。"},
 {"id":"liyang","name":"溧阳","lon":119.48,"lat":31.42,"scope":"城","terms":["溧阳"],"note":"这一目的题名写溧阳，正文却两次写溧水。两处各依原文保留。"},
 {"id":"lishui","name":"南京溧水","lon":119.03,"lat":31.65,"scope":"城","terms":["溧水"],"note":"今南京溧水。袁枚记下饮酒所在，与题名中的溧阳分列两处。"},
 {"id":"fenyang","name":"汾阳","lon":111.9,"lat":37.33,"scope":"产区","terms":["汾酒"],"note":"汾酒指向山西汾阳杏花村一带。这里只标酒乡，不推定袁枚到过。"},
 {"id":"yunsi","name":"扬州运司衙门","lon":119.44,"lat":32.4,"scope":"街区","terms":["运司衙门"],"note":"清代两淮盐运使司衙署在今扬州国庆路一带。记下的是衙前的糕，店址待考。"}
]

;
// Addresses and editorial readings, checked in December 2026. See today.md.
// entries indexes the flattened SUIYUAN.parts, including the introduction to each section.
window.TODAY = [
  {
    id:'xibei', city:'苏州', name:'裕兴记 · 西北街总店', address:'苏州市姑苏区平江街道西北街11号',
    food:'蟹粉小笼', when:'秋日', points:['crab','lakeCrab'], places:['苏州','吴门'], entries:[198,200],
    story:'两个人来，一笼蟹粉小笼，再分一碗蟹粉虾仁面。小笼先咬开一点，尝汤。面端上来，先挑一筷子没拌过的，再把蟹粉翻进去。一个藏在褶子底下，一个散在面汤里。',
    tie:'同一味蟹。这里有人替你剥好，正好和袁枚偏爱的自剥自食相对。店与旧时蟹宴并无已知关联。',
    years:[],
    sources:[
      ['高德地图 · 西北街店','https://www.amap.com/place/B0200177KR'],
      ['携程美食 · 西北街总店菜品','https://gs.ctrip.com/html5/you/foods/fooddetail/26/5125945.html']
    ]
  },
  {
    id:'fengmen', city:'苏州', name:'葑门横街', address:'苏州市姑苏区葑门横街',
    food:'莼菜与银鱼', when:'春日早市', points:['yinyu','lu'], places:['苏州','吴门'], entries:[174],
    story:'春天逛水产摊，留神两只相邻的盆。一盆是小荷叶尖似的莼菜，裹着一层透明的胶，一盆是银鱼。摊主把两样搁得这样近，等于连今晚那碗羹的菜谱都替你写好了。',
    tie:'〈银鱼〉用鸡汤、火腿汤。今天苏州摊头这对搭档，又把人引回张翰惦记的莼羹。这里指整条街市。',
    years:[['2026.04','水产摊上，银鱼挨着新莼菜卖。'],['2026.08','沿街又多了低头剥鸡头米的人。']],
    sources:[
      ['扬子晚报 · 莼菜和银鱼同摊，2026.04','https://www.yzwb.net/news/yysp/202604/t20260412_341447.html'],
      ['扬子晚报 · 横街剥米人，2026.08','https://www.yzwb.net/news/jiangsu/suzhou/202608/t20260826_386461.html'],
      ['姑苏区政府 · 横街市集，2025.01','https://www.gusu.gov.cn/gsq/fhgs/202501/76d3a13f1d70406eb02a8f29fd86d373.shtml']
    ]
  },
  {
    id:'aozao', city:'昆山', name:'奥灶馆 · 亭林路店', address:'昆山市玉山镇亭林路155号',
    food:'红油爆鱼面', when:'早面', points:['ao'], places:[], entries:[304],
    story:'两人各叫一碗，红油爆鱼和白汤卤鸭正好凑成一对。先别换浇头，先换一口汤。再看那块爆鱼，露在汤面上的一截，和浸下去的半截，咬起来已经两样了。',
    tie:'〈裙带面〉说的是扬州的宽面。带着袁枚爱宽汤的偏心，来昆山看看一碗细面里汤占多少。',
    years:[['清咸丰间','半山桥北堍有了天香馆，后来由陈秀英一家经营，改称颜复兴。'],['1956','公私合营，定名奥灶馆。'],['1950年代','店从半山桥北堍移到南堍。店史对迁址年份有两种记载。'],['1987—1988','原址翻建为两层楼。']],
    sources:[
      ['商务部 · 老字号数字博物馆，奥灶馆','https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/a398f04e4bdf47daa647525231a6596a'],
      ['第一昆山 · 亭林路店','https://www.ksrmtzx.com/news/detail/179223'],
      ['高德地图 · 亭林路155号','https://ditu.amap.com/place/B020001ORI']
    ]
  },
  {
    id:'xingfu', city:'常熟', name:'兴福望岳楼老面馆', address:'常熟市寺路街146号（兴福寺旁）',
    food:'蕈油面', when:'清晨', points:['xun'], places:['常熟'], entries:[238,288],
    story:'上虞山之前，先吃一碗光有蕈油的面。汤面漂着油花，筷子探到底下，才挑起裹住蕈肉的细面。吃到末了再喝一口虞山绿茶，嘴里那股菌香还留得住多久？',
    tie:'〈松蕈〉里袁枚嫌鲜蕈留不住。这里用菜籽油收住香气，和书里的秋油泡蕈是两种做法。',
    years:[],
    sources:[
      ['苏州文旅 · 虞山蕈油面与店址','https://visitsz.wglj.suzhou.com.cn/news-detail.aspx?id=954'],
      ['澎湃 · 阿婆们的蕈油面，2026.02','https://m.thepaper.cn/newsDetail_forward_32548651']
    ]
  },
  {
    id:'erquan', city:'无锡', name:'天下第二泉 · 万卷楼', address:'无锡市梁溪区惠山古镇锡惠名胜区天下第二泉旁',
    food:'惠山茶席', when:'四时', points:['huishan'], places:['无锡','惠泉','天下第二泉'], entries:[360,371],
    story:'先去看泉，再在旁边的万卷楼问一问，今天用的什么水？若想听无锡话，就继续走到上下河塘，找把临河的藤椅。手边一壶茶，眼前又是一河的水。',
    tie:'〈茶〉里的惠泉就是这眼泉。万卷楼是今天歇脚的去处，不能据此推断店里用泉水泡茶。',
    years:[],
    sources:[
      ['无锡市档案史志馆 · 天下第二泉','https://daj.wuxi.gov.cn/doc/2012/11/13/2426753.shtml'],
      ['无锡日报 · 惠山古镇茶席，2026.05','https://finance.sina.com.cn/roll/2026-05-21/doc-inhyrrts5877733.shtml']
    ]
  },
  {
    id:'tao', city:'阳山', name:'阳山水蜜桃交易市场', address:'无锡市惠山区阳山镇桃溪路与锡西大道交叉口西南侧',
    food:'水蜜桃', when:'夏季桃汛', points:['yangshan'], places:['无锡'], entries:[],
    story:'把「哪种最甜」换成「今晚就吃，挑哪只？」再问一箱寄给外地朋友的，该挑几分熟。两只桃要走的路远近不同，桃农给你挑的兴许也不同。这里只在桃季专程来。',
    tie:'循顾岫荫写的熟桃找产地。这是今天的交易市场，按新址找，散买先问是否零售。',
    years:[['2026.06','桃溪路口的新市场正式启用，桃农的摊位旁有了冷链仓储区。']],
    sources:[
      ['中国县域经济报 · 新市场地址与开市，2026.06','https://www.xyshjj.cn/content/202606/18/c27333877.html'],
      ['扬子晚报 · 阳山桃季，2026.06','https://www.yzwb.net/news/jiangsu/wuxi/202606/t20260618_363840.html']
    ]
  },
  {
    id:'dongshan', city:'东山', name:'江南茶文化博物馆', address:'苏州市吴中区东山镇碧螺景区西坞路158号（按江南茶文化博物馆馆名查找）',
    food:'洞庭碧螺春', when:'春茶时节', points:['biluo'], places:['苏州','吴门'], entries:[],
    story:'王应奎写茶叶揣进怀里，得了热气，香得吓人。到碧螺村，若遇炒茶，先别急着喝，闻一闻鲜叶，再闻锅边。等茶泡开以后，低头去闻一闻空杯。',
    tie:'〈洞庭君山茶〉另指湖南。东山馆址据景区，部分地图标作环山路1号，出发前请按馆名复核。',
    years:[],
    sources:[
      ['太湖风景名胜区 · 东山行程与馆址，2026.11','https://taihufengjing.com/News/Scenic?Id=d2bf7d12-523f-4519-a009-a8ac2d60322a'],
      ['携程 · 馆内餐厅另记环山路1号','https://gs.ctrip.com/html5/you/foods/Taihu2603/5131765.html'],
      ['江苏省纪委监委 · 走访东山茶厂，2026.04','https://www.jssjw.gov.cn/art/2026/4/2/art_297_113334.html']
    ]
  },
  {
    id:'qianyuan', city:'宜兴', name:'太华乾元茶场', address:'宜兴市太华镇乾元村乾元茶场',
    food:'阳羡春茶', when:'春季 · 先约体验', points:['yangxian'], places:['宜兴','阳羡'], entries:[363,361],
    story:'袁枚看阳羡茶，想起雀舌，又觉得像大粒的米。若约得到采茶制茶，留意一枚鲜芽进锅以前的大小，再看看师傅揉捻之后，它是哪一刻变得像米粒的。',
    tie:'太华在阳羡茶产区。这里只标今天可以问询体验的茶场，卢仝收到的那份贡茶没有具体园址。',
    years:[],
    sources:[
      ['宜兴市政府 · 太华春茶开采，2026.03','https://www.yixing.gov.cn/doc/2026/03/16/1385088.shtml'],
      ['宜兴日报 · 乾元村茶园与制茶体验，2026.06','https://www.yixing.gov.cn/doc/2026/06/13/1399566.shtml']
    ]
  },
  {
    id:'gongcha', city:'长兴', name:'大唐贡茶院', address:'湖州市长兴县水口乡顾渚村大唐贡茶院',
    food:'顾渚紫笋', when:'春季', points:['guzhu'], places:['湖州'], entries:[],
    story:'到顾渚，先沿东廊看一团贡茶要过几道手，再去西廊认一认唐代的刺史。若有紫笋可尝，端起杯，想一想袁高诗里那双采了一早晨、还捧不满一捧茶的手。',
    tie:'顾渚是紫笋茶的产地。眼前的院落为当代仿唐建筑，两位刺史当年在哪里分席，诗里没有门牌。',
    years:[],
    sources:[
      ['高德地图 · 水口乡顾渚村','https://www.amap.com/place/B023C0P2L4'],
      ['携程 · 贡茶院展陈与区域调整公告','https://you.ctrip.com/sight/changxing1832/56978.html'],
      ['潮新闻 · 顾渚茶事，2025.04','https://tidenews.com.cn/news.html?id=3104046']
    ]
  },
  {
    id:'sanshui', city:'嘉兴', name:'三水湾菜场', address:'嘉兴市南湖区东塔路193—195号',
    food:'南湖菱', when:'夏末秋初', points:['ling'], places:[], entries:[248,337],
    story:'到摊前先认菱。惯常画菱角总要画出两只尖，这里的南湖菱却圆头圆脑。问摊主分别挑一把嫩的、一把老的，带回去分开煮。脆和粉糯，差的只是几天水上的光景。',
    tie:'〈煨鲜菱〉讲究才出水的嫩。这里是嘉兴菱农今日供货的菜场，书里没说用哪一湖的菱。',
    years:[],
    sources:[
      ['高德地图 · 三水湾菜场','https://www.amap.com/place/B023D01EHH'],
      ['嘉兴菱农供货去向 · 新浪转载，2025.09','https://finance.sina.com.cn/roll/2025-09-06/doc-infpphxn1664893.shtml'],
      ['潮新闻 · 南湖菱上市，2026.08','https://tidenews.com.cn/news.html?id=3533002']
    ]
  },
  {
    id:'louwai', city:'杭州', name:'楼外楼 · 孤山路店', address:'杭州市西湖风景名胜区孤山路30号',
    food:'西湖醋鱼', when:'午晚餐', points:[], places:['杭州','杭人','西湖','五柳居'], entries:[173],
    story:'鱼上桌，挑一筷子背脊上的厚肉，再尝一筷子贴着盘底芡汁的薄肉。袁枚说，鱼太大，味道就进不去。带着这句挑剔的话坐到湖边，你会替这条鱼怎么辩？',
    tie:'同在杭州西湖边。〈醋搂鱼〉点名的是五柳居，楼外楼开业在后。两道菜只作风味对照。',
    years:[['1848','据杭州地方资料，洪瑞堂创办楼外楼。'],['1958','餐馆从西泠桥附近迁到西泠印社东边的太和园旧址。'],['1990年代','外西湖路改称孤山路，楼外楼的门牌由29号改为30号。']],
    sources:[
      ['杭州网 · 楼外楼店址与菜品','https://ywhz.hangzhou.com.cn/scms/content/content_6218775.htm'],
      ['澎湃 · 楼外楼旧址与迁址','https://m.thepaper.cn/newsDetail_forward_2916818'],
      ['杭州日报 · 外西湖旧门牌，中国美术学院转载','https://www.caa.edu.cn/info/3811/12145.htm'],
      ['携程美食 · 孤山路店','https://gs.ctrip.com/html5/you/foods/fooddetail/14/240869.html']
    ]
  },
  {
    id:'fuchun', city:'扬州', name:'富春茶社 · 得胜桥店', address:'扬州市广陵区国庆路得胜桥35号',
    food:'千层油糕', when:'早茶', points:[], places:['扬州'], entries:[316,349],
    story:'得胜桥拐进巷里，叫一壶魁龙珠、一块千层油糕。别急着一筷子夹断，先沿着侧面轻轻揭一揭。袁枚看馒头，最爱看它白得像雪，还能一层层揭开。',
    tie:'扬州同城点心。〈千层馒头〉和今天的千层油糕，试着比一比层次。富春开张时袁枚早已故去。',
    years:[['1885','陈霭亭租下得胜桥巷里的房子，开富春花局，卖花也租花。'],['1910年代初','陈步云辟出两间屋子给客人喝茶赏花，后来取名富春茶社。'],['1913','开始供应点心。'],['1921','创制魁龙珠茶。']],
    sources:[
      ['商务部 · 老字号数字博物馆，富春','https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/4cbac9b1689b44498c33653f95dcbb35'],
      ['扬子晚报 · 富春茶社一百四十年，2025.11','https://www.yangtse.com/news/jiangsu/202511/t20251119_291134.html'],
      ['高德地图 · 得胜桥35号','https://www.amap.com/place/B0FFFEIFQ7']
    ]
  },
  {
    id:'cu', city:'镇江', name:'中国醋文化博物馆', address:'镇江市丹徒区恒顺大道66号',
    food:'镇江香醋', when:'四时', points:[], places:['镇江'], entries:[3],
    story:'只看颜色，袁枚愿意夸镇江醋。可尝到嘴里，他又嫌不够酸。到醋坊去，若赶上试尝，先闻，再抿一口。等舌尖上那点酸退了，留下来的香气值不值得替它加一分？',
    tie:'〈作料须知〉评的是清代镇江醋。他没写商号，今天厂里的醋只能让你再评一次。',
    years:[['2010','中国醋文化博物馆对外开放。']],
    sources:[
      ['高德地图 · 恒顺大道66号','https://www.amap.com/place/B01FF023AH'],
      ['金山网 · 镇江非遗守望空间，2024.09','https://www.jsw.com.cn/2024/0910/1863920.shtml'],
      ['人民日报 · 博物馆里闻醋香，2026.05','https://js.people.com.cn/n2/2026/0519/c360303-41583947.html']
    ]
  },
  {
    id:'lianhu', city:'南京', name:'莲湖糕团店 · 贡院西街店', address:'南京市秦淮区夫子庙贡院西街24号',
    food:'五色糕与赤豆元宵', when:'四时', points:[], places:['南京','金陵'], entries:[325],
    story:'在夫子庙看完灯，想吃一口热的，就进贡院西街要碗赤豆小元宵。五色糕也拿一份，留一块带回去。刚买来和走回家以后，同一块糕的软硬能差多少？',
    tie:'同城寻糕。〈软香糕〉写南京南门外报恩寺，这间糕团店在夫子庙，两处各有各的点心。',
    years:[],
    sources:[
      ['南京广播电视台 · 秦淮年味，2026.02','https://www.nbs.cn/news/7/202602/t20260218_777807.html'],
      ['高德地图 · 莲湖糕团店','https://www.amap.com/place/B0019072AN'],
      ['携程美食 · 贡院西街店','https://gs.ctrip.com/html5/you/foods/fooddetail/9/4925518.html']
    ]
  }
]

;
window.STREETS={"aozao":{"lon":120.951166,"lat":31.387716,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/aozao.9e18ff21e6e6.svg"},"fuchun":{"lon":119.43673,"lat":32.39252,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/fuchun.ef5edc01c25f.svg"},"louwai":{"lon":120.135979,"lat":30.252509,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/louwai.1aa875cf6430.svg"},"erquan":{"lon":120.26518,"lat":31.58119,"note":"红点标惠山泉庭院一带。万卷楼在泉旁，未实测楼门。","src":"addresses/erquan.a5cb47d20d7f.svg"},"xingfu":{"lon":120.715415,"lat":31.668008,"note":"以兴福禅寺为参照，面馆在寺旁。红点为寺院，未定位面馆门口。","src":"addresses/xingfu.ea4adbd1635f.svg"},"lianhu":{"lon":118.784382,"lat":32.023082,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/lianhu.891defafca27.svg"},"cu":{"lon":119.474319,"lat":32.104286,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/cu.ca11bdfbca14.svg"},"gongcha":{"lon":119.801749,"lat":31.130906,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/gongcha.36e901f53f3a.svg"},"fengmen":{"lon":120.643433,"lat":31.301041,"note":"红点取葑门横街的道路参考位置。各摊铺沿街分布。","src":"addresses/fengmen.bd135162c1aa.svg"},"dongshan":{"lon":120.382804,"lat":31.061716,"note":"红点示意茶博馆一带。另有资料记作环山路1号，请按景区和馆名寻访。","src":"addresses/dongshan.1f16b207dbb7.svg"},"qianyuan":{"lon":119.5555,"lat":31.17346,"note":"虚圈大致标示乾元村一带。村庄参考坐标存在偏差，茶场入口未核。","src":"addresses/qianyuan.02dd78fbd955.svg"},"tao":{"lon":120.155215,"lat":31.610796,"note":"红点标桃溪路与锡西大道的交叉口。市场在路口西南侧，未实测入口。","src":"addresses/tao.aedaecc1709e.svg"},"sanshui":{"lon":120.771521,"lat":30.760362,"note":"红点按公开坐标标示附近位置，未实测入口。","src":"addresses/sanshui.a82f7ea34587.svg"}}
;
window.VENDORS={}
;
// The address book groups public storefront names, not verified franchise relationships.
// GCJ-02: 西北街店 is an Amap POI. Five additional points use Ctrip's GDCoord (Lng, Lat).
// 仓街、嘉元路 have address evidence only. Do not turn a rounded coordinate into a street pin.
window.VENDORS.xibei={
  brand:'裕兴记',
  scope:'苏州 · 姑苏区、相城区、工业园区',
  gcj:[120.626408,31.322166],
  countNote:'按公开店名收录，含两处酒店合作店。未查到品牌在苏州的最新完整名录，同名店的直营、加盟关系待核。山塘街186号店在携程标为暂停营业，暂不列入。',
  years:[
    ['1950年代','据杨家访谈，祖父杨四和在苏州开的裕兴记，在公私合营时停用了这块招牌。'],
    ['2010','在新聚丰掌过勺的杨裕苏到解放西路开一品老汤面馆，后来把店转了手。'],
    ['2011.04','杨裕苏在西北街挂起裕兴记的招牌。虾仁肉丝两面黄重回桌上，热卤浇下，最先吃到的是脆。'],
    ['2017','当年报道记下另一种变化。做一碗面的工夫，已有一部分移到给苏州六家店供货的中央厨房。'],
    ['2021.11','裕兴记臻选与苏州万豪酒店合作开店。开张那天，厨师给过生日的客人下了长寿面。']
  ],
  branches:[
    {
      id:'yx-pingjiang',name:'裕兴记 · 平江路店',city:'苏州',
      address:'苏州市姑苏区平江街道仓街30号',
      note:'招牌写平江路，门牌在仓街。可从相门地铁站3号口走过去。',
      sources:[['高德地图 · 平江路店与相门站','https://www.amap.com/place/B0KAZ6EECS']]
    },
    {
      id:'yx-yanyi',name:'裕兴记 · 演艺中心店',city:'苏州',
      address:'苏州市姑苏区景德路523号东岸D座',gcj:[120.6060745,31.3091684],
      note:'想知道一碗面怎么吃出脆来，可留意菜单上的什锦两面黄。',
      sources:[
        ['携程美食 · 演艺中心店、菜品与位置','https://gs.ctrip.com/html5/you/foods/Suzhou11/7145059.html'],
        ['360地图 · 景德路门牌','https://map.360.cn/shenghuo/detail?pguid=68af567dc6135a5d&src=pc_shenbian']
      ]
    },
    {
      id:'yx-shizi',name:'裕兴记 · 十梓街中心店',city:'苏州',
      address:'苏州市姑苏区十梓街312至314号',gcj:[120.6318735,31.302281],
      note:'离苏大附一院十梓街院区不远。菜单列有白汤、红汤两种面底，可问问糟油鱼片配哪一种。',
      sources:[
        ['携程美食 · 十梓街中心店、菜品与位置','https://gs.ctrip.com/html5/you/foods/Suzhou11/78860860.html'],
        ['Trip.com · 十梓街中心店与2026年食客记录','https://www.trip.com/restaurant/china/suzhou/detail/restaurant-78860860/']
      ]
    },
    {
      id:'yx-youlian',name:'裕兴记 · 友联店',city:'苏州',
      address:'苏州市姑苏区吴中西路600号',gcj:[120.6092747,31.2713771],
      note:'近友联地铁站。另有站点指南标在598号新沧商贸中心一层，到时请认店招。',
      sources:[
        ['携程美食 · 友联店与位置','https://gs.ctrip.com/html5/you/foods/Suzhou11/21565457.html'],
        ['城市吧 · 同名面馆名录所记600号','https://suzhou.city8.com/cater/8cdc6j796pvib1e975_relevant'],
        ['苏锡常都市圈 · 友联站周边所记598号','https://jt.dushiquan.net/suzhou/station_3579/zb/']
      ]
    },
    {
      id:'yx-wanhao',name:'裕兴记臻选 · 苏州万豪酒店',city:'苏州',
      address:'苏州市姑苏区干将西路1296号苏州万豪酒店二楼',gcj:[120.583039,31.3027498],
      note:'酒店合作店，店名「豪想见面」。携程列午、晚两市，吃早面请另选一家。',
      sources:[
        ['携程美食 · 豪想见面、餐期与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/101/130860360.html'],
        ['开业报道 · 苏州万豪与裕兴记臻选，2021.11','https://www.sohu.com/a/499720794_121123804']
      ]
    },
    {
      id:'yx-kaiyue',name:'裕兴记 · 苏州凯悦酒店',city:'苏州',
      address:'苏州市苏州工业园区华池街88号苏州凯悦酒店一楼嘉木阁',gcj:[120.7134283,31.3236686],
      note:'从时代广场地铁站出来，进酒店找嘉木阁。这是酒店与面馆合作的店，菜单上也有蟹粉小笼。',
      sources:[
        ['携程美食 · 凯悦店、菜品与位置','https://gs.ctrip.com/html5/you/foods/Suzhou11/7148956.html'],
        ['携程酒店 · 苏州凯悦酒店与嘉木阁合作说明','https://hotels.ctrip.com/hotels/1066742.html']
      ]
    },
    {
      id:'yx-zhongxiang',name:'裕兴记 · 中翔时尚广场店',city:'苏州',
      address:'苏州市相城区元和街道嘉元路1060至1116号中翔时尚广场一楼',
      note:'在嘉元路的中翔时尚广场一层。门牌范围指整座商场。',
      sources:[
        ['Trip.com · 中翔时尚广场店与2026年食客记录','https://www.trip.com/restaurant/china/suzhou/detail/restaurant-57167323/'],
        ['苏州吉屋 · 中翔时尚广场周边与门牌范围','https://suzhou.jiwu.com/loupan/179774.html']
      ]
    }
  ],
  sources:[
    ['凤凰江苏 · 苏帮菜都做成面的浇头，2017.01','https://ijs.ifeng.com/5348261/news.shtml'],
    ['一怪食志 · 杨家三代与老店来历，2019.06','https://www.sohu.com/a/318313619_100223438'],
    ['开业报道 · 苏州万豪与裕兴记臻选，2021.11','https://www.sohu.com/a/499720794_121123804'],
    ['现代苏州 · 逛逛舌尖上的西北街，2024.11','https://www.sohu.com/a/831235762_120344050'],
    ['携程美食 · 山塘街店暂停营业提示','https://gs.ctrip.com/html5/you/foods/fooddetail/11/16110153.html']
  ]
}

;
/* 同城堂食。链店数另按报道当时所用范围和日期叙明。
 * gcj 是经度、纬度，来自高德 POI 或携程美食公开的 GDCoord。
 * 绿杨邨有停业提示，九溪仅查到酒店现址，均不设可导航的餐馆点。 */
window.VENDORS.louwai={
  brand:'楼外楼',
  scope:'杭州 · 西湖景区堂食',
  countNote:'孤山路与玉泉两处可核到餐馆。商务部资料中的四十余家直营店属食品公司。另有九溪东航云逸店的记载，酒店现有介绍未说明餐厅是否仍由楼外楼经营，暂不标点。',
  years:[
    ['1848','洪瑞堂在西泠桥边开了楼外楼。'],
    ['1956','浙江认定的三十六道杭州名菜中，十道由楼外楼提供。西湖醋鱼之外，还有火腿蚕豆和西湖莼菜汤。'],
    ['1958','从西泠桥附近迁到西泠印社东边的太和园旧址。'],
    ['1990年代','外西湖路改称孤山路，门牌由29号改为30号。这回变的是路名和门牌。'],
    ['2009','楼外楼传统菜肴烹制技艺列入浙江省非遗名录。'],
    ['2024.01','楼外楼集团为玉泉山庄的修缮工程公开招标。']
  ],
  branches:[
    {
      id:'lwl-yuquan',name:'楼外楼 · 玉泉店',city:'杭州',
      address:'杭州市西湖区桃源岭1号杭州植物园内玉泉山庄',
      gcj:[120.1205485,30.2554212],
      note:'从湖边换到园中，找玉泉山庄。桃源岭1号是植物园的地址，入园与订座请先确认。',
      sources:[
        ['携程美食 · 楼外楼玉泉店，地址与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/14/243057.html'],
        ['高德地图 · 杭州植物园门牌','https://www.amap.com/place/B023B09LTB']
      ]
    }
  ],
  sources:[
    ['商务部 · 老字号数字博物馆，楼外楼菜馆与旗下企业','https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/ad535822bfbf41cfaa6c35d4a7b66bf3'],
    ['杭州网 · 西泠桥边的旧店，2019.04','https://hznews.hangzhou.com.cn/jingji/content/2019-04/28/content_7184830.htm'],
    ['西湖景区 · 楼外楼玉泉山庄修缮工程招标公告，2024.01','https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3174/site/attach/0/44624b8e455544eea600c36b72e464fe.pdf'],
    ['携程酒店 · 东航云逸酒店餐饮介绍','https://hotels.ctrip.com/hotels/532994.html']
  ]
}
window.VENDORS.fuchun={
  brand:'富春茶社',
  scope:'扬州 · 市区堂食选录',
  countNote:'《扬州日报》2024年7月记扬州主城区有6家。2025年11月交汇点报道的6家直营、20余家加盟指跨省品牌。两数口径不同。绿杨邨店有停业提示，暂不标点。',
  years:[
    ['1885','陈霭亭租下得胜桥巷里的房子，开富春花局，卖花也租花。'],
    ['1910年代初','陈步云腾出两间屋给客人喝茶赏花。茶座换过几次名字，最后定为富春茶社。'],
    ['1913','光喝茶留不住人，店里添了点心。翡翠烧卖、千层油糕都出自早年的点心师傅。'],
    ['1921','创制魁龙珠。取龙井的味、魁针的色、珠兰的香，三省茶叶配一壶扬子江水。'],
    ['2008','富春茶点制作技艺列入国家级非遗名录。'],
    ['2022.11','富春茶点制作技艺随“中国传统制茶技艺及其相关习俗”列入人类非物质文化遗产代表作名录。'],
    ['2026.10','花局里北入口的富春花园茶社翻新后，国庆假期又坐满了客人。']
  ],
  branches:[
    {
      id:'fc-geyuan',name:'富春花园茶社 · 个园店',city:'扬州',
      address:'扬州市广陵区盐阜东路9号（个园北大门东侧）',
      gcj:[119.443908,32.4005058],
      note:'个园北门往东，找花局里北入口。2026年国庆，扬州当地记者记下了这家店翻新后的热闹光景。',
      sources:[
        ['携程美食 · 富春花园茶社个园店，地址与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/12/5135891.html'],
        ['扬州发布 · 国庆走访富春花园茶社，2026.10','https://www.yzwb.net/news/yw/202610/t20261003_399415.html']
      ]
    },
    {
      id:'fc-shouxihu',name:'富春 · 瘦西湖店',city:'扬州',
      address:'扬州市邗江区扬子江北路101号双桥商务广场1楼101号',
      gcj:[119.415640,32.399319],
      note:'店名里有瘦西湖，吃早茶却不用进园。到西门以南的双桥商务广场一楼找。',
      sources:[
        ['高德地图 · 富春瘦西湖店，地址与位置','https://www.amap.com/place/B02020I6WQ'],
        ['大众点评 · 双桥商务广场楼层与铺号','https://www.dianping.com/shop/542929/photos/album/p3'],
        ['现代快报 · 清明早茶，2025.04','https://szb.xdplus.cn/xdkb/pc/content/202504/06/content_62730.html']
      ]
    },
    {
      id:'fc-yangzi',name:'富春 · 扬子店',city:'扬州',
      address:'扬州市经济技术开发区文汇街道扬子江中路477号',
      gcj:[119.4173717,32.3776592],
      note:'瘦西湖店在扬子江北路，这家在中路。按携程所列店名与门牌收录，直营或加盟关系待核。',
      sources:[
        ['携程美食 · 富春扬子店，地址与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/12/5139314.html'],
        ['江苏政务服务网 · 文汇街道所属区域','https://yzjkwh.jszwfw.gov.cn/'],
        ['百度百科 · 富春品牌所列扬子店，辅助核名','https://bkso.baidu.com/item/%E5%AF%8C%E6%98%A5/63737081']
      ]
    }
  ],
  sources:[
    ['中国非物质文化遗产网 · 富春茶点制作技艺与魁龙珠','https://www.ihchina.cn/art/detail/id/14648.html'],
    ['文化和旅游部 · 江苏三项茶技艺，2023.02','https://www.mct.gov.cn/wlbphone/wlbydd/xxfb/qglb/js/202302/t20230210_939019.html'],
    ['扬州日报 · 扬州主城区店数，2024.07','https://news.cjn.cn/zjjjdpd/yz/202407/t4957498.htm'],
    ['交汇点新闻 · 富春茶社一百四十周年与跨省店数，2025.11','https://k.sina.com.cn/article_5675440730_152485a5a02001xfus.html'],
    ['扬州日报 · 花局里北入口的茶社翻新，2026.07','https://finance.sina.com.cn/wm/2026-07-29/doc-inikmivv5962486.shtml'],
    ['扬州发布 · 花园茶社翻新后迎客，2026.10','https://www.yzwb.net/news/yw/202610/t20261003_399415.html'],
    ['携程美食 · 富春绿杨邨茶社停业提示','https://gs.ctrip.com/html5/you/foods/fooddetail/1563/5135602.html']
  ]
}

;
// Kunshan Publishing's July 2025 roster and the September 2026 aggregate
// are distinct snapshots. No venue's open status is inferred from the latter.
;(()=>{
 const list=['昆山发布 · 2025.07 观前街开业与十四店名录（转载）','https://ksbbs.com/m/read/index/tid/6677287']
 const chart=['昆山发布 · 2025.07 门店地址原表','https://attimg.kshot.com/ueditor_kszhuangxiu/catchimage/20250720/1753001896308048.png']
 const autumn=['潮新闻 · 昆山日报所列门店地址，2024.10','https://tidenews.com.cn/news.html?id=2920650']
 const history=['第一昆山 · 南京与昆山各店的开设次序','https://www.ksrmtzx.com/news/detail/21764']
 const meicun=['第一昆山 · 梅村服务区店开业，2026.02','https://www.ksrmtzx.com/news/detail/276932']
 const meals=['昆山市政府 · 亭林路、虹祺路端午餐桌，2026.06','https://www.ks.gov.cn/kss/ttxw/202606/a4ff149468ed4de2b88a6f8639199e32.shtml']
 const bacheng=['第一昆山 · 巴城鳗鲤荟开新店，2026.10.16','https://www.ksrmtzx.com/news/detail/298551']
 const craft=['中国饭店协会 · 周庄、慧聚两店，2026.08','https://www.chinahotel.org.cn/articles/17937']
 window.VENDORS.aozao={
   brand:'奥灶馆',scope:'昆山、苏州、南京、无锡',
   countNote:'昆山文商旅集团 2026 年 9 月答复，品牌共 15 家，含直营 6 家、加盟 9 家，昆山本地 9 家。10 月巴城又开新店。2025 年 7 月旧名录在昆山列了 10 家，哪家有变动还未查明。各年地址合列，当前在营总数待核。',
   note:'半山桥畔的亭林路老店。迁址年份有两说，老字号数字博物馆两处分别记作 1956 和 1959 年。',
   years:[
    ['清咸丰间','半山桥北堍有了天香馆。后来陈秀英一家接手，店名改作颜复兴。'],
    ['1950年代','按老字号数字博物馆的记载，1956 年公私合营，定名奥灶馆。店也在这十年里从半山桥北堍迁到南堍。'],
    ['1987—1988','原址翻建，面馆有了上下两层。'],
    ['2009','昆山奥灶面制作技艺列入江苏省非物质文化遗产名录。'],
    ['2016.01','据第一昆山，南京开出首家分店。昆山的虹祺路、周庄、大戏院几处也陆续开张。'],
    ['2025.07','苏州观前街店开到开明大戏院旁，碧螺春虾仁也做了面浇头。'],
    ['2026.02','面馆开上京沪高速。北京方向的梅村服务区里，赶路的人也能在红汤爆鱼与白汤卤鸭之间挑一碗。'],
    ['2026.10','巴城鳗鲤荟开店，正赶上阳澄湖吃蟹的时节。']
   ],
   branches:[
    {id:'ao-hongqi',name:'奥灶馆 · 虹祺路店',city:'昆山',address:'昆山市虹祺路西城后街商业广场B2区323号',gcj:[120.920214,31.385909],
     note:'2026 年端午，虹祺路店和亭林路店一道摆了夏日限定的荷花宴。',
     sources:[['高德地图 · 虹祺路店与坐标','https://www.amap.com/place/B0FFIC1PYK'],meals,chart]},
    {id:'ao-zhouzhuang',name:'奥灶馆 · 周庄店',city:'昆山',address:'昆山市周庄镇寒贞路16号',
     note:'2026 年 8 月的中国饭店协会案例提到周庄分店。门牌按此前名录，请认寒贞路。',
     sources:[craft,chart,autumn]},
    {id:'ao-daxiyuan',dated:'2025.07',name:'奥灶馆 · 大戏院店',city:'昆山',address:'昆山市前进中路321号综合广场B1',
     note:'据 2025 年 7 月名录，面馆在综合广场地下一层。大戏院入口与面馆位置有别，先核对店名和楼层。',
     sources:[chart,autumn,history]},
    {id:'ao-huiju',name:'奥灶馆 · 慧聚广场店',city:'昆山',address:'昆山市开发区杨树路500号慧聚广场商业街187至189室',gcj:[121.027869,31.396149],
     note:'资料中也有「慧聚寺」的说法。吃面请认慧聚广场商业街的铺号。',
     sources:[['携程美食 · 慧聚广场店与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/77/136183510.html'],craft,chart]},
    {id:'ao-qiandaohu',dated:'2025.07',name:'奥灶馆 · 千岛湖路店',city:'昆山',address:'昆山市开发区千岛湖路1111号3室一楼',
     note:'2025 年 7 月名录所记。千岛湖是这里的路名，店在昆山开发区。当前营业情况待核。',
     sources:[chart,['第一昆山 · 千岛湖路店开设计划','https://www.ksrmtzx.com/news/detail/256328']]},
    {id:'ao-lujia',dated:'2025.12',name:'奥灶馆 · 陆家店',city:'昆山',address:'昆山市陆家镇菉溪路76号',
     note:'2025 年 6 月 30 日开到陆家老街。店门在菉溪路，和当地的兰亭湾餐厅由同一团队经营。',
     sources:[['昆山市政府 · 寻味陆家，2025.12','https://www.ks.gov.cn/kss/qzkx/202512/5faaee8d9c7b444f92272f2a94ff0efd.shtml'],['第一昆山 · 陆家店开业和地址','https://www.ksrmtzx.com/news/detail/256303'],chart]},
    {id:'ao-dongbu',dated:'2025.07',name:'奥灶馆 · 东部医疗中心店',city:'昆山',address:'昆山市开发区吴淞江北路22号东部医疗中心2号楼B1美食广场',
     note:'据 2025 年 7 月名录。院内店，先核对是否营业、能否从院外进入。',
     sources:[chart,list]},
    {id:'ao-xibu',dated:'2025.07',name:'奥灶馆 · 西部医疗中心店',city:'昆山',address:'昆山市巴城镇祖冲之南路388号西部医疗中心食尚天地商铺BS-3-2',
     note:'据 2025 年 7 月名录。院内店，先核对是否营业、能否从院外进入。',
     sources:[chart,list]},
    {id:'ao-huaqiao',dated:'2025.11',name:'奥灶馆 · 花桥店',city:'昆山',address:'昆山市花桥镇花溪路268号6号楼101室',
     note:'2024 年 10 月开始试营业。花家湾滨水文化街区由旧粮库改建，店在街区里。',
     sources:[chart,['昆山市政府 · 花家湾旧粮库与奥灶馆，2025.11','https://www.ks.gov.cn/kss/qzkx/202511/c144ae0b8055479c8684b0687e9b89fc.shtml'],['第一昆山 · 花桥店试营业','https://www.ksrmtzx.com/news/detail/231734']]},
    {id:'ao-bacheng',name:'奥灶馆 · 巴城鳗鲤荟店',city:'昆山',address:'昆山市巴城镇古城北路4080号鳗鲤荟商业中心',
     note:'2026 年 10 月 16 日开业。门牌指商业中心，具体铺号待核。',
     sources:[bacheng,['昆山市政府 · 巴城鳗鲤荟与签约品牌','https://www.ks.gov.cn/kss/ttxw/202505/52fc8cdb9db2417ead19546f052fcb0e.shtml'],['同一商业中心门牌旁证 · 1点点巴城鳗鲤荟店','https://www.alittle-tea.com/storelocations/?page=16']]},
    {id:'ao-ligongdi',name:'奥灶馆 · 李公堤店',city:'苏州',address:'苏州市苏州工业园区金鸡湖街道李公堤路99号A6幢',gcj:[120.6834428,31.3021479],
     note:'在金鸡湖畔。名录把整片地址写作李公堤 99 号，进了街区再找 A6 幢。',
     sources:[['携程美食 · 李公堤店与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/11/122850824.html'],chart]},
    {id:'ao-guanqian',name:'奥灶馆 · 观前街店',city:'苏州',address:'苏州市姑苏区北局11号开明大戏院东南侧（诗巷口）',
     note:'2025 年 7 月开业。门牌在北局，看到开明大戏院再找诗巷口。',
     sources:[list,chart,['苏州观演攻略 · 门店与方位，2026','https://www.sohu.com/a/1080543641_121124780']]},
    {id:'ao-xinanli',name:'奥灶馆 · 熙南里店',city:'南京',address:'南京市秦淮区熙南里16号',gcj:[118.7812389,32.024588],
     note:'昆山人把这一碗面带到南京，落脚在熙南里。携程标出三山街地铁站 2 号口。',
     sources:[['携程美食 · 熙南里店与位置','https://gs.ctrip.com/html5/you/foods/fooddetail/9/15489983.html'],history,chart]},
    {id:'ao-cunqian',dated:'2025.07',name:'奥灶馆 · 天上村前店',city:'无锡',address:'无锡市惠山区堰桥街道堰新西路111号H10至H16单元',
     note:'无锡首店，2024 年 10 月开进「天上村前」历史文化街区。门牌据次年名录。',
     sources:[chart,['第一昆山 · 天上村前店开业','https://www.ksrmtzx.com/news/detail/230228']]},
    {id:'ao-meicun',name:'奥灶馆 · 梅村服务区店',city:'无锡',address:'无锡市新吴区京沪高速梅村服务区（北京方向）',
     note:'2026 年 2 月开业。仅按京沪高速北京方向的服务区查找，未核实反方向或普通道路能否进入。',
     sources:[meicun,['高德地图 · 梅村服务区北京方向，非店门','https://ditu.amap.com/place/B01FE036ZU']]}
   ],
   sources:[
     ['第一昆山 · 文商旅集团答门店数，2026.09','https://www.ksrmtzx.com/news/detail/296506'],
     list,chart,meicun,bacheng,history,
     ['昆山市政府 · 奥灶面制作技艺，2025.06','https://www.ks.gov.cn/kss/ksyw/202506/83e73cbf1bb74512b1ea52fec8cd2c86.shtml']
   ]
 }
})()

window.VENDORS.xingfu={
 brand:'兴福望岳楼老面馆',scope:'常熟 · 虞山',
 countNote:'苏州文旅与携程所列店址相同。携程店名后注「中山南路店」，仍指寺路街 146 号。未找到其他分店的可靠名录。',
 gcj:[120.7208116,31.6659814],
 note:'按店名和寺路街 146 号核对。面馆在兴福寺旁，坐标据携程餐馆页，未实测入口。',
 years:[
   ['1982','据经营者回忆，家里从这一年开始在虞山下做蕈油面，后来母女两代接着做。'],
   ['2018','蕈油面入选「苏州十碗面」。'],
   ['2019','经营者在采访里说起旧招牌「兴福老面馆」。此时已改称「兴福望岳楼老面馆」，确切更名年份未详。']
 ],
 branches:[],
 sources:[
   ['我苏网 · 母女两代人的蕈油面，2019.06','https://www.ourjiangsu.com/a/20190620/156100142126.shtml'],
   ['携程美食 · 寺路街146号与面馆位置','https://gs.ctrip.com/html5/you/foods/fooddetail/101/132889540.html']
 ]
}
window.VENDORS.lianhu={
 brand:'莲湖糕团店',scope:'南京 · 夫子庙',
 countNote:'据现有资料定位贡院西街一店。老字号名录将它列在南京清真奇芳阁餐饮有限公司名下，未将同公司的其他店号计入。',
 note:'按高德与携程记录取贡院西街 24 号。另有报道写 26 号，请认店招。',
 years:[
   ['早年','前身是尊经阁小吃部，既做饭菜，也卖小吃和甜食。'],
   ['1965','迁到贡院西街，改叫莲湖甜食店，专做清真甜品。'],
   ['1970年代','按陆铮镭的回忆，街坊常提着钢精锅来，买几样甜食回家吃「下粥」，也就是下午茶点。'],
   ['1986.07','迁入新店，黄济云题写「莲湖糕团店」招牌。'],
   ['2015','入选首批「江苏老字号」。']
 ],
 branches:[],
 sources:[
   ['南京市地方志 · 尊经阁、莲湖甜食店与新店招','https://dfz.nanjing.gov.cn/ztzl/njdqs/njszbnk/201411/P020181020771245602779.pdf#page=87'],
   ['南京市地方志 · 陆铮镭忆贡院西街，2024.04','https://dfz.nanjing.gov.cn/gzdt/202404/t20240429_4655828.html'],
   ['江苏省商务厅 · 首批江苏老字号，2015.07','https://doc.jiangsu.gov.cn/art/2015/7/6/art_78736_9241072.html'],
   ['新浪文旅指南 · 另记26号，2026.01','https://k.sina.com.cn/article_7879922979_1d5ae152301901je2w.html']
 ]
}

;
// 巴蜀 · 读诗地点、古籍底本和今天可到的地方分列于 bashu.md。
;(() => {
  const wiki = 'https://zh.wikisource.org/zh-hans/'
  const readings = [
    {
      id:'bsMeng', lon:103.05, lat:30.085, place:'蒙山', title:'故旧茶', kind:'茶', season:'四时',
      who:'白居易', era:'唐', source:'《琴茶》', url:wiki+'琴茶',
      quote:'琴里知闻唯渌水，茶中故旧是蒙山。',
      body:'辞了官，书也懒得读，连个来往的人都没有了么？白居易数出两位。一位叫渌水，是一支琴曲。一位叫蒙山，是一盏茶。旁人买茶问新不新，他说起这盏茶，先论交情有多旧。',
      why:'末句一问，原来前一联报的是客人的名字。再去忠州读他的荔枝图序，这位舍不得旧相识的人，吃起鲜果来，一天也耽搁不得。',
      work:{
        title:'琴茶', poem:true, source:'维基文库 · 白居易〈琴茶〉',
        note:'蒙山取今四川雅安蒙顶山一带。随茶的来处落笔，诗里没有交代弹琴之地，也未细分茶品。',
        lines:[
          '兀兀寄形群动内，陶陶任性一生间。',
          '自抛官后春多醉，不读书来老更闲。',
          '琴里知闻唯渌水，茶中故旧是蒙山。',
          '穷通行止长相伴，谁道吾今无往还。'
        ]
      }
    },
    {
      id:'bsXi', lon:103.97, lat:30.75, place:'犀浦', title:'芋头', kind:'果蔬', season:'四时',
      who:'陆游', era:'南宋', source:'《饭罢戏作》', url:wiki+'劎南詩槀_(四庫全書本)/卷09#飯罷戲作',
      quote:'轮囷犀浦芋，磊落新都菜。',
      body:'菜撤了，陆游还在替这一桌排座次。蒸鸡最有名，连鱼蟹都得让它。轮到芋头，他只用「轮囷」两个字，在纸上滚过一只圆墩墩的犀浦芋。正想接着东坡写篇《老饕赋》，又想起自己稀稀落落的牙齿。',
      why:'一样菜带来一个地名。读到「齿日疏」，才想回头挨样挑一遍，这一桌吃食里，哪样还容得他大口吃？',
      work:{
        title:'饭罢戏作（节录）', poem:true, source:'维基文库 · 四库全书本《剑南诗稿》卷九',
        note:'取诗中「犀浦芋」的地名，约在今成都郫都区犀浦一带。与新都菜同席，席设何处未详。「脔」是切成块的肉。',
        lines:[
          '蒸鸡最知名，美不数鱼蟹。',
          '轮囷犀浦芋，磊落新都菜。',
          '欲赓老饕赋，畏破头陀戒。',
          '况予齿日疏，大脔敢屡嘬。'
        ]
      }
    },
    {
      id:'bsMei', lon:103.83, lat:30.05, place:'眉州', title:'元修菜', kind:'果蔬', season:'春',
      who:'苏轼', era:'北宋', source:'《元修菜》并叙', url:wiki+'元修菜（並敘）',
      quote:'君归致其子，囊盛勿函封。',
      body:'苏轼在黄州见到蜀中来的巢元修。家乡有种菜叫「巢」，正巧和老友同姓，两个人又都爱吃，索性叫它元修菜。临了托朋友带点种子来。怕他随手装进匣子里，还特地关照了一句，用袋子装。',
      why:'连孩子说话都带了楚音，一盘菜该下多少样佐料，他还记得。盐豉、橙丝、姜葱，一样一样念过，才知道他离家多久了。',
      work:{
        title:'元修菜（节录）', poem:true, source:'维基文库 · 苏轼〈元修菜〉并叙',
        note:'据篇前小叙，苏轼在黄州想念离开十五年的蜀乡。图标故乡眉州。下录诗中两段，中间略去写苗叶翻入土中的三联。',
        lines:[
          '烝之复湘之，香色蔚其饛。',
          '点酒下盐豉，缕橙芼姜葱。',
          '那知鸡与豚，但恐放箸空。',
          '……',
          '我老忘家舍，楚音变儿童。',
          '此物独妩媚，终年系余胸。',
          '君归致其子，囊盛勿函封。'
        ]
      }
    },
    {
      id:'bsRong', lon:104.63, lat:28.77, place:'戎州', title:'春酒', kind:'席点', season:'夏',
      who:'杜甫', era:'唐', source:'《宴戎州杨使君东楼》', url:wiki+'宴戎州楊使君東樓',
      quote:'重碧拈春酒，轻红擘荔枝。',
      body:'在成都，杜甫做东，想添个酒伴还得问客人肯不肯。到了戎州，轮到他做客，倒是「乐任主人为」。席上有歌，楼头有笛，他把手腾出来，拈一杯碧酒，掰开一颗红荔枝。',
      why:'把这两句在手上比一比。颜色重的，指头轻轻一拈。颜色轻的，倒得用两只手去擘。',
      work:{
        title:'宴戎州杨使君东楼', poem:true, source:'维基文库 · 杜甫〈宴戎州杨使君东楼〉',
        note:'题名所记为今四川宜宾一带的宴席，东楼旧址未定。「春」一作「筒」。夏签随鲜荔的熟期，宴日未据酒名推定。',
        lines:[
          '胜绝惊身老，情忘发兴奇。',
          '座从歌妓密，乐任主人为。',
          '重碧拈春酒，轻红擘荔枝。',
          '楼高欲愁思，横笛未休吹。'
        ]
      }
    },
    {
      id:'bsFu', lon:107.39, lat:29.70, place:'涪州', title:'贡荔', kind:'果蔬', season:'夏',
      who:'苏轼', era:'北宋', source:'《荔支叹》', url:wiki+'荔支嘆',
      quote:'飞车跨山鹘横海，风枝露叶如新采。',
      body:'要是从宫里那盘荔枝读起，果子连叶带露，活像刚摘的。苏轼偏让人先赶一段路。扬尘、催马、失足坠谷，直到第四句才揭开，赶得这样急，送的是荔枝和龙眼。',
      why:'白居易写果子摘下几日会变味。苏轼接着问，远在千里外的人若也想吃第一日的果子，路上的人得怎样跑？',
      work:{
        title:'荔支叹（节录）', poem:true, source:'维基文库 · 苏轼〈荔支叹〉及自注',
        note:'图取诗中所说的唐代涪州，约今重庆涪陵。苏轼追叙旧事，自注在「取涪州荔支」前有个「盖」字。未据此认定贡园或驿道。',
        lines:[
          '十里一置飞尘灰，五里一堠兵火催。',
          '颠坑仆谷相枕藉，知是荔支龙眼来。',
          '飞车跨山鹘横海，风枝露叶如新采。',
          '宫中美人一破颜，惊尘溅血流千载。',
          '永元荔支来交州，天宝岁贡取之涪。'
        ]
      }
    },
    {
      id:'bsZhong', lon:108.03, lat:30.29, place:'忠州', title:'鲜荔', kind:'果蔬', season:'夏',
      who:'白居易', era:'唐', source:'《荔枝图序》', url:wiki+'荔枝圖序',
      quote:'若离本枝，一日而色变，二日而香变，三日而味变，四五日外，色香味尽去矣。',
      body:'白居易在忠州请人画荔枝。画给谁看呢？没见过的人，当然。还有一等人也得看，他们见过，偏偏见迟了。画工可以给果壳上色，香气在哪一天走的，就得请写序的人添一笔。',
      why:'为一幅静止的画写序，他从摘果的那一刻开始数日子。读到末了才发觉，自己也许正是第二种看画人。',
      work:{
        title:'荔枝图序（节录）', poem:false, source:'维基文库 · 白居易〈荔枝图序〉',
        note:'元和十五年（820）夏，署「南宾守乐天」，取白居易所任忠州，今重庆忠县一带。逐日之变按作者所见读。',
        lines:[
          '若离本枝，一日而色变，二日而香变，三日而味变，四五日外，色香味尽去矣。',
          '元和十五年夏，南宾守乐天命工吏图而书之，盖为不识者与识而不及一二三日者云。'
        ]
      }
    },
    {
      id:'bsKui', lon:109.57, lat:31.05, place:'夔州', title:'园柑', kind:'果蔬', season:'秋',
      who:'杜甫', era:'唐', source:'《阻雨不得归瀼西甘林》', url:wiki+'全唐詩/卷221#阻雨不得歸瀼西甘林',
      quote:'园甘长成时，三寸如黄金。',
      body:'江上下大雨，杜甫回不得瀼西的家。隔水惦记园里的柑子，熟透了该有三寸大，金子一般。写着写着，想到官府征贡，千林为之一空。再回到自己那几株树，恨不能赶快回去，数数枝头的青果。',
      why:'从席上掰开一颗荔枝，到雨里惦念五株柑树，杜甫也换了位置。这一回，果子还没熟，他先替种树的人发了愁。',
      work:{
        title:'阻雨不得归瀼西甘林（节录）', poem:true, source:'维基文库 · 《全唐诗》卷二二一',
        note:'依近年考古研究，取今重庆奉节白帝城到草堂河一带。诗人隔水望归，果园旧址未详。原诗作「甘」，仇兆鳌注引夔州岁贡柑橘事。',
        lines:[
          '三伏适已过，骄阳化为霖。',
          '欲归瀼西宅，阻此江浦深。',
          '……',
          '园甘长成时，三寸如黄金。',
          '诸侯旧上计，厥贡倾千林。',
          '邦人不足重，所迫豪吏侵。',
          '客居暂封殖，日夜偶瑶琴。',
          '虚徐五株态，侧塞烦胸襟。',
          '焉得辍两足，杖藜出岖嵚。',
          '条流数翠实，偃息归碧浔。'
        ]
      }
    }
  ]
  ;(window.AFAR ||= []).push(...readings.map(p => ({
    ...p, region:'bashu', work:{id:p.id, who:p.who, era:p.era, url:p.url, ...p.work}
  })))

  // 门店用详情页 GDCoord，景区用 ggCoordinate。镇级示意点不传入导航。
  const trip = 'https://gs.ctrip.com/html5/you/'
  const museum = 'https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/'
  const panHistory = ['商务部老字号数字博物馆 · 盘飧市的招牌与卤锅', museum+'ae72d763817d44b091eccd096067d386']
  const dongHistory = ['《朝阳报》 · 从开店到巴黎的餐桌，2025.05', 'https://video.bjchy.gov.cn/vodfiles/992/2015/09/23/cyb/html/2025-05/26/nw.D110000cyb_20250526_6-01.htm?div=1']
  const dongLocal = ['眉山市商务局 · 三苏祠店，2026.06', 'https://www.ms.gov.cn/info/5926/1200402.htm']
  const water = ['携程美食 · 东坡印象水街店位置与菜品', trip+'foods/fooddetail/914/127650631.html']
  const pan = {
    id:'bsPan', city:'成都', name:'盘飧市 · 华兴正街店', address:'成都市锦江区华兴正街62号',
    food:'锅盔夹卤肉', when:'四时', points:['chengdu','bsXi'], places:['成都','华兴正街'], entries:[],
    anchors:[104.0770476,30.6621867], gcj:[104.0795732,30.6597806],
    story:'杜甫原句读到「市远」才知道主人买菜不便。走到华兴正街，招牌偏在「市」字上断了句。外卖窗口有鸡翅、鸭掌、鹅翅，还能带走一只热锅盔夹卤肉。诗里那句「无兼味」，到这儿恰好念反了。',
    tie:'店家确从《客至》里取了这三个字。陆游写席上样样好，吃到大块肉却为牙齿发愁。换做卤肉大包，他愿不愿意再试一回？',
    note:'高德记华兴正街62号，携程写华兴街62至63号、春熙路店。按同一处收录，位置取携程店铺标记。',
    years:[
      ['1925','牟茂林、杨汉江、冷远举在成都华兴正街开店，挂出「盘飧市」的招牌。'],
      ['1992','盘飧市腌卤获评成都名小吃。'],
      ['2006','商务部认定盘飧市为中华老字号。'],
      ['2010','盘飧市腌卤传统制作技艺列入成都市非遗名录。']
    ],
    sources:[
      ['高德地图 · 华兴正街门牌','https://www.amap.com/place/B0FFFALD4F'],
      ['携程美食 · 春熙路店位置与地址',trip+'foods/fooddetail/104/5233266.html'],
      panHistory
    ]
  }
  const he = {
    id:'bsHe', city:'成都', name:'鹤鸣茶社 · 人民公园店', address:'成都市青羊区少城路12号人民公园内',
    food:'盖碗茶', when:'四时', points:['chengdu','bsMeng'], places:['成都','人民公园'], entries:[],
    anchors:[104.0561127,30.6593167], gcj:[104.0585999,30.65688],
    story:'挑张竹椅坐下，试试一碗茶能陪人说多少话。茶叶浮上来，拿盖沿往外拨一拨，留出一道喝茶的缝。话听到入神处，一只手端着茶托，另一只还扣着盖。',
    tie:'杜甫想隔篱邀个邻翁，白居易独坐也能跟茶叙旧。到了公园里，独个儿坐和凑一桌，都有合适的位子。',
    note:'请认人民公园内的鹤鸣。携程按少城路12号标店，高德按祠堂街9号标茶社。未核今日茶单。',
    years:[
      ['1941','成都老茶馆档案里留下了鹤鸣茶社的商业登记呈请书。'],
      ['2025.08','来成都的希腊游客在人民公园的竹椅间端起盖碗茶。']
    ],
    sources:[
      ['携程美食 · 鹤鸣人民公园店位置',trip+'foods/fooddetail/104/5233721.html'],
      ['高德地图 · 人民公园内鹤鸣茶社','https://www.amap.com/place/B0FFH4YYGC'],
      ['国家档案局 · 成都老茶馆档案，2025.07','https://www.saac.gov.cn/daj/c100254/202507/0ee9aaebb1bd43b689356beb31f1a56a.shtml'],
      ['文化和旅游部 · 鹤鸣的茶客，2025.08','https://www.mct.gov.cn/whzx/qgwhxxlb/sc/202508/t20250811_961664.htm']
    ]
  }
  const shan = {
    id:'bsShan', city:'雅安', name:'蒙顶山景区', address:'雅安市名山区三蒙路蒙顶山景区',
    food:'蒙顶山茶', when:'随山上茶事', points:['bsMeng'], places:['雅安','蒙顶山','蒙山'], entries:[],
    anchors:[103.0518391,30.0841568], gcj:[103.053852,30.081595],
    story:'茶香从哪一步开始沾在人手上？一群上山的年轻人在天盖寺看过杀青，又自己上手揉茶。茶还没冲，松开手，先闻到的是掌心里的香气。',
    tie:'从白居易给老友起的名字寻到产茶的山。今天山上制的茶，各有各的名字，读诗时只管叫它蒙山。',
    note:'标记取蒙顶山景区。天盖寺在山上，揉茶见于当次活动，出发前请另问开放与体验安排。',
    years:[['2026.07','7 月 29 日，来雅安交流的台湾青年在天盖寺观摩杀青、动手揉茶。']],
    sources:[
      ['携程景点 · 蒙顶山景区位置',trip+'sight/yaan917/63879.html'],
      ['农业农村部 · 蒙山与蒙顶山茶','https://gjcr.moa.gov.cn/cxf/202005/t20200516_6344245.htm'],
      ['国台办 · 台湾青年在天盖寺揉茶，2026.08','https://www.gwytb.gov.cn/local/202608/t20260810_12781441.htm']
    ]
  }
  const dong = {
    id:'bsDong', city:'眉山', name:'眉州东坡 · 三苏祠店', address:'眉山市东坡区下西街三苏祠西门',
    food:'东坡肉', when:'四时', points:['bsMei'], places:['眉山','眉州','三苏祠'], entries:[],
    anchors:[103.8270456,30.0447584], gcj:[103.8291874,30.0419764],
    story:'从三苏祠西门出来，先别忙着点菜。翻翻菜名，东坡肉、东坡肘子，再抬头看招牌，还是东坡。若把那盘青菜也照苏轼的办法起个名字，你会想起哪位爱吃它的朋友？',
    tie:'苏轼拿朋友的名字给菜起名，在老家吃饭，轮到他的名字写上菜单。这里借菜名来读《元修菜》，未查到店里供应元修菜。',
    note:'携程标在下西街三苏祠西门旁。另有水街一店，两处各有位置。',
    years:[
      ['1996','眉州东坡创立。'],
      ['2024','巴黎奥运会期间，厨师在当地找食材，为「中国之家」做东坡肉、四川泡菜等川菜。'],
      ['2026.06','眉山市商务局披露，三苏祠店已获评「全球星级川菜餐厅」。']
    ],
    sources:[['携程美食 · 三苏祠店位置与菜品',trip+'foods/fooddetail/914/135160.html'],dongLocal,dongHistory]
  }
  const jiu = {
    id:'bsJiu', city:'宜宾', name:'五粮液酒厂', address:'宜宾市翠屏区岷江西路150号',
    food:'五粮酿酒', when:'依厂区开放安排', points:['bsRong'], places:['宜宾','戎州'], entries:[],
    anchors:[104.5932294,28.796922], gcj:[104.595525,28.793485],
    story:'高粱、大米、糯米、小麦、玉米，五样数齐了，还有一处要单拎小麦出来。酒厂用纯小麦做「包包曲」。这一种粮食，既进酒醅，又要先做曲。',
    tie:'杜甫在戎州写下酒的颜色。顺着酒杯再往前追到粮食，能查清的是宜宾今天的酿法。唐人杯中酒的用料，诗里没说。',
    note:'携程标记为酒厂园区，参观入口、预约和开放范围请向厂方确认。',
    years:[],
    sources:[
      ['携程景点 · 宜宾五粮液酒厂位置',trip+'sight/yibin278/49794.html'],
      ['商务部老字号数字博物馆 · 五粮液的用粮与制曲',museum+'39cae008d2014594aefaa7d5fba1a5a3']
    ]
  }
  const guo = {
    id:'bsGuo', city:'重庆', name:'南沱镇塘坝山水果集市', address:'重庆市涪陵区南沱镇塘坝山水果集市',
    food:'龙眼与柚子', when:'九月到十月初', points:['bsFu','bsZhong'], places:['涪陵','涪州','南沱'], entries:[],
    anchors:[107.53,29.86],
    story:'在南沱买龙眼，留心摊头那声「枝圆」。九月清早，来收货的客商和买来自己吃的人都往这儿赶。过一个月，卖龙眼的只剩六七户，柚子已经上了摊。',
    tie:'《荔支叹》里与荔枝一道赶路的龙眼，到了这里有了小名。再想想白居易数日子的办法，赶集时倒想先问一句，哪天从树上摘的？',
    note:'两次报道都只写到南沱镇塘坝山水果集市。图上只示意南沱镇，按名称寻集，未核摊位、赶集日或当天到货。',
    years:[
      ['2026.09','当地报道记录了早市上成批收购龙眼的客商。'],
      ['2026.10','10 月 5 日，集市上还见晚熟龙眼，已有本地柚子上市。']
    ],
    sources:[
      ['巴渝都市报 · 南沱龙眼与清晨的果市，2026.09','https://www.cqnews.net/web/content_1545838191625240576.html'],
      ['涪陵区融媒体中心 · 塘坝山晚熟龙眼与新柚，2026.10','https://www.fulingwx.cn/web/aritcle/1556708807631527936/web/content_1556708807631527936.html'],
      ['高德地图 · 南沱镇，集市门牌待核','https://www.amap.com/place/B0017987XW']
    ]
  }
  ;(window.TODAY ||= []).push(...[pan, he, shan, dong, jiu, guo].map(v => ({...v, region:'bashu'})))

  const vendors = window.VENDORS ||= {}
  vendors.bsPan = {
    brand:'盘飧市', scope:'成都 · 华兴正街',
    countNote:'本册核到华兴正街这一处。「春熙路店」是同一处的另一种写法。品牌在营总数待核。',
    note:pan.note, years:pan.years, branches:[], sources:pan.sources
  }
  vendors.bsDong = {
    brand:'眉州东坡', scope:'眉山 · 三苏祠与东坡印象水街',
    countNote:'本册只列在眉山核到的两址。年表前两条记品牌沿革，两店各自的开业年份待考。',
    note:dong.note, years:dong.years,
    branches:[
      {
        id:'bsWater', region:'bashu', city:'眉山', name:'眉州东坡 · 东坡印象水街店',
        address:'眉山市东坡区印象水街2栋1至3楼',
        anchors:[103.8612478,30.0646849], gcj:[103.8633278,30.0618429],
        note:'携程按印象水街2栋标店，菜品列有东坡肉。出发前请核店名和楼栋。', sources:[water]
      }
    ],
    sources:[...dong.sources,water]
  }
})()

;
// 岭南卷的选篇、今日去处与茶楼校记见 lingnan.md。地理参照与导航坐标分列。
;(() => {
  const wiki = 'https://zh.wikisource.org/zh-hans/'
  const diary = wiki + '魯迅日記/日記十六'
  const items = [
    {
      id:'lnGuilin', lon:110.29, lat:25.28, place:'桂林', title:'瑞露酒', kind:'席点', season:'四时',
      who:'范成大', era:'南宋', source:'《桂海虞衡志》志酒', url:wiki + '桂海虞衡志#志酒',
      quote:'士友之饮少者莫余若，而能知酒者亦莫余若也。',
      body:'席上喝得最少的一个，偏说论懂酒，诸位也都赶不上他。出使到燕山，他才喝到一种中意的宫中酒。再到桂林，帅司公厨酿的瑞露，竟叫他替燕山的金兰担起心来。',
      why:'两种好酒，他都追到取水的地方。桂林酒因一口井得名，后来换了井。照故事的讲法，总该逊色了吧？范成大只批两个字，「仍佳」。',
      work:{
        title:'桂海虞衡志·志酒（节选）', poem:false, source:'维基文库 · 《桂海虞衡志》志酒小引及瑞露条',
        note:'「颉颃」指不相上下。桂林按旧城一带示意。两口井的今址未定，瑞露也不径认作今天的地方酒。',
        lines:[
          '余性不能酒。士友之饮少者莫余若，而能知酒者亦莫余若也。顷数仕于朝，游王公贵人家，未始得见名酒。使金至燕山，得其宫中酒号「金兰」者，乃大佳。燕西有金兰山，汲其泉以酿。及来桂林而饮「瑞露」，乃尽酒之妙，声震湖广。则虽「金兰」之胜，未必能颉颃也。',
          '瑞露，帅司公厨酒也。经抚所前有井清烈，汲以酿，遂有名。今南库中，自出一泉，近年只用库井酒，仍佳。'
        ]
      }
    },
    {
      id:'lnDanzhou', lon:109.33, lat:19.73, place:'儋州', title:'炙蚝', kind:'水鲜', season:'冬',
      who:'苏轼', era:'北宋', source:'《献蚝帖》', url:'https://res.hndaily.cn/file/news/20240131/cid_92_455450.html',
      quote:'恐北方君子闻之，争欲为东坡所为，求谪海南，分我此美也！',
      body:'冬至前两天。蚝肉连浆，和酒一同煮。再挑几只大个的，炙熟了就嚼。苏轼忽然操心起北方的官员来。万一听到风声，个个都求着被贬到海南来，谁还肯让他独享？',
      why:'在惠州吃到荔枝，动念要长住的是自己。到了儋州，连别人都要抢着来了。再三叮嘱儿子别传出去，他自己倒落了笔。',
      work:{
        title:'献蚝帖', poem:false, source:'《海南日报》2024 年 1 月 31 日所引明拓《晚香堂苏帖》释文',
        note:'己卯为 1099 年。「过子」指苏过。□ 依所据释文保留。取儋州旧州治中和镇一带，帖中未说献蚝的地点或蚝的产地。',
        lines:[
          '己卯冬至前二日，海蛮献蚝，剖之得数升。肉与浆入水，与酒并煮，食之甚美，未始有也。又取其大者炙热，正尔啖嚼，又益□煮者。',
          '海国食□蟹□螺八足鱼，岂有献？每戒过子慎勿说□，恐北方君子闻之，争欲为东坡所为，求谪海南，分我此美也！'
        ]
      }
    },
    {
      id:'lnGuangzhou', lon:113.237, lat:23.116, place:'广州', title:'陶陶居', kind:'茶', season:'春',
      who:'鲁迅', era:'现代', source:'《鲁迅日记》一九二七年三月十八日', url:diary,
      quote:'午后同季市、广平往陶陶居饮茗。',
      body:'雨天，午后才上茶楼。三个人喝了什么茶，配了哪几碟点心，日记里一概查不到。倒有一笔八角钱。往前看几个字，原来买了一部《文心雕龙补注》，共四本。',
      why:'俞蛟写茶席，数到杯子才知道来了几位客人。鲁迅只记了两个人名。替写日记的人也摆一只，恰好一桌三杯。',
      work:{
        title:'鲁迅日记·一九二七年三月十八日', poem:false, source:'维基文库 · 《鲁迅日记》日记十六，三月',
        note:'录当日全条。图取今广州第十甫路总店所在街段。三只杯子是依人名作的想象，日记没写用具。其后提到的晋华斋才是晚饭所在。',
        lines:['十八日雨。上午得三弟信，十二日发。午后同季市、广平往陶陶居饮茗。下午阅书肆，在中原书店买《文心雕龙补注》一部四本，八角。夜在晋华斋饭。']
      }
    },
    {
      id:'lnChaozhou', lon:116.646, lat:23.669, place:'潮州', title:'工夫茶', kind:'茶', season:'四时',
      who:'俞蛟', era:'清', source:'《潮嘉风月》', url:wiki + '潮嘉風月',
      quote:'炉及壶盘各一，惟杯之数，则视客之多寡。',
      body:'把茶盘画成一轮满月，旁边安一把扁肚子壶、一只炉子。茶杯该画几只？俞蛟在一长串器具当中停了停。这得等客人来了才知道。',
      why:'炉子高几寸，壶里容多少水，俞蛟一一量给人看。轮到滋味，却要你先在嘴里嚼一朵梅花，再想还有什么比这更清。',
      work:{
        title:'潮嘉风月·工夫茶（节选）', poem:false, source:'维基文库 · 俞蛟《潮嘉风月》工夫茶一段前半',
        note:'作者兼记潮州、嘉应两地。以潮州府城一带作区域索引。下文另写程江「月儿舟」，不可据此指定韩江上的某一艘船。',
        lines:[
          '工夫茶，烹治之法，本诸陆羽《茶经》，而器具更有精致。炉形如截筒，高约一尺二三寸，以细白泥为之。壶出宜兴窑者最佳，圆体扁腹，努嘴曲柄，大者可受半升许。杯盘，则花瓷居多，内外写山水人物，极工致，类非近代物，然无款志，制自何年，不能考也。',
          '炉及壶盘各一，惟杯之数，则视客之多寡。杯小而盘如满月，此外尚有瓦铛、棕垫、纸扇、竹夹，制皆朴雅。壶盘与杯，旧而佳者，贵如拱璧。寻常舟中，不易得也。',
          '先将泉水贮铛，用细炭煎至初沸，投闽茶于壶内，冲之。盖定，复遍浇其上，然后斟而细呷之，气味芳烈，较嚼梅花，更为清绝，非拇战轰饮者，得领其风味。'
        ]
      }
    },
    {
      id:'lnShunde', lon:113.072, lat:22.803, place:'顺德', title:'鲥鱼', kind:'水鲜', season:'夏',
      who:'屈大均', era:'清', source:'《广东新语》卷二十二', url:wiki + '廣東新語/卷22#鰣魚',
      quote:'滩下肥过滩上鱼，罨中泼剌溯流初。',
      body:'一尾鲥鱼端上来，报了顺德还不够，报到甘竹滩也还不够。屈大均还要问，滩上，滩下？上头地方小，容不下大网，一回只得一尾。下头鱼肥，连网也换了。',
      why:'读到增城的果仁，也有这么一道分寸。「去水东咫尺，所产不然。」跟着屈大均买东西，地图总得再放大一级。',
      work:{
        title:'广东新语·鲥鱼（节选）', poem:false, source:'维基文库 · 《广东新语》卷二十二〈鲥鱼〉',
        note:'录开头及自引两诗。罨（yǎn），捕鱼用的小网。按今顺德甘竹滩河段示意。时令据本条下文「鲥于夏」，仅说书中旧事。',
        lines:[
          '顺德甘竹滩，鲥鱼最美。其滩上鲥鱼，以罨取之，滩下鲥鱼，以大网取之。罨小，一罨仅得鲥鱼一尾，以滩小不能容大网也。南海九江堡江中有海目山，所产鲥鱼亦美，而甘竹滩尤胜。',
          '予诗：「甘滩最好是鲥鱼，海目山前味不如。丝网肯教鳞片损，玉盘那得鲙香馀。」',
          '又曰：「滩下肥过滩上鱼，罨中泼剌溯流初。冰鳞触损烹无及，玉箸殷勤食有馀。」'
        ]
      }
    },
    {
      id:'lnZengcheng', lon:113.821, lat:23.277, place:'增城', title:'人面子', kind:'果蔬', season:'秋',
      who:'屈大均', era:'清', source:'《广东新语》卷二十五', url:wiki + '廣東新語/卷25#人面',
      quote:'仁绝美，以点茶，如梅花片，光泽可爱，茶之色香亦不变。',
      body:'把这颗果子一层层拆给人看。果肉酸甜，做蜜煎。果核上两眼鼻口齐全，像一张人脸。再摇出里头的仁，竟成了梅花瓣，落在茶里，茶还是原来的颜色，原来的香。',
      why:'最想去看水东人做一笔买卖。客人到了，要多少，才拿多少核来摇。若是先装了一包剥好的仁，连小贩这一手也无从见识。',
      work:{
        title:'广东新语·人面（节选）', poem:false, source:'维基文库 · 《广东新语》卷二十五〈人面〉',
        note:'据「城南雁塔下」取今增江雁塔附近。秋依广州人民公园所记落果时节，书里未定月份。水东旧树及卖仁风俗今存与否，待考。',
        lines:[
          '人面，子如大梅李，其核类人面，两目鼻口皆具。肉甘酸，宜为蜜煎。仁绝美，以点茶，如梅花片，光泽可爱，茶之色香亦不变。',
          '以增城水东所产为佳。水东在城南雁塔下，其树仅数十株。子皮薄，落之使溃烂，乃干其核囊之。其仁门宽，稍摇即脱。去水东咫尺，所产不然。有买者，随多寡取核摇之，不预出其仁也。'
        ]
      }
    },
    {
      id:'lnXinhui', lon:113.03, lat:22.52, place:'新会', title:'甜橙', kind:'果蔬', season:'冬',
      who:'吴其濬', era:'清', source:'《植物名实图考》卷三十一', url:wiki + '植物名實圖考_(道光刻本)/第三十一卷/新會橙',
      quote:'食橙而不及此，盖不知橙味。',
      body:'皮薄紧，味甜如蜜。只写了七个字，一颗橙子已经剥开了。下笔却又替它算起脚程，走上几千里路，还能不能把眼下尝到的这一口交到远人手上？',
      why:'读图谱习惯了拿着书去认果子。到了最后一句，倒像这颗橙子回过头来，考一考读书的人究竟懂不懂吃橙。',
      work:{
        title:'植物名实图考·新会橙', poem:false, source:'维基文库 · 《植物名实图考》道光刻本卷三十一〈新会橙〉',
        note:'录该条文字，标点为编者所加。按旧县城会城一带示意，非某座橙园。冬参照今新会甜橙收获期。古今品种是否相同，未作推定。',
        lines:['广东新会县橙，为岭南佳品。皮薄紧，味甜如蜜，走数千里不变。形状与他亦稍异。食橙而不及此，盖不知橙味。']
      }
    }
  ]
  window.AFAR.push(...items.map(item => ({
    ...item, region:'lingnan', work:{id:item.id, who:item.who, era:item.era, url:item.url, ...item.work}
  })))

  const foods = 'https://gs.ctrip.com/html5/you/foods/fooddetail/'
  const sight = 'https://gs.ctrip.com/html5/you/sight/'
  const taoHistory = ['文史广东 · 茶楼的前身、改造与重开','https://www.gdwsw.gov.cn/wsgdsdjy/content/post_25908.html']
  const taoBranches = ['广州市商务局 · 走出西关，分店开进商场','https://sw.gz.gov.cn/ztzl/gnmy/zxlzh/content/post_9185625.html']
  const taoDiary = ['《鲁迅日记》一九二七年三月十八日',diary]
  const taoYears = [
    ['1880','文史广东把店史追到第十甫路的葡萄居。彼时卖苏州酒菜，兼做茶市，改名陶陶居是后来的事。'],
    ['1927.03','十八日下雨。鲁迅、季市、广平午后进来喝茶。鲁迅在当日日记里留了店名。'],
    ['2015','据广州市商务局，陶陶居在正佳广场开了第一家分店。'],
    ['2019','广州酒家集团收购陶陶居公司全部股权。西关总店启动修复，外观参照 1925 年的面貌。'],
    ['2021.02','二月四日，第十甫路总店修缮后重新开门。']
  ]
  const stops = [
    {
      id:'lnTao', city:'广州', name:'陶陶居 · 第十甫路总店', address:'广州市荔湾区第十甫路20号',
      gcj:[113.2424628,23.1132779], anchors:[113.237138,23.115961],
      note:'今总店位置。老楼经过修缮，日记没有留下当年的楼层和座位。另收北京路、正佳广场两席。',
      food:'一盅茶与虾饺', when:'午后', points:['lnGuangzhou'], places:['广东'], entries:[311,360],
      story:'照日记挑个午后，约两位朋友。今天的点心里有大虾饺，趁热挟开一只看馅。等茶续第二道，问问同桌的人，明天若只记这一顿里的三五个字，打算写下什么？',
      tie:'店名在鲁迅笔下，虾饺在今天的菜单上。袁枚在广东吃过另一种饺子，馅里添了肉皮煨的膏，没留下店址。',
      years:taoYears,
      sources:[
        ['携程美食 · 第十甫路总店、店址与大虾饺',foods+'152/444058.html'],
        ['广州市商务局 · 第十甫路二十号','https://sw.gz.gov.cn/ztzl/gnmy/zxlzh/content/post_5604028.html'],
        taoDiary,taoHistory
      ]
    },
    {
      id:'lnZaiyang', city:'潮州', name:'载阳茶馆 · 牌坊街店', address:'潮州市湘桥区太平街道义安路英聚巷6号',
      gcj:[116.650164,23.6660932], anchors:[116.645758,23.66881],
      note:'店在英聚巷。先问当日有无潮剧茶座、入场时段和席价。',
      food:'工夫茶与潮剧', when:'按场次', points:['lnChaozhou'], places:['广东'], entries:[361],
      story:'等一出戏开场，也等手里这壶茶。把杯子挨个摆回盘里，数数能坐几个人。待头一口稍凉，试试袁枚在武夷山的喝法，先闻香，一小口茶在嘴里也要嚼一嚼。',
      tie:'俞蛟记舟中用闽茶，袁枚记武夷山上的茶。今天走进英聚巷，拿两位写过的小杯，来比潮州茶座上的这一只。',
      years:[],
      sources:[
        ['携程美食 · 牌坊街店地址及茶座见闻',foods+'2100479/77723694.html'],
        ['高德地图 · 英聚巷载阳茶馆','https://www.amap.com/place/B0FFHQL787']
      ]
    },
    {
      id:'lnZhenlong', city:'惠州', name:'镇隆荔枝交易中心', address:'惠州市惠阳区镇隆镇市民乐园（荔枝交易中心）',
      anchors:[114.31171,22.95225], note:'标记取市民乐园的区域中心。按交易中心名称查找，先向当地确认当季开市与零售安排。',
      food:'桂味与糯米糍', when:'六月前后', points:['huizhou'], places:['广东'], entries:[14],
      story:'先问哪一种快收尾，哪一种刚下来。若赶上桂味、糯米糍同场，买几颗分开剥，闻过了再尝。苏轼写的「次第」，在果摊上能短到一颗荔枝和另一颗荔枝之间。',
      tie:'从诗里的罗浮山转到今天惠阳的镇隆，读的是惠州果期。诗里没写是哪一品种，罗浮山也另有其地。',
      years:[
        ['2023.06','惠州举行 RCEP 广东惠州（镇隆）荔枝交易中心启用仪式。'],
        ['2025.06','六月十四日，镇隆镇市民乐园的交易中心举行当季开售仪式。']
      ],
      sources:[
        ['惠州文明网 · 交易中心启用','https://hz.wenming.cn/ecjj/202306/t20230620_8143337.htm'],
        ['南方+ · 2025 年交易中心开售地点','https://static.nfnews.com/content/202506/14/c11400034.html'],
        ['广州日报 · 2026 年镇隆荔枝分批上市','https://huacheng.gz-cmc.com/pages/2026/06/16/3677afb3f0da4b1290152ac9693844c8.html'],
        ['OpenStreetMap 经 Mapcarta · 交易中心范围','https://mapcarta.com/W1578180371']
      ]
    },
    {
      id:'lnChengwei', city:'儋州', name:'成伟海鲜馆', address:'儋州市白马井镇中九路白马井中学东北侧约180米',
      gcj:[109.2230592,19.702399], anchors:[109.218968,19.704279],
      note:'按餐馆公开图点，地址用学校作参照。生蚝的货源与当日供应，须到店确认。',
      food:'生蚝煎蛋', when:'午晚市', points:['lnDanzhou'], places:[], entries:[46],
      story:'到白马井问一盘生蚝煎蛋。筷子先从没有蚝肉的一角夹起，尝尝鸡蛋里有几分海味。再读苏轼剖蚝的那一句，连壳里的一汪浆，他也舍不得倒掉。',
      tie:'同在儋州，帖中煮、炙，店里用蛋煎。《随园食单》〈蛎黄〉却说剥肉作羹，所举产地在浙江。这里只比做法。',
      years:[],
      sources:[
        ['携程美食 · 成伟海鲜馆位置和生蚝煎蛋',foods+'841/16321198.html'],
        ['故宫博物院 · 〈献蚝帖〉明拓本与题年','https://ggzl.dpm.org.cn/pages/exhibit_works/details?id=8701'],
        ['《海南日报》· 〈献蚝帖〉释文','https://res.hndaily.cn/file/news/20240131/cid_92_455450.html']
      ]
    },
    {
      id:'lnGanZhu', city:'佛山', name:'龙江甘竹滩历史展示馆', address:'佛山市顺德区龙江镇海鲜街与甘电大道交叉口西约100米',
      gcj:[113.076802,22.800942], anchors:[113.071351,22.803588],
      note:'按龙江甘竹滩历史展示馆图点，门牌资料略有出入，印出路口。这里看河道和电站史，未收录售鱼去处。',
      food:'甘竹滩的水势', when:'日间', points:['lnShunde'], places:['广东'], entries:[29,49,163],
      story:'进馆看甘竹滩洪潮发电站的旧影，试着辨认上下游。屈大均说，滩上连一张大网也摊不开。把这句话放回两岸之间，才知道一尾鱼的肥瘦，也要从读水势读起。',
      tie:'屈大均按滩上滩下分，袁枚把同一条鱼分出背和肚。这里能看的，是旧时的河滩后来怎样变成一座电站。旧文不能证明今天还有同样的鱼汛。',
      years:[],
      sources:[
        ['佛山新闻传媒中心 · 2026 年展示馆与路口','https://online.foshanplus.com/FS_PLUS/1078755.html'],
        ['携程攻略 · 龙江甘竹滩历史展示馆位置',sight+'foshan207/111989171.html'],
        ['广东省工业和信息化厅 · 甘竹滩洪潮发电站','https://gdii.gd.gov.cn/attachment/0/517/517708/4149740.pdf#page=2']
      ]
    },
    {
      id:'lnHengshui', city:'江门', name:'崖门镇横水村', address:'江门市新会区崖门镇横水村',
      anchors:[113.04,22.32], note:'取村域示意。报道未给出对外售票的固定园门，按村名查找。采摘期很短，先确认当季有没有果、能否入园。',
      food:'滑身仔甜橙', when:'十一月下旬至十二月', points:['lnXinhui'], places:['广东'], entries:[14],
      story:'挑一颗先翻过来看果底，找一圈小小的圆纹。再剥皮，捏捏皮的厚薄，尝一瓣。吴其濬说「形状与他亦稍异」，若请他来画这颗橙，第一笔会从哪里起？',
      tie:'书上只说新会县橙。今天可到横水村问滑身仔甜橙。它和书中的果子是不是同一品种，单凭几句滋味辨不出来。',
      years:[],
      sources:[
        ['新会区政府 · 2026 年横水村橙园及采摘期','https://www.xinhui.gov.cn/zwgk/xhdt/zjdt/content/post_3597045.html'],
        ['《新会侨报》· 滑身仔甜橙的果底圆纹','https://xhqb.yunpaper.cn/Article/index/aid/8636609.html'],
        ['横水村村情页 · 仅作村域参照','https://www.zanguojiaxiang.cn/guangdong/jiangmen/xinhui/yamen/hengshui/']
      ]
    },
    {
      id:'lnRenmin', city:'广州', name:'广州市人民公园', address:'广州市越秀区连新路2号',
      gcj:[113.264382,23.127178], anchors:[113.259055,23.129857],
      note:'图点指人民公园。到园内循自然教育径找树牌，不采摘。',
      food:'人面子古树', when:'夏秋之交', points:['lnZengcheng'], places:['广东'], entries:[],
      story:'看高山榕旁边那一株，先别仰头。从地上隆起的板根开始，顺着灰褐色的树皮往上认。秋天倘有果核落在树下，再低头找，哪两点是眼，哪一点是鼻？',
      tie:'屈大均偏爱增城水东的果仁。要认人面子的模样，广州越秀也有一株古树。两地相隔几十公里，到这里看树，果仁点茶留在书里。',
      years:[],
      sources:[
        ['广州市林业和园林局 · 2026 年自然教育径','https://lyylj.gz.gov.cn/stly/gyjq/rmgy/gyhd/content/post_11107005.html'],
        ['广州市林业和园林局 · 人面子古树与果核','https://lyylj.gz.gov.cn/stly/gyjq/rmgy/jdjs/content/post_9816635.html'],
        ['携程攻略 · 广州人民公园位置',sight+'guangzhou152/110546.html']
      ]
    },
    {
      id:'lnXiangshan', city:'桂林', name:'象鼻山景区 · 三花酒窖', address:'桂林市象山区民主路1号象鼻山景区内',
      gcj:[110.294442,25.2666], anchors:[110.289858,25.269436],
      note:'定位到景区内的三花酒景点，民主路一号是景区地址。窖内参观须另行确认，常日可看窖外。',
      food:'象山藏酒', when:'日间', points:['lnGuilin'], places:['广西'], entries:[365],
      story:'到象山脚下找一只红陶酒缸模样的窖门。范成大在桂林，顺着酒香找到两口井，问酒从哪里来。今天的三花酒装进陶缸，送入石山的洞里，倒可以接着问，酒酿好又往哪里去？',
      tie:'「余性不能酒」，范成大这样起笔。隔了几百年，袁枚也说「余性不近酒」。两位都自认深知酒味。象山窖里是三花，宋人杯中是瑞露。',
      years:[],
      sources:[
        ['广西新闻网 · 2026 年象山三花酒窖','https://travel.gxnews.com.cn/staticpages/20260522/newgx6a1035e0-21947609.shtml'],
        ['《桂林日报》· 岩洞、陶缸与陈酿','https://epaper.guilinlife.com/glrbh5/glrb/20241226/Articel08001NR.htm'],
        ['携程攻略 · 象鼻山与桂林三花酒位置',sight+'guilin28/1830835.html'],
        ['携程攻略 · 象鼻山景区门牌',sight+'guilin28/107505.html']
      ]
    }
  ]
  window.TODAY.push(...stops.map(stop => ({...stop, region:'lingnan'})))
  window.VENDORS.lnTao = {
    brand:'陶陶居', scope:'广州 · 西关、越秀、天河三席',
    countNote:'选第十甫路总店、北京路店与正佳广场店三处堂食。另有其他门店，三处只是本卷选录。沿革记品牌及总店，鲁迅的茶叙只系西关。',
    years:taoYears,
    branches:[
      {
        id:'lnTaoBeijing', name:'陶陶居 · 北京路店', city:'广州', region:'lingnan',
        address:'广州市越秀区北京路168号北京路天河城A区7楼',
        gcj:[113.2697597,23.1201451], anchors:[113.264431,23.122824],
        note:'越秀的北京路天河城。早茶时商场和餐厅开放的入口可能不同，先核实进楼路线。',
        sources:[
          ['携程美食 · 北京路店楼层与图点',foods+'152/90680815.html'],
          ['广州市民政局 · 北京路天河城 A 区门牌','https://mzj.gz.gov.cn/gzfcw/tzgg/content/post_10973852.html'],
          taoBranches
        ]
      },
      {
        id:'lnTaoZhengjia', name:'陶陶居 · 正佳广场店', city:'广州', region:'lingnan',
        address:'广州市天河区天河路228号正佳广场6层6C059号铺',
        gcj:[113.3272019,23.1315814], anchors:[113.321784,23.134177],
        note:'据广州市商务局，2015 年出西关的第一家分店开在这座商场。图点只管平面位置，入场后找六楼。',
        sources:[
          ['携程美食 · 正佳广场店位置及铺号',foods+'2015075/12325331.html'],
          ['高德地图 · 正佳广场店','https://www.amap.com/place/B0FFG2O3RL'],
          taoBranches
        ]
      }
    ],
    sources:[
      taoHistory,taoDiary,taoBranches,
      ['广州市国资委 · 总店重装开业','https://gzw.gz.gov.cn/qy/qydt/content/post_7077051.html']
    ]
  }
})()

;
// 孟元老记北宋旧京，刘子翚写回忆。图上取今地作阅读参照，各点依据见 bian.md。
(() => {
  const wiki = 'https://zh.wikisource.org/zh-hans/東京夢華錄/卷';
  function dream(volume, chapter, anchor, p) {
    const source = '《东京梦华录》卷' + volume + '〈' + chapter + '〉';
    const url = wiki + volume + '#' + anchor;
    return {
      ...p, region:'bian', who:'孟元老', era:'南宋', source, url,
      work:{
        id:p.id, who:'孟元老', era:'南宋', url, title:chapter + '（节选）',
        poem:false, source:'维基文库 · 孟元老' + source, ...p.work
      }
    };
  }
  const poem = 'https://www.guwendao.net/shiwenv_85b474928784.aspx';
  window.AFAR.push(
    dream('三', '天晓诸人入市', '天曉諸人入市', {
      id:'bjzhu', lon:114.3442, lat:34.7856, place:'朱雀门', title:'果子行', kind:'果蔬', season:'四时',
      quote:'纸画儿亦在彼处，行贩不绝。',
      body:'五更，报晓的人沿门敲木鱼。赶朝的、做买卖的，听的是同一遍响。找果子有两处可去，朱雀门外，州桥西边。到了果子行，还能顺手挑一张画儿。',
      why:'孟元老交代完果子集在哪里，又添了十来个字。少了纸画儿，谁还会想到清早出门买果子的路上，有人把画摊开？',
      work:{
        note:'同篇前后两段，中间有省略。「如果木」读作「如／果木」。据考古所见，宋朱雀门在今大南门北约三百五十米。图取门址附近，果摊在门外。',
        lines:[
          '每日交五更，诸寺院行者打铁牌子或木鱼循门报晓，亦各分地分，日间求化。诸趋朝入市之人，闻此而起。',
          '如果木亦集于朱雀门外及州桥之西，谓之果子行。纸画儿亦在彼处，行贩不绝。'
        ]
      }
    }),
    dream('二', '宣德楼前省府宫宇', '宣德樓前省府宮宇', {
      id:'bjmei', lon:114.3447, lat:34.7884, place:'御街', title:'梅花包子', kind:'席点', season:'四时',
      quote:'王楼山洞梅花包子、李家香铺、曹婆婆肉饼',
      body:'过了州桥往南，卖炭的、卖酒的，挨次过去才到王楼。很想知道那包子怎样算一朵梅花。孟元老笔下脚步太快，读到下一个「李」字，已经走到香铺了。',
      why:'孟元老数这一排店，数出了曹婆婆、李四。隔着几百年，我们还叫得出卖肉饼的人，却无从照他的书包出一个包子。',
      work:{
        note:'取今中山路上州桥与宋朱雀门之间的一段示意。王楼门址未定，原文也没说馅料与做法。',
        lines:['御街一直南去，过州桥，两边皆居民。街东车家炭，张家酒店，次则王楼山洞梅花包子、李家香铺、曹婆婆肉饼、李四分茶。']
      }
    }),
    dream('三', '相国寺内万姓交易', '相國寺內萬姓交易', {
      id:'bjxiang', lon:114.3488, lat:34.7927, place:'相国寺', title:'蜜煎', kind:'果蔬', season:'四时',
      quote:'近佛殿，孟家道院王道人蜜煎、赵文秀笔及潘谷墨占定。',
      body:'一个月有五次，寺里开市。从门口的猫狗禽鸟一路往里寻，快到佛殿，有三样东西已经占好了地方。一味蜜煎，一管笔，一锭墨。',
      why:'孟元老连卖笔、卖墨的人也记得，读到第三个名字，才觉出王道人的蜜煎在他心里够得上怎样的分量。',
      work:{
        note:'同篇两处摘句，中间有省略。取今大相国寺为参照。今殿位置不能用来找宋代的摊位。',
        lines:[
          '相国寺每月五次开放万姓交易，大三门上皆是飞禽猫犬之类，珍禽奇兽，无所不有。',
          '近佛殿，孟家道院王道人蜜煎、赵文秀笔及潘谷墨占定。'
        ]
      }
    }),
    dream('七', '三月一日开金明池琼林苑', '三月一日開金明池瓊林苑', {
      id:'bjjin', lon:114.29285, lat:34.80052, place:'金明池', title:'临水鱼脍', kind:'水鲜', season:'春',
      quote:'游人得鱼，倍其价买之，临水砟脍，以荐芳樽，乃一时佳味也。',
      body:'三月开池。绕到西岸，杨枝已经垂进水里，房屋没有了，垂钓的人倒多。要钓，先得买一块牌子。若肯加价等别人的鱼，临水便有下酒菜。',
      why:'孟元老写这一池春水，特意算了两笔钱。买牌子的钱让人下钩。加倍的鱼钱，买的是从水面到酒杯之间这短短一程。',
      work:{
        note:'三月用旧历。「砟脍」依此本。图取城西金明池遗址的今标，池岸已有变迁，未据此推定旧时西岸。',
        lines:['其池之西岸，亦无屋宇，但垂杨蘸水，烟草铺堤，游人稀少，多垂钓之士，必于池苑所买牌子，方许捕鱼，游人得鱼，倍其价买之，临水砟脍，以荐芳樽，乃一时佳味也。']
      }
    }),
    dream('八', '立秋', '立秋', {
      id:'bjliang', lon:114.3281, lat:34.8015, place:'梁门', title:'鸡头米', kind:'果蔬', season:'秋',
      quote:'一裹十文，用小新荷叶包，糁以麝香，红小索儿系之。',
      body:'梁门里李和家卖鸡头。宫里来取，金盒子往来不绝。寻常人家花十文，得一张小荷叶，叶子要新，外头还得系一根细红绳。等你慢慢解开，里头是挑过的银皮嫩子。',
      why:'孟元老看了两种排场，写金盒只用四个字。写十文钱那一裹，却肯停下来，陪我们看人把绳子系好。',
      work:{
        note:'鸡头即芡，取其子。图借今大梁门指示入城的方向。原文只记李和家在门里。',
        lines:['鸡头上市，则梁门里李和家最盛。中贵戚里，取索供卖。内中泛索，金合络绎。士庶买之，一裹十文，用小新荷叶包，糁以麝香，红小索儿系之。卖者虽多，不及李和一色拣银皮子嫩者货之。']
      }
    }),
    dream('二', '潘楼东街巷', '潘樓東街巷', {
      id:'bjcao', lon:114.3612, lat:34.8006, place:'曹门街', title:'夜茶', kind:'茶', season:'四时',
      quote:'内有仙洞、仙桥，仕女往往夜游，吃茶于彼。',
      body:'天黑以后，到茶坊去游一回。仙洞、仙桥，一座茶坊竟也有这么多可逛的。再读一遍，才留意到孟元老把「夜游」放在前面，末了才说吃茶。',
      why:'孟元老写茶坊，茶名一个也没留下。倒是「往往」二字，让我们看见，城里的女子这样出门，已经走熟了。',
      work:{
        note:'旧曹门街见于原文。图借今曹门大街一段辨方向，茶坊位置待考。「北山子茶坊」沿用底本断句。',
        lines:['又投东，则旧曹门街，北山子茶坊，内有仙洞、仙桥，仕女往往夜游，吃茶于彼。']
      }
    }),
    {
      id:'bjfan', region:'bian', lon:114.3453, lat:34.8029, place:'樊楼', title:'夜饮', kind:'席点', season:'四时',
      who:'刘子翚', era:'南宋', source:'《汴京纪事二十首》其十七', url:poem,
      quote:'忆得少年多乐事，夜深灯火上樊楼。',
      body:'这酒有多快意？像刀，一下就能把愁切断。偏偏紧跟在「断愁」后面的两个字是「忆得」。楼上的灯火从少年时候一直亮到写诗这天。',
      why:'孟元老的夜市，读到三更就散了。换刘子翚来写，一座酒楼忍到最后两个字才点名，恰好留住了不肯散的那一点。',
      work:{
        id:'bjfan', who:'刘子翚', era:'南宋', url:poem, title:'汴京纪事二十首·其十七',
        poem:true, source:'古文岛 · 刘子翚《汴京纪事二十首》其十七',
        note:'诗写追忆。图借今日宋都御街的仿宋樊楼读诗，宋楼旧址不能由今楼反推。',
        lines:['梁园歌舞足风流，美酒如刀解断愁。','忆得少年多乐事，夜深灯火上樊楼。']
      }
    }
  );

  // 下列六处的 anchors 供地图显示。gcj 直接取自携程相应门店或市场的地点记录。
  const food = 'https://gs.ctrip.com/html5/you/foods/fooddetail/165/';
  const markets = ['顺河回族区政府 · 清明文化节公共服务信息，西司与鼓楼两市',
    'https://www.shunhequ.gov.cn/kfsshhzqwz/c00314/pc/content/content_1909548820819951616.html'];
  const morning = ['鼓楼区政府 · 鼓楼春日漫游手帖，西门郑与西司夜市',
    'https://www.gulou.gov.cn/kfsglqwz/c00173/pc/content/content_2052670647879380992.html'];
  const record = ['开封市地方史志研究室 · 《豫菜志》下册，第476至478页',
    'https://www.kfdsw.com/uploads/20260128/bd51330f953270cdb539c809da55afd0.pdf#page=142'];
  const history = ['开封党史方志网 · 《开封市志》〈第一楼〉，迁楼另记一说',
    'https://www.kfdsw.com/index/detail/id/316.html'];
  const years = [
    ['1922','黄继善、周孝德合开第一点心馆。山货店街路东的三间门面，卖灌汤包子，也卖吊卤面。'],
    ['1930年代初','搬到山货店街南头一座小楼，「第一」后面添了「楼」字。《豫菜志》记在1932年，《开封市志》记在1933年。'],
    ['1957','迁入寺后街东头，店在路南。'],
    ['1958','操作间太窄，又从街南搬到街北。'],
    ['1978','一度叫向阳包子馆的店，恢复了第一楼的老名字。'],
    ['1990','这回从寺后街东头搬到西头，店又在路南了。'],
    ['1994','原址拆迁，店里分散经营。'],
    ['1997.12','寺后街的新楼开业。'],
    ['2007','西区店在金明广场东北角开业。'],
    ['2013','森林半岛店开在三大街与晋安路交会处。'],
    ['2018','在开封西湖西侧另开西湖店。']
  ];
  const hall = {
    id:'bjfirst', region:'bian', city:'开封', name:'第一楼 · 寺后街总店', address:'开封市鼓楼区寺后街8号',
    anchors:[114.346154,34.794906], gcj:[114.3520618,34.7940826],
    food:'小笼灌汤包', when:'午晚餐', points:['bjmei'], places:[], entries:[],
    note:'地图标寺后街总店。另两处分店都在城西，点门址可分别看路。',
    story:'在寺后街找第一楼，记住门牌比记住路南路北靠得住。光在这条街上，它就从南边搬到北边，又从东头挪到了西头。要是再往前翻，开店头几年，连招牌上那个「楼」字都还没有。',
    tie:'按开封地方志的说法，「第一」取意于宋代梅花包子在京称第一的掌故。两家店相隔数百年，能追到的是名字。今天这家从1922年算起。',
    years, sources:[['携程美食 · 第一楼寺后街总店，门牌与位置',food + '4926446.html'],record,history]
  };
  window.TODAY.push(
    hall,
    {
      id:'bjzheng', region:'bian', city:'开封', name:'西门郑羊双肠 · 大梁路店', address:'开封市大梁路1号',
      anchors:[114.326747,34.801508], gcj:[114.332623,34.8006555],
      food:'羊双肠', when:'早晨', points:['bjliang','bjzhu'], places:[], entries:[],
      note:'从大梁门往西找。图标大梁路店，门牌在城门外。',
      story:'羊的大肠、小肠，一碗里两样都要。先别忙着放盐。按鼓楼区记下的吃法，喝去半碗，才轮到盐和葱花。添过汤，再试辣椒，最后随意添点醋。一顿早点就这样喝出了四个次第。',
      tie:'读梁门的「里」字，到城门下就有了方向。宋人往里找李和的嫩鸡头，今天这碗早汤要出门往西走。',
      years:[], sources:[['携程美食 · 西门郑羊双肠大梁路店，门牌与位置',food + '16450075.html'],morning]
    },
    {
      id:'bjgulou', region:'bian', city:'开封', name:'鼓楼夜市', address:'开封市鼓楼区鼓楼街鼓楼南广场',
      anchors:[114.350065,34.794850], gcj:[114.355979,34.794034],
      food:'炒凉粉', when:'入夜', points:['bianjing','bjxiang'], places:[], entries:[],
      note:'图落鼓楼南广场。市场摊位会变，到了再找炒凉粉的锅。',
      story:'在锅沿等一份热的。若能挑，想要一块有焦壳的，再要一块还透亮的。两块红薯凉粉在锅底停留的工夫差一点，吃起来能差多少？',
      tie:'孟元老记得州桥夜市的匣子是梅红色的。到今天的鼓楼，先留心装吃食的车，沿广场两边排开，又是另一种整齐。两处夜市各有地点。',
      years:[],
      sources:[
        ['携程景点 · 鼓楼夜市，南广场位置','https://gs.ctrip.com/html5/you/sight/kaifeng165/4926441.html'],
        markets,
        ['鼓楼区政府 · 老饕的「五一」汴梁行，炒凉粉','https://www.gulou.gov.cn/kfsglqwz/c00202/pc/content/content_1935255435885350912.html']
      ]
    },
    {
      id:'bjxisi', region:'bian', city:'开封', name:'西司广场夜市', address:'开封市鼓楼区向阳路开封市第三十三中学对面',
      anchors:[114.331012,34.795683], gcj:[114.3368947,34.7948321],
      food:'羊肉炕馍与杏仁茶', when:'入夜', points:['bianjing','bjcao'], places:[], entries:[],
      note:'按携程所标向阳路一侧找夜市。当地导览也从丁角街指路。图示市场，摊位以当晚为准。',
      story:'一只羊肉炕馍，两个人掰。趁热吃完，再往前走走，回头找一碗甜的杏仁茶。要是还有胃口，留给摊上热炒的红薯泥。',
      tie:'同是夜里出门，两头各有一碗「茶」。曹门街的茶坊有仙洞、仙桥，包公湖边的西司有一条街可以慢慢逛。宋人杯里喝的什么，原文没说。',
      years:[], sources:[['携程美食 · 西司广场夜市，向阳路位置',food + '4926443.html'],markets,morning]
    }
  );
  window.VENDORS = window.VENDORS || {};
  window.VENDORS.bjfirst = {
    brand:'第一楼', scope:'开封 · 市内堂食选录', gcj:hall.gcj, years,
    countNote:'收录总店与两家有地址可对照的分店。旧志另记金明广场西区店，近况待核，仅列沿革。全市现营店数待核。',
    branches:[
      {
        id:'bjfirst-senlin', region:'bian', city:'开封', name:'第一楼 · 森林半岛店',
        address:'开封市晋安西路森林半岛北区底商',
        anchors:[114.261214,34.798392], gcj:[114.2670223,34.7974454],
        note:'在森林半岛北区临街一侧。地方志从三大街和晋安路的路口记这家分店。',
        sources:[['携程美食 · 第一楼森林半岛店，地址与位置',food + '7581555.html'],record]
      },
      {
        id:'bjfirst-xihu', region:'bian', city:'开封', name:'第一楼 · 西湖店',
        address:'开封市一大街与安顺路交叉口西60米路南',
        anchors:[114.267841,34.812709], gcj:[114.273651,34.8117812],
        note:'湖指开封西湖。往一大街与安顺路的路口走，店在路南。',
        sources:[
          ['携程美食 · 第一楼西湖店，地址与位置',food + '22737073.html'],record,
          ['中原经济网 · 2025年开封食品安全宣传周，西湖店','https://www.zyjjw.cn/article/20250920/175850653714747.html']
        ]
      }
    ],
    sources:[record,history]
  };
})();

;
// Six readings between the denser chapters. Only a named town gets a town map.
;(() => {
 const root='https://zh.wikisource.org/zh-hans/'
 const entries=[
  {
   id:'kashgar',place:'喀什',title:'干葡萄',lon:75.99,lat:39.47,kind:'果蔬',season:'四时',
   who:'阮葵生',era:'清',url:root+'茶餘客話/卷13',source:'《茶馀客话》卷十三',
   quote:'喀什噶尔岁贡干葡萄二千斤。',
   body:'一行字，到「二千斤」打住。要是把这行字安在白居易的荔枝旁边读，就会生出一个问题。一样是送到远方的果子，荔枝怕离枝，葡萄倒先得晒去一身的水。',
   why:'阮葵生把三种鲜果和一笔干果的数目记在了一处。「干」字平常，放在贡物清单上，便能拿来追问路有多长。',
   work:{title:'茶馀客话·卷十三（节选）',source:'维基文库 · 《茶馀客话》卷十三',poem:false,
    note:'取喀什噶尔一分句，断句从今，原接拔达山贡刀。此处为贡物所出之地，未据此推定作者来过。斤数依原书，未折今制。',
    lines:['喀什噶尔岁贡干葡萄二千斤。']}
  },{
   id:'qaidam',place:'柴达木',title:'一盂酥茶',lon:95.1,lat:37.1,kind:'茶',season:'四时',regional:true,
   who:'徐珂',era:'现代',url:root+'清稗類鈔/105#青海柴达木人之饮食',source:'《清稗类钞》饮食类',
   quote:'久而可口，觉清水茶反无味矣。',
   body:'先嫌膻。舀一小勺，往一盂茶里调，连喝了几回，倒嫌从前那盏清茶没滋味。写饮食的人爱替一处风物排个高下，难得有一笔，记下了嘴是怎样被养熟的。',
   why:'徐珂编录旧闻，文中把初尝与久食的两种口感并置。「久」有多久没有交代，初尝的人也没留名。这里只借他保存的一段话读口味的变化。',
   work:{title:'青海柴达木人之饮食（节选）',source:'维基文库 · 《清稗类钞》饮食类',poem:false,
    note:'徐珂编。上文记搅乳取酥。取今柴达木盆地中部作区域标识，不指某一聚落。年代随编书时期。',
    lines:['以茶一盂，调少许，即腻如粥，久而可口，觉清水茶反无味矣。']}
  },{
   id:'chamdo',place:'察木多',title:'塘兵豆腐',lon:97.17,lat:31.14,kind:'席点',season:'四时',
   who:'周蔼联',era:'清',url:root+'西藏紀遊/卷二',source:'《西藏纪游》卷二',
   quote:'予至察木多，有一塘兵知造菽乳。',
   body:'行装里能带的都带了，走到察木多，意外遇见一个会做豆腐的兵。周蔼联记了一笔价钱，怕读者还算不明白，夹注里又补了每块的分量。再读下去，才发现他连路上的马草也在算。',
   why:'他认得出一块豆腐，也肯把做豆腐的人写进旅途。旅人吃惯的东西，在这里成了要记上一笔的奇遇。',
   work:{title:'西藏纪游·卷二（节选）',source:'维基文库 · 周蔼联《西藏纪游》',poem:false,
    note:'菽乳指豆腐。察木多取今昌都市区示意。标点为本卷所加，尖括号内是原注。原段续记糌粑与鸡蛋的价钱。',
    lines:['予至察木多，有一塘兵知造菽乳。每块值银钱一文〈重一钱五分〉。']}
  },{
   id:'yinsheng',place:'银生',title:'椒姜茶',lon:100.84,lat:24.45,kind:'茶',season:'四时',regional:true,
   who:'樊绰',era:'唐',url:root+'蠻書/卷07',source:'《蛮书》卷七',
   quote:'蒙舍蛮以椒、姜、桂和烹而饮之。',
   body:'椒、姜、桂，三样往茶里搁。在樊绰的笔记里，茶从山里来，写到杯中，另添了几味辛香。将这杯茶与建溪斗茶的雪白沫子对着看，同一个「茶」字，竟像两种东西。',
   why:'山在何处，谁在烹茶，樊绰分开写。跟着这两个主语读，才不至于把产茶的地方和喝茶的人混作一处。',
   work:{title:'蛮书·卷七（节选）',source:'维基文库 · 樊绰《蛮书》卷七',poem:false,
    note:'据银生城取今云南景东一带，山界未详。图上标茶的来处。旧称随原文，未将文中做法推及今天。',
    lines:['茶出银生城界诸山，散收无采造法。','蒙舍蛮以椒、姜、桂和烹而饮之。']}
  },{
   id:'jianxi',place:'建溪',title:'斗茶',lon:118.32,lat:27.04,kind:'茶',season:'春',
   who:'范仲淹',era:'北宋',url:root+'和章岷從事鬭茶歌',source:'《和章岷从事斗茶歌》',
   quote:'黄金碾畔绿尘飞，紫玉瓯心雪涛起。',
   body:'碾边飞的是绿粉，盏里涌起白浪。眼看茶就要进贡，林下的人却先要分个胜负。范仲淹写一场斗茶，最叫人眼热的，竟是茶还没沾唇的那一刻。',
   why:'把绿尘和雪涛分给两件器物，一上一下，读诗的人就能跟着看见茶末如何落进盏中。',
   work:{title:'和章岷从事斗茶歌（节选）',source:'维基文库 · 范仲淹《和章岷从事斗茶歌》',poem:true,
    note:'取诗中两联，中隔一联。诗开篇点建溪，又提北苑。以今建瓯城旁建溪示意，未定位斗茶席。',
    lines:['北苑将期献天子，林下雄豪先斗美。','……','黄金碾畔绿尘飞，紫玉瓯心雪涛起。']}
  },{
   id:'fengshan',place:'凤山',title:'凤梨炒肉',lon:120.36,lat:22.63,kind:'果蔬',season:'夏',
   who:'连横',era:'现代',url:root+'臺灣通史/卷27',source:'《台湾通史》卷二十七',
   quote:'台人以凤梨炒肉，亦珍羞也。',
   body:'切凤梨的人尚未动刀，屋里已经香了。连横写到这里，忽然往灶边一转，叫果子入了肉锅。再下一句，又回到了物产志的本分，补上哪两处出得多。',
   why:'数得清产地的人也写屋里的气味。有这一转，读者才能把「出产最多」和自家饭桌接起来。',
   work:{title:'农业志·凤梨（节选）',source:'维基文库 · 连横《台湾通史》卷二十七',poem:false,
    note:'依原书所举两地之一，取今高雄凤山一带。凤山旧地与今日行政区范围有别。文字按成书时代编次。',
    lines:['置之室中，清芬袭人。台人以凤梨炒肉，亦珍羞也。凤山、彰化出产最多。']}
  }
 ]
 for(const v of entries)window.AFAR.push({...v,work:{id:v.id,who:v.who,era:v.era,url:v.url,...v.work}})
})()

;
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

;
Object.assign(window.STREETS,{"yx-yanyi":{"lon":120.601904,"lat":31.311351,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.6060745,31.3091684],"src":"addresses/yx-yanyi.0ae29e9c67ba.svg"},"yx-shizi":{"lon":120.627688,"lat":31.304448,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.6318735,31.302281],"src":"addresses/yx-shizi.426294690ac7.svg"},"yx-youlian":{"lon":120.605107,"lat":31.273574,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.6092747,31.2713771],"src":"addresses/yx-youlian.f7fd1038af89.svg"},"yx-wanhao":{"lon":120.578854,"lat":31.304928,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.583039,31.3027498],"src":"addresses/yx-wanhao.5775edb3604d.svg"},"yx-kaiyue":{"lon":120.709093,"lat":31.32569,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.7134283,31.3236686],"src":"addresses/yx-kaiyue.7cd8fb0753a6.svg"},"ao-hongqi":{"lon":120.916041,"lat":31.388057,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.920214,31.385909],"src":"addresses/ao-hongqi.f1c10c6ed295.svg"},"ao-huiju":{"lon":121.023387,"lat":31.398043,"note":"红点取公开门店坐标，未实测入口。","gcj":[121.027869,31.396149],"src":"addresses/ao-huiju.af6a5031896d.svg"},"ao-ligongdi":{"lon":120.679165,"lat":31.304228,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.6834428,31.3021479],"src":"addresses/ao-ligongdi.1263fc7cd899.svg"},"ao-xinanli":{"lon":118.776029,"lat":32.02663,"note":"红点取公开门店坐标，未实测入口。","gcj":[118.7812389,32.024588],"src":"addresses/ao-xinanli.46b2d823cca0.svg"},"xingfu":{"lon":120.716437,"lat":31.667939,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.7208116,31.6659814],"src":"addresses/xingfu.21c133434f66.svg"},"lwl-yuquan":{"lon":120.115762,"lat":30.257699,"note":"红点取公开门店坐标，未实测入口。","gcj":[120.1205485,30.2554212],"src":"addresses/lwl-yuquan.52247a0cbd79.svg"},"fc-geyuan":{"lon":119.438467,"lat":32.402411,"note":"红点取公开门店坐标，未实测入口。","gcj":[119.443908,32.4005058],"src":"addresses/fc-geyuan.b259801e198e.svg"},"fc-shouxihu":{"lon":119.410157,"lat":32.401197,"note":"红点取公开门店坐标，未实测入口。","gcj":[119.41564,32.399319],"src":"addresses/fc-shouxihu.477e968d6f35.svg"},"fc-yangzi":{"lon":119.411892,"lat":32.379539,"note":"红点取公开门店坐标，未实测入口。","gcj":[119.4173717,32.3776592],"src":"addresses/fc-yangzi.5b6973d31179.svg"},"bsPan":{"lon":104.077048,"lat":30.662187,"note":"红点取公开地点坐标，未实测入口。","gcj":[104.0795732,30.6597806],"src":"addresses/bsPan.a8ce609f60cf.svg"},"bsHe":{"lon":104.056113,"lat":30.659317,"note":"红点取公开地点坐标，未实测入口。","gcj":[104.0585999,30.65688],"src":"addresses/bsHe.624b0fbc8581.svg"},"bsShan":{"lon":103.051839,"lat":30.084157,"note":"红点取公开地点坐标，未实测入口。","gcj":[103.053852,30.081595],"src":"addresses/bsShan.65d1289086c2.svg"},"bsDong":{"lon":103.827046,"lat":30.044758,"note":"红点取公开地点坐标，未实测入口。","gcj":[103.8291874,30.0419764],"src":"addresses/bsDong.43c2a05d09b4.svg"},"bsWater":{"lon":103.861248,"lat":30.064685,"note":"红点取公开地点坐标，未实测入口。","gcj":[103.8633278,30.0618429],"src":"addresses/bsWater.5ba8a6aadf90.svg"},"bsJiu":{"lon":104.593229,"lat":28.796922,"note":"红点取公开地点坐标，未实测入口。","gcj":[104.595525,28.793485],"src":"addresses/bsJiu.4d7588590780.svg"},"lnTao":{"lon":113.237138,"lat":23.115961,"note":"红点取公开地点坐标，未实测入口。","gcj":[113.2424628,23.1132779],"src":"addresses/lnTao.b98a344c2384.svg"},"lnTaoBeijing":{"lon":113.264431,"lat":23.122824,"note":"红点取公开地点坐标，未实测入口。","gcj":[113.2697597,23.1201451],"src":"addresses/lnTaoBeijing.12e8a763aa77.svg"},"lnTaoZhengjia":{"lon":113.321784,"lat":23.134177,"note":"红点取公开地点坐标，未实测入口。","gcj":[113.3272019,23.1315814],"src":"addresses/lnTaoZhengjia.58d858b1641d.svg"},"lnZaiyang":{"lon":116.645758,"lat":23.66881,"note":"红点取公开地点坐标，未实测入口。","gcj":[116.650164,23.6660932],"src":"addresses/lnZaiyang.769632a8ffac.svg"},"lnChengwei":{"lon":109.218968,"lat":19.704279,"note":"红点取公开地点坐标，未实测入口。","gcj":[109.2230592,19.702399],"src":"addresses/lnChengwei.7c558851c11d.svg"},"lnGanZhu":{"lon":113.071351,"lat":22.803588,"note":"红点取公开地点坐标，未实测入口。","gcj":[113.076802,22.800942],"src":"addresses/lnGanZhu.dbf5e2914599.svg"},"lnRenmin":{"lon":113.259055,"lat":23.129857,"note":"红点取公开地点坐标，未实测入口。","gcj":[113.264382,23.127178],"src":"addresses/lnRenmin.381331517eaa.svg"},"lnXiangshan":{"lon":110.289858,"lat":25.269436,"note":"红点取公开地点坐标，未实测入口。","gcj":[110.294442,25.2666],"src":"addresses/lnXiangshan.91ff8ceeb279.svg"},"bjfirst":{"lon":114.346154,"lat":34.794906,"note":"红点取公开地点坐标，未实测入口。","gcj":[114.3520618,34.7940826],"src":"addresses/bjfirst.557647a2ae24.svg"},"bjfirst-senlin":{"lon":114.261214,"lat":34.798392,"note":"红点取公开地点坐标，未实测入口。","gcj":[114.2670223,34.7974454],"src":"addresses/bjfirst-senlin.eba542753002.svg"},"bjfirst-xihu":{"lon":114.267841,"lat":34.812709,"note":"红点取公开地点坐标，未实测入口。","gcj":[114.273651,34.8117812],"src":"addresses/bjfirst-xihu.101d3231c279.svg"},"bjzheng":{"lon":114.326747,"lat":34.801508,"note":"红点取公开地点坐标，未实测入口。","gcj":[114.332623,34.8006555],"src":"addresses/bjzheng.be88e3e59c2c.svg"},"bjgulou":{"lon":114.350065,"lat":34.79485,"note":"红点取公开地点坐标，未实测入口。","gcj":[114.355979,34.794034],"src":"addresses/bjgulou.ff99acdbbac3.svg"},"bjxisi":{"lon":114.331012,"lat":34.795683,"note":"红点取公开地点坐标，未实测入口。","gcj":[114.3368947,34.7948321],"src":"addresses/bjxisi.35ea1362c83f.svg"}})
;
window.ROUTE_QR={"xibei":["https://uri.amap.com/navigation?to=120.626408,31.322166,%E8%A3%95%E5%85%B4%E8%AE%B0%20%E8%A5%BF%E5%8C%97%E8%A1%97%E6%80%BB%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADsElEQVR42u1aO67jMAxk1oXKHME3cS5mwAF8seQmOoJLF0a4M0O7es3rFoONi8DJUyE+kvOhFPmr5xnfdd91/+e6LSJueIvpXh9jxD37zrd84Y8N6/7E755/tY5xLJnvimhI7PmIfCGifG8zPhCsSxxztDdC2B/Ys/Kx37al70wKgonRLQ5svB68ocIe+RybXRwsrm0e68fbNvSYIkarfJwhtM/9qK/tpRa/H6NVfygBM2vo54cRXulBMMhC9sZ8AIZXZKFKqvDZoz+w8YNcMcf+2JSA7CCRp/Ixpk0+ALlr30GG6orA29rbByGADH36Y+naPR68JUoqSYbIB4qLTeJSV0MSYwMJ4J4BuSguMjvJcCIZutRVF7yGdk/wZSEF34pObHB3lCTBxtEpUyg9S1d68HVx6Y+rxZGPpRNy2S7o8zcb503ZaBLHQS1FlEJrlEJR7wOvQprLh8+lQdDdC+tKdEKJSE9COnHJx5pqA4gsQBXBFzJlEYurP1zwartCIF6VC/xAtzfl6FZ0YpEP1BBJhP0B0GICyH7ITDAiJ31FWBqlE+EHlQUqRpII/YcNXhXk8n8P1mBdvYnFwrApbPqcfpCDBRTSkBC96pRgelaIXv7m0h8SWSypVR0Pf06lxfRILBr5jwgBrRA4JHW75gwRPv5Dtg/9AeKTUJc/X1Mc386ZlkldEZaCYhFKi0OTB6lcoCWRZeOjlI+aOFCcxKM8+1zEYqQTqUZ29rn8OVORRSdhhLtDlmSX1ygEpm4/iX7pPvPEa6x+aNBTVF5JMZr7YM97HRmI87YiQzlDyd/0mcMVlVNLRYFWTd7pzzkc9fG1BChBbntJnJz8QR4cupUf5MaptNjd8FGS7IKvJX3wCl5cZkpWMEK6nQ6XEdngFdSIEtA4G2nKAqehIsM6ZrPxH7S0XVYQ/TGP+3mOI1Pokw/NRugCKylrnkxSBDl0o/6Q/4ga+XAOd6WCA1ObODhuo82gFVQ+ZGmVo7zGvR75QH/MOs6MmmS9OOmt34z01dDlNXRIuJ9D92dxioajPvMrkTrjqN3rHkDNdyejOUN2XcSoc7VP+XNNgEAimjg4ndfyiDN1q2SRSdcky8qflwGUti2RNYIRh/KDXv5ckp3ng0XqdR6Voncjf37ek2GfnyeeJa3YM5pfmd2TuSyt7vuozzW/8jnnPO8tqRfkcJMVJtDC2+x1H67O1eqcU6dQu2zVx+g8KurClUrqagj58/W8hGXEH9/7p99133U/1/0F/S2Y0IoCA4EAAAAASUVORK5CYII="],"yx-pingjiang":["https://uri.amap.com/search?keyword=%E8%A3%95%E5%85%B4%E8%AE%B0%20%E5%B9%B3%E6%B1%9F%E8%B7%AF%E5%BA%97&city=%E8%8B%8F%E5%B7%9E&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADt0lEQVR42u2aMY5iQQxEzRIQcoS+yZ+LIYHExeAmfQTCHyC89cqf3WRXmmxlLQRoBn7Qxi5XudyR33pd4vPc57n/87lHROzyOfKez4jleBmH2zHnusRp5E1fHvTcj/je6189Rxzn3EKIUxzuRPQ6KkA+01tmlzg4/eM0dNxnKBUXPj5nhJKS90eMVnGcp375ayoVmSshrF+pCmsXx0l/H8kHgLgRDHG0ygf40HFj9wDT+lcHv868F/b74IN+BT7uf3hr1K/8euwppOs8vID4orpKEH949+ce+BB/mHHUfL+KTqqazB+jSRzQxAvqEGsMtarncMsljliX47URf5APetN5vjNz5a8rDWDfpa6SHkvzhT+EDyFlEUj0mXoYmMk2fVdqRMclBBXX04AYKK0A9rNN3x2EMIVpnVnFpX4VpvfnoId1wYcA4Xy4hgRswf6mt2pat2iDDzVaA8Jc4XykT/9Ct7/69Cu9LEmcBQHChEFEJGqTKU3yIXTnhMXnGmHF6CwIH4uAc+jDg/dNkhgkFu+z5o8bDaAND3qGXXfVfNWvdm5VpYE78WDNtaHffmU+dyqUGWotzo1wzswEzjOtdyWyzOIWXm3wwUhbMFBvUoUFcCEpwGVphY+aOn4BYt3RbUmFPuuDD1F5wHnStjQtXqowD1N8EY18BkSWaiiGU2H+iK/iwT742KMOo4YpwsJP1DAlfTXfhlAPnTj8s5OPEiImQ+xFf9ELH3RbDl74cKsqfLTyr0zqAQWSFEBixOP7NOIPgH1hZkqwkNPDLRbc9lef+aPcHmGhiI/J0CuDlYJrg48NBjZ/oHdXmG0gEhXZpu8yZjBMkQqkFUqrzIZo5DPgX1FXeG4rwRgu3uhgCI3soxO9+vC2YDmW1c5MYrnVBx+XeFOH8YEPBzTwGDdx0mSu1XFLvKOvHBZmHH7JAV+0zRxlfTWoq7mxBj7D/Vcb7uPD6eAeaUXlmbWKWsPM3mj/sQ0calXhRdrMF36i95zZCB8XJPu5jJ7YfNHE/AHstZBuwoMYPaVBMH/Swayb+XOKPvMHNu6s5QFltm2b0cB4Wn36ldfLTkoyf1S/Kn0VffKR+RYney5iIOO3qaNosdP+vHaBVvCwn69kUFKN5vO6z7DHRXyWk7XdW/LS9tHKh7tvpsmwn/hbWnkwyV73lix1WUpN+7uKA+HFXaZOcXiGjeFLP6Vy4cZyHFrdhxvb1oN81Orci8Njzux030c/u013q/VtzXbBJm0zD37un36e+zz3l+d+Al8wea7WVVMGAAAAAElFTkSuQmCC"],"yx-yanyi":["https://uri.amap.com/navigation?to=120.606075,31.309168,%E8%A3%95%E5%85%B4%E8%AE%B0%20%E6%BC%94%E8%89%BA%E4%B8%AD%E5%BF%83%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADoElEQVR42u1aQa6bUAw0ZcGSI7ybhIshBYmLJTfhCFmyQLgzY/JbqV38XTVqskD/k7fAscczYxP5rc8Sn3Ofc//nuVdEdK8+h0fMbe94+/maW/JfXCIGnPsR3/v8q3OM484H77c9ApcpV8UR+y3myCeicoljjgFxpCKKGI8WjIgh4PKK5hRHLm2/jZnR5cHbM2sNIbjFgboSUnY8PcNaKzNW+SA+gPhBiI9QcbGkkCMrfKhfzayhPy9G/er6bMMDWYhJYFdSfvvWo642ArvtBETh4xzXTalAWHP44DzAFU0NKtC0tjfYF9TVeIRLPtCqxN3sUkjFEvsEOlFESMrdpa4ADeSjPqJANChW08lUGPUrtNxfEZVCuSEYkSEq7L655GNlPlA+QrfgMvFep6QY6URKxHGl3kUWJnZg0mJ0b0nswx8CNtUI9O7VaOPN8XP48MdO/iCzN/LgRnXI4jrUuYzwQRigVQEfpJOmVOSpXgx6t9FXsH2jNOFBVBxMCvkDsalz2eADXYqXM9Ry32Fl0ftixOeibapDKC2EQOtBaRWthLBNPgBn/PUsX7sS56BAfqtebKQTmQWU1F2GvDi+lBa1oxGfT4XuuyQJywzdtug9dXHxgxr5xC/JTlf+4LCBjsqmrtpwmZCeqgoPLtaA9agvBh8eLFQQ59Al7La6p4h6n7qqn10znmpak+ailQ+jOcNWgwVIXbF4qO+irtatJos2OjHl/cCIUL6XK28D9ZUCTCM/CK7gsIFZWOJSVTLuIBYn/0Eb/uU/5MrpcNNqDrfmTpWLy6JNyKbRLusqqBN95tQctS8aXQkfURsdeSsaEyc/SAvFGsKDy+EK7Gpfs1Mcml91ciIlSWCh1LlOo351kPPWlOHId8u9diKP0UcnQnmcY6rRZi0Juxo2zFb+o/LBRns53Myz6F3DOCN9VcHowYkFQnxl5zo0/LHpu6S7UYMeWqgaMciVc/zug/NaOfeal5DFa9gAcVJrHaM4JGsFZ94BBXJ+tV/K977Z7A1aldR5LddC1lwjBnVgnz2ORonk8+uFEk0WbxpnRTSnfS0HVtCJGppIl8TwtVNPq/05H1wbtrc/v4y70d4gZc21lKp5iVTuU6MrIx6UlpqlCUng3J/LGZr52opDkl1q5KjtpjYI+2S0/xA06lWGJicyUMvX6vwRYYWP9xt+/O1r6yEmkSm0et+nT+06dv01lTjRQqH3eZ/h8/7p59zn3F/P/QRTXlCAX6r9CgAAAABJRU5ErkJggg=="],"yx-shizi":["https://uri.amap.com/navigation?to=120.631873,31.302281,%E8%A3%95%E5%85%B4%E8%AE%B0%20%E5%8D%81%E6%A2%93%E8%A1%97%E4%B8%AD%E5%BF%83%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADp0lEQVR42u1aMa6jUBCbLAUlR3g3IRdDIlIultyEI1BSIGZtD0QrbfO7lbWh4BP+K3iasceeeZE/uh7xXfdd93+uWyPils+lf+Eh7mu3bDHkst3z0ZLveqz7FT+7/tU67mPOfOcz8zVgM7lO+PrhEVvEFPhHpss+pujf67zkwa9nPOK2dqmg5HuNZrWPKfjhvPZ6CuZVb7cPRCGQVwgF4cKfwofTPogP3PojukU/e+CDINmbFT4UgIk59PfNiK90IX2QSHtDUOZkciGbcPvwswc+qn7ge5dt1FsiJZBcjEdz2ce8MAq8AfGvmBq2lfwZbRsHo/rR8LcD0XJHicigihd9kQAml3gAFTFyHyODkiyBLIZKOIgTFEOTfTwpqJ4Ee4dsGna+AzQOvLPiK8aD0goFQzox8brg0hCZ2QUfigc+PMbSJc9Ft9JcrzM8DjjvyLYo6kfpkjnFYWLgS3N51HPWbqB7pFAn+YJ3H1JVTDOb+pFS64RzMfBMyq2q0RgoH74CsAeB/VKHmfWkQu+SV1W7u5RGF+Kr+pFygRkjfAS+ufhK5Ns26hL6j5CP8tGJvcQiSasE1ZtcPNLmjieEPPBRJRAplcVcZCkqxpDwsomHNMiy3YqBEZRAKc9Dext8cL7XE7Mp//Af96QJMfIf5f2qaVJO/YUoQOruIfnb+/gooqLQTaeuVsl2+4gsG38uviL5pgTuJbKmpnj45FUQ2MJ0XPhIYD+Xj3Qx0buyfTTkSbZVhkknEi6LUT+RX09ApPx5kRaKOpujNrqE9Cp5XlqKgBBS4NnLYPnklRok0ugyhRv9B552YsbHD8apr5hIaryJctVepC5xwYdkLQsGC3i+P7bqUDEUA7v0S2oKdQgLZUKUZuwsGtVBGo712tFxSpImqlJy+eBDriO1BVZE+ii1HSpGVnPO/RzV3lVESjuqV9r56Ct6PzVHrz4cm+7nvHZ1qh+iXBaRVDwk2esdzVRv5D/Y3pGq4jwqXyyGd40MVpv6UaNazTT36iz2mqTTFFI72vQZHi3rFENwsEnSkv84qoh0Rn04Nt5UwDVNC1kPBqWMSTrNa0m51SpR82fWPrz8+ek1+upkMbmYUj01sJM/v84ziK9kzUtVHde4ML3Ol2zsVbGhGzU34OEl9a/MzvvUCGes+vGsieepUMzOLVU39HH1GAf1Hia783A67/PSkQxAQ/W8P4z8OfmKg81qJRLYPK2kWTQ7J1b143v+9Lvuu+7vdb8BUGmMYI5WqsIAAAAASUVORK5CYII="],"yx-youlian":["https://uri.amap.com/navigation?to=120.609275,31.271377,%E8%A3%95%E5%85%B4%E8%AE%B0%20%E5%8F%8B%E8%81%94%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADOklEQVR42u1aMZKcQBDrMwEhT+An8DGqoIqPLT/hCRsSbNGW1LMOnNiRS+faDfbYg6BHpZHUPUT++XPF56HPQ9/6oWdEfOUr+nx2Z97DfvaPITPm54I7seb1I/7i848fYuFr5pFbXPNzZc2vEUuIMR+xjLprW/gS/YFK+0d0Cez3jAlX/Y3C48u+8GXEV3deU6wnOLSfMQH7b1A4wQbsF/6FrwGwz+leODnO+mIA0bVN72EbwfuXOcepKkWV37+8VUUfysjBC+DMdawUxrdm+nK8tIToQlpCfBlLx7+MCxeVM0/oOIUbS0DhO6Vlw/3BGfFREIslUu8Uxx8QRpqSMeIwTSIuZhNxOKeuAPbsTBVUCqOnCLJSKHo+IIyq/nKmChAXn69J1QcLj+7EOnDjMbirCmREqnLT8u+I4jiW4OycyCXckoQYCQUxheaPn8UX38LFjZXMfjG14ApsZ/UdhdGYKjEyCQJsVk+qSF9IeSRz68IrWgHxnbF2YSOhKA7EJ2eOo8g5G+LSxP6odUhkjA1IERadZlYA76jeG7OKeG+t4+K42s3KKrAdraOZki/i+LsUVaoDmqiERwV16zwuua6f7HsqX9GPwnpzoqNnz6lwwl6o8nj/jojWzbJ8P8DxCrgURgmKt4531fwgwm4QQf5zGsT78Lb8CuDckvAe7cvakjNumE+yRg0L1TQwaZEvqeAVMXuPJwpdbURN38jxEHO8Oc5Rp+xz4yRLCWVpK3KWQxo9J4baoTJSeY86f+uswqn4gSKzRlcDLH+i5Wt4G+aIz0xa5MvVQpY2Z+c9yWJplJFs7aayrRR9Mec4Iywz4VTdsaJV1xZjriro8skShvKjpm9MWoyI7lnlbqNxcTzVc4LjcNPZ2/IFNrRk51ylq3mn5uPmHG/TfaVDTYXUcyqjW+dxHg3WEJ/9W9AviT2vrDleJxJLc/tfebwhPqT3GVA2iDUa1/StzoXS/tRN/Rtbtzocb4LSm58BVao66iA8iiqI4mGex9+F3/Hue9jl81DFe5LVjsRF9DoSV74SabwtX29PQMJ5Bt5e+2AjoSZu9j9ZDnm8Xj244v3+Qdrr+OeFpM9D/+tDPwG/qIuX+2NnjwAAAABJRU5ErkJggg=="],"yx-wanhao":["https://uri.amap.com/navigation?to=120.583039,31.30275,%E8%A3%95%E5%85%B4%E8%AE%B0%E8%87%BB%E9%80%89%20%E8%8B%8F%E5%B7%9E%E4%B8%87%E8%B1%AA%E9%85%92%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEGklEQVR42u1aMY7jQAzTXgqXfsL8xP6YARvIx5yf+AkpXQTRkdR4qztggSsOBOLC2GSnCCGJoqiJ/OFzxufk5+Tn5N9PPiPi67ni0/OW+ajXmkPmK84YX/h3rHn+ip8+//ckEa2F4wSsI9+xtNzHPGIiGLyajlghWmJ45P1AUIBjxuucER58h9cORIqgHSKlXt6Ra8/bcX4BHMKzxTnZIspXA6yVYHrhMBOVeoaI+OvJEjNjtI9b1RHKammC6ldH4jr++j+//LhODxIOzHAnKSBGj9xieBPHxPwTz3vVEdoOs47svYc4Ig+1J5ZVEywrRLdD3RRUEG0QDvZVftfQnsAWdh12aaTrY0B4GimcDNc7rHh8MGSGoRPeFvkGmOHNVhR4ifrw0a2OWkRBgHAguQHWq+Ng1wVbpF0dvUfmWrCiqBnwV6opMVrMRMMY4RGvMQk7hIiFShVZ58bewCEqOKfvoMyENQGRwKCY0q3DBsPDwjnUnjQfqUcBWx+XzDosfvhS+dcrqpjhfiTHjNNNqbK57mRqaTiNFOI69lqNGacdM2gCv3MgSjalF3XdPVVMxBZ2/SiVXOhHFOCsKI5LeKRUIYCOCDtmqIG8cm1HKzrVmd7BXhvyHtzqqKn2a4bAq4kZTk7lJelmN2aQXyIBxC9GlFCwr+5kvUC0/FSQ5oVgoDApzddAVFqv5iM7ZkiJbZWQcHRzkjGiz+UXIzkJN9URBBCKKb7K4tq6CxF+7C3FfVF4tLJYmWvB/BOZm2mGLhfYUuUAicI1Lu0hi8sMEeeFSr3LoCMOhqcshsFNqbJ6RNIX16lwDnnhjFvYxQjsrVlIvXaoaSLlqfZWFG7sTSrYyyVJarj7cckFIlK3snNOYuhWyasmJUEQcQNRX1W4ddi9xldEK+XX0bmriuKR3TDruNmTKh360CpsmRpkTeejlJ2gDKtXSOHNeYkiL0+VFB4lV6cibjx7DUmO2purZBYOBwnkHxSeXCGqB3GdnwMpSru8ud6UdBlApl00Oy8IqhRR2DgVBSVdROVadKV6GG6Wy3zUHqKWsVJGNBvYeqXw/PZHTw2t2ovrrsYt5ZyEbm146rr1qPlc7B2lvW/ZnSK/jVgNe6GpiN/Rzpd9d5YostuV17WZ2vH1RXNZDNJ6zc6vqzqS7Hlp50/FTWU0CqXnDQ3hKC9yzu9tHw2I97VEcruh8ZCxKpEqL4ivadwuvH4bsWpKD61gWTjqTF9lEq3ptysPGXTZ13u6xaX8u7Zkdn5dvwMpxU1SkHCVAxRFc37OydIXRmVxcTTvSqGm2TDc/kfFo5uPS6sLXJordl3gGi0RXeYP2+x1d0YWVzruYTt7P8uGbLqHoluECFS43oGUUi2DrrYUqa0ld8zp2GE/9/w/Jz8n/+HkbxKOrpLY3lVyAAAAAElFTkSuQmCC"],"yx-kaiyue":["https://uri.amap.com/navigation?to=120.713428,31.323669,%E8%A3%95%E5%85%B4%E8%AE%B0%20%E8%8B%8F%E5%B7%9E%E5%87%AF%E6%82%A6%E9%85%92%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADpElEQVR42u1aMY7bQBAbR4VKP2F/Yn9MgAToY/ZP9ASVKgxNSM6eU+SK6wIidiHYd1vsYJYckqvIH32W+Kz7rPs/1+0Rccl1Gx8x53Hfh+2Ia27HPZeWD/xzxLpf8bPPv1rHOubMZ66ZjyseuU/Y/XWJI2IK/CPTpY4pxie6kCd3z37EZY92XPZ5yye+WdUx6zTx8wp9i9t1aaNdHQWSRBf4jU0RPpzqID6AilEg4c8R+CBIXs0KH2oA6/jmYcRX+mjP11eMJ8iXOFeB7c3PHvgANF4BYBPd+isYGI9F/WgmdaAEPADxG/qBwTc1lJUbOgPyZW0+fAWixTxHMVvq8QjwFZsikLicq4GnCRu/kaBSlFv4mClOcnOpY4a0Yj86zqc6ZuOJsni4bPTVJBhQlxDsMaTmICtqkCmzDT5mSV2qqjmzg+RVWoXDMHzOVWpqxJ9iCA0y8NFrMzlXSb2LjQMaxAd4lxIR7oTjxGZ+SK1HiGPxl+F9wpbG2lx0IkdggJs081ISkU6E9NVCJsRFX5GbBnom+FqCRPI3JUnOq4++CqqRmXMwRVCwgqiN/iPkDH1wPqZ04ltQwYlsklsiLR+ca+PiXTp1hiZBqUuRhbFo1I+zZgV+dpBMrcZ7KENx8VHVCuY+b/9BfKhHPvhgktDnh9RIqiJIXYgTqmEff167z4quMAwZlRzKGJ9G82NlCRRZoCoJXOrd7tlzt8E5KVdqBIB444PWHOPkTWke+EAXplBqBbadioZHpdg8Vz4+qvvB0oSrJLuGeipDscEHjxSnuDQIAaEbBHr2kls2dYivdIaAD5TQWwG9G0Z+MKJ2T/FO99QO5XCYH2VHRp8cjrtXusBvslXUJWvRsI1ObEFLG7zCKfq6FNgnKx+1a7vRypWrC4IGsa/D5YMPuY56UOoK5+qHElKfexxsnA1gRfeSKVESMZx8VNL7KWxY2ldOjaZ0p+6TXw01MBQsSGRJsvNOpFW6ZVMH1Qgv0bFxJov5KOUro+iDD9118G62Ut2BUfuiO5HM0yln6MeHUlcvNVSqy1ZQZPn48035rkaHEofg+yVsCnWJDT7qvrbfPZGlUm62X+FY+fMogctwVCZE6JYnMfLnXbLLcBQ0SlWdzIKM/Hl/v6SJpepNE70nAw7TCrP3ZLrovdX8WIlz5Vd2dRwqgU3pGYruPhk7mL0P9+RNCFuhmPRrnvvgnHwl0asokcB+lj/vyYnT/Pi8f/pZ91n397rfJueCZWgBp6YAAAAASUVORK5CYII="],"yx-zhongxiang":["https://uri.amap.com/search?keyword=%E8%A3%95%E5%85%B4%E8%AE%B0%20%E4%B8%AD%E7%BF%94%E6%97%B6%E5%B0%9A%E5%B9%BF%E5%9C%BA%E5%BA%97&city=%E8%8B%8F%E5%B7%9E&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEGElEQVR42u1asa6jQAx0jmJLPmH/BH4MiUj5MfiT/QRKChSfZ7ykupOerjmNFAoEyRZY9o5nxmv+w+u078rvyu/Kv688zOxxLLW8bTHf83WNv8bLyha3uOL1l/30+r8rEdHqvvtVS0TYfLOhnROC2fH6Hq/KJVIRLfj6J14GZObl5xwBMjMWiaqZMrWI4nY+kKj9GFrUXyRqPtbMkWhEQ3y98Qm/jq+W6ZkkI8I+QlietbZUZxFOUX/cYHr76Ma6/c83PazjdVgNUHC3iTmKKMt7fCKiteO8VtWVja3IY/c8MmVDPDn3UdTfLFZ1/qzxzYYOa9VxO3uHfVoA3hKvYjnChb7KphRfHwFOyR4C/xBv0au6+HCid2B2YenNiG0OzsDXoBCuhnUnHwF4UXVrQxFaQvh8BI+Y5dC7nhPweUqmYCQO7FFZf2Z6OWLb8XcHPA9kGJxUPJnRNsqht5HDBWcwNiUwBfSjl4OAg7jKRQSk5hZydCEjevdW9FFSYhHh68FZu4aIiBr/LcQNOawL4N6iwiI9IfEACkaR9CBJRT+S20eLnZ3sgDOMHg0IoGDE8QAK/KbGGUAXKqAAvG4g1rUAbtLVS6/qotYM9I0+A/QRCVDy8eR6asjABuSdYlOQQ0jwDzTcJQFPjHuzzeLJQO6wcdiZQFKT8MnlqNxY59R5RIZCmIMqF9xH3g2S2EcsMyJDRHnrireeKicehJBNLzJY+E3uzg54avsI1GClDGqsNUdswIOWFEKOM3Tfx2kLJ0mgc4dtFU9V0GdAjpZ6QrnCOel+XTqQaRXrdVheE6FgZDBwHCI2EgdTc04AbnPvsLSKQcCDM/QnbDA1rLuMXhAtBtpZNx48jc5JkUNvcoaV7lalSxe8DvooiEPqWj2/rrEV0RGOp5R47UxrCM6x2mwCFyk2JcVOgzg10ytdST1VnjM++ve081uIPRLwiyrQiiALopMFstM4m2BEqZRIgPTQO0E6oSBnzMjMZrQm4dzpdVjKh+4NH3SJybiHJK5y+gh9NQEAMtxhp3K8vOcYZnDFiLoMGrmjBm4cTMS6hpWcH+1pbMFYgEGcrqRxfuQu5zP0MbmBZzf7TI0K5DpHl3rIcNWU4RhL5Ct8x5LjTL8E57CvlubPI6dfloYQDznxhNBpehqW57S4cbKvkorzCABZnxwLojfC6Ws3hLpBTLMBsm9WxTpPsn318wyUtOR1fkieOYEZ/Gpss7c+evZEPfSqjgrItxy8cmDU8Q/0SPE8Qz+ixYiwmZgjTsnSudPz6zArX7MfpfnDP/ZkQcbWq3mqk311z6Y09JO33ZBUjAgzFpDUmU7q2GOjxZ9HAPT2UR7odJ6qg+3AYG7n2CXPQH5ONlgi3MYDhFAYkv3oe87/u/K78t9X/gac/ntIUSCpBQAAAABJRU5ErkJggg=="],"fengmen":["https://uri.amap.com/navigation?to=120.64764,31.298894,%E8%91%91%E9%97%A8%E6%A8%AA%E8%A1%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADNElEQVR42u1aO67iQBBs1oFDH2FuYl8MCSQuBjfxERxOYNFbVW0INtkXrYoVDiz/gqZVU58eIv9+9Ph+9P3ooz/aIuKUtzViumU+Jzy+T7hdtjPexCX7r/jB8Y8/YuGXzEfm2hdcjay5n1D8eI9z01vbws8xPrZhRZ9zzWcMGTNOuDq3ONkXjmaz7ckr4OWG6qf9EwqPhpsBoA9eES9LuhdOjG9DjpnXALz3AEoCPwaFe2OcrLKdG9r+58mbVXRgcZITyS/q+GXtMb040xfjVfNT8Map85Z0yBfGhYv6BrZ4j84VKgEi5NtIPbKFyt56SCpxTb1sfZ6ueAa8jM6LM9ld4EXlos+gcJAg6dAc45T3B2AhqRRU+BMC8onqZ2eo5Ko+s/qAV6H1Qs1UznAvvMsYsu1ASUiAal3mPbwFaKlyz+r4ofYz5dNaOcV/exMsxCojJb/PhPzJXIBgxVdxiRhd1cMi7iQZ58Ib4M3FCbwIJRDNQWkCrOLsVW7kPzDIwjTxJJlT7Qmf8O44ekrbTWQD1JuQDX7Bgm3erIJKJfQLjSFNOYKEuN284wr4xAZQEkpAEv98lFG3pkPRtTReflwZgqY8ZbyMocKUn4DKVVkoyo8rBlljfCj3yuGKEtDBjv4dfwV8Ls7+ftbpWkbzgRAaey3J5whuFUqKJ5fNOixLJZOyU8TI26BX0aTIuXA2tgBCg1s8LnZ0xji4BM2OqLY/jrwfxHgTJzqbLCUguRZE/caUnxo9e6f8a42u0OLhCGx04RrZaipkrJxdfpyT/PdchTwOs2jtVZg0Ce8sLrnUYF/+xZ0OxeNq8UgXHgRNrVXnxfmKPJLPsbYlpuMZh/3WJuvYstol9IWcYIhLa1YRCfLE3SpOmKU9Na21xvhVeAnFND6i56IzJ9Bn64FQq62UA+jx5vEIaz/+2pEo0JxSyplHKrIWIEZLTmt5ldr5mQl55n1rjNeuG4tkbOauW02y1HHvzBmVLzWo4OLULEiD0A/YoJWhYsDPYz6uyWeNy713lpkvK32q5qY5vzcdXmqmP2qk8nzNx6lCn7GzTDvIcm81RZTkd/ud5e8fkr4f/a8f/QYMV48MgJyFPQAAAABJRU5ErkJggg=="],"aozao":["https://uri.amap.com/navigation?to=120.955401,31.385617,%E5%A5%A5%E7%81%B6%E9%A6%86%20%E4%BA%AD%E6%9E%97%E8%B7%AF%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADpUlEQVR42u1aMY6kQAw0R9AhT+An8DEkRuJjzE/6CYQdIHyuMjPBXbLZqXRMgIAmaI/tqrLd5j/6vez57vnu//zuMLPON7fJVi9+rG42eI3Vc/Q9Fkt898t+9vtX38GO1f0ddpS3v0a/rK++D2HgNZwWC+4qdixW3sdawwubtxn+6PCIi78PG6XsWMZyDfDHsNVmwznaFI9Fzg6DCS9rfNkdfbUZYaZkB/Ij/BEOOI15Xna4YrdllMoPOmAZM7j+uAjhFX+IKwBtuQi+AV808IvPGvkB/qitC2MCr+LlxKUMLhooEleEqsiPDUwC1kCSXGFCmwaZ/AhSj7+d0eQ1QwpkCDqpBACXyQ9DNMXu17Dj6D39gYDDYlWxY6shSc7kD6oR6ivGGoJLRl8tzG5Iq8XaZD2UVtgWj1iAj1T80ZgLdAWRyyw1FxjxNJm48pZaCvxBekdqNIBvYPEqwx+9wwHE3XRK60JahWcCyITyA3ue4QpowngTkNs5lFa8C6esVYfPo+yLdAaJRAkF/ohLwV3rdPgjNDo3Hg8opmz9sF9qeR19hUAC+HYgwwCouPPkDwhhGX0V6Qxsyt0DuWDMVj8LvUx+sCA3iiyEVO9Z0lIIA8hcB6+w8TvZwxXcPZiEjy7kj0Bbhx2e9QfonREm5Y/t1rZvZDcVPCF3Bg+CJXXqc9bioPKRDkCrBKQOIXzo8CCrjridAb5ojrIjRxLJckSljqpUI+WbH1kZBgXWLxSI6BLP/u5W2brKkhZAJlV/nLlxCsNsZ9354c42kA7ulltGOZELXmCm9DUVikx+AJty9EHWoFlok8JRp1B/96MJbwXPrhVrkgQAGZ2YGIsUdwxzUOHCKZsTi4X6onNAlSGxMShICmQpiPpcCK8a9RVKc3ohu6HZdsgKV2WOg+0SpRxTj8YJ2wSJeAnlB9q46E5T+SLCiGElKxEhPl8zF7IRynYWxGIjfAnpRIzODaNBAG1c0CVBVuzkxow6EX9QiFAYphCBCWzGlezB6/RLOFIbXtlevO/Yg9fJD7+n5pYAld03pEussv2uU3/wXEaeJWFDF/oqRRY67640r12SP9BPdFazxfXqc0gStq7qfUIDw5x9cLH6PFVV6nYMPApOMSSnCNXnx2f2hH4JLcJJrGp3/0runIzlKR9bv3jFfomNUv5I8X7r9m9Jy9mn1Hm4V96FLmEREpprzozXyXPLMQeLEArczzkycqONSvzxnD99vnu++/u73xDGjHV3APQ4AAAAAElFTkSuQmCC"],"ao-hongqi":["https://uri.amap.com/navigation?to=120.920214,31.385909,%E5%A5%A5%E7%81%B6%E9%A6%86%20%E8%99%B9%E7%A5%BA%E8%B7%AF%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADrklEQVR42u1aMY7jQAyTz8WUeYJ/knzMQAz4Y85P5gkpXRjRkZSzV9wW2x2IS4ogiacYhZJIaibyR68lPus+6/7Pdc+IGHLNuMY9Wz7vGXHJjqfHlBseNqz7FT97/at1jOOe+cCu2yOXKV8x9twuCPB1OaIemMQxR3sQlLisud+IxyCMnveeeDB5xTG112Xh29p35BXSjF8N40AiLbHrx+E59rgxzZziYH1guwDgmFTnbSMUW8yTVX0IgJk59PebUb/SC3jsAxpte6n5MqUY4Fd/9qgP8EeqNwX6FX4Ek3S0LyUXCsclDlbFPKGwVzLJwZQaE8gAo+vFpz7GjpTCdjekFF5rBxnOohNiNLvggY0Hswl7BvEhrHx/YpqlFIpJHMqmXaqKUIgHwYjHpCUu/QrbFR7Iq446H6m01o76mCfKlN5s8NhZC00ZNuhriOPFiEfY5FWiLS2BPWfpdvXi/Yqn+6CvJv0qBQB0CesDAKB9LROQQWwvo/pYSB1iDVoo+A+0XCot1j4Z0YfPVeLFHxtMiDBCmqFSBh/+AA8im1ZCQTUS9zf7lZb30VdIJP7t+6Dmi5QivXfaKgphG32FcmZvqt2rczG5+vvBaFMfMuRVH0yp8bS0EsIRPvqK/YoFUcUOKLR7Mom+2tTHvTbOOLL8B+ldGWaGR5P3oxdXMEIBUhc8qA5soxNlnCCyDs5L5KgWkjo0Vyl4mzg0/KEpJIGnLK1IRHgY+SipEWp0KXgkkvgj+1fqmfgoFQlHiRpdlaXlb1b+Y6kG1aRQNM4664OmMHx0e0Rtd9NpwVMuUJVSAwgbPLJYXIZc7omlkRqTvhW8i4+6PU99RRLpmlrJk6gBONWH+Bz/vYaKGp+Ulr8Z+Q9SxzliIJ8DGaIgK7gPRv1Kx4CgO1rzprHDrY7ZDhneaE54HOIK4iFHBVq8xtm0jOZXg/52OpFb0WLm6UR8+JwVIP7Q+aDyKgqU+T3zdZnDURhyJs3kYhyCZ9OIobLOxUfJa1AYfjE7g+Ehetj0K81LSicuRYvnJ5GIkd5dNKaqBiX2K9ZgCOxXNv5DamSpuyQCIK51/pGczc02eKicRx598AiH/vxxsriVP6/7PkecRzh0s6/QfDet/HndZxhrzzrwaJycSF85+fO6X8K7CxdNTuI8Pz/nV4b3fWKuBvXuV5qXxOSFh2brJUT+WFod31rdh9OUXS4w6/xcJp303tPpvo+mJGsJXE4WeY1pJTf6nH987p9+1n3Wfb/uN9G3jmIyNrVfAAAAAElFTkSuQmCC"],"ao-zhouzhuang":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E5%91%A8%E5%BA%84%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADP0lEQVR42u1aO46kUAw0S0DIEbgJfTEkkLgY3OQdgfAFCG9V+fUEk+xGK8+qO2gxDIExRX3sNv/zp9rnos9FP/qiy8y6q/fhsNWHZ9xx1vpSX9eC/+Bc/WV/8fnHF7Hw1f28+jK472U4eT/HuJkftkz6b9rCF1O51vnuOLPEOZtROB5F8sLxVV8o3B+cqzPwYvN4/4DCfZv41wSgN/jgPrIXToyzcLyNE45uIafUDoXnxrhYZZmIl29fuVlFn2stZkR2x44/cfTmzLwYr6i5uMoNoI9O+NxTnTN3HPWRUKLFD7QHhe883ix1x6U40fue2oNKAXnDA9jQ8dFTv5wv0IiTS3ALPY4AeQAdaD8SF066NtQHxdnIL2sB5L0Ym+1Hbq9CGikmoFMva9SMc0NqHu9pskjclPzzsql2QrsJ6ImhQiYklxDjsIh36FGjm8QddyIbzQZn05TT0eI+aMopSrl53MkgMiw0hsgQOAp4d5l5XNqzCe3lzei04sBQbuXcwSoQelUPi9iTZDYaFmfvs3f8nYCUIV4Sf4ImtXICIOTE6C5zMvUo+CU3j68eh4SKEhAzhCnEWWaoENRf3lY1AyDb1O4otwAh7bB6AT1uAV6FSc4yswrVnkAnVKj77LjJBqDjuZWTAX+ZQmwa2qlHCqOZ6VCcLSeott8WfSajpxYg2EG8gzBURt2HAS86V7uYW2QOy8ycTEAR2G75lzbYOnNPsqyR4E0Kl8u18FzwAtnnKn1RzYK32BsGVxOW1F5FaYeyQ+VcGSnoba/3FDGt5AehMNYrtYVXUSrKPVdBkNCYuWsq1LyKHkVqqMCX6B2UXj4axlmb29bUXsWLxrNB3KRDMTp9Ike2qb2KEDEo6ovHNWbpNHDJHd3Q4o3R7Y6wHGZWNiW5V2kWkXuIGcQ4tE3cWlLPVeBL/HynCaZ8joE0+dQF+TcSVTOKU5ufMOWrp7a1bQdkwrOmiFXhR3uhJ/1m2dRiqv09accslOQOy9pz7hxPIE0cLduHRUw92I/N8hrbcBKjXkn5xJIbKircQiq1T5Yz9zMeQPbN8s1RBIfLbYFSYnaYn1UEi/jNRIyGYkFxZOfxzw+SPhf9rxf9BrQZqm7td3SiAAAAAElFTkSuQmCC"],"ao-huiju":["https://uri.amap.com/navigation?to=121.027869,31.396149,%E5%A5%A5%E7%81%B6%E9%A6%86%20%E6%85%A7%E8%81%9A%E5%B9%BF%E5%9C%BA%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADrElEQVR42u1aMa7bUAyT6+GNOcK7SXwxAw7giyU38RE8egiikpTTFr/L3wqi8WC8JB78IlGkqBf5resWn+c+z/2fz+0RMWAV10smbrceccnt4Crv+LHhuR/xvetfPcd9LJmPfHI1Jt4Zq/sFG3zsM27YrMs+5miPPfoxZW6KxzEgRgeDkvzBah9j1ovz0iqmvPVmuA8l16Evh31EZCK6VTyID9ywmbnrY7sL4pdnt8KHAjB37ePrzahe6dqXjdVWq2QZRjZVSlV99sAHXvyJAAAfMe0KwMpt3RSPnjbxaK+Yu1ijERXY1rrhO9RicmNzisdaeaVQJMkQH1fyx2wTDxDflatXjBtQMW7HhJsww3hsLvtAKIZSZKsyTAWqt5eUlpG+milJgAoSOEMBsRjLJswgUIsLPgiIB+OBABRSgHjgvLhRAtIEH7wxHqVQlqITwAVicdgXo3oFYchqywy7XiCyyINMs2DxDSv+AJ9PUutcRaHiWVo+nXRiVdtEPNYUUsCIaypGPvxB9uM7Q1AxMmI/KXjsyElfSaNLraMfRDYNyCaiO7Q3G3yw9wMMXoA4U6qr7pJToojeBR/gCuwDiQQ1csdNVgnxQcSPaaNLCOyVFoPYj5065e+LTXoQ9ja65P23r+rKS+pKpnDtgg+1fZVca5YaUcklPtrpaZnoK749VRVAQsIQlYeKln6w8RmaxAlrLEh9YSgyRSKKh1Hd/YWPYyq7V06vfvCpu9HrnZVIbNIP4ryaKQHHpl5V//FQN/ubymXB+eQVVe4VhHFqdL44yBCKkYzo1H+gsvLFo5pbugsnPp6chDyN9BXVOgVVpkiE+iqrZw95KDZ19/62fIRuqly0giJDn/4DCJBNFQREDO+mkFaJ8LH5zA1qAFVuaKVUFlxqzGbTD4YMxHsow9gKSv7K8z1tOZN9DDR0awhy+rslSWqDNnVXhm7IKkFyVf8hkGge5bMPptQ5K2fdPRgerG692N6HzydpW82dYyF/JGOEvdE+seHzreYfAychNLFotctDiXTyE5k+DMVQDtD6p797Daf+g3PnTX2U3r6xM2y04PBhNvJ3y6yeSrxrkk5UVKM4Ws3PNYqSS7JLwVMDX8z6c/nUcxnTLFA1j5K+suqjzulNKyuRX0rBs8OVf2V1Tkb/vbjiPO9zTjx3ozlnxaOOXl1JHS8peHnXPjqxzsPp9Bgbcpo/wofGhRqHOJ334YGrIozzdIxs6zqEZcQfn/Onn+c+z/393E/fOYs4R//DPgAAAABJRU5ErkJggg=="],"ao-bacheng":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E5%B7%B4%E5%9F%8E%E9%B3%97%E9%B2%A4%E8%8D%9F%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADuElEQVR42u1aMY6kQAz0HEGHPIGfwMeQBomP7fyEJxASIHxVZWaTu2CzU+mGgNsbOmjL7apyuSN/9CzxWfdZ93+u2yPisXd5PPbnlq/365jyHPILHxvW/YqfPf9qHeN4Jjee7YVg4oHYjoh5iJFfXwjWJY452iuXIaZ9Ho6xzw0RBX9LZiYGpziYlK9+zbz6ZTgCwQTPVXOLA6epXfHc6scxeMKQHqt8sD5Y01fEgN2jUr76k98Yh1F9CK9mnqE/X0Z4pYdAO/YrXvEkaK1by0pF4bNHfaCw10Kpb8IAckUHvKqITOoDnLdmIB+qbgbTaffBHLnUB0ocBynzJr6928DsqPixP4nAkgYW+cDxufoqkhT7tSTaXjhryMzTBq/AFQHq4O5xkIC2R6UHjCgAsDlXQeogGa7Mx0lG7Egia8VmhLsUuCyIIGGQNWZK3bfc8sFdUgfj2YreWRWi98bq8cFd4RUpkHteiVcdaRG4O/HU+ZyrCxjbKHXx10o6WQbJRmhgGz5HdR/Eq2A+SOAS76gUlIYY0SYf5A9xBZ5JeKU4KN5Jhi5xLG8+L7xS2S9idhALf3PR7UOR+hfqo0lakTqOSUAWNnhFec6WVt2sGBGpmJWoELP76HbtuXpx4dXIzlAaeBKnuNQ5/pXIogZheyifgVReza0L7m5F27eJhReoo7C4lK+NbmcvTlg6y4IjqWcpLYKWjy5plOcocYYgmcIO9/5vl171scXEDpdNIXU7RBZqXx98+tpSVbfxNisVRR3EYp98pLwqkPpZZV9q5CUBGT7nalE3S2F40mVnCyWX5DYabfrBW+8ijkUue5nVBWRV7DZ1TmF4m6Mpt2dNCa/bgHDhQcoogFYvF1G7J+7WGMFHX8VQBE4tVX77RUnyYEeVPr4odq/RoEBLVSHrKqq5NfIT2X+k/JIlCmjJgzX7nIx0u7pywmvxYJdFHYQv+gxGfC5bXdO0VibWPXIepEvSZx4V8hn6s9QhnfdBlo/sXh/dfowaCOogxT3HUWY0TveZG7zbPjWyazknEicc8Gw+vo/oDuJEpwnlotG5nJNXZcbFh6NrJSuxBrQcpx/TXisGq3ntXNP/pgHU93xQ/aDV/LzbjvJ47tG56CRujje679OVaZJ3PqJosVX3bnS/hNqW3exUV31OOtZL1Uc63ffhuSqvivSOruOg3i3bwSkO9bVLXfBReyjwtfJ31YavtXFdLZEDFDxhyNHTSV/xAgNnT3lPBfcaolMIG/nUn/unn3WfdX9d9xs4BJUT2LsNYQAAAABJRU5ErkJggg=="],"ao-ligongdi":["https://uri.amap.com/navigation?to=120.683443,31.302148,%E5%A5%A5%E7%81%B6%E9%A6%86%20%E6%9D%8E%E5%85%AC%E5%A0%A4%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADsUlEQVR42u1aMY7jQAxTzoVLP2F+En/MgAP4Y8lP5gkpXQTWkVScZpvtDsQlxW5iT2FZokhqJvJXn1t8133X/Z/rnhFxyS3jii/4uWbElB13Xy3vuDZi3Z/43edfrasHzweeeXzkreURQ8/7hACP6RW4kekSxxLjg0mJCUmZmY+LcvRce+JGs4pj0Gtv4zFtfVdE1wk/DeMgUtqui5fn0GNmmTnFQXzgD/Dxqp/jnam4x9Ks8KEELKyhn3+M+pU+rCs2qPGItZCiAD/92QMf4I9b8N23fWZ6rrF2tC8VV7S0yQeyEA0NautvJiFIeG2/Tj74IGGAz/cLcI5nRjAkQ9IJ+WNpPnWFaloaiQ/vHi2X7avXjUtKoVjEgXfPfCALS6kR6qskI5bmsum77E0sH0SEzAxkkq0DHwthv3YbfHQQ30Zgq3NRl4Q4XoxIbjSpq0RbugEL0iCkd0GDJbWzwnz6Lv4vlIhvtQ5031pxCsnQRidSCb5ZA1fUcl91bScj+vRd2D5igdxNpCTFuzCDWhvSp+9WqwqpkVhP9qO+OnzwUVYQNUTXgXzwG9hPcIE99NFXm/pVPT1dYLC4hAo2rcEHH435oN4Fk9AZlqWVEGYj88lHeViCXamoNvwhyPTRu3F62PIflLriRq989LGa7wR0Vwdmy52LBwcb/zF0eXFg+g0IlhlJfeMNGx4klWv4I8kOAtdcNN9Eb8SD7Feg8pH4IGGUKURY2c9QTeLIQ+MEVhhHV2VpOTRx8h/AAge6TdNpCdwTHxox+Oj2G6Eh8b6qczXZdVH5Xtdc/CC7lIxTk3uqsK5QWqeCN/GDWTMF7t4A7F1TK/AH40BSfOa7FOpvD8vNHE2sa14y+8yv8Mz7tYTIxsl7FAXKCu4Xo36lbcBSuaKOrGkoJ6ToXK8wqismRfPE5K6H8gFmX6SBbfKxcZ5Y4oQJIAVqW0dOxGjOsPba9Tiqx6KuQkmhBn5onOWSD1E5Gi1a7vyZvN9Psejjo8prHBr5lCnM1DCOieqj07z9pXliCfWaLKqRHT56V6cY6GHpo5SUYg2GQJHlM9+t3TSCpBJw7n/U4DfSar+2y9dS4Kbc7Jhu/jxqvzZ1OEO75geqadTYwcif13kGDhs4T7zUyYZU5+pe/px7T/If58kfsjgdbpRxtzq3JAJvwQalibX2B8f0mVN/4pjPgVUhXlvO3DO0Og8HSSLXMRMOCmYuxPvgPN5n3z4b5jtduY5p8Gdz4o/v+dPvuu+6n+v+AusRg7z9UT2cAAAAAElFTkSuQmCC"],"ao-guanqian":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E8%A7%82%E5%89%8D%E8%A1%97%E5%BA%97&city=%E8%8B%8F%E5%B7%9E&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADrklEQVR42u1aMY6kQBCrPQLCeQI/GT42Ekh8DH7ST5iQAFFnu+CS00mbrawbAjTLdtBFlcsuN5Hfuub4rPus+z/XvSPiK48htzwino956Lf31PZnvIZc8c8e637F966fWsc4pkQIM0KIV/QbIzofCJBh4ZbpEgd3/44B2z2iXxECrikjHtny+odPHC9W4tL685G5M4R9TFWYXRxIAPNBQKwMhnFY5YP4wE3vfv/iL2Ymt8K+Dz7Yr94v1tDfN6N+pYupGJEFdFtA/Im6SiK+v/uzBz7AHwghQBgxFp1UNYk/Bpc4aqd49/hFsPOGzsVn+/OxuOCDFPjFYMjiSIW0wKEcsQF0LnWFtoRqEpXj3Z/RpUCyj0wPMZM2fVfvvlBxoq648YFKKxDW1Gz67sAsAOfcOJkESku7P9TDjPCxKx/ANPouSB0tF7XG9KBf2eADjXZXAs4Q+03X7lFSKbnlw4PVr9YChNowdr/dvdhHl/C1N7K4yJCKcUk1MiSqc8F5jUuLCqmx0eIXw9L8gQprPrpEMyzB3oSKoEIRf0D++vBgZo3mwebL+ZytiplhrcVkhHPOTOy25MFgv3qIxVFwpw8+oKouGKDlosLQhjkKckhnPpzwUVJXgoqAqKGQqcCzzqauliaDpLTtqaeoMA1TQryNTgQCSlWhpJgK8UeMxYM+/JGtfJ81VGGcyi991eQspo1OZD6IaWoQ5kPWleRWWvFHEZ9M3sKHWlXhw0ZfkTpOEgY9nhskHZ3Fmb6PDz5I4JrPs4yeUvC04JrGXJv5nLZIjYIX8a0xVXp2NWQX/siycU/6u0Q8J9xBdRWcdW3ioCQBi4dSIaRAsl92lnqxjW7na5cGEcRD+djKELKpq3dNTw3styQNRFntsf+hdx8eVPmIOkR89xAyizps/PYqH+SjyHBmmYkRLz730VconzqFahdr0J3elBmf+YOVQz6XEbpTHZZVQklSZpzPeRQHjv0i9STiMa6PbvigvqIwjDKxjkGTekpfScab5KPjqcdRGuR2eo+Q/N3HOpA20YkpSbIVs+NZnTaTIHWYY9Ov5CfqI5NeJCJ3uvRV+OSjzmt5uNa1Ov+Ia+oIJ/64D2hVTTxho7SSvlqs5vP3bfmsxeJTihH3Z4leKx9OI1Tcc62QIt9H87lVHLTg6tSDhyBF70ed13p9fyWfuumjn7LgyI3lODh9DyfjbaHzzk+vLrs39Gc6fe/DcYm9SWr9OmabeY5j4+9+vj/9rPus+8e639vTeTAMj3RVAAAAAElFTkSuQmCC"],"ao-xinanli":["https://uri.amap.com/navigation?to=118.781239,32.024588,%E5%A5%A5%E7%81%B6%E9%A6%86%20%E7%86%99%E5%8D%97%E9%87%8C%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADsUlEQVR42u1aMY7jQAxTLoXLPME/ST5mwAv4Y8lP5gkppzCsI6nxNnfFdgfiksKIHRdWJIoU5cgffb7ic9/nvv/zvndEXHLLuEfMU77XjLhlw6/7nE/8OOG+X/Gzz7+6j3GsmS888/RiWEdcWz5v/HbbAz9kusSxxPR6rw1Z2Fo8mI+LcoRr+XozR0ZxXHM6bl8zDlvriAhlxlO7OFBcQMpcFy/vKzKTX7NVPogPPS4i0un0ZCqescxW+FACFtbQnwejfqUP8qEKQ79alYBZAX73Zw98gD+qfGb0K1y8o/kW7JGP2SUOQAOskQgB1AEmAWuofSGEfr/Z4APsV/h41jNvieJCjkgniihd4mCruuaIQ0khBaJztY6Cay5xJKspWyc0pEaor4oWqbls9FUI3YPKAfGE0tqAc/AHYlubCz42SavsxDmVL3RJDI5Hre1hU1dnDSEY6Xb14s6S6hedmuQjlQBAY6h1oBth4RBsvjZ8zn4F1qC+ok68ssx2XSM+FiO9i7GPWCB3s/km2zC+bYSLTd8lYfCAk7UOSYmoRiY+94lDfN45BSILqCZmgdgPzVE+fM7eNBe67wQ7S0qChXRiU1dr0yw+ESQSVDXSSggHhykfnagZtsBOdPPpySSNpzb4oGE1WlWJLEndzgqzyodYnM2X7tuZFMgU8qCEsEkctOAoP54xAMEyI6lDLJaCd6krYQEafeFIW76oRFYNJj7zR7GfvhEfLKTgWNW+W4FH3y2RxSFd1lWNtCKWB106F32lB6dZfdrvAx8S9E66ZBoDx1Wdq1SuqLyz4HzmQXbbJqtErKEsgNT3+VTwHvngSHtubxgRVS4n9TGO+PhXE903+nACyaxT2g705mz4nB1JVslFcQDnnVlAPuhfGfklGDgipHI1dUiSJM2fncy++8znCoaubomTuWvDRnxoXejTr/Tfl8/wYPuSZK9JxIrPJ2498jh9atpAHHOXkSMj/wqs0YkFHHB6ISrknNDOmoz0rjw3eqDKDEPguD6yZeSXcJg6bucGQc6i3mc4fPDB0fygRmeDqr57KcxEaS6j/QfVut4lUQLO/UdycF+M/HYVl2YNTlSpabYwYzSfj/d9uJTayhI9J6p0m8+lqjTc0pGjJEG/ukvL+8zn4z2ZVqzxqv35Wv6ujC2r92RiLhanX0LlW/vBKX186hEHCbwMdnbbJWrlzE261ftw2nNKJ2Zqf16rqCN8cB56n6FWHxK4PfStxLvP/uPz/unnvs99f7/vNx0mgG6Jka+JAAAAAElFTkSuQmCC"],"ao-meicun":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E6%A2%85%E6%9D%91%E6%9C%8D%E5%8A%A1%E5%8C%BA%E5%BA%97&city=%E6%97%A0%E9%94%A1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADp0lEQVR42u1aMa6rQAx0PgUlR+AmcDEkInGx5CZ7BEqKCP+ZMUnzmtd9jX5SrIBssZY9tme8kb/63eO777vv/9y3R8RtXzPPWBNPMeZj2BqWF57wZ499f+J3v3+1j3bAhGdmO277wi8Lv2E5+YQ/0sWOJXra0Z96zS3xtIwRdMoT7nGyY19bz0DqdfATT8fMJzs7Yjym4T4iuIKvXbnCyh/Ex45AuiGkYsYr4mptMAs4d8KH8tXCGPq5GOUr/WBMngB2+UOx9kAa/uRnj7jCmTuGVEcT8JFPyFd3buhs4qprh0yAMQ0ZeKtyQjuUuXziCiWQB58GmoAEBcRnFmYQa0b+6AUCYpotScaEUh4zPiEN61+TfIVAuocaKqRchJlQwW8x+9QPHPdglsKiLKU0TGNklhE+tqZ8lWf1JQvtiFBlr3bLpi8BxOEULTFk4QOuQCl/DNlc6keXOj1QwQSFlgQtO/ChZnHiq0lcCd0rvRBqREbiIwn7UAdvk3dZAq/gkitIPa40LPT4+AML0xKJEysJg4uvqXKSNvWDlHY8+Ep0N3ZV8gLxARLiwz+woMlSVxVq2YHuR8HeBh84PcLnPqoYxlXKqZcU9bCpg4yrKWTCEnJKcV1GGPtEm7y7MZqqjRrZUFVfQg2l3JM+OkNSZ7ih0xILvOQT2bYvRn2iuLh62yxWzqR1+whCPnawGFIvaeUP1caiULsNr0Ud/CB+ZHNScu8bHz7+UGe+NfWE6hMliZbOMBn1V4Q466AEXYoN6uCF83wa8Y8IRVOScMAOpaqFdARxNRvpV+WPpBCqNDzKKTBBnN3HDhw83yriQZFXYVb/Pox0OBGnKBMkxpEeNoruZCLZjOYGTFpS3/orpLai5gKJjz/6RxFAmsDgmquo3wvsPvg4KIkS2KNOfYifUwGy4lHk50NxvzhYwFVJAJfXqMUGH+Nbv3pRL0GqomxNfNBHPjpDZo3UKIQyhjTdDPUlB2PNRxfNGghyYH7WtPnCB5+az9zgEkhKNFlTVZzNCfHhE1fIUifSEmMomIGb9MSrB/aZ40gvuQSr0KUGzc9Fq5z4+Xteq0ZEcaV8VfPBq9r7zM87DQlrKljZVjq1ET+v+z68HTOolK+cQMuYIu7N6n7JUhpPuUes/Ek5K3zmH3Vv6XX1hKfYrO4GIK6Qw3x0UdlR3K9JHK06eA76ZqOLvvFRI5yp7BA+rgsCZvlKmrSGzzUyID5UWJzqx/f+6Xffd9/PfX8Byh5mcTxovGQAAAAASUVORK5CYII="],"ao-daxiyuan":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E5%A4%A7%E6%88%8F%E9%99%A2%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADpElEQVR42u1aQY7bQAxT6oOPecL8ZPMxA17AH0t+Mk/wcQ6BVZJyuiiKAnsriMYHY7zrwygaSiTlyG9dn/F+7/3e//neHhGXfLZ8ZPbxcf1s82NfsYql5R3/nPHej/je9a/eYxxrIoSthzb+YETHFQFixVumSxxLMAHc7jPmO0LAtWbENXs+9mhecXRkYUvcMgdDGLfUCTOLY+EDVgLEncEwDqt8EB+4hSCedcK2Xkhxwgfr1b7wDP15M6pXupCFcdmnPh+hzOBPRPz8qs8e+ED/yE58tHGrdlKnSXBpaYMPYPrZ0D+iodo+m0ou42hoi5sNPnCaHrix5HakQlxgS6w2FoDJ5lxxp8B03FiBj5gSlIQ5QsmNGyuXCc43QBy36nkHzhU33liGGdbaXeqVoLF2QqMYih5JUwD73Kz4FXkizxWADXZ4R1IGixb4rg0+AOyhfLBoKR+1e3aS+XCqV6hN7BpRgFDDQP8gb3/RFA988DSpgWNFsoiIthRwkKjJB+eFD6YiWGizOon0B05Y9+El0rDVAsWvXgylkXPZ4PxZGlb6Q/q86NYNN9FGH75LzcRqu9XGtTqB44OPnbYIsSDGCLIYkoIU6X32wofKa4hQERBABVsHQsDfbOKo335S9zuLFkpViSkh3iYf7bd8yPIBbydmZrF6o/6Bfk5qxYioyimmWLTKEHLRg/3Xz/5CClXHEUqUj45aCh8yeU98vMwGLpuP7yNxK4Ok6q66OBmj6q5PH6R/RW9k0SOLFv2rWvmcK3Y/nCFpDTVwVOC1a2QweMJ89Dn1R1PPI877iGvp8yZN4lOvsOeNISxFskRT8BgnOTHiu/vJqmSOMgs10WGOfPDRy8Qq6+paVjuViCrXauQzqFTRFxURyRIhmuNUbzTpHzw+IrgUgLRPaPJ+9XOb/qExYKgPZnWNq+zF6SzDNueK9UrzqKD71ssqISXRBCF9zhUFx6CJVV2cDpAdPlJdXP4uV4QG55wcorcauNnMP0h1i4PIeQ+avONSPvUzfHQtR+edZlwW/a1pM42tMPKpWa+KZC1N3W8+ijZKuC82+dC8lsPOmrDJT/ySh5PV/DzPesUhCKUHP8mg52ulz2ucWaVKRui92kmWcE+n70umgrh0rRxr+T7S51ZxiFpp6pHUUfwcq8yfrZt9tyQ9SIpYqdCodtx8fLj6Hq5GUU3TAn2cUbcPGdhO3/tw40sUWz/K3/1sw8jffX9/+n7v/d5f3vsJ7Id4SRQ72+oAAAAASUVORK5CYII="],"ao-qiandaohu":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E5%8D%83%E5%B2%9B%E6%B9%96%E8%B7%AF%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADr0lEQVR42u1aMY7jQAyTz4VLP8E/iT8WwAbyseQn84SULozoSGq81RXXHYhLioWdTDFaiSLFmci/+uzxXfdd93+ue0fEkOcSK76Y8r3l9Hpv7bjFfcknfpyw7lf83edfrWMcW+Yrsx0x78v0jDHzMyPAV+oPY/OI4x5IAB7X91ipmD6x5THgKfHDYhbHsb7vy/SZH5nPOVvcmB67OIQFQQOAQBx5rLkvVvkgPhTMD84zHygpYN8KH+xXLKnXH/4Y9St9sOdjYCER4hMrDCDZWVLVnz3wAf5A+TwB8bhF9FeyC/OxpA0+0GjHxO73OCLukYyIu1+OG55c6upUv+ILCAMUiOKaTyaFYAen+NSVNAgIAxtPbByv4MEVLbd/55GPRwtWE3kwghEdxAd5MMjszaXvjhQi+N8PFVHXidj9CXwAOJNNPi5VFYT4iczkI4+fHuZSVzuZLpu4QnyeEr1P6vb+g0ldsaQE7FCFifo4jrTr1SQfgoGqSc03YlYowMfKqnPpuyVJROUQi48s/kAwjRXm1Heh0blxDLdBZg9C46McES4uehf5IHWsElQoKeorFlfpq7DRV1QjwHmQRG4sJHTbBmickUY8SDmoRxJ4cLhlZjh6EPFG+SBjy2JggwqkAmMVUAF8NHoPzUe3lxopzuN4GOUzSKb4zB9jsTigsZW+Qhx9opqkvnx04kteFagDBM6pnCJruISXDZ9jDK++qziQjwHFlYooreaoPn+UUC98cP7IwoePbqe+at3oIakPxIwkInWJTRypMVz56C4JgpE5KgPCCR+EBj1Q2Q5lv1eFGfH5yQTULJ4lt4gPfsenPYx8UakRiXdOT92/ol/CBuDjUysBR1kMZA3io2TK6sMfNWGkZo12We0aoeihGMURBHY3FSVT4nJDeayzG80fdZDGfGjCVZldfH4PHz4Hf0iob5dLUkdqdEh9/KtyQ+VaCR/ZZJXk58KHD3+o5WY1KOaDereGwn4Ub4IPacIS6p8uSWi6UyIa9Sv6iW+d/std4AiFfMgXBT5OHz9xKbNa584d9lRaPFMPIx8uSXzCByiQpjuKqzctJ11S57VFhksl5dlPPaKMFKPz85rFdb+k/KsS707zed1n6IdSvB2j83PMH7NsIB//SvdLxhrI636JoFHetZF/pTgorXiCQBNL/m5wzK2C88rHMehijBygOpnaWjr5cP0+nFxEKXjJRgbDGwFpNH/wvg+PogSIseao6x7Z3YbPv/dPv+u+6/687jeJ3Y0p0xHO0gAAAABJRU5ErkJggg=="],"ao-lujia":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E9%99%86%E5%AE%B6%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADM0lEQVR42u1aMZLiQBATR+CQJ8xPzMemCqr4mPcn8wSHDij6JLW9yQW30VVzBQG1GAdyr0YtdYP4+2vD56bPTW990wrgFI+YFtxiel0evIrz2K5r5ze8tv3CD17/+CYBv0V86SHmSwxi7thm9Mbn6M3flgXeMX2taJs+suJ3YT6PeBE4TuWBd7jshAtWnHzBfHm+A/CbSH0TvVl7Un7gGtWBi+PrWRx/gpifLcgXPoz+Ks1xqcrK0/j1x1ttVfGLSLcrNTFUZ8EdEpldM+tynDpOfNcgQZZ8mLvQH19UrfizJWaz/UUlnBaqitCjdMWJbwPPJeFaRnpWfJI6TrUbUGOrBDGr9mL2ZDGXOmKu3PJhuZaOW1/4F9j84cO5VFaVO1TYsUkTJdwj1PInkh/+B9SVw0HNPg8WWwQhXMy2KWHPVZgqru5jyNZmnZG1t9zU7pz2KoZLvrD5m+OifPrdsl5FXZKuSvHBpxG4RFqX0l5FfSZtbZb4nhKpVMQnqi2HrK67UAwbQ3X75kegotduQGDucdL0CfVHcbyV1vHVwRjNxtDoxXHpy+5fCut42u45Az6a6aMcWpsq6aWc387h3GMza5tSG/hjuLrx7Q4PHae0zKUrTj6bFgSemXMRx185H4rSmZNHUk6QYr7A6uh+hOKHU3JNpNYXmXLADuWaRr3yeELqDYflkWnilBYRrfbskO9zNqB9IKTMOfYYFLU5nqlN8045FM/h1PJbbTl8ZmEVH0Cv8lTboU+UTpb345nV2ICg9rmjVyM9laZKc4l3HV93r2KRqT3JOuzgnEHiHPkwi2agpamipKkZipODpMWuxUoYxU2WElCLo+8fgy3YIpZWFeceoz+m+3K52ZQKz1UO8fBHR55reBHU64dloacVd+/p+9w21yu15ZBd8pET5rzmQa3a57SU30g4sPX0V+lVVPap/A5IdlBjoOOEesXZa3uV5LMWVRqunHJ2aD9ePHN+L2i1VNYlj1ng2WHtwX4uaMN8Sczauiks4x0qrrWstcSDfRkv/SahtDv0rycUedQ+X2lwvQPq77BZvimrdS8jxBfNWqTt5XX884Okz03/602/AWGncgXhEe5JAAAAAElFTkSuQmCC"],"ao-dongbu":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E4%B8%9C%E9%83%A8%E5%8C%BB%E7%96%97%E4%B8%AD%E5%BF%83%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEDklEQVR42u1aMQ6jQAx0joIyT+An8DGkIPGx5Cc8gZIC4fPMbHLNnXTSFaeRkgIFQhHL9nhmvJF/+Tni++b3ze+bf35zj4hbLkNdzrrsj3p6X7PPPKO+nfVz1LMf8bef//smInpkviqYfN4z68kcMSHKEbfjvX7AK1YRzdG/9hl/PIZj2jukJ7dKT+WtctTyZhhR5WOJvO5rBRMxxJS8tY0o4kCtHbe6RQgb+8g0IvSR4CG3fFZ66oIoc92IFn59hGCq6lh6v7n4YR0/77B4qZR1eYwVR3/d3zjv1UdVXGsWFKxbS8o9t/55Vx+xHM36aOPYKVDoNmRm44QlKPSJZ24RgSlEdFsQs0chQxUckIFAUQH6Vd2Up6hQXsGkoAirt3rc9k+ziOrf10hFrQHSkKMe3XPUwB0Y7zG65Yjdg8wUC+rRVgUPiI3IEF36TVgwBfLwYkHoKPC6JVR/YxjmKBuuHbd3egKjqCKqCXsJI9IwRycv4KfVVkCGigN9pGyZcYZl4Dz6QDgmbM1aiIsCvApmMusjjJ0XM4NsteEKSVuQoXlkiHU9VBHpG5JSA6jKLAAU4Az45jePgM81SFfoihmJSmAE6cIy+FXdyUQlca3KrENsqY4izbNDBigH1BVhrkdbNS9I2ap4DdFb+mhEM3EehVwhVeLm10cnfQaJPQEeTBMiAybTZojemjiVj2VgHxEZyMfJ6+yqDgZJBLU4aQ8l7SJdy5Q5ojcYN0bRPPzygmh2RUuem+KT5UNpRHIHSkeXGJqJ1qSdhqUqSsrwVKLwTH308NNH6iPwA+TjzVSTDlDcmjXpht7wuAkKQ1G6WRpClG7K9PMZyEWDo4gLClolq8BcbXW5YV2KexMAuEQ6RuqjCuaYmq/i5kASClBhyR0L7NQhJGTh87s5+VJFHcjORyntZNwz/LpwdInhKZxy6bJ1D7N1gkc8NjsnHzBHAn4RD6IZ3c18FKz79RE3YtxNXNG2LcTsuEkuuWFdkp+ywoDUkg8owoHN5MdUS0PAC9JmmaSIqvxz64d1YKURjZrSFoZzJzsffPywPKGxtxBYZlqYU6TD5/JTfGgcLiwTtQasm2gQ71yQzX4bMXmqp0SrBu4oB5KuJBssDf2695ZCI5WSVlO3+ZNmGpa9zxUs7Swt+l4UElj+3fz8up6GEOMQesMBunTSidhuN2HzyY2Y+AGtOvjeubzj3R3PnHRJktp8Bumj4qzCiDA8F5TsnveunJxBez+erPFTE2SqvTz9jxcpQ8jTr/ucGFyl85geIoM81Sl9I4Kd1db94kP0gl6WEcWApATXYgdp90tHi2fYJ4Z9lG0jBrcbA7dLMjyeCwrDCQvrVJgtd4v7I2QmIQAN/brvOf/vm983/+nNnwxQdl9zeh43AAAAAElFTkSuQmCC"],"ao-xibu":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E8%A5%BF%E9%83%A8%E5%8C%BB%E7%96%97%E4%B8%AD%E5%BF%83%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEFUlEQVR42u2aMc6cUAyEvdmCkiNwE7gY0iJxMf6bcARKCrSOv/EjaRLpl1JElpYCAfuKtfxmPB4/829ep31WflZ+Vv595WFmD1+GuF1xO17xtV+9c78snq742eLbD/vu9X9XEtHL/Ssi8q13jy+z2USUI69jfw1aUiqi2bqvY+aP23BOx9O7L/c90hN5ixy1vJWL6Bn54PXdr7u/zQabfOG1bESznYRwPuKJEHbhqGhE4OjQy3P3LdITN6L0dRdb1MMRXBc4Epj+cKvHdbqUo9xhwRHA6hwjju7d3zxfC0exuVYPKvC9JaWPp61PHPFrsYheu8pOkMJzJzO7KqxIoXO+VYsIpQAp8DZA4TDDy8UMIooIsFpEIRL8SikUpUhJYRMGtjpeu61YRLCAaa9FZpSjDvScY2gGoewcq+XIQQ+ZORqsgh6Crkcxg4WYeNSrR4n9SIrKLLJ7sdx/o1XMEbxmqkItPUi6Qd8CR+IIL5ijC9lzoU/X1h+pw2jZKqYZFjibzdUonAq7hlI9EOBAaCqGI8qOZA/McBdXWtqjCddyOIo/HpqBpMTVCUxU2EjUYmgGnsoxg/ggCunqWYCk674OyYVlqLfrrkyFeE0FCJGQiJLMK8cM974SzXXAqnlBma0oswXZ+zeYXPXI0hXKnbjXw5H4QGJnHpLwcBzEDGjWvR6OluZpbUjTzRCu4GjypuvK7To6B0MFEUzQg1raJftapazerltoVVFzh8JqXtApY3VKWq/mM6TlgwpyFN6ApJNLTM80D1ZOM8zUoyg7asM9E8W3xNGrXn+E0WiyE8jHrVRdDpA9cnJRDUemhqhTQ7TBEXxLSSfHa+trcp0s76y10gyQecLqXc9n6JhIiAqUDw0owFEUKjWA5SZi+23dB7khF7BTB9UjifJyTj4EMMk6lQDvRXhS3DN+nVV0iT0tBtlZDT2S4le6KeWc/NQMRjDwAZ6WaSKRVVe0Xg9H6leDBXZReIuNluKR7VK9bgLMaIel9pGaYzYhMFVUqkqK4ak6Ci+7cr161qhXRc3QpKmcO4Yvaeejx8+SJzQ0WUnrfm4DczXp+Fz1Oj4yIzvL2WtwnXxveaoj8qggjs5HGgtrTpFtTAeSWusCWL2p5ZSFdPVWUnNAIZGq1rzamZPEfoaAnaW6qk2IX1xvsgwpkJ5TEamlxUNJOx+XuCAzuG+a/ueBOiFKRLHc8R4Vz5w83W8nXwWX/igoIznCCp4LcqGHeTIQkmZQyvBZK3YTWWHbOQBNZNNxyA1X0K/LM5CIhF+eqo4ELWmDY5/UjQg7P8f9qYfy9FPJiPCG+yXH/WeqcG+H086pIo6yDddkRU2rjq0iwJmfF6ywWKcIUsQ2LMBeE3oCTPK+6lXYzzn/z8rPyn9Y+RPUynH1GyipfwAAAABJRU5ErkJggg=="],"ao-huaqiao":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E8%8A%B1%E6%A1%A5%E5%BA%97&city=%E6%98%86%E5%B1%B1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADOUlEQVR42u1aO46kUBArloCQI3ATuBgSSH2x5iYcgfAFLd7YrtcaTbQbrbyrJkDDJyhqXLarqqP+/ijxeenz0j/90hURHU/z+DjrUV/TcNR9woMVN2Or5Vf8wfGXX2LgW63H1eOELxme0deyIHA8Wyc9tQ18jeG41qnMI5L9xAnfEVFmBI5/hXng9XEWwgJ3+hqKmd/hHzjj65B23pqEnFiqe+Cb4H0i8E3FyTIF2lmm3hgXq6yTgP7z5M0qeSC791jP6JjxrooY35xpC5VTyC7kP9BhxHCPDxCjTtYZP2O5eiZ7b8X5JIXzE3DPN+OEBSKNAWhn2rezLMD9gAe13mFdnAPz3piQ/DIz3JlQOYxZhYk9vuWTGBerQPzPwZoOJZUI8h5BKEBJpj2CDgBMY45xhbtPBRUawPgmlDTQ2Er+NEj3b9alaKQjfEgt1hi/xH/wV0TJmw5x2fFjnsZQYbgL/VXXCAXIGYUXeNswF6COFL6wkZDuw2Qlobi7QwZ5qjhlDKWh4HGewpoOk1ACkaJCJf7Qngp+cVfOdIEsSQQu3YcK0asUZ6ik2vdo3aDxRT4RzbKsS1grJwz4kPI5UvxxSeRQQ82Lk4EfyYnCRnMtOnkHvr+Vc3xkB8Rm+VTMIhnfwPOvQlcljIcwrkZiMe/ybzQS0MvWaWqSpe/wbt2YcWg8sUFqqbLnOYIr5hhXg184xBKtZ7JZtdXaZNFVyVoR3rO6CSgnTNbKMrWWfFiSvib/qdOk8ZIeebdua45nmWc2bDUD1yfEUq3p8K1C6oWaVwG/PKr1XCWHnq+QMZSGple5yTTWtlYToO0cVKG6pO7L25rTYToUWSuN+NUii1+s/Xguqnq2myGMR3b5x3vEZTzJ0jJCMzekuBlcDYSseTxZhe0mi5Pm5FtNrb3K1ZY+nI+HmFBLlZyUP903Epdmh1XE2IzhnUs49x0QmTAJZdWok3MV9xGcNsvBcPdJu7agTck5nPfQU3tOmJN2a9LySsToDZU13kL/yr1VUV8BoHvPDnMl/kpq0aUC51Y/ZBbdTZYaTzAhfz1xaQe0T8WfVdhkMtLuahYxZLzq5b5Z/vwg6fPSf/rSFxzxZ5znqimXAAAAAElFTkSuQmCC"],"ao-cunqian":["https://uri.amap.com/search?keyword=%E5%A5%A5%E7%81%B6%E9%A6%86%20%E5%A4%A9%E4%B8%8A%E6%9D%91%E5%89%8D%E5%BA%97&city=%E6%97%A0%E9%94%A1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADrElEQVR42u1aQY6jQBCrLIc+8gR+Ej6GFCQ+Rn7CE3LkgFJru2Ck1VzmNrI2HDLJhAOVbttlV0f+6Jrjc9/nvv/zvldE3F7TEGMeAz4+sj1fj22/xzTkii8b7vsTP7t+677QgycePFFHbnFDbXughPbuj8gninWpY4r25Mq8e5Qw5pL7+IqhrX1uKBDvjOo4NxKLQR2BEuLez0NzqwPrgY00D/XPe3RbRA+4ONVBfAAaqmi/EecroBEEiRU+Tr7CHvr+YsRXuoAP7Ca8jFwPgGRr//CzBz4A7FlYiBIMIgWw76AkqYpM8AG2zcSDxyBUAB+LUIFizncO++oYoH7LtksCx1cH3sWFEgj2Xq2BxXp0G59+ExBQEUWdbCuQrPGwWQ9QLh53o+ZROqYBK4OKoINACr8wqUMwOEKYhmAcpYN5gcSGd5cChBqRL7CTuaYQFxvpIPlKfXuTvK+gXO41brrFaF+xTyTvEvFiLmI/gHN8PGz4KgbwFQ0H95AkcERt2lIyJjZ6znZwFlUR7LjeJR0iMhGyyXo0NSe0UHl18FF9okyhjX5Iz/MtFSdIKB3YUh1F5DDyUShB3Ui3fUnHCXEjHcTPrt9eKg5oJJV9KkLGNlsynfwHSCvEV/E4O99RhGzkBx+Jvx3dU1VUVAVoLBvfDy7rwQ6Kwse+XYoo6aBTBzSMcoagnneCc6ULoi9ac33hk8Opq6KUo8ElPug/SFX6oksj/SAMCAhFiXQd5zYjcDYjX8uWhOhO5QxKFi9FTCfepdfY5ToE+5UqznyXK2PTJ57+oxEQpKpkSlJ8RXvo05eUBKqrAioOOcOQCRHYXfaVHpyyXcOcrP5K0hHhlDNwFRYawJRT5+ZSqEgaZtBok181tuwcRUECK99VSiJrbpQnsgS+ENgUPqWhKksV2fRXkkBhGpSrjpHq96yKfPRjrrEsG/XQ02t6syvaXY18VMVt2SiGTTEpNZ42V3DZjPpEGsDKFE4xpK3qNUvw6RMrwQ1l6/qfRh/FV8p8bXhX80GOnJUnKiVRvlsBthHOlepKwBn0qDlpNUvI2Si/Sja4nD0N+7WvNJkqY2I1r51Cva1S9hKRy7i7zc/PgWBco/OvcDSdzvtMhfg6t6Ts+jLuXud9FBvWAZ8zvxrLn9vkV3Xep0Y4/O0PDtcejEkX2XWvc0tBtj1HOGUPOWarzNfpvI9s+MFAl6fgsLl0mEx5ezrxVVfzQc5xBkmHlkIr45S3f86ffu773Pf9vr+7VXIUsy5SqgAAAABJRU5ErkJggg=="],"xingfu":["https://uri.amap.com/navigation?to=120.720812,31.665981,%E5%85%B4%E7%A6%8F%E6%9C%9B%E5%B2%B3%E6%A5%BC%E8%80%81%E9%9D%A2%E9%A6%86&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADo0lEQVR42u1aMY7jQAyTz4XLPGF+En/MgAPkY8lP/ISULgzrSGqS4q7Z7kBcXBj27hRWJIoUZyJ/dN3iu+677v9c94qIIe9bXGPcpgfe9uG1tHzyxtcJ637Fz65/tY5xrMlvjrhectsZzH69HAiGUT4RrEscS0z87RHHrcWMsJAPBDO81g0BRnOLg8W1B4PBhVeG4BZHHgFoIAv6I/MRc96aVT6ID8TBr0/V1fQAPhK3ZoUPJWBpKq4/b0b9ShdSsfd+tSaQoqdon/5s03dXNij89icTgCwgFUT8UFTkEcc2EezAwj1RTcrH8QnmcIkDv/iuQprzYCHdM89YxPFZpO6Tj/NC6ggU1wykdFpEMFb4GPmz4wnQaAgGIkusITqZSeoucUAigitKWpHUEUJhprHCfHhwE8QpqBIgSVaYtMqqiFzqir3pRI8thZIF7OpSUFr4hwsPvtXhjKc8S7JnUl+R6FlhJnxOLIC7kZRQIfHrEzk6hA8bXXJrAgRb7qYuC7GIoVAKhU9GOCcqChoFbKQHYSFHD2iu9NG7vCit2ketCxVRBWdTV5NuZ2j0gMh6sMwoEcUkPnyO9oouBZBwAAQqOKlP8h5I7y5xLGq5mRLqUfl4EwvS46RLgr3pWvoqSOW6KR9rTkb4QNNSUurD2aVYXMT5uBnF8SR1SOBCrbdO5WxaTx+9i+lJ82AQ51VhfJI5yr5rw+dH04dreqK7wFQgNlo+n5R5+HCaP8Ts6sDER5bcYhu28qnXmj/QtACIMzDcCuLPvDnNUXQXkJS7VK4UY9ak7jRHZW+0gvgshUJGZK2xzJoRD87dbqNaJ1zYr4T9M3x0YnI+F87xrohkwckLmr38K8lzCRGq3LeTtWaZDTb8wXGp+yUERJm8DKtsIB/drt20a4yicuSDsNc8eProxDJCOZCD+PZumtzzTZBOur3vfxAVxIeGEM0far42+1GE+EgKTPqJdBYZgvYHtaHgg/Osaro1JSU5pGsbQTJ+8uFBbdw8y2xYmiRJOVnDy8mHK/9KLgmBzXMA2jOkYz2mjy8qi0HsJ+oI9l35ohpM0mm/tu8Pyg1VheG1fLgw8hOH+vCjTvkgKTz5c/Gaz+s8A+qqwP6SeL/XltpU7GJ0voQqF3yeJa1q37nbDul1TgZZ4M6UNgnlWslodDvvg7qaVVw82VCKUWaDzz5Ox0fnQW0Z9DLrxWV13odZuCgfEdoufO8ghBV/fM+fftd91/297jcKwHBrkmuM6gAAAABJRU5ErkJggg=="],"erquan":["https://uri.amap.com/search?keyword=%E6%83%A0%E5%B1%B1%E5%8F%A4%E9%95%87%20%E4%B8%87%E5%8D%B7%E6%A5%BC&city=%E6%97%A0%E9%94%A1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADr0lEQVR42u1aO67jQAxT1sWUPsLcJL7YAxzAF7NvMkdw6cKwlqTG2WJf8bqFsElh5OPCikSJpMb8R6+Xfe773Pd/3reb2WP/qr7hi+M5vmrZ9rkdT8N3K34suO+X/ez1r+5jHLP7tls9Hvvg+AYhGEIo14goGVuWOL6sRCpsdmXhmBCWr6M3BZgpDlzwbnBkASHh0u4KyxWHv5gF1NWDcHna0MzGs6bKB/GBOJCFpSGO2cs6nvytYz9LHL1fsbj+uiTqV3rtUUhmk/KBuiL227s/58DHwRDK3aCAD0AczRew33xpefCBJ13c2G2VFITlevqKprXkwQdhgL67MgEsKUxEznOBfRQ1SIGPFxst4HypmpAKNl90WwRzZytFPjg1AANXg7o4NVhSNvnJAOc8+Gic4g3oXkCtkBRQEoS1EhpXor578sFPkhNMxDUSwDiAGcTmLc8cxN+uEKzewQyKSEwr0TzHmDjB24H4Y0IqyOBZYQubVpr5EZh+cZSDUBH2ByFOGk+QpJnneGbQQWEagJgIF1aTsQOzwprn4VdoS5rdTZkp4o7iJWueObiLE3J+IClKwMFgnNg3giRNPqT9LJovn/7QWPQAydDy8HY+OKmVtN/ScQ7aaOxhNUs+li4zruC2nOyEC4qLBHJueeIQpoPvXvqW/eqppkVxm6bvqkGJrWuKEySti5BEPoOF70Nu66HUCRLnjMcPg+eZ59Ia/KR3UIbEzEVTkeM9jz4nDKjPF++0keKWrYrAaXl0lP52DkOi+6yosC+7x3sefuXdO6Su1ceikpLvc1meupqFBXt7PMG02L4EdsszP4o0E5UhlTpxTguOxCvAniUfalDKwi3NQwUS54l8BvArSiiSdxL1KiVSRFNoQKSpK5d6io8xz0PN/rlkmh/HMzyepS8J34K35NFRHu4C/ZIY5eIqUOr0RRP5iRbUihYDV4OyTyy0lefhV5rdrCYow0e34Lg3MLbhPPOcRigXgsTHEYKDa2iKEOraRHtnsUP51O/FPyAeBkQmvwTlw+2NQOKSguK7Z5VST1RXpB/OlUEgZQqQRD5qHr4bnvQm5svX1Nfpoa082b6Wfde3977Ww1kccu3P5xY9NqQHsX/FTiSNXxLnfYYwegT2EpgBXEqm/WCcL5H5UzVE1L64RLdM+OjnfWp0W50eu01ezsFk55boJ5Kta4NAC46jI8zRTPgIU3EISRsWdb+k8Xf7eZ9+mWKI8FADjyytifTg5/zp577Pfd/f9xvtIIUgBoWyUQAAAABJRU5ErkJggg=="],"tao":["https://uri.amap.com/search?keyword=%E9%98%B3%E5%B1%B1%E6%B0%B4%E8%9C%9C%E6%A1%83%E4%BA%A4%E6%98%93%E5%B8%82%E5%9C%BA%20%E6%A1%83%E6%BA%AA%E8%B7%AF&city=%E6%97%A0%E9%94%A1&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEGUlEQVR42u1aMY7jMAxkzoXKPEE/sT8WIAb8seQnekJKFUa4nKGcveIOWFxzGMAujCRQEYLkcGYo8x8+3c6T58nz5N9Pvszs4ns1u24tvt7iu+Wr+uO649Pd+y/76fN/TyKiu/sT4b3t3uLTbuX5muK3CLXP173yiFREtwjB10xUN5uaP2zkrUSOql0kI2KOzErko/1WlbNuRGtFUhAR0vOaWrysmmZE6CP858W9AQqAB5vbghyh9PT6iEm51cCDP770sG48wINbjcxEUiJlLQpua4EMR0dJVV3r0TjORCGiAXMezZTQJxdR/PHZrDJRkRlvfRk5+gCeWEQGurBboHeQhHhZRIRsRd76BzzEqq68r8c8el9XxDZ5QTMVRxEucvMIkDZFWIjjES9D9+RQCq6H3+TmEfrICriPA9wMVeeRN4yn6K1FcMI+SLt9a+QHGK6ZI9JV1qQY1sV/DpK6ZEdFbHjZzNLzYA+z2oTdch51AwECC++gdMQIUiG9eQRCmhIvkIH/fsmCm8D11qo3jyYQ0iyuRu4NcGPpOUuvqM0j/yYJzhw1zlpopkRvl0OGG6gp6RtaCI7DHC1UQFyRvFYUeR0GUIHPUDiFAi08B9WSuKGmj2gnjAlLckfNNKP0oP1cjjMY+EGo8nhQZmslAQcpyo7Sm0cQ36g6cFajUoK4CO4ziGvqcy30Lu9B6RoaB4DHKbTBvjscB60c0UkwoABIqhGz011Y2FGCvA7NBO5jh8+QRZiUTq/q7lB3o+ro3JEzxKcYRc9Us2LIsGc+OGEZEb0gYnbGK8gZUrQGU6jUfqEhnKrcD4tVTpXHPNqNMEerxMh9HoBwU+wjYB0EERctHVBAqxiIXpOkyvXRSsZjTA/guqa4gDRnEepxb6vpKcA0CWTYYQ1Rw3ojmWBbiW1bKFVp/nRkKx0gsjlLtFCrukqkhrFa6ZzQZzCzYeTlLkZr28IKI8J1rJcJCoc0ojUp5wU5nVTs+Dp53eXwh5gyRRbEV+qjOa1is2PRspritiXBLY3VF038KZdhXFC4XNUB4cgZ4KkiLG5kO6kQLK4uV3WcOLRK0qrjULLig3tbeept/9NEfYA4DEoXcaDWcn+p5+SPFWy6dJ8dCy4HpTQX3E3wShBuYxjXEonorLqxXZJTE/QYISlq0m7aqcQDEAe9iIaJlTbkk8M1LzmBQlBSCN7QQDCeFgMMugucu9R+jFfxzklKCu5Y1iy95BEX+gwmeC8IV+suyYfodnuSos/eRfDuFsk2xF6Ki5sdVvHd9bYt437dMYWOZ0m5bpxRehHla2qWqojOMS/ZvZgtxTuQ22ihN9PDCzTDPjbNO5DDEOJGAo2DpXKOJxf0vcfYOfawWIYFhPOa0JiwV1e8A3ne8z9Pnif/9eQXpp96TiC4mBwAAAAASUVORK5CYII="],"dongshan":["https://uri.amap.com/search?keyword=%E4%B8%9C%E5%B1%B1%20%E6%B1%9F%E5%8D%97%E8%8C%B6%E6%96%87%E5%8C%96%E5%8D%9A%E7%89%A9%E9%A6%86&city=%E8%8B%8F%E5%B7%9E&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEKUlEQVR42u1aMQ7bQAxT6sGjn3A/ST5mIAb8seQnfkJGD4ZVkjp3aoGiS0EgGYw49hBBEkVSF/mXnz2+b37f/L755zc/EXHDZczP3PDtue0xrduYeTR8O/A4nrn/iL/9/N83GdEz84048sQfzxcu4zuP2G+5tPGcjqZXrCKaQyHkOS2Rryk3XBb89hm28YWImDe/iD6BfAQvKLgdv7d45MIoXSNCTyEfq5KCtsoV9YfbuFtGxD5iPtQ9D8BDsuCUKJajYR8J62b8+99f/LBOH2bhPgHcCAXIVm7qLaTs2XHeq49qABHrduIB+mipckTpzW2/u+XoaBiuaBzgAaAgnkTvlXlZ+gO/CYsQYiZSiymsimjTLVFvs0MGpAK1doRaCPUHHCcoMKIM3tr1EWYPGU+/v3O43ojjBIrqsvvkhgxXPkL/HiP1QQLEoUTigGZyy9HSCtxYaywzttWz0LszPDf0HpLKoc9aDiACXoKKz+R6ouJmOcoNmVnqG2ZPRUmsS8Y2pNDCjNehe4TUR/WRoI+/MT14YDeP4gJuYR2HK9kDuN5AAQgq5IZ1yAe7ZxMBogxvDIu3l/Y73XI0dOCm2bDfL7EnrifUM/QZiAfENRbXQ7U2ES0Ym2ieW46KbAPXKPZ2jdST8+gFmMNQeqYkhZk+Yo5YdYiI1FRhSdJqMjkiw04noXj2m80kkcQZ1QO0U+WsNYmGaOU4nDVXV/K6Hq+bzxDFuMkZJqVH5O56+vBTE2UQc7gKvSUAUWsXzXNjQd0lkeXTcfxdGCFjdW7h5jPQgez2SUr7db9OcXC4+kUkVgDZx/rTlgJlxm+cUbW08FN8ErIjYW4XPIQ2ErRTiXphh94Q36J0vzJTkgLSSIge2sB4YV25dHQgKcOzyyWMInLWNe38OjqQr2sKic2FhKxWR9zx7Tc7n4Hsei5pNGrHR51XIj1Uf3bziCGUp4r0oPQEDxLp9dTOyQd6P/rqstU80k5JaoJ6UB6KGTIoGG0tJcOFB9wpcfQyXr8cjZR9Uq4UsltfnZfFMIchr8vaTTCOuHeXbhPC6dYP60SAjrg2EktTW9V6r4rw4+ecdNqTtUmiPpdzp/rj3tkP61hcIuDUsOTeAAVOporyNOTetz5ma9FC505htV3HhNz6iC3UsW4puC4v/CFEp2n8tjtzUnp1j1/ArSMAZ3lBKkI/J1+7oiwHMvM6lzZgPIUufic0uO5HjuqERrHwOulU8RpOWBE50oXCcUm8KPwDFXeLqM4FFV2tUzSlz7W67LZXGp6BDEmj7qF0T2uuc0Hj2/MMpDLTZAvTduBtblKznhEJ5srJ4mGAj9ZiAvNodvroOtUpl65AgeY3ty39+KOfPiIXXWvnWrvKPo9IwOtkl+MZSPklOsU1yGJo3U0RUKThPPqe8/+++X3z39/8CVIIjKS3oQD5AAAAAElFTkSuQmCC"],"qianyuan":["https://uri.amap.com/search?keyword=%E5%A4%AA%E5%8D%8E%E9%95%87%20%E4%B9%BE%E5%85%83%E8%8C%B6%E5%9C%BA&city=%E5%AE%9C%E5%85%B4&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADr0lEQVR42u1aS67bMAykm4WWPoJu4lzMQAz4Ys5NdIQstTDCzgzltsDr4u0KosnCzy/RQgQ5H1Iy/9Zns8+6z7r/c93LzCY/qz/xRV/mrZZj9tYXW6sf+LFg3Q/73udfrWMcD0cIpxk3Xp6M6D0jQH6n2LLEsVp5vhCCc+MHQsDn4Ta9Hs2fL6u54jB/283Le0ZxmeqKFZYujltDApAUAeJgMHffaqp8EB+vm5s2zn+x8b3588J+ljjIV0zF8y+PRHylD8qnm6G4FkJ8QV0J8eXi5xz4gH7sLr7q95CTqCbpR/U0+ShvZAEPJmVGMOArwcVAWnsafNxan6jsB0JAKgh24HyAHQTgefiK+IB+PFqhiHSCBBW2ViQFwSSpq92RD1ZT6OApQFSAHThXbFl4F3s25cOoiOQr7B7BnBViuCfSD7jDvfUBbJmss4q0wFd58GGjfFhSykfsnpRbwAKex5f0iTYKcZjIN7hY+iFCToJzFBJcLvOB4oJlb2azeBfYX6DxeeIQPpgKA9Gqj3IG440V1vL4ks7dg3yxceoHvl6r9AOPNDiP9vXUf7XTIpKqmiSwZMJH9H7Btto43qTip3rElqiPOmzVG327yfRWE+KXRPhg5agfZBMy4Q0P2V+0I5nwsTcBm9XkQVry7UIKfkg0vyphsma4Q6WCEan/YKLy4KPRjTT1H6RhRhT+avyQpK422aj2Oz2iXM1FBZw8cQQ+OIwb+DDZLeEj0RxuNE7T6ERMpKXGpByJ9GPl31A/ajcdI0vqkHe0THVFN0JR34fwHXQjHMF1BZiHd2NUwo6K9NVNrTlpmG+eZu7DA4+q1iOsFefUZRBAojkDBXwjQXFyIgaeOWqHl7f7YIEkvmRh1zHFudoYtf/JXFny0akfZuJYOkbaeB0jBH2l0Q+hmwRVNSHlkLeKfOV3E/VRlECimyUVE4c42+mJ+o9rrG6ExtWkr6QvG8O4NHNRHRSwe4LB5ehK7frAx5bmPGozDXQ1tZJll35IU0qgJ4sOqteQB2FdscJO4wy+0rxbHn8V80QN4yTvsroabFmieaLHsVP04r/68+GvEuVD57XjsNN1/nFlwVLN223c93nH6EqXZXglg2WWqD+P+wwSDF0ykY3neS1pOOCS6H6Jdi8GVnr4Fjd/0pyfX/d96EE8bIrOP3Q8NU6gE+WjlSiuOaRcPXvzVHM43ofbm87P+5354OWMeIyT20z3fXQXURYxRldL9LprzaQfn/unn3WfdV/X/QSP72+5ZY1vgAAAAABJRU5ErkJggg=="],"gongcha":["https://uri.amap.com/navigation?to=119.806622,31.128766,%E5%A4%A7%E5%94%90%E8%B4%A1%E8%8C%B6%E9%99%A2&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADM0lEQVR42u1aMY6kQAw0R9DhPIGfwMdGGqT5GPykn0DYAcJXVYbVShfsRSdzGgLEAIHbVJfL5TH/+Wj2eenz0q1f2sysc6/WbTaU44HbC05t2p54Yi9vv+wvjn/8EgN/ua/+ro2BI2ZcjXyw2HPQ07SBP62sG698HnCnrzbi5AcCx1fIHjjSvtirxgdwf7uNj/0egQvjDbdweryBcc8eODG+ARYESOsQbnFu0xVXuTFOVkHgZf3jlJtVdCB6JRv8snMdQLuIUZyZF+Pg8RkA8dnKYlrCTOToQd7AkWJkF5F2urLeDZuTGZ8N2zR14GIVJLuvgjeqEO/hkU1bZozXcvCSxI08vx2sAowv3JdTZqiw2gPeihk83uMElCj61FAhhU8gbmGceGENBWgO4CXkVtaMzyZYGLPLE2WKCpCuMhegAVB+V3FJWR5aR6+SL7xkzrgIpY2I+QKN1xBea+rNSSU4gwT58yC8iWyRjPqKxJuzkLhFKKyX8RPCC18hNY8D3tPWu4q/6mVZruhTZzxYxVgqWffxAUTrQruvmWUtGGQUl6AAaR3ixEItYKkLkA2S3dqh0QFxHepDc2sV0XVPHt+H6IDYfbZYTOZGYme3g80ppQWMhx6PNmix3M0y8RIiS20Q0V5Y7UvmDoiyWwc4sYpf2oX25CX/7IAkrRCzzDhK8YBP6mZZSrBImU/B44h+fLAy5dYq7OirzBV5QRePcx2pm+UhdKx+rlzHEtbQKdQTG0Ikj7NNU+MpRct+v6TGuDr6/WyDiGx5zSax2OU2hIJVBIuOXCIPdGT36ckNIfnj3KGs8cz4HMZ+G3PTIcmDrZu7LDhj2sWJ2TNOI4WFnp0mSDD0S9hZuf1xY72UHGw0asXjgZLcrVvAAmkP07N6GPth9qe2J0IiHhz6mEnW7voUNfXmVGvpKvmvys0ZstY4M0ytx2MiIXPZv+nxL/DnngEh3CYKlz8ePv/2vMPU7UVFi8azu3z+q3zeYLIsPFvMOSlrqb7W/CPxIVxxupy6OodXd5gsnyU/Yo4hXOpGItzkcAwtauhITvR7TJY1y2fnIGeCOlHJTj9Z/vwh6fPS//rSb3dmh54pBBt9AAAAAElFTkSuQmCC"],"sanshui":["https://uri.amap.com/navigation?to=120.775832,30.758062,%E4%B8%89%E6%B0%B4%E6%B9%BE%E8%8F%9C%E5%9C%BA&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADPElEQVR42u1aMY7jMBAbnwuVeYJ+En/MQAL4Y85P9ASXKgLPkhzt7mGbu+owOSSFETsu6DHFIUcx//On2/um900vfdNhZtNxazhYLecFl3cc+nKs+MVu3n/ZX3z+8U0EfnN/HLPb1awKPYA/a9ltrfo1LfDVysPvqm4rKrYBeL8COF9FbuAs+wngfdK3y9bsCvT5gfvTOs5IEFw7yezFswMnx33zPgGp8xF8B3DTaWqOS1XWCr78PORWFX2AFKS+V9W5OF4A6POpmXk5DhmRqkATSXQ8ggfHIS2JKw5SnwFc63Im21FxXnP2o8RUMSIFZtXe1Yr0MDV6aFaqzOT4rbG6rbML6RHIdvPHkXlxEq5ZEUtI9I7eY4UPoxeQGHjRCl18Q+dE8+9cnNT2lroBUf8eNIYUbpVdDgC1X2vqirPZwJxACeFQ+AjsnLPkUHxJTRWKB1ajN5xtZM4skam5/TgU5BrmZHNxA5+7bIpEJjNwcGMd1oouHC9ASohGumQ2WcQHPrPsDUiZhdB7aFhaTw0c4oHAZow8WI3MQpLDE2XHCk3dOSHcqC4jD5DStVyo7fhWUnuVMIZN1Y0EpJx86vfcXoX6F3yOBPSVQ0tmkxWdc25FJZ4oMpTDiEF77gQkr6KIzNis+NBkDC11kPAWIxUacEV9OC13NX9208wJqFO4uRorjeHwhMuxvkLKn5vaJ/WvhUROkekSV3wLze4yWRpnLTLleAG5E9Cz0sdGhtBo6LfTPfe0lg6laVobgY1ZSHKYuuWzxBHTmBxY4qKRBSe42YPEGEWQFhMzxJDwOfkkS3CtxjzCfYzGZQNKauD2bcVjKh7Adw1XjuSdc0ytsCTB9vAvjEEluRxGytfmlVLbCTnUaYw/86pKH7tucdCEeQyxrrmDxIj6YbK4LulfFip6Znd4qLPPnCuPjSDZWgDP7g7HjoTCshJQVJzFTh0kPveAxA1no485P6/l33XjNMU0BuImobyKAtFp2fc5PbxKTMofw9aaLbk3rxTTlJgDKacV2k95gS3xmcJ9Z9y8a+PQopGe2f89wY6j3sPRuOos/9Kn5CZLSKcQc+0U+hdpku8sv/+Q9L7pf73pA+cxhvcXKUFfAAAAAElFTkSuQmCC"],"louwai":["https://uri.amap.com/navigation?to=120.140723,30.250209,%E6%A5%BC%E5%A4%96%E6%A5%BC%20%E5%AD%A4%E5%B1%B1%E8%B7%AF%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADp0lEQVR42u1aMa6jUBAbloIyR3g3gYsh8aVcLLkJR0hJgZi1PRB9abf43crapEAJULzJjMf2vBf5o89XfN77vPd/vveKiC7vGWMsOeRryYhbrni6t3zg4YD3fsXPPv/qPcaxZD6x5uGZXy2P6Nd83BDgcdsDDzJd4phjeL6WFVm45zYxH51yhHv5fEWzigPLPZAFXO7rhrpCmd2+2mAYRzKOTTe7V7/GxDJzioP4KHTvIZwPD6biEXOzwocSMLOG/rwY9St93k3rUPNFG1aA7/7sgQ/wB6ABQLCucBNMsl7FBeCY5OOrodv2RAXIcBKTECQHQtjGmw8++nXrEA5xzt50X0WGpBPyx+yTjwL71mnNCKvywYIjNlYXfCzMx94K2EfMQR5cyYjUXD76am4xie6YlElqBMUFfMwEzmzTdyVE7oKzOlcDqZ+aC4rx7lJX4Irtm5bC6gWNbXyzvUu/SiUAwjDXwgeTIk7RZ7DhD7JGSIjgDhQ8YT+IWMiIPnwO24fyqQuQkmxVoMW9RefDHyAMLnytVPBysl9peR99Be7m377RBSazQHpfZavoDI34nL2pVs/OBVfOHJ0P+vTxUfLi0LYqqf60tBLCbGQ+epfygzMeqXUhZT6ZRLD3yQcXrjggRHiXwwZWWD2w0SX67+XF1XyVhctW2eCDy6UkQQJ2Eh9lIyHeMUCJLBu9W5ieyBr055yLciKnB72PP2/1lfpK+JAp1M93ykz4nDNp5KOv6UJZ2tO4U/4a9au+CLzmJSc+MjUG8vG1miLCTBX7yQUS8RxAOOWDy+V0AX+8WGM4ak69t2uGYlJXLKmyHkWGgnjFwYLzmftQ5ZYGeVL0PmmrNC+ZjPzH/G3XgxtpnDMAGqMcrg8+0HK5cLrAXDWihiRBqyJcyvD6+NqLP5gPtCrtsMmTjEb4oIzKcwsHCRAFMh8k+tGIzxdOexbxYKu6olrnuJfOcDGaw4EmtP8BpEyMo2N6Htoy8JmLcstZXkM4P2r4kwyG98KHzzkvQRakrzRePL9xBn/44EOnGOhhaaE0givWYAjqVy5x5NvS8jCA7hIaEllO/jxrb7ZUbtCfP08Wt/Lndd7nmr5p1/wIbXumlz/XeYZZPCjDUZKkOMXKn3NewimiDmK898+Pml+ZnZPpa+tcA91T5da8JJpVPije+ZOAKEsb1/aU1Xk4Hlm6aWcqs4KZCvE+OI/a5rgOKQYjgowfObEejc6XfM6fft77vPf3934DB7x79YfVXjcAAAAASUVORK5CYII="],"lwl-yuquan":["https://uri.amap.com/navigation?to=120.120548,30.255421,%E6%A5%BC%E5%A4%96%E6%A5%BC%20%E7%8E%89%E6%B3%89%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADMElEQVR42u2aMa7bQAxE6ahQqSPsTayLGbAAX+z7JnsElVsYZmaGUlKkSKpgEliFIMgqKOrtcMh15O+PEZ+HPg/90w/tEXHZ7xkX3Jif+Ypx2W8xJ0447jm+xR8cf/khBn7PfOajxzWmjjuI+bnf2vwVt6ZfbQNXpIj5umQfsbwQbm6B97g1fQrrwIUNkj0QPT8AXuGKV/gHAt/qpAMfAKdM98DJ+E4sADqS/QLeSDaXqTnjUhWsxucvJ29VqQNYEOpx4dW63/v8UzNtGW8JNmKsyH1+kfEvCiNkHeR4L05lPN/QP0SPmFdy/16k7daoIMV36t/WUoquQnpdHmkd+B4NMT+6Cv2Z8anP78VdVQCIUhxkI1gv10MdM1bjxXnizSBZ9yHmb5BDhOAAnFGZepJxhDtRRnBzlecC47MzKiBifkc0QJ29Cj1RwRWit0blQVcFHb8ieiF/Bk6LuDgH3seKIAfDlTs8pIWMr+bukE2DMg4Jn5LRV8m3doekRNllzKw4XZTQo3dvVKR60eTCkfajIZrZzs3mJguCsoWsuPAeJeY4QW6cvQrr5ZSSw8p9EhqaRZoY4w6oq87oSmlX5dS65MtYowLbXWkfl2MyEYeYW6uK4iPPaCnUcxIaGcPw1vEmTygxn9UBkXHaAG/GZUl2scG+h1VolaKrhjrL4T1rWHiqdx65R0NkbWsT8a2ad7Jtrk5zyRJza69S41nODk8t0dy2BhXmIzgOatm6qXJKBEEOek5vW8uFGJpMFDRSx1srXqzlsChpWpeclOeJdzRvxreSa6zLTRZRTis1ZvFmnN3xLls7cbC/aXYo5GP4V86gtATlkEuSJosLNt29Cv24prXHbtDyOAaI6d3lC5CzDaI6LhpibRHmi1NiPi6q9uVQsGBlFq39eHBGG0155ny8uk8wLp9oviNRTivkxyPlx9luWvectQcUcVShmmRNqfJp3nPWxia33kJ7bUfJZ8btd5ZrDvfSrXbWowhvVH7kmXMVGtxjPs4G2todqvmpSX6Kds1aREmpozXjG6dvwOIaZ5/sv88Z9X+VWZudqkLP2qB9dH8d//wh6fPQ//rQd0YHfLSdjIf6AAAAAElFTkSuQmCC"],"fuchun":["https://uri.amap.com/navigation?to=119.442174,32.390616,%E5%AF%8C%E6%98%A5%E8%8C%B6%E7%A4%BE%20%E5%BE%97%E8%83%9C%E6%A1%A5%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADnUlEQVR42u1aMY7jQAyTL4XLeYJ/4nwsQAL4Y8lP/ISULgzrSGq8ONw22x2ISwrDTlyMIlEUORP5o88jPu993vs/33tHxIC7mNuS29weU0TLVXf5xI8j3vsVP/v8q/cYxz3zVRFdVqx5j3w2PL7eN1wQrEsctxhf70tuV6xZWdiG933VBcHEZBXHDavPZD4QTDSV2WMaDeMAFhCMvhxQYXFN4MMpDuKDy0UcwDQex6cg3vbJCh9KwG1SUv6+GPUrfYDpILCVD7ThBVmokqr+7IGPIMTjirvt+q4E4CfiHPmY0qeurgB2J762x9m50IHnZoMPUuCzsZBq9QsLaVmruEgs6RIH/vYA8TEpInWmJ4MVlgcmFJc4kIUXpxG13KPtlSPgY59iNupX+1TBHHHPygwveLwpUTb4QOVwTlQhcfIl2BfkiG34BaQ49SvUFQqpr150glSEJkajeXcjFrBmLFwRMSmcr0L4sMF5ChpjRRSXNf7gD4DEZ07cOOCSykl84g9SeduL6H34A/kAYbCumBmqpz7Bi8/TZ26n9GACQBhCSq+rkI7ywQdWj/I52K8O6lp2ro0434xwLj2ILiWIY8DFcPJsJz7wndF8JTKk70NoXKDPUWYarcgpRvgILTw5Hc76FhFJn/PeSH+Msq5QUhzUpc+XFMfzh/SZEykzWFKUtGi5ReVqWjWmuOgo5UOEUfqcjpz8EuXDSJ8THxK359CbCmb9CtUhjouwwBERhURrV/yh+Uozl49/VTV01AzSqVxJMasruT249Oab7FygcmHGR39o4eXDFSq2oWaVfZJIt+HBlew3ZTdCGRb5g9IjNKvY4GOjV6VUCBpUhgG4LEkvKH3m3WpVnHclQoiKVVKwe742fXc4zYaehc4fKblupAe/wD5qM2d4q1/dKjOjjy86ZPdLaFilNjvHPOndh88FZw4nZL9llf7gRfu1azrxR2h/MJSPVD5eMiDa7jOXkMVlU6WsXfIHIV70btSvyniT9FCF0WyoPREnn6H0+d43O7V6HQE4+KtsBx+//UnPTY9H6XPRYhb2zfZrZVhJ3NaWwSkUrfbPU1Yi3TcWF21SVJiXPq/zDNyzodlA5z24H8W71UxH1XkfuaHyr67aS+BhGfpXXudkQrNt9vM+i/YHiQ+fc2SKg+imyTuTOo7oZxzy8OlXX+fh2HI3zVfChwLUdojVeR/OhPt0AkL6fOmC14g/PudPP+993vv+3m+y7IOnmguSaAAAAABJRU5ErkJggg=="],"fc-geyuan":["https://uri.amap.com/navigation?to=119.443908,32.400506,%E5%AF%8C%E6%98%A5%E8%8A%B1%E5%9B%AD%E8%8C%B6%E7%A4%BE%20%E4%B8%AA%E5%9B%AD%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADq0lEQVR42u1aMa7bUAxT6sGjj+CbxBczEAO+mH0THyGjh8AqST13KQp0K4gmw/9x8oanSCJFvhf5V68lvuu+6/7Pde+IeLy7o98ixpjw7owhj3PKZUx8Fj3W/Yi/e/2rdYzjlbm/Xwe2+xnPJ0N4xsyI8O2OYF3imKPfcz2YitTGEUeMPWNDgHhnFAd++/NRv/0nUFcL8oG66t3iyBVZGD7VEAgBSQk+OsXB/kAcuSEL5wOPwcyg9+fRqj+EVzNr6Pc/RnilF7FpG9ZEs7+YAOQjor1Lm/5QL6CaPnH3ByqMTCIgc8nHEv01IAFTqs9nRpTavejEpT/Q4vdDV9Sh3Qu+AggcaYNXqCHA68XnhyAXrZEX4gB8dTb5yEM/e3AkQYV92mfKx9Novuo4UIE1nhUCmiQ1oTAVDMsIdzmX6IVCEr1/CsMUoA2fo5q4XfDHAUbEdMjP8mLHY4K34Q/RBOEVu49KQHFKIhjEZsODbOcX1VNjEkAuqSO6o5rEhj9QUmiImncH9TlgeCvcxbBolA9BLktqpyicyPGpSesdLjzIGWQvpY6uIGEgLDxeoHen+Yo/O2kifo0koMX1YJNUWD54RbTVcCJJy93P9UVWokz6/CjwJX+gNVBIRKlSIuiZw4fP8V9mA3avgUqMyIi4wgWvbmxSZjTqKgtqEuGVTz7oVXFQV0RQ5SRD2Yu9EQ9yMNTQW4Jcfsm76Y9ek6+THuR233PZJ6or2kDRvjDpj1GaScYCKXBkKgi+kLkyq314cONMKBVIlCpSlxk3+dRVSfOOACU1Cx6cOMHfimo06g/u+ZzuzMjfvQWWjb+bHK0Gcd6r0BbDyQq8opOFPj+M9Md+Hx4UQO1KD0qqv4z8KxqhbGcJclYYHskpZSquNnoQuPuocxzteU2log5BJp8+r1RUG4x0HA5JKFmJAN/Fps85HdIWudjddSqYKR1FkZ5Gvmh/Ca8YRxt655F/osLy0VE7dZQ8hatMRSlcHYL4xNEsn/bBsLZOuXiS/kgnP7FKiq5u39zpJc4yG3x8hjbRNhEiBG4ifQ7hlY9/VQQu3ydq1NWw2Hnp8zYT6mpJDVm6btJkbmd2fl4KVyfpUacFNXPNRjqqrl9sqiHqc+kozYn5tvGvSi4tdK2WsZ1MkcWv0udm931e5UkLuSTNcyuTdz284jh0L+Ok/tBxCDFs1A0mp/6ousrKgiyGuicjB8gJr4JXMroyFcvy4XWTPtPmfPB7//S77rvuD+t+AtmnfnEHdSoOAAAAAElFTkSuQmCC"],"fc-shouxihu":["https://uri.amap.com/navigation?to=119.41564,32.399319,%E5%AF%8C%E6%98%A5%20%E7%98%A6%E8%A5%BF%E6%B9%96%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADOUlEQVR42u1aQa6bUBAb+hcscwRuAhdDClIuRm7yjsCSBcrU9kBVqYvfVeVUYUESwmKY+Nkev0R+f+zxuelz01vftEVEl0fEtH1lvm6P3Lvt3vBxxjdxz/1H/MXxj29i4ffMZy5D/7odkettCVR/DLnGPOhb28Ln6J/bV9unPIaI26OdvUfh0b1B4f1KWExACTD0yBjR9rcofA9ApY4OH0M/gHXhxPg2Dyh8GbhMB2B8wcPwnTXG1eJ56J9/nLxZRcdW7xr7HCSZwA9wcaYvxgGQYu/kpUE1V8c748IBZTFhz0fYx/iCLIET+0wxunHHg+SBtyOKxAtkZ9Uy5ap1XpzJ7p48DgqH9rDmtuM52HZnjAPUocJB5idUssVIQhmtoQKUoGaciBKWCxJsVE5vjHNxksell3AouIbeZ//CI1TbbZWz6YQWLwOwAcg/sWCTrNJ7L84EvMGE4kS4FjgtShFt7e7M43K0gAodCk5EOwVI7tCbVeC9OT7QsGAMQqU9uZ3LlCRjDJWlUEIGaRrdhBw8DPBirZzABmdOPUJpT4dJLgSf1ZzHJ8rnimZrrUqAAO8jrDGOmkOKo2brIomRnMjJ3xrj5VUA75b041qmKQGyLvyIi70frWrWsHxORc4TEN1hnIEQJ02ivanj3jyu17l6L4xLiuTRrSUfpdFQNQ0SOz3hiRzWbC1A53Ss4aekSIw+Uoqe3pIvVqEf5xV8lGhmLdM0Dz1pBznbS4A4VwjtMuXOdEgVkqtS2xUIiW72yTs7pDmJKnwqyVeKeAWhvlBRub3G5k7PwanoVdbF2aso9CS1PMqA6xHE7d50yCwcXHIxOsdmSX5myafxsKyIUHPPqfZUoVUYv1kHQhWfMB8HvK9AiFJkHQhVUFvJbGGjgn3Nb+ntxy9vG2WylGTluaFlndaKVa4tiKg0BQs2wtyP5xlnKYzL4xzwi2TMh2UqJ1YjQKO2j7W9bD4B1a7bPWtfvJN1+XXNOvQUvKP2IfaoPSAN0BFvsEEL7eGGvmbOlPYwcPY2WVV4dVehJ2umhi7vMEgcFefTE/JPCMzhFJLb7yxHTRMKsUSHv+2sOPP45w9Jn5v+15t+Aq8hiLIg5XPKAAAAAElFTkSuQmCC"],"fc-yangzi":["https://uri.amap.com/navigation?to=119.417372,32.377659,%E5%AF%8C%E6%98%A5%20%E6%89%AC%E5%AD%90%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADOUlEQVR42u1aO46jUBBsloCQI3ATczEkI/li+CbvCA4JEL1V1TjYaDcalVcmYIAhaHrq1affRP792OP70velj37pFRFdrlPMuBrOccX9mA23C67invuv+Ifjh19i4ffMJ7/ijHsbtjGTnzANWyyTfmtb+BLD83VvKH2d9u7VZ9yiz+FE4dHZF76gZrUdKMGPR4vbeHxC4QT6qx5Ne4wofE73wolxgBooCVSah1boNDxRuDfG1exlEl7+PHmzig40FjQCVkGf+R1Yq0D7xZm+GCePxx7kkg3PtEyr451z4QDDDBpRzSSUhAA92GpI0W00LrxvohGgBDwOEozccCK344uMFydphN2l9rRBHRfG8acgJ6b14kSLJ0glew+gF48HURLOUJElQc1UHEAF8N5CvT9id8a4UEK8wGm1kvwT8lm3W1hLPlkFnhAndrzt1CNcrQC/9eKcYGtXeZVpoJCi7fQq8Inyu85e5Qzpft9kyilATcQ4nM4YJ4MAypQdlBsLO06ThY7j9u4sQHkxIfiFLZYxZBYitTh3PHd6FZG58AL2BuRn8qQ1qwT7/OBCPCoGUXaKx60xTmUPLknG+l0JSEyoVDSbRzfKJxbnUVKU8rZasNZehcawwjL4pXvH5ncMshYgdVyDFHVcJouMnuas0uqSkyyhBEy41iNvyb+mKfssxRmFF2WIXtMt545zIbJcWvHCS7a4hX2QIGev1zxCIzgFCXqV3bpwWfFVfpwTw55BYrmMuve0tgnnZU6epUKl9s16cVI5JTscz6Ltjyv0I79lOGfOAsgiMmf1hArL5azZe5IVTEBHkEHeroWQpx5Ze5XUQFxQ0cRwLWoRJ6a1O1yquxrBCeNlA2qc5R0khrNuAIu3yZIApfdcRQkoM7q8dlFE4SJGb6+yXvCmRRSFFzuSJ73DMlmFJ2koga4kV+5ws9+R6KlCAs0B0aQf1y6FNatE7SxzUNuSuefNiRIl+123yKeimzwXN+GoPXGLj9hZrpysqVCrrf3nB2yJ1xB/foNmqB0J+8L7crSy4mVTNN1yn9Zy36oGzpx31vRNg63Zfme5z4pBis3B6rku057Hv/+Q9H3pf33pN0EAmBwUZI0HAAAAAElFTkSuQmCC"],"cu":["https://uri.amap.com/navigation?to=119.479624,32.102326,%E4%B8%AD%E5%9B%BD%E9%86%8B%E6%96%87%E5%8C%96%E5%8D%9A%E7%89%A9%E9%A6%86&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADm0lEQVR42u1aO67iQBBsL4FDH2Fugi9mCUu+GNzER3DoANHbVTU8rbQveNmqtDgADBNM05/6jCN/dK3xWfdZ93+uOyJiOJYWc31xzke0ur3seZ/Wlvf6cax1v+Jn179ahzhumY98xnifco9rLJGPYwlF+ag3lziWGB+15/MatzxjwsaRniG3vSKK5hRHFdJ5nZ5IxWUfX9NWt7G00TCOuNbuRzYEKmxkfzjFgf5AMMzCXLcx1y3S06z6o8+rSsrfL0bzitdx+yqkGxKw4eWP+exRV/zbq5rqv38hAawmzrCIi0td1XgNjNwKoYYWIDACSBLTip5ZberqGR018gkARxxAkgFgWL2fPv0RgA6UVDV2bbwq7JKkKVVw1Tgm/cFqWloBX7Ss4soaXxi+TFTc0qeu2OKVlLXV20LU2DGLe45c6qpoVK6tILCSEup4cse1sWd88Fxc6h5E8URdsVMS8H5x6Y8k+nE2PVtN4EsKNQCLlCM2cSCENQAYmLug7AcZPGeYTT4wmwZABwkVpQcgUBHNhZJG+DGDUAHzzhmjqkgvaHyCCF989GDjjJVIjyLvABHyklbAotKzwI+OfkzACy9AcUko/JA+8+qOURUTiwtxICkPEMg5nfiV9Aekh2hKvOkvmZaNHmz6SCELeciIgB/4tirMhl+NPR/VJEgF8EPycKQLYaPPewIIGHIWt+Sowg9GvGSkaQIJpYheHcrhyPn0B6upKCJAHSKEV+viFszXhl/FVX2eshKZlDNknxjhObhUbRe9ULyd7rT6QzLXiJewu3Gdb0eOYzhIt4x0LXafzIc2zmB0lrC54Ee3qKGe6DNUUmDy0vfhLLbRH3uNqiSX2jmqzi4KF2irNONXlYBcuy8KlwT2ieS6z9yVFofvI3uRNul9Un8Y8Xb97fR3Qyav9AeBxcZn2FIUEWDIOKTPaWAPVr7PySNnEkMgItl6H7k+PPHop7QxdAMxdGpO/QEfzkjXqjXkwwUPbXmmrgns47ezkE7gBw88Tih1elrnYORfYdqCLMJYUMfPOr59qtnTx2+HXwLLZ5f+QFcgH/js4/vk2yVBNYUgcJP+MNPn8hNljoYYPDyt1Uqfv5/3IU8UJcGo6ke1VnpQUhBHagRDPOoD75rHbD756M8tsaQKSRYcQ286H6QSsYqjP6h00my4i2lFY8GlU39waPGbLtcV2+CjzzWv8PnL8hm+4nDydz/Pn37WfdZ9v+43GUBUNIhOyxYAAAAASUVORK5CYII="],"lianhu":["https://uri.amap.com/navigation?to=118.789581,32.021032,%E8%8E%B2%E6%B9%96%E7%B3%95%E5%9B%A2%E5%BA%97%20%E8%B4%A1%E9%99%A2%E8%A5%BF%E8%A1%97%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEKklEQVR42u1aMY7jMAykz4VKP0E/iT9mIAb8MecneoJLF4Z5M0Ml1R2wuOZAICmyileFCYrDmaHMf/g57bvzu/O78+87DzMbfMUXVw8b3V/Hsxk/p00X/z79/GU//fzfnYzoiRB88/JCWL7z7RFWK34sdj6mq2pLqogWK69j9HNmWIzIbEL6hkOrq9qQMiIkap/WWty3pgNpjwkpu/NGtNTTUEJc4em0Magra0SsI566AacOJbRUlNVlOH9jA2RkrCNiHXKkRP3hKx/W6YOwThZOuc2QIx5C/Kx+I5jA+Vx1xH5Uhd7Cg2hPM56pmPAzV0QAt0jPy70xWxVNaWFEV1TZmbDDlk4SgHo7YA7NdeynccchPNPlCAfuRkt9c59RzbWBDzFRKDA0qnR1RLiuJVbECGK2iQAp1DtZRHz7mcU0dGSoTAp4HeronI9IWTZkCChgHbGlMg6rWvEfIBNTxjoCHtx4e6zWGi2VdVTuD3HNxRlQR+4iqR3C8aUehRJaWVvPdDkCXDMEnL9PUop4xExsz8brmBS1HcVBfko8aNRMgRb56ujqHA5iD8EgQCHcO3nRf3PVEVSRmELUTFRPKL4qfZRPTaCE0E3JvdmUjvAZCBRMHvKWUR8R6xrarNyFpTNVBojkXYGEuSKq0VKD0kVsSNmgZ2AP+frRQjQTcKuiAG6PgHA+m6jU83EG1VFQU+KaiXtLH0nD3ulUeRPt0c+zP14kAKWPYpWMqartvPuREjUyM0Z99ORJTFZHzybLRxhR2ICK1AQNSUGfpaujy5ijppYqn0s2eJBUl1WcrY42lVClAmcwqww6YvbV9wz53K3ib+UQNfOwzoywSugzABk0OpI3LPObSQmRdM4hafMxVdYR3n79NFz5JVtTMDFTytVhgzNIKdElVgmJ3KnhJmSqVTwbwSwWgmgnw+OUIgh4RmTYBWnQFTK2mDcyBUqjWHk69Obg1TvtWapIKkpoCY6Uzq8j49m7Fqq0s7oqEmbTmix3PvSWIBeH6xYrTRMCnjjrmc+v4wh2CTufb9/UZjXjY5XVhDlynbVQSkOM9zZXlDarPVlCnyE4w9aEEaQQYWxpAuMJ9VGfwzJRbEqS4WKv8sLT+QweJyzGEgLuEtN/Og40v8MkSsWCLFJBaiDtJ3igzxACMJ+7pQnRymtbYqW8u+XSFZsMiJYQvZkjaIhZrj3F3hAiXfdpYuSX7obGh/tQ+ymO0H493oQR0fzWEEmH0MmCePukz49uS3gvKC5nLOEXF10gZFjRZtOpiWikhLk++O/GvowtWpMZ9REtR/wYo9fqfl2/B2Bm+SZicQeyhdsdjLv3I/HxljRHxDreXZB/3+93rnGfId9tNN0lXqtGsNF7hlAYMhtYYOkmYrrqXdVcBXMxr9CMmYTPU/aj7z3/787vzn/f+RskCIVxOHVYKgAAAABJRU5ErkJggg=="],"bsPan":["https://uri.amap.com/navigation?to=104.079573,30.659781,%E7%9B%98%E9%A3%A7%E5%B8%82%20%E5%8D%8E%E5%85%B4%E6%AD%A3%E8%A1%97%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADmUlEQVR42u1aMa6jUBAbloKSI3CTcLFIRMrFwk04QkoKxKzteeyXVr/43crapECPhOJNZjz2+BH5o88jPs99nvs/n3tHRIdV3MbHpMvwGnPbucoXfhzw3K/42edfPcc4lsy1Iuo37PkIhhC5vu+4IFiXOO4xrAhmn7NlYe8QES7LhmBisoqjzz1QTQOrTauqMLs47sTCfaovmY+YE/hwioP4QBwD4qhb4PxRYVnhQwm4T0rK3xejfqUPMI0948J8sA1PMVdJVX/2wIc2rkY7MD3Y/XNTcTEfU7rkYxtOls/Jlnsbjwlh1Xe89cEHCikCYH+Nz1QqkpcI3CaJxSUfx4T/vs9h5Yqkvs+4sODwA5jEBR/Y85rPBLARjOgEG2cISI+TviokgwyT+CAZ3ti5Tqxwu7jgg1hgv9o7SERBnEjZpLmYKJe6KpGPEOa8dk86QSpC+HDi8xgPUocKqdGJZhLRSdr0XWBh2YR4FJdarrJwCB+bTxx7CVyubmSNUzpxJHDQw2zwoR7LwYmEUZlBhfHXCstNt6Oagrpkly6pXmzF59g9uu3JqVwiK4KkjjjYtGxwXrNGcPck8J78IdPk4AM++CCwgYq4lTDkpM5RkCRSYtFJ72LjFFQqJO6+fAauXeYPjX2XaSKhPlDBg97Fjb2PvkraOyFNCBKBTiTEa5ha3zY8SFUl8c5WVfP5TBOLESkfPvNHrdoQQvuEK/biP1RpwR+Sujk0aIA1iPMapprnaxIHCAMjbc21F5UTH6kys/FLqA4PmXEqs0yQITtwmdVG/aoVEkIIme5MhZQWB5PJyGeoVsW6YipKslccYYMPUSBxLjOOtIgKky1X7Wsymgfl78oh1dTR6UQHmkuHOUb46Pi3rxIivKUbSl1SHkoa+VfVpVBhPPXQkC7HAULYhz8elQoO6VlIKVNR7ctHX3HgoKGrgZySZNNRFIcQndduRr7oK3RpnUscL5tUnpZPPqK0rSBeJwiX3j3Dpl9R78p9o++zy3SX4/CSk2Wkdx/ltysO7b5eATjlX4XPPCiDnWpdxnTN5zxXI4kI7E7ntfjvOc3WfL42Freaz2sAzKKOaOimkzV6zefli8qnpvKl2SCXvR2n90bn59dIKzUSIZ+B/pWeMHtPph2pfY1VZ3y9FmCVj/YeAB1rHkrFtbJ6H45mA9AdTeouPERHCKfReVS0F66ody9ACB8cbp3eL/m8f/p57vPct8/9BiYYh2ezdBBuAAAAAElFTkSuQmCC"],"bsHe":["https://uri.amap.com/navigation?to=104.0586,30.65688,%E9%B9%A4%E9%B8%A3%E8%8C%B6%E7%A4%BE%20%E4%BA%BA%E6%B0%91%E5%85%AC%E5%9B%AD%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADoElEQVR42u1aMY7bQBAbR4VKP2F/In1MgA34Y/ZP9gkuVRiakJz1JUBSXBcQsQvBsLZYemc45MxGfutzjc+6z7r/c90zIk7PLfKIre2nvLZ8PLfxuOPljHU/4nuff7WOOC6pPccSU9/XfAlC7MsZKB8A64Jji/nxvPT5fs4ecb4lfuZ5ZHYgiuaEI2+p/z5OOI9db06E4IYDj2AgcfcFS4iszoP5gT0DwoS4iksyuBBmEc0qP4qvGEN/Poz4ajAww+eF4KrzwCkMCPXWIq4UTR0HMNXukRq3Xq9XZo8JDuweD5YOkBbIN1UWlR/g4lekD447qGpfArs/zlfyLssiygnAoJK45HkDhCmx+/cD0dRUzyFTbPgKIov1PLFxFIx7Ue4WyplkobfJ8xRVzRIiB0TWqCRIDYTZq/nwblDlIppIWgATa6qyT30eKE14V6cwHywYjyJa6RIEHPnKRl+RXkm5JNojJOMn6avAb5NNfqB0MMUl2ZEQSbl1JaIyUy71AwlR0cRT2KlyUcVxHotZPUf4VIozU1BJguR7bfqGF+FTz7vy4y0Rr02UWz6K9dwnz9+uvHAwu+HP+a20o5G+Qu1Wq4Qb71XjaUwA5uWir4qbkBUH1QiCq2R8BRwcbjfyg3SzOwXuTn9OlqoWQ1A2+ugSURUSG2D44Lcu0prTyEdBQcmL/3LqpC9pYKWLT/2ov11qnedBVdVKsBCbkd5lGuADV64qzg6pUpwvuhFfkWh3JfsqdUhXTn0FIptc+iUla7dQ/VA9p7mlTJmGBjbyH3SzJFpJXSCSjC/yDR9fG9r4wf7uEO+l2zU8sOmXsEIohmhClmoxkLmgucpW+fioUxV1ihNEmCS7+Io9rZZG/gNxtau7IJV7H5MpkpZN30cjnGFfS+D+6jgEAc4+OMbEE+KdlIswm7IUymHEu7J9l9/AsO/TU/lxonu3wSHrwUzhtyjyzTEO2ZqV3lWzOqJaDAypL9416l+N1FDrqpxIRNlDIvLBUY1pWlp132qMsFSf4WLjP6g8KkkYXGfp3Vs5w2Jgm36iJIlSQxdK1NotJxLhNa/90ler0p5nxFmb/GA6zc+ZGuyXLDUarI51NX7T6b5PVEi9+yV1OUNmqlvdLxl6d0Bg/dDQNox0e92TaSM/yp+rxaChrdf9K8ooNd7kcDWLVjPOy9cOV07SelC818gAiNJpbhDvWQfvw61qiQZLYDUVffo+n/unn3WfdX9f9xM1RUnyzFo/2wAAAABJRU5ErkJggg=="],"bsShan":["https://uri.amap.com/navigation?to=103.053852,30.081595,%E8%92%99%E9%A1%B6%E5%B1%B1%E6%99%AF%E5%8C%BA&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADOElEQVR42u1aMY7bQAykokKlnrA/WX9MgAToY9ZP9gkqtzDMzAxlI0CKpArowC6Ek6xiljccDkmb//nT7fvS96WPfuk0s+FcyuT+MD98K7zlFwu+sdX7D/uLzz9+ifhW9wPoe7W1mc2P0m84Qjdbir5NC3yx6WCIj3NsDHHrdUbYK4Aj9smBkze4NLFkehpYUhH7/MBJ9Ns5Oh8Vxt4NfEkOnBwHqYnU9Fe/nWvDf+GRnOMvVTl+u+RWlfhsxpTEEUgQSIv14a2ZaalyaQnpPd31lHlZ591xmzrilJHiz9mbnoklkbA2e2LgEEFc/ImwO0LcWENZSHfns7zAd5eMoF5uBczeWx9OY/kE8HvmiG8GKo8Rdog5XUvo+M5L4uQE5hq+ZCl0KHbV0NCXxBF/IOLQP2Qj9AVa0iLiLJqeW1WaVIUlH0QHZp6DsYdjzFzyKYcHM1RlR8ARe5/InCl5ckpVwqYMAI4jbPRcVlQ+83qVMCcRcQEXQSAorKaJqaLyDlJXQ0rWWcxBI0Fb22tuVYGCUMepKiQIRJDSwmqa2tYyzhat2ytNaVjufJY5Oa++h73aJhGE3aJPlFGvyd2hh/7BsAyUlmoUFD47ztQmS6qCKilBWYIlL9eSmuPTu/Fkp0m2r8rV5CZrJcfHptg7OyA5WvVCuani0S8QcwmbMtCZQxM9tTs8Y2DV6EuaZIRUEebWU6vK3qSEmnfqFuq9lSk6uTk3x8mN6QmW6KJb/SvSq8qTyckuH8AV8Z3COGanikgNJ6jxBNEf6kNxhNRySPVGsP1VQymCmu6zWR5SA7/0j+0mWorF3oaF5TN3z8lE5FqiyNb6EejVC3lmOaTqNXlCZOhDnpCKrrCnHjPH5T0xlKDEtOKW2x12eRVWnOmaHVIOOUBMPVfZrul++Fg2bFxjqWimBh7ZKHMCRyt3iLa5fYY7dG1kufTRNohHoFdxreNy74BWDt6uXkjDuLCNNf1meXxdlJL0KsQ85d8sj2HAo5uQDVDxzw98bZqU/8JxdZ/+AStxjrPi5wgCrn2t1dyNBFcQTM4tjhDNDx1A6qHntVm2q/bQLN5iszwmL/nf3xp9X/qfX/oJMaaHiRdUhrEAAAAASUVORK5CYII="],"bsDong":["https://uri.amap.com/navigation?to=103.829187,30.041976,%E7%9C%89%E5%B7%9E%E4%B8%9C%E5%9D%A1%20%E4%B8%89%E8%8B%8F%E7%A5%A0%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADsElEQVR42u1aO66kQAw0S9AhR+AmcDEkRuJicJM+AiHBCG9VuRlptcnLVtYOwdMAHeBnuz7uNv/R9bLvuu+6/3PdaWade7XuXL3sw1Z9x6OrO23Ur4J1v+xn179axzhW98NfIz73bWW3xRiMl4NRHgg2Sxz48MO3ek3WV0aEW6TiMmaGv1LF8TYloNzWq+BGv4f3WNLF8RqvGb/UEGaDVxQXgskUB/vj7F29oNuC3h9tQj5S9Qfx6lxYQ3//SYRXn0v9sduqBMSL8uBzirqq4Aq0xv15OAuGkQ8UV6o45rNnMPqFxr7BH9cMbuSLRPxxGdAW/IEEzI7uZmYiGJC6ZcnHMsb/vguMfRN3t8AwmyxNHEzAgZJyqhFkRri7Um4Bix9aTIG7rKaN1NEzjoXqcCGfs64YZZJ8SBNS71Kc8OtRV5AkSs9ExZgkDqoqfDj6vOl2FRdaY614kYbPvcESPnwJnWgsLiTlJeQa8+CVzeGjGALyoVSEt2Lj5OEPPx60RV2hSYhXxYMC32n0LjzThBpin4+t44m7xtY4MvH5yJKqRSTyOCqIk2gXZiaLbhcsGTFWYXkrKafIylNXTEVMThpU+XE+SkuMmKauKE5gaWVk8fXKgsgw6D0NXhn1LoVhbf7c9AyCBS9qGh6sMuRKBYiPVD68TJ5E4JtG75rgVdqWc7hRLR6pOM41De72bUBCwgjdTpFFxch8rIl8bQiqThrktGgXhWUMK09dEWPJebIeH7uOxgk1nEaXsD80Z3iME3NEGX+J6PPwIEHLZjIJ3ZNcOeeJJk/ieeIgBZpGPrvUIaopboVmeeZXU0h2p0KRqtr0LExIHj+oaSiqqUcIbBKTCVGf053kmV9NzZCzzz1GiWJE5CMRXsX+IK15RSpaa0hfFc+zbxBbONzTHNQLNBzhEZ22yqunmfuIyjUgoZmq6nO/cfvIrST7H2pxeSYKkaodNoSgZ31No69cIwZ9Pfmc7CcehHjPNE/EpXkii0uTk9gkPM4YMVgeXWIxTxzkRIw7U2t97HqfCK+0eXA13S47snBTyiV60+h2wivJUIMFZYbIVZ7xSar9Wu0KUtvuH2afRYGJfK01/pjsKanA4piL5pm36zwDDyrF+RLBsIfXLW26led8CSW7nAgfSl91zanXTHGccXDM1B/lFolwsAWDZanyIVdOp+4UWZyXdOHZl1T9wfnuHQNdbh7EWQ1R4Jamrqyd99HpmF27mxolkgKD2XOd9/meP/2u+677c91vzB1+5XZeYFkAAAAASUVORK5CYII="],"bsWater":["https://uri.amap.com/navigation?to=103.863328,30.061843,%E7%9C%89%E5%B7%9E%E4%B8%9C%E5%9D%A1%20%E4%B8%9C%E5%9D%A1%E5%8D%B0%E8%B1%A1%E6%B0%B4%E8%A1%97%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEJ0lEQVR42u1aMY7bQAyko2JLP0E/sT4mQAL0Mekn+wSXWwhiZoYrI0UCBEgRELALx7psIYLkcGaW5n/5afY9+T35Pfnnk28ze7wXb4/3bPaywf14LxW/zHx/nvjH8L8/7G8///ckI1oYwlAVok1+Mg78vJ5bLdfzHHUkVUSzlcPXkTkaFUd7IY6CsCq+zjEymC0ivDMehlocOWr4OdoLEfmVNiJXZjaExcZ5+OYovQ3NlDIi9pGrZxxhIT1oq9naA5WIUDP2kbBuxtv//isf1umDsALw9ueKHLlXY46QsqXjfK4+aoYWAtYNjhBm9tFqflnMqAgrV0TqFOAaHtv0Vh8F6vUWSld1J8tsY2kJHlYTjgPmViWvpkSG6W6mRqQ2AZ4H1uErX0SEtCEmrNAbfYQxy1FECpEPGcjmUGEjKd0YI/VF9rDbEkWYL6KtBkkg6pGkVgxXUDrOIwDFHDWZKyLmoKNA9NGkvJkiwmM2FhTBoOoI0gEKl3EykXs7Z9SULqJR05TU1IuKcGKUJK4ifDFrM2EduM8B4BZIKyz9jfjHjlJsnq3qIlFKj6l7yOvEFChpEyJDsFLfEUzxADdVInIk9mDZcsRpSigQMkwqPTwGr0ML5WNB3WKw0v0SafE1RlEEM+VjQcDsJRoHOUK2yIJomlgRjqfrI1o+ocVVYZQUnLB0HDR/80VEFGCt8RdJaownUQg1Uz703qLgSjd/qI9I7oDjJhWoBks2j4qE7IUQOIDkBRHM0WAEhXQR8Z0PiqTdZJ90G0j2SRhCu6XTsCJARTnSrJUAfIWb0mdUsgn7AW5CgfqIvQXt13Tm4ek4QyE1KOE4/CL7TvoMG7OVDutUXB9Pi2RbvC6ayfPxui7IC9+efgkFoLvqj4ZkhJVMHwnr/AhjC4/Xx/aKoZQQvWlilSCpQbapKySSMHBLuog0hcIlDssx+JBmrWdUfCwuXUHoEum4byQo9rqRsudDBl23aq7GPJqIf5OIw212pdNHT82egLnq3TSWcJrHlHcTe1RYvzAqu0T658L8yKZh5TbyZllUKIyU06TF1VY2pfQZBpfvyPSQQthI8zu2T/JNWO7OcOzw7RGHSNFQwy+hc1cS3rao91lh/Audk7gbG/y+pU2nYWWdipqyZ6qYkSZs3wtKV3WjXBIEY7EhFCsApAuStPnuys2C18U9hBwg9hYURpWuzdhHkniqtUbAo2iNK5c7Xk+4czKQe6+9cfZ+nRSWdzrFd+9A6sXjgoLGVuuLJ/OYTpWHIMcoEu25jS0aKYiN7mrS/bq179P0oaRZS2l+a418O5C8B5M0l5AIi4HXmXQh0mnYvtVZ+gbxEitp3HGoIuUtm18XO5BSfFqHXkMFcovQ+j1syh3IpepShX4xN4hZazbHokM5Ek7Y757/9+T35D+c/AmLeauTN/52tgAAAABJRU5ErkJggg=="],"bsJiu":["https://uri.amap.com/navigation?to=104.595525,28.793485,%E4%BA%94%E7%B2%AE%E6%B6%B2%E9%85%92%E5%8E%82&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADRElEQVR42u1aMQ6jQAx0joKSJ+xP4GNIIPEx8pN9AuUWEb6Z8Uanq+6qk3MKRUQIhTHj8Xgc8z8fzb43fW/66JsuM3u4V3tcVsZ7wuUTH225Vvxim7cf9hfHP76JgW/uT98NkVpBzEdtM384bS36NW3gq43Pa6htQa5ttqHa4kf1G4HjLWQPHPEZYm6M1O/pwCNMr08IXNldC6K30h7IONKePXBiHB/4shpifpXRifYnznJjnKyCZCvtv3/kZhUd11aRYie/vPgcZJXpzZl5MQ4ePxiz1/HENWLcR7CKCD5vxl8GGhGPrzgTtShwXHP2o8QYJx1WdJyhCt5AyQvXSOuZWYUAcd8L+iViFoU/0I/wHIh5yQwVr2JvRH+oC+EDKLEFbwFnmYuzoNnsLEQABHjxAM0NvITcyppx1CAJpZFBDCmmTMEL4DWcbakzPgsgUZwShgPhjReQunMONfTVTGRD0RbJcwkvNaW0UIGgQswgQX4lj49ENtVhch7fHCW5BbUYOXE8VZd8C0tmHgeFa/hRF2K/xHOsFl3ozs0qyri6UIjyB8+Wt95NXJzAM6kPI08To5MTR4qYMbdWKcZ+iXCFbExA5BcRY2o6jJGnt8qYgHqtbpydcwfOumzECzEew0WMQaflHpa9i9mijENaHdHtR0/dgDxOaamoC4HH96JLyTFu0TlZpm+8UIpfg6ee8oVnKUG6b0vwuJMiqQWSe4f3pDl5FbydWoU8ftTUE5CsTupYmRJPjkFzTMy7eWZWYcv3PkMgZlCLGj11Ij2K1IOEXCtlV8iW1xzdNL2vYsLLRrwM3UrkVJTayeIh7W0xAdFhmfYw9nO3fCKbxhvJXBYcfRUXJ+bOeDclkHHWJZcR0i9nSMQtua8icRIbiSo9rrG5pbbg5F9pVpPLefT57RkeaGoeJ6v0acc4LNMkb7LgUrf8WJtYzD0sTvX9UIdn+o0ERDn3g9LjakBStBxGc++AQtuC/+SPA+Osy/Ujtm5V0ios21+buCX9nrPjWVO+h6ztq4r0gYe0Wt4KoC+v8q/EwydkD60yEGXZ5h4k4t8TVOFrVCilS1Hf/4DN8qaVFZeE2hR6gKal3yx//5D0vel/veknyTOF1pkqIeAAAAAASUVORK5CYII="],"bsGuo":["https://uri.amap.com/search?keyword=%E5%8D%97%E6%B2%B1%E9%95%87%E5%A1%98%E5%9D%9D%E5%B1%B1%E6%B0%B4%E6%9E%9C%E9%9B%86%E5%B8%82&city=%E9%87%8D%E5%BA%86&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAELklEQVR42u1aMQ6jQAw0R0HJE/Yn8DEkkPZj5Cf7hJRbRPHNjCG64k46XXOylBRoAxRYXo9nxmv+l79u3ze/b37f/PObTzMb/GXTez6weu6t21wb7m6G1QsL273/sL/9/d83GdHu/vADESEErF6lr08remDL/IpVqog2mx7IjNl8FKxGx8pbHxAWVq/CvCWMaGSiasPWqwgGGxLpOczfeSOygqSMDavNlKPJPW1ErKPnVrrZ2GwxlBCLacJFkJGwjoh1iIjp+d0lH9bph7D6Mld3AF6JlClbbwQTOJ+rjrC5vPnJ3rPM2muHCfpYR3qabNcVoAA6LCLCCtlSHTnv4SlA8MzWYUcHzG2BEdNp+Lt6dSBDJWQk3HV+KEesGQRj16XZimLiUyYvWUTYXJEK9COs4l5RRTFvDZCRLSJ8PZKCvXYQ8A72Iyd7QETMW75+tDdBAf8FRggtgnsvQcDT5QgXsDl+PSD8AO0hKJzoTEjeLuKaDOua+lHQnpWd6X3xOnA97sQ1HVMVzIXEg0iShgAL59ZTMOnqCDuMzE2JcsUmeBAVpxQs+epIogHbDG2nCeZYPS1aEfsv9WA2ZFAPJZGTIFKAUnyFXC+fmhAUsO1QvjrVLFl4E473yFY+fdQtREMlwyM1DRZem7wgz8aC2E1Xlgt3GC2Gy2ewG/XyuVubuCjjqC0cB/bau6wqqXgyrKuCa0rz0UUSBNzotR9e5/k4AzWERGu/bitHokJm+ViQRduRpEBEoBDn1WZBiqQC8yGDqke+96c9cdeJOJCuZuMM7soRhR1EEmneSYRbQ1fsCTlDvZGaTUmFQ/QGZ6UXfv9NhnUR1kpqet4EPDx9cYZHNqzbQVLx4Z3bLEyTIRAdcQzh7mdDb5fOYyOlKqIDHn01Lq2nc4llMYykppWc1eRF/moSpUOGo4gKsbnS8r7JtqgQze98yPCyiVJV1MAvhhe2Q8wvbU3o5K+3VNVsIrwgv5or55fp+tHHcpSd1ThOurzhnFi3E+HYivDhU4z3YqgsIyWhA8mxxCMm/R7yVbxuCgecT7PlKLpp5aDFYlYpd8Ful7ikq6PL46Y0x/7jNjNNza9Rxe7pfAY/goArjlsacZzEAxvvjDnCrtNpoCksRxc8MMDwUKrn00ekb5z0yyAengFuNFZ5b5bjlc7Jj8NaEnsPXa5ZpQyIls4Los8gW5gyPIax1OIkQPZhRulOaJwafEnD6kAdTRP53p9485052QgKV0VFm/V7GJbwhEacgbwdSODBGUJWknYr+fw6aTq5W375dTzfFK1Ic9ghn5qgS9J+EReDdK18b0raR9ITg8ZjnF3HONdouFR8rklSxhxREJHSyRAijoeuHXRqyD3lWeLwfZYoJh6309zP9iBF+c5AGhHuHvSt4TN4jJf7krEffc/5f9/8vvnvb/4EKXqK5uhdOiIAAAAASUVORK5CYII="],"lnTao":["https://uri.amap.com/navigation?to=113.242463,23.113278,%E9%99%B6%E9%99%B6%E5%B1%85%20%E7%AC%AC%E5%8D%81%E7%94%AB%E8%B7%AF%E6%80%BB%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADqElEQVR42u1aMZKjAAwzR0HJE/gJ+RgzZIaPJT/hCZQUDD5Jhr1im+12NJcULCQUeG3Zkkzkjz7P+Nz3ue//vG+LiCaXtXvFvMZja9d89bnuj3wO+cKPHe77Ez/7/NZ9jGPOfOeSeHoEk9s07GP/jD1iCvyQ6RLHFN0bScmTT898RLPFsAeSkvhhMItjb7YZ+cgDqeiXDNZVZxfHBJAgFQgm6kxxWOWD+ODjvrcWWMBl9+oJ8f4YrPChBEyM4/vBqF/pgyygkA6APXDGumKAw1d/9sAH5sfBC4Qw6ts+cYbiYj4GkzgSMDjxuAgBA+OFw95krh2/wyTxwQeA/cYBT/8kFjgRA/2KzTeJfZe6Qrcdo02loi4f6rbEOWJYXeoKNURCheJqWU2TkoIzDsPRiF9NwMc1wIM8sfoVIxqQmdkFH/jfgxPOa01E8hIdiBkyX1364AMtN0IUkSQLB3zHlluxecxz0qiWSWkJEvVdUkS2r9NnfmxEcvHdaZCiiiozDBYkZRps8EFieGAOkhiic5VQxHfLzVBs+u5JKahheCF+KkmreW6Dc45tSHM886rMiJdUG242H3xoQoAnjiJZJFRU6iXSx0qZCz7Yr8R3JaaKl5CmsBenUT5OGj2UtDdINOPJ5UkWXXg7/05Xg7r0x0J8qAObzQ+aDRcbET5QXLxMaXYXXSstrizUMKRVsstjFMmy4Yk1zx/iUlvp88zSHz46CvRDRATQaNcbHxrvud632PDd0lFR+ryT3SsX+10eo0k+NCv2KO23iLLTQ8kyR23mB3vsIb9kuGgK8kHNvsrz9amrLEuUrIq8pHxq0l8iJYzmoCBOaS7jbW/KNGEvpvdgEgfgTGM6anEDaiWqW34Jg3HJBzQsuRRFulzd0AjUpRU+pmtdQ3QrC7ugQeyTnAw+PnWemh+UUKS6XKmxX6kX2+Cj9pwHeQkenCy3ao0dOKrWXPQ5/cRVbESyKmUlXrCfffZRg2Y3KQlRsdB5P2qel+PgEwefvpbo3EfJ/NH86E4jfGjXkQWSWnZqky5Jexr5DGSCtHdYVykp2BD7TEUtRnxw/vq39Sj9IW/umvFe+9ov073WbKURnfT5dmkNQUPFVeh+m+nzep/hVh1N6fOZ8lBJaY3253cqtAkpfKDC0LTkX3V2cUxUIjU/6s0fgsQrDuA8ejH4Z3lBxEytp6x4ooy3Q+ZohXDPcx+cR73vcxkkqrB6vyTvZafP/Pi8f/q573Pf9/v+As62hcH0HQt5AAAAAElFTkSuQmCC"],"lnTaoBeijing":["https://uri.amap.com/navigation?to=113.26976,23.120145,%E9%99%B6%E9%99%B6%E5%B1%85%20%E5%8C%97%E4%BA%AC%E8%B7%AF%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADuElEQVR42u1aMbKbUAwUoaDkCO8m9sWYgRkuZt+EI7h8BWNld4VTZFKky+zEFP7YnwIhrbS7IvKvji2+132v+z+ve0XEkPsxPfG13+atTY85j3zPZ8sH/jnhuh/xd8e/uo5xrJkIofXhNSbu+Wz9jtgQB6J8IliXOJaYnvjoQ+ahfCCipeF/65HPVzSvOBqePQqJR8S8V0STXRwoLgKi8zd8HZPF1azyQXzgxisLA77GraCxNSt8sF+hrlRcv38Y9Ssdr/VAFk50qVgrMzhTSVV/9sBHsFUlm1aw5ar5Yohsmh/NJA6MwLjnGR9U4Iz5mDg/0LRs8MEbxwg80KBGVhjPMNmruJ76zSUfeOJ7dpIToEItF3MQYR2M4XCJgzQKWFDT6rdYhP2CvQ6XvovRwbsXFgDsESGwad2LaY2HTRxHDzx7jUBkRqgATXnz7DGfzajvkoOwpEhExgsuN/JEVphNv8LsRtOaNCs4B5EedFvSximZGZd8oDfxwYvvCh9sucIHu1ka8RKgglkQW9/JfFFN/A2I1yUefPcQPsgYWVcjhwg6MLFvho+UNK/5AWhIGUqkEx8++cjpzdMbb/w9V5lBidCFIOx95iBSQRUITMsgocXQEBG5oxE+ltDMu5oWw6LFMFFgEeyHj67FX3JC3HhnAggNils6DuGDj9C441DXPAcgCPEgeZ+yPC0P3p7l+zw+1pV4ifwrGikuvF1PvMzRjZlZSUmk2RmRkY7aLpnBLiV8kLdXB/51iQkveatBQQ9+GPyomUJttdrMcyjXR2iUEx/0RSmrgqSXqWhG/OpGuVRDhKqc6KZIv7SVTRwSHB99Lh/ubNf8mE8jn1olpaR0TcQneSJJrwbk5OP7VCGRX7F9yXSnp5X9Mn9M+m5xKVpXcnU5DCsYdS6bOKhm15KCHHyiJK0+BiMdlSwpDREBQqnAmewTyUMbPUj9QZxrcYOksANrRxV3q7oqb/1OsMuxHuT2UJjQbLDh7VFuDzlIirIP1xqBZrXRHBS66S6cpaP6RUnkUxvxdqZiuba0g3g7lSFTgbCs+m5e6okMZb+CUcE57XG4GkQNaYikHKCo90s2teGWTvtaicJFgiPjmuKnlT4vSav1mRY32pov3HjuXvpc7zOQS2mShPwSYUYm1mi0P5/K7cEQKf/q2g+WcHd7T6bL39UqSitn4eM9b80qH/WtafWhEHphhv91eh8uuaDdi5LojYBeO1yjeS7tt4RalfR5WVfaTD2M3i/5vn/6ve573Z+v+wkrzp0lxKUJ9QAAAABJRU5ErkJggg=="],"lnTaoZhengjia":["https://uri.amap.com/navigation?to=113.327202,23.131581,%E9%99%B6%E9%99%B6%E5%B1%85%20%E6%AD%A3%E4%BD%B3%E5%B9%BF%E5%9C%BA%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADqUlEQVR42u1aMY7jQAyTz4XLPGF+En/MgAP4Y8lP/ASXLoLoSGp8zTbXHYiLC2OSTDGKRJGSJvKvnkd89333/Z/7jogYsIr7LROvR5uet9xPrvKJHyfs+xV/9/yrfbRjzXyVRWPizO+gCZGvY8ELxrrYscT0ggnnnLnLH+dwjPsZcAqMiWZlx5p1cD5axZyIMDs7oiGGEFL6kv6Ie/A7IzuIj2PBcWkRPwLnhPjt3azwIQcsjKGfL6N8pedYd+Vd+QNpeONKIVX52QMfOPi7TR8EUsyHHNAzF/3RXOwoJDdkKVEgwD7AjukDE87ykYsdlaCGkgEbA2nbI24b+WN0iStk28R/H2QNogIWzWJ2BBz9sbvYAS0FV7SQHQBJSHhhBbkVRvpqIZIF8aWddAUocCU+8BErF3wAC/IHDi6QwB9PQINaZRfHu8SV0A1/3K/Tk0R2YqaJ7X30FSDObEvRe48lCi6zQNJN9eBzHHdllpIJTLmFineTlk8nndizrYiPB6dO3PIcKgt44IN8Di8MZHZ6RjmMCr7l5+akr6TRpdYBdkSTdAkTgGzz4cEQDESBnyo9kItnVeo+OGeifZFEAvyRT7xAhkH3CPE++grCUBTY+QNgD1A5oSGx6IMPSKtQWtooSfjQFbM0l1H9IW0LOcjgUueEIZVBfEy9p2WCc/ZLSrerUheVx1A/rLsPPlR1CN2iRaavVMDJHz48qLSkfEVjQn2GUDMujPQVpa70FQMJZMgI28SDTcrXqO/D018a5A+VS0CSFm148KQa6f89AfEMKXiE2WBUf4wsw0cWsqMgzvJQk5A3a/a3kb5C+BDYoUYo/UHJPhdBjrtPfxdlOMUJQCJGRDRFlG2zT/0hBJA1lLQoRJCBiRm+Bp98RTs45lBJy4pKkynpklZdOh8eREkL6mDX6smulXQiOw7IXIvN3AB2sGvVhyBwirygDCwDffRutRiICkmSVCuRHzWP8rGDY/I+K2fmOukerEjlRvkKiXaWttX0JlbyR6YUY7J9YsPnu2oN4iNqZEAmqTmnUz/xUelVdlzdt+rvsl/iU3/o2oI4L6qhq/sl1/xjcZvXnmws5KtoUco3rOrzqwCkoFKzWpOQLKcY1ef9PkOoS8L+bimtnqp86vPrvk/vt/PLueqPh3Z43ZPRxZi160S2GKYuTozmnNG7bwopDpr7pFCrxew+nORHzaOq9OB4qo9DjO77lKxtFyCyPFOXsIz443v/9Lvvu+/nvt8Mso8E/2CfMQAAAABJRU5ErkJggg=="],"lnZaiyang":["https://uri.amap.com/navigation?to=116.650164,23.666093,%E8%BD%BD%E9%98%B3%E8%8C%B6%E9%A6%86%20%E7%89%8C%E5%9D%8A%E8%A1%97%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADqElEQVR42u2aTY7iUAyEzbDIkiPkJnAxJJByMbhJjsAyiyie+spp1BrNoncja8giSshbPOOfqrJf5I+ue3zWfdb9n+teEXHQU5xPUy7n032MOOXsp3zo46B1v+Jn179ahx23zGdZdJy15zXycdLr83XVTcZ2seMaw/MV43LJnAMvLAdZpNttTj60suOq3cuOgWhb4rSGLRoa2qEYWsf6EX/EJZUfnewgP3QLvODX4VEpbtv65IcdcB3tlD9vjeqVLwWXrpvyA8+oDI9xqZCq+twjP6JSXE+Ldo8DptnBhT/GJnbUf3+c96w4KdkP2MEHgWEj/GD30/xl1jQnYIgxFIBjm7hSGmxBVjikgEDcUyV3E0PpElfiUvz3csDKxlcXqFE4yGsjfhXKDwXSTk7wx5nKtQk/eGqTH9AochqWS+VKp4vMkjFPaGOTuFr327OcUiCCUwLG2MYfSA9TEsiJdi8QMQ6WJtmXdIgrVdatoDwwYf2CRWLtAjlpwxMRHEmKowcnA8Y3ROyD54UazgU8k5YjfH2b1UbXCisepcrX0ZhCNIVpY5t6BX4ItjepcuEgulbRJJl7j6VTnksPPkJxFbolT0VJHohb/dbGHxOuWKvvM0AMZZG4IyCigtwnP65W5aMrsAOJ3VfnZP/Qhu9m6Y9pNhjylMW5sG1oE1dQxDAYWqnTKtnBEJrSh7e/CVWVYcpXugLbH23yPClLzunZ+tx9BlHdfGvEPvpcBWpDi9PaXbBoeAN9J/1h2H7FNyi3EqFt3ahe0RaZl8IKEkJgSAU2NvbRg964eTuliozHFdbnCJM2/rjBpTJLazzp9oAfft17jF34FdQqq4votoM7QFsZ0wfPj1Yd6SSxCWQFcHLFojb+SLND7R4U371AflSs9emXuH8FTGwByaJrhcyNc/Wv2uBHYfca3j157v5uQaDLV6N+ifV5mCcqzKw/uNW8to0dqMAY6+a6Wx05HLU1wg+Hj9tUzJ1VuYQfO5wYXYY+drh3eGAydXEZ5hyAwbBRn4GeW+52jJaCdQSAkUG1HdroKPMr8cR7ePcBIjLCQZhce81rTbI8+L/l3nSvPtyx1fyc2uQhoTN+g27RXuykz+s8A804+leeFJ6LX5nLHxvNz82vilq5fwW1ssJ1/6rVOZljVamv8z6T54PhmUgrO26zD8ZwCo6itZ9xyK1Pvaq5QTorslrtpEYZ6HFIp/M+zoo6f1WnYwwizAfbnC/5nD/9rPus+/u63/H0jFIA+46sAAAAAElFTkSuQmCC"],"lnZhenlong":["https://uri.amap.com/search?keyword=%E9%95%87%E9%9A%86%E8%8D%94%E6%9E%9D%E4%BA%A4%E6%98%93%E4%B8%AD%E5%BF%83&city=%E6%83%A0%E5%B7%9E&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADtUlEQVR42u1aO46kQAw1S0DIEeomzcWQQOqLNTepIxBWgPD4PVdPMhtMtnraJkDNLgEe2+9jl/mvrt0+733e+z/fO81s8Kf7y1b8cm9ma8EjbmZTvPfHfnf9q/cQx+Z+nFbiYfSI4zK/57ghLD8iLJU4VpuOc6y2uNfpNe/Fb9tqs9krA9SKA0nZ3CxSMb36f5ZJLY7oj2ZZTdEQr0hFpCcyoxQH+sOvwmBsiceJGPCaryLVH8Crc0UN/bwJ4RWvc6sTMtMetvkbhllSic8yuDtWdkpbkk7c7THv+EUq0qirgq8v9gjiY1KAUh2vAoZl4lgBS1sN9kt6L/HhzyizuDkBWaU/AmPBgw+L4nrFrS29PwKG56dMHPG3D3it7JTgQYLvCjJMwaJTVxBUO1qDBD4GaM1PlNkFhTJWFf6IQgpYKgCoggojfAF8oa/QJDJ1hWD6h0Plplg8IjYpvKKgupAPBw8Sr5CZUPBxbSr5QF0FVHniLkXWcPLxArGMOvoK5eMQi4HAxsxEWBNaHBGp9Hkoj/jm4HOIxQhhq1AjpQ0dvqqO/3ByBTgvQQtWEBKxRoCr6fA5VS79YMO/QbIbhg0gQx1dQiMbH46uAF5R9LJnKuKQ4Q9QIND2oEIJxdiIV/QkQvoqNfpYvydA9raCK/lDBXeDMOA6agbThybwUegP1+EPTBLoB8EfkzMVM6gc/UFjojP3QT4SrwbkY4Ba5wyFqkUmDnpYDBCd/pzTBcitmuZWBq+opTB4C9YIHmzJg/DsUvoq7WukAgN2iMUbwx943UQuGX3FGQ+9Bqw5TMjWR9T4JeMHIa3CQlHgQqHQHk53Kq29uFA+LFkco5K9dFMIjr+7rdLgwWZ9nJCjK5oQ7qPoo1ynru7o89S28IN9upD+Y9PZRwGlntxHcVsAWlw5gzc2jhAPgvMo2XmREZM/Hjp4Bd1u3BZwRA3xzhEcqMMWoXlib5JIytVl401ahHFHlEp8jhZP9oPNxfJ5OnLGeJkOD+Y09EZP5+oc+cA6hLSoM4fjL9ZQI3W8N2w1e0ZH74LUmYC05gdn8EYTojOn9uwKLg/49ViCoMLChHD4o7Sv5VkS6N3vQw2cOLgU7uJ0DAQuN2xYnXNlAApU8ud5noGi1/PGkz9J5UI6kedLOCC5OJ02juUwvypK86t+TqayT9rCc2RvJsmC0zrvQy+eepegNeQOV2dvwP5473EGHvrpkxNzoTlDnvfZUqhTacWHc12444VVxtd+zp9+3vu89/f3vgDTuHkamg2KlwAAAABJRU5ErkJggg=="],"lnChengwei":["https://uri.amap.com/navigation?to=109.223059,19.702399,%E6%88%90%E4%BC%9F%E6%B5%B7%E9%B2%9C%E9%A6%86&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADOklEQVR42u1aMY6lUAwLS/FKjsBN4GJIIHExuAlHoHwFIms7MM0WO9Uqs/oUiD9QhOA4djLmfz+qfR76PPSjHzrNrDmnvrhf5rsvPX/yxoQ7Nnv9Zd84/vFDjG923xG938ZIu6uvI16hmk297qYNfLKyn+1Rx3M+mGJeWW8DAkfukwcOgAAllxX9FEoG5D5/4Ex2c7bOP/W+Ga6Al+SBE+PuCByn2hDeI674AZJj/GWV/Y9TblaJYz186y6iHQABtSjtD2emhQq5ZHpoJA7UZbm71cuWO+PlRjWW4HEUJ9Nu4na8QuKMt1GXfnc4IcWHWhEa6YrOmrtz1oGJHUHmYBWgncUJVlkduM+bcV+icxIWh42IGafZCwO3MXlxDl00zZ4KxV5aF7948s4J4ia88QrrgVdA52TT9C01xiPjoEMpLfDLRonIuzW5VmFJgkHUdhj4Toy7vkLm4kR2hy7ECVPc8hUWM2pbvFFmHnfJQUS/PIELIK88T5xxU3uvg9E+ABsoU6NWiU+RueUzxaRwnRA9IY/OCfiklrWAyh2G7Wk7IhSkHYy+JdcqbDvCC9AOB3RTaUmo59bj0XEK5WA4oIHhNvoAiaFCPCPmXo65NuF7JpNqKckxLlsvOnyl+JPx5CKL3r495Cb8YcI1ODE3VOSA5qjLkCkNQWOo1dwjONP4hGYZYpZ1KahInqduQKRDwLunyezl96lV6J3jZTJDxYgNTmvp7S9eBb/kZhUWouqS7ZNdiHleySqQ50PmBrQGvKs8J09kdLR8vEJuOgQTfk361ehLTPdpljPrcQ3xUYMECJXWxJl+CBaT30/sgFSXQYyUtZyrMPpW8Ek8V+kj2RKzd9hmGuinYDOPmbW3euWg+lEbe6HsdCh3LOOppil2jIFQajpcghNViCJzMY3gnXrMHNU4f01rLeoSyc6vDgV0oUTDFW0kpBjB6J58BzRz8CYvpGktm9I55cZ4bJbbQwZfu7YYs1CKlx+wWdZ4VmQeqxT8TE6H74K2SIpzjV+e/dti+Xf5FOX0atF21D65pbXUDujZLLvE7P5Y0ENTodzLK7GK1mzPIryOsVluj9zq8PO/Rp+H/ueHfgOcw4X93JuUqgAAAABJRU5ErkJggg=="],"lnGanZhu":["https://uri.amap.com/navigation?to=113.076802,22.800942,%E9%BE%99%E6%B1%9F%E7%94%98%E7%AB%B9%E6%BB%A9%E5%8E%86%E5%8F%B2%E5%B1%95%E7%A4%BA%E9%A6%86&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEH0lEQVR42u1aO67bQAyk4kKlj6CbyBczIAO6mH2TPcIrtzDEzGeVpEiAIE1AwCoE21JhgsvhzJCRf3n1+Lz5efPz5p/f/IqIKd9LX6/vmF9fWyZubc58RA/8hmvL/i3+9vq/bzIihoDoGMLS8RNii0sLBpjH9b3olVIR3ZmZ+zIf1z3ziEsiZTvSF/clkKMlppIR4RMT1W+5N4S1Zdx46ta6ESEza2ytT/iqEHCNU1cvIkEBTtjEKPgpn3jAKNv8yop1RKxjHb1+f6uHdbrwx/tNBw6AlzyE+IqnrCjjfK060oFD73nE/MQNCJdE73Qx+WmpiFAphGu22bjxq0pIyKASqnfqmpKCY7bxrF3Ya5MB4iJGANFr5QjpmQ920zWA44n0dML1/CRxQJTNjaoU1pEasJuGmlIQx9WKEMdKHlGPBS26IT3IB29uqWQPOoS9XIe9tDRnuIoAoY4IeIQ59Vqw12tWQ4ZZN8SxWEiocMhUzfBK5oh9FYXDYHZWD/Bvsj5Ctp71cqQuhByhH6H3NIbQxBmI6E0qsFaO0rxOkAZpxABJUo3jEeXqCMF0aiHBg1KWSgoOnKOsx1QZDKoniXB9kjRHUqgCl6HKq3GGB+mC4OFtfQ7MvvzEulavw4LxvKjF2VxFHBiM+ZDtk1e5HFn2kWKL0jkOMe6ZqBflOqycBHwUhztYTCBAqX6kp2xP1XIUNwo7pWIimFvx4eh1uilg4fX6EVGg/4hD6REVStpec0E1IdpNSbEI+oB190FS11FM1ZwT8QOxUlmONhtWOQ6SgtU4QxCpg4R0Bwt3P5L38C7KGVxHBADOJgQUIne+eXJRjtfR4zaEy86XfGVTWkSK6ukjOcLSEKKrm9DbTr7VUzVkoGhYybPlcfPo0dhq9IfUj0r6dUMLySrxMbsb8Kwr6qlyFg6pkKX5bqsO6aEKZN4qdlhWisvFTj45g4JJSdp6Tr7pqvAgqJSQqOE98EzaPq4VEefJmotT4t0ND04ZcXyuh3V5Ap4my5uS0kyPBHgF/TqetcyxwDBGR+R1wz4+quWIc/GvGMKOwI2w9hQysJiiF9zQmF/Wqw/SHsrXM0Bw1oLTFm0xeOSyN42S3WaDc5fVaxr1mKo8bu0z0DTxbGwMKB48evWc/IN6VWaDYU7GlnJ0rcgZAAUqHM0qj3AwdBeYLUBfHgU17OFJP/69oOApi/U0vwtOWwalC3VTatjRlLRAM+Ktt3MSNO00lvhln+H0gqLgXpD//UUDClNxT/umcwWq3u7Wpm0Miz0WkwbNWdQL8n6dh7HAurAX5E0ToV457j0i4u6CVxlEEiT2zn2uihFp5v9YlJRz2kd3NaTZs+IusUcQdFfZay9jNrZGyb2giDES1zbQbjwXmGt0WbMfffb8P29+3vz3N78D4kygBv6drm8AAAAASUVORK5CYII="],"lnHengshui":["https://uri.amap.com/search?keyword=%E5%B4%96%E9%97%A8%E9%95%87%E6%A8%AA%E6%B0%B4%E6%9D%91&city=%E6%B1%9F%E9%97%A8&view=map&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADL0lEQVR42u1aMY7bQBAbx4VKP2F/Yn1MgAX4Y/ZP9gkutzA0ITnSBUmTVAETeAudcFZBjbkcctaRv18jPg99HvqnH3pFxOkVbdri1qdnvmOcXktMiQvWLce3+IP1lx8i8Fvm83WuN5kece7Tdnm3EbE0fWoLHNUF8B6zXiHfLR+XtY0rgOOrMAcuguCCdc4A5ogryu4PnBW/EjMWKg6+jDndgYsg96J3lf16AdtFGmuOS1WWhrL/evFWlVprmx6XLDkMlh1UOTTTliq9bk8kdS2oypRFH2+qzACJEgvuGoC78BKUG9+KAzP+Uv+IVLtxJvqNe9W6c7L3gCWqLvWlQw4XaSKkxVrHqSBQb3oVinkX3ImvMDnLIYo9yHG6KjZ6vIIwPw9FN5ZDsUSk1pYcMzyXrAvew5njAIndmPCEkZKRE98GSohG6s1xmZOQHKLiTXVGxeEOw5kqa5OYq3OOa2kJ0M/4n2rvq+Nd0geWoOKbrDibPwXF2x0C8x55okFG1qaWP3gnw2LcgMCSexctFDwBnOqoDevsDu9ZGWJmYn4cH5QwWlMl5AlJ73v5RLKEruWwLr6bcxLRIeFKQHvZZ/vNGV+RR9xYCHyPQdbAdy/VARJdiOEnlZ2JGfQx1vEfQwlUV5o4V5pQGL05d07tRtB7DeX96pecZFlHN2zJIzmg2MLMfVkOwHwgNDi1oh1MuZZRYZnuy5rj99qI5VA0TVGj5+wwn9aqQm6QKheNVDiUwN2gow3rILHQX2m4suxtZ/5ZaYxVBVmtK33CZMXXVAgmxtuP79xAsXtZFyXmcubmcqg68wBFEzlJ+CDbrQdC1SXPVXYNJdh2Ogf7ke4tn/myvK1CP10Lp0IwMd4cL0bMNc7azyYgh8V7Z6qI46kZLTtOJf+txuXp7MfzuY8iuC8rsFUWsh56alFLKCOp87egdWFOjgj7MyCdnfTKQtSSaR/jup8s14S5ztrUNGUWzb1KnXNS+nolIEYKpXxvqgg4qEKQNYILjiceTEX2wLNA9mI7JVwW0TosHz89CI7zoYTsPZyBUtuHv6qEStwEvLq9fr6S7jr++UHS56H/9aHvPmNSI80eieoAAAAASUVORK5CYII="],"lnRenmin":["https://uri.amap.com/navigation?to=113.264382,23.127178,%E5%B9%BF%E5%B7%9E%E5%B8%82%E4%BA%BA%E6%B0%91%E5%85%AC%E5%9B%AD&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADoUlEQVR42u1aMbLiUAwzm+KVHCE3CRfLTDLDxeAm7wgpUzDxSnJgi21+t6NZKBgCKZ6xZclyIn/0WuN73/e+//O+LSIu25Bxy3VsxzWTl32P62vMB35suO9X/Oz1r+5jHEvmM+8dZ14YDD49tznw3cq3TJc45mg8c+PpkQomoPKhiGJ0iuPzhqT0PK7rGDeGYBdHjLhYenvoW4AkHwjGKh/ExzbjuCip/YZLZWafIkYrfKhfzayhv9+M+pVe6Lv7xGp6Ih8xXVeePvunP3vUFf72uZCCukICjjh72B4xuNQVCKP9AckRQ3/zIJJyVGYs8oGSuoDKeUVAMA5c7sLMcb2nEz548ElChAcnuncwu+DSbfhjFGG0B+M4BIhNScnSKi75WCVEIK0UUcwjU0GQzET84MQf1LYACU4/IY6okkKtpRE+NiYA+cB/D1SARDogHmetPTejfIzS6NQlADsKqViDYpF0MqYRPsh5l3wFByelAhC/vogPnzgwALKGgPOl12R4joKFeKO6CuKD1dQpcHtFFLF44WPojepQzZcE3lPihLpdcitt8iEql88AqatpFkMhfwA+fPhcJRVj4Vyy8cFg+AmxZTeqK5WUXBISH0oK8vdgvzLCh/qVMM3edGgA1EwCyR7Cvtn8kdV31aWW3s6ZfbaZa+/VXndKq506kZmhOJGRYoNzMR3+e3mggsbpkJ4K3oY/xHkD3QWoXOJD5mhQMQo4aaN3P8XV3xYcQ6APlz4+HELQmcV5rCtOgQNN91CtjT5zVFM+aISWTpwUETlenpbVfN45enQZPWfzlYw3mgeXLn0l4lPf5em7vDm++dQVvaqhayovd/oUvTMH97uRX7ILEG9gcwo8Td7dCB+0RTTDyr9KoELMzqEwyjnxms+L8+iL7lqunXav0z6K6KYRWn6iKJArzpc832hOfK4zLynfJ7RhOyTZNydftBotFzfBoXBXFrT/uG0280dNGNnVoKQT8/nZJUw+PvXbW2/caYrAuTqnOBlSNlDz6bviPKoROVl03jWpd3rXNn1XHihBwpY7CRrcq13SbD7XvjaqaWlf21RcQLzVfP7en5ehG6Ly0CMZZTR2q+d9kpaPtv9LbdjOJbrRfP6xRZiAo76u05/PnHg9txTsTRQnUTL+UouqxYkHaSXSywW6ZcFxDa1fn+X5Gj0PV9vmrEcySo2IP3x8avUrCsN6BEDbZplYmNmJDyf++D5/+r3ve9/f9/0GieRbjJtOzAgAAAAASUVORK5CYII="],"lnXiangshan":["https://uri.amap.com/navigation?to=110.294442,25.2666,%E8%B1%A1%E9%BC%BB%E5%B1%B1%E6%99%AF%E5%8C%BA%20%E4%B8%89%E8%8A%B1%E9%85%92%E7%AA%96&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADs0lEQVR42u1aS67bQAzTqxde5gi+iX0xAzaQizk3mSNk6YURlaQmRYGiwNsVRJNFkM8sLEgiRWoiv/Xa43Puc+7/PPeMiK/MdsaNPz1jGo8bvi7PdcoDf4449yO+9/pX5xjHlvnIfToj1hhfMTQFeH4hQPyR6RIHnv7x3BoefGixKCy8MT0Nn5AepziGZDWp1qZzRgix4NNoF8eW+IJ88FXpYRxW+VAhDdXiJ+tqfN3uOT4Uh1F/EK+ATcjCn29GeJUdbfMVAlpV2KbfGEL1jEd/gD+qhsga+BF9zrbfxR+TTRx80gsohWcG2l7Fg6NIRBG59HkTBebB7kaLkwfvDTm6vwHApq5mhsBCAg8OoMAQhq1TiAxd8ArYxAQsKK6Y2exEWzZJw5jiM18N6IVq9mwiQzQJSorwBTK8NxfcVUkhH3NsrRridbvIKWDEI3z6Y2MIHD+YmUPUgdjOWfng4OVSV0n+6M2uOZFKhHNidEZ06XMRHx78nqwmQq5YQ5wyNCf+QCpKOB3gQY0kJQ+PLqs85ivC6/Qe3osWmYq1onSJA9iEaYQ0AYwlGZ5CYPaHE3+kCmkgaA1kP5AhFS6o48J8hfTY6EE9eGomJH802Q5EYMKwTX+UALw4S6muss9X4HNhsRFecRpJ9UfpD06HCiE0CNvwoKi8jJ7Sg4Rh9Xka8Tna4FFkeIWmQ4y/wjAA8sMHdyXDabzN/PpiPkjqmq+UDxf+gHoK8mBp8d4fsuXaryMe/AHI3UMzCIqLPMiuIAXSIbXRH7JxZSr2QQSZWUXq6eT7kLa5I5CVmN1nEA+SEZ3yQVgaSgpWx3f+EDdek818RbySlbgiM7XREYszjrDhD1olcWMhdT0YSgU9lJSu9fETOV8JXkPTuvSHLFGZDTY6SvkoR05jyimFqz1O9jcT/VFbwTKxri5pqRGDQObTH+cvv4SmIlQg0qP9h0zF9PHhtPoQIzIs6KhLKzXta5uPL0pvvb23gtRRlOvaRS+1ijfpD7rsTWYcM0PzJ6U/OO+Gj46qsVZUrrfoY6PMn81obq+pisYCPsls0ATPuwFGfjvVLBIAzgst16L2zuU9+Ojz2tcCY5eaGKUHh/cKx0ifR+1ra0n43ppPqWWnkz7fqiE029b2phBY0sNqz9n9Es7oj9/0+R4l3J3ioPSghNJbRyk6vTKxnO4tlU+tjaduwdUduYX/Ot2Hk7eup+cVAO7aFs2J4eTDCWhrE7LUNY29Lpmc4XO/5HP/9HPuc+4v534CWNCCvcdETgQAAAAASUVORK5CYII="],"bjfirst":["https://uri.amap.com/navigation?to=114.352062,34.794083,%E7%AC%AC%E4%B8%80%E6%A5%BC%20%E5%AF%BA%E5%90%8E%E8%A1%97%E6%80%BB%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADoElEQVR42u1aMZLjMAxjzoVKP0E/sT/mGWfGH9v8RE9I6SITHQDK22yz3Q3mkkKXW7sQQ4EEQEX/1ecen/c+7/2f7z0j4vacevmKrZ43/vnx3Grnf7FEFLz3J373+VfvMY4dG0dE5R1RY2UI7/kVDCvwoHeXOLYoDyQFWZia8lG+5juCianhb1Gd4sDu49Zfca7PvZ3LfA8utdjFgY2vWpAZ5QPLq1rlg/gAzvUBPvZegA+kojMOI3yoXm08Qz8Xo3qVn6NheVXiA0nB93OJianI+myBD7SJeUBDDSMWtA6UYdRdnTCXc4UsIB9ABRfsPlalh5h5x95szlVDFnCabqxNqFLMRzAfe0Mcm00+9LPjDDEEZea8sYYxDoBkd8EHup+4FPCxjaZOiOOZ+vnefOIoWa+SWqFUKQQ1FjEtmzj425Pv7qi2c0+kEOzsiHcbvrtxz6i7QEUDyepNh6v0PGE29Uq7xwIicjShApmZmhi8VRwD2J27R9HCuVrmg9DQ4tPPgYUgDMAJea7uFf1DsQXJu1E/B5LJqoJ6cFECGNvtwke3OVf4FyDh4YIePFKpiwOzGRrpWmCaBaonJQllgZkBLzGqu9NFRLDxorB4pIKURD3eh++qbVPX0vc5BPGq9KgC2+BDEFcfBD4Ie6nyBzMTPvig9ODhopiqCqaIZC15zCYb/THsnXPNyiUpSElLj/HxDCN85M/+NYg6nawjaWMmysZnEAyub5Ho5qIHRvxKRERiSk39HK3j6EneffSH/Hb1PDkny8BHo4Ft5CeidUjckq1TGZKNhGwgckcj3ydYciWmBj62kJV4Gp0r+SXUGjSmRUnEUM41Jwg+/u7emIVaxgBqZ0RHl0bMBzb9XPnQ8IBL2ot03puT395fdBFZY3nCOC0oY0YFIhz0Sm30h6ZQSdljzqEUKTs1uw8+BOfs5y8Z7BRTcoBUvmz0BwWHpoJp/qhehfT5lly+29QrWVeyEnPg8d0H9aA75UOi8MjWkdQqda3RfPBSHbzeoG+CeFqJj+dupKMyKeTostrP9fJ3s9H7zKMegnNOaaXPxeCVKCcdlWb1MtjItwo8rPR5zs8jvRE2jBwjyF600ue67zOKlqpUHqm04Hz0+XVPhjP/lv6Vhs+RMtenD444eHvs+75PikLKw3s1u39FI7Rqrpa7fyc+fM5V3odjyc2N57w2LtPdZx416hVTkZR9SX0uu3fvVvd9PvdPP+993vvx3l/jIX3PuVThkQAAAABJRU5ErkJggg=="],"bjfirst-senlin":["https://uri.amap.com/navigation?to=114.267022,34.797445,%E7%AC%AC%E4%B8%80%E6%A5%BC%20%E6%A3%AE%E6%9E%97%E5%8D%8A%E5%B2%9B%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAATEAAAExAQAAAAA8HqjFAAADrElEQVR42u1aO66jQBBsloDQR5ibmIsh2ZIvZt+EIxASIHqrqodktcHLVqU1AQI8wbT7U9XVE/mj6xnfdd91/+e6LSIGPMX99krcni3iluvOp3zjxwnrfsXPrn+1jnY8Mj/5WvE00rYj8n2DgZ9twQ0fXOxYYvrAhH3GnuWPfdge606nwJhoVnYsbY94VLTJhJjz2SZDO5ALS+z6OGxj2WHlD+YHbtju0fQ6vSvFYZtTfsgBS5NT/rwZ1StdNGaWU3BDGUYFniukqj575Afxo6FUHeUe7n4FiDzlj2ZiB/776eSeT77TmB3+WPnaAIY2+UEoD0C5rolmCQz5jfgx2sQV//YADt5vHdT3GbeJAZcnwdCl7uJvhwOwexSoE3HFQAo8Ad7DiF/BHzOgA4F00DOgJLwhPxa+Li44yJz+pIhhMV9A4I3fylE+cYW6K3+wVHH3WbF2Xmjvw6/ggIMsVym+sO6SIqqQ9ZLmwa+UECAnQZ44EgILNVrlvo0dneBuVXwT1Rb1ij5CutjkB2PoRGLTGCB7MLurHRGev4z4lTh6OeCuTIEXCkTE6l34LnsmhA8hkCHVlCTAlGcgcYz6qBW0FhvH7jP5RJ1B7uGC0Sc/OllkLpTiEGwFaeBFIF3qVZcYkOx3fWXal5Ll03+ocWJwwRViI+zP2Q8mGaOYr4cdI6MJECjVisBHqSQEHUWyfPCjCFWX4OiKVwpEpvTpo9SLhwQS8SuRXiGJfrDhV4yhubICL5R2d+b51B01ri79x1FSoqBc7hGUMz/SSfcRbBe/kn5VYEgODGwcjPoP7JkJQVaVYij1RPeo13XBj1G9eLABpPBGfwA/9rKDnbpNXHXg6znd1FFJyVIB8OEllKnYeoy9KSQEUiopbPTRqfdBOjVL1VkhVZmiWYINfhwdtimQTOyoiB9JxthE423yg234EVV3a+JZFJFMy4dfXYKueiaNPrKcEn1e61N3pSlUkw5/cHJLRY4GnFb4cclUqlIP4kdKkaum0AbP1zrPMFBK1MiA+pXAsIujLnlepHfQ8Jl1d7j0XZEsn/5D5zJQbZ9RxZfTm2v+sXjNaxlSNfhn8d00/wiv/jxq6lEiVg2lQBbZVln153WegbCNG+LqQSi/hlJG/XmdLylRMUu/0skfpov0K6tzMhH7fDWyOu+jee3UjwU4nb+SBspTcCxaNcxhmC1e5+Ektb9WHWWooS0nbDUO8TrvIx3uSgj15yX32pwv+Z4//a77rvv7ut9OFIjhhJSEVAAAAABJRU5ErkJggg=="],"bjfirst-xihu":["https://uri.amap.com/navigation?to=114.273651,34.811781,%E7%AC%AC%E4%B8%80%E6%A5%BC%20%E8%A5%BF%E6%B9%96%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADNklEQVR42u1aMZKcQBBrTDAhT+Any8eogio+xv5knkBIsLVtScPe+ZzYkUvnWgKK4wiaRq2Wujfyz8cZ74feD33rh46I6I45Sh59zeew1bIPmTHhHo4lzx/xF8c/foiBL5l3nOIWSz27Y6nR5SPKHvOo/9oGjmTfcx3PLldcHYoeyb4hcHwK88ARH6CCmIGNCgxt+ADD4xsEDmycgEoCILj3JLKndA+cGAdUynX1GHFC3Xa8ssZ4Y5URePn95M0qOogXMGGSUJB7oeSDM30xfsaQlSjRrVF1ebaTc8YJZaaYMTdCiehJLSu/gnHGwX/3Q6+wVXAJIr3pFXBPPdS3OMeY1HuQdnVOBq4GFGqpxsUpGmnUNx19QrBkvfqRccaJDQmqDiLrZO5Rl0lG36p55xzR6JHnfSCrgBOlANSA9Aq2gfdVgkrECDHbM88ozuewRknzlr9ThYtV0HaqPsBLuhgX53p5iKTSIlSCrKLi9MZ4kARlfiQRZ8otSfG+endOUV+L/uKX6Ws/8tUqIpTc0egLXwT9KD8+gLVWIes1i4zi3FKaqxD8cTNv+QFkAyUvBySf/Ax/rdLomt5eDqh8+lDrwHu2SsK79f2Zfv/SL948njT4ETT4Kdsss/wxa/ENHFqKHoJdCHWpKx53mVFnOpSY/TRsa7R+Obm7fHA2vVo2uznRECn3XZMB3nSoZEeoFWUT5QC6ol+cZS1Ybx01FbqUucwyC9a8ONtI5abJBCINwpsvE9ZahdM3MQj9ZQETcsyMmDv/8QQns4AK8aKSlFZB7nvzSZYcUGuVQZSEpIvMRfEOvJK9RyH7NXhTt5/H09wBkUY0YeZUaJOJY3Fqn2LugFChKM61cUkzP10DvzGrbOozVaCWMNRgXyTjHTi75CC3w7RzBySJqKmQcwO6MC5jzJGKHNA1wbVWh6+NBINsyS75yy7LfQckhRIEyKzp29j2Qu4jOOJZryDPqfFEyBCZ74CK9oNaoDDt/LPK5cfkHvih9U+biqeKE3KLm7hY7APX7qRcTTMpAx5hbZbbPnkjNtouP9vMXCbubm3d2u9VLiMhE/f6/UHu7pvl9w+S3g/9rw/9BGNVmIy+/m0+AAAAAElFTkSuQmCC"],"bjzheng":["https://uri.amap.com/navigation?to=114.332623,34.800655,%E8%A5%BF%E9%97%A8%E9%83%91%E7%BE%8A%E5%8F%8C%E8%82%A0%20%E5%A4%A7%E6%A2%81%E8%B7%AF%E5%BA%97&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAUUAAAFFAQAAAABTD8LwAAAEIklEQVR42u1aMY7bQBAbR8WWeoJ+In1MgAXoY/JP9gkuVRjakJx1LkUCHNIEBKxClowtNJgZksPdaN+8zvis/Kz8rPz7ymdE3Nre8mmOe2uP51CD1xnji7/3dv6I717/dyUjYgiIpxx8xW0651ijtOca5zy+Ji2xighf/8A35+1APso1In03vAZyNMXNNCLU2op8tL0qZYH0RLusI7rGjU8r/h33WlrbXCNKKGCZsXECiXo0dM+BZgJkOPYRsQ4Fx/T86eaHdboQlnANCBeTOupc+HQRzIXzXn2UxfVA4wAPNr7mE4HixVeziGJKXGPj6DVbaEEw2UJ2VbcTGYR1QLhj3BtKb+jVeCBR5+KXo3LFQDYVrwr17oiNiZohIYTtVjlCcaGF+OH6emAE26qQioAWrTZJCKuIJunTQrlwEg+gTxsZ9hUAvEyZWR9VQsFEpYocMWXsHuKf0EIB2mGdUpF/MBiBmwQ4+Qho4cZHU9bVAtQj91SCXCUpTdJ6KD0zFTRkC4GUVH+aIQThkcEUO103VPERJTYjGupJci0cZJE8DbLNTdcBqZEU9gzZtArhcG2TuNaOjzI9ZCHcxEzsnil1HanIbpoQCwG4VX8ckugzqLde0t61WfYRak2Srqs5sJCAIiXsw03XQdJhFgqJO+rsKtmtbIXcLUOf4aSxIFJKApo7hHdJ56a90UdFpskRylbX3jkfMW/iKLM+kuxJB+jKv+kPZUehHO2m8pB/ysl1YIVtk6yhptikGQ47hq3k0ARpGXQMgdC3TQkPs2FEoiLB9fKUX7c3Tkqdf/18BvURx3DcZAjp9Yq1r3HzgjjDsnvKr4KL1AzZTPfqN8OyjyhXc0OJEK4hibHJOfbTDGkx8EbLMQlXYkiC765EuVUdM1PlqcpskPZBjijp0uc3i0geowwhud3cG+N/fE0BbqhUxT3y72lDZgsVbblwEyn8PNXQ5MCJj+6qwto5yK4EwWaIdd3E5yZSp6Ij+6hVca2dp8rMdC+oSXHLvqsCvOwtR+eEDlDukMfYp9mSG83c6PPLUUgayHKM9BlGKaP1PQ/azUdiHGqfVWNfDWEEqFcMW+3Qm06+EG6OSIzgHgsV9xf0NTeGpa6rkthAuF1UFOQo7iRtkx0fpWZ4W45vXVe/9LifZiA+ExnmPki8FV4/tlXPeXT0GWgDkU3l++j0yZLnaZA3P58hLR9uKnNbYlMcIb8k470MI9KQdBG45TOw4HTSKaW4nV8nJ2GvuUGxaMOcAyABDw2mkaI5nt2q2rVUCDL2Q8eErjD0gvJ83ZpfnynjrqXQWzZk8UPv6OcynpH6IOI3FX6vphGtXQDd3ucZ8gyknOObYx8J1wQF70O38rkku/1yRKzTSKGzCzr5zVN1Gsipx5slH33O+X9Wflb++8qfzFCL8S+R8JkAAAAASUVORK5CYII="],"bjgulou":["https://uri.amap.com/navigation?to=114.355979,34.794034,%E9%BC%93%E6%A5%BC%E5%A4%9C%E5%B8%82&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADLUlEQVR42u1aS66bQBBswmKWHIGb4ItZAomL8W4yR/ByFsiTqmqc6K2SVVSOzMLChkXTrqlPD9H/fLT43PS56a1vekTE0LeIWz/n/px49rjPDR+4EmtvP+Ivjn98Ewtfe//qvaL6vfZj6r0cMeIs7rOu2hZ+j/L1WCuq32Y0e+yxsPAnCo/BvnBgI6aNUBGGdlQ/ne9ROCrd6/XrhMIJee/CiXGsUHSclV4rdAZyTnOMk1XQcbX9+4c3q+hAY1VpQZ/5HGNty/TiTF+MEyABgOxkQoCGeCnXBd/CQYLlibNC7Wk3EgoXZ+EFkYwxVARlQQUChN4nxiFKxVyA2FiC+sILVQhfY63gRGuotF+PgLOxU4poWFaeGS9OdPeWZA75XFQ4JB+Q1x/QnQVIlcoYXqCJSIw3a3d4J3mceZa9P1Lyt/BenCst7FpFhyLGRvYGyQA03jzOj1NeBVABxrPjIpnuXbh4PF3L8q3jSS2uhUslkYDI3oWL8yVFOHs6L86RGo/CoTg9/RUjBZ4j6G29eXwJaA9TWzqAQWpPDC2TP8Yl+Xks5BeGC4ZRZwEq4kQqp3JPITtKewQf446zuzOZsDILXQtWFvEI77BMoCu/KUM0+XESSrHmcUTkCFVPEmSkOKYtr1pLPm3tLZPD3unHaw4l+Jt1yqf24MghFokRz5FMuHsvzoeCjrhkrDmCe+kRjLqzAIFQSB7yJaweeOEFTYWsWSUHnExta9UKbZq+LfnV3KuEXNUGvCQTBgsfu/XskKMrGiplCP0BHOwzUozek6zOGS2T5pCTzxzs619gdrYeemp+pclEuWagmdqqd8fF41iI2juhAWd2JtoZKayh0tOPcw+oDTkVkjEMc+UkSiD01Mu5yBiSVbry29Pb1ubEMI1hyLWcDERrNV+c82sCtNecj8umyB0e9jsSGuLvXX6cz5GiaZ05c2d5z4Cf+Y02pWlfqNvvul3ErU0VpbaeHQ/3fU7hWRvhweimqZB7ylfhY8qOOPG3T7Qewb0Kl0VsSp9yh3onwXq7UG9PbBeyMz5Qj4b32FmWmV1z6KlpbTKh/c7y54Wkz03/600/ATgpdyp4TDUrAAAAAElFTkSuQmCC"],"bjxisi":["https://uri.amap.com/navigation?to=114.336895,34.794832,%E8%A5%BF%E5%8F%B8%E5%B9%BF%E5%9C%BA%E5%A4%9C%E5%B8%82&mode=walk&src=shiyouji&callnative=1","iVBORw0KGgoAAAANSUhEUgAAAR0AAAEdAQAAAAAZEY7WAAADK0lEQVR42u1aMY6kQBArjoCQJ/AT+BgSSHxs5if9BEICRJ3tanaDC/aiU3EaAsQMBKbkdtnVmP98HPZ56PPQox/azaxxL8fYb95dOB3W4+e0z7hjix+/7C+Of/wQgS/ubwAH+nPwV79a536av2wedDct8Nm6996WQ2Vv9tZttBa1B3Br8gMn3HkAQZYCDm3Fxv58AnAbnGXnXwM4DqJPnh04OY4V2oHeQ/cm0d2/rjIDp6rsM5D+ccqtKjoCvYTx5FVLdbw1My/HAXcrUEJ3/XdQGLt6IzHwpUD6oCpCjysqulrRaThlBk7Mqx2QQ2OdqS86Ld5lXpxRXad6o31O+PnNcWiiJwZeIH1bkWGhmDvZjlcAh+haMlMF1V0HUAVXk4CD6OK4FmzaigNzVZXTyA2uUGMD0lVmHS8d0ZMbrP1W4qrRjcydU/onWgj9N8fpX1IvTq8GvA9uYEniJHfoqXW89dBsAqeYD5X3tLpTZh2noIDZwGxslVimNIbdS53TUjeg0D82TflEqPdqKjZuZK64KaY5c7LeQ2GZSmM29rndoRE4q4uTkTmrUhFPqf04WIKOE+k4An4raWEOzZyAIvKYRFAcbxTdGINSc3zjukQXUspnxSEodIxGW5u5AdXcAxFcyRIkIHJcR+6Wv9xehcJITxhDiWnPPsmSE7zhstHLXxmtbu7F2dagMxE9TZaaP+ldUqd8tnxdarjC2IzmTzlExVN3TrpXukPKSKFDobfFjUs2IPN4gsNCmtmJ6k0l1KwZB0cWuUdwgZnNPygPuEWz5twcZ8qnH2doiKh/Bb1nO8bcnZPqPXituJZpq8yZfyBE8SCfY8LCtUq2wyLm9uMSwRJdUoHNIsSZNigyV1xbEEpA8QpX/wh3uJp03DRukzDSImo36EjuxzVpQ7G5n3LvAYU7fD1gRyJiWt3s3GKIlTtzWmygxE6hRuPk+NHs8xN23egJbY5X6Op/2TOn9jkXzvSVk8XxmB3mTvn3lnj4kknqyI0gAn9Axdty6x/MLL8/yB8k4uuJ02QHv1hSd7Dy7ywzQ2gCRGOoYf9V+1FuHf98kPR56H996DdXppRqZAXd4QAAAABJRU5ErkJggg=="]}

;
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


;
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

const citySurvey=onlineStreets([{"z":10,"keys":[[10,727,388],[10,727,389],[10,727,390]],"bounds":[75.5859375,39.90973623453718,75.9375,39.09596293630549],"src":"streets/10-181-97.beee1ed4d423.json"},{"z":10,"keys":[[10,728,388],[10,728,389],[10,728,390]],"bounds":[75.9375,39.90973623453718,76.2890625,39.09596293630549],"src":"streets/10-182-97.3c0485770893.json"},{"z":10,"keys":[[10,760,372],[10,760,373],[10,761,372],[10,761,373]],"bounds":[87.1875,44.08758502824516,87.890625,43.58039085560785],"src":"streets/10-190-93.76dde76adc93.json"},{"z":10,"keys":[[10,787,417],[10,787,418],[10,787,419]],"bounds":[96.6796875,31.653381399663985,97.03125,30.751277776257812],"src":"streets/10-196-104.1d8395cd28f9.json"},{"z":10,"keys":[[10,788,417],[10,788,418],[10,788,419],[10,789,417],[10,789,418],[10,789,419]],"bounds":[97.03125,31.653381399663985,97.734375,30.751277776257812],"src":"streets/10-197-104.34d40bacd35e.json"},{"z":10,"keys":[[10,803,394],[10,803,395]],"bounds":[102.3046875,38.27268853598096,102.65625,37.718590325588146],"src":"streets/10-200-98.d07512153f3f.json"},{"z":10,"keys":[[10,804,394],[10,804,395]],"bounds":[102.65625,38.27268853598096,103.0078125,37.718590325588146],"src":"streets/10-201-98.0d6a947c1cb7.json"},{"z":10,"keys":[[10,804,421],[10,804,422],[10,805,421],[10,805,422],[10,806,420],[10,806,421],[10,806,422],[10,806,423],[10,807,420],[10,807,421],[10,807,422],[10,807,423]],"bounds":[102.65625,30.751277776257812,104.0625,29.535229562948455],"src":"streets/10-201-105.1bdaddaa7a1b.json"},{"z":10,"keys":[[10,806,419],[10,807,419]],"bounds":[103.359375,31.05293398570515,104.0625,30.751277776257812],"src":"streets/10-201-104.754aec7933b0.json"},{"z":10,"keys":[[10,808,419]],"bounds":[104.0625,31.05293398570515,104.4140625,30.751277776257812],"src":"streets/10-202-104.99def4950e85.json"},{"z":10,"keys":[[10,808,420],[10,808,421],[10,808,422],[10,808,423]],"bounds":[104.0625,30.751277776257812,104.4140625,29.535229562948455],"src":"streets/10-202-105.6d2ebf1f38d5.json"},{"z":10,"keys":[[10,808,425],[10,808,426],[10,808,427],[10,809,425],[10,809,426],[10,809,427],[10,810,425],[10,810,426],[10,810,427]],"bounds":[104.0625,29.22889003019423,105.1171875,28.304380682962773],"src":"streets/10-202-106.dc3b25607bd0.json"},{"z":10,"keys":[[10,816,422],[10,816,423],[10,817,422],[10,817,423],[10,818,420],[10,818,421],[10,818,422],[10,818,423],[10,819,420],[10,819,421],[10,819,422]],"bounds":[106.875,30.751277776257812,108.28125,29.535229562948455],"src":"streets/10-204-105.d111fc2911ba.json"},{"z":10,"keys":[[10,816,424],[10,817,424],[10,818,424]],"bounds":[106.875,29.535229562948455,107.9296875,29.22889003019423],"src":"streets/10-204-106.42bdf4f01787.json"},{"z":10,"keys":[[10,820,420],[10,820,421],[10,820,422]],"bounds":[108.28125,30.751277776257812,108.6328125,29.84064389983442],"src":"streets/10-205-105.083ccf6aed46.json"},{"z":10,"keys":[[10,821,407],[10,822,407]],"bounds":[108.6328125,34.59704151614417,109.3359375,34.30714385628804],"src":"streets/10-205-101.07312fd6c5b0.json"},{"z":10,"keys":[[10,821,408],[10,822,408]],"bounds":[108.6328125,34.30714385628804,109.3359375,34.016241889667015],"src":"streets/10-205-102.e0a56141cda9.json"},{"z":10,"keys":[[10,821,454],[10,821,455],[10,822,453],[10,822,454],[10,822,455],[10,823,453],[10,823,454],[10,823,455]],"bounds":[108.6328125,20.3034175184893,109.6875,19.31114335506464],"src":"streets/10-205-113.a21a4bb7f0dc.json"},{"z":10,"keys":[[10,822,418],[10,822,419],[10,823,418],[10,823,419]],"bounds":[108.984375,31.353636941500994,109.6875,30.751277776257812],"src":"streets/10-205-104.2435961a0f9e.json"},{"z":10,"keys":[[10,822,439],[10,823,439]],"bounds":[108.984375,24.84656534821974,109.6875,24.5271348225978],"src":"streets/10-205-109.7da9408b531f.json"},{"z":10,"keys":[[10,822,440],[10,822,441],[10,823,440],[10,823,441]],"bounds":[108.984375,24.5271348225978,109.6875,23.885837699861998],"src":"streets/10-205-110.5f7d224f84f6.json"},{"z":10,"keys":[[10,824,418],[10,824,419]],"bounds":[109.6875,31.353636941500994,110.0390625,30.751277776257812],"src":"streets/10-206-104.174c7fbd852c.json"},{"z":10,"keys":[[10,824,436],[10,824,437],[10,824,438],[10,825,436],[10,825,437],[10,825,438],[10,826,436],[10,826,437],[10,826,438]],"bounds":[109.6875,25.79989118208832,110.7421875,24.84656534821974],"src":"streets/10-206-109.e90d1c248897.json"},{"z":10,"keys":[[10,832,444],[10,832,445],[10,832,446],[10,833,444],[10,833,445],[10,833,446],[10,834,444],[10,834,445],[10,834,446],[10,835,444],[10,835,445]],"bounds":[112.5,23.24134610238614,113.90625,22.268764039073965],"src":"streets/10-208-111.91c272ad7f5e.json"},{"z":10,"keys":[[10,833,443],[10,834,443],[10,835,443]],"bounds":[112.8515625,23.56398712845122,113.90625,23.24134610238614],"src":"streets/10-208-110.35592c29fa89.json"},{"z":10,"keys":[[10,836,405],[10,836,406],[10,836,407],[10,837,405],[10,837,406],[10,837,407],[10,838,405],[10,838,406],[10,838,407]],"bounds":[113.90625,35.17380831799958,114.9609375,34.30714385628804],"src":"streets/10-209-101.a7e17b0defec.json"},{"z":10,"keys":[[10,836,443],[10,837,443],[10,838,443]],"bounds":[113.90625,23.56398712845122,114.9609375,23.24134610238614],"src":"streets/10-209-110.5e355408c7a8.json"},{"z":10,"keys":[[10,836,444],[10,836,445],[10,837,444],[10,837,445],[10,838,444],[10,838,445]],"bounds":[113.90625,23.24134610238614,114.9609375,22.59372606392931],"src":"streets/10-209-111.868725e6b4b1.json"},{"z":10,"keys":[[10,838,420],[10,838,421],[10,839,420],[10,839,421]],"bounds":[114.609375,30.751277776257812,115.3125,30.14512718337612],"src":"streets/10-209-105.f89fd5caded8.json"},{"z":10,"keys":[[10,842,387],[10,843,387]],"bounds":[116.015625,40.17887331434696,116.71875,39.90973623453718],"src":"streets/10-210-96.7bd910b8ed14.json"},{"z":10,"keys":[[10,842,388],[10,843,388]],"bounds":[116.015625,39.90973623453718,116.71875,39.6395375643667],"src":"streets/10-210-97.88793b57544e.json"},{"z":10,"keys":[[10,843,441],[10,843,442],[10,843,443]],"bounds":[116.3671875,24.20688962239802,116.71875,23.24134610238614],"src":"streets/10-210-110.f57ff031e624.json"},{"z":10,"keys":[[10,844,441],[10,844,442],[10,844,443]],"bounds":[116.71875,24.20688962239802,117.0703125,23.24134610238614],"src":"streets/10-211-110.5fcf874d7983.json"},{"z":10,"keys":[[10,847,431]],"bounds":[117.7734375,27.37176730052304,118.125,27.059125784374057],"src":"streets/10-211-107.cdf8601de274.json"},{"z":10,"keys":[[10,847,432]],"bounds":[117.7734375,27.059125784374057,118.125,26.745610382199015],"src":"streets/10-211-108.474bd44a7377.json"},{"z":10,"keys":[[10,848,398],[10,848,399],[10,849,398],[10,849,399]],"bounds":[118.125,37.160316546736766,118.828125,36.59788913307021],"src":"streets/10-212-99.ffe2954ca393.json"},{"z":10,"keys":[[10,848,400],[10,849,400]],"bounds":[118.125,36.59788913307021,118.828125,36.3151251474805],"src":"streets/10-212-100.9c44a3074a4e.json"},{"z":10,"keys":[[10,848,431],[10,849,431]],"bounds":[118.125,27.37176730052304,118.828125,27.059125784374057],"src":"streets/10-212-107.d70b75e3c00a.json"},{"z":10,"keys":[[10,848,432],[10,849,432]],"bounds":[118.125,27.059125784374057,118.828125,26.745610382199015],"src":"streets/10-212-108.bba9ad37492e.json"},{"z":10,"keys":[[10,849,415],[10,850,413],[10,850,414],[10,850,415],[10,851,413],[10,851,414],[10,851,415]],"bounds":[118.4765625,32.84267363195431,119.53125,31.952162238024968],"src":"streets/10-212-103.503ca7281679.json"},{"z":10,"keys":[[10,849,416],[10,850,416],[10,851,416],[10,851,417],[10,851,418],[10,851,419]],"bounds":[118.4765625,31.952162238024968,119.53125,30.751277776257812],"src":"streets/10-212-104.c20f9d3cdb38.json"},{"z":10,"keys":[[10,852,413],[10,852,414],[10,852,415]],"bounds":[119.53125,32.84267363195431,119.8828125,31.952162238024968],"src":"streets/10-213-103.f6b36913d225.json"},{"z":10,"keys":[[10,852,416],[10,852,417],[10,852,418],[10,852,419],[10,853,416],[10,853,417],[10,853,418],[10,853,419],[10,854,416],[10,854,417],[10,854,418],[10,854,419],[10,855,416],[10,855,417],[10,855,418],[10,855,419]],"bounds":[119.53125,31.952162238024968,120.9375,30.751277776257812],"src":"streets/10-213-104.1338db9445d4.json"},{"z":10,"keys":[[10,852,420],[10,852,421],[10,852,422],[10,853,420],[10,853,421],[10,853,422],[10,854,420],[10,854,421],[10,854,422],[10,855,420]],"bounds":[119.53125,30.751277776257812,120.9375,29.84064389983442],"src":"streets/10-213-105.1ef1ebe871a3.json"},{"z":10,"keys":[[10,853,445],[10,853,446],[10,854,445],[10,854,446],[10,855,445],[10,855,446]],"bounds":[119.8828125,22.917922936146034,120.9375,22.268764039073965],"src":"streets/10-213-111.5934a38cdcdd.json"},{"z":10,"keys":[[10,856,416],[10,856,417],[10,856,418],[10,856,419]],"bounds":[120.9375,31.952162238024968,121.2890625,30.751277776257812],"src":"streets/10-214-104.a54118f50c57.json"},{"z":10,"keys":[[10,856,420]],"bounds":[120.9375,30.751277776257812,121.2890625,30.44867367928756],"src":"streets/10-214-105.8d78ef6fe9b5.json"},{"z":10,"keys":[[10,879,370],[10,879,371]],"bounds":[129.0234375,44.590467181308846,129.375,44.08758502824516],"src":"streets/10-219-92.805fed5b2ced.json"},{"z":10,"keys":[[10,880,370],[10,880,371],[10,881,370],[10,881,371]],"bounds":[129.375,44.590467181308846,130.078125,44.08758502824516],"src":"streets/10-220-92.2f2adf26a267.json"},{"z":12,"keys":[[12,2911,1557],[12,2911,1558],[12,2911,1559]],"bounds":[75.849609375,39.57182223734373,75.9375,39.36827914916013],"src":"streets/12-363-194.f1dc23b5a709.json"},{"z":12,"keys":[[12,2912,1557],[12,2912,1558],[12,2912,1559],[12,2913,1557],[12,2913,1558],[12,2913,1559]],"bounds":[75.9375,39.57182223734373,76.11328125,39.36827914916013],"src":"streets/12-364-194.c61a4f39608f.json"},{"z":12,"keys":[[12,3044,1491],[12,3044,1492],[12,3044,1493],[12,3045,1491],[12,3045,1492],[12,3045,1493]],"bounds":[87.5390625,43.89789239125796,87.71484375,43.707593504052944],"src":"streets/12-380-186.d196f6d59bd1.json"},{"z":12,"keys":[[12,3152,1674],[12,3152,1675],[12,3153,1674],[12,3153,1675],[12,3154,1674],[12,3154,1675]],"bounds":[97.03125,31.203404950917392,97.294921875,31.05293398570515],"src":"streets/12-394-209.da97d16e73b2.json"},{"z":12,"keys":[[12,3214,1580],[12,3214,1581],[12,3215,1580],[12,3215,1581]],"bounds":[102.48046875,37.996162679728116,102.65625,37.85750715625204],"src":"streets/12-401-197.26e9f0bf2548.json"},{"z":12,"keys":[[12,3216,1580],[12,3216,1581]],"bounds":[102.65625,37.996162679728116,102.744140625,37.85750715625204],"src":"streets/12-402-197.07cce0bac05e.json"},{"z":12,"keys":[[12,3219,1687],[12,3220,1687],[12,3221,1687]],"bounds":[102.919921875,30.221101852485987,103.18359375,30.14512718337612],"src":"streets/12-402-210.2af3eac5ecf5.json"},{"z":12,"keys":[[12,3219,1688],[12,3219,1689],[12,3220,1688],[12,3220,1689],[12,3221,1688],[12,3221,1689]],"bounds":[102.919921875,30.14512718337612,103.18359375,29.99300228455107],"src":"streets/12-402-211.a6c56a38642f.json"},{"z":12,"keys":[[12,3228,1688],[12,3228,1689],[12,3228,1690],[12,3229,1688],[12,3229,1689],[12,3229,1690],[12,3230,1688],[12,3230,1689],[12,3230,1690]],"bounds":[103.7109375,30.14512718337612,103.974609375,29.916852233070166],"src":"streets/12-403-211.4d2d6eadd868.json"},{"z":12,"keys":[[12,3230,1679],[12,3231,1679]],"bounds":[103.88671875,30.826780904779778,104.0625,30.751277776257812],"src":"streets/12-403-209.743e3b625b19.json"},{"z":12,"keys":[[12,3230,1680],[12,3230,1681],[12,3230,1682],[12,3231,1680],[12,3231,1681],[12,3231,1682]],"bounds":[103.88671875,30.751277776257812,104.0625,30.524413269923986],"src":"streets/12-403-210.79d686e64d7d.json"},{"z":12,"keys":[[12,3232,1680],[12,3232,1681],[12,3232,1682],[12,3233,1680],[12,3233,1681],[12,3233,1682]],"bounds":[104.0625,30.751277776257812,104.23828125,30.524413269923986],"src":"streets/12-404-210.068163c8f1ec.json"},{"z":12,"keys":[[12,3237,1704],[12,3237,1705],[12,3237,1706],[12,3238,1704],[12,3238,1705],[12,3238,1706],[12,3239,1705],[12,3239,1706]],"bounds":[104.501953125,28.92163128242129,104.765625,28.6905876542507],"src":"streets/12-404-213.2c13492a9a14.json"},{"z":12,"keys":[[12,3269,1693],[12,3269,1694],[12,3270,1693],[12,3270,1694]],"bounds":[107.314453125,29.764377375163114,107.490234375,29.611670115197388],"src":"streets/12-408-211.fc5856e28a2c.json"},{"z":12,"keys":[[12,3276,1685],[12,3276,1686],[12,3277,1685],[12,3277,1686]],"bounds":[107.9296875,30.37287518811803,108.10546875,30.221101852485987],"src":"streets/12-409-210.61edeeb9520c.json"},{"z":12,"keys":[[12,3286,1631],[12,3287,1631]],"bounds":[108.80859375,34.37971258046219,108.984375,34.30714385628804],"src":"streets/12-410-203.efd73135fb6b.json"},{"z":12,"keys":[[12,3286,1632],[12,3286,1633],[12,3287,1632],[12,3287,1633]],"bounds":[108.80859375,34.30714385628804,108.984375,34.16181816123038],"src":"streets/12-410-204.4f0b6cdb82ef.json"},{"z":12,"keys":[[12,3288,1631]],"bounds":[108.984375,34.37971258046219,109.072265625,34.30714385628804],"src":"streets/12-411-203.97084090eb27.json"},{"z":12,"keys":[[12,3288,1632],[12,3288,1633]],"bounds":[108.984375,34.30714385628804,109.072265625,34.16181816123038],"src":"streets/12-411-204.20a2bc8561de.json"},{"z":12,"keys":[[12,3289,1818],[12,3289,1819],[12,3289,1820],[12,3290,1818],[12,3290,1819],[12,3290,1820],[12,3291,1818],[12,3291,1819],[12,3291,1820],[12,3292,1818],[12,3292,1819]],"bounds":[109.072265625,19.808054128088582,109.423828125,19.559790136497405],"src":"streets/12-411-227.90f512ce6c31.json"},{"z":12,"keys":[[12,3292,1761],[12,3292,1762],[12,3292,1763],[12,3293,1761],[12,3293,1762],[12,3293,1763]],"bounds":[109.3359375,24.44714958973082,109.51171875,24.20688962239802],"src":"streets/12-411-220.4b3eec013f42.json"},{"z":12,"keys":[[12,3293,1675],[12,3293,1676],[12,3294,1675],[12,3294,1676],[12,3295,1675],[12,3295,1676]],"bounds":[109.423828125,31.128199299111973,109.6875,30.97760909334868],"src":"streets/12-411-209.140c8a4704be.json"},{"z":12,"keys":[[12,3302,1749],[12,3302,1750],[12,3302,1751],[12,3303,1749],[12,3303,1750],[12,3303,1751]],"bounds":[110.21484375,25.403584973186707,110.390625,25.165173368663936],"src":"streets/12-412-218.564671812d77.json"},{"z":12,"keys":[[12,3333,1780],[12,3333,1781],[12,3333,1782],[12,3334,1780],[12,3334,1781],[12,3334,1782],[12,3335,1776],[12,3335,1777],[12,3335,1778],[12,3335,1780],[12,3335,1781],[12,3335,1782]],"bounds":[112.939453125,23.24134610238614,113.203125,22.67484735118852],"src":"streets/12-416-222.c60dc0a225ee.json"},{"z":12,"keys":[[12,3333,1784],[12,3333,1785],[12,3334,1784],[12,3334,1785]],"bounds":[112.939453125,22.59372606392931,113.115234375,22.431340156360616],"src":"streets/12-416-223.b0875a530b0b.json"},{"z":12,"keys":[[12,3336,1776],[12,3336,1777],[12,3336,1778],[12,3337,1776],[12,3337,1777],[12,3337,1778],[12,3338,1776],[12,3338,1777],[12,3338,1778],[12,3342,1776],[12,3343,1776]],"bounds":[113.203125,23.24134610238614,113.90625,22.99885159414291],"src":"streets/12-417-222.c45945fd4e50.json"},{"z":12,"keys":[[12,3342,1774],[12,3342,1775],[12,3343,1774],[12,3343,1775]],"bounds":[113.73046875,23.402764905407945,113.90625,23.24134610238614],"src":"streets/12-417-221.b325336840d2.json"},{"z":12,"keys":[[12,3347,1624],[12,3347,1625],[12,3347,1626],[12,3348,1624],[12,3348,1625],[12,3348,1626],[12,3349,1624],[12,3349,1625],[12,3349,1626],[12,3350,1624],[12,3350,1625],[12,3350,1626]],"bounds":[114.169921875,34.885930940753155,114.521484375,34.66935854524544],"src":"streets/12-418-203.9e7c4d6ce6b6.json"},{"z":12,"keys":[[12,3348,1776],[12,3348,1777],[12,3348,1778],[12,3349,1776],[12,3349,1777],[12,3349,1778],[12,3350,1776],[12,3350,1777],[12,3350,1778]],"bounds":[114.2578125,23.24134610238614,114.521484375,22.99885159414291],"src":"streets/12-418-222.d96c2c0ac8b9.json"},{"z":12,"keys":[[12,3354,1683],[12,3354,1684],[12,3355,1683],[12,3355,1684]],"bounds":[114.78515625,30.524413269923986,114.9609375,30.37287518811803],"src":"streets/12-419-210.dbca555bd5a4.json"},{"z":12,"keys":[[12,3371,1551],[12,3372,1551],[12,3373,1551]],"bounds":[116.279296875,39.977120098439634,116.54296875,39.90973623453718],"src":"streets/12-421-193.2ac21973bf9b.json"},{"z":12,"keys":[[12,3371,1552],[12,3372,1552],[12,3373,1552]],"bounds":[116.279296875,39.90973623453718,116.54296875,39.84228602074339],"src":"streets/12-421-194.900b45dcb3e2.json"},{"z":12,"keys":[[12,3374,1769],[12,3374,1770],[12,3374,1771],[12,3375,1769],[12,3375,1770],[12,3375,1771]],"bounds":[116.54296875,23.80544961231462,116.71875,23.56398712845122],"src":"streets/12-421-221.aed40c8a62d6.json"},{"z":12,"keys":[[12,3376,1769],[12,3376,1770],[12,3376,1771]],"bounds":[116.71875,23.80544961231462,116.806640625,23.56398712845122],"src":"streets/12-422-221.0e1776751b45.json"},{"z":12,"keys":[[12,3393,1727],[12,3394,1727],[12,3395,1727]],"bounds":[118.212890625,27.13736835979559,118.4765625,27.059125784374057],"src":"streets/12-424-215.2ff8583d4900.json"},{"z":12,"keys":[[12,3393,1728],[12,3393,1729],[12,3394,1728],[12,3394,1729],[12,3395,1728],[12,3395,1729]],"bounds":[118.212890625,27.059125784374057,118.4765625,26.902476886279814],"src":"streets/12-424-216.2369ef813420.json"},{"z":12,"keys":[[12,3395,1597],[12,3395,1598],[12,3395,1599],[12,3396,1597],[12,3396,1598],[12,3396,1599]],"bounds":[118.388671875,36.80928470205939,118.564453125,36.59788913307021],"src":"streets/12-424-199.9c92330deb44.json"},{"z":12,"keys":[[12,3398,1662],[12,3398,1663],[12,3399,1662],[12,3399,1663]],"bounds":[118.65234375,32.10118973232094,118.828125,31.952162238024968],"src":"streets/12-424-207.b8a38147855e.json"},{"z":12,"keys":[[12,3400,1662],[12,3400,1663],[12,3405,1657],[12,3405,1658],[12,3405,1659],[12,3406,1657],[12,3406,1658],[12,3406,1659],[12,3406,1661],[12,3406,1662],[12,3407,1657],[12,3407,1658],[12,3407,1659],[12,3407,1661],[12,3407,1662]],"bounds":[118.828125,32.472695022061494,119.53125,31.952162238024968],"src":"streets/12-425-207.1d6a9d706667.json"},{"z":12,"keys":[[12,3407,1673],[12,3407,1674],[12,3407,1675]],"bounds":[119.443359375,31.27855085894652,119.53125,31.05293398570515],"src":"streets/12-425-209.7995d560b0fe.json"},{"z":12,"keys":[[12,3408,1661],[12,3408,1662]],"bounds":[119.53125,32.17561247849933,119.619140625,32.02670629333613],"src":"streets/12-426-207.b8c004a4b9b6.json"},{"z":12,"keys":[[12,3408,1673],[12,3408,1674],[12,3408,1675],[12,3409,1673],[12,3409,1674],[12,3409,1675],[12,3410,1672],[12,3410,1674],[12,3410,1675],[12,3411,1672],[12,3411,1674],[12,3411,1675],[12,3412,1672],[12,3412,1677],[12,3412,1678],[12,3412,1679],[12,3413,1672],[12,3413,1677],[12,3413,1678],[12,3413,1679],[12,3414,1672],[12,3414,1677],[12,3414,1678],[12,3414,1679],[12,3415,1672],[12,3415,1674],[12,3415,1675],[12,3415,1676]],"bounds":[119.53125,31.353636941500994,120.234375,30.751277776257812],"src":"streets/12-426-209.31ffc516a674.json"},{"z":12,"keys":[[12,3410,1671],[12,3411,1671],[12,3412,1671],[12,3413,1668],[12,3413,1669],[12,3413,1671],[12,3414,1667],[12,3414,1668],[12,3414,1669],[12,3414,1671],[12,3415,1667],[12,3415,1668],[12,3415,1669],[12,3415,1671]],"bounds":[119.70703125,31.728167146023935,120.234375,31.353636941500994],"src":"streets/12-426-208.d473aab3953b.json"},{"z":12,"keys":[[12,3413,1685],[12,3413,1686],[12,3413,1687],[12,3414,1685],[12,3414,1686],[12,3414,1687],[12,3415,1685],[12,3415,1686],[12,3415,1687]],"bounds":[119.970703125,30.37287518811803,120.234375,30.14512718337612],"src":"streets/12-426-210.e8795c4d700a.json"},{"z":12,"keys":[[12,3416,1668],[12,3416,1669],[12,3417,1668],[12,3417,1669],[12,3419,1671],[12,3420,1666],[12,3420,1667],[12,3420,1668],[12,3420,1671],[12,3421,1666],[12,3421,1667],[12,3421,1668],[12,3421,1669],[12,3421,1670],[12,3421,1671],[12,3422,1666],[12,3422,1667],[12,3422,1668],[12,3422,1669],[12,3422,1670],[12,3422,1671],[12,3423,1669],[12,3423,1670],[12,3423,1671]],"bounds":[120.234375,31.80289258670676,120.9375,31.353636941500994],"src":"streets/12-427-208.c5dd667d3786.json"},{"z":12,"keys":[[12,3416,1674],[12,3416,1675],[12,3416,1676],[12,3417,1674],[12,3417,1675],[12,3417,1676],[12,3418,1674],[12,3418,1675],[12,3418,1676],[12,3418,1679],[12,3419,1672],[12,3419,1673],[12,3419,1674],[12,3419,1675],[12,3419,1679],[12,3420,1672],[12,3420,1673],[12,3420,1674],[12,3420,1675],[12,3421,1672],[12,3421,1673],[12,3421,1674],[12,3421,1675],[12,3421,1679],[12,3422,1672],[12,3422,1673],[12,3422,1676],[12,3422,1677],[12,3422,1678],[12,3422,1679],[12,3423,1672],[12,3423,1676],[12,3423,1677],[12,3423,1678]],"bounds":[120.234375,31.353636941500994,120.9375,30.751277776257812],"src":"streets/12-427-209.ada6f301fef7.json"},{"z":12,"keys":[[12,3416,1782],[12,3416,1783],[12,3417,1782],[12,3417,1783],[12,3418,1782],[12,3418,1783]],"bounds":[120.234375,22.755920681486398,120.498046875,22.59372606392931],"src":"streets/12-427-222.1e93bc6353df.json"},{"z":12,"keys":[[12,3416,1784],[12,3417,1784],[12,3418,1784]],"bounds":[120.234375,22.59372606392931,120.498046875,22.51255695405144],"src":"streets/12-427-223.fc5ba6c9ddc8.json"},{"z":12,"keys":[[12,3418,1680],[12,3419,1680],[12,3421,1680],[12,3422,1680]],"bounds":[120.41015625,30.751277776257812,120.849609375,30.675715404167736],"src":"streets/12-427-210.f0ad7f24b5d8.json"},{"z":12,"keys":[[12,3424,1670],[12,3424,1671],[12,3425,1670],[12,3425,1671]],"bounds":[120.9375,31.503629305773018,121.11328125,31.353636941500994],"src":"streets/12-428-208.534fa1c147d1.json"},{"z":12,"keys":[[12,3424,1672],[12,3424,1676],[12,3424,1677],[12,3424,1678],[12,3425,1672]],"bounds":[120.9375,31.353636941500994,121.11328125,30.826780904779778],"src":"streets/12-428-209.b286263512b6.json"},{"z":12,"keys":[[12,3520,1483],[12,3520,1484],[12,3521,1483],[12,3521,1484],[12,3522,1483],[12,3522,1484]],"bounds":[129.375,44.402391829093915,129.638671875,44.27667127377518],"src":"streets/12-440-185.99c3d8698131.json"}],(sheets,extent)=>{
// Reproject both scales for the main atlas and its independent reading desk.
// Every point is in geographic coordinates. Pixel widths are set per tile.
const citySurvey=(()=>{
 const lat=(n,y)=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))/rad
 const index=new Set(extent.map(([z,i,j])=>z+'/'+i+'/'+j))
 const tiles=sheets.map(([z,i,j,d,names])=>{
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

return citySurvey
})
;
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
 window.addEventListener('atlas:surveys',draw)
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

;
// Bind literal names in the transcription to an independently curated gazetteer.
// Geographical mentions, editorial comparisons, and present-day stops stay distinct.
function readingJourney({articles,byKey,esc,highlight,credit,returnTo,marked}){
 const places=window.BOOK_PLACES.map(p=>({...p,entries:[]}))
 const byPlace=new Map(places.map(p=>[p.id,p]))
 const terms=places.flatMap(p=>p.terms.map(t=>[t,p])).sort((a,b)=>b[0].length-a[0].length)
 const valid=(p,n)=>(!p.only||p.only.includes(n))&&!p.skip?.includes(n)
 function mentions(t,n){
  const hits=[]
  for(let i=0;i<t.length;i++){
   const term=terms.find(([word,p])=>t.startsWith(word,i)&&valid(p,n))
   if(!term)continue
   hits.push({offset:i,word:term[0],place:term[1]})
   i+=term[0].length-1
  }
  return hits
 }
 for(const a of articles){
  a.toponyms=[a.title,...a.paras].map(t=>mentions(t,a.idx))
  a.places=[...new Set(a.toponyms.flat().map(hit=>hit.place))]
  for(const p of a.places)p.entries.push(a)
 }
 const gaz=journeyMap()
 const records=shopCatalogue()
 const roots=records.filter(v=>v.main)
 for(const stop of records)byKey.set(stop.key,stop)
 const allStops={key:'today',kind:'directory',title:'今日寻味'}
 byKey.set(allStops.key,allStops)
 let mapMode='town',active=null,selected=null,sourceIdx=null,grouped=false,category='全部'
 const chronicleState={filter:'all',brandId:'aozao',eventIdx:1}
 const pad=n=>String(n).padStart(2,'0')
 const asWord=(p,a)=>a?.toponyms.flat().find(hit=>hit.place===p)?.word||p.terms[0]
 function print(a,index,keys=[]){
  const text=index?a.paras[index-1]:a.title
  const hits=a.toponyms[index]
  if(!hits.length)return highlight(text,keys)
  // Segment at the geographical boundaries first. A search highlight can cross
  // multiple buttons without changing either their accessible names or the text.
  const matches=[]
  for(const term of keys){
   if(!term)continue
   let pos=text.indexOf(term)
   while(pos>=0){matches.push([pos,pos+term.length]);pos=text.indexOf(term,pos+term.length)}
  }
  function fragment(lo,hi){
   let s='',marked=false
   for(let i=lo;i<hi;i++){
    const yes=matches.some(([l,r])=>l<=i&&i<r)
    if(yes!==marked){s+=yes?'<mark>':'</mark>';marked=yes}
    s+=esc(text[i])
   }
   return s+(marked?'</mark>':'')
  }
  let start=0,s=''
  for(const {offset,word,place} of hits){
   s+=fragment(start,offset)
   start=offset+word.length
   s+=`<button class="placeWord" data-loc="${place.id}" aria-label="${word}，查看地图" title="图上看 · ${place.name}">${fragment(offset,start)}</button>`
  }
  return s+fragment(start,text.length)
 }
 const matching=(p,a)=>roots.filter(v=>v.places.some(t=>p.terms.includes(t)||p.name===t||p.name.startsWith(t)))
  .sort((l,r)=>Number(r.entries.includes(a?.idx))-Number(l.entries.includes(a?.idx)))
 function linked(d){return roots.filter(v=>v.points.includes(d.id))}
 function forMap(d){
  const list=linked(d)
  if(!list.length)return ''
  return `<div class="more nowList"><h3>今日寻味</h3>${list.map(v=>`<button data-open="${v.key}">${v.brand?.brand||v.name}<span>${v.food} · ${v.family.length>1?v.family.length+" 店":v.when}</span>${icon('next')}</button>`).join('')}</div>`
 }
 function forEntry(a){
  const stops=roots.filter(v=>v.entries.includes(a.idx))
  return stops.map(v=>`<button class="inMap nowEntry" data-open="${v.key}">${icon('recenter')}今日寻味　${v.city} · ${v.food}${icon('next')}</button>`).join('')
 }
 function todaySearch(q){
  if(!q.trim())return ''
  const hits=records.filter(v=>q.trim().split(/\s+/).every(k=>[v.city,v.name,v.address,v.brand?.brand,v.note,...(v.main?[v.food,v.when,v.story,v.tie,...v.places]:[])].join(' ').includes(k)))
  return hits.length?'<h4>今日寻味</h4>'+hits.map(v=>`<button data-open="${v.key}">${v.name}<small>${v.city}</small></button>`).join(''):''
 }
 const entryLink=(a,p)=>`<button class="toPoint" data-open="${a.key}" ${p?'data-atplace="'+p.id+'"':''}><span>${a.title}</span><small>${a.section}</small>${icon('next')}</button>`
 const venueLink=v=>`<button class="toPoint" data-open="${v.key}"><span>${v.city} · ${v.food}</span><small>${v.when}</small>${icon('next')}</button>`
 function placeIndex(query=''){
  const q=query.trim()
  const items=places.filter(p=>p.entries.length&&(!q||[p.name,...p.terms,...p.entries.map(a=>a.title)].some(n=>n.includes(q))))
   .sort((a,b)=>b.entries.length-a.entries.length)
  return `<p class="gazIndexNote">${q?'找到 '+items.length+' 处':'点原文中带青色点线的地名，或从这里选一处。以今地标示大致方位。'}</p><div class="placeList">${items.map(p=>`<button data-loc="${p.id}"><span>${p.name}${p.terms[0]!==p.name?`<small>${p.terms[0]}</small>`:''}</span><i>${p.entries.length} 目</i></button>`).join('')}</div>`
 }
 function detail(){
  const p=selected,a=articles[sourceIdx],links=matching(p,a)
  return `<div class="placeDetail"><button data-r="places">${icon('prev')}全部地名</button><h3>${p.name}</h3>
    <p>${p.note}</p><small>${p.scope} · 今地方位示意　${p.lon.toFixed(2)}° E　${p.lat.toFixed(2)}° N</small>
    ${links.length?'<h4>今天在这一带</h4>'+links.map(venueLink).join(''):''}
    <h4>《随园食单》 · ${p.entries.length} 目</h4>${p.entries.map(r=>entryLink(r,p)).join('')}</div>`
 }
 function clearInk(){
  $$('.placeWord.isHere').forEach(b=>{b.classList.remove('isHere');b.removeAttribute('aria-pressed')})
 }
 function showPlace(id,idx,word,together=false){
  const p=byPlace.get(id)
  if(!p)return
  active='place';selected=p;sourceIdx=idx;grouped=together
  const a=articles[idx],inText=a?.places.includes(p)
  clearInk()
  $$('.placeWord[data-loc="'+p.id+'"]').forEach(b=>{b.classList.add('isHere');b.setAttribute('aria-pressed','true')})
  const term=word||asWord(p,a),others=inText?a.places:[]
  const relevant=[p,...others.filter(b=>b!==p),...places.filter(b=>b!==p&&!others.includes(b)&&b.entries.length).sort((a,b)=>b.entries.length-a.entries.length)]
  const stops=matching(p,a)
  const link=stops[0]
  const name=p.name.includes(term)?p.name:term+' · '+p.name
  const header=`<button data-r="places">${icon('grid')}书中地名</button>${others.length>1?`<button class="groupControl" data-together aria-pressed="${grouped}">${grouped?'单看此地':'同篇 '+others.length+' 地'}${icon('expand')}</button>`:inText?`<span>${a.title}</span>`:''}<button data-gazclose aria-label="收起地名图">收图 ${icon('exit')}</button>`
  const caption=`<div class="gazLine"><button data-r="local"><strong>${name}</strong><small>${p.entries.length} 目</small>${icon('next')}</button></div>
    <p>${p.note}</p><div class="gazActions"><button data-r="local">同地再读 ${icon('next')}</button>${link?`<button data-open="${link.key}">今日 · ${link.food} ${icon('arrow')}</button>`:''}</div>`
  gaz.show({kind:'place',points:relevant,group:grouped?others:null,focus:p,header,caption})
 }
 function toggleGroup(){
  if(selected)showPlace(selected.id,sourceIdx,null,!grouped)
 }
 function hide(){
  active=selected=sourceIdx=null
  clearInk();gaz.hide()
 }
 function showReadings(model){
  active=selected=sourceIdx=null
  clearInk()
  gaz.show({kind:'reading',...model})
 }
 function filtered(){
  if(category==='想去')return records.filter(v=>marked.has(v.key))
  if(areas[category])return roots.filter(v=>(v.region||'lake')===areas[category])
  return roots.filter(v=>category==='全部'||(category==='堂食门店'?v.brand:groups[category]?.includes(v.id)))
 }
 const areas={'江南':'lake','巴蜀':'bashu','岭南':'lingnan','汴梁':'bian'}
 const groups={'早市与面馆':['aozao','xingfu','fengmen','sanshui','xibei','fuchun','bjzheng','bsGuo','bjfirst'],'茶与山水':['erquan','gongcha','dongshan','qianyuan','bsShan','bsHe','lnTao','lnZaiyang','lnXiangshan'],'时鲜与乡味':['tao','sanshui','fengmen','louwai','cu','lianhu','xibei','bsPan','bsDong','bsJiu','bsGuo','lnZhenlong','lnChengwei','lnGanZhu','lnHengshui','lnRenmin','bjgulou','bjxisi']}
 const located=v=>Number.isFinite(v.lon)&&Number.isFinite(v.lat)
 function showChronicle(){
  active='directory';selected=sourceIdx=null
  const brandRoots=roots.filter(v=>v.brand&&located(v))
  const focus=brandRoots.find(v=>v.id===chronicleState.brandId)||brandRoots[0]||null
  const header=`<button data-pick="全部">${icon('grid')}今日去处</button><span>${brandRoots.length} 个招牌 · 1848—2026</span><button data-r="close">回图 ${icon('exit')}</button>`
  gaz.show({kind:'today',points:brandRoots,focus,header,caption:'',group:brandRoots,stores:false})
 }
 function handleChronicle(b){
  const data=b.dataset
  const brands=window.getChronicleBrands()
  let brand=brands.find(x=>x.id===chronicleState.brandId)||brands[1]
  if(data.chrFilter){
   const kind=data.chrFilter
   chronicleState.filter=kind
   if(kind!=='all'&&brand.events[chronicleState.eventIdx]?.kind!==kind){
    const match=e=>e.kind===kind
    if(!brand.events.some(match))brand=brands.find(b=>b.events.some(match))
    chronicleState.brandId=brand.id
    chronicleState.eventIdx=brand.events.findIndex(match)
   }
  }else if(data.chrBrand){
   chronicleState.brandId=data.chrBrand
   brand=brands.find(x=>x.id===data.chrBrand)||brand
   chronicleState.eventIdx=chronicleState.filter==='all'?0:Math.max(0,brand.events.findIndex(e=>e.kind===chronicleState.filter))
  }else if(data.chrDot!=null){
   chronicleState.brandId=data.chrFor
   chronicleState.eventIdx=Number(data.chrDot)
  }else if(data.chrStep){
   const next=chronicleState.eventIdx+(data.chrStep==='next'?1:-1)
   chronicleState.eventIdx=Math.max(0,Math.min(brand.events.length-1,next))
  }
  // A click on a dimmed date or the adjacent printed year always wins.
  const chosen=brands.find(b=>b.id===chronicleState.brandId)
  if(chronicleState.filter!=='all'&&chosen?.events[chronicleState.eventIdx]?.kind!==chronicleState.filter)chronicleState.filter='all'
  const scroll=$('#rPages').scrollTop
  $('#rPages').innerHTML=directory('沿革年表')
  const pages=$('#rPages'),event=pages.querySelector('.chrDetail')
  pages.scrollTop=scroll
  if(event){
   const box=event.getBoundingClientRect(),frame=pages.getBoundingClientRect()
   if(box.top<frame.top||box.bottom>frame.bottom)pages.scrollTop+=box.top-frame.top-8
  }
  showChronicle()
 }
 function showStops(a,mode='town'){
  if(a.kind==='directory'&&category==='沿革年表'){showChronicle();return}
  mapMode=mode
  const closeUp=mode==='close',across=mode==='all'
  active=a.kind;selected=sourceIdx=null
  const stop=a.kind==='stop'
  const focus=stop&&located(a)?a:null
  const family=stop&&a.brand
  const points=(family?a.family:stop?roots:filtered()).filter(located)
  const town=family?points.filter(p=>p.city===a.city):[]
  const group=family&&(across?points:town)
  const cross=family&&points.length>town.length
  const townOnly=family&&!group.length
  const header=`<button data-open="today">${icon('grid')}今日去处</button>${stop?
    (a.street?.svg||a.street?.src||a.id==='xibei'?`<button class="groupControl" data-street="${a.key}">街巷图 ${icon('expand')}</button>`:'')+
    (cross?`<button class="groupControl" data-across aria-pressed="${across}">${across?'同城':'跨城'}</button>`:'')+
    (town.length>1&&focus?`<button class="groupControl" data-zoomstore aria-pressed="${closeUp}">${closeUp?'同城各店':'放大此店'}</button>`:''):
    `<span>${areas[category]?category:'山河'} · ${points.length} 处</span>`}<button data-r="close">回图 ${icon('exit')}</button>`
  const caption=stop?`<div class="gazLine"><strong>${a.brand?a.name:a.city+' · '+a.food}</strong></div>
    <p>${!focus?'此店只核到门牌，图上不落点。请在地图应用中核对地址。':(a.street.note||'')}</p>`:
   `<p>选一家店读沿革、看分店。资料按公开记录整理，临行请核对营业与供应。</p>`
  const foot=family?`<span>${across?'各城':a.city} · ${group.length?'图示 '+group.length+' 店':'暂无店址坐标'}${!focus&&group.length?'　此店仅门牌':''}</span>`:''
  gaz.show({kind:'today',points,focus,header,caption,group:group?.length?group:null,stores:!!family,closeUp,townOnly:townOnly?a.city:null,foot})
 }
 function clearCategory(){category='全部'}
 function directory(choice,pos){
  if(choice)category=choice
  if(pos?.brandId)chronicleState.brandId=pos.brandId
  if(pos?.eventIdx!=null)chronicleState.eventIdx=pos.eventIdx
  if(pos?.filter)chronicleState.filter=pos.filter
  const inChronicle=category==='沿革年表'
  const list=inChronicle?[]:filtered()
  const scope=inChronicle?roots.filter(v=>v.brand).length+' 个招牌':category==='想去'?list.length+' 址':
   list.length+' 处 · 共 '+list.reduce((n,v)=>n+v.family.length,0)+' 址'
  const tabs=['全部','堂食门店','沿革年表','想去',...Object.keys(areas),...Object.keys(groups)]
  const body=inChronicle?window.renderChronicleSection(chronicleState):`<div class="stopRows">${list.map(v=>`<button data-open="${v.key}"><i>${pad(v.num)}</i><span><b>${v.city}　${v.brand&&category!=='想去'?v.brand.brand:v.name}</b><small>${v.main?v.food+' · '+v.when:v.address}</small></span><em>${v.brand&&category!=='想去'?('列址 '+v.family.length+' 处'):category==='想去'?'':v.when}</em>${icon('next')}</button>`).join('')||'<p class="emptyWish">在去处页点「想去」，就能把想走的街、想尝的味道收在这里。</p>'}</div>
   <small>所列门址含有待核对的旧名录记录，另有街市、茶场与展馆。各店营业、预约与供应请在出发前核实。</small>`
  return `<article class="entry todayDirectory${inChronicle?' inChronicle':''}">
   <h2>今日寻味 <small>${scope}</small></h2>
   <div class="nowChoices">${tabs.map(k=>`<button data-pick="${k}" aria-pressed="${k===category}">${k}${k==='想去'?' '+records.filter(v=>marked.has(v.key)).length:''}</button>`).join('')}</div>
   ${body}</article>`
 }
 function showStreet(v){
  const img=v.street?.src||(v.street?.svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.street.svg):v.id==='xibei'?'assets/xibei.dedad8c837cc.svg':null)
  if(!img)return ''
  return `<figure class="street"><button data-street="${v.key}" title="放大街巷图"><img src="${img}" alt="${v.name}周边街巷图">${icon('expand')}</button>
   <figcaption>${credit('https://openfreemap.org/','OpenFreeMap')} · ${credit('https://openmaptiles.org/','© OpenMapTiles')} · ${credit('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}</figcaption></figure>`
 }
 function routeLink(url,title,provider){
  return `<a href="${esc(url)}" data-provider="${provider}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${title}${icon('arrow')}</a>`
 }
 function qr(v){
  const item=window.ROUTE_QR[v.id]
  return item?.[0]===v.route.amap?'data:image/png;base64,'+item[1]:null
 }
 function scanCode(v){
  const img=qr(v)
  if(!img)return
  info(`<div class="phoneRoute"><small>手机扫码　·　${v.route.exact?'高德步行路线':'高德查找'}</small>
  <h2>${v.name}</h2><img src="${img}" alt="打开高德地图 · ${v.name}">
  <p>${v.address}</p>
  <small>${v.route.exact?'打开后请核对目的地，起点和交通方式在高德里选。':'此处没有可靠的门店坐标，请按上面的名称和地址确认目的地。'}</small>
  <button data-copy="${esc(v.route.amap)}">复制地图链接</button></div>`)
 }
 function stopHeader(v){
  const {exact,amap,apple}=v.route
  const area=v.mode
  const caution=v.dated?v.dated+' 名录 · 营业待核，仅供查找。':v.street?.approximate?'这里只标一带，请按地名核实。':!v.street?'仅有地址，请核对店名与门牌。':area+'，请核对目的地。'
  return `<div class="entryMeta">${v.city}　·　${v.brand?v.brand.brand:v.when}<span>${v.brand?'门址 '+pad(v.ordinal):area}</span></div>
    <h2>${v.name}</h2>
    <div class="shopAddress">${v.address}　<button data-copy="${esc(v.address+'　'+v.name)}">复制地址</button></div>
    <div class="routeRow">
     ${routeLink(amap,exact?'高德导航':'高德查找','amap')}
     ${routeLink(apple,exact?'苹果地图':v.brand&&!v.main&&!v.dated&&v.id!=='ao-meicun'?'苹果导航':'苹果查找','apple')}
     ${qr(v)?`<button data-qr="${v.key}">${icon('qrcode')}手机扫码</button>`:''}</div>
    <div class="routeNote">${exact?(v.id==='fengmen'?'到街市一带，摊位沿街分布。':'以公开坐标为准，入口请认店招。'):caution}将打开外部地图。</div>`
 }
 function shopList(v){
  const list=v.family
  const mapped=list.filter(located).length
  const pending=list.filter(s=>s.dated).length
  const groups=Object.entries(list.reduce((counts,d)=>{counts[d.city]=(counts[d.city]||0)+1;return counts},{}))
  return `<section class="shopList">
   <div class="shopScope"><b>${pending?'历年门址':'本册收录'} ${list.length} 处</b><span>${mapped} 处落图${list.length>mapped?'　'+(list.length-mapped)+' 处仅门牌':''}</span></div>
   ${groups.length>1?`<div class="cityList">${groups.map(([city,n])=>`<button data-cityjump="${city}">${city} ${n}</button>`).join('')}</div>`:''}
   <p>${v.brand.countNote}</p>
   ${list.map((s,i)=>`${s.dated&&!list[i-1]?.dated?`<h4>旧名录 · ${pending} 处营业待核</h4>`:''}<button data-open="${s.key}" data-city="${s.city}" class="sibling"  aria-pressed="${v===s}">
    <i>${pad(s.ordinal)}</i><span>${s.city}　${s.shortName}<small>${s.address}${s.dated?'　· '+s.dated+' 记录':''}</small></span>
    <em>${s.dated?'待核':s===v?'此店':!located(s)?'仅门牌':icon('next')}</em></button>`).join('')}
  </section>`
 }
 function annals(v){
  return `<div class="almanac">${v.brand?`<small>${v.brand.brand}　·　招牌沿革，分店开业时间另计</small>`:''}
    ${v.years.map(([y,t])=>`<div><b>${y}</b><span>${t}</span></div>`).join('')}</div>`
 }
 function sourceList(v){
   const group=(title,rows)=>!rows?.length?'':`<h4>${title}</h4>${rows.map(([title,url])=>`<div>${credit(url,title)}</div>`).join('')}`
   return `<section class="sourceNote"><p>按 2026 年 12 月可查的资料整理。点标题可复制出处，营业状态与菜单请向店家核实。</p>
    ${group('此处地址与风物',v.sources)}${group('招牌与沿革',v.brand?.sources)}
    ${v.main?'':group('食记所据 · '+v.origin.name,v.origin.sources)}
    <p>${v.street?.note||'目前只按门牌查找。'} 地图路线由高德或苹果提供，本册不采集你的位置。</p></section>`
 }
 function panels(v){
  const other=v.main?'':`<h4>食记取自${v.origin.name}，各店供应可能不同</h4>`
  const taste=`<h3>${v.food}　·　${v.when}</h3>${other}<p>${v.story}</p>
    ${showStreet(v)}
    <small>${v.street?.note||''} 出发前请确认开放、预约和供应情况。</small>
    <div class="further"><h3>从今天读回去</h3><p>${v.tie}</p>${v.entries.map(n=>entryLink(articles[n])).join('')}${v.points.map(id=>returnTo(id,'风物笺')).join('')}</div>`
  const sections=[]
  if(v.brand)sections.push(['branches','门址 '+v.family.length,shopList(v)])
  if(v.years.length)sections.push(['history',v.brand?'沿革':v.id==='fengmen'?'时令':'记事',annals(v)])
  sections.push(['story',v.brand?'食记':'寻味',taste],['sources','出处',sourceList(v)])
  return sections
 }
 function chooseTab(key){
  const tabs=$$('.visitTabs button')
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.tab===key))
  for(const panel of $$('.visitPanel'))panel.hidden=panel.dataset.panel!==key
 }
 function address(v,tab){
  const items=panels(v)
  if(!items.some(a=>a[0]===tab))tab=v.family.length>1?'branches':'story'
  return `<article class="entry solo venueEntry">${stopHeader(v)}
   <nav class="visitTabs" aria-label="去处详目">${items.map(([k,title])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${title}</button>`).join('')}</nav>
   ${items.map(([k,,body])=>`<section class="visitPanel" data-panel="${k}" ${k===tab?'':'hidden'}>${v.note&&k!=='sources'&&k!=='history'?`<p class="storeNote">${v.note}</p>`:''}${body}</section>`).join('')}</article>`
 }
 function getState(){
  if(active==='place')return {loc:selected.id,from:sourceIdx,grouped}
  if(active==='directory')return category==='沿革年表'?{category,...chronicleState}:{category}
  if(active==='stop')return {mapMode,tab:$('.visitTabs [aria-pressed=true]')?.dataset.tab}
  return {}
 }
 function locateButton(d){
  const v=linked(d)[0]
  return v?`<button data-act="visit" data-dest="${v.key}">今日寻味 ${icon('arrow')}</button>`:`<button data-act="locate">图中定位 ${icon('recenter')}</button>`
 }
 return {chooseTab,scanCode,places,print,showPlace,showReadings,toggleGroup,hide,detail,placeIndex,allStops,records,address,showStops,directory,handleChronicle,clearCategory,forEntry,forMap,todaySearch,getState,locateButton}
}

;
// 近现代作品的编者札记。书目、篇目、影印页及转录本的区别见 prose.md。
window.PROSE_NOTES=[
  {
    id:'proseShimen',who:'丰子恺',book:'丰子恺创作选',part:'忆儿时 · 二',
    place:'石门湾',lon:120.44,lat:30.62,title:'月下蟹',heading:'半壳蟹肉，两碗饭',
    body:'父亲教孩子剥蟹，连剔肉的针都是现成的，折一只蟹爪便有了。剥下的肉攒在蟹壳里，拌上姜醋。凭半壳肉吃下两碗饭，还剩一点，父亲便夸奖。这时才可以空口尝一尝省下来的蟹肉。翻过一页，已经吃素的丰子恺却舍不得那只活蟹了。',
    note:'石门湾是丰子恺的家乡，取今浙江桐乡石门镇示意。旧本接着写杀生之悔，有些选段在此之前收笔。',
    source:'上海仿古书店 1936 年版 · 第 143 至 145 页',
    url:'https://commons.wikimedia.org/wiki/File:NLC416-16jh004763-88653_%E8%B1%90%E5%AD%90%E6%84%B7%E5%89%B5%E4%BD%9C%E9%81%B8.pdf?page=148',
    refs:[{label:'东莞报业 · 吃蟹节选',url:'https://pub.timedg.com/a/2020-10/23/AP610d8e37e4b0a86f2ebdd882.html'},{label:'桐乡新闻网 · 故乡石门湾',url:'https://txhistory.zjol.com.cn/txnews/system/2008/11/13/010753332.shtml'}],
    kind:'水鲜',season:'秋',pair:'crab',
    bridge:'袁枚最爱亲手剥的乐趣。读过丰子恺的下一页，还能像从前那样痛快地说一声妙吗？'
  },
  {
    id:'proseSuzhou',who:'陆文夫',book:'美食家',part:'朱自冶吃头汤面',
    place:'苏州',lon:120.62,lat:31.298,title:'头汤面',heading:'跑堂的为什么停了停',
    body:'报了面名，跑堂的却等着。面要硬些？蒜叶添不添？虾仁盖在面上，还是另拿一只盘子盛？等这一串交代完，朱自冶最在意的那件事，倒用不着吩咐。煮面水用得久了会发浑，要碰上清水，先得自己摸黑起床。',
    note:'小说写旧苏州。朱自冶是书中人物，书里虽写到朱鸿兴，今天去哪家店、几点开门，还得另查。',
    source:'群学书院 · 《美食家》选段 01，2020 年 7 月 9 日',
    url:'https://www.thepaper.cn/newsDetail_forward_8191884',
    refs:[{label:'中国作家网 · 初刊《收获》1983 年第 1 期',url:'https://www.chinawriter.com.cn/n1/2022/0525/c404030-32430027.html'},{label:'黄山学院馆藏 · 人民文学出版社 2006 年版',url:'https://tsg.hsu.edu.cn/eb/06/c1580a125702/page.htm'}],
    kind:'席点',season:'四时',pair:'ao',
    bridge:'苏州这位面客赶的是第一锅清水，昆山那碗奥灶面追的却是端到桌前还够不够烫。'
  },
  {
    id:'proseGaoyou',who:'汪曾祺',book:'汪曾祺自选集',part:'故乡的食物 · 端午的鸭蛋',
    place:'高邮',lon:119.43,lat:32.78,title:'咸鸭蛋',heading:'这只蛋可切不得',
    body:'汪曾祺不大喜欢袁枚，偏把〈腌蛋〉这一条抄给读者看。高邮的咸蛋，袁枚要带壳切开待客。轮到高邮孩子过端午，这一刀可得省下。淡青的壳，形状还得秀气，特意挑来挂在衣襟上。吃时只敲开一头，等把壳洗净，天一黑，萤火虫住进去，又好看一回。',
    note:'〈故乡的食物〉从《自选集》第 95 页起。两边翻翻，还会遇到一字之差。中国作家网所载汪文引作「高文端公」，本册《随园食单》的录文作「高文瑞公」。',
    source:'中国作家网 · 《活着多好呀》书摘，2018 年 11 月 27 日',
    url:'https://www.chinawriter.com.cn/n1/2018/1127/c405084-30428152.html',
    refs:[{label:'维基文库 · 《随园食单》第五节〈腌蛋〉',url:'https://zh.wikisource.org/zh-hans/隨園食單/第五節#醃蛋'},{label:'商务印书馆 · 2015 年版目录',url:'https://www.cp.com.cn/book/858c1e26-0.html'},{label:'上海交大报 · 高邮及篇内分节',url:'https://news.sjtu.edu.cn/ztzl_syh/20201218/138095.html'}],
    kind:'席点',season:'夏',pair:'crab',
    bridge:'翻到苏州蟹宴那一笺，袁枚又赞成让客人自己动手。端上来之前，哪一种壳该由主人打开？'
  },
  {
    id:'proseKunming',who:'汪曾祺',book:'汪曾祺自选集',part:'昆明的雨',
    place:'昆明',lon:102.71,lat:25.04,title:'火炭梅',heading:'雨里有一团火',
    body:'卖杨梅的姑娘只占了人家台阶的一角，隔一会儿喊一声。汪曾祺先听见昆明的雨季又柔和了些，才让人看见果子上那团黑红的火。说它不酸，他一口咬定。拿它同苏州洞庭山、井冈山的杨梅比高下，他倒添了两个字，叫「好像」。',
    note:'文末署 1984 年 5 月 19 日。图取雨季的昆明街头，文中没有写出卖果子的街名。',
    source:'人民文学出版社 · 《汪曾祺全集》选文，2022 年 3 月 14 日',
    url:'https://m.thepaper.cn/newsDetail_forward_17096614',
    refs:[{label:'商务印书馆 · 2015 年版第 45 页起',url:'https://www.cp.com.cn/book/858c1e26-0.html'}],
    kind:'果蔬',season:'夏',pair:'xishan',
    bridge:'汪曾祺拿洞庭山的鲜果来比。杨忠明记得西山外婆把杨梅浸在酒里，甜味还得再等等。'
  },
  {
    id:'proseShaoxing',who:'周作人',book:'雨天的书',part:'故乡的野菜',
    place:'绍兴',lon:120.58,lat:30,title:'荠菜炒年糕',heading:'上市的是哪一种野菜',
    body:'妻子逛北京西单市场回来，说有荠菜卖。周作人却写起在浙东，孩子拿剪刀和小篮，蹲在后园里找荠菜。歌谣里常陪着荠菜的马兰头，后来有人挑进城卖了。荠菜还得自己剪来炒年糕。北京有现成的卖，记忆里最有趣的那一段，却得蹲下来才有。',
    note:'原文写浙东。取作者故乡绍兴示意，买菜的消息来自北京。影印本篇末署民国十三年二月。',
    source:'《周作人随笔抄》文求堂 1939 年版 · 第 16 至 17 页',
    url:'https://commons.wikimedia.org/wiki/File:SSID-13395250_%E5%91%A8%E4%BD%9C%E4%BA%BA%E9%9A%A8%E7%AD%86%E6%8A%84.pdf?page=23',
    refs:[{label:'澎湃新闻 · 〈故乡的野菜〉录文',url:'https://www.thepaper.cn/newsDetail_forward_21280559'},{label:'《雨天的书》目录 · 〈故乡的野菜〉',url:'https://www.yuntaigo.com/book.action?recordid=bmZvbmh6a2M5Nzg3MDIwMTQxODA3'},{label:'商务印书馆 · 作者籍贯与篇目',url:'https://www.cp.com.cn/book/978-7-02-006361-1_38.html'}],
    kind:'果蔬',season:'春',pair:'urumqi',
    bridge:'在浙东后园，孩子自己挑菜。在乌鲁木齐，纪昀想买一口嫩的，才知道菜摊上谁说了算。'
  },
  {
    id:'proseNanjing',who:'周作人',book:'雨天的书',part:'喝茶',
    place:'南京',lon:118.78,lat:32.05,title:'茶馆干丝',heading:'别等第三回麻油',
    body:'听说有位方丈做的干丝数第一。周作人也尝过，早忘了。记得的却是南京下关江天阁，学生们怎样守着一碗干丝。端来就吃，顷刻见底。且等再添一回麻油，换过开水，正好动筷。再拖一回，碗就给撤下去了。',
    note:'旧选本题〈喫茶〉，今从《雨天的书》目录。文中记下关，未据此推算茶馆旧址。',
    source:'《周作人随笔抄》文求堂 1939 年版 · 第 31 至 32 页',
    url:'https://commons.wikimedia.org/wiki/File:SSID-13395250_%E5%91%A8%E4%BD%9C%E4%BA%BA%E9%9A%A8%E7%AD%86%E6%8A%84.pdf?page=38',
    refs:[{label:'《雨天的书》目录 · 〈喝茶〉',url:'https://www.yuntaigo.com/book.action?recordid=bmZvbmh6a2M5Nzg3MDIwMTQxODA3'},{label:'中国能源报 · 〈话说干丝〉',url:'https://paper.people.com.cn/zgnyb/html/2024-01/01/content_26035502.htm'}],
    kind:'茶',season:'四时',pair:'qingzhou',
    bridge:'南京的学生要等一等才能动筷，青州的李清照夫妇先猜书，猜赢了倒未必喝得成茶。'
  },
  {
    id:'proseYangzhou',who:'朱自清',book:'朱自清散文',part:'说扬州',
    place:'扬州',lon:119.43,lat:32.39,title:'烫干丝',heading:'给下一笼留个空',
    body:'开水浇下去，立刻又把水逼干。细细的豆腐丝拢成一座小山，顶上搁虾米、笋丝。朱自清说到扬州这一碟，心里已经有了下一笼菜包子。北平的煮干丝味浓，他也肯吃，只是得挪个位置，请它到饭桌上当道菜。',
    note:'文中早上、下午都能上茶馆。这里取扬州的烫法，和作者在北平吃的煮干丝对照。',
    source:'可阅文学网录文 · 据篇末题注，原载《人间世》第 16 期',
    url:'https://www.kepub.net/book/20608/10001?collectionNo=714836',
    refs:[{label:'中国能源报 · 朱自清论两种干丝',url:'https://paper.people.com.cn/zgnyb/html/2024-01/01/content_26035502.htm'},{label:'人民文学出版社 2005 年版目录 · 第 178 页起',url:'https://book.douban.com/subject/1398457/'}],
    kind:'茶',season:'四时',pair:'xun',
    bridge:'朱自清从一碟干丝盘算接下来能吃几样。到常熟，面碗边多了几碟，兴许是来了远客。'
  },
  {
    id:'proseShanghai',who:'张爱玲',book:'流言',part:'公寓生活记趣',
    place:'上海',lon:121.47,lat:31.23,title:'臭豆腐干',heading:'下楼走得比上楼急',
    body:'叫卖声一起，六楼上的张爱玲就知道，卖臭豆腐干的来了。从窗口放只篮子下去多方便。她在纸上想了想，转眼已经抓只碗，奔下六层楼梯。那副担子走得好快，追到老远的街上才买着。上楼呢？这回有空等电梯了。',
    note:'随散文标上海。楼下叫卖的担子一路在走，住处和买到豆腐干的地方隔着一段路。',
    source:'澎湃号转载 · 据篇末，原载 1943 年 12 月《天地》第 3 期',
    url:'https://www.thepaper.cn/newsDetail_forward_7752033',
    refs:[{label:'《流言》1945 年本 · 影印本目录',url:'https://commons.wikimedia.org/wiki/File:NLC416-08jh011072-9740_%E6%B5%81%E8%A8%80.pdf'},{label:'中国作家网 · 〈张爱玲笔下谈吃〉',url:'https://www.chinawriter.com.cn/2013/2013-09-02/172711.html'}],
    kind:'席点',season:'四时',pair:'chamdo',
    bridge:'上海这碗豆腐干，要追着担子去买。周蔼联一路走到察木多，才碰到一个会做豆腐的兵。'
  },
  {
    id:'proseWenzhou',who:'琦君',book:'琦君散文精选',part:'春酒',
    place:'温州',lon:120.65,lat:28,title:'八宝酒',heading:'八样之外还缺一味',
    body:'邻居来问八宝酒的分量，母亲嘴上说随意，又把每样材料细细讲一遍。冬至泡下去的酒，过了元宵正好请客。许多年后，琦君照样泡了一回，倒给儿子。他挑出的毛病，竟在那八样东西之外。这一回用的是美国葡萄酒，家乡那一坛用的可是自家酿的酒。',
    note:'图取温州，所忆故乡在瓯海。母亲的称谓随原文。后来给儿子斟酒的地方，文中未明说。',
    source:'温州妇联 · 〈春酒〉朗读配文，2019 年 2 月 1 日',
    url:'https://m.thepaper.cn/newsDetail_forward_2948087',
    refs:[{label:'崇文书局 2017 年青少版 · 目录',url:'https://www.yuntaigo.com/book.action?recordid=a2ZubWFobGM5Nzg3NTQwMzQzODY2'},{label:'温州大学 · 琦君纪念馆与故乡旧事',url:'https://wzr.wzu.edu.cn/info/1119/17082.htm'}],
    kind:'席点',season:'春',pair:'chengdu',
    bridge:'杜甫在成都招待客人，嫌家里只有旧酒。琦君想重摆家乡的酒席，偏偏缺了自家那一坛。'
  },
  {
    id:'proseBeiping',who:'梁实秋',book:'雅舍谈吃',part:'酸梅汤与糖葫芦',
    place:'北平',lon:116.39,lat:39.91,title:'酸梅汤',heading:'冰放在罐子外头',
    body:'进琉璃厂信远斋，先看那只大木桶。桶里套着白瓷罐，中间塞满碎冰。这样镇出来的酸梅汤，喝到碗底也没有一滴化开的冰水。店里也卖酸梅卤，回家加水便成。可梁实秋总觉得差点意思。莫非站在木桶旁边慢慢喝，也算一味？',
    note:'北平取今北京。只读旧铺里的冰镇办法。作者还写过自己买乌梅和冰糖试做的经过。',
    source:'楚尘文化 · 《梁实秋散文集》选文，2023 年 6 月 21 日',
    url:'https://m.thepaper.cn/newsDetail_forward_23566159',
    refs:[{label:'中国作家网 · 中国妇女出版社 2019 年版第 33 页起',url:'https://www.chinawriter.com.cn/n1/2020/0326/c405086-31648601.html'}],
    kind:'席点',season:'夏',pair:'beijing',
    bridge:'敦崇在北京街头把一片西瓜叫作清凉饮，边走边吃。梁实秋偏要停在那只木桶旁边。'
  },
  {
    id:'proseJinan',who:'梁实秋',book:'雅舍谈吃',part:'豆汁儿',
    place:'济南',lon:117,lat:36.67,title:'豆汁儿',heading:'馋出来的一个儿字',
    body:'离开北平以后，梁实秋惦记那碗烫嘴的豆汁儿，喝一口还得就一筷子辣萝卜丝。路过济南，车站附近一家小饭铺墙上贴着「豆汁」两字。他叫来一碗，是豆浆。再看那张纸，店家写得明明白白。那个「儿」字，是他自己替人家添上的。',
    note:'图上济南是遇见豆浆的地方。豆汁儿是作者想喝的北平旧味，两种饮料在文中都出现了。',
    source:'楚尘文化 · 2023 年 6 月 21 日所刊选文后半，济南段',
    url:'https://m.thepaper.cn/newsDetail_forward_23566159',
    refs:[{label:'中国作家网 · 《雅舍谈吃》分篇目录，第 41 页起',url:'https://www.chinawriter.com.cn/n1/2020/0326/c405086-31648601.html'}],
    kind:'席点',season:'四时',pair:'qaidam',
    bridge:'柴达木的酥茶喝惯了，清茶都嫌淡。梁实秋惦着那点酸味，连看招贴也照着自己的口味读。'
  },
  {
    id:'proseMeishi',who:'唐鲁孙',book:'中国吃',part:'吃在北平',
    place:'北平',lon:116.39,lat:39.91,title:'牛肉馅饼',heading:'半夜看哪扇门开',
    body:'煤市桥卖馅饼粥，路东一家，路西也一家。进哪一家，钱都落进同一位东家的口袋。这边上门板歇业，那边便把门板卸下来。唐鲁孙接着夸牛肉饼，能摊到满满一铛。我倒想半夜到街心站一站，看这一顿宵夜该往左拐，还是往右拐。',
    note:'据唐鲁孙追记，图取今北京。馅饼粥是馆名，文内两处旧柜的轮班不代表今天的营业时间。',
    source:'澎湃号转载 · 据三联书店 2014 年《北平味儿》，馅饼粥段',
    url:'https://www.thepaper.cn/newsDetail_forward_20306352',
    refs:[{label:'《中国吃》广西师范大学出版社 2004 年版目录',url:'https://book.douban.com/subject/1064014/'}],
    kind:'席点',season:'四时',pair:'bianjing',
    bridge:'孟元老记得州桥夜市摆到三更。唐鲁孙写一条街如何整夜有得吃，只消看两边的门板。'
  }
]

;
// 引句据各篇所列的维基文库录文。修订号、地名与时令的取法见 tastes.md。
window.TASTE_NOTES=[
 {
  id:'tasteWuyi',who:'林洪',era:'南宋',book:'山家清供',part:'卷上〈拨霞供〉',
  place:'武夷山',lon:117.95,lat:27.65,title:'拨霞供',kind:'席点',season:'冬',
  heading:'一杯之后才分筷子',
  quote:'候汤响，一杯后各分以箸',
  body:'武夷山落雪，林洪访止止师，得了只兔子，偏巧没人掌勺。止止师说，把风炉摆到席上来。兔肉切薄，拌过酒、酱和椒料。汤响了，过一杯的工夫，再给每人分一双筷子，自己夹一片，在滚汤里拨到熟。五六年后，林洪在京城赴宴，又见这道菜。山里那一顿，忽然远得像隔了一辈子。',
  note:'头一席在武夷六曲一带，第二席在京师。时令按雪景归入冬季，原书没写月份。',
  source:'维基文库 · 据明刻《夷门广牍》本，修订 2621257',
  url:'https://zh.wikisource.org/zh-hans/山家清供#撥霞供',
  pair:'crab',bridge:'袁枚爱自己剥蟹，林洪爱围炉各自动筷。做东的人，留多少事给客人做才有趣？'
 },
 {
  id:'tasteSuzhou',who:'沈复',era:'清',book:'浮生六记',part:'卷二〈闲情记趣〉',
  place:'苏州',lon:120.62,lat:31.3,title:'花下粥',kind:'席点',season:'春',
  heading:'雇来一副担，添了一位客',
  quote:'担者颇不俗，拉与同饮。',
  body:'苏州南园菜花黄了，带酒去看花，酒凉了怎么办？芸看中了街头那副馄饨担。撤锅，悬砂罐，能煎茶。换回锅，又能热酒菜。卖馄饨的姓鲍，百钱就肯出这一趟门。到了柳荫下，一伙人坐定，把鲍师傅也拉来喝酒。日头快落了，沈复还想吃粥，鲍师傅又去买了米来煮。',
  note:'书中明写苏城南园。芸出的主意，沈复记的游事。雇来了馄饨担，席上倒没写吃馄饨。',
  source:'维基文库 · 《浮生六记》卷二，修订 14197382',
  url:'https://zh.wikisource.org/zh-hans/浮生六記/卷二_閑情記趣',
  pair:'chengdu',bridge:'成都席上，杜甫还在问要不要招呼邻翁。苏州柳荫下，挑担的人已经坐下来喝酒了。'
 },
 {
  id:'tasteHangzhou',who:'吴自牧',era:'南宋',book:'梦粱录',part:'卷十六〈面食店〉',
  place:'杭州',lon:120.17,lat:30.24,title:'银丝冷淘',kind:'席点',season:'四时',
  heading:'要冷，还是要绝冷',
  quote:'或热，或冷，或温，或绝冷',
  body:'一长串面食名目，读到银丝冷淘，先记下这个「冷」字。往下读到杭州人点菜，才知冷还有一等，叫「绝冷」。桌桌都有人吩咐冷热，跑堂的听遍了，赶到厨下，从头唱一遍。吴自牧说他端出来样样都对。再读下去，万一端错了，挨骂、罚工，重了连差事都保不住。',
  note:'篇中先列面名，后写全店点菜的规矩。冷热四等是客人的各样吩咐，未专指冷淘。',
  source:'维基文库 · 《梦粱录》卷十六，修订 1161600',
  url:'https://zh.wikisource.org/zh-hans/夢粱錄/卷16#面食店',
  pair:'ao',bridge:'昆山讲究面、汤、碗都热。换到临安，端碗的人还得记清哪一桌偏偏要凉透。'
 },
 {
  id:'tasteWuzhou',who:'周去非',era:'南宋',book:'岭外代答',part:'卷十〈嘉鱼〉',
  place:'梧州',lon:111.31,lat:23.47,title:'自裹嘉鱼',kind:'水鲜',season:'四时',
  heading:'锅里那点油打哪儿来',
  quote:'不别用油，谓之自裹。',
  body:'要煎一尾嘉鱼，梧州人先把鱼搁进一口干锅。周去非写到这儿，留了两个字的工夫，「少焉」。等上一小会儿，鱼身上、肚子里的膏脂化开，锅底就有油了。拿自己的油煎自己，当地还给这件事取了个极贴身的名字，叫作「自裹」。',
  note:'同卷〈冰井火山〉把产地系在梧州隔江的火山一带。书中说鱼形似大鲥鱼，鱼种留待考。',
  source:'维基文库 · 《岭外代答》卷十，修订 1344169',
  url:'https://zh.wikisource.org/zh-hans/嶺外代答/卷10#嘉魚',
  pair:'ningguta',bridge:'杨宾嫌北地的牛鱼空有一身肥。到了梧州，嘉鱼少了这一身膏，倒难用这口干锅。'
 },
 {
  id:'tasteNanjing',who:'张岱',era:'晚明旧事',book:'陶庵梦忆',part:'卷三〈闵老子茶〉',
  place:'南京',lon:118.79,lat:32.02,title:'惠泉煮茶',kind:'茶',season:'秋',
  heading:'运这一瓮水，得等风',
  quote:'山石磊磊藉瓮底，舟非风则勿行',
  body:'在南京桃叶渡，张岱喝到一盏茶。闵汶水说用的是惠泉。张岱不信，水一路颠来，怎么还留着那股棱角？这一问，把运水的船都问了出来。夜静了等新泉，汲来装进垫着山石的瓮里，行船还得挑有风的时候。茶喝到末了，两个人交上了朋友。',
  note:'戊寅九月，张岱在留都访茶。取水与行船的讲究据他笔下闵汶水所说。',
  source:'维基文库 · 《陶庵梦忆》卷三，修订 2703867',
  url:'https://zh.wikisource.org/zh-hans/陶庵夢憶/卷03#閔老子茶',
  pair:'huishan',bridge:'苏轼揣着茶去无锡试泉，闵汶水把泉水运到南京来。要喝这一盏，究竟该让谁走远路？'
 },
 {
  id:'tasteLuoyang',who:'杨衒之',era:'东魏',book:'洛阳伽蓝记',part:'卷三 · 正觉寺条',
  place:'洛阳',lon:112.62,lat:34.73,title:'鲫鱼羹',kind:'水鲜',season:'四时',
  heading:'席上让给羊肉的头名',
  quote:'乡曲所美，不得不好。',
  body:'王肃从江南到了北方，起初常吃鲫鱼羹，不碰羊肉。几年后在殿上吃得香，连孝文帝都问他，羊肉跟鱼羹，哪样好？他拿列国作比，把齐鲁那样的大邦给了羊肉，小国留给鱼。偏有人追问，怎么自己爱吃的倒是小国呢？这一回，王肃只答了八个字。',
  note:'东魏时追记北魏旧事。取汉魏洛阳故城一带。宫宴随王肃的故事写在寺院条下。',
  source:'维基文库 · 《洛阳伽蓝记》卷三，修订 1497103',
  url:'https://zh.wikisource.org/zh-hans/洛陽伽藍記/卷三',
  pair:'lu',bridge:'两个人都在洛阳。王肃被人问出了家乡的鲫鱼羹，张翰被一阵秋风勾回了吴江。'
 },
 {
  id:'tasteXushui',who:'李渔',era:'清初',book:'闲情偶寄',part:'饮馔部 · 蔬食第一〈菜〉',
  place:'徐水',lon:115.65,lat:39.02,title:'安肃黄芽',kind:'果蔬',season:'四时',
  heading:'一棵菜牵出三座城',
  quote:'此菜萃于京师，而产于安肃',
  body:'李渔给青菜排座次，头一名是黄芽，大的一棵有好几斤，叫人吃得忘了肉味。安肃种出来，京城里聚得多。等李渔搬到南京，饭桌上见了菜，就想起北京。原以为他惦记着北方的黄芽，读到末尾，才见他问，连菜都忘不了，何况当初留宿管饭的人呢？',
  note:'取黄芽产地安肃，今河北保定徐水一带。京师是集散地，白门是李渔回想旧游的地方。',
  source:'维基文库 · 《闲情偶寄》饮馔部，修订 2153409',
  url:'https://zh.wikisource.org/zh-hans/閑情偶寄/飲饌部/蔬食第一',
  pair:'bsMei',bridge:'李渔从一棵菜想起招待过他的主人。苏轼干脆把老朋友的名字送给了家乡的菜。'
 },
 {
  id:'tasteYangzhou',who:'李斗',era:'清',book:'扬州画舫录',part:'卷一〈草河录上〉',
  place:'扬州',lon:119.43,lat:32.4,title:'双虹楼烧饼',kind:'席点',season:'四时',
  heading:'东窗看河，茅檐下看人',
  quote:'茆檐荜门，每旦络绎不绝。',
  body:'扬州北门桥边的双虹楼，东墙开窗，坐下能望见河。窗外的河，李斗一笔带过。窗里的烧饼，糖馅、肉馅、干菜馅，倒肯细细分说。再往下，茶楼一家一味，春饼、稍麦、淮饺，各有去处。写到小茶肆，忽然连店名都没了。茅檐底下，每天早晨来吃的人却没断过。',
  note:'按北门桥双虹楼落到扬州城。末句另写城内外的小茶肆，未把两处的点心合成一张单子。',
  source:'维基文库 · 《扬州画舫录》卷一，修订 2330954',
  url:'https://zh.wikisource.org/zh-hans/揚州畫舫錄/01#草河錄上',
  pair:'lnGuangzhou',bridge:'李斗写茶楼，数得出烧饼的馅。鲁迅去广州陶陶居那天，能从日记里数清的却是买了几本书。'
 },
 {
  id:'tasteBeijing',who:'陆游',era:'南宋',book:'老学庵笔记',part:'卷二 · 李和炒栗条',
  place:'北京',lon:116.35,lat:39.88,title:'李和炒栗',kind:'果蔬',season:'四时',
  heading:'栗子送到了，才报家门',
  quote:'三节人亦人得一裹',
  body:'汴京有个炒栗子的李和，旁人怎么学也赶不上。刚夸过李和，陆游就把人带到了燕山。南宋使臣来到这里，有两个人上前送炒栗，连随行的人也一人分得一包。到这会儿，送栗子的才报出父亲的名字，抹着泪走了。至于李和的栗子究竟好吃在哪儿，陆游从头到尾没说。',
  note:'取使者收到炒栗的燕山，今北京一带。李和出名在汴京。陆游记旧闻，没说栗子加糖。',
  source:'维基文库 · 《老学庵笔记》卷二，修订 2257598',
  url:'https://zh.wikisource.org/zh-hans/老學庵筆記/卷二',
  pair:'bianjing',bridge:'孟元老还记得汴京夜市上盛东西的梅红匣子。到了燕山，一包炒栗也能捎来一座旧京城。'
 },
 {
  id:'tasteMidu',who:'徐霞客',era:'明',book:'徐霞客游记',part:'滇游日记十二 · 己卯八月十九日',
  place:'弥渡',lon:100.49,lat:25.34,title:'水磨麦面',kind:'席点',season:'秋',
  heading:'先见白瓦，后见白面',
  quote:'以水运机，磨麦为面，甚洁白',
  body:'徐霞客顺着溪水出峡，拐了几道弯，才望见一间挨一间的小屋，都贴着水，瓦都是白的。走到这里，他认出了磨坊。水带着磨转，磨出的面粉也白。这样多的磨坊，叫他看出迷渡这片平地稻多，麦子还要多。再跟他走一程，进城买的却是米。',
  note:'迷渡即今云南弥渡一带。磨坊在入城之前。这里的面是麦粉，日记没有写他吃面条。',
  source:'维基文库 · 《徐霞客游记》滇游日记十二，修订 877345',
  url:'https://zh.wikisource.org/zh-hans/徐霞客遊記/滇遊日記十二#十九日',
  pair:'chamdo',bridge:'徐霞客看见一排水磨，周蔼联遇到一个会做豆腐的兵。赶路的人把粮食怎样变成吃食也记进了行程。'
 }
];

;
// 片名用于归册。正文为编者札记，材料层次和分段位置见各条及 films.md。
window.FILM_NOTES = [
  {
    id: 'filmSuzhou', who: '舌尖上的中国', book: '舌尖上的中国',
    part: '第二季 · 第七集〈三餐〉· 苏州细面',
    place: '苏州', lon: 120.62, lat: 31.3, title: '苏州细面', kind: '席点', season: '四时',
    heading: '从锅到碗的一小段路',
    body: '看面师捞面，先别忙着猜碗底是什么汤。细面从锅里出来，得把煮面水留在锅里。到了碗口，又得把碗里的汤留在碗里。两处都办妥了，食客坐下来，只觉得面汤清爽。最容易漏看的一道工夫，恰好是那几滴没落下去的水。',
    note: '据央视网〈苏州细面〉短片简介。只取装碗一事，未据此认定店名或浇头。',
    source: '央视网 · 苏州细面 · 2014.05.30',
    url: 'https://tv.cctv.com/2014/05/30/VIDE1401455170186966.shtml',
    refs: [
      {label: '央视网 · 第七集〈三餐〉播出消息 · 2014.05.30', url: 'https://tv.cctv.com/2014/05/30/VIDE1401424243472653.shtml'},
      {label: '央视网 · 第七集〈三餐〉正片 · 2018.02.16', url: 'https://tv.cctv.com/2018/02/16/VIDEyxzwAa6TUTrjxku5sSQV180216.shtml'}
    ],
    pair: 'ao', bridge: '昆山讲究连碗都要热，苏州这位面师还得管住水。两处的工夫都在面快上桌时。'
  },
  {
    id: 'filmPucai', who: '舌尖上的中国', book: '舌尖上的中国',
    part: '第二季 · 第四集〈家常〉· 江苏淮安蒲菜水饺',
    place: '淮安', lon: 119.14, lat: 33.5, title: '蒲菜水饺', kind: '果蔬', season: '四时',
    heading: '隔着面皮听一声脆',
    body: '要给没吃过蒲菜的人讲一个「脆」字，扬州的办法好。把蒲菜切碎，和在蛋液里摊饼，嘴里先有一层软软的鸡蛋，便尝得出碎菜有多脆。到了淮安，蒲菜包进了水饺。这回连菜的影子也藏好了，第一口还找得着它吗？',
    note: '据央视网短片简介。蛋饼在扬州，水饺在淮安。〈家常〉依首播列第四集，2018 年央视网页标第五集。',
    source: '央视网 · 江苏淮安蒲菜水饺 · 2014.05.09',
    url: 'https://tv.cctv.com/2014/05/09/VIDE1399645665547150.shtml',
    refs: [
      {label: '央视网 · 第四集〈家常〉预告 · 2014.05.02', url: 'https://tv.cctv.com/2014/05/02/VIDE1399039566649801.shtml'},
      {label: '央视网 · 标作第五集的〈家常〉正片 · 2018.02.16', url: 'https://tv.cctv.com/2018/02/16/VIDEiEuzvbyDCOnyJFnsyFim180216.shtml'}
    ],
    pair: 'ling', bridge: '蒲菜的脆有鸡蛋衬着。南湖菱从嫩吃到老，原来那点脆会慢慢让给糯。'
  },
  {
    id: 'filmSuichang', who: '舌尖上的中国', book: '舌尖上的中国',
    part: '第一季 · 第一集〈自然的馈赠〉· 包根基挖冬笋',
    place: '遂昌', lon: 119.28, lat: 28.59, title: '冬笋', kind: '果蔬', season: '冬',
    heading: '笋在脚下，先抬头',
    body: '遂昌的包根基找冬笋，先看竹梢的颜色，再低头顺着竹鞭找。摄制组跟他上山那年，笋多，下锄也准。过了几年，记者赶上一个笋少的冬天，老包忙了整整一上午，只挖到一小堆。眼力还是那副眼力，山里的收成却换了。',
    note: '央视网短片题名核人名。找笋的办法和两年收成的差别，见上观新闻回访。',
    source: '央视网 · 包根基毛竹林挖冬笋的故事 · 2014.05.19',
    url: 'https://tv.cctv.com/2014/05/19/VIDE1400496483995897.shtml',
    refs: [{label: '上观新闻 · 杨钰莹回访老包 · 2018.02.14', url: 'https://www.shobserver.cn/wx/detail.do?id=80031'}],
    pair: 'huangzhou', bridge: '苏轼见满山竹子，就觉出笋香。老包也看竹子，得看出哪一株底下值得下锄。'
  },
  {
    id: 'filmChagan', who: '舌尖上的中国', book: '舌尖上的中国',
    part: '第一季 · 第一集〈自然的馈赠〉· 石宝柱查干湖捕鱼',
    place: '查干湖', lon: 124.28, lat: 45.25, title: '冬捕胖头鱼', kind: '水鲜', season: '冬',
    heading: '冰面上也开鱼花',
    body: '查干湖的胖头鱼，脑袋大得叫人一眼认得。难在鱼还没露头时。《舌尖》请出了鱼把头石宝柱。再读当地冬捕的报道，才知道鱼把头也要认「花」。冰层里凝住的一点点气泡，连同冰色、雪面的动静，都是决定往哪儿下网的线索。',
    note: '石宝柱见央视网短片题名。鱼花、看冰和当地的胖头鱼另据《新华每日电讯》，未当作他的口述。',
    source: '央视网 · 石宝柱查干湖捕鱼的故事 · 2014.05.19',
    url: 'https://tv.cctv.com/2014/05/19/VIDE1400497210359858.shtml',
    refs: [{label: '新华每日电讯 · 褚晓亮写冬捕 · 2025.02.07', url: 'https://www.news.cn/20250207/ef103766124645c5879c4dcbb87826a8/c.html'}],
    pair: 'ningguta', bridge: '杨宾记宁古塔，河一开冰，捕鱼的人就多了。查干湖的这张大网等的是冰封。'
  },
  {
    id: 'filmCrabRice', who: '风味人间', book: '风味人间',
    part: '第一季 · 第一集〈山海之间〉· 秃黄油拌饭',
    place: '苏州', lon: 120.62, lat: 31.3, title: '秃黄油拌饭', kind: '水鲜', season: '秋',
    heading: '蟹剥好了，还得催饭',
    body: '一碗秃黄油里，母蟹的黄稍硬，公蟹的膏绵软。两样都拆出来了，偏要问一句，饭呢？《风味人间》播出后，记者马越在北京赴宴，面前正好分到两只小碗，一碗膏黄，一碗白饭。陈晓卿席间还惦记着白饭够不够烫。',
    note: '前一句据报道所引节目文案，后半是北京席间事。图上标这碗饭所说的苏州风味。',
    source: '界面新闻 · 马越记陈晓卿的风味之宴 · 2018.12.19',
    url: 'https://www.jiemian.com/article/2719922.html',
    refs: [
      {label: 'WeTV · 〈山海之间〉第一集', url: 'https://wetv.vip/zh-cn/play/yjx9i5xl83zfaio/w00303n5ggu'},
      {label: '苏州市旅游局 · 第一集播出后访苏州厨下 · 2018.11.07', url: 'https://www.ourjiangsu.com/a/20181107/15415833616.shtml'}
    ],
    pair: 'crab', bridge: '袁枚要把剥蟹的乐趣留给自己。吃秃黄油拌饭，轮到客人动手时，只剩一个「拌」字。'
  },
  {
    id: 'filmNianzhuan', who: '风味人间', book: '风味人间',
    part: '第一季 · 第一集〈山海之间〉· 孟津碾转',
    place: '孟津', lon: 112.44, lat: 34.83, title: '碾转', kind: '席点', season: '夏',
    heading: '趁麦粒里还有浆',
    body: '小满前后，青麦粒趁嫩，炒过再碾，磨下来的竟是一截截淡青的短条。问陈晓卿，河南吃食那么多，怎么挑中了碾转？他看中的是能吃到它的日子太短。清人李光庭也记过这味尝新，乡邻之间索性把麦粒送来送去。',
    note: '孟津据首集菜目。邻里相赠见李光庭《乡言解颐》卷四〈碾转〉，书里没说这事在孟津。',
    source: '大河报 · 王峰访陈晓卿 · 2018.11.07',
    url: 'https://hn.chinaso.com/dyp/detail/20181107/1000200033078121541551918965621074_1.html',
    refs: [
      {label: '北京晚报 · 首集菜目中的孟津 · 2018.11.02', url: 'https://www.chinanews.com/cul/2018/11-02/8666770.shtml'},
      {label: '李光庭 · 《乡言解颐》卷四〈碾转〉', url: 'https://zh.wikisource.org/zh-hans/鄉言解頤'},
      {label: 'WeTV · 〈山海之间〉第一集', url: 'https://wetv.vip/zh-cn/play/yjx9i5xl83zfaio/w00303n5ggu'}
    ],
    pair: 'urumqi', bridge: '麦子还嫩就有人送上门。纪昀在乌鲁木齐想买把嫩菜，卖菜人却要等它长老。'
  },
  {
    id: 'filmStarch', who: '风味人间', book: '风味人间',
    part: '第四季 · 第一集〈麦浪涌万年〉· 广州澄面',
    place: '广州', lon: 113.26, lat: 23.13, title: '澄面', kind: '席点', season: '四时',
    heading: '洗面水也有去处',
    body: '洗一团面，若只盯着手里揉来揉去的那一团，就会错过广州的澄面。导演陈磊讲起这一集，把两地的吃食放在同一盆水里说。留在手上的是面筋，江南人拿去做菜。洗进水里的淀粉另收起来，晒干了，才轮到澄面出场。',
    note: '据《新京报》访谈。用一团面说明两样吃食的关系，图上取广州，未指认茶楼。',
    source: '新京报 · 陈磊谈第一集的麦子 · 2022.12.05',
    url: 'https://m.bjnews.com.cn/detail/1670234898169906.html',
    refs: [{label: 'WeTV · 《谷物星球》第一集〈麦浪涌万年〉', url: 'https://wetv.vip/zh-cn/play/1763dp40jsqed9k/u004556gdpy'}],
    pair: 'lnGuangzhou', bridge: '知道广州怎么做澄面，还是猜不出鲁迅在陶陶居吃了什么。翻日记看他偏偏记下了哪一笔。'
  },
  {
    id: 'filmMilk', who: '寻味顺德', book: '寻味顺德',
    part: '第二集〈匠心独运〉· 双皮奶、椰奶冻、炒牛奶',
    place: '顺德', lon: 113.25, lat: 22.84, title: '炒牛奶', kind: '席点', season: '四时',
    heading: '牛奶怎会用得上锅铲',
    body: '一碗水牛奶摆在桌上，请人猜接下来要取什么家什。猜一把小匙，尽够吃双皮奶，上下两层奶皮，舀到碗底还有一层。猜一把锅铲也对。顺德厨师能把流动的牛奶炒成一道菜，给这种炒法起的名字，倒像在说入口的滋味，叫软炒。',
    note: '据央视网短片和《寻味顺德》专题。「猜家什」是编者的读法，片中还介绍了椰奶冻。',
    source: '央视网 · 顺德小吃三样 · 2016.05.01',
    url: 'https://tv.cctv.com/2016/05/01/VIDEjNrPW8EGMiUWGdUGa1tc160501.shtml',
    refs: [{label: '央视纪实台 · 双皮奶与软炒两段导读', url: 'https://jishi.cctv.com/special/xwsd/'}],
    pair: 'qaidam', bridge: '顺德的牛奶能装盘。柴达木那一盂茶调进酥油，稠得也叫人想添把小匙。'
  },
  {
    id: 'filmChencun', who: '寻味顺德', book: '寻味顺德',
    part: '第三集〈美味相传〉· 家乡味道陈村粉',
    place: '陈村', lon: 113.22, lat: 22.96, title: '陈村粉', kind: '席点', season: '四时',
    heading: '新米要等上半年',
    body: '《寻味顺德》讲陈村粉，提到一盘转了百年的石磨。照后来探访黄但记的记述，磨边还有一件费时的事。米淘洗之前，先得把新米搁上半年，为的是粉吃来爽口。说起一碟现做的米粉，原来新鲜二字，只能从上磨以后算起。',
    note: '石磨据央视网短片简介。存米取南方+报道的一家做法，未推及陈村各家。',
    source: '央视网 · 家乡味道陈村粉 · 2016.05.02',
    url: 'https://tv.cctv.com/2016/05/02/VIDECdH5diiJ4IUXtvFVXxbI160502.shtml',
    refs: [{label: '南方+ · 黄但记的米与磨 · 2024.08.26', url: 'https://static.nfnews.com/content/202408/26/c9685666.html?enterColumnId=8067'}],
    pair: 'yinyu', bridge: '晚半年，陈村粉才有想要的爽口。袁枚写太湖银鱼，刚一离水，就先给这片刻的鲜取了名。'
  },
  {
    id: 'filmYuli', who: '人生一串', book: '人生一串',
    part: '第一季 · 第一集〈无肉不欢〉· 尉犁烤羊肉',
    place: '尉犁', lon: 86.26, lat: 41.34, title: '红柳烤肉', kind: '席点', season: '四时',
    heading: '吃到最后剩下的那根签',
    body: '盘里要是只剩一把光签子，还认得出这是哪儿的烤肉吗？在尉犁，倒值得把签子拿近一点闻闻。红柳枝串起羊肉，炭火一烤，枝条的气味也能留在肉里。写一张配料单，粗盐自然要写，末了，这根吃不得的签子也得算一味。',
    note: '尉犁见首集报道。用红柳串肉、撒盐见节目述评，枝香另参尉犁当地记述。',
    source: '哔哩哔哩 · 〈无肉不欢〉第一集 · 2018',
    url: 'https://www.bilibili.com/bangumi/play/ep216794',
    refs: [
      {label: '刺猬公社 · 杨雨晨记首集四地 · 2018.07.21', url: 'https://www.jiemian.com/article/2326844.html'},
      {label: '界面新闻 · 风议记红柳与粗盐 · 2018.07.19', url: 'https://www.jiemian.com/article/2320294.html'},
      {label: '尉犁县 · 当地如何用红柳 · 2026.10.03', url: 'https://www.yuli.gov.cn/xjylx/c110927/202610/071dce1d3df343a4aa112b4ffe185707.shtml'}
    ],
    pair: 'liuzhou', bridge: '在尉犁，一根枝条串起羊肉。柳宗元到柳州，凭两种叶子就能分出谁在带饭，谁在带盐。'
  },
  {
    id: 'filmOyster', who: '人生一串', book: '人生一串',
    part: '第一季 · 第一集〈无肉不欢〉· 湛江烤生蚝',
    place: '湛江', lon: 110.36, lat: 21.27, title: '烤生蚝', kind: '水鲜', season: '四时',
    heading: '吃完蚝，且慢丢壳',
    body: '这只湛江蚝上了炭火，慢慢渗出汁来。蒜蓉、葱花撒进去，摊主再添一小勺自家调的辣椒酱。等蚝肉吃完，壳底下还剩一口汤。若把一盘烤蚝当作一道菜，未免算少了。连这最后一口算进去，每只壳恰好又是一只汤碗。',
    note: '据哔哩哔哩首集与短片目录、风议述评。文中说的是官渡蚝，取湛江市域，未定位摊子。',
    source: '哔哩哔哩 · 2018 年首季 · 看点十八〈湛江烤生蚝〉',
    url: 'https://www.bilibili.com/bangumi/play/ep673147',
    refs: [
      {label: '哔哩哔哩 · 〈无肉不欢〉第一集 · 2018', url: 'https://www.bilibili.com/bangumi/play/ep216794'},
      {label: '界面新闻 · 风议记官渡蚝与辣椒酱 · 2018.07.19', url: 'https://www.jiemian.com/article/2320294.html'}
    ],
    pair: 'lnDanzhou', bridge: '苏轼在儋州一边煮蚝浆，一边拣大蚝来炙。湛江这只蚝壳，倒把烤和喝汤凑在了一处。'
  },
  {
    id: 'filmKaifeng', who: '早餐中国', book: '早餐中国',
    part: '第四季 · 第一集〈河南开封·四味烩菜〉',
    place: '开封', lon: 114.36, lat: 34.8, title: '四味烩菜', kind: '席点', season: '四时',
    heading: '四味里头，牛肉占了两席',
    body: '黄花菜、面筋、牛肉，数到这里才三样。再仔细数一遍，牛肉自己就占了两样，一份煮得耐嚼，一份得用手揉成丸子。开封这对兄妹做早点，天亮时哥哥蹬车把一锅吃食送到市上。若只赶上热汤浇下去的那一下，哪知道前头有这么费手的一味。',
    note: '据郭肖报道及平台分集目录。取开封顺河一带，写的是片中一家人的分工。',
    source: '观网文娱 · 郭肖访王圣志 · 2022.12.12',
    url: 'https://www.thepaper.cn/newsDetail_forward_21141941',
    refs: [{label: 'WeTV · 第四季第一集〈河南开封·四味烩菜〉', url: 'https://wetv.vip/zh-cn/play/6myz7ouztawmfci'}],
    pair: 'bjzhu', bridge: '孟元老写五更木鱼一响，买卖人就动身了。开封这趟车出门时，丸子早已一个个揉好。'
  },
  {
    id: 'filmJinghong', who: '早餐中国', book: '早餐中国',
    part: '第四季 · 第二集〈云南西双版纳·七彩糯米饭〉',
    place: '景洪', lon: 100.8, lat: 22.01, title: '七彩糯米饭', kind: '席点', season: '四时',
    heading: '少了一个背书包的孩子',
    body: '景洪四中对面，叶香恩把花果的颜色煮进糯米里，再把几色饭摆成一朵花。一大早，背着书包来吃饭的孩子排起队。有一个也吃这碗饭长大的孩子，偏偏不在队伍里。老板娘提起自己的儿子，他已经到广州读书去了。',
    note: '地点和母子故事据北京日报网，摆盘据郭肖报道。广州是儿子求学的地方，图上标景洪。',
    source: '北京日报网 · 《早餐中国4》，以早餐致敬故乡 · 2022.11.15',
    url: 'https://news.bjd.com.cn/2022/11/15/10224142.shtml',
    refs: [
      {label: '观网文娱 · 郭肖记糯米着色与摆盘 · 2022.12.12', url: 'https://www.thepaper.cn/newsDetail_forward_21141941'},
      {label: 'WeTV · 第四季第二集〈云南西双版纳·七彩糯米饭〉', url: 'https://wetv.vip/zh-cn/play/6myz7ouztawmfci/b00466qtoyu'}
    ],
    pair: 'lu', bridge: '从洛阳望回吴江，张翰想起家乡的鲈鱼。换到景洪的饭摊这头，卖饭的人想起远行的孩子。'
  },
  {
    id: 'filmCangzhou', who: '早餐中国', book: '早餐中国',
    part: '第四季 · 第四集〈河北沧州·羊肠汤〉',
    place: '沧州', lon: 116.85, lat: 38.3, title: '羊肠汤', kind: '席点', season: '四时',
    heading: '下刀的地方在碗边',
    body: '沧州这家铺子，二强会用手指头捏一捏血肠，试出软硬。真正叫人好奇的却是另一条讲究，切羊肠子，得在碗边切。要是写食谱，只消写明切多长、多宽，哪会想到连下刀的地方也得写？这一笔添上，案头便多出一只等汤的碗来。',
    note: '据郭肖对第四季的报道。只写沧州这一家怎样在碗边切，未推及全城。',
    source: '观网文娱 · 郭肖记二强的羊肠汤 · 2022.12.12',
    url: 'https://www.thepaper.cn/newsDetail_forward_21141941',
    refs: [{label: 'WeTV · 第四季第四集〈河北沧州·羊肠汤〉', url: 'https://wetv.vip/zh-cn/play/6myz7ouztawmfci/t00464eohgb'}],
    pair: 'changan', bridge: '沧州这把刀旁有只等汤的碗。杜甫写长安席上，刀还忙着切，客人的筷子早就停下了。'
  }
]

;
// 一家人的几副口味。书和影像即使指着同一处，也各据各的叙述。
window.HEARTH_BOOKS = [
  {
    id:'proseSauce',who:'陈晓卿',book:'至味在人间',part:'辑一〈一坛酱，四十年〉',
    place:'郓城',lon:115.94,lat:35.6,title:'西瓜酱',kind:'果蔬',season:'夏',
    heading:'银幕上认出了老师的酱',
    body:'小时候，陈晓卿家的酱里能夹到萝卜片。英语老师送来一碗，舌头尝出一点回甜，筷子偶尔还能挑出一小块西瓜。搬家以后，他再没吃到老师做的酱。多年后，邓洁带回一段调研短片，菏泽一位老人正给酱坛封口。隔着银幕，那个放暑假的孩子又馋了。',
    note:'图上只标调研影像中老人的家乡郓城。老师的酱用蚕豆，片中孙兰英用黄豆。两段回忆各有一坛。',
    source:'陈晓卿 · 〈一坛酱，四十年〉节选，见新浪所载组文中段',
    url:'https://k.sina.cn/article_6397839659_17d57492b001006ztj.html?from=cul',
    refs:[
      {label:'理想国 · 《至味在人间》书目',url:'https://www.ilixiangguo.com/book/book/view/id/1064'},
      {label:'大众网 · 郓城孙兰英谈拍摄与家里的黄豆',url:'https://sd.sina.com.cn/news/s/2014-05-10/104463300.html'}
    ],
    pair:'beijing',bridge:'敦崇在北京街边看人把西瓜切成莲瓣。陈晓卿记住的那一小块，得拿筷子往酱里找。'
  },
  {
    id:'proseHulan',who:'萧红',book:'呼兰河传',part:'第四章第五节',
    place:'呼兰',lon:126.6,lat:45.99,title:'烧苞米',kind:'果蔬',season:'夏',
    heading:'谁等到了这穗苞米',
    body:'早饭摆好了。祖父往米汤里浇白糖，孩子偏要烧苞米。两人到后园去掰，一趟回来，鞋袜全湿了。等老厨子把苞米烧熟，方才不肯喝的那碗甜米汤，孩子已经喝了两碗还多。苞米只尝一两粒，嫌不好吃，拿去喂了大黄。祖父踩了一脚露水掰回来的早饭，末了倒让大黄等着了。',
    note:'小说中「我」与祖父的一个早晨。呼兰取故事里的小城，后园与灶房都没有单标。',
    source:'超星 · 《呼兰河传》（典藏·萧红）第四章，第五节末',
    url:'https://mooc1.chaoxing.com/mooc-ans/ztnodedetailcontroller/visitnodedetail?_fromV2_=&_from_=&courseId=200018754&knowledgeId=102944765&rtag=',
    pair:'changan',bridge:'长安的贵人已经饱了，厨下还在切肉。呼兰这顿早饭，也有一份专为谁预备、偏叫谁吃不下的东西。'
  },
  {
    id:'proseLin',who:'林海音',book:'我的京味儿回忆录',part:'椿树上二条一段 · 第 4 页',
    place:'北京',lon:116.39,lat:39.91,title:'豆汁儿',kind:'席点',season:'四时',
    heading:'跟上学一块儿学会的滋味',
    body:'一个小姑娘搬到北京，怎么才算成了北京小姑娘？林海音把几件事写在一排。布鞋的鞋尖缀上了皮子，脚上穿起袜子，喝豆汁儿，吃涮羊肉，上小学一年级。读到吃喝，括号里忽然伸进来一只捏鼻子的手。母亲和女儿在一座城里过日子，女儿的这两样滋味，母亲一辈子都没尝。',
    note:'据陈玉箴论文所引城邦版及〈北京宣南文化拾穗〉转引。两样吃食指豆汁儿和涮羊肉，地点据林海音忆及的住处。',
    source:'陈玉箴 · 《台湾文学学报》第 25 期，第 56 页及注 43',
    url:'https://ah.lib.nccu.edu.tw/bitstream/140.119/105076/1/25%28033-068%29.pdf#page=24',
    refs:[{label:'〈北京宣南文化拾穗〉· 林海音回忆椿树上二条',url:'https://xinwen.bjd.com.cn/content/s6a7e52e0e4b03fa51a82e434.html'}],
    pair:'qaidam',bridge:'柴达木的酥茶，喝久了能把一个人的口味扳过来。林家的饭桌上，日子久了，母女仍各有各的主意。'
  }
]
window.HEARTH_FILMS = [
  {
    id:'filmSauce',who:'舌尖上的中国',book:'舌尖上的中国',part:'第二季 · 首播第四集〈家常〉· 山东西瓜酱',
    place:'郓城',lon:115.94,lat:35.6,title:'西瓜酱',kind:'果蔬',season:'夏',
    heading:'有一坛酱，吃饭时没上桌',
    body:'《家常》在郓城拍孙兰英做西瓜酱。后来读到她外孙媳妇刘锦怡写的一顿团圆饭，才知道，过年回去，姥姥一大早忙着张罗，蒜薹、豆角、木耳都有，唯独那道出了名的西瓜酱没上桌。等小两口要走了，姥姥给她装了满满一罐。那年春节，这罐酱是跟着人出门的。',
    note:'节目拍做酱，春节一餐见刘锦怡的回乡记。集数依 2014 年首播，央视网 2018 年页面将〈家常〉列作第五集。',
    source:'央视网 · 《消费主张》选播〈西瓜酱〉片段 · 2014.05.23',
    url:'https://tv.cctv.com/2014/05/23/VIDE1400851280674493.shtml',
    refs:[
      {label:'齐鲁网 · 刘锦怡记姥姥家的春节 · 2016.02.14',url:'https://news.ifeng.com/c/7feB3g7zbWN'},
      {label:'大众网 · 孙兰英谈摄制组来郓城',url:'https://sd.sina.com.cn/news/s/2014-05-10/104463300.html'},
      {label:'央视网 · 〈家常〉全片页，标第五集',url:'https://tv.cctv.com/2018/02/16/VIDEiEuzvbyDCOnyJFnsyFim180216.shtml'}
    ],
    pair:'xishan',bridge:'西山的杨梅装进玻璃瓶，替夏天多留些日子。郓城的酱装一罐，随外孙媳妇走一程。'
  }
]

;
// Each key can be shared independently. The questions and links are editorial.
window.FOOD_PAIRINGS=[
 ['sauce','一坛西瓜酱，要等多久？',
  '等一回团圆，等下一次告别。到了陈晓卿笔下，从尝第一口到看见人家怎么做，隔了近四十年。',['proseSauce','filmSauce']],
 ['noodles','一碗面，跑堂的要听几句？',
  '杭州人把冷分出好几等，苏州人点面还得交代软硬。等话都讲完了，且看面师怎样把面捞进碗。',['tasteHangzhou','proseSuzhou','filmSuzhou']],
 ['shells','吃完以后，壳里还剩什么？',
  '小孩子攒的是半壳蟹肉，做秃黄油的人分开膏与黄。到了高邮，挑一只咸鸭蛋，连天黑后的用处都想好了。',['proseShimen','filmCrabRice','proseGaoyou']],
 ['douzhi','一声「儿」，差了多远？',
  '梁实秋在济南点错一碗豆汁。林海音和母亲共住北京，口味隔得更远。再往前翻，洛阳殿上有人被问到了自己的偏爱。',['proseJinan','proseLin','tasteLuoyang']],
 ['morningTea','上茶楼，先空出多少肚子？',
  '李斗按茶楼记点心，周作人在等第二回麻油，朱自清已在替下一笼包子留地方。',['tasteYangzhou','proseNanjing','proseYangzhou']],
 ['breakfast','早饭做好了，谁来吃？',
  '开封有人蹬车出门，景洪的孩子们背着书包来排队。呼兰那穗特地上后园掰来的苞米，最后分给了谁？',['filmKaifeng','filmJinghong','proseHulan']],
 ['tracks','冬天，怎样认出一顿饭？',
  '冰还没有凿开，鱼藏在水里。锄头还没落下，笋埋在土里。听听两位行家各要先看哪儿。',['filmChagan','filmSuichang']],
 ['season','尝新，赶哪几天？',
  '一篮杨梅有叫卖声，麦子还得趁着有浆。绍兴的荠菜却引出一个疑问，想尝的野菜，街上有卖吗？',['proseKunming','filmNianzhuan','proseShaoxing']],
 ['water','把一壶好水带回去，味道还在吗？',
  '张岱追问一瓮水坐了什么船，梁实秋惦记一只大木桶。琦君照着母亲的办法泡酒，儿子一尝就觉出少了点什么。',['tasteNanjing','proseBeiping','proseWenzhou']],
 ['mills','磨坊门前的水往哪儿走？',
  '水能推得动弥渡的磨，也能从面团里带走淀粉。到陈村，米见水以前，还得先搁上半年。',['tasteMidu','filmStarch','filmChencun']],
 ['embers','该不该把签子也写进食谱？',
  '一根红柳枝能添香，一只蚝壳能盛汤。梧州煎鱼，连油都向鱼自己借。',['filmYuli','filmOyster','tasteWuzhou']],
 ['utensils','猜猜厨师下一步拿什么？',
  '给牛奶配锅铲，给羊肠配一只汤碗。若想把蒲菜的脆藏起来，还得有一张面皮。',['filmMilk','filmCangzhou','filmPucai']],
 ['guests','做东的人，几时也能坐下？',
  '武夷山里客人们各自涮一片肉。苏州花下，挑担来帮忙的那个人也入了席。',['tasteWuyi','tasteSuzhou']],
 ['names','惦记一棵菜，还是一个人？',
  '李渔惦记当年留他吃菜的人，陆游记下一包炒栗送到手里之后才说出来的名字。',['tasteXushui','tasteBeijing']],
 ['doors','下楼，赶得上那一口吗？',
  '上海的担子一路往前走，六楼的人得追。北平的馅饼铺快打烊了，倒不妨站在路中间等一等。',['proseShanghai','proseMeishi']]
]
// A few connections lead directly to a specific recipe, in both directions.
window.FOOD_RECIPES={
 '腌蛋':['proseGaoyou'], '炒蟹粉':['filmCrabRice','proseShimen'], '温面':['filmSuzhou','proseSuzhou'],
 '腐干丝':['proseNanjing','proseYangzhou'], '茶':['tasteNanjing'], '粥':['tasteSuzhou'],
 '煨三笋':['filmSuichang'], '烧羊肉':['filmYuli'], '面筋二法':['filmStarch','filmKaifeng']
}

;
// The reading desk owns history and bookmarks. These records use their own
// map, so a book's setting can never move a shop or an existing place label.
function createBookshelf({byKey,esc,credit,returnTo,journey,findTitle,highlight}){
 const sections={shelf:'同题对读',books:'作家',classics:'古籍',films:'纪录片',towns:'地名'}
 const sourceSets={
  books:[...window.PROSE_NOTES,...window.HEARTH_BOOKS],
  classics:window.TASTE_NOTES,
  films:[...window.FILM_NOTES,...window.HEARTH_FILMS]
 }
 const notes=[],topics=[],locations=new Map()
 const city=n=>n.place==='北平'?'北京':n.place
 const pad=n=>String(n).padStart(2,'0')
 const putPage=(key,title,type,props)=>{
  if(byKey.has(key))throw Error('Duplicate reading '+key)
  const record={key,title,supplement:type,...props}
  byKey.set(key,record)
  return record
 }
 const read=id=>{
  const entry=byKey.get(id)
  if(!entry?.note)throw Error('Missing reading '+id)
  return entry
 }
 const register=(table,id,a)=>{
  if(!table.has(id))table.set(id,[])
  table.get(id).push(a)
 }
 for(const [section,items] of Object.entries(sourceSets)){
  const ordered=[]
  for(const n of items){
   const film=section==='films'
   const author=film?'《'+n.book+'》':n.who
   const a=putPage(n.id,n.place+' · '+n.title+'　'+author,'note',{section,note:n,film,author})
   notes.push(a);ordered.push(a)
   register(locations,city(n),a)
  }
  putPage(section,sections[section],'index',{section,items:ordered})
 }
 for(const [id,title,intro,ids] of window.FOOD_PAIRINGS){
  const items=ids.map(read)
  const group=putPage(id,title,'topic',{intro,items,number:topics.length+1,section:'shelf'})
  topics.push(group)
  for(const a of items)a.topic=group
 }
 putPage('shelf','书与影','index',{section:'shelf',items:notes})
 putPage('towns','地名','index',{section:'towns',items:notes})
 for(const [title,ids] of Object.entries(window.FOOD_RECIPES)){
  const section=findTitle(title)
  if(!section)throw Error('Missing recipe '+title)
  section.companions=ids.map(read)
  for(const a of section.companions)a.recipe=section
 }
 const placeKeys={'苏州':'suzhou','南京':'nanjing','扬州':'yangzhou','北京':'beijing','郓城':'yuncheng'}
 const places=[...locations].sort((a,b)=>b[1][0].note.lat-a[1][0].note.lat)
 for(const [place,items] of places){
  if(items.length<2)continue
  if(!placeKeys[place])throw Error('Missing place key '+place)
  const town=putPage('town-'+placeKeys[place],place+' · 同地再读','town',{items,place,section:'towns'})
  for(const a of items)a.town=town
 }
 const unique=items=>new Set(items.map(a=>a.note.book)).size
 const sizes={shelf:[topics.length,'题'],books:[new Set(byKey.get('books').items.map(a=>a.author)).size,'位'],classics:[unique(byKey.get('classics').items),'本'],films:[unique(byKey.get('films').items),'部'],towns:[places.length,'地']}
 const counts=unique(notes.filter(a=>!a.film))+' 本书 · '+sizes.films[0]+' 部纪录片'
 const display=a=>a.film?'纪录片札记':a.note.era?'古籍选读':'作家谈吃'
 const labels={shelf:'同题对读',books:'作家谈吃',films:'纪录片札记',classics:'古籍选读',towns:'循地名读'}
 const name=a=>a.note?display(a):a.place?'同地再读':labels[a.section]
 const attribution=a=>a.film?a.author:a.note.who+'《'+a.note.book+'》'
 const field=a=>a.note.place+' · '+a.note.title
 const keyButton=(key,label,cls='')=>`<button class="${cls}" data-open="${key}">${label}</button>`
 function teaser(section='shelf'){
  const label=section==='shelf'?'书与影':labels[section]
  const items=byKey.get(section).items
  const detail=section==='shelf'?counts:section==='books'?sizes.books[0]+' 位作家':sizes[section].join(' ')+' · '+items.length+' 则'
  return keyButton(section,`<span>${icon('pair')}${label}</span><small>${detail} ${icon('next')}</small>`,'shelfTeaser')
 }
 const byPoint=new Map()
 for(const a of notes){
  register(byPoint,a.note.pair,a)
  const n=a.note
  a.search=[a.author,n.book,n.title,n.heading,n.place,city(n),n.part,n.body,n.kind,n.season,n.era||'',n.quote||'',n.source,n.note,display(a),n.bridge].join(' ').replace(/[《》〈〉「」]/g,'')
 }
 function reverseLink(d){
  const hits=byPoint.get(d.id)
  if(!hits)return ''
  return `<div class="more onShelf"><h3>书与影　·　换一双眼睛</h3>`+hits.map(a=>
   keyButton(a.key,`<span>${esc(field(a))}<small>${esc(a.author)}</small></span>${icon('arrow')}`)).join('')+'</div>'
 }
 function recipeLinks(a){
  return (a.companions||[]).map(item=>keyButton(item.key,
   `${icon('pair')}书与影　${esc(field(item))} · ${esc(item.author)}${icon('next')}`,'inMap shelfRecipe')).join('')
 }
 function row(a,full=false){
  const n=a.note
  return `<button class="bookLine" data-open="${a.key}" data-town="${esc(city(n))}"><span><b>${esc(n.heading)}</b><small>${esc(full?attribution(a):n.part)}</small></span><em>${esc(n.place)}<small>${esc(n.title)}</small></em>${icon('next')}</button>`
 }
 function search(query){
  const words=query.replace(/[《》〈〉「」·]/g,' ').trim().split(/\s+/).filter(Boolean)
  if(!words.length)return ''
  if(['书影','书与影','纪录片','古籍','作家'].includes(query.trim())){
   const tab=Object.keys(sections).find(k=>sections[k]===query.trim())||'shelf'
   return teaser(tab)
  }
  const matches=notes.filter(a=>words.every(w=>a.search.includes(w)))
  const groups=topics.filter(a=>words.every(w=>a.title.includes(w)))
  if(!groups.length&&!matches.length)return ''
  return '<h4>书与影</h4>'+groups.map(g=>keyButton(g.key,esc(g.title)+'<small>同题对读</small>')).join('')+
   matches.map(a=>`<button class="shelfHit" data-query="${esc(query)}" data-open="${a.key}"><span>${esc(field(a))}<small>${esc(a.note.heading)}</small></span><small>${esc(a.author)}</small></button>`).join('')
 }
 function table(items){
  const grouped=new Map()
  for(const a of items)register(grouped,a.note.book,a)
  return [...grouped.entries()].map(([title,entries])=>{
   const {note:n,film}=entries[0]
   const author=film?entries.length+' 则':[n.era,n.who].filter(Boolean).join(' · ')
   return `<section class="bookGroup"><h3><span>《${esc(title)}》</span><small>${esc(author)}</small></h3>${entries.map(a=>row(a)).join('')}</section>`
  }).join('')
 }
 function placeIndex(){
  return places.map(([place,items])=>{
   const id=(items[0].town||items[0]).key
   const foods=[...new Set(items.map(it=>it.note.title))].join('、')
   return `<button class="bookLine townLine" data-open="${id}" data-town="${place}"><span><b>${place}</b><small>${esc(foods)}</small></span><em>${items.length} 则</em>${icon('next')}</button>`
  }).join('')
 }
 function index(a){
  const tabs=Object.entries(sections).map(([key,label])=>
   `<button data-open="${key}" aria-pressed="${key===a.key}" aria-label="${label} · ${sizes[key].join('')}">${label}<sup>${sizes[key][0]}</sup></button>`).join('')
  const body=a.key==='towns'?placeIndex():a.key==='shelf'?topics.map(t=>`<button class="pairLine" data-open="${t.key}"><i>${pad(t.number)}</i><span><b>${t.title}</b><small>${t.items.map(o=>esc(o.author)).join('　')}</small></span>${icon('arrow')}</button>`).join(''):table(a.items)
  return `<article class="entry shelfIndex">
   <h2>书与影 <small>${counts} · ${notes.length} 则</small></h2>
   <nav class="shelfTabs" aria-label="书影目录">${tabs}</nav>
   ${body}<small class="shelfPostscript">古籍附短引，近现代作品与纪录片收编者札记。点篇名查出处，片名下标有季集或片段。地图只示文中或片中所说的一带。</small>
  </article>`
 }
 const routeButton=(key,title,detail)=>`<button class="toPoint shelfGo" data-open="${key}"><span>${esc(title)}</span><small>${esc(detail)}</small>${icon('arrow')}</button>`
 function topic(a){
  return `<article class="entry solo spreadRead">
   <div class="entryMeta">${keyButton('shelf','书与影')}　·　第 ${pad(a.number)} 题</div>
   <h2>${a.title}</h2><p class="pairIntro">${a.intro}</p>
   ${a.items.map(item=>{
    const n=item.note
    return `<section class="shortReading"><button class="pairBy" data-open="${item.key}"><span>${esc(field(item))}</span><small>${esc(attribution(item))}</small>${icon('arrow')}</button>
     ${n.quote?`<blockquote>「${esc(n.quote)}」</blockquote>`:''}
     <p>${esc(n.body)}</p>${keyButton(item.key,'篇目与出处 '+icon('next'),'noteDetail')}</section>`
   }).join('')}
  </article>`
 }
 function sources(a){
  const n=a.note
  const lines=[{label:n.source,url:n.url},...n.refs||[]]
  const license=n.url.includes('zh.wikisource.org/')?'引句据维基文库及其贡献者录文，转简体，依 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> 共享。':''
  return `<details class="sourceNote shelfSource"><summary>出处与${a.film?'分集':'版本'}<span>联网查看 ${icon('out')}</span></summary>
   ${lines.map(({label,url})=>`<div class="shelfRef"><a href="${esc(url)}" rel="noopener noreferrer" referrerpolicy="no-referrer" target="_blank">${esc(label)} ${icon('out')}</a>${credit(url,'复制网址')}</div>`).join('')}
   ${license?`<p>${license}</p>`:''}</details>`
 }
 function detail(a,query){
  const n=a.note,other=a.topic.items.filter(o=>o!==a)
  const lit=query?query.replace(/[《》〈〉「」·]/g,' ').split(/\s+/).filter(Boolean):[]
  const ink=t=>highlight(t,lit)
  const byline=a.film?attribution(a):[n.era,attribution(a)].filter(Boolean).join(' · ')
  return `<article class="entry solo notePage" data-note="${a.key}">
   <div class="entryMeta">${keyButton(a.section,sections[a.section])} <i></i> ${esc(field(a))}</div>
   <h2>${ink(n.heading)}</h2>
   <div class="workLine"><b>${ink(byline)}</b><small>${ink(n.part)}</small></div>
   ${n.quote?`<blockquote>「${ink(n.quote)}」</blockquote>`:''}
   <p>${ink(n.body)}</p>
   <small class="evidence">${esc(n.note)}</small>
   ${sources(a)}
   <section class="pairBack"><h3>${keyButton(a.topic.key,esc(a.topic.title)+' '+icon('arrow'))}</h3>
   ${other.map(o=>row(o,true)).join('')}</section>
   <div class="further"><h3>回到风物笺</h3><p>${esc(n.bridge)}</p>
   ${returnTo(n.pair,dict[n.pair].voices[0].who)}
   ${a.recipe?routeButton(a.recipe.key,'随园食单 · '+a.recipe.title,'读袁枚原文'):''}
   ${a.key==='filmCrabRice'?routeButton('pod0','忽左忽右 · 陆文夫与秃黄油','458 期 · 04:35'):''}
   ${a.town?routeButton(a.town.key,city(n)+' · 同地再读',a.town.items.length+' 则'):''}
   </div>
  </article>`
 }
 function html(a,query){
  if(a.supplement==='index')return index(a)
  if(a.supplement==='topic')return topic(a)
  if(a.supplement==='town')return `<article class="entry solo shelfTown"><div class="entryMeta">书与影　·　同地再读</div><h2>${esc(a.place)}<small>　${a.items.length} 则</small></h2>${a.items.map(it=>row(it,true)).join('')}</article>`
  return detail(a,query)
 }
 function show(a){
  const items=a.items||notes
  const spots=new Map()
  for(const item of items){
   const n=item.note,where=city(n)
   if(!spots.has(where))spots.set(where,{lon:n.lon,lat:n.lat,name:where,label:where,key:item.key,items:[]})
   const loc=spots.get(where)
   loc.items.push(item)
   if(loc.items.length>1)loc.key=item.town.key
  }
  const list=[...spots.values()]
  const focus=a.note?spots.get(city(a.note)):list.length===1?list[0]:null
  if(focus&&a.note){
   Object.assign(focus,{lon:a.note.lon,lat:a.note.lat,label:a.note.place})
  }
  const scope=a.note?field(a):list.length+' 地 · '+items.length+' 则'
  const nav=a.key==='shelf'?keyButton('towns',icon('grid')+'地名索引'):keyButton('shelf',icon('grid')+'书影目录')
  const header=`${nav}<span>${esc(scope)}</span><button data-r="close">回图 ${icon('exit')}</button>`
  const caption=a.note?`<div class="gazLine"><strong>${esc(field(a))}</strong><small>${a.note.season}</small></div><p>${esc(a.note.bridge)}</p><div class="gazActions">${returnTo(a.note.pair)}</div>`:
   `<p>${a.key==='towns'?'从'+places[0][0]+'到'+places.at(-1)[0]+'，按纬度由北往南排。':a.intro?'点地名读这一带的篇目。':'点地名翻书或找片。'}放大地图可见更多地名，落点只示一带。</p>`
  journey.showReadings({points:list,focus,group:a.supplement==='topic'&&list.length>1?list:null,header,caption})
 }
 function footer(a,prior,bookmark){
  const back=prior||keyButton(a.supplement==='index'?'shelf':a.section||'shelf',icon('grid')+(sections[a.section]||'目录'))
  if(a.supplement==='index'){
   const next=a.key==='shelf'?topics[0]:a.key==='towns'?places[0][1][0]:a.items[0]
   return (prior||`<button data-r="close">${icon('prev')}回图</button>`)+keyButton(next.key,(a.key==='shelf'?'读第一题':'读第一则')+icon('next'))
  }
  const order=a.note?byKey.get(a.section).items:topics
  const next=a.place?null:order[order.indexOf(a)+1]
  return back+bookmark+(next?keyButton(next.key,(a.note?'下一则':'下一题')+' · '+esc(a.note?next.note.title:pad(next.number))+icon('next')):keyButton('shelf','书影目录 '+icon('grid')))
 }
 return {html,show,footer,name,teaser,reverseLink,search,recipeLinks}
}

;
// Geographic view, book position and article selection are independent.
function createReader(){
 const pane=$('#reader'),pages=$('#rPages'),panel=$('#rPanel'),foot=$('#rFoot')
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const pad=n=>String(n).padStart(2,'0'),cn=['序','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四']
 const texts=[...window.ATLAS_POEMS.map(p=>({...p,poem:true})),...window.SHORT_TEXTS]
 const {parts,editions}=window.SUIYUAN
 const articles=[],starts=[],records=new Map(),cross=new Map()
 const locations={'银鱼':'yinyu','蟹':'crab','常州阳羡茶':'yangxian','煨鲜菱':'ling','松蕈':'xun','苏州陈三白':'crab','炒蟹粉':'crab','蟹羹':'crab','剥壳蒸蟹':'crab'}
 const parallels={
  lnGuilin:['酒','不喝酒的人，倒更懂酒？'],bsRong:['四川郫筒酒','酒行万里，味道怎么留？'],chengdu:['四川郫筒酒','把川酒带远些'],lnShunde:['鲥鱼','鲥鱼可不可以切？'],
  bsXi:['芋','把芋藏到来春'],huizhou:['荔枝肉','菜名有荔枝，锅里呢？'],bsFu:['荔枝肉','「荔枝」在这里指什么？'],
  lnChaozhou:['茶','谁来管水，谁来管火？'],jianxi:['武夷茶','再访闽中茶客'],yinsheng:['茶','换一种办法煮茶'],
  chamdo:['冻豆腐','豆腐过冬'],bsMeng:['常州阳羡茶','两处山，各有茶缘'],fengshan:['梨炒鸡','再看一味果子入菜']
 }
 const aliases={'火腿根肉':'火腿煨肉','樟肉':'獐肉','溧阳鸟饭酒':'溧阳乌饭酒'}
 parts.forEach(({title,part,items},g)=>{
  starts.push(articles.length)
  items.forEach((item,k)=>{
   const idx=articles.length
   const a={...item,g,k,section:title,part,key:'sy'+idx,idx,point:locations[item.title]}
   a.query=[a.title,aliases[a.title]||'',...a.paras].join(' ')
   articles.push(a)
  })
 })
 const findTitle=t=>articles.find(a=>a.title===t)
 for(const [id,[title]] of Object.entries(parallels)){
  const a=findTitle(title)
  if(a)(a.parallel??=[]).push(id)
 }
 const byKey=new Map(articles.map(a=>[a.key,a]))
 for(const {d,v,i} of all){
  const work=d.afar?{...v.work,era:v.era,who:v.who}:texts.find(t=>t.who===v.who&&t.point===d.id)
  const guide=window.GUIDES[d.id+':'+v.who]
  const from=v.who==='袁枚'?findTitle(d.id==='crab'?'蟹':'银鱼'):null
  const key=from?.key||'p-'+d.id+'-'+i
  const record={key,d,v,i,work,guide,from,podcast:v.who==='王恺',point:d.id}
  records.set(d.id+'-'+i,record)
  if(from)cross.set(from.idx,record)
  else byKey.set(key,record)
 }
 crab.extras.forEach(([title,sub,url],i)=>byKey.set('pod'+i,{title,key:'pod'+i,point:'crab',sub,url,podcast:true}))
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('atlas.'+key))??fallback}catch{return fallback}}
 function store(key,value){try{localStorage.setItem('atlas.'+key,JSON.stringify(value));return true}catch{return false}}
 const stored=get('marks',[])
 const marked=new Set()
 const journey=readingJourney({articles,byKey,esc,highlight,credit,returnTo,marked})
 const collection=createBookshelf({byKey,esc,credit,returnTo,journey,findTitle,highlight})
 // All bookmarkable pages must be registered before restoring a selection.
 if(Array.isArray(stored))for(const key of stored)if(byKey.has(key))marked.add(key)
 let resume=get('resume',null)
 let font=clamp(Number(get('font',0))||0,-1,2),page=null,prior=null,openedBy=null,lastQuery='',route=[],list=[],boundaries=[],scrollPending=0
 pane.style.setProperty('--delta',font*2+'px')
 const isBook=a=>a?.idx!=null
 const caption=a=>isBook(a)?a.title:a.work?.title||a.guide?.title||a.title||a.v.source
 function reference(d,i){
  const r=records.get(d.id+'-'+i),v=r.v
  const label=r.from?'读全书':r.work?'读原文':r.podcast?'节目索引':'读札记'
  return `<div class="refer">${v.quote?`<blockquote><button data-passage data-open="${r.key}" aria-label="读原文 · ${esc(v.source)}">「${v.quote}」</button></blockquote>`:''}
  <button class="citation" data-open="${r.key}"><span>${v.era} · ${esc(v.source)}</span><b>${label}${icon('next')}</b></button></div>`
 }
 function alongside(d,i){
  if(parallels[d.id]){
   const [title,linkText]=parallels[d.id],a=findTitle(title)
   if(a)return `<div class="more"><h3>随园食单 · 对读</h3><button data-open="${a.key}">${linkText}<span>${title}</span>${icon('next')}</button></div>`
  }
  if(d!==crab&&d!==lakeCrab)return ''
  const readings=[['crab-2','一人六只，轮番煮蟹'],['crab-3','蟹秋与买命钱'],['crab-0','清蒸还是淡盐煮'],['lakeCrab-0','席上谁是对手']]
  const rows=readings.filter(([id])=>id!==d.id+'-'+i).slice(0,3).map(([id,label])=>{
   const r=records.get(id)
   return `<button data-open="${r.key}">${label}<span>${r.v.who} · ${r.work?.title||r.from.title}</span>${icon('next')}</button>`
  })
  return `<div class="more"><h3>同题异读 · 蟹</h3>${rows.join('')}</div>`
 }
 function headline(a){
  if(a.supplement)return collection.name(a)
  if(isBook(a))return '随园食单'
  return a.kind==='directory'?'山河卷':a.kind==='stop'?'今日寻味':a.podcast?'节目索引':a.work?'诗文原典':'编者导读'
 }
 function markRow(a,q=''){
  return `<button data-open="${a.key}" data-query="${esc(q)}"><span>${esc(caption(a))}</span><small>${isBook(a)?a.section:headline(a)}</small></button>`
 }
 function marks(){
  return marked.size?'<h4>我的书签</h4>'+[...marked].reverse().map(k=>markRow(byKey.get(k))).join('')+(saved.size?'<h4>地图藏签</h4>':''):''
 }
 const fullBook=()=>`<button data-open="sy0" class="fullbook">${icon('pair')}<span>随园食单<small>清 · 袁枚　序及十四单</small></span><b>读全书 ${icon('next')}</b></button>`
 function shelf(){
  const last=byKey.get(resume?.key)
  function group(title,match){
   return '<h4>'+title+'</h4>'+[...records.values()].filter(match).map(({d,v,i,key})=>`<button data-open="${key}" data-id="${d.id}" data-index="${i}"><span>${v.source}</span><small>${v.who==='无锡市档案史志馆'?'无锡':v.who}</small></button>`).join('')
  }
  return fullBook()+(isBook(last)?`<button data-r="resume">接着读 · ${esc(last.title)}<small>${last.section}</small></button>`:'')+
  `<button data-open="sy3" data-atplace="zhenjiang">循地名读 · 作料须知<small>镇江的醋 ${icon('next')}</small></button>`+
  collection.teaser()+group('图中原文',r=>r.work||r.from)+group('地方资料与转引 · 编者导读',r=>r.guide&&!r.work)+group('节目索引',r=>r.podcast)
 }
 const terms=q=>q.trim().replace(/隨園食單|随园食单|《随园》|[《》〈〉「」·]/g,' ').split(/\s+/).filter(t=>t&&t!=='袁枚')
 function search(q){
  const keys=terms(q)
  if(!keys.length)return []
  return articles.map(a=>{
    const selected=keys.every(t=>a.query.includes(t)||a.section.includes(t))
    const rank=keys.some(t=>t===a.title)?0:keys.some(t=>a.title.includes(t))?1:2
    return {a,selected,rank}
  }).filter(e=>e.selected).sort((a,b)=>a.rank-b.rank).map(e=>e.a)
 }
 function bookMatch(q,first){
  if(!q.trim())return ''
  const requested=/随园|隨園|食单|食單/.test(q)
  if(first!==requested)return ''
  const hits=search(q)
  if(requested&&(!terms(q).length||/^(随园|隨園|食单|食單)$/.test(q.replace(/[《》\s]/g,''))))return fullBook()
  if(!hits.length)return ''
  return '<h4>随园食单 · '+hits.length+' 处</h4>'+hits.slice(0,4).map(a=>markRow(a,q)).join('')+
  (hits.length>4?`<button data-search="${esc(q)}">查看书中全部结果 ${icon('next')}</button>`:'')
 }
 function credit(url,label){
  return `<button class="credit" data-copy="${esc(url)}" title="复制来源网址">${esc(label)}</button>`
 }
 function citation(source,url,note=''){
  return `<details class="sourceNote"><summary>出处与版本</summary><p>${esc(source)}</p>${note?`<p>${esc(note)}</p>`:''}
   <label>${credit(url,'复制来源网址')}<input readonly aria-label="来源网址" value="${esc(url)}"></label></details>`
 }
 const labelOf=id=>dict[id].place+' · '+dict[id].title
 function returnTo(id,reason='',i=0){
  return `<button class="toPoint" data-point="${id}" data-index="${i}"><span>${icon('recenter')}${labelOf(id)}</span>${reason?`<small>${esc(reason)}</small>`:''}${icon('arrow')}</button>`
 }
 function highlight(t,keys){
  const words=keys.filter(k=>k&&t.includes(k))
  if(!words.length)return esc(t)
  const pattern=words.map(w=>w.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')).join('|')
  return t.split(new RegExp('('+pattern+')','g')).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('')
 }
 function bookPage(a){
  const note=cross.get(a.idx)?.v.quote.replace(/[。！？]$/,'')||''
  const detail=a.g?`<span class="ordinal">第${cn[a.g]}单</span> ${a.section}`:'清　袁枚'
  const ink=({'鲥鱼':'shad','四川郫筒酒':'wine','酒':'wine','茶':'cup','蟹':'crab','常州阳羡茶':'tea','银鱼':'junk'})[a.title]
  const flag=a.k?`<span class="counter">${pad(a.k)} / ${parts[a.g].items.length-1}</span>`:''
  return `<article class="entry ${a.k?'':'sectionStart'}" data-n="${a.idx}">
   ${ink?`<img class="woodcut" src="${pictures[ink]}" alt="${artNames[ink]}">`:''}<div class="entryMeta">${detail} ${flag}</div>
   <h2>${a.idx===0?journey.print(a,0).slice(0,-1)+'<span>序</span>':journey.print(a,0)}</h2>
   ${a.paras.map((t,i)=>`<p>${journey.print(a,i+1,[note])}</p>`).join('')}
   ${journey.forEntry(a)}
   ${collection.recipeLinks(a)}
   ${(a.parallel||[]).map(id=>`<button class="inMap" data-point="${id}">${icon('recenter')}图中对读　${labelOf(id)}${icon('next')}</button>`).join('')}
   ${a.point?`<button class="inMap" data-point="${a.point}">${icon('recenter')}图中对读　${labelOf(a.point)}${icon('next')}</button>`:''}
  </article>`
 }


 function opening(a){
  const {v,d,work:t,guide:g}=a
  const flag=t?.poem?'诗词原文':t?'原文选篇':'编者导读'
  const meta=`<div class="entryMeta">${t?t.era+' · '+t.who:'食游记'}　${flag}</div>`
  const body=t?`<div class="${t.poem?'verse':'prose'}">${t.lines.map(x=>`<p>${highlight(x,[v.quote.replace(/[。！]$/,'').replaceAll('「','“').replaceAll('」','”')])}</p>`).join('')}</div>`:''
  const more=g?`<div class="guide">${t?`<div class="entryMeta">编者导读</div><h3>${g.title}</h3>`:''}${g.paras.map(p=>`<p>${p}</p>`).join('')}</div>`:''
  const cite=t?citation(t.source,t.url,[t.note,t.url.startsWith('https://zh.wikisource.org/')?'公版作品，电子录文据维基文库及其贡献者，依 CC BY-SA 4.0 共享。简体分行，标点随读本。':''].filter(Boolean).join(' ')):citation(g.source,v.url,'此处为图册编者撰写的读书札记。')
  const match=parallels[d.id]?.[0]||({'crab':'蟹','lakeCrab':'蟹','yinyu':'银鱼','yangxian':'常州阳羡茶','ling':'煨鲜菱','xun':'松蕈'})[d.id]
  const next=g?.related||themes[d.id][0]
  const back=match?`<button class="toPoint" data-open="${findTitle(match).key}"><span>${icon('pair')}随园食单 · ${match}</span>${icon('arrow')}</button>`:''
  return `<article class="entry solo">${meta}<h2>${esc(caption(a))}</h2>${body}${more}${cite}
   <div class="further"><h3>循文读图</h3>${back}${returnTo(d.id,'',a.i)}${returnTo(next,g?.reason)}</div></article>`
 }
 function programmes(a){
  const items=[
    {key:records.get('crab-1').key,num:'512',sec:'02:54',name:'苏州蟹宴与待客的分寸',body:crab.voices[1].body,url:podcast},
    {key:records.get('lakeCrab-1').key,num:'512',sec:'08:13',name:'阳澄湖的蟹，论多还是论大',body:lakeCrab.voices[1].body,url:podcast},
    {key:'pod1',num:'512',sec:'18:21',name:crab.extras[1][0],body:'循十二花神碟与堂会昆曲的线索，找一九六八年的苏州年景。这里谈的是另一场家宴，与前面那席蟹宴分开看。',url:podcast},
    {key:'pod0',num:'458',sec:'04:35',name:crab.extras[0][0],body:'一边是旧菜谱，一边是今天听来颇有古意的菜名。循着陆文夫这条线索，可以再翻袁枚笔下的〈炒蟹粉〉。',url:crab.extras[0][2]}
  ]
  const c=items.find(item=>item.key===a.key)
  return `<article class="entry solo"><div class="entryMeta">忽左忽右　${c.num} 期　·　${c.sec}</div><h2>${c.name}</h2>
   <h4>编者札记</h4><p>${c.body}</p>
   ${citation('JustPod ·《忽左忽右》第 '+c.num+' 期，嘉宾王恺。',c.url,'时间据节目目录，供在原节目中定位。本站仅收索引与编者札记。')}
   ${a.key==='pod0'?'<button class="toPoint" data-open="filmCrabRice"><span>《风味人间》 · 秃黄油拌饭</span><small>书与影</small>'+icon('arrow')+'</button>':''}
   <div class="further"><h3>节目索引</h3>${items.map(o=>`<button data-open="${o.key}" class="toPoint ${o===c?'on':''}"><span>${o.name}</span><small>${o.num} 期 · ${o.sec}</small></button>`).join('')}
   <button class="toPoint" data-open="${findTitle('炒蟹粉').key}"><span>${icon('pair')}随园食单 · 炒蟹粉</span>${icon('arrow')}</button></div></article>`
 }
 function version(){
   return `<div class="edition"><h3>随园食单</h3>
    <p>清 · 袁枚撰。按中文维基文库简体录文五节合编，依书中次序收序、十四单与 361 个小目。每单开头的题解也一并保留。</p>
    <p>「蘑菇煨鸡」和「虾饼」各有两个同名条目。保留底本文字，整理了分行、括号与数字编号。图中引句以朱线标出。小目上方的序数与地名点线为本版所加。「图中对读」是编者联想，并非作者足迹。</p>
    <p>古籍原著属公有领域。电子录文据中文维基文库及其贡献者，依 ${credit('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')} 共享。可点下列版本复制网址。</p>
    ${editions.map(({rev},i)=>`<button class="toPoint" data-copy="https://zh.wikisource.org/w/index.php?oldid=${rev}"><span>第${cn[i+1]}节　修订 ${rev}</span><small>复制网址</small></button>`).join('')}</div>`
 }
 function contents(){
  return parts.map((p,g)=>{
   const selected=page.g===g
   if(!g)return `<button class="preface" data-open="sy0">序　随园食单序</button>`
   return `<details ${selected?'open':''}><summary><em>${pad(g)}</em>${p.title}<small>${p.items.length-1} 目</small></summary><div class="tocItems">
    ${p.items.map((item,k)=>`<button data-open="sy${starts[g]+k}" ${page.idx===starts[g]+k?'class="on"':''}><i>${k?pad(k):'引'}</i>${k?esc(item.title):'单前小引'}</button>`).join('')}</div></details>`
  }).join('')
 }
 function results(q){
  if(!q.trim())return '<div class="tryWords">试读'+['蟹','银鱼','火候','苏州','茶'].map(w=>`<button data-word="${w}">${w}</button>`).join('')+'</div>'
  const hits=search(q),keys=terms(q)
  return `<p class="hitCount">${hits.length?'全书共 '+hits.length+' 处':'未找到，试试更短的字词。'}</p>`+hits.map(a=>{
    const t=a.paras.join(' '),idx=Math.max(0,...keys.map(k=>t.indexOf(k))),from=Math.max(0,idx-16)
    return `<button data-open="${a.key}" data-query="${esc(q)}" class="hit"><span>${highlight(a.title,keys)}<small>${a.section} · ${a.k?'第 '+a.k+' 目':'篇首'}</small></span>
    <span>${from?'…':''}${highlight(t.slice(from,from+58),keys)}${t.length>from+58?'…':''}</span></button>`
  }).join('')
 }
 function hidePanel(){
  panel.hidden=true;panel.innerHTML='';panel.dataset.mode=''
  $('[data-r=contents]').setAttribute('aria-expanded','false')
  $('.rbar [data-r=find]').setAttribute('aria-expanded','false')
  $('.rbar [data-r=places]').setAttribute('aria-expanded','false')
 }
 function showPanel(mode){
  if(panel.dataset.mode===mode&&mode!=='local'){hidePanel();return}
  hidePanel()
  panel.hidden=false;panel.dataset.mode=mode
  const lookup=mode==='find',toc=mode==='contents'
  const names=mode==='places',local=mode==='local'
  const title=names?'书中地名':local?'循地读书':lookup?'书内检索':toc?'全书目录':'底本说明'
  const control=$('.rbar [data-r='+mode+']')
  if(control)control.setAttribute('aria-expanded','true')
  const count=toc?'　序 · 十四单':names?'　'+journey.places.filter(p=>p.entries.length).length+' 处':''
  panel.innerHTML=`<div class="panelTitle"><strong>${title}</strong><span>${count}</span><button data-r="hide" aria-label="返回原文">${icon('exit')}</button></div>
   ${names?'<input type="search" aria-label="检索地名" placeholder="今名、旧称或菜名">':lookup?'<input type="search"  aria-label="检索随园食单" placeholder="搜篇名、菜名或原文中的一句话">':''}
   <div class="panelBody">${names?journey.placeIndex():local?journey.detail():lookup?results(lastQuery):toc?contents():version()}</div>`
  if(names){
   const input=panel.querySelector('input'),body=panel.querySelector('.panelBody')
   input.oninput=()=>{body.innerHTML=journey.placeIndex(input.value);body.scrollTop=0}
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)body.querySelector('button')?.click()}
   if(!mobile())input.focus()
  }else if(lookup){
   const input=panel.querySelector('input')
   input.value=lastQuery;input.focus();input.select()
   input.oninput=()=>{
    lastQuery=input.value
    const body=panel.querySelector('.panelBody')
    body.innerHTML=results(lastQuery);body.scrollTop=0
   }
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)panel.querySelector('button.hit')?.click()}
  }else{
    const inner=panel.querySelector('.panelBody'),currentItem=inner.querySelector('.on')
    if(currentItem)inner.scrollTop=currentItem.offsetTop-inner.clientHeight*.42
    panel.querySelector('[data-r=hide]').focus({preventScroll:true})
  }
 }


 function refreshFoot(){
  const isMarked=marked.has(page.key)
  const bookmark=`<button data-r="mark" aria-label="${isMarked?'移除书签':'加入书签'}" title="${isMarked?'移除书签':'加入书签'}" aria-pressed="${isMarked}">${icon('saved')}</button>`
  const priorWork=route.length?`<button data-r="prior" title="返回上一篇">${icon('prev')}前文</button>`:''
  if(page.supplement){
    foot.style.setProperty('--progress','0%')
    foot.innerHTML=collection.footer(page,priorWork,bookmark)
  }else if(page.kind){
    const stop=page.kind==='stop'
    const wish=journey.records.filter(v=>marked.has(v.key))
    foot.style.setProperty('--progress','0%')
    foot.innerHTML=(priorWork||'<button data-r="close">'+icon('prev')+'回图</button>')+(stop?
     `<button data-r="mark" aria-pressed="${isMarked}">${icon('saved')}${isMarked?'已收藏':'想去'}</button><button data-open="today">全部去处 ${icon('next')}</button>`:
     (wish.length?`<button data-copy="${esc(wish.map(v=>v.name+'　'+v.address).join('\n'))}">${icon('saved')}复制想去清单 · ${wish.length}</button>`:`<button data-open="sy3" data-atplace="zhenjiang">读袁枚评醋 ${icon('next')}</button>`))
  }else if(isBook(page)){
    const prev=articles[page.idx-1],next=articles[page.idx+1]
    foot.innerHTML=`<button data-r="prev" ${prev?'':'disabled'} title="上一目">${icon('prev')}${prev?esc(prev.title):'篇首'}</button>
      <div class="footMid">${priorWork}${bookmark}<button data-r="edition">底本</button></div>
      <button data-r="next" ${next?'':'disabled'} title="下一目">${next?esc(next.title):'全书终'}${icon('next')}</button>`
    foot.style.setProperty('--progress',100*(page.idx+1)/articles.length+'%')
  }else{
    foot.innerHTML=`${priorWork||'<button data-r="shelf">'+icon('grid')+'文献</button>'}${bookmark}<button data-point="${page.point}" data-index="${page.i||0}">${dict[page.point].place} · 看风物笺 ${icon('next')}</button>`
    foot.style.setProperty('--progress','0%')
  }
 }
 // While a text is open only its own anchor is marked. No text invents a location.
 function locateText(a,focus,mode){
  if(a.supplement){collection.show(a);return}
  if(a.kind){journey.showStops(a,mode);return}
  const id=a.point
  if(!id)return
  current=dict[id];voice=a.i||0
  fixed=null;filter=null
  if(!book.classList.contains('immersive')&&W&&H){
   if(focus)camera(current.lon,current.lat,current.afar?textScale(current):Math.max(1.92,Math.min(3,prior.z)))
   mark()
  }
 }
 function activate(a){
  page=a
  document.title=a.supplement?a.title+' · 食游记':atlasTitle
  $('#shelfLink').setAttribute('aria-pressed',String(!!a.supplement))
  $('#todayLink').setAttribute('aria-pressed',String(!!a.kind))
  $('#rTitle').textContent=headline(a)
  pane.classList.toggle('readingBook',isBook(a))
  pages.setAttribute('aria-label',headline(a)+' · '+caption(a))
  refreshFoot()
 }
 function measurePage(){
   boundaries=list.map(el=>el.offsetTop)
 }
 function position(){
  if(!isBook(page))return {key:page.key,top:pages.scrollTop,...journey.getState()}
  const from=boundaries[page.idx],to=boundaries[page.idx+1]||from+list[page.idx].offsetHeight
  return {key:page.key,...journey.getState(),portion:clamp((pages.scrollTop-from)/Math.max(1,to-from),0,.99)}
 }
 function remember(){
  if(!isBook(page))return
  resume=position();store('resume',resume)
 }
 function scan(){
  scrollPending=0
  if(!isBook(page))return
  const y=pages.scrollTop+Math.min(22,pages.clientHeight*.06)
  let n=boundaries.findLastIndex(x=>x<=y)
  n=Math.max(0,n)
  if(n!==page.idx){activate(articles[n]);locateText(page,false)}
  remember()
 }
 pages.onscroll=()=>{if(!scrollPending&&isBook(page))scrollPending=requestAnimationFrame(scan)}
 function jump(a,pos){
   cancelAnimationFrame(scrollPending);scrollPending=0
   activate(a)
   if(isBook(a)){
     measurePage()
     const h=(boundaries[a.idx+1]-boundaries[a.idx])||list[a.idx].offsetHeight
     pages.scrollTop=boundaries[a.idx]+(pos?.portion||0)*h
     remember()
   }else pages.scrollTop=pos?.top||0
 }
 function arrange(fn){
  const pos=position()
  fn()
  jump(page,pos)
 }
 const observer=new ResizeObserver(()=>{
  if(!isBook(page)||pages.clientWidth===0)return
  const pos=resume?.key===page.key?resume:null
  jump(page,pos)
 })
 observer.observe(pages)
 let found=null
 function markQuery(a,q){
  const paint=(item,words)=>{
   for(const [i,p] of [...list[item.idx].querySelectorAll('p')].entries())p.innerHTML=journey.print(item,i+1,words)
  }
  if(found!=null&&list[found]){
   const quote=cross.get(found)?.v.quote.replace(/[。！]$/,'')||''
   paint(articles[found],[quote])
  }
  found=null
  if(q&&isBook(a)){
   found=a.idx
   paint(a,terms(q))
  }
 }
 // Each work gets one browser history entry. Scrolling or paging through
 // the book stays in that entry. Embedded copies leave the parent history alone.
 const session='reader.'+Math.random().toString(36).slice(2),atlasTitle=document.title
 const visits=[]
 let depth=0
 function saveVisit(){
  if(depth&&page)visits[depth]={...position(),route:route.slice()}
 }
 function openHash(){
  const a=byKey.get(location.hash.slice(1))
  if(!a?.supplement)return
  if(window.top===window){
   try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  }
  open(a.key)
 }
 function enterWork(a){
  if(window.top!==window)return
  try{
   const hash=a.supplement?'#'+a.key:''
   // A pasted fragment already has a navigation entry of its own.
   const method=hash&&location.hash===hash?'replaceState':'pushState'
   history[method]({[session]:depth+1},'',location.pathname+location.search+hash)
   depth++
   visits.length=depth
  }catch{} // file readers may restrict the History API
 }
 window.addEventListener('popstate',e=>{
  const to=e.state?.[session]||0
  if(!to&&e.state==null){
   const link=byKey.get(location.hash.slice(1))
   if(link?.supplement){open(link.key);return}
  }
  if(!to&&!depth)return
  saveVisit()
  depth=to
  const previous=visits[to]
  if(!previous){closeMenu();close();return}
  route=previous.route.slice()
  open(previous.key,previous,true)
 })
 function revealPassage(a){
  const mark=(isBook(a)?list[a.idx]:pages).querySelector('mark')
  if(!mark)return
  const rect=mark.getBoundingClientRect(),box=pages.getBoundingClientRect()
  if(rect.bottom>box.bottom-8||rect.top<box.top){
   pages.scrollTop+=rect.top-box.top-.26*box.height
   remember()
  }
 }
 function open(key,pos=null,reverse=false,q='',passage=false){
  const a=byKey.get(key)
  if(!a)return
  clearTip();closeMenu();hidePanel()
  cancelAnimationFrame(travel)
  const another=page&&a!==page&&!(isBook(a)&&isBook(page))
  if(!reverse&&(!page||another)){
   saveVisit()
   enterWork(a)
  }
  if(!page){
   prior={...state,overview:atNation(),scroll:read.scrollTop,wide:isWide(),current,voice,fixed,filter}
   openedBy=document.activeElement
   book.classList.remove('wide')
   book.classList.add('reading')
   pane.hidden=false
   size()
  }else{
   remember()
   if(!reverse&&another)route.push(position())
  }
  if(!a.kind||isBook(page))journey.hide()
  if(isBook(a)){
   if(!isBook(page)){
    pages.innerHTML=articles.map(bookPage).join('')+'<div class="endMark">随园食单　终</div>'
    list=[...pages.querySelectorAll('.entry')]
   }
  }else{
   list=[]
   if(a.kind==='directory'&&!pos?.category)journey.clearCategory()
   pages.innerHTML=a.supplement?collection.html(a,q):a.kind==='directory'?journey.directory(pos?.category,pos):a.kind==='stop'?journey.address(a,pos?.tab):a.podcast?programmes(a):opening(a)
  }
  markQuery(a,q)
  jump(a,pos)
  if(passage||q&&!terms(q).some(t=>a.title?.includes(t)))revealPassage(a)
  pages.focus({preventScroll:true})
  locateText(a,true,pos?.mapMode)
  if(pos?.loc&&isBook(a))journey.showPlace(pos.loc,pos.from??a.idx,null,pos.grouped)
 }
 function close(){
  if(!page)return
  cancelAnimationFrame(travel)
  if(depth){
   saveVisit()
   const count=depth
   depth=0
   history.go(-count)
  }
  remember();hidePanel();journey.hide()
  $('#shelfLink').setAttribute('aria-pressed','false')
  $('#todayLink').setAttribute('aria-pressed','false')
  page=null;route=[];list=[];boundaries=[];found=null
  document.title=atlasTitle
  pages.innerHTML='';pane.hidden=true
  book.classList.remove('reading','immersive')
  const expandButton=$('[data-r=expand]')
  expandButton.title='展开阅读';expandButton.setAttribute('aria-label','展开阅读');expandButton.setAttribute('aria-pressed','false')
  current=prior.current;voice=prior.voice;filter=prior.filter;fixed=prior.fixed
  book.classList.toggle('wide',prior.wide)
  Object.assign(state,{x:prior.x,y:prior.y,z:prior.z})
  size();if(prior.overview)camera(prior.x,prior.y,nationZoom());mark();read.scrollTop=prior.scroll
  if(openedBy?.isConnected)openedBy.focus({preventScroll:true})
  else map.focus({preventScroll:true})
 }
 function stepEntry(d){
  const dest=articles[page.idx+d]
  if(dest){journey.hide();jump(dest);locateText(dest,true)}
 }
 function expand(){
  arrange(()=>{
   const expand=book.classList.toggle('immersive')
   const b=$('[data-r=expand]')
   b.setAttribute('aria-pressed',String(expand))
   b.title=expand?'图文并读':'展开阅读'
   b.setAttribute('aria-label',b.title)
   if(!expand){size();if(!journey.getState().loc)locateText(page,true)}
  })
 }
 async function copy(b){
  const text=b.dataset.copy
  try{
   await navigator.clipboard.writeText(text)
   if(dialog.open){
    const orig=b.textContent;b.textContent='已复制';setTimeout(()=>b.textContent=orig,1300)
   }else toast(text.startsWith('https:')?'已复制来源网址':b.textContent.includes('清单')?'已复制想去清单':'已复制地址')
  }catch{
   const parent=b.parentElement
   if(b.closest('#rFoot')){
    info('<p>想去 · 地址清单</p><textarea class="copyFallback" readonly rows="8" aria-label="地址清单"></textarea>')
    const field=dialog.querySelector('textarea')
    field.value=text;field.focus();field.select();return
   }
   let input=parent.querySelector('input[readonly]')
   if(!input){input=document.createElement('input');input.className='copyFallback';input.readOnly=true;b.after(input)}
   input.value=text;input.focus();input.select()
   if(!dialog.open)toast('已选中，可直接复制')
  }
 }
 function act(name){
  if(name==='close')close()
  else if(name==='shelf')showMenu($('[data-menu=source]'))
  else if(name==='hide'){hidePanel();pages.focus({preventScroll:true})}
  else if(name==='resume')open(resume.key,resume)
  else if(name==='expand')expand()
  else if(name==='prior'){
   if(depth>1)history.back()
   else{const p=route.pop();if(p)open(p.key,p,true)}
  }
  else if(name==='mark'){
   if(marked.has(page.key))marked.delete(page.key)
   else marked.add(page.key)
   const saved=store('marks',[...marked])
   refreshFoot()
   toast((page.kind==='stop'?(marked.has(page.key)?'已加入想去':'已移出想去'):marked.has(page.key)?'已加入藏签':'已移除书签')+(saved?'':' · 仅本次浏览'))
  }
  else if(name==='font'){
   arrange(()=>{
    font=font>=2?-1:font+1
    store('font',font)
    pane.style.setProperty('--delta',font*2+'px')
   })
   toast(['小字','标准字号','大字','特大字'][font+1])
  }
  else if(name==='prev'||name==='next'){hidePanel();stepEntry(name==='prev'?-1:1)}
  else showPanel(name)
 }
 function showName(id,idx,word,seek=false){
  const p=journey.places.find(p=>p.id===id)
  if(!p)return
  hidePanel()
  if(book.classList.contains('immersive'))expand()
  journey.showPlace(id,idx,word)
  if(seek){
   const b=list[idx]?.querySelector('.placeWord.isHere')
   if(b){
    const r=b.getBoundingClientRect(),clip=pages.getBoundingClientRect()
    if(r.top<clip.top||r.bottom>clip.bottom-12)pages.scrollTop+=r.top-clip.top-clip.height*.29
   }
  }
  remember()
 }
 function handle(b){
  const data=b.dataset
  if(data.copy){copy(b);return true}
  if(data.chrFilter||data.chrBrand||data.chrDot!=null||data.chrStep){journey.handleChronicle(b);return true}
  if(data.tab){journey.chooseTab(data.tab);pages.scrollTop=0;return true}
  if(data.qr){journey.scanCode(byKey.get(data.qr));return true}
  if(data.zoomstore!=null||data.across!=null){
   journey.showStops(page,b.getAttribute('aria-pressed')==='true'?'town':data.across!=null?'all':'close')
   return true
  }
  if(data.cityjump){
   const row=$$('.sibling').find(r=>r.dataset.city===data.cityjump)
   if(row){row.focus({preventScroll:true});pages.scrollTop+=row.getBoundingClientRect().top-pages.getBoundingClientRect().top-12}
   return true
  }
  if(data.open){
   if(page?.kind==='stop'&&page.key===data.open&&b.closest('.sibling')){
     pages.scrollTop=0
     $('#gazHead [data-zoomstore]')?.click()
     return true
   }
   if(page?.kind==='stop'&&page.key===data.open&&b.closest('#gazPins')){
    $('.street>button')?.click();return true
   }
   open(data.open,null,false,data.query,data.passage!=null)
   if(data.atplace)showName(data.atplace,page.idx,null,true)
   return true
  }
  if(data.pick){
   pages.innerHTML=journey.directory(data.pick);pages.scrollTop=0;journey.showStops(page);return true
  }
  if(data.together!=null){journey.toggleGroup();return true}
  if(data.street){
   const stop=byKey.get(data.street)
   info(`<img alt="${stop.name}街巷图" src="${(b.querySelector('img')||$('.street img')).src}"><small>${stop.name}　${stop.street.note}<br>OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors</small>`,true)
   return true
  }
  if(data.gazclose!=null){journey.hide();hidePanel();remember();return true}
  if(data.loc){
   const fromPanel=panel.contains(b),inMap=$('#gazPins').contains(b)
   const p=journey.places.find(p=>p.id===data.loc)
   if(inMap&&journey.getState().loc===p.id){showPanel('local');return true}
   if(fromPanel&&!page.places.includes(p))open(p.entries[0].key)
   const idx=b.closest('[data-n]')?.dataset.n
   showName(p.id,idx==null?page.idx:Number(idx),idx!=null?b.textContent:null,fromPanel||idx!=null)
   return true
  }
  if(data.word){
   const input=panel.querySelector('input')
   input.value=data.word;input.oninput();input.focus();return true
  }
  if(data.search){
   lastQuery=data.search
   open(search(lastQuery)[0].key);showPanel('find');return true
  }
  if(data.r){if(menu)closeMenu();act(data.r);return true}
  if(!page)return false
  if(data.point||data.id){
    if(block&&map.contains(b))return true
    closeMenu();close()
    const d=dict[data.point||data.id]
    if(data.point)fixed=null
    select(d,data.index==null?undefined:Number(data.index))
    return true
  }
  if(data.act==='wide'){close();wide(true);return true}
  if(data.by||['clear','home','nation','jiangnan',...Object.keys(chapters)].includes(data.act))close()
  return false
 }
 function key(e){
  if(!page)return false
  if(e.key==='Escape'){
    e.preventDefault()
    if(!panel.hidden)act('hide')
    else if(book.classList.contains('immersive'))expand()
    else if(journey.getState().loc){journey.hide();remember()}
    else close()
  }else if(e.target.tagName!=='INPUT'&&isBook(page)){
    if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='f')){
     e.preventDefault()
     if(panel.dataset.mode!=='find')showPanel('find')
     else panel.querySelector('input').focus()
    }else if(panel.hidden&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
     e.preventDefault();stepEntry(e.key==='ArrowLeft'?-1:1)
    }
  }
  return true
 }
 function extraSearch(q){
  const keys=q.trim().split(/\s+/)
  if(!q.trim())return ''
  const hits=[...records.values()].filter(({work:w,guide:g,d,v})=>{
   if(!w&&!g)return false
   const extra=[w?.title,w?.lines.join(''),g?.title,g?.paras.join('')].join(' ')
   const main=[d.title,d.place,d.kind,d.season,v.who,v.era,v.source,v.quote,v.body].join(' ')
   return !keys.every(k=>main.includes(k))&&keys.every(k=>main.includes(k)||extra.includes(k))
  })
  return hits.length?'<h4>原文与导读</h4>'+hits.map(r=>markRow(r)).join(''):''
 }
 return {collection,openHash,close,reference,alongside,places:journey.places,stops:journey.records,forMap:journey.forMap,locateButton:journey.locateButton,todaySearch:journey.todaySearch,credit,marks,bookMatch,shelf,open,handle,key,extraSearch}
}

;
// All three survey scales share the same geographic coordinates. Replace
// broad strokes with finer waters only inside the extent of each survey.
const atlasBase=(()=>{
 const nation=window.NATION_DATA,bookMap=window.BOOK_MAP
 const land=paths(nation.land),sea=new Path2D(land)
 sea.rect(-85,-35,133,60)
 const lakes=paths(nation.lakes),arteries=paths(nation.major,false),tributaries=paths(nation.rivers,false)
 const delta=bookMap.delta
 let wetlands,canals
 function prepareDelta(data){
  wetlands=paths(data.lakes)
  canals=paths(data.rivers,false)
 }
 const sheets=window.BASIN_DATA.map(d=>{
  const [l,n,r,s]=d.bounds,k=360/2**d.z/4096
  const origin=xy0([l,n])
  function trace(){
   const matrix=new DOMMatrix([factor*k,0,0,k,...origin])
   return d.water.map(data=>{const p=new Path2D();p.addPath(new Path2D(data),matrix);return p})
  }
  return Object.assign(d,{l,n,r,s,trace,min:d.z===12?1080:d.z===10?130:38})
 })
 const relief=[nation.relief,...bookMap.relief,...sheets.map(d=>d.dem).filter(Boolean)]
 for(const d of relief)if(d.data)d.heights=Uint8Array.from(atob(d.data),x=>x.charCodeAt(0))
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
  const dx=w/(2*p*factor),dy=h/(2*p)
  const within=(l,n,r,s)=>view.x+dx>l&&view.x-dx<r&&view.y+dy>s&&view.y-dy<n
  const mid=p>27&&within(90,48,139,12)&&surveys.heights(relief[1])?relief[1]:relief[0]
  const high=p>72&&within(...delta.bounds)&&surveys.heights(relief[2])?relief[2]:mid
  const dots=[new Path2D(),new Path2D(),new Path2D()]
  const step=p>45?3.45:3.15
  for(let y=0;y<h;y+=step){
   const lat=view.y+(h/2-y)/p
   if(lat<-9||lat>64)continue
   const available=active.filter(d=>d.dem&&lat<d.n&&lat>d.s)
   const merc=(1-Math.asinh(Math.tan(rad*lat))/Math.PI)/2
   for(let x=0;x<w;x+=step){
    const lon=view.x+(x-w/2)/(p*factor)
    const d=available.find(d=>lon>d.l&&lon<d.r)?.dem||(p>72&&lon>west&&lon<east&&lat<north&&lat>south?high:
     p>27&&lon>90&&lon<139&&lat<48&&lat>12?mid:relief[0])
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
  const dx=w/(p*factor*2),dy=h/(p*2)
  const [l,t,r,b]=window.HEIGHTS.bounds
  const overlaps=([x0,y0,x1,y1])=>view.x+dx>x0&&view.x-dx<x1&&view.y+dy>y1&&view.y-dy<y0
  const regional=p>43&&overlaps(delta.bounds)&&surveys.ensure(delta,prepareDelta)
  const nearLake=!book&&p>236&&overlaps(window.HEIGHTS.bounds)
  const reliefReady=nearLake&&surveys.ensure(window.HEIGHTS,data=>{Object.assign(window.HEIGHTS,data);hachures()})
  const fine=nearLake&&surveys.ensure(water,prepareTaihu)&&reliefReady
  if(fine&&view.x-dx>l&&view.x+dx<r&&view.y-dy>b&&view.y+dy<t)return true
  ctx.save()
  if(fine)ctx.clip(rim,'evenodd')
  const active=sheets.filter(d=>p>d.min&&view.x+dx>d.l&&view.x-dx<d.r&&view.y+dy>d.s&&view.y-dy<d.n&&surveys.basin(d))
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

;
// A byline, an attribution in a story and a source for a place do different work.
const decisions={
 crab:[
  ['原作','袁枚把剥蟹的乐趣留给食客。拿这一句读苏州的待客礼数，恰好能读出分歧。苏州是后者的地点。'],
  ['节目线索','王恺把吃蟹的手艺放进了主客关系。这里依据第 512 期节目介绍和时标，保留问题和寻听位置，不把编者的比较算作嘉宾原话。'],
  ['原作','张岱写得出每人几只、分几回煮，读者由此能倒推主人怎样张罗一席。此处借苏州话题读他的蟹会。'],
  ['原作','李渔竟为吃蟹另立历法、另设一笔钱。一个人的偏嗜，在家用账上有了分量。此篇也未指这席在苏州。']],
 lakeCrab:[
  ['原作','黄子云把席间争胜写成玩笑，又留下一个须站在湖东才读得懂的地名。'],
  ['节目线索','王恺讲挑蟹的标准如何变化，可与黄子云席上的较量并读。依据节目分段目录，仅存索引。']],
 huishan:[['原作','苏轼带着茶来试泉。诗里谁带什么、到哪里去，恰能把两样名产从名次里解放出来。']],
 yangxian:[['原作','卢仝把自己的七碗茶一路追问到采茶人。阳羡是茶从哪里来，不能据诗推定他在此饮茶。']],
 guzhu:[['原作','白居易缺席了，正因为缺席，才把两州长官同席写得这样热闹。'],['原作','同在贡茶时节，袁高把目光移到催茶的公文与尚未发芽的茶树上。']],
 lu:[['原作','读张翰，把一尾鱼和归乡的念头放在一起。诗归在张翰名下，吴江取其所思之地。'],['原作','苏轼偏要替贪吃辩护。与张翰对读，能看见后人怎样重写一场辞官。']],
 biluo:[['原作','王应奎记住的是采茶人的衣襟与体温。此篇可读命名传说，不能由此独断茶名的起源。']],
 yinyu:[['原作','袁枚分辨银鱼离水后的时刻，给“鲜”划了一条极短的界线。'],['地方资料','地方史志机构保存了蚕桑与银鱼的传说。可读湖区如何想象物产，不能当作鱼类起源的说明。']],
 xisaishan:[['原作','张志和把鳜鱼、桃花和雨写在一起。西塞山究竟在哪里，须和考证分开读。'],['地名考证','王兆鹏的研究用于辨认西塞山。这里取其地理证据，读鱼的眼光仍来自张志和的词。']],
 ling:[['原作','李日华用距离为一种菱划界。顺着他的话，便可以追问这种菱长到哪里就变了样。'],['作品转引','借小说人物眼中的菱读乡味。未核到小说版本与页码，暂循地方文章转引。']],
 xun:[['地方见闻','文潇记下喝茶与吃面的先后，补足虞山的一段日常。只取这一个观察。']],
 yangshan:[['地方见闻','一位买桃人掂量价钱的回忆，给“好吃”添了家庭开销的尺度。现据转载，原刊待核。']],
 xishan:[['地方见闻','杨忠明从一颗杨梅如何采下、如何留住写起。取其季节记忆，产地与当季供应另核。']],
 bing:[['人物旁证','茅盾是报道里的当事人，执笔者为张卓君。这里只能据报道读他的故乡食事。']],
 ao:[['技艺资料','陈秀英是非遗资料记述的经营者。制作次序有出处，不能把介绍文字当作她的自述。']],
 heye:[['地方见闻','王太生写赏荷时已经想到锅里的粥。留这一笔人与时节的关系，不据此推介店铺。']]
}
function decision(d,i){return d.afar?['原作',d.voices[i].why]:decisions[d.id][i]}
const authored=(d,i)=>decision(d,i)[0]==='原作'
function rationale(d,i){
 const [role,reason]=decision(d,i)
 return `<details class="rationale"><summary>为何收录<small>${role}</small></summary><div>${reason}</div></details>`
}
// Multiple readings must pose a question that a single entry cannot answer.
const trails={
 '杜甫':['从别人的筵席读到自己的果园','长安驼峰 · 成都旧醅 · 戎州春酒 · 夔州园柑'],
 '白居易':['茶认故人，荔枝能等几天？','顾渚贡茶 · 蒙山故旧 · 忠州鲜荔'],
 '孟元老':['城中一日，从哪儿吃起？','果子行 · 寺市 · 御街 · 州桥等七处'],
 '屈大均':['差一处水，差一道工序','顺德鲥鱼 · 增城人面子'],
 '苏轼':['山河怎样下饭？','从眉州的菜种，读到惠州荔枝和儋州的蚝'],
 '袁枚':['“鲜”该在什么时候尝？','一尾银鱼离水，一只河蟹上桌']
}
function contributors(facet){
 const people=[...new Set(all.filter(({d,i})=>authored(d,i)).map(({v})=>v.who))].filter(w=>!trails[w])
 return editorialButton()+desk.collection.teaser('books')+'<h4>循人读图 · 同一个人的不同篇章</h4><p class="standard">循文中所写之地连线。题中地、产地与作者足迹有别。</p>'+
  Object.entries(trails).map(([w,[heading,places]])=>`<button class="authorTrail" data-by="who" data-v="${w}" aria-pressed="${filter?.value===w}"><b>${w}</b><span>${heading}</span><em>${visibleBy(w)} 处</em><small>${places}</small></button>`).join('')+
  '<h4>一篇带路 · 原作署名</h4><p class="standard">这次只选他的一篇。点开风物笺里的「为何收录」，看我们看中了哪一笔。</p>'+
  people.map(w=>facet('who',w)).join('')+'<h4>节目来宾 · 仅存索引</h4>'+facet('who','王恺')+
  '<p class="standard">转引、报道、地名考证和技艺资料，另收在「文献」。其中的当事人不列作作者。</p>'
}
function visibleBy(w){return library.filter(d=>d.voices.some(v=>v.who===w)).length}

const editorialButton=()=>`<button data-act="editorial">人是怎么选的？<small>试读 · 郑培凯的两碗面 ${icon('next')}</small></button>`
function editorial(){
 info(`<div class="casebook">
 <small>选稿手记　·　候选篇目</small>
 <h2>谁的一碗好面？</h2>
 <p>我们先把名字遮起来读一遍。拿掉履历，哪一笔还叫人惦记？再读另一篇，看这个人换了地方，问的问题有没有意思。</p>
 <h3>苏州　·　把一碗面乘上三百六十五</h3>
 <p>郑培凯爱同得兴的白汤枫镇大面，吃着想起谢灵运。朋友们听了，先算一笔账。来苏州一趟，当然值得。要是一年到头天天早上都来呢？</p>
 <p>最动人的是他肯把自己的兴头也写得有点可笑。隔天赶早，头汤赶上了，想要的虾仁、扁尖肉丝还没炒好。锅里有两种时辰。</p>
 <small>${link('https://www.sohu.com/a/816945904_349645','〈苏州人吃头汤面！〉')}　《苏州日报》2016.01.10　A07</small>
 <h3>昆山　·　吃面的人只觉得一个烫</h3>
 <p>讲奥灶面，面、汤、碗得分开讲三遍烫。到了吃面的人嘴边，郑培凯嫌口诀啰唆。倒过来想，厨下要顾到三处，面客才有这一口。后面这个念头，是编者读出来的。</p>
 <small>${link('https://www.sohu.com/a/821836339_349645','〈奥灶面为何叫奥灶面？〉')}　《苏州日报》2016.10.08　A08</small>
 <h3>取舍</h3>
 <p>两篇并读，值得追的是他怎样让讲究碰上日常。先把两篇留作江南早面专题的候选。司机说的书院巷小店未具名，只随文章读。今天哪家店还卖这碗面，另查。</p>
 <small>以上为编者札记。篇名可复制出处。${link('https://iahs.fudan.edu.cn/ry/xswy/zpk.htm','作者与著作资料 · 复旦大学文史研究院')}</small>
 <button class="caseNext" data-act="seeAo">回到图中读昆山的奥灶面 ${icon('arrow')}</button></div>`)
}

;
const national={x:104.9,y:35.55}
const nationZoom=()=>Math.min(W/(67*factor),H/41)/base
const atNation=()=>!!base&&Math.abs(state.z-nationZoom())<1e-6
const readingZoom=()=>Math.min(.45,Math.min(W,H)/5.3/base)
const lakeOpen=()=>P>Math.min(236,base*.76)
const inLake=()=>Math.abs(state.x-120.45)<1.35&&Math.abs(state.y-31.2)<1.1
const contours=[
 [window.HEIGHTS.bounds,3200],
 [window.BOOK_MAP.delta.bounds,590],
 ...window.BASIN_DATA.map(d=>[d.bounds,d.z===12?4900:d.z===10?1400:580])
]
function upperZoom(x=state.x,y=state.y){
 const size=Math.min(W,H),radius=size*.32
 let p=clamp(size/3,124,290)
 for(const [[l,n,r,s],max] of contours){
  const gap=Math.max(0,(l-x)*factor,(x-r)*factor,s-y,y-n)
  p=Math.max(p,Math.min(max,radius/gap))
 }
 return citySurvey.detailAt(x,y,radius,p)/base
}

// Geographic windows, not clipping boundaries. Wide and tall views use the same
// scale in both axes, retaining the relative positions of the physical features.
const windows={
 bashu:[101.38,32.65,110.88,27.4],
 lingnan:[106.75,26.45,118.15,18.48],
 bian:[114.251,34.830,114.387,34.761]
}
function chartView(id){
 if(id==='nation')return {...national,z:nationZoom()}
 if(id==='lake')return {...home,z:1}
 if(id==='jiangnan')return {x:119.84,y:31.45,z:Math.min(W/6.1,H/4.8)/base}
 const [l,n,r,s]=windows[id]
 const p=Math.min(W*.94/((r-l)*factor),H*.9/(n-s))
 return {x:(l+r)/2,y:(n+s)/2+H*.021/p,z:p/base}
}
function openChapter(id){
 if(id==='lake')return lakeOpen()
 const p=chartView(id).z*base
 return P>=Math.max(nationZoom()*base*1.58,Math.min(p*.75,id==='bian'?2420:56))
}
function chapterHere(){
 if(inLake()&&lakeOpen())return 'lake'
 for(const [id,[l,n,r,s]] of Object.entries(windows))
  if(openChapter(id)&&state.x>l&&state.x<r&&state.y>s&&state.y<n)return id
}
function atSpread(){
 if(!base)return
 if(atNation())return 'nation'
 for(const id of ['jiangnan',...Object.keys(chapters)]){
  const a=chartView(id)
  if(Math.abs(a.z-state.z)<1e-5&&Math.hypot(a.x-state.x,a.y-state.y)<1e-5)return id
 }
}
// A comparison always connects the author's actual places. Do not redirect
// stops to a regional centre once a reading order has been selected.
const alongTrail=()=>!!fixed||['course','who'].includes(filter?.key)
function folded(d){
 if(!d.region||openChapter(d.region))return false
 return fixed?!chosen(d):!alongTrail()
}
function mapPoint(d){
 const c=chapters[d.region]
 return folded(d)?{pt:pos(c.x,c.y),key:c.id}:{pt:loc(d),key:d.id}
}
function resetView(id){
 const {x,y,z}=chartView(id)
 move(x,y,z)
}
function textScale(d){
 if(!d.afar)return 1.92
 if(d.region==='bian')return Math.min(19000,Math.max(8600,W*16))/base
 if(d.regional)return readingZoom()
 return Math.max(500,Math.min(W/.67,H/.46))/base
}
function localScale(d){
 if(d.regional)return Math.max(readingZoom(),Math.min(W/2,H/2)/base)
 if(d.region==='bian')return 22500/base
 if(!d.afar)return 2.5
 return Math.min(12200,Math.max(4100,Math.min(W*.86/(.116*factor),H/.091)))/base
}
function fitReadings(items){
 if(!items.length)return
 if(items.every(d=>!d.afar)){resetView('lake');return}
 if(items.length===1){
  const d=items[0]
  move(d.lon,d.lat,d.region?textScale(d):readingZoom());return
 }
 const id=items[0].region,same=id&&items.every(d=>d.region===id)
 if(same&&items.length>=chapters[id].entries.length*.6){resetView(id);return}
 const xs=items.map(d=>d.lon),ys=items.map(d=>d.lat)
 const w=Math.min(...xs),e=Math.max(...xs),s=Math.min(...ys),n=Math.max(...ys)
 const z=Math.min(W*.65/(factor*(e-w)),H*.62/(n-s),same?16800:1200)/base
 if(z<=nationZoom())resetView('nation')
 else move((e+w)/2,(n+s)/2+H*.025/(base*z),z)
}
function enterChapter(id){
 sheet(false);size()
 const c=chapters[id]
 if(!fixed&&(current.region!==id||!matches(current))){
  const pick=c.entries.find(d=>matches(d))||c.entries[0]
  if(!matches(pick))filter=null
  select(pick,undefined,false)
 }
 resetView(id)
}
const surveyNames=[
 [88.2,38.3,'塔里木盆地',0],[87.3,34.8,'昆仑山',9],[92.5,31,'青藏高原',-5],
 [109,43.85,'阴山',-6],[98.45,38.22,'祁连山',27],[109.78,32.9,'秦岭',3],
 [117.4,40.92,'燕山',-13],[123.4,47.2,'松嫩平原',2],[122.7,50.75,'大兴安岭',64],
 [101.55,27.67,'横断山脉',79],[105,25.63,'云贵高原',-5],[92,28.4,'喜马拉雅山',-9],
 [100,34.5,'黄河',0],[111.8,29.78,'长江',-7],[123.7,35.5,'黄海',0],
 [127,28.6,'东海',0],[113,17.3,'南海',0],[109,23.7,'西江',-2],
 [119.6,32.25,'长江',15,35],[118.85,30.3,'天目山',-20,41],[121.15,30.28,'杭州湾',-18,46],
 [119.2,29.58,'新安江',-21,45],[119.33,33.24,'高邮湖',-10,45],
 [120.25,31.19,'太湖',0,98],[120.52,30.53,'钱塘江',9,65],
 [120.04,32.63,'里下河',0,62],[118.23,31.68,'长江',-51,70],
 [103.65,29.49,'岷江',69,38],[106.03,29.12,'长江',-21,38],[106.37,31.12,'嘉陵江',59,38],
 [109.51,30.77,'三峡',-9,48],[104.95,30.93,'四川盆地',2,44],[102.63,31.02,'邛崃山',75,44],
 [111.62,23.32,'西江',8,41],[110.09,22.26,'云开大山',-45,42],[110.12,20.13,'琼州海峡',-6,42],
 [114.43,22.02,'南海',0,41],[109.16,21.08,'北部湾',0,39],[113.65,21.93,'珠江口',48,56]
]
let geography,cartouche,farFigures,bookPoints,lettering,groups
const waterNotes=window.BASIN_DATA.flatMap(d=>{
 const [l,n]=d.bounds,k=360/2**d.z/4096
 return d.names.filter(([t])=>/^[\u3400-\u9fff·]{2,6}$/.test(t)).map(([t,u,v,town])=>({
   name:t,lon:l+u*k,lat:n-v*k,town,min:d.z===12?1500:d.z===10?280:122
 }))
})
function installAtlas(){
 const node=(tag,cls,html)=>{
  const el=document.createElement(tag)
  el.className=cls;el.innerHTML=html;$('#country').append(el);return el
 }
 geography=surveyNames.map(([lon,lat,t,r,min])=>{
   const el=node('span','ridge',t);el.style.rotate=r+'deg'
   return {lon,lat,min,el,length:t.length,angle:r*rad}
 })
 groups=Object.values(chapters).map(c=>{
  const el=node('button','chapterSeal'+(c.id==='lake'?' lakeGroup':''),'')
  el.dataset.act=c.id==='lake'?'unfold':c.id
  el.dataset.chapter=c.id
  return {c,el}
 })
 cartouche=$('#imprint')
 farFigures=[
  ['liangzhou','grape',97.8,44.25,8.1,8],
  ['huizhou','lychee',104.3,20.22,7.8,-10],
  ['ningguta','fish',129.68,40.14,7.35,16],
  ['crab','crab',129.55,26.25,6.95,-7],
  ['qingzhou','tea',112.25,47,6.4,10],
  ['bsMeng','tea',102.93,31.37,1.22,-14,'bashu'],
  ['bsKui','citrus',108.4,31.62,1.37,9,'bashu'],
  ['bsRong','wine',103.61,28.42,1.21,-4,'bashu'],
  ['bsZhong','lychee',108.5,28.98,1.43,9,'bashu'],
  ['lnShunde','shad',110.31,23.23,1.77,13,'lingnan'],
  ['lnXinhui','citrus',112.33,24.98,1.62,-7,'lingnan'],
  ['lnChaozhou','cup',116.1,24.62,1.43,-4,'lingnan'],
  ['lnDanzhou','oyster',110.92,19.65,1.72,-14,'lingnan'],
  ['lnGuangzhou','junk',114.69,21.52,1.05,-3,'lingnan'],
  ['bjmei','steamer',114.325,34.779,.023,-5,'bian'],
  ['bjfan','wine',114.3105,34.8175,.019,5,'bian'],
  ['bjjin','fish',114.2901,34.787,.025,-10,'bian'],
  ['bjcao','cup',114.363,34.812,.015,-4,'bian']
 ].map(([id,a,lon,lat,k,r,region])=>{
  const el=node('button','flora',`<img loading="lazy" draggable="false" alt="${dict[id].place} · ${artNames[a]}线描" src="${pictures[a]}">`)
  if(id==='crab')el.dataset.act='unfold'
  else el.dataset.id=id
  el.style.rotate=r+'deg'
  return {id,lon,lat,k,el,region}
 })
 lettering=library.filter(d=>d.afar).map(d=>{
  const v=d.voices[0],pieces=v.quote.match(/[^，。！？；]+[，。！？；]?/g)||[v.title]
  const line=(pieces.slice(0,2).join('').length<=18?pieces.slice(0,2).join(''):pieces[0]).replace(/[，。；]$/,'')
  const el=node('button','poem-slip',`<b>${line.length<20?line:line.slice(0,17)+'…'}</b><small>${v.who}<span>读原文</span></small>`)
  el.dataset.open='p-'+d.id+'-0'
  el.dataset.line=el.firstChild.textContent
  return {d,el}
 })
 bookPoints=[...desk.stops.filter(v=>v.street),...desk.places.filter(p=>p.entries.length).sort((p,q)=>q.entries.length-p.entries.length)].map(p=>{
   const shop=p.kind==='stop',name=shop?(p.main?p.name.split(' · ')[0]:p.shortName):p.name
   const el=node('button',shop?'toponym vendor':'toponym',`<i></i><span>${name}</span>`)
   el.dataset.open=shop?p.key:p.entries[0].key
   if(!shop)el.dataset.atplace=p.id
   el.title=shop?'今日寻味 · '+p.name:'随园食单 · '+p.name+' · '+p.entries.length+' 目'
   return {p,shop,el,w:name.length*13+17}
 })
}
function survey(avoid,soft){
 const over=atNation(),chapter=chapterHere(),local=chapter==='lake',spread=atSpread()
 map.classList.toggle('over',over)
 const clipNorth=clamp((state.y-64)*P+H/2+18,0,H*.45),clipSouth=clamp((-8-state.y)*P+H/2+18,0,H*.45)
 canvas.style.maskImage=clipNorth||clipSouth?`linear-gradient(transparent ${H*.15+clipNorth}px,#000 ${H*.15+clipNorth+42}px,#000 ${H*1.15-clipSouth-42}px,transparent ${H*1.15-clipSouth}px)`:''
 frame.classList.toggle('lake-window',local)
 $('#drawings').hidden=!local||!layers.sketch
 $('#legendText').hidden=!local
 const page=over?{title:'山河食事',subtitle:'中国　风物总图',verse:'人间有味是清欢',seal:'东坡'}:chapters[spread]
 cartouche.hidden=!page||!!filter||H<220
 if(!cartouche.hidden){
  if(cartouche.dataset.edition!==spread){
   cartouche.dataset.edition=spread
   cartouche.querySelector('h1').textContent=page.title
   cartouche.querySelector('.imprintSide').textContent=page.subtitle
   cartouche.querySelector('.epigraph').innerHTML=page.verse+'<div>'+page.seal+'</div>'
  }
  avoid.push([0,0,cartouche.offsetLeft+cartouche.offsetWidth+5,cartouche.offsetTop+cartouche.offsetHeight+3])
 }
 const active=spread||chapter||(Math.abs(state.x-120)<3&&Math.abs(state.y-31)<3&&P>36?'jiangnan':'')
 for(const b of $$('#extent button'))b.setAttribute('aria-pressed',String(active===b.dataset.act))
 const nav=$('#extent'),nearby=$('#visitRegion')
 const regionId=chapter||(active==='jiangnan'?'lake':'')
 nearby.hidden=!regionId||!!filter||!!fixed||H<248||book.classList.contains('reading')||!layers.stops
 if(!nearby.hidden){
  const category=regionId==='lake'?'江南':chapters[regionId].name
  if(nearby.dataset.area!==category){
   nearby.dataset.area=category
   const count=desk.stops.filter(v=>(v.region||'lake')===regionId).length
   nearby.innerHTML=`<i></i>${category}寻味 <b>${count} 址</b> ${icon('arrow')}`
  }
  const dots=library.filter(d=>!folded(d)).map(d=>centered(...loc(d),31,33))
  const w=nearby.offsetWidth,h=nearby.offsetHeight,y=nearby.offsetTop
  let box
  for(const shift of [0,-w*.58,-w,w*.18,-w*1.5]){
   const x=nearby.offsetLeft+shift
   const candidate=[x-4,y-2,x+w+7,y+h+1]
   if(x>7&&x+w<W-5&&![...avoid,...dots].some(r=>intersects(r,candidate,4))){
    nearby.style.translate=shift+'px';box=candidate;break
   }
  }
  if(box)avoid.push(box)
  else nearby.hidden=true
 }
 if(nav.offsetWidth)avoid.push([nav.offsetLeft-3,nav.offsetTop-3,nav.offsetLeft+nav.offsetWidth+4,nav.offsetTop+nav.offsetHeight+4])
 // Reserve the *text* of grouped readings as well as the ink circle. At
 // national scale the east coast can be an inch wide on a phone.
 let cords=''
 const anchors=library.filter(d=>!folded(d)).map(d=>centered(...loc(d),small?23:26,small?23:26))
 for(const {c,el} of groups){
  const [x,y]=pos(c.x,c.y)
  el.hidden=(fixed?c.entries.some(chosen):alongTrail())||openChapter(c.id)||x<6||x>W-6||y<7||y>H-7
  if(el.hidden)continue
  const members=c.entries.filter(d=>matches(d)),count=members.length
  const title=filter&&count===1?members[0].place:c.name
  const caption=`<i></i><span>${title}<small>${count||c.entries.length}<em> 笺　展开</em> ›</small></span>`
  if(el.dataset.caption!==caption){el.dataset.caption=caption;el.innerHTML=caption}
  el.title=`展开${c.title} · ${members.slice(0,4).map(d=>d.place+d.title).join('、')}`
  el.classList.toggle('lit',current.region===c.id||fixed?.d.region===c.id)
  el.classList.toggle('faint',!count)
  const west=['bashu'].includes(c.id)
  const w=el.offsetWidth,h=el.offsetHeight,tip=small?6:8
  const others=groups.filter(g=>g.c!==c&&!openChapter(g.c.id)).map(g=>centered(...pos(g.c.x,g.c.y),22,22))
  let best
  for(const flip of [west,!west])for(const step of [0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6]){
   const dy=step*(small?10:16)
   const l=x-(flip?w-tip:tip),t=y-h/2+dy,b=[l,t,l+w,t+h]
   const text=flip?[b[0],t,x-tip-4,t+h]:[x+tip+4,t,b[2],t+h]
   const cost=(l<5||l+w>W-5||t<7||t+h>H-8?100:0)+(avoid.some(r=>intersects(r,text,3))?60:0)+
    (others.some(r=>intersects(r,text,2))?45:0)+(anchors.some(r=>intersects(r,text,2))?65:0)+Math.abs(step)*4
   if(!best||cost<best.cost)best={flip,dy,b:text,cost}
  }
  el.classList.toggle('west',best.flip)
  el.style.setProperty('--offset',-best.dy+'px')
  put(el,x,y+best.dy);avoid.push(best.b,centered(x,y,21,21))
  if(best.dy){
   const xx=x+(best.flip?-13:13)
   cords+=`<path d="M${x} ${y}L${xx} ${clamp(y,best.b[1]+7,best.b[3]-7)}" opacity=".85" stroke-width="1.1"/>`
  }
 }
 for(const {id,lon,lat,k,el,region} of farFigures){
  const [x,y]=pos(lon,lat),p0=region?chartView(region).z*base:0
  const w=Math.min(region?174:190,k*(region?Math.sqrt(p0*P):P)*.89)
  el.hidden=!layers.sketch||(alongTrail()&&!matches(dict[id]))||(region?(chapter!==region||P>p0*2.1||w<31):P>38)||x<w*.39||y<w*.28||x>W-w*.39||y>H-w*.25||
   (!region&&W<555&&!['liangzhou','huizhou'].includes(id))
  if(el.hidden)continue
  put(el,x,y);el.style.width=w+'px';el.style.opacity=matches(dict[id])?1:.2
  soft.push(centered(x,y,w*.84,w*.65))
 }
 return {local,cords}
}
// Margin captions belong to a sheet, just like its title. They never move a point.
const inscriptions={
 nation:[['chengdu','盘飧市远无兼味',.183,.565],['jianxi','紫玉瓯心雪涛起',.776,.28]],
 bashu:[['bsMei','君归致其子，囊盛勿函封',.131,.495],['bsKui','园甘长成时，三寸如黄金',.835,.545]],
 lingnan:[['lnDanzhou','分我此美也',.15,.585],['lnXinhui','食橙而不及此，盖不知橙味',.767,.52]],
 bian:[['bjliang','一裹十文，用小新荷叶包',.197,.47],['bjjin','临水砟脍，以荐芳樽',.753,.60]]
}
// Reserve the whole slip, including the byline on short quotations.
function slipSize(d,line){
 const narrow=W<525
 const verse=line.length*(narrow?15:18)*1.18
 const byline=d.voices[0].who.length*(narrow?11:12)*1.14+65
 return [narrow?54:64,22+Math.ceil(Math.max(verse,byline))]
}
function inkInMargin(avoid,soft){
 const sheet=atSpread(),rows=inscriptions[sheet]
 const seen=new Set()
 if(!rows||filter||fixed||!layers.notes||W<573||H<349)return seen
 for(const [id,quote,rx,ry] of rows){
  const {el,d}=lettering.find(x=>x.d.id===id)
  if(!d.voices[0].quote.includes(quote))continue
  const [w,h]=slipSize(d,quote)
  for(const [i,j] of [[0,0],[.04,0],[-.04,0],[.085,0],[-.085,0],[0,.14],[0,-.16],[.08,-.15],[-.095,.11]]){
   const l=W*(rx+i)-8,t=Math.min(H-h-15,Math.max(28,H*(ry+j)-12)),r=[l,t,l+w,t+h]
   if(l<24||t<28||l+w>W-21||avoid.some(b=>intersects(b,r,6))||soft.some(b=>intersects(b,r,3)))continue
   el.firstChild.textContent=quote
   el.hidden=false;put(el,l,t)
   avoid.push(r);seen.add(id);break
  }
 }
 return seen
}
function marginalia(avoid,soft,local){
 let strokes=""
 for(const {el} of bookPoints)el.hidden=true
 // Text takes precedence over ornamental engravings.
 for(const {el} of farFigures){
   if(el.hidden)continue
   const box=centered(parseFloat(el.style.left),parseFloat(el.style.top),parseFloat(el.style.width)*.89,parseFloat(el.style.width)*.67)
   if(avoid.some(a=>intersects(a,box,0)))el.hidden=true
 }
 const fits=b=>b[0]>13&&b[2]<W-19&&b[1]>22&&b[3]<H-13&&!avoid.some(a=>intersects(a,b,4))&&!soft.some(a=>intersects(a,b,2))
 // At neighbourhood scale give living addresses the same priority as text.
 const live=layers.stops&&!filter&&!fixed&&!book.classList.contains('reading')
 if(live&&P>=950){
  const candidates=bookPoints.filter(({shop})=>shop).sort((a,b)=>Number(b.p.points.includes(current.id))-Number(a.p.points.includes(current.id)))
  for(const {p,el,w} of candidates){
   const [x,y]=loc(p)
   if(x<3||y<5||x>W-4||y>H-6)continue
   // If an inscription and a doorway coincide, separate their type with a
   // fine rule. The square at the origin stays on the surveyed coordinate.
   const width=Math.max(w,p.shortName.length*12.5+16)
   let placed=false
   for(const radius of [0,32,57,83,110,139]){
    for(const [sx,sy] of (radius===0?[[1,0],[-1,0]]:[[1,1],[-1,1],[1,-1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]])){
     const l=x+(sx===0?-width/2:sx>0?radius*.55:-width-radius*.55),t=y+sy*radius-12
     const box=[l-3,t,l+width+4,t+24]
     if(!fits(box))continue
     el.hidden=false;el.classList.toggle('west',sx<0)
     put(el,sx<0?l+width-4:l+4,t+12)
     if(radius){
      const xx=sx<0?l+width-4:l+4,yy=t+12
      strokes+=`<path d="M${x} ${y}L${xx} ${yy}" stroke="#963e2a" opacity=".78" stroke-width=".86" stroke-dasharray="2 2.4"/>`
      if(!avoid.some(r=>intersects(r,centered(x,y,5,5))))strokes+=`<rect x="${x-2.5}" y="${y-2.5}" width="5" height="5" fill="#993c27" stroke="#fbfaf5"/>`
     }
     avoid.push(box,centered(x,y,10,10));placed=true;break
    }
    if(placed)break
   }
  }
 }
 const seen=inkInMargin(avoid,soft)
 for(const {d,el} of lettering.slice().sort((a,b)=>Number(chosen(b.d))-Number(chosen(a.d)))){
  el.hidden=true
  if(seen.has(d.id)){el.hidden=false;continue}
  if(el.firstChild.textContent!==el.dataset.line)el.firstChild.textContent=el.dataset.line
  if(folded(d)||!layers.notes||!matches(d)||P<26&&(!chosen(d)||small))continue
  const [x,y]=loc(d)
  if(x<0||y<0||x>W||y>H)continue
  const [w,h]=slipSize(d,el.firstChild.textContent)
  for(let [i,j] of [[-92,-.8],[108,-.5],[-92,-.25],[135,-.9],[-168,-.68],[84,-.5],[-118,-.5]]){
   const box=[x+i,y+h*j,x+i+w,y+h*(1+j)]
   if(box[2]>W-30||!fits(box))continue
   el.hidden=false;put(el,box[0],box[1]);avoid.push(box)
   const tx=i<0?box[2]:box[0],ty=clamp(y,box[1],box[3])
   strokes+=`<path stroke="#806653" stroke-dasharray="1.4 3" opacity=".73" d="M${x} ${y}L${tx} ${ty}"/>`
   break
  }
 }
 for(const {p,el,w,shop} of bookPoints){
  if(shop&&P>=950)continue
  if(book.classList.contains('reading')||filter||fixed||!layers[shop?'stops':'places']||P<(shop?57:23))continue
  if(local&&state.z<1.35||shop&&p.region&&!openChapter(p.region))continue
  const [x,y]=loc(p)
  for(const left of [false,true]){
   const box=[x-(left?w:6),y-10,x+(left?6:w),y+10]
   if(!fits(box))continue
   el.hidden=false;el.classList.toggle('west',left);put(el,x,y);avoid.push(box);break
  }
 }
 const ridgeSize=small?10.5:clamp(W*.014,11,17)
 for(const {lon,lat,min,el,length,angle} of geography){
  el.hidden=true
  if(!layers.words||local||(min?P<min:P>63))continue
  const [x,y]=pos(lon,lat)
  // Keep the original scale threshold. Allow a tilted name to shift up to
  // one character either side of its centre without moving any location.
  if(!fits(centered(x,y,length*19,25)))continue
  const dx=Math.cos(angle),dy=Math.sin(angle)
  const w=length*ridgeSize*(small?1.16:1.33),h=ridgeSize*1.65
  const width=w*Math.abs(dx)+h*Math.abs(dy),height=w*Math.abs(dy)+h*Math.abs(dx)
  for(const shift of angle?[0,.5,-.5,1,-1]:[0]){
   const u=x+dx*shift*ridgeSize,v=y+dy*shift*ridgeSize,box=centered(u,v,width,height)
   if(!fits(box))continue
   el.hidden=false;put(el,u,v);avoid.push(box);break
  }
 }
 if(!local&&layers.words&&P>120&&P<610){
  const n=Math.floor(Math.min(17,W*H/24500))
  let count=0
  for(const mark of waterNotes){
   if(P<mark.min||(!layers.water&&!mark.town))continue
   const [x,y]=loc(mark),b=centered(x,y,mark.name.length*14+9,22)
   if(!fits(b))continue
   let el=surveyLabels[count]
   if(!el){
    el=document.createElement('span')
    $('#country').append(el);surveyLabels.push(el)
   }
   el.textContent=mark.name;el.className='ridge '+(mark.town?'town':'stream')
   el.hidden=false;put(el,x,y);avoid.push(b)
   if(++count>=n)break
  }
  for(const el of surveyLabels.slice(count))el.hidden=true
 }else for(const el of surveyLabels)el.hidden=true
 return strokes
}
const surveyLabels=[]

// A quiet way back from an unannotated stretch of landscape. Distance
// starts at the centre of the visible sheet, never the reader's location.
function nearbyReading(avoid){
 const plus=$('#zoom [data-act=plus]'),near=$('#nearLeaf')
 const atLimit=state.z>=upperZoom()-.000001
 if(plus.disabled!==atLimit){
  plus.disabled=atLimit
  plus.title=atLimit?'此处已到本册最细图幅':'放大'
 }
 if(P<58||H<190||fixed||book.classList.contains('reading')||atSpread()||
    library.some(d=>!d.dot.hidden&&matches(d))||groups.some(({el})=>!el.hidden&&!el.classList.contains('faint'))){
  near.hidden=true
  return
 }
 const centre={lon:state.x,lat:state.y}
 let stop,km=Infinity
 for(const d of visible()){
  const dist=distance(centre,d,false)
  if(dist<km){stop=d;km=dist}
 }
 if(!stop){near.hidden=true;return}
 near.hidden=false
 const angle=Math.atan2(centre.lat-stop.lat,(stop.lon-centre.lon)*factor)/rad
 const label=km<1?'不足 1':String(Math.round(km))
 if(near.dataset.to!==stop.id||near.dataset.km!==label){
  near.dataset.to=stop.id
  near.dataset.km=label
  near.querySelector('b').textContent=stop.place+' · '+stop.title
  near.querySelector('span').textContent=km<1?'< 1 km':label+' km'
  near.title='去读'+stop.place+' · '+stop.title+'，距图心直线'+(km<1?label:'约 '+label)+' 公里'
  near.setAttribute('aria-label',near.title)
 }
 near.querySelector('svg').style.rotate=angle+'deg'
 const w=near.offsetWidth
 const box=[(W-w)/2-4,near.offsetTop-4,(W+w)/2+4,near.offsetTop+near.offsetHeight+4]
 if(avoid.some(r=>intersects(r,box,2)))near.hidden=true
 else avoid.push(box)
}

;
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

;
const pictures={shad:'assets/shad-line.fef26a7d4199.svg',steamer:'assets/steamer-line.906ac4a98ba1.svg',cup:'assets/cup-line.6a83ea9a114b.svg',wine:'assets/wine-line.546399c5a7b3.svg',oyster:'assets/oyster-line.b480ddd9e261.svg',citrus:'assets/citrus-line.ba1f8d070cb2.svg',grape:'assets/grape-line.5b6eebb75a88.svg',lychee:'assets/lychee-line.c4558d492422.svg',crab:'assets/crab-line.70a8429687ab.svg',lotus:'assets/lotus-line.54c56373915b.svg',fish:'assets/fish-line.84a68807b0ea.svg',tea:'assets/tea-line.5c30b254e8c9.svg',junk:'assets/junk-line.ce87592378e3.svg'}
Object.assign(layers,{places:true,stops:true,roads:true})
const home={...state},book=$('#folio'),leaf=$('#leaf'),read=$('#read'),drawer=$('#drawer'),dialog=$('#dialog'),tip=$('#hover')
const kinds=['水鲜','茶','果蔬','席点'],reduce=matchMedia('(prefers-reduced-motion:reduce)')
const icon=k=>`<svg aria-hidden="true"><use href="#${k}"/></svg>`
const btn=(a,label,s=a)=>`<button data-act="${a}" title="${label}" aria-label="${label}">${icon(s)}</button>`
const link=(url,txt)=>desk.credit(url,txt)
const all=library.flatMap(d=>d.voices.map((v,i)=>({d,v,i})))
let current=crab,voice=0,fixed=null,filter=null,saved=new Set(),expanded=false
try {saved=new Set(JSON.parse(localStorage.getItem('taihuMarks')||'[]').filter(id=>dict[id]))} catch{}
let toastTimer
function toast(msg){
 clearTimeout(toastTimer)
 $('#toast').textContent=msg;$('#toast').classList.add('live')
 toastTimer=setTimeout(()=>$('#toast').classList.remove('live'),2200)
}
function matches(d,f=filter){
 if(!f)return true
 if(f.key==='course')return courses[f.value][2].includes(d.id)
 if(f.key==='who')return d.voices.some(v=>v.who===f.value)
 if(f.key==='era')return d.voices.some(v=>eraMatches(v.era,f.value))
 return d[f.key]===f.value
}
const visible=()=>window.trailReadings()||library.filter(d=>matches(d))
const outlying=library.filter(d=>!d.region)
const turnPages=()=>filter||fixed?visible():current.region?chapters[current.region].entries:outlying
const isWide=()=>book.classList.contains('wide')
const compactScreen=matchMedia('(max-width:690px)')
const mobile=()=>compactScreen.matches
const chosen=d=>fixed?.d===d||d===current
const loc=d=>pos(d.lon,d.lat)
function coords(x=state.x,y=state.y){$('#where').textContent=degree(x)+' E　'+degree(y)+' N'}

// Separately anchored vignettes and labels share the same projection as the water and relief.
const scene=[
 ['yangxian','tea',119.79,31.545,.244,-12],
 ['lakeCrab','crab',120.541,31.498,.245,7],
 ['heye','lotus',120.972,31.166,.245,5],
 ['lu','fish',120.484,30.94,.264,-12],
 ['yinyu','junk',120.195,31.22,.12,0]
]
const type=[
 [120.035,31.187,'太湖','big',0],
 [119.864,30.923,'天目余脉','small',-30],
 [120.612,30.882,'江南运河','small',62],
 [120.93,31.057,'汾湖','small',-12],
 [120.378,31.418,'贡湖湾','small',-10],
 [120.3,30.964,'东太湖','small',18]
]
const anchors={crab:'e',lakeCrab:'ne',huishan:'e',yangshan:'w',xun:'e',yinyu:'e',yangxian:'w',guzhu:'w',xisaishan:'w',xishan:'w',biluo:'e',lu:'e',ao:'se',bing:'w',ling:'e',heye:'w'}
const dirs={e:[1,0],w:[-1,0],nw:[-1,-1],ne:[1,-1],sw:[-1,1],se:[1,1],s:[0,1],n:[0,-1]}
// Short editorial headings, one per reading. These are navigation, not quotations.
const captions={
 crab:['自剥自食为妙','做东的体面','分批下锅的工夫','攒钱过蟹秋'],
 lakeCrab:['席上谁是寇仇','一只好蟹多大'],huishan:['来试人间第二泉'],xun:['碗边识远客'],yangshan:['桃熟须吸'],
 yinyu:['一味冰鲜','蚕与银鱼'],yangxian:['百草不敢先开花'],guzhu:['灯前合作一家春','阴岭芽未吐'],
 xisaishan:['桃花流水鳜鱼肥','两处西塞山'],xishan:['玻璃瓶里的夏天'],biluo:['吓杀人香'],
 lu:['吴江水兮鲈鱼肥','直为鲈鱼也自贤'],bing:['一枚棋子的酥'],ling:['菱生百里','无角的绿菱'],heye:['新荷一尺高'],ao:['三张半桌子']
}
for(const v of window.AFAR)captions[v.id]=[v.title]
function note(d,i){
 const v=d.voices[i]
 return `<button data-index="${i}" data-id="${d.id}" aria-label="${d.place} · ${v.who} · ${captions[d.id][i]}"><span>${captions[d.id][i]}</span><small>${d.id==='yinyu'&&i?'无锡传说':v.who}</small></button>`
}
function annotations(ranked,avoid,soft){
 let lines=''
 const near=state.z>=1.44&&P>455
 const details=near||filter&&W>570
 $('#notes').hidden=!layers.notes||(!details&&(W<675||H<510))||H<235
 if($('#notes').hidden)return lines
 const size=W<670?48:56,h=W<670?147:172
 for(let d of ranked){
  const el=d.notes
  el.hidden=true
  if(d.afar||d.label.hidden||!matches(d))continue
  // In the overview two short inscriptions occupy the margins of the sheet.
  if(!details&&!['xisaishan','guzhu','lakeCrab'].includes(d.id))continue
  let count=0
  d.voices.forEach((v,i)=>{
   const a=el.children[i]
   a.hidden=!details?i>0:['who','era'].includes(filter?.key)&&filter.value!==v[filter.key]
   if(!a.hidden)count++
   a.classList.toggle('now',details&&chosen(d)&&i===(current===d?voice:fixed.voice))
  })
  if(!count)continue
  const [x,y]=loc(d),w=size*count+8
  let spots=[[x-w-38,y-h-12],[x+40,y-h-12],[x-w-48,y+24],[x+42,y+28],[x-w*.5,y-h-48],[x-w*.5,y+54]]
  if(!details){
    if(d.id==='guzhu')spots=[[x-w-124,y-42],[x-w-111,y-28],[x-w-76,y-25]]
    else if(d.id==='lakeCrab')spots=[[x+120,y-h-13],[x+95,35],[x+78,y-h-2]]
    else spots=[[x+43,y-33],[x+34,y-53],[x+50,y-h+36]]
  }
  for(let [l,t] of spots){
    const rect=[l,t,l+w,t+h]
    if(l<25||l+w>W-30||t<30||t+h>H-18)continue
    if(avoid.some(b=>intersects(rect,b,6))||soft.some(b=>intersects(rect,b,4)))continue
    put(el,l,t);el.hidden=false
    const u=clamp(x,l,l+w),v=clamp(y,t+6,t+h-12)
    lines+=`<path stroke="#70695f" stroke-width=".78" stroke-dasharray="1.6 2.8" d="M${x} ${y}L${u} ${v}"/>`
    avoid.push(rect)
    break
  }
 }
 return lines
}
function distance(a,b,round=true){
 const hav=u=>Math.sin(u*rad/2)**2
 const km=12742*Math.asin(Math.sqrt(hav(b.lat-a.lat)+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*hav(b.lon-a.lon)))
 return round?Math.round(km):km
}
function digest(d,i,which){
 const v=d.voices[i],text=v.quote||v.body.match(/^.*?[。？]/)?.[0]||captions[d.id][i]
 return `<button class="digest" data-act="${which?'seeCurrent':'seeFixed'}" aria-pressed="${!!which}"><small>${d.place} · ${v.who}</small><b>${d.title}</b><span>${text}</span></button>`
}
function reveal(which){
 $$('.digest').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===which)))
 $$('.pairItem').forEach((el,i)=>el.classList.toggle('show',i===which))
 read.scrollTop=0
}

function install(){
 installAtlas()
 $('#notes').innerHTML=library.map(d=>`<div>${d.voices.map((_,i)=>note(d,i)).join('')}</div>`).join('')
 $('#names').innerHTML=library.map(d=>`<button data-id="${d.id}" class="dot g${kinds.indexOf(d.kind)}" aria-label="${d.place} · ${d.title}"><i></i></button><button tabindex="-1" class="label" data-id="${d.id}"><b>${d.place}</b><sup>${d.num}</sup><small>${d.title}</small></button>`).join('')
 $('#drawings').innerHTML=scene.map(([id,a])=>`<button data-id="${id}" aria-label="图绘 · ${dict[id].title}"><img loading="lazy" draggable="false" src="${pictures[a]}" alt=""></button>`).join('')
 $('#legendText').innerHTML=type.map(([,,t,c])=>`<span class="${c}">${t}</span>`).join('')
 $('#facets').innerHTML=kinds.map((k,i)=>`<button data-by="kind" data-v="${k}"><span class="glyph g${i}"><i></i></span>${k}</button>`).join('')
 library.forEach((d,i)=>{
   d.notes=$('#notes').children[i]
   d.dot=$('#names .dot[data-id="'+d.id+'"]')
   d.label=$('#names .label[data-id="'+d.id+'"]')
 })
}
function measure(){
 for(let d of library){d.label.hidden=false;d.label.classList.remove('short')}
 for(let d of library){
   d.w=d.label.offsetWidth;d.h=d.label.offsetHeight
   d.brief=d.label.querySelector('b').offsetWidth+1
 }
}
function intersects(a,b,m=0){return a[0]-m<b[2]&&a[1]-m<b[3]&&a[2]+m>b[0]&&a[3]+m>b[1]}
const centered=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2]
function placeNames(){
 let lines='',avoid=[],soft=[],scale=Math.min(P/Math.pow(state.z,.58),960)
 const {local,cords}=survey(avoid,soft)
 lines+=cords
 const cropped=mobile()&&expanded&&!isWide()
 avoid.push([W-(cropped?75:small?43:70),H-(cropped?76:small?138:185),W,H])
 if(!cropped)avoid.push([0,H*.78,W*.15,H])
 if(filter&&!eraRibbon.isActive()){
   const b=$('#filter').getBoundingClientRect(),origin=map.getBoundingClientRect()
   avoid.push([b.left-origin.left-4,b.top-origin.top-4,b.right-origin.left+4,b.bottom-origin.top+4])
 }
 if(fixed){
   let [x,y]=mapPoint(fixed.d).pt,[u,v]=mapPoint(current).pt
   lines+=`<path stroke="#9e3927" stroke-dasharray="4 4" stroke-width="1.35" d="M${x} ${y}Q${(x+u)/2+(v-y)*.14} ${(y+v)/2-(u-x)*.14} ${u} ${v}"/>`
 }
 lines+=authorTrailOverlay()
 for(let d of library){
  const [x,y]=loc(d),off=folded(d)||alongTrail()&&!matches(d)&&!chosen(d)||x<4||x>W-4||y<5||y>H-5
  d.dot.hidden=off;d.label.hidden=off||(!layers.words&&!chosen(d))
  if(off)continue
  put(d.dot,x,y)
  avoid.push(centered(x,y,15,15))
 }
 if(local)scene.forEach(([id,a,lo,la,k,r],i)=>{
   // Keep the engraved margins clear of the cartouche on tall sheets.
   if(id==='yangxian'){
    lo=Math.max(lo,home.x-W*(W<525?.252:.237)/(base*factor))
    if(W<525)la=31.625
   }
   if(id==='heye')lo=Math.min(lo,home.x+W*.38/(base*factor))
   if(id==='lu'&&W<525)la=30.905
   let el=$('#drawings').children[i],[x,y]=pos(lo,la),w=scale*k
   if(small)w*=.86
   if(W<525&&(id==='yangxian'||id==='heye'))w*=.88
   put(el,x,y);el.style.width=w+'px';el.style.rotate=r+'deg'
   el.style.opacity=matches(dict[id])?1:.22
   if(layers.sketch)soft.push(centered(x,y,w*.89,w*(a==='fish'?.44:.66)))
 })
 const [tx,ty]=pos(type[0][0],type[0][1])
 if(local&&layers.words)soft.push(centered(tx,ty,Math.min(W*.043,60),Math.min(W*.122,140)))
 const ranked=library.slice().sort((a,b)=>priority(b)-priority(a))
 function priority(d){return chosen(d)?5:!matches(d)?0:d.voices.length>1?3:1}
 for(let d of ranked){
  if(d.label.hidden)continue
  const [x,y]=loc(d),s=small?11:14
  let best,loss=Infinity,brief=false
  const pref=anchors[d.id]||({kashgar:'e',chamdo:'w',jianxi:'w',qaidam:'w',fengshan:'e',bsXi:'nw',bsRong:'e',bsMeng:'w',bsFu:'w',bsKui:'se',bsZhong:'ne',lnGuangzhou:'nw',lnXinhui:'se',lnZengcheng:'n',lnShunde:'w',lnDanzhou:'e',bjzhu:'se',bjmei:'sw',bjxiang:'ne',bjcao:'se',bjfan:'ne',bjjin:'w',bjliang:'nw',liangzhou:"w",urumqi:"s",chengdu:"w",liuzhou:"w",beijing:"w",huizhou:"e",changan:"nw",ningguta:"w",huangzhou:"sw",bianjing:"n"})[d.id]||"e",canShort=small&&!chosen(d)
  const spare=atNation()&&small&&!filter&&!chosen(d)&&!['urumqi','kashgar','ningguta'].includes(d.id)
  for(let mode=spare?1:0;mode<=(canShort?1:0);mode++){
   let w=mode?d.brief:d.w,h=mode?18:d.h
   for(let name of [pref,...Object.keys(dirs)]){
    const [i,j]=dirs[name],l=x+i*s-(1-i)*w/2,t=y+j*(i?6:s)-(1-j)*h/2,box=[l,t,l+w,t+h]
    const o=(l<8||t<(layers.grids?22:7)||l+w>W-(layers.grids?21:8)||t+h>H-8)?100:0
    const cost=o+(avoid.some(rect=>intersects(box,rect,3))?60:0)+(soft.some(rect=>intersects(box,rect,4))?8:0)+mode*2
    if(loss>cost){loss=cost;best=box;brief=!!mode}
    if(!cost)break
   }
   if(!loss)break
  }
  d.label.classList.toggle('short',brief)
  if(loss>=60){
    if(!d.afar&&!chosen(d)){d.label.hidden=true;continue}
    const reserve=[[-1,-1],[1,0],[-1,1],[0,-1],[1,1],[-1,0],[1,-1],[0,1]]
    let found
    for(const short of (spare?[true]:[false,true])){
     const ww=short?d.brief+1:d.w,hh=short?19:d.h
     for(let step=25;step<(small?88:118)&&!found;step+=8){
      for(const [a,b] of reserve){
       const box=centered(x+a*step,y+b*step,ww,hh)
       if(box[0]>5&&box[2]<W-8&&box[1]>18&&box[3]<H-9&&!avoid.some(r=>intersects(r,box,3))&&!soft.some(r=>intersects(r,box,2))){found=box;break}
      }
     }
     if(found){d.label.classList.toggle('short',short);break}
    }
    if(!found){d.label.hidden=true;continue}
    best=found
  }
  let [x1,y1,x2,y2]=best
  put(d.label,x1,y1);avoid.push(best)
  let a=clamp(x,x1,x2),b=clamp(y,y1,y2)
  if(!small||d.afar)lines+=`<path stroke="${chosen(d)?'#9e3927':'#72736a'}" opacity="${matches(d)?.85:.25}" d="M${x} ${y}L${a} ${b}"/>`
 }
 if(local)lines+=annotations(ranked,avoid,soft)
 else $('#notes').hidden=true
 lines+=marginalia(avoid,soft,local)
 type.forEach(([lo,la,t,c,r],i)=>{
  const el=$('#legendText').children[i],[x,y]=pos(lo,la)
  el.hidden=!layers.words||(i!==0&&(P<660||avoid.concat(soft).some(rect=>intersects(centered(x,y,t.length*15,22),rect))))
  if(!el.hidden){put(el,x,y);el.style.rotate=r+'deg'}
 })
 nearbyReading(avoid)
 mapExclusions=[...avoid,...soft]
 $('#links').innerHTML=lines
 graticule();coords()
}
function paint(full=false){
 P=base*state.z
 placeNames()
 if(full)drawBase();else refresh()
}
function mark(){
 for(let d of library){
  for(let el of [d.label,d.dot]){
   el.classList.toggle('sel',current===d);el.classList.toggle('pair',fixed?.d===d)
   el.classList.toggle('dim',!matches(d)&&!chosen(d));el.setAttribute('aria-pressed',String(chosen(d)))
  }
 }
 $$('#facets button').forEach(el=>el.setAttribute('aria-pressed',String(filter?.value===el.dataset.v)))
 const ribbonOn=eraRibbon.isActive()
 $('#filter').innerHTML=filter&&!ribbonOn?`<button data-act="clear">${filter.value}　${visible().length} 处 ${icon('exit')}</button>`:''
 eraRibbon.sync()
 if(W){measure();placeNames()}
}
function size(){
 const overview=base?atSpread():'nation'
 if(!map.clientWidth||!map.clientHeight)return
 W=map.clientWidth;H=map.clientHeight
 small=W<670||H<420
 if(state.z===1&&state.x===home.x)state.x=W<525?120.33:120.263
 home.x=W<525?120.33:120.263
 base=Math.min(W*(W<525?.743:.715),H*.81)
 if(overview)Object.assign(state,chartView(overview))
 else state.z=clamp(state.z,nationZoom(),upperZoom())
 map.classList.toggle('compact',small&&state.z<1.48)
 measure();paint(true)
}
let travel=0
function camera(x,y,z){
 z=clamp(z,nationZoom(),upperZoom(x,y))
 state.x=clamp(x,73,136)
 state.y=clamp(y,4,54)
 state.z=z
 if(map.classList.contains('compact')!==(small&&z<1.48)){
   map.classList.toggle('compact',small&&z<1.48);measure()
 }
 paint()
}
function move(x,y,z){
 z=Math.min(z,upperZoom(x,y))
 cancelAnimationFrame(travel);clearTip()
 const from={...state}
 const begin=performance.now()
 const range=Math.max(Math.abs(x-from.x)*factor/W,Math.abs(y-from.y)/H)*base
 const middle=Math.max(nationZoom(),.65/range)
 const via=middle<Math.min(z,from.z)*.68?{x:(x+from.x)/2,y:(y+from.y)/2,z:middle}:null
 const duration=via?850:Math.abs(Math.log(z/from.z))>1.3?720:355
 const to={x,y,z}
 function run(time){
  const t=reduce.matches?1:clamp((time-begin)/duration,0,1)
  const [a,b,u]=!via?[from,to,t]:t<.5?[from,via,t*2]:[via,to,2*t-1]
  const k=u*u*(3-2*u),scale=a.z*(b.z/a.z)**k
  const f=Math.abs(a.z-b.z)<1e-7?k:(1/scale-1/a.z)/(1/b.z-1/a.z)
  if(t===1){camera(x,y,z);if(canvas.style.transform){clearTimeout(redraw);drawBase()}}
  else camera(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,scale)
  if(t<1)travel=requestAnimationFrame(run)
 }
 travel=requestAnimationFrame(run)
}
function zoom(mult,x=W/2,y=H/2,animate=false){
 cancelAnimationFrame(travel)
 const target=upperZoom(state.x+(x-W/2)/(P*factor),state.y-(y-H/2)/P)
 const z=clamp(state.z*mult,nationZoom(),Math.max(upperZoom(),target))
 if(z===state.z&&z!==nationZoom())return
 const dx=(x-W/2)*(1-state.z/z)/P/factor,dy=(y-H/2)*(1-state.z/z)/P
 const go=animate?move:camera
 if(z===nationZoom())go(national.x,national.y,z)
 else go(state.x+dx,state.y-dy,z)
}
function ensure(focus=false){
 if(fixed){
   const a=fixed.d,b=current
   if(a.afar||b.afar){fitReadings([a,b]);return}
   const z=clamp(Math.min(W*.58/(base*factor*Math.abs(a.lon-b.lon)),H*.56/(base*Math.abs(a.lat-b.lat))),1,3.3)
   if(z<=1.2)move(home.x,home.y,1)
   else move((a.lon+b.lon)/2,(a.lat+b.lat)/2,z)
 }else{
   const [x,y]=loc(current)
   if(current.afar){
    if(focus)move(current.lon,current.lat,localScale(current))
    else if(current.region&&(folded(current)||chapterHere()!==current.region&&!alongTrail()))resetView(current.region)
    else if(x<45||x>W-65||y<46||y>H-42)move(current.lon,current.lat,current.region?textScale(current):readingZoom())
   }else if(focus)move(current.lon,current.lat,Math.max(state.z,2.5))
   else if(!lakeOpen())resetView('lake')
   else if(x<45||x>W-65||y<42||y>H-44)move(current.lon,current.lat,Math.max(state.z,1.55))
 }
}

function by(key,value){return `<button data-by="${key}" data-v="${value}">${value}</button>`}
function article(d,i,first=false){
 const v=d.voices[i]
 return `<div class="meta"><button data-act="locate" data-at="${d.id}" title="在图上定位">${icon('recenter')} ${d.place}</button><i></i>${by('season',d.season)}<i></i>${by('kind',d.kind)}${fixed?`<span>${first?'留读':'选读'}</span>`:''}</div>
 <${fixed?'h3':'h2'}>${d.title}</${fixed?'h3':'h2'}>
 <div class="voices">${d.voices.map((u,n)=>`<button data-voice="${n}" data-at="${d.id}" aria-pressed="${i===n}" class="${i===n?'on':''} ${authored(d,n)||u.who==='王恺'?'':'supportVoice'}" title="${d.voices.length>1?'选读':authored(d,n)?'循人读图':'读札记'} · ${u.who}">${u.who}${!authored(d,n)&&d.voices.length===1?' <small>· '+decision(d,n)[0]+'</small>':''}</button>`).join('')}</div>
 ${desk.reference(d,i)}
 <p>${v.body}</p>${rationale(d,i)}`
}
function crossRead(d){
 const links=Object.entries(courses).filter(([k,[,,ids]])=>ids.includes(d.id)&&k!==filter?.value)
 const block=links.map(([k,[q,,ids]])=>`<button data-by="course" data-v="${k}">${q}<span>${ids.length} 笺</span>${icon('arrow')}</button>`).join('')
 return block?`<div class="more readCourse"><h3>循味读图</h3>${block}</div>`:''
}
function folio(keep=false){
 const d=current,art=plates[d.id],scroll=keep?read.scrollTop:0
 const star=saved.has(d.id),pages=turnPages().filter(item=>item!==fixed?.d)
 const ordinal=String(pages.indexOf(d)+1).padStart(2,'0')
 $('#foliohead').innerHTML=`<span>${fixed?'两地对读':d.region&&!filter?`<button class="crumb" title="回到${chapters[d.region].title}" data-act="${d.region}">${chapters[d.region].name}图</button>`:filter?'风物笺':'远方笺'}　<strong>${ordinal}</strong><em> / ${pages.length}</em></span>${btn('prev','上一处')}${btn('next','下一处')}<i class="line"></i><button title="${star?'移出':'加入'}藏签" aria-label="${star?'移出':'加入'}藏签" class="${star?'on':''}" data-act="star" aria-pressed="${star}">${icon('saved')}</button>`
 if(pages.length<2)$$('#foliohead [data-act=prev],#foliohead [data-act=next]').forEach(el=>el.disabled=true)
 if(fixed){
   const showing=keep&&$('.pairItem.show')&&!$('.pairItem.active.show')?0:1
   read.innerHTML=`<div class="parallel">${digest(fixed.d,fixed.voice,0)}${digest(d,voice,1)}</div><div class="dist">${fixed.d.place}　·　直线约 ${distance(fixed.d,current)} 公里　·　${current.place}</div><div class="pairItem">${article(fixed.d,fixed.voice,true)}</div><div class="pairItem active">${article(d,voice)}</div>`
   reveal(showing)
 }else{
   const artHtml=art?`<button class="figure ${art}" data-act="inspect" title="放大图绘"><img src="${pictures[art]}" alt="${artNames[art]}线描"><span class="cap">Fig. ${d.num}</span>${icon('expand')}</button>`:''
   const ex=d.extras&&d.voices[voice].who==='王恺'?`<div class="more"><h3>节目索引 · 忽左忽右</h3>${d.extras.map(([t,n],k)=>`<button data-open="pod${k}">${t}<span>${n}</span>${icon('next')}</button>`).join('')}</div>`:desk.alongside(d,voice)
   read.innerHTML=artHtml+article(d,voice)+crossRead(d)+desk.collection.reverseLink(d)+desk.forMap(d)+ex+`<div class="more"><h3>循味再读</h3>${themes[d.id].map(id=>`<button data-id="${id}">${dict[id].place} · ${dict[id].title} <span>${dict[id].voices[0].who}</span>${icon('arrow')}</button>`).join('')}</div>`
 }
 $('#foot').innerHTML=fixed?`<button data-act="swap">${icon('pair')} 交换留读</button><button data-act="end">结束对读 ${icon('exit')}</button>`:
 `<button data-act="compare">${icon('pair')} 两地对读</button>`+desk.locateButton(d)
 read.scrollTop=scroll
 leaf.setAttribute('aria-label',(fixed?fixed.d.title+'与':'')+d.title+' · '+d.voices[voice].who)
}
function sheet(open){
 expanded=open
 book.classList.toggle('expanded',open)
 $('.handle').setAttribute('aria-expanded',String(open))
}
function wide(on){
 book.classList.toggle('wide',on)
 $('[data-act=wide]').setAttribute('aria-label',on?'收起全图':'展开整幅地图')
 size()
}
function select(d,i,open=true){
 clearTip()
 if(!matches(d)||i!=null&&['who','era'].includes(filter?.key)&&(filter.key==='who'?d.voices[i].who!==filter.value:!eraMatches(d.voices[i].era,filter.value)))filter=null
 if(fixed?.d===d){
  const prev=fixed.voice;fixed={d:current,voice};if(i==null)i=prev
 }
 current=d
 voice=i??Math.max(0,d.voices.findIndex(v=>filter?.key==='era'?eraMatches(v.era,filter.value):v[filter?.key]===filter?.value))
 if(open&&isWide())wide(false)
 if(open&&mobile()){sheet(true);size()}
 folio();mark();ensure()
}
function setFilter(key,value){
 if(!key||(filter?.key===key&&filter.value===value)){
  filter=null;folio(true);mark();return
 }
 filter={key,value};fixed=null
 const d=key==='course'?visible()[0]:matches(current)?current:visible()[0]
 if(mobile())sheet(false)
 select(d,undefined,false)
 fitReadings(visible())
}
function step(delta){
 const set=turnPages().filter(d=>fixed?.d!==d),n=set.indexOf(current)
 if(set.length<2)return
 select(set[(n+delta+set.length)%set.length])
}
function info(html,illustration=false){
 $('#overlay').innerHTML=html;dialog.classList.toggle('illustration',illustration)
 dialog.showModal();dialog.scrollTop=0
}
function meta(){
 info(`<h2>山河食事</h2>
 <p>从王恺谈的苏州蟹宴，读到杜甫笔下的两桌饭。点双圈，摊开太湖、巴蜀、岭南、汴梁。右上角可以直接换图。再点一次选中的笺，或点笺上地名，看水道与街路。青字小圈可点回《随园食单》，朱色小方印可看今日去处。</p>
 <p>先选篇，再列人。哪一笔只有他看见？从哪篇能读到？凭什么落在这里？每则笺末可展开「为何收录」。人物栏按原作署名，节目来宾另列，地方报道、转引和考证归在文献。若仅为文中所写的人，保留在故事里。</p>
 <p>点图上的地名或线描，翻一页风物笺。「循味」可依七个问题读不同地方的吃法，图下的篇名可逐一点选。选「两地对读」留住这一页，再点别处换读。虚线串起所读篇目，方印旁短线指向今地。地点可能是产地，也可能是记忆中的故乡，请勿据线推断古人行程。拖动移图，滚轮、双指或双击缩放。放大后点竖排题签，可以直接读到相应篇目。按左右键翻笺，按 / 检索，Esc 收起。</p>
 <p>山川取自然地貌，未绘行政界线。总图、分幅与街巷的精度不同。汴梁用今开封的街路和水岸读旧闻，桥市只示史料所及的方位。街路详图限于收录的城镇和去处。图幅的放大上限随底图精度而变。读到图上没有题笺的地方，可点下沿「近处一笺」。箭头和直线距离从图心算起。图中 ${library.length} 处收 ${all.length} 则。点位按当代水岸和城镇约略落笔，有些取食物产地，有些取故事所指的地方。比如袁枚的吃法与苏州蟹宴在此对读，原文未记该席。西塞山有异说，详见湖州笺。</p>
 <p>大字引句摘自所列出处，点引句或「读原文」可在图旁翻阅。标「导读」的文章只收编者札记。时代随篇章或所记旧事，时令沿用当地物候与旧历，部分风物四时可读。播客据节目导语与分段目录整理，时间供寻听。</p>
 <p>点「书与影」，同一道菜可以沿着书页和镜头两头读。古籍选录短句，近现代作品与纪录片写成编者札记。点「篇目与出处」可查版本、分集和参考资料。方位图上的地名指向作品中所写的地方，落点只示一带。读到喜欢的，可加入藏签，或复制浏览器地址把这一页寄给朋友。</p>
 <p>《随园食单》里，青色点线标出地名。点一个地名看今日方位，点「同篇」把这一目提及的地点放在一张图上。图中对读和今日去处都是编辑选题，原书没有确指的旧址请勿据此推定。在「今日寻味」点招牌可读沿革、切换门店，按每家店收藏和复制地址。门牌、镇村范围和公开位置分列。仅有区域线索时只按名查找，读「出处」核实所据。导航与扫码由外部地图处理。</p>
 <small>水系　${link('https://openfreemap.org/','OpenFreeMap')} · ${link('https://openmaptiles.org/','© OpenMapTiles')} · ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')} · ${link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')}<br>地貌　${link('https://registry.opendata.aws/terrain-tiles/','Terrain Tiles')} · GMTED2010 / SRTM courtesy of USGS, ETOPO1 © NOAA NCEI。山纹取自高程资料，湖岸平行纹仅作装饰。<br>藏签只存在当前浏览器。正文与街巷图均可离线查看。城区道路按 OpenFreeMap 资料简绘。地名方位图据 ${link('https://www.naturalearthdata.com/','Natural Earth')}、OpenFreeMap 与 Terrain Tiles。今地方位参考 ${link('https://www.geonames.org/','GeoNames')}（CC BY 4.0），旧址不详时只标城镇或山水。点资料名可复制来源网址。</small>`)
}
const actions={
 editorial,seeAo(){dialog.close();if(book.classList.contains('reading'))desk.close();filter=fixed=null;select(dict.ao,0);ensure(true)},
 home(){filter=null;fixed=null;sheet(false);wide(false);current=crab;voice=0;folio();mark();resetView('nation')},
 eraRibbon(){eraRibbon.toggle()},
 nation(){sheet(false);size();resetView('nation')},
 jiangnan(){sheet(false);size();resetView('jiangnan')},
 lake(){enterChapter('lake')},bashu(){enterChapter('bashu')},lingnan(){enterChapter('lingnan')},bian(){enterChapter('bian')},
 unfold(){actions.lake()},
 reset(){resetView(chapterHere()||'nation')},wide(){wide(!isWide())},plus(){zoom(1.48,W/2,H/2,true)},minus(){zoom(.67,W/2,H/2,true)},
 star(){
  const id=current.id,on=saved.has(id)
  if(on)saved.delete(id);else saved.add(id)
  folio(true)
  try{localStorage.setItem('taihuMarks',JSON.stringify([...saved]));toast(on?'已移出藏签':'已加入藏签 · '+current.title)}
  catch{toast(on?'已移出藏签':'本次浏览中已收藏')}
 },
 seeFixed(){reveal(0)},seeCurrent(){reveal(1)},prev(){step(-1)},next(){step(1)},sheet(){sheet(!expanded)},
 inspect(){
   const art=plates[current.id]
   info(`<img alt="${artNames[art]}线描" src="${pictures[art]}"><small>图 ${current.num}　${artNames[art]}　·　${current.title}</small>`,true)
 },
 visit(el){desk.open(el.dataset.dest||'venue')},
 nearest(el){
   if(mobile()){sheet(false);size()}
   const d=dict[el.dataset.to]
   select(d,undefined,false)
   move(d.lon,d.lat,textScale(d))
 },
 nowHere(el){desk.open('today',{category:el.dataset.area})},
 compare(){
   const rest=visible().filter(d=>d!==current)
   const sequence=window.trailReadings()
   const next=sequence?.length>1?sequence[(sequence.indexOf(current)+1)%sequence.length]:null
   const dest=next||themes[current.id].map(id=>dict[id]).find(d=>rest.includes(d))||rest[0]||dict[themes[current.id][0]]
   if(!rest.length)filter=null
   fixed={d:current,voice};select(dest)
 },
 end(){fixed=null;folio();mark();fitReadings([current])},
 swap(){select(fixed.d,fixed.voice)},
 locate(el){
  let d=dict[el.dataset.at]||current
  if(mobile()){sheet(false);size()}
  if(fixed)move(d.lon,d.lat,localScale(d))
  else ensure(true)
 },
 clear(){setFilter()},meta,close(){dialog.close()},dismiss(){closeMenu()}
}
const names={taste:'循味读图',index:'风物索引',who:'人物',source:'文献与札记',time:'时令与年代',layers:'图层',bookmarks:'藏签',search:'检索'}
const layerMap={roads:'城内街路',water:'水系与湖纹',relief:'山脉与丘陵',sketch:'风物线描',grids:'经纬网',words:'地名',notes:'人物题签',places:'随园食单地名',stops:'今日去处'}
let menu=null
function closeMenu(){
 menu=null;drawer.hidden=$('#veil').hidden=true
 $$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'))
}
const row=(d,i)=>`<button data-id="${d.id}" ${i!=null?'data-index="'+i+'"':''} class="${current===d?'on':''}"><em>${d.num}</em>${d.place}　${d.title}<small>${i!=null?d.voices[i].who:d.voices.length+' 则'}</small></button>`
function menuItems(key,q=''){
 if(key==='taste')return '<p class="standard">选一味，点图下的篇名逐处读。虚线连起几段文字，不表示行程。</p>'+Object.entries(courses).map(([k,[question,blurb,ids]])=>
  `<button class="tasteTrail" data-by="course" data-v="${k}" aria-pressed="${filter?.key==='course'&&filter.value===k}"><b>${question}</b><em>${ids.length} 笺</em><span>${blurb}</span><small>${ids.map(id=>dict[id].place).join('　·　')}</small></button>`).join('')
 if(key==='index')return Object.values(chapters).map(c=>`<button class="indexChapter" data-act="${c.id}">${c.title}<small>展开 ${c.entries.length} 笺 ${icon('arrow')}</small></button>`+c.entries.map(d=>row(d)).join('')).join('')+'<h4>山河 · 散笺</h4>'+library.filter(d=>!d.region).map(d=>row(d)).join('')
 if(key==='bookmarks')return desk.marks()+[...saved].reverse().map(id=>row(dict[id])).join('')||'<p>点风物笺右上角的书签，留住想再读的地方。</p>'
 if(key==='layers')return Object.entries(layerMap).map(([k,t])=>`<button data-layer="${k}" aria-pressed="${layers[k]}">${t}<small>${layers[k]?'已显示':'已隐藏'}</small></button>`).join('')
 if(key==='search'){
   const terms=q.trim().split(/\s+/)
   const hits=all.map(({v,d,i})=>{
    const fields=[v.who,d.title,d.place,d.kind,d.season,v.era,v.source,v.quote,v.body,v.work?.lines.join('')||'',chapters[d.region]?.name||'',chapters[d.region]?.title||'',v.why||'']
    const ranks=terms.map(t=>fields.findIndex(f=>f.includes(t)))
    return {d,i,rank:ranks.includes(-1)?-1:ranks.reduce((a,b)=>a+b,0)}
   })
   return (q.trim()&&['郑培凯','头汤面','苏州人吃头汤面','奥灶面为何叫奥灶面','怎么选'].some(a=>a.includes(q.trim()))?editorialButton():'')+desk.bookMatch(q,true)+hits.filter(h=>h.rank>=0).sort((a,b)=>a.rank-b.rank).map(({d,i})=>row(d,i)).join('')+desk.collection.search(q)+desk.todaySearch(q)+desk.bookMatch(q,false)+desk.extraSearch(q)||'<p>这卷里还没找到，试试「蟹」或「苏轼」。</p>'
 }
 if(key==='source')return desk.shelf()
 function facet(k,value){
   const group=library.filter(d=>matches(d,{key:k,value}))
   return `<button data-by="${k}" data-v="${value}" aria-pressed="${filter?.value===value}">${value}<small>${group.length>3?group.slice(0,2).map(d=>d.place).join('、')+'等 '+group.length+' 处':group.map(d=>d.place).join('、')}</small></button>`
 }
 if(key==='time')return ['春','夏','秋','冬','四时'].filter(s=>library.some(d=>d.season===s)).map(s=>facet('season',s)).join('')+'<h4>循年代读</h4>'+[...new Set(['西晋','唐','北宋','南宋','明','晚明旧事','清初','清','现代','当代',...all.map(a=>a.v.era)])].filter(s=>all.some(({v})=>v.era===s)).map(s=>facet('era',s)).join('')
 return contributors(facet)
}
function showMenu(b){
 const key=b.dataset.menu,was=menu;closeMenu();clearTip()
 if(key===was)return
 menu=key;drawer.hidden=$('#veil').hidden=false
 b.setAttribute('aria-expanded','true')
 const label=key==='search'?'<input aria-label="检索" placeholder="地名、风物、人物、书名或片名" type="search">':`<h3>${names[key]}</h3>`
 drawer.innerHTML=`<div class="between">${label}${btn('dismiss','关闭','exit')}</div><div class="rows">${menuItems(key)}</div>`
 const anchor=b.getBoundingClientRect().left-book.getBoundingClientRect().left-20
 drawer.style.left=clamp(anchor,7,book.clientWidth-drawer.offsetWidth-7)+'px'
 drawer.scrollTop=0
 if(key==='search'){
  const input=drawer.querySelector('input')
  input.focus()
  input.oninput=()=>$('#drawer .rows').innerHTML=menuItems('search',input.value)
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#drawer .rows button')?.click()}
 }
}

let hint,block=false
function clearTip(){clearTimeout(hint);tip.hidden=true}
function hover(e){
 const target=e.target.closest('[data-id]')
 const rect=map.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 coords(state.x+(x-W/2)/(P*factor),state.y+(H/2-y)/P)
 if(!target){clearTip();return}
 if(!tip.hidden&&tip.dataset.ref===target.dataset.id+(target.dataset.index||''))return
 clearTip()
 hint=setTimeout(()=>{
   const d=dict[target.dataset.id],v=d.voices[target.dataset.index]||d.voices.find(u=>u[filter?.key]===filter?.value)||d.voices[0]
   tip.dataset.ref=d.id+(target.dataset.index||'')
   tip.innerHTML=`<small>${d.place} · ${d.title}　${v.who}</small>${v.quote||v.body.split('。')[0]+'。'}`
   tip.hidden=false
   put(tip,clamp(x+12,4,W-tip.offsetWidth-6),y+tip.offsetHeight+30>H?y-tip.offsetHeight-16:y+20)
 },350)
}
const fingers=new Map()
let start,wasDrag=false
function pointer(){
 const [a,b=a]=fingers.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(b.x-a.x,b.y-a.y)}
}
function grab(){start={...state,at:pointer(),P}}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 cancelAnimationFrame(travel)
 clearTip()
 if(!fingers.size){wasDrag=false;block=false}
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 e.target.setPointerCapture(e.pointerId);grab()
})
map.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId)){
  if(!fingers.size&&e.pointerType==='mouse')hover(e)
  return
 }
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 let p=pointer(),a=start.at
 if(!wasDrag&&fingers.size===1&&Math.hypot(p.x-a.x,p.y-a.y)<4)return
 wasDrag=true
 const rect=map.getBoundingClientRect(),cx=rect.left+W/2,cy=rect.top+H/2
 const target=upperZoom(start.x+(a.x-cx)/(start.P*factor),start.y-(a.y-cy)/start.P)
 let z=clamp(start.z*(a.gap?p.gap/a.gap:1),nationZoom(),Math.max(upperZoom(start.x,start.y),target))
 camera(start.x+((a.x-cx)-(p.x-cx)*start.z/z)/start.P/factor,start.y-((a.y-cy)-(p.y-cy)*start.z/z)/start.P,z)
})
function release(e){
 if(!fingers.delete(e.pointerId))return
 if(fingers.size)grab()
 block=wasDrag
 if(block)setTimeout(()=>block=false,200)
}
for(let key of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(key,release)
map.onpointerleave=()=>{clearTip();coords()}
map.ondblclick=e=>{
 if(e.target.closest('button'))return
 const r=map.getBoundingClientRect();zoom(1.9,e.clientX-r.left,e.clientY-r.top,true)
}
map.addEventListener('wheel',e=>{
 e.preventDefault();clearTip()
 const r=map.getBoundingClientRect()
 zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1)*(e.ctrlKey?.009:.002),-.46,.46)),e.clientX-r.left,e.clientY-r.top)
},{passive:false})
book.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.menu)return showMenu(b)
 if(block&&map.contains(b))return
 if(desk.handle(b))return
 const {id,act,by,v,index,layer,voice:vi,at}=b.dataset
 if(layer){
  layers[layer]=!layers[layer]
  b.setAttribute('aria-pressed',String(layers[layer]))
  b.querySelector('small').textContent=layers[layer]?'已显示':'已隐藏'
  paint(true);return
 }
 if(menu)closeMenu()
 if(act)return actions[act](b)
 if(by)return setFilter(by,v)
 if(vi!=null){
   if(mobile())sheet(true)
   if(dict[at].voices.length===1&&!fixed){
    if(!authored(dict[at],0))return desk.open('p-'+at+'-0')
    setFilter('who',dict[at].voices[0].who)
    if(mobile())sheet(true)
    return
   }
   if(at===current.id)voice=Number(vi);else fixed.voice=Number(vi)
   if(['era','who'].includes(filter?.key))filter=null
   folio(true);mark();return
 }
 if(id){
   if(index==null&&map.contains(b)&&dict[id]===current&&!fixed&&!isWide()&&(!mobile()||expanded)){
     if(current.afar?state.z>=localScale(current)*.92:state.z>1.5)actions.reset()
     else ensure(true)
     return
   }
   const openRegion=map.contains(b)&&dict[id].afar&&!dict[id].region&&!fixed&&!filter&&state.z<readingZoom()*.42
   select(dict[id],index==null?undefined:Number(index))
   if(openRegion)move(current.lon,current.lat,Math.min(readingZoom(),nationZoom()*2.85))
 }
})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})
document.addEventListener('keydown',e=>{
 if(dialog.open||(!menu&&desk.key(e)))return
 const k=e.key
 if(k==='Escape'){
   if(menu)closeMenu()
   else if(fixed)actions.end()
   else if(isWide())wide(false)
   else if(mobile()&&expanded)sheet(false)
   else actions.reset()
   return
 }
 if(e.target.tagName==='INPUT'||e.altKey)return
 if(k==='/'||((e.metaKey||e.ctrlKey)&&k==='k')){
   e.preventDefault();showMenu($('[data-menu=search]'));return
 }
 if(menu||e.ctrlKey||e.metaKey)return
 const fn={ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus','0':'reset'}[k]
 if(fn){e.preventDefault();actions[fn]()}
})
const desk=createReader()
paper();rose();install()
const eraRibbon=createEraRibbon()
folio();size();mark()
desk.openHash()
new ResizeObserver(size).observe(map)
window.addEventListener('resize',()=>{if(menu&&!mobile())closeMenu()})
document.fonts.ready.then(size)


;
document.getElementById('atlasOpening').dataset.ready='yes'