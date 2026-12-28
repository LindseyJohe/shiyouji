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
