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
