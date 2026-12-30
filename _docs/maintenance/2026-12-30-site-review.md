# CuriousArc 逐页审阅与修订

2026 年 12 月 30 日 · [网站入口](https://qrost.github.io/)

优先处理会改变判断的数字、身份和日期，再处理无法继续操作、移动端遮挡和加载问题，最后统一信息层次。各专题保留自身的视觉语言。以下数字表示本次版本的覆盖量，原始统计期以各专题标注为准。

## 影响数据判断的问题

| 优先级 | 页面 | 问题 | 本轮处理 | 尚需留意 |
| --- | --- | --- | --- | --- |
| 高 | [住房](https://qrost.github.io/demos/china-housing/) | 部分日期、租金单位、买房政策和交通距离有误。不同城市挂牌和成交口径混读会误导比较 | 核对 392 条记录的三份发布数据，更正 3 个报价月份、16 个建成年份和 19 处配套距离，暂停使用 18 个存疑租金。报价、政策和配套分层列出。新增 70 城新房与二手房指数对照 | 默认展示 249 条。逐行结构检查覆盖全表，房价及地方政策的外部重查范围另列，历史样本不能视作在售 |
| 高 | [建筑谱系](https://qrost.github.io/demos/architecture-history/) | 建筑、设计者与合作关系分散，大量人物无法连到作品。父子重名、同馆不同楼、分期工程会导致误连 | 首页按作品、人物、关系列示，补充双语检索、分期署名、出处和双人查询，纠正错连。区分教学、影响、共事和同一项目署名 | 自动收集的候选记录仍待核实。地图只画底库有坐标的作品 |
| 高 | [Pebble Beach 2027](https://qrost.github.io/demos/pebble-beach-2027/) | 票价、特色车组和活动安排已变化，部分官方交通文件还是往届版本 | 按 32 个官方来源更新 7 项活动和纪念品馆、7 档门票与 2 种拍卖入场方式、23 个拟议组别。列明票价调整日、年龄和转票条件，标出往届交通文件 | 拟议参展组别和 RetroAuto 开放时间待主办方统一，行程表保留警示 |
| 高 | [公司设立与用工](https://qrost.github.io/demos/wfoe-china/) | 出资与备案时点、法定收费与服务费、港澳雇佣缴费口径需要区分 | 三条路径的 42 个步骤附 36 个官方来源。区分地区、税制和适用条件，24 城可进入预算，内地可自填工资和雇主费率 | 薪酬、租金基准来自 2024–2025 年，代理费为例值。各城市现行缴费基数上下限需单独确认 |
| 高 | [医药产业](https://qrost.github.io/demos/pharm-companies/) | 美国市场金额有十倍误差，部分成分、交易与控股关系错配，跨市场统计范围不一 | 对照两年 IQVIA 表，复核 16 家企业财年收入，核对 55 项资料与 11 笔同名产品金额，新增美国 CDER 月度统计，拆分控股公司收购与子公司购买工厂，标注政策生效日 | 企业底表来自 2026 年 6 月，长尾记录未全量重查。新药统计截至 12 月 18 日。校验器保留 83 组待核提示 |
| 高 | [工业软件](https://qrost.github.io/demos/china-industrial-software/) | 开源产品重复计入国产，英文金额放大十倍，分类推测与直接证据未区分 | 325 条按展示分组分为 135 条国产、168 条国际、22 条开源。65 条能力记录有直接来源，其余 260 条显示推断标记。加入行业统计对照 | 产品底表主要来自 6 月，直接能力依据还需逐项补充。行业数据采用本次查到的 1–10 月累计口径 |
| 高 | [汽车产业](https://qrost.github.io/demos/china-auto/) | 地方文章数字和统计公报冲突，全年、累计与下限值容易混读 | 复核 11 个城市的汽车产量、12 个城市的新能源汽车产量，单独展示全国数据和地方口径。常州保留“超过”含义 | 企业字段按其最近核查时间展示，本轮侧重统计口径和重点变更 |

## 版面、可用性和跨页联动

| 页面 | 问题与改动 |
| --- | --- |
| [首页](https://qrost.github.io/) | 补上生成艺术分类入口。项目索引、序号与插画相互联动，鼠标、键盘与直达链接共享选中状态。保留无脚本可用的普通链接 |
| [全站标志](https://curiousarcs.com/) | 首页、404 和两份应用文档采用官网的弧线标志。17 个公开页面统一使用[官网 SVG](https://curiousarcs.com/favicon.svg) 和[触屏图标](https://curiousarcs.com/apple-touch-icon.png)，离线讲稿也带有同一份资源。构建检查对照所有图标文件和版本号。15 张[分享预览](../../tools/share-cards.mjs)复用站点插画，建筑预览跟随总索引，应用文档、猫咪档案和两张星图各有独立预览。AI Art 沿用原作品封面 |
| [收容所里的猫](https://qrost.github.io/demos/shelter-cats/) | 2026 年 6 月 21–22 日的 258 份档案分为当时待领养 128 份、入所或在所 120 份、已下架 10 份。校准异常年龄，标示暂用名，移除静态展示数据中的多余个人字段。五家机构的官网提供当前名单入口 |
| [数渊](https://qrost.github.io/demos/visual-page/) | 统一工业软件成熟度、本地化枚举和货币口径。营收在同币种中排序，研发占比要求同币种、同财年。加载失败可重试或查来源，隐藏组不再响应点选 |
| [霓虹渊](https://qrost.github.io/demos/neon-abyss/) | 与数渊同步数据口径、触屏图层和来源入口，频闪默认关闭，跟随系统减少动态效果。暂停停止采集。两页的四层数据校验均为 9,281 个点，实际显示以载入量为准。见[双页同步记录](../../demos/ABYSS-SYNC.md) |
| [猫鼠之间](https://qrost.github.io/demos/cat-and-mouse/) | 修复暂停未生效、长按空格重复切换、花色选项焦点丢失。标题与画布对齐，调整窄屏和横屏选项。花色选择打开时暂停动画，关闭时尊重原有的暂停状态 |
| [AI Art Preso](https://qrost.github.io/demos/ai-art-preso/) | 保留 52 页内容、顺序、媒体、独立链接及搜索引擎设置。目录切换后维持键盘焦点，无匹配结果有双语提示，修复窄屏溢出 |
| [Pebble Beach 2026](https://qrost.github.io/demos/pebble-beach-2026/) | 保留往届资料和年份标记，核对双向导航与锚点。两个年度均衔接站点语言和配色偏好。2027 页提醒旧外链可能已经跨年 |
| [应用支持](https://qrost.github.io/pbcplanner/support.html)与[隐私页](https://qrost.github.io/pbcplanner/privacy.html) | 修复跨页语言丢失和章节跳转错位。增加固定或折叠目录，保留原有双语正文、邮箱、日期、锚点和打印阅读 |
| [404](https://qrost.github.io/404.html) | 深层访问出错时提供相应专题、首页及三个重点页入口。兼容无脚本与存储被禁用 |


## 三个重点页可以怎样检查

### 建筑谱系

- [梁思成到郑方](https://qrost.github.io/demos/architecture-history/?architect=liang&with=zheng&candidates=0&shared=0#guide-pair)关闭候选资料和共同署名后，仍可沿着李道增、庄惟敏找到三段教学关系。庄惟敏和郑方有[教学记录](https://www.tsinghua.edu.cn/info/1182/87228.htm)，也有[项目合作记录](https://paper.people.com.cn/zgcsb/html/2023-11/27/content_26029074.htm)。点两人之间的不同关系可查各自出处。
- [柏林国立歌剧院](https://qrost.github.io/demos/architecture-history/?work=work-wd-q312576)有七个分期年份。用「柏林 鲍立克 1955」可查战后重建。两百多年前负责初建的人与后来的重建者[共享作品记录](https://qrost.github.io/demos/architecture-history/?architect=knobelsdorff&with=paulick&candidates=0&shared=0#guide-pair)，共同署名默认不计入人物关系。
- [纽约现代艺术博物馆](https://qrost.github.io/demos/architecture-history/?work=work-wd-q188740)可从 1939、1964、1984、2004、2019 年查到同一建筑各期的参与者。[馆方年表](https://press.moma.org/wp-content/uploads/2019/10/1_MoMA_FactSheet_Final.pdf#page=4)与[建筑资料](https://press.moma.org/wp-content/uploads/2019/10/2_MoMA_BuildingInformation_October2019_AH-FINAL.pdf#page=1)分别说明初建与扩建。检索「谷口吉生 MoMA 2004」可以直接打开该馆。
- [贝聿铭到叶润康](https://qrost.github.io/demos/architecture-history/?architect=pei&with=yip&candidates=0&shared=0#guide-pair)可以沿[刘太格的任职记录](https://www.zaobao.com.sg/znews/singapore/story20190518-957387)和[叶润康的受指导经历](https://pda.designsingapore.org/award-recipients/2012/19-sunset-place/)查到两段关系。[黄金坊](https://qrost.github.io/demos/architecture-history/?work=work-wd-q14874437)按[市区重建局档案](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/gmc-00001/)分列三位主创及两位项目核心成员。
- [肯雅塔国际会议中心](https://qrost.github.io/demos/architecture-history/?work=work-wd-q3272625)将[场馆沿革](https://kicc.co.ke/kicc-history/)与[原图纸及访谈核查](https://africacheck.org/fact-checks/blog/analysis-inspiration-behind-kenyas-architectural-icon-kicc)分列，保留前期分工的争议。巴瓦和古纳塞卡拉曾[同为事务所合伙人](https://www.archdaily.com/460721/remembering-bawa)，[唐加勒湾酒店](https://qrost.github.io/demos/architecture-history/?work=work-reading-tangalle-bay)的[共同设计者](https://world-architects.com/en/architecture-news/insight/models-of-independence)是古纳塞卡拉和德萨拉姆。
- [合并索引](../../demos/architecture-history/tools/reading-summary.json)有 27,075 件作品、11,514 位人物、31,364 条署名和 3,684 条人物关系。3,520 对人物有直接关系记录，另按作品统计出 6,135 对共同署名，两者可能重叠。专题选读收录 331 位人物、390 项作品、637 条署名和 300 条关系，附 436 份出处。
- 合并索引包含 9,738 件带修订号的候选作品。10,021 位人物至少有一件署名作品，仍有 679 位既没有项目也没有关系记录。补充资料中有 632 项带开放年份，其中 73 条署名的开放时间早于出生、当时未满 16 岁或在去世后。页面提示参与阶段待核，保留后期改造、身后落成等可能。未收录不等于没有发生，同名、跨年代项目和机构署名仍需查原始档案。

### 住房

- 逐条核对覆盖了 392 份主样本。另列 468 条同项目报价，其中[420 条有发布日期](../../demos/china-housing/data/dated-offers.csv)，涉及 193 个样本。234 条能核对到原页，186 条只核到公开索引。报价记录不证明原房源仍在售，也不能当作成交价。
- [建年表](../../demos/china-housing/data/completion-review.csv)采用 8 项项目资料和 72 项小区年份参考。288 条暂缓，24 条缺资料，房龄比较跳过这两组。[建年口径](../../demos/china-housing/docs/specs/BUILT-YEAR-2026-12.md)、[租金排查](../../demos/china-housing/docs/specs/RENT-CHECK-2026-12.md)和[区域核查](../../demos/china-housing/docs/specs/AREA-CHECK-2026-12.md)保留原判断依据。
- 374 条内地样本对应 143 个地方资料单元。1,128 项地方字段附日期和链接，其中 440 项有本轮核对日。[143 个地区](../../demos/china-housing/docs/specs/REGIONS-2026-12.md)均可展开查看两次普查人数、65 岁及以上占比和出处。69 个历史列名单位按全市、下属地区和行业范围区分。集中供暖筛选分开全区与部分地区。轨道交通和高铁分栏，配套距离按已有参考点计算。地区参考点仅能说明大致方位。

### Pebble Beach 2027

- [主办方日程](https://www.pebblebeachconcours.net/event-calendar/)列出 8 月 15 日的主展，单项活动以各自日期为准。[普通票](https://www.pebblebeachconcours.net/plan-your-visit/tickets/general-admission-tickets/)现为 595 美元，2027 年 8 月 1 日起 695 美元。[青年票](https://www.pebblebeachconcours.net/chairmans-message/from-the-drivers-seat/)面向 13–21 岁，限量 500 张，实时余票须查购票系统。
- [购票条款](https://tickets.pebblebeachconcours.net/agb)与[退款和转让细则](https://tickets.pebblebeachconcours.net/p/refund-policy)单独列出。[拍卖方](https://www.goodingco.com/auction/pebble-beach-auctions-2027)公告与主办方日程分别引用。对时间有冲突的场次，出发前应再核实。

## 数据核查依据与复查路径

- 住房的[专题核查表](../../demos/china-housing/docs/specs/REVIEW-2026-12.md)和[配套数据出处](../../demos/china-housing/data/access-sources.md)分别说明记录、政策和距离。独立的[国家统计局 70 城数据](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966077.html)为 2026 年 1–11 月共 12,320 个指数值，不能换算成某套房的单价。利率参考[全国银行间同业拆借中心](https://www.chinamoney.com.cn/chinese/rdgz/20261221/3469364.html)。
- 建筑署名示例可查[清华大学图书馆历次建设](https://www.tsinghua.edu.cn/info/1360/1391.htm)、[清华大学对关肇邺的记述](https://www.tsinghua.edu.cn/info/1182/45510.htm)、[波士顿公共图书馆](https://www.bpl.org/about-the-bpl/)和[英国议会](https://www.parliament.uk/about/living-heritage/building/cultural-collections/historic-furniture/the-collection/awn-pugin/)。各条目保留具体出处或相应的 Wikidata 修订链接。[索引说明](../../demos/architecture-history/README.md)区分底库、专题选读和补充记录。
- 车展依据主办方的[日程](https://www.pebblebeachconcours.net/event-calendar/)、[门票](https://www.pebblebeachconcours.net/plan-your-visit/tickets/general-admission-tickets/)、[特色组别](https://www.pebblebeachconcours.net/cars/2027-featured-classes/)和[交通安排](https://www.pebblebeachconcours.net/plan-your-visit/directions-parking-event-maps/)。时间使用活动当地时间。
- 汽车数字可回查[工信部](https://www.miit.gov.cn/jgsj/zbys/qcgy/art/2026/art_cb0183be256840ac9bcbba97ece8c751.html)、[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966083.html)、[北京公报附表](https://tjj.beijing.gov.cn/tjsj_31433/tjgb_31446/ndgb_31446/202603/W020260326350419421584.jpg)、[天津公报](https://www.tj.gov.cn/sq/tjgb/202603/t20260327_7271193.html)和[常州发布](https://www.changzhou.gov.cn/ns_news/898178874253419)。
- 工业软件采用工信部的[年度统计](https://www.miit.gov.cn/gxsj/tjfx/rjy/art/2026/art_65a12a560865432bb1548fdddc74f19c.html)和[当年累计统计](https://www.miit.gov.cn/jgsj/yxj/xxfb/art/2026/art_dcd9decf2ded4937a402ac49bc07fa5d.html)。产品能力归类和市场统计各自独立。
- [医药核查表](../../demos/pharm-companies/tools/REVIEW-2026-12.md)记录市场范围、财报、交易、审批与医保目录出处。[FDA 清单](https://www.fda.gov/drugs/novel-drug-approvals-fda/novel-drug-approvals-2026)仅覆盖 CDER 当年的新药批准项目。
- [公司设立专题记录](../../demos/wfoe-china/CHANGES.md)列出不同法域的适用条件。出资、备案、收费分别可查[国务院令第 784 号](https://xzfg.moj.gov.cn/mobile/law/detail?LawID=1727)、[受益所有人信息管理办法](https://jrj.sh.gov.cn/YWTBZCCX166/20240506/fe258503a94f433da0b834ef4977260e.html)和[财政部通知](https://m.mof.gov.cn/zcfb/201412/t20141229_1173518.htm)。

## 验证范围

[公开站点检查](../../tools/check_all.py)包含数据一致性、资源版本、页面结构和交互约束。[网站检查记录](https://github.com/QROST/qrost.github.io/actions)另列桌面和触屏浏览器回归。线上发布后对照静态文件内容，并抽查直达链接。自动检查无法替代出处的专业审校、真实设备上的传感器与麦克风验证、跨地区的视频和地图服务实测，或现场票务和房源确认。
