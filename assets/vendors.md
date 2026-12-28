# 今日寻味 · 门店与沿革

2026 年 12 月整理。读者从风物、原书地名或「今日寻味」进到具体地址。切换门店会同步更换地图、地址、导航目的地和「想去」书签。品牌沿革为同号各店共读，菜品札记注明依据哪一家店。合作店与同名店不据此推定为直营网点。

| 招牌 | 本册历年门址 | 有门店坐标 | 仅按名称或门牌找 | 旧名录待核 |
| --- | ---: | ---: | ---: | ---: |
| 裕兴记 | 8 | 6 | 2 | 0 |
| 奥灶馆 | 16 | 5 | 4 | 7 |
| 兴福望岳楼老面馆 | 1 | 1 | 0 | 0 |
| 楼外楼 | 2 | 2 | 0 | 0 |
| 富春茶社 | 4 | 4 | 0 | 0 |
| 莲湖糕团店 | 1 | 1 | 0 | 0 |

另有八处街市、茶场和展馆等去处。表内数字为本册可查到的地址数，不能代替当前营业统计。门店名称、地址、查证日期和原始链接随条目保存。未作电话或实地核查。

## 为什么有几种数字

- [苏州门店与店史](vendors/yuxing.js)记入同号餐饮与酒店合作店。2017 年报道的配送数只说明当年情况。山塘街店有暂停营业提示，未列作目的地。
- [昆山、常熟与南京](vendors/aochang.js)保留口述中的时间、迁址异说与两种门牌。关于奥灶馆，[2026 年 9 月的集团答复](https://www.ksrmtzx.com/news/detail/296506)给出 15 家，当中 6 家直营、9 家加盟。[10 月的新店报道](https://www.ksrmtzx.com/news/detail/298551)较晚。未查到同期关店和完整名录，不能据此推算净增。较早的名录在昆山列出 10 个地址，集团答复为 9 家。现状不明的旧记录标有「待核」，只提供查找入口。
- [杭州与扬州](vendors/hangyang.js)区分餐馆与食品零售。楼外楼食品公司的[四十余家直营店](https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/ad535822bfbf41cfaa6c35d4a7b66bf3)不计入酒楼。[扬州主城区 2024 年报道](https://news.cjn.cn/zjjjdpd/yz/202407/t4957498.htm)与[富春 2025 年跨省报道](https://k.sina.com.cn/article_5675440730_152485a5a02001xfus.html)按各自范围列明。

## 地图和出发

门店坐标采用高德地图公开地点或携程的 GDCoord。图内按 WGS 84 近似换算，导航使用原始 GCJ-02。仅有门牌的记录不借用主店或邻近建筑的坐标。主图在留白充足时显示店号，各家完整地址以店页为准。新绘制的[门店街巷图](vendor-streets.md)与[城区街路](city-data.md)可离线查看。常熟兴福望岳楼已改用[面馆位置](https://gs.ctrip.com/html5/you/foods/fooddetail/101/132889540.html)，旧版的寺院参照点不再用于这家店。

- [高德路线](https://developer.amap.com/api/uri-api/guide/travel/route)默认选步行，起点和交通工具由读者在外部地图确认，电脑端可能需要填起点。未取得坐标时转为[高德查找](https://developer.amap.com/api/uri-api/guide/search/search)。手机扫码与高德按钮使用同一网址。
- [苹果地图](https://developer.apple.com/documentation/mapkit/unified-map-urls)按门牌规划路线。对旧名录、服务区以及只能找到参照物的去处，按名称搜索。进入外部地图后请再次确认分店、方向和入口。
- 离线文件不采集读者定位。除了读者主动打开导航或扫码，店页、原文、街图、沿革、检索与收藏均留在图册内。扫码图片本地生成，未向二维码网站提交信息。

## 更新

复核地址与来源后再更改数据。运行 uv run tools/streets.py --vendors、uv run tools/city-surveys.py 和 uv run tools/routes.py 更新图件与扫码图片。重新生成字体子集后以 node tools/build.cjs 打包。以 node tools/check-stores.cjs 检查目的地和各店切换，二维码还可用 uv run tools/check-qr.py 解码比对。
