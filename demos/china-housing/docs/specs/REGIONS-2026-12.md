# 住房页的地区资料

2026 年 12 月 30 日核对。374 条内地记录按省份和地区映射到 143 个资料单元。同一地区不同小区共用普查数据，区县和所属地市可以各有记录，不能跨行求和。

## 两次人口普查

[地区人口表](../../data/census-areas.csv)每行列出两期常住人口、2020 年 65 岁及以上占比、地域说明、依据、复核日和中英文备注。网站的地方政策对照、房源政策及气候面板共用这个表。展开变化率即可查看计算基数。人口变化包括出生、死亡及迁移等因素，不能单独用来判断人口净流出。

两次普查时点分别为 2010 和 2020 年 11 月 1 日。人数单位为人。以两期人数之差除以六普人数计算变化率，保留两位小数。65 岁及以上占比沿用七普公报精度，按人数复算时保留两位小数。未用年末户籍人口填补普查常住人口。

| 2010 年基数 | 地区数 | 依据 |
| --- | ---: | --- |
| `published` | 80 | 地方或全国公报及年鉴等直接给出的人数。同一地区出现不同版本时优先核对当地七普所采用的比较数 |
| `reference` | 59 | 国家统计局[2015 年抽样调查方案附表 2](https://tjj.beijing.gov.cn/zwgkai/tjzd_31386/cgdczd/2015nb2016db_31535/jctjbbzd_31536/qt_31539/202002/P020200214477178832912.pdf#page=23)的 2010 年常住人口列。CSV 指向地区所在页，取全体常住人数 |
| `rebased` | 2 | 长春、四平的六普总量按公主岭划转调整，两地合计不变 |
| `delta` | 2 | 根据七普公布的准确增减人数反推六普基数，仅用于合肥和延边。未用取整后的百分率倒推人数 |

本表有 119 个来源定位，同一份 PDF 不同页可分别定位。117 行的链接均指向政府资料，另 26 行含转引、跨区调整或需要特别说明的统计范围，按一般可信度展示。转载公报与论文转引的原始附件并非都可直接打开。研究底库的早期值保留，发布时按地区键应用新表。

## 影响比较的具体差异

- [吉林六普分地区表](https://xxgk.jl.gov.cn/zsjg/tjj/xxgkmlqy/201910/P020191021327538450956.pdf#page=13)列公主岭 1,092,936 人。按[七普区划](https://xxgk.jl.gov.cn/zsjg/tjj/xxgkmlqy/202211/t20221125_8637629.html)，长春基数从 7,674,439 调为 8,767,375，四平从 3,385,156 调为 2,292,220。长春十年增长 3.42%。白山、延边按公报剔除长白山管委会，合计从原基数扣除 64,505 人。[延边公报第三条注释](https://yb.cnjiwang.com/ywq/202106/3389972.html)说明统计范围。
- [济南](https://jntj.jinan.gov.cn/col18254/art/2021/art_18254_4742896.html)两期都包括原莱芜。[合肥](https://tjj.wuhu.gov.cn/tjxx/tjfx/8282011.html)按十年增加 1,912,854 人回推。[六安](https://tjj.luan.gov.cn/sjla/tjgg/4835073.html)扣除寿县，[淮南](https://tjj.huainan.gov.cn/tjsj/tjgb/551571618.html)计入寿县。[深圳](https://tjj.sz.gov.cn/zwgk/zfxxgkml/tjsj/tjgb/content/post_8771927.html)两期均含深汕特别合作区四镇。伊犁只计州直属县市。
- 儋州采用[海南六普](https://www.stats.gov.cn/sj/tjgb/rkpcgb/dfrkpcgb/202302/t20230206_1902065.html)、[省七普表 2-1](https://stats.hainan.gov.cn/tjj/ywdt/xwfb/202105/t20210512_2977770.html)与[表 4-2](https://stats.hainan.gov.cn/tjj/ywdt/xwfb/202105/t20210512_2977792.html)的全域口径，分别为 932,362 人、954,259 人和 9.27%。[市级公报](https://www.danzhou.gov.cn/danzhou/zfxxgkzl/bm/tjj/gkml/202107/t20210712_3011170.html)所列 855,599 人、871,118 人和 11.22% 涵盖的区域较小。不同表的 65 岁以上人数也不一致，不能相减推算洋浦人数。
- [云南统计年鉴](https://stats.yn.gov.cn/zwgk/zfxxgk/fdzdgknr/tjsj/tjnj/202607/t20260716_3205140.html)的保山 65 岁及以上占比为 12.59%。[广东年龄构成表](https://stats.gd.gov.cn/attachment/0/421/421377/3284457.pdf#page=2)的茂名为 12.09%。[山西表 4-2](https://tjj.yq.gov.cn/pcxx/202108/t20210823_1204224.html)补齐吕梁 11.62%、晋中 12.99%。[安顺](https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2024.1351395/full)的年龄人数取自论文对市七普的转引。黔南州采用[公报正文](https://zgrkk.com/reports/16617.html)的 12.56%，与 438,787 除以 3,494,385 的结果一致。
- [辽宁省区划资料](https://fgw.ln.gov.cn/fgw/new/fzgh/ln/index.shtml)列明葫芦岛市下辖绥中县。档案 #27 的区县名改为绥中县，英文为 Suizhong County。未改变位置、报价及配套数据。

## 资源枯竭城市名单

[历史名单](../../data/resource-areas.csv)按发改委[第一批](https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=811)、[第二批](https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=807)、[第三批](https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=19540)正式列名的 12、32 和 25 个单位逐条记录。文件年份依次为 2008、2009 和 2011。[发改委综述](https://www.ndrc.gov.cn/fggz/dqzx/zyxdqzxfz/201111/t20111115_1083991.html)另有比照政策范围，本表只核正式列名的 69 个单位。

143 个地区中，17 个本级列名，23 个仅有下辖地区列名，2 个有森工行业限定，101 个本级和所辖范围均未在三批名单中匹配。页面保留当时的地名。个旧的记录不适用于蒙自，阿尔山的森工行业条目不能扩展到全市。未列名也无法说明今天当地的产业状况。
