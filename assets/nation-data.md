# 全国远景 · 自然地理底图

[全国水系与山纹数据](nation-data.js)供《食游记》缩放时辨认山川、海岸和物产所处的位置。经纬范围是东经 56° 至 156°、南纬 10° 至北纬 65°，四边预留裁切余量。中国以外保留相邻的陆地和水系，图中不绘国界或行政分区。河湖与海岸为当代概化图，不能据此复原某一年河道、旧城或古人行迹。原始图幅的取舍也会影响小岛、湖泊与支流的可见程度。

## 海岸与河湖

[陆地 5.1.1](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/)、[湖泊和水库 5.0.0](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/)及[河道与湖心线 5.0.0](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/)取自 Natural Earth 的 1∶10,000,000 自然地理矢量资料，按其[使用说明](https://www.naturalearthdata.com/about/terms-of-use/)属公有领域。资料署名 Natural Earth，Tom Patterson、Nathaniel Vaughn Kelso 及其他贡献者。

- 先按图幅裁切并拼合相邻陆块，再化简、吸附至 0.001° 的网格。相对于地图取舍，网格仅描述存储精度。陆地与湖面分别保留 1,274 个和 274 个闭环。对东经 107° 至 126°、北纬 3° 至 42° 一带的近海小岛保留底图所收的微小面。
- 主要水道按 Natural Earth 的制图层级 1 至 4 选取，另纳入松花江、第二松花江与塔里木河。主河道 113 段，其他水道 397 段，二者分层绘制。对同名水道间距离小于 0.011° 的相邻端点作了衔接。水面过宽处改看两岸线，河口与湖心线只帮助辨认水系，不能用于航行。
- 局部放大时可使用[区域水系](book-map.md)及[太湖详图](geo-sources.md)。不同比例尺的河岸细节会有差异。

## 山纹

采用 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 瓦片，取第 5 级 x 21 至 29、y 8 至 16，合计 81 片。先解算高程，低于海平面处按零处理。再取平方根以加强丘陵的可见度，每 3 × 3 个像素取均值，保存为 768 × 768 的单通道方格。制图时按相邻格的差异表现山势。格值经过压缩，只适合画山纹。

[Terrain Tiles 数据归属](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data, NOAA National Centers for Environmental Information.

## 重建

在项目目录执行 `uv run tools/nation-data.py`。脚本复用系统临时目录的 `atlas-geography` 缓存。首次运行需要网络，构建完成后图册可以离线使用。
