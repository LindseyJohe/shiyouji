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
