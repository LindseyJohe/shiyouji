# 江南食事 · 水系底图

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/docs/schema/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)

整理后的水系数据 [water.js](water.js) 以 [Open Database License 1.0（ODbL）](https://opendatacommons.org/licenses/odbl/1-0/) 提供。请在地图中保留上述来源和链接。这里的许可仅针对水系数据库。

## 数据范围

2026 年 12 月 17 日提取自 [OpenFreeMap 矢量瓦片](https://tiles.openfreemap.org/planet)，版本 20261214_190122_pt。底图覆盖约东经 119.18° 至 121.99°、北纬 30.15° 至 32.25°。使用第 10 级 x 851 至 858、y 415 至 421 的 water 与 waterway 图层，另取第 12 级 x 3419 至 3421、y 1671 至 1673 作为苏州城区运河细节。

## 处理与使用

裁去切片缓冲区，按类别合并相邻水面，拼接河道中心线。对区域图形按约 82 米的容差简化，苏州运河线约 37 米。经逆 Web Mercator 投影转成 WGS 84 经纬度，修复舍入后自交的闭合环。已略去部分小水面和短河段。此图只适合区域尺度文学漫游，水体对应当代地理，不能据此推断历史水岸或精确店址。

载入脚本后，window.JIANGNAN 的四个集合均由多条路径组成。每条路径的各点依次为经度、纬度。

- sea 收录海面和部分入海口。
- lakes 收录湖泊、池塘和宽河道的水面外环，按外环面积降序排列。
- islands 收录岛屿和水面内的陆地孔洞。
- rivers 收录河道及苏州局部运河的中心线，可作线描。

面数据由外环和内环分别保存。可将海面、水面与岛屿组成复合路径并按奇偶规则填色，最后描出河线。专题插画的大小不对应实际地理尺度。

## 太湖图册 · 山形

山形据 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Mapzen Terrarium 全球高程资料绘制。[来源说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data, NOAA National Centers for Environmental Information. 原高程经平滑、降采样、量化，用以生成示意性的地貌线，不能代替实测等高线。湖岸内的平行纹为水纹装饰，不表示深度。
