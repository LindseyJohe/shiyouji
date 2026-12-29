# 食游记 · 山河卷

[打开地图](https://shiyouji.lindseyhe.top/) · [书与影](https://shiyouji.lindseyhe.top/#shelf) · [作家谈吃](https://shiyouji.lindseyhe.top/#books) · [古籍选读](https://shiyouji.lindseyhe.top/#classics) · [纪录片札记](https://shiyouji.lindseyhe.top/#films)

一席苏州蟹宴，客人该不该自己动手剥蟹？袁枚惦记的是亲手剥开的乐趣。王恺讲起待客，留意的却是主人怎么照顾满桌人。从这点分歧出发，这张图慢慢画到了太湖、巴蜀、岭南和汴梁。

## 四种走法

- **把书和片子放在一起读。** 先看[一坛西瓜酱，要等多久？](https://shiyouji.lindseyhe.top/#sauce) 陈晓卿惦记小时候尝过的那点回甜。《舌尖上的中国》里做酱的姥姥，过年却没把酱端上桌。点「篇目与出处」，看看谁记下了这顿饭。
- **跟着一味吃。** 点「循味」选「荔枝」，在图下点忠州和涪州。点笺上的引句，翻到原文看看。
- **从书里找路。** 点「文献」翻《随园食单》，在〈醋搂鱼〉里点「西湖」。青色点线下的地名可以展开方位图，点「同篇」就能对照这一目提到的几处地方。
- **沿街去找店。** 在「汴梁」点「今日寻味」，找第一楼。看看招牌在寺后街搬过几回，再切到别家分店，核对门牌、资料日期和导航目的地。

可以用滚轮、双指或双击缩放，拖动地图。键盘左右键翻笺，`/` 检索，`Esc` 收起。读本、店史和分店图都在图册里，选择导航时会交给外部地图。

## 书与影

[十五题](https://shiyouji.lindseyhe.top/#shelf)收 40 则，涉及 22 本书和 5 部纪录片。寻一座城，可翻[地名索引](https://shiyouji.lindseyhe.top/#towns)。也可以在卷首搜书名、片名、人名或吃食。把读到的题目、篇目加入藏签，或复制网址，在另一台设备上接着看。藏签和阅读进度只存在当前浏览器。

- [一碗面，跑堂的要听几句？](https://shiyouji.lindseyhe.top/#noodles)　吴自牧的临安面店，陆文夫的苏州面客，《舌尖上的中国》里细面装碗的一刻。
- [吃完以后，壳里还剩什么？](https://shiyouji.lindseyhe.top/#shells)　丰子恺的蟹壳，汪曾祺的蛋壳，《风味人间》的秃黄油。可循篇末链接读回《随园食单》。
- [一声「儿」，差了多远？](https://shiyouji.lindseyhe.top/#douzhi)　梁实秋在济南读招贴，林海音和母亲在北京过日子。读到洛阳，还有一碗鲫鱼羹。

古籍短引标明录文版本，近现代作品和纪录片配编者札记。原片、书影和采访报道在「出处」中另开网页，需联网。读书线索见[九家十二篇](assets/prose.md)、[家里的味道](assets/hearth.md)、[十本古书](assets/tastes.md)和[五部纪录片](assets/films.md)。

## 图上的虚实

山河卷有 54 个风物落点、63 则札记。地点有时是产地，有时是作者想起的故乡。虚线串起篇目。图中水岸与街路取今貌，旧日桥市的方位和异说见各笺。

「今日寻味」收 32 个入口，连同分店与旧录共 63 址。街路只绘到选定的城市和去处。有些只知地名，有些只有早期名录。出发前请另核营业情况。

[选篇缘由](assets/afar.md) · [蟹宴与古籍底本](sources.md) · [书中地名](assets/places.md) · [门店考据](assets/vendors.md) · [巴蜀](assets/bashu.md) · [岭南](assets/lingnan.md) · [汴梁](assets/bian.md)

## 打开与重读

打开时全国图、线刻、正文和按钮一起出现。搜人名，换一位作者，或从「书与影」翻到《随园食单》，都不必另取文字和小图。直达一篇札记时，会直接看到这一页。首屏使用系统字形。图上的小字想看得更清楚时，在「图层」中选择「载入精细底图与原图」，可同时取用宋体。放大到具体地方，再按需取当地的水系、地形和街巷。真遇到断线，图内可点「重试」。刷新或离开网页时，旧页会停止下载尚未到齐的图幅。

支持站点缓存的浏览器在首次成功载入并核对完整性后会保存首页。此后用同一浏览器从原网址打开，可以在断网时读正文。浏览器可能清理缓存。未看过的街区、外部出处和地图导航仍需联网。需要全部图幅时，请用完整离线版。

## 在本地装订

仓库已有文字、线刻、字库和底图。在根目录用 Node.js 运行以下命令即可装订，无须地图密钥或数据库。

```sh
node tools/build-web.cjs output/web
node tools/web/portable.cjs output/web
node tools/build.cjs
```

第一条把网站写入新目录或空目录。将生成目录的内容整体交给静态服务器，保留相对路径。线上和随身稿都收有全国简图、十三幅线刻小图和全卷文字。第二条生成 [整屏修订版](https://shiyouji.lindseyhe.top/) 的随身文件 `output/食游记·整屏修订版.html`，另含较大的线刻和 63 张导航码。随身文件默认采用简图，图层菜单可选精细底图、原图和宋体。精细图幅和街巷小图取自网站。第三条生成图幅齐全的单文件 `output/食游记·书影版.html`，适合全程离线阅读。

发布目录 `docs/` 可直接部署在 Nginx 上。首页和 `sw.js` 更新时要能重新验证，文件名带内容摘要的图幅可长时间缓存。预压缩的正文请按浏览器声明的编码返回，保留未压缩原件。请勿把仓库根目录当成站点根目录。`docs/CNAME` 供 GitHub Pages 备用站保留域名。另做网站时，请换成自己的域名或移除此文件。

安装 Playwright 和 Chrome 后，在带有 `docs/` 的副本中运行 `node tools/check-start.cjs`，模拟分段传输、网络中断、图幅下载中刷新和换版，检查第一帧的插画、按钮及画面稳定性。运行 `node tools/check-web.cjs` 复核地图、书页、换店、导航与重试。`node tools/check-bookshelf.cjs --web` 检查本地网上版，去掉 `--web` 检查完整离线稿，改传随身文件路径则检查那一版。测试前加 `ATLAS_BROWSER=webkit` 可使用 Playwright 对应的 WebKit。重做字库时，另备 Noto Serif SC 2.003 和 uv，运行 `bash tools/font.sh 字体原件路径`。

## 资料署名

[全国地形](assets/nation-data.md) · [分幅水系](assets/basin-data.md) · [太湖底图](assets/geo-sources.md) · [城市街路](assets/city-data.md) · [门店街图](assets/vendor-streets.md) · [图册资料与字体许可](docs/sources.txt)

地图资料来自 Natural Earth、Terrain Tiles、[OpenFreeMap](https://openfreemap.org/)、[© OpenMapTiles](https://openmaptiles.org/) 和 [© OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 等。维基文库录文、地理数据库和字库按各自所附的许可使用。节目仅收导读与寻听线索。
