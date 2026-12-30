# 住房样本的交通与地理数据

复核日为 2026 年 12 月 30 日。距离以房源在本页的定位点为起点，按球面大圆距离取样本库中最近的匹配点，保留一位小数。定位可能只到街镇或城市。没有坐标的机构只保留名称。步行、驾车、实际运行、机场班次和医疗服务需要另查。未收录的设施可能更近。

## 铁路

- 内地和香港使用 Jeremy Gao（wensimehrp）发布的 [China Railway GTFS，2026-12-29](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261229-095553)，许可为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。从时刻表提取 2026-12-30 至 2027-01-05 至少有一趟客车停靠的车站。同站多个编号合并，内地和香港分别计算。香港使用香港西九龙站。GTFS 来源于第三方汇编，出行请复查 [12306](https://www.12306.cn/) 或 [港铁](https://www.highspeed.mtr.com.hk/)。
- 依据 [铁路部门 12 月 28 日调整编码的公告](https://www.12306.cn/mormhweb/zxdt/202611/t20261105_46591.html?tab=t2)，将所选时段内有 G、T 或 K 字头高速旅客列车停靠的车站纳入高铁筛选。纯城际、市郊或动集列车站仅计入铁路客站。
- 比对发现 32 个不同站名与另一站共享同一经纬度。按站名、铁路和站点信息复查，剔除地铁、货站的同名点。[逐站核对表](ref/rail-stations-reviewed.csv) 给出采用的 OpenStreetMap 节点，按 `https://www.openstreetmap.org/node/编号` 可复核。此表和来自 OSM 的地理数据归 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
- 台湾分别使用内政部国土测绘中心的 [台铁车站](https://data.gov.tw/dataset/73226) 和 [高铁站坐标目录](https://github.com/repeat/taiwan-high-speed-rail-stations)。台铁原始图层为 TWD97 TM2，已转为经纬度。排除建设中的记录。高铁独立匹配全线 12 站，可按 [运营方站点资料](https://www.thsrc.com.tw/) 复查。美国和澳大利亚铁路沿用原库，没有套用内地车次规则。

## 其他附近设施

- [台北市捷运车站](https://data.gov.tw/dataset/131734) 和 [医院资料](https://data.gov.tw/dataset/133342) 使用整表匹配。台北商场、台中商场、医院与捷运按 [OpenStreetMap](https://www.openstreetmap.org/copyright) 城市级公开点位更新，面状物使用边界框中心。台湾政府开放资料遵循 [政府资料开放授权条款第 1 版](https://data.gov.tw/license)。医院包括专科医院，未衡量病床、急诊能力、等级或可用性。
- [OurAirports](https://ourairports.com/data/) 全量机场表采用有 IATA 代码且标记有定期运输服务的机场，分别匹配内地、香港、台湾、美国和澳大利亚。共用军民机场可能仍会出现。比如[蒙自机场](https://yn.yunnan.cn/system/2026/12/25/034232252.shtml)当时计划次月通航，本轮没有计入。此筛选无法保证具体航班在售。
- [Natural Earth 1:10m](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-coastline/) 公有领域海岸线逐段投影测距。岸线为概化折线，包含海湾和岛屿，未区分海滩、港区和堤岸。海岸距离与暴露摘要共用一份结果。相关地震、台风及地质风险指标只作区域探索。
- 四条位置已变更的台湾样本使用 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的整幅高程瓦片重取中心海拔和半径约 3 公里圆环上的八个点。地形起伏为九个点的极差。详见 [地形来源及署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。其余海拔沿用原数据库。
- 在库内已有的同类点位中，医院取普通医疗资料和专项资料里较近的有效点。轨交取地铁、铁路客站及高铁站中较近者，单独筛选地铁、高铁时只采用各自类别的记录。相较旧版先按来源取数，37 条医疗距离、16 条轨交距离变短。CSV 同时导出类型和分项距离。
- 97 条样本有地铁距离。原始检索多在 12 公里内，“地铁≤20km”只能筛出有记录的点，不能据此断定未收录地区没有地铁。专项医院历史资料曾借用普通医院点位，现已禁止导入时跨库替代。原库有 8 组两类点位坐标重合，页面保留来源说明，具体等级未经逐家核实。
- 其他地铁、医疗、购物和邻避设施沿用已有公开地图和历史调研资料，复算的是坐标与直线距离的一致性。结果不保证逐个地点仍在营业或仍在原址。

## 复查与更新

在仓库根目录执行以下命令。第一项只读校验，后两项需要在开发盘准备数据快照。默认只在内存副本试算，通过检查后才可选择写入数据库。

```sh
mmdev run . -- python3 -B demos/china-housing/tools/access_audit.py --check
mmdev run . -- python3 -B demos/china-housing/tools/access_audit.py --source-dir "$SOURCE_DIR"
mmdev run . -- python3 -B demos/china-housing/tools/access_audit.py --source-dir "$SOURCE_DIR" --apply
mmdev run . -- python3 -B demos/china-housing/tools/manage.py build
mmdev run . -- python3 -B demos/china-housing/tools/audit_snapshot.py
```

工具从本地读取表格和整幅图层。输入包括 `china-rail.zip`、`airports.csv`、`coastline.zip`、`tra.zip`、`thsr-catalog.csv`、`metro.csv`、`hospitals.csv`、`tp-malls.json`、`tc-services.json` 和 `N25E121`、`N24E120`、`N24E121` 三幅 `.hgt.gz`。GTFS 压缩包 SHA-256 为 `b259b56d13a0d4d0baccfeb0ae19376540019fae9a614ce8fa0b616fd909ebd2`。跨期更新还须重核车次定义、时刻表窗口、站点冲突表和版本号。开放数据会变化，原始抓取不随网页分发。

台北和台中两个城市的 Overpass 查询仅传城市名和设施类别。

```
[out:json][timeout:32];area["boundary"="administrative"]["name"="臺北市"]["admin_level"="4"]->.city;nwr["shop"="mall"]["name"](area.city);out center;
[out:json][timeout:35];area["boundary"="administrative"]["name"="臺中市"]["admin_level"="4"]->.city;(nwr["shop"="mall"]["name"](area.city);nwr["amenity"="hospital"]["name"](area.city);node["station"="subway"]["name"](area.city);node["station"="light_rail"]["name"](area.city););out center;
```

## 区属与定位精度

[16 个地点的核对结果](../docs/specs/AREA-CHECK-2026-12.md)中有 15 个可确认行政范围。#225 仍有同名歧义，页面标记位置待核。#44、45、151、196、214、215、216、217 使用六个镇县的行政参考点，其中六个样本原先落点偏离较远。原房源的精确位置未获确认。

[行政参考点和本地设施](area-references.json)保留每个地点的 Wikidata 固定修订链接、上级行政区依据及 13 项公开机构资料。位置、海拔、空气质量、交通和周边设施使用同一参考点复核。海拔另取 [Mapzen 地形栅格](https://registry.opendata.aws/terrain-tiles/)。机构资料只说明当地有相应服务。当前距离表有 5,240 条含坐标记录，另有 27 条只有名称。

七个镇级样本采用 6 公里内的 ERA5 参考资料，来源样本编号可在 `climateFrom` 栏查到。#217 改为玉溪市元江县，原气候序列与新位置不对应，改用 [元江站](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/2023/56966099999.csv)单独展示。站号为 56966099999，将链接里的年份换为 2014 到 2023 可查各年原始文件。按 [NOAA GSOD 说明](https://www.ncei.noaa.gov/data/global-summary-of-the-day/doc/readme.txt)换算华氏温度为摄氏温度，同一月份汇总十年有效日均温，再按有效天数平均。共 3,652 天，3,625 个有效温度样本。缺失日跳过，未推算降水或舒适度。独立气象站数据不进入 ERA5 排名。[元江县概况](https://www.yjx.gov.cn/yj/zjyj/20260423/1659565.html)可用于核对区域气候背景。

`tools/reconcile_areas.py --check` 核对现有快照。复查原始资料时传入 `--source-dir`（交通与地形）、`--pm-dir`（空气质量）和 `--station-dir`（按年份存放的 NOAA 站表）。默认在内存副本中检查。使用 `--apply` 才更新项目库。
