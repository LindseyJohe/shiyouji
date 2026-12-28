# 西北街十一号 · 苏州街巷局部图

[街巷图](xibei.svg)根据 2026 年 12 月 18 日读取的一张 [OpenFreeMap 矢量瓦片](https://tiles.openfreemap.org/planet/20261214_190122_pt/14/13681/6689.pbf)重绘，版本 20261214_190122_pt，z14，x13681，y6689。原始道路、水面、建筑、地物、园地和地名来自 OpenStreetMap。提取所需几何后，裁切、简化并手工排注。不同图层有取舍，小巷、支流、建筑和店铺可能不全。请仅用作街区方位参考。

地图数据　[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，原数据库使用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。展示时请保留可见的地图署名和链接。

## 位置及核对

- [高德地图](https://www.amap.com/place/B0200177KR)和[携程](https://gs.ctrip.com/html5/you/foods/fooddetail/26/5125945.html)都将裕兴记这家店列在苏州市姑苏区西北街 11 号，店名写法略有差异。红点取项目的 GCJ-02 门店坐标，东经 120.62640°、北纬 31.32216°。用常用近似转换公式迭代反算，得 WGS 84 东经约 120.622219°、北纬约 31.324326°。原始精度和坐标转换均有误差，红点示意店铺所在一带，未实测店门位置。餐馆营业与供应另查当日信息。
- 苏州博物馆、拙政园、狮子林按 OSM 的博物馆、园林和景点参考点排注，黑方点表示地标大致位置，不指定入口。参照[苏州博物馆馆方介绍](https://dx.szmuseum.com/views/NewsDetails.aspx?guid=b217b8f4-9ae5-492d-b21e-334d72367947)核对了馆址所在路口与周边两园的邻近关系。
- 图面北向在上，采用 Web Mercator 近似平面比例。矢量瓦片每边 4096 单位，每单位在图心纬度约 0.5101 米，绘图宽 430、高 260，百米标尺宽约 50.97 图面单位。红色细线是图注引线。道路宽度按等级示意。
- 在项目根目录运行 `uv run tools/xibei.py` 即可用原版瓦片生成局部图。脚本校验解压后的瓦片摘要，以便发现底图版本变化。
