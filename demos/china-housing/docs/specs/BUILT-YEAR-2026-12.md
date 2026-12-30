# 住宅建成年份复核

2026 年 12 月 30 日 · [逐条登记表](../../data/completion-review.csv) · [住房数据审阅](REVIEW-2026-12.md)

房龄按查询当年减资料所列住宅建成年计算。392 个样本中，80 个保留可计算的年份，其中 8 个有项目资料、72 个为小区参考。16 个年份作了更正。288 个暂缓采用，24 个无建年资料。全部记录仍可查看。开盘、交房、预售、验收、改造、设厂和矿井投产分别代表不同事件。

## 怎样读登记表

- 按 `listing_id` 与[房源表](../../data/listings.csv)对应。页面搜索框可输入 `#15` 等编号。部分记录需先勾选「全部价位」。
- `previous_year` 和 `previous_approx` 保留[复核前的快照](https://github.com/QROST/qrost.github.io/tree/cdfffd02442404ad52fb89457bf5641566f3f254/demos/china-housing/data)中的建年和原始近似标记。367 条有原值，25 条无原值。原标记 1 表示估计，0 表示当时未标估计，空白表示精度未记录。
- `completion_year` 为本次采用值，`scope` 为适用范围。项目资料用 `project`，小区参考用 `community`，房龄标「约」。这些年都不能证明单套住宅的建成日、产权状态、土地使用权年限或寿命。空值不参加房龄筛选、分级及跨房源房龄优劣比较。
- `held` 表示有争议或未能对上住宅的年份，含原无建年但有预售资料的 #334。`unknown` 表示缺少建年线索。`reason` 记录暂缓原因。未能确认原值并不证明原值错误。
- `review_basis` 表示本次判断的依据。A 为原始机构或可判读事件的报道，P 为小区平台可读资料，B 为旁证，C 仅有检索摘要或标题，D 为本地资料核对。49 项只有 D 级材料。A 和 P 仍需核对项目、地点、分期及事件范围。
- `source_url` 是已采用年份的出处。`lead_url` 仅在暂缓项中提供，215 条有可公开的复查线索。线索可能只涉及部分组团，或页面发生过变化。未列个体住房链接。日期 `reviewed_on` 指核查日。

## 更正的 16 项

| 编号 | 项目及出处 | 原值 | 采用 | 依据 |
| --- | --- | ---: | ---: | --- |
| 15 | [辽源仙城小区](https://www.jl.gov.cn/szfzt/gzlfz/gzdt/202510/t20251010_3503506.html) | 2000 | 2005 | 省政府报道明确给出小区建成时间。 |
| 31 | [郑州新颖创客公社](https://mfang.58.com/zz/xinfang/xq103053681/) | 2016 | 2017 | 2016 年为开盘，采用小区竣工字段。 |
| 156 | [广州凤凰城凤馨苑](https://gz.esf.fang.com/loupan/2811651864.htm) | 2002 | 2008 | 区分凤凰城大盘和凤馨苑。 |
| 230 | [惠东融创海湾半岛](https://m.fang.com/xiaoqu/strategy/huizhou/2818087566.html) | 2016 | 2018 | 采用项目大事记的竣工年。 |
| 232 | [惠东巽寮阳光假日](https://huizhou.leyoujia.com/xq/detail/47105.html) | 2017 | 2012 | 采用小区概况。 |
| 233 | [惠东万科双月湾](https://m.fang.com/xiaoqu/strategy/huizhou/2818003688.html) | 2020 | 2017 | 区分开盘与竣工。 |
| 256 | [茂名电白碧桂园城市花园](https://mfang.58.com/mm/xinfang/xq100653267/fangjia/) | 2018 | 2013 | 采用小区竣工年限。 |
| 263 | [荥阳甲壳虫公寓](https://m.fang.com/esf/rank/xiaoqurankinglist/zz/d14867c11921/?lstype=rqxq) | 2015 | 2018 | 小区列表标示 2018 年建，名单随时间变动。 |
| 264 | [荥阳郑州碧桂园](https://m.fang.com/xiaoqu/strategy/zz/2510777255.html) | 2021 | 2016 | 区分开盘与竣工。 |
| 265 | [荥阳恒大山水城](https://m.fang.com/xiaoqu/strategy/zz/2510775079.html) | 2016 | 2017 | 小区概况和项目大事记一致。 |
| 287 | [洛阳上阳花园](https://www.anjuke.com/luoyang/cm385312/) | 2002 | 2007 | 西工区小区资料与[另一平台](https://www.fang.com/xiaoqu/ly-2512243943/)一致。 |
| 333 | [上海汤臣一品](https://www.hkexnews.hk/listedco/listconews/sehk/2008/0428/ltn20080428398.pdf#page=6) | 2009 | 2007 | 汤臣集团 2007 年报第 4 页，PDF 第 6 页。 |
| 342 | [广州珠江颐德公馆](https://gz.esf.fang.com/loupan/2812041162.htm) | 2014 | 2011 | 限定广州珠江实业的项目。 |
| 351 | [台中大陸寶格](https://www.continental-propertydevelopment.com/zh-tw/portfolio/residential/TREASURE-GARDEN/) | 2018 | 2017 | 大陸建設项目资料所列完工年。 |
| 355 | [台南府都 Double 1](https://skyscrapers.tw/building/?id=1271) | 2019 | 2017 | 数个社区资料的月份有分歧，[年份相同](https://buy.cthouse.com.tw/community/20190212094227661.html)。 |
| 359 | [香港傲璇](https://www.swireproperties.com/zh-hk/portfolio/past-developments/opus-hong-kong/) | 2011 | 2012 | 采用太古地产档案的落成年，区分入伙纸日期。 |

## 另有四项保留原年并明确项目依据

[铜仁矮屯社区](https://movement.gzstv.com/news/detail/y5yA9/) 2017 年建成。[上海顺昌玖里](https://www.archiposition.com/items/9a868c4b57)有设计方发布的 2026 年 6 月建成交付记录。[台北信义帝宝](https://www.hsc.com.tw/portfolio.php?area=23)的民国 99 年为 2010 年。[港铁 2007 年报第 45 页](https://www.mtr.com.hk/archive/corporate/ch/investor/2007frpt_c/C112.pdf#page=5)明确将香港天玺的两座列入当年完成项目。这四项与表中 #15、333、351、359 合计八项采用项目资料。

## 暂缓原因

| 原因 | 数量 | 复查例子 |
| --- | ---: | --- |
| `phase` | 122 | 惠东十里银滩的[大盘资料](https://mfang.58.com/huizhou/xinfang/xq100392022/fangjia/)和[海悦湾组团](https://www.fang.com/xiaoqu/huizhou-2817162944/)不同。#227 未确定是哪一批，[溧水城建披露](https://pdf.dfcfw.com/pdf/H2_AN202306131590913283_1.pdf#page=67)分列南区与北区。 |
| `indirect` | 80 | #322 [下花园的报道](https://news.qq.com/rain/a/20240609A03AY400)提到其他住宅的楼龄，未明确该样本竣工时间。 |
| `source` | 58 | 缺少可直接确认年份的出处，部分仅有目录、摘要或原始注释。 |
| `event` | 9 | #64 的 1935 年涉及老车站和城市沿革，#270 的年份来自油田生产资料。 |
| `nearby` | 5 | 只有附近楼盘、同邮区或其他可比信息。 |
| `conflict` | 5 | #349 [好房网](https://buy.housefun.com.tw/buy/building/29363)与[中信房屋](https://buy.cthouse.com.tw/community/20190213185330406.html)的户数和时间口径均不同。 |
| `presale` | 5 | #334、335、336、344、345 有预售或预计交付日期。见 [#334 开发商披露](https://www.hkexnews.hk/listedco/listconews/sehk/2026/0827/2026082700243_c.pdf#page=7)。 |
| `location` | 3 | #196、214、225 的[定位复核](AREA-CHECK-2026-12.md)无法把旧年份对应到住宅。 |
| `acceptance` | 1 | #203 的[报道](http://news.bandao.cn/news_html/201808/20180824/news_20180824_2853684.shtml)区分交付和验收进展。 |

## 复查方法

项目资料优先核对主管机构、开发商原文和设计方的项目记录。采用小区参考时再核对城市、行政区、住宅类型和组团。如果多个来源指向不同分期，则保留分歧。平均年份、租售价格和单户入住年份都不能代替落成年。

更新后在专题目录运行 `python3 tools/manage.py build` 和 `python3 tools/audit_snapshot.py`。检查覆盖数据库、房源表、登记表、导出的页面数据和预售隔离。浏览器另测升降序、缺值排序、对比高亮和直达来源。
