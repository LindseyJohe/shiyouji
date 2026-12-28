# 山河卷 · 分幅水系与地貌

[分幅数据](basin-data.js)与[生成程序](../tools/basin-data.py)。在同一张当代水系底图上读不同时期的文字。汴梁使用今天开封的水岸，桥市各点所据及误差另见[汴梁选篇](bian.md)。三峡水库、珠江口与沿海岸线均采用今貌。水网有取舍，局部空白不表示无水。

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。水系及地名数据以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。版本 20261214_190122_pt。取 water、waterway、place、water_name，裁至各自图边，转经纬度后合并、简化。各幅原点均在西北，向东、南为正，单位为 360 / 2^z / 4096 度。路径依次为内陆水面、水道与海面。

地形据 [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium，数据包括 GMTED2010、SRTM courtesy of USGS，ETOPO1 © NOAA NCEI。高程取正值开方，4 × 4 合并，山纹表现起伏和朝向。等高及河岸装饰线不作实测。

| 幅面 | 水系缩放级 | 幅数 | 另取高程 |
| --- | --- | --- | --- |
| 巴蜀 | 8 | 35 | 同幅 |
| 岭南 | 8 | 56 | 同幅 |
| 汴梁近郊 | 10 | 12 | 同幅 |
| 开封城内 | 12 | 12 | 沿用近郊 |

运行 `uv run --python 3.12 tools/basin-data.py` 可按同一矩形重建，原始版本是否继续提供取决于上游。可离线保留 [城市线划](city-data.md)、[全国地形](nation-data.md)和本表各图，分发请保留署名。
