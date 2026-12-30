# 数渊 · Data Abyss

一件可以用触屏、鼠标或键盘探索的 Three.js 互动作品。每颗星对应一个来源条目，形态和运动取自记录中的字段。星间距离来自特征映射，不能用来判断真实地理距离。

2026 年 12 月 30 日核对时，四个资料页共载入 9,277 颗星。入口按本次成功载入量计数，个别文件暂时不可用时显示星号。网页保留暗色画布，文字优先使用本页选择的语言，其次沿用首页设置。

| 来源 | 实际星数 | 计数范围 |
| --- | ---: | --- |
| [住房](../china-housing/) | 392 | 有坐标的房源样本，含拓展样本。同城可以有多套 |
| [工业软件](../china-industrial-software/) | 984 | 325 款产品、43 个内核、273 条里程碑、123 项政策和 220 家厂商 |
| [全球医药](../pharm-companies/) | 7,638 | 1,916 家企业、3,036 个有坐标站点、2,582 条药物记录、21 种技术平台和 83 条里程碑 |
| [猫咪档案](../shelter-cats/) | 263 | 258 份猫咪记录和 5 家关联机构。状态反映采集时的情况 |

页面在 3D 引擎启动失败、WebGL 不可用或全部数据均未载入时会保留来源导航、返回和重试入口。通过 fetch 载入的单个资料文件请求超时为 12 秒。

## 结构

- `index.html` — full-bleed 容器 + 引入 housing 全局 script + Three.js importmap
- `app.js` — 全部场景逻辑（数据载入、通感编码、渲染、交互）
- `audio.js` — zero-dependency Web Audio 生成乐引擎 + 轻量 felt-piano 触键层
- `samples/` — 两枚 content-addressed CC0 M4A 根音（C4/C5，共 72.9 KiB）及许可说明
- `tools/` — 和声/多样性、scheduler 恢复、采样状态机与离线频谱门禁
- `style.css` — full-bleed / overlay UI

数据来自**同仓库的四个兄弟 demo**（相对路径引用，不复制）：
- housing：`<script src="../china-housing/assets/data/{listings,enriched,hazards}.js">` → `window.HOUSING_*`；换汇复用 `../china-housing/assets/js/i18n.js` 的公开数值函数。艺术页只使用 Housing 内置的有日期汇率，不调用实时汇率服务。
- industrial：runtime `fetch('../china-industrial-software/assets/data/...')`（`buildIndustrial`）
- pharma：runtime `fetch('../pharm-companies/assets/data/...')`（`buildPharma`）→ **第 7 个数据层「医药」（group 6）**：
  manifest→shards(catalog/*) + companies/sites/modalities/breakthroughs/benchmark-pairs；
  有坐标的站点=发光点(地理)、公司=按 company_type 取简单立体(复活退役形)、药物=八面体、模态=星状八面体、突破=四面锥；
  **按全球地区(greater_china/north_america/europe/japan/…)着色**(玫红/紫罗兰/品红/青——与工业的金绿蓝分层)；对标→青紫光束。
  缺数据时 `try/catch` 优雅降级（不影响其余层）。
- shelter-cats：runtime `fetch('../shelter-cats/assets/data/...')`（`buildShelterCats`）→ **第 8 个数据层「收容所猫」（group 7，猫 + 收容所共用一个 panel 开关）**：
  manifest→shelters.json + enums.json + shards(cats/*)；
  关联机构显示为暖琥珀色星状八面体，尺寸随档案数变化。每份猫咪档案取毛色、年龄、毛长和当时的领养状态作为视觉特征。
  缺数据时同样 `try/catch` 优雅降级。
  `FEAT_DIM = 28`（8 类 entity-type one-hot：city/ind_product/ind_kernel/ind_milestone/ind_policy/ind_vendor/ph_*/cat+shelter），SOM 一并学。

## 通感编码语法（映射不必符合逻辑，但把数据用满）

**住房气候层 — 每套有坐标房源一颗星**
| 字段 | 视觉通道 |
|---|---|
| 经度 / 纬度 / 海拔 | 混沌系统初始条件（播种位置，见下「运动」节） |
| 人民币单价（原币总价经 Housing 内置汇率换算后 ÷ 实际面积） | 基础星体大小，越高越大，上限封顶；缺值用中性尺寸并标明 |
| 宜居天数 comfortDayCount | 色相（蓝少→暖绿多） |
| 年温差 tempRange | 饱和度（大陆性越强越浓） |
| 日照 sunshineHours | 亮度 |
| 灾害负担 Σ2^(freq-1) | 明灭幅度（越危险越颤） |
| 楼龄 builtYear | 明灭速度（越新越快） |
| PM2.5 pm25Annual | 雾晕 halo |
| 人口外流 popChangePct | 暗淡（外流城黯淡） |

**工业软件、全球医药与猫咪档案**
| 实体 | 编码 |
|---|---|
| 产品 product | 色相取来源，大小、拖尾和速度取成熟度，明灭取本地化深度，雾晕取 1 − 置信度 |
| 内核 kernel | 内圈大核 · 大小=被多少产品使用 |
| 里程碑 milestone | 速度取年份，旋转角取能力分类，大小取证据等级，红色光束连接关联的在位产品 |
| 政策 policy | 大小随目标数值的对数量级变化，色相取政策类型 |
| 厂商 vendor | 外圈微尘 · 色=出身 |
| 对标 pair | 国产↔国外产品之间的青色光束 |
| 全球医药 | 以地区着色。站点取地理坐标，企业和站点分别按同币种排名决定大小，药物按重磅标记与审批状态分类 |
| 猫咪档案 | 取毛色、年龄和采集时的状态。光束指向关联机构 |
| 关联机构 | 位置取经纬度，大小取收录档案量 |

工业软件沿用源表的四档成熟度 `experimental / mid / high / mission_critical` 和四档本地化深度 `none / pilot / partial / core`。各档均匀分布在 0 到 1 之间。不同来源的产品都使用这一尺度。

医药企业的营收先在各自币种内排序，相同金额取名次均值。只有一个有效样本的币种无法计算分位。营收无法排名时，改用同币种市值分位，仍不可得时取中性值 0.5。站点只使用母公司营收分位、总部及子公司标记。各家报告年份不同，大小适合观察样本内部的相对分布。研发强度只使用同财年且同币种的研发支出和营收。详情保留来源金额、币种和可用年份。

## 几何体形库（`SHAPES`）— 数据驱动的多面体 + 特殊数学三维体

每颗星不再按"数据层=单一形状"，而是从其所在层的**形状调色板**里按一个子字段选一种线框立体
（线框只取 `EdgesGeometry` 的真实特征棱；CPU 合并变换 + 各自缓慢自转 + 呼吸变径）。形库 21 种（含多个 4D/5D/6D 多胞体）：

| 数据层 · 子字段 | 形状 |
|---|---|
| 房源（全部） | 发光点（保留密集星场背景） |
| 产品 · 关键或主流 / 成熟 / 试验 | **超立方体 8-胞体(4D)** / 方块 / **24-胞体(4D，替正八面体)** |
| 内核 · 被用度 ≥20/≥12/≥6/≥3/其余 | **6-立方体(6D)** / **penteract 5-立方体(5D)** / 星状八面体 / 正十二面体 / **16-胞体(4D)** |
| 突破 · 证据 审计/案例/其他 | **立方八面体** / **五胞体 5-cell(4D)** / **八面体棱柱(4D 胞柱，替三棱柱)** |
| 政策 · 类型 纲领/资金/部委 | 金字塔 / **超立方体(4D)** / **3-3 多胞柱 duoprism(4D，替五棱柱)** |
| 厂商 · 出身 国产/开源/国外 | 陀螺椭圆环 / **五胞体 5-cell(4D)** / **环面纽结 trefoil** |

（退役：正八面体/正二十面体/五棱柱/三棱柱→被对应 4D 形替换。重形如 6-立方体只落在寥寥几个高被用内核上，性能稳。）

**所有几何体都以「运动方向」为自转轴**（顺着各自轨迹流转，呼应"脑中概念边走边转"）：每帧取速度 `posArr−prevPos`，
对每个实体的方向做**低通滤波**（`vdir` 状态，系数随 `dt`）→ 轴平滑不抖；`_q.setFromAxisAngle(vdir, speed·t)`，
**速率随数据** `speed = shape.spin·(0.4+D.spd)`。`vl<1e-6`（瞬时静止）时保留上一方向，无 NaN → 全程平滑。
※ **棱柱（五棱柱/三棱柱，`velAxis`）额外**把长轴对齐到该方向再绕其自旋（纺锤/钻头质感，`setFromUnitVectors`）。
4D 形（超立方体/五胞体）在 4D 形变之外，也叠一层 `spin 0.05` 的轻微速度轴自转。

**尺寸：群星 + 日月大行星（数据驱动、广幅）**：发光点与几何体**各按自身全局最大 `D.sz` 归一化**，再过幂曲线
`szCurve = (sz/max)^2.2`（`SZ_GAMMA`）→ 多数微小、连续量级长尾的超群者变巨星。几何体世界尺寸 `0.05 + szCurve·1.4`、
发光点 `0.16 + szCurve·3`（clamp 150px）。因按"点/体各自最大"归一化，**类别定值的层（厂商/产品成熟度）落在中等、
不会整片变巨**；只有连续量级超群者成巨：高单价房源 / 同币种高营收药企总部 = 日月(发光点)；被用最多的内核 / 最大政策·公司 = 大行星(几何体)。
总部有额外的大小加成。

**速度也随尺寸反相（数据驱动、广幅）**：`animate` 里每星积分步长 ×`slow = 1 − szCurve·0.84` → 越大(越数据超群)越慢
（日月大行星沉缓、群星颗粒灵动，速度差最大约 6×），叠加各 builder 原有的 `D.spd` 数据变化 → 速度分布更广。

**多维多胞体做真·nD 运动**（`is4d` + `dim`，统一 4/5/6 维管线）：存 D 维顶点 + 棱，运行时 `projectND`
**逐帧在数个 (i, dim−1) 平面旋转、再逐维透视塌缩到 3D**（`makeND`/`hcube`/`autoEdgesND` 生成；
8-胞体 16顶/32棱、16-胞体 8/24、24-胞体 24/96、3-3 胞柱 9/18、八面体棱柱 12/30、penteract 32/80、6-立方体 64/192）。
→ 经典"内外立方体翻转/展开"、顶点穿插涌动；维度越高投影出的对称超网越密。**旋转速率随数据 `D.spd`**
（`spd4 = spin4·(0.4+D.spd)`），相位 `hash01` 去同步 → 每个超立方体处在不同的 4D 角。每实体每帧各算自己
的投影（`_localDyn` 暂存），再过位置/缩放矩阵。

特殊数学体的构造：stella octangula = 一对对偶四面体（棱集 + 其中心反演）；cuboctahedron =
12 顶点取最短等长棱 `autoEdges`；tesseract/5-cell 见上（4D）；trefoil = 参数化 (2,3) 环面纽结折线。
每形另带 ≤6 个**轨迹发射点 corners**（从棱端点去重取样）→ 彗尾从顶点而非中心拖出。

## 运动 · 三体/多体混沌 (v3)

位置不再是静态布局，而是 CPU 每帧积分的**混沌动力系统（strange attractors）**，得到非周期混沌路径。三套系统共存：

| 系统 | 实体 | 混沌参数（数据驱动） |
|---|---|---|
| Thomas attractor | 城市 / 厂商 | b = 宜居度（舒适越多越规整）；初值用经纬度播种 → 中国轮廓被混沌逐渐卷入 |
| Lorenz butterfly | 产品 / 内核 | ρ = 成熟度 |
| Rössler spiral | 突破 / 政策 | c = 年份新近度 / 目标金额 |

- 积分步长（≈角速度）由数据特征决定；麦克风 `uPulse` 加速整片宇宙的积分。
- 加载时先 warm-up 280 步把吸引子预先展开。
- 每颗星保留 `TRAIL`(桌面 72 / 手机 30) 帧历史 → 渐隐 3D 拖尾；依赖连线两端跟随积分位置、淡虚线弱化；无 bloom。
- 上层表（位置/高度/角度）现退化为吸引子的**初值/锚点**；颜色/大小/明灭仍为数据编码。

## 神经网络层（SOM + CPPN，零依赖、纯 JS/GLSL）

把 neural network 同时当作**技术**与**话题**引入：作品不只画数据，而是**当着观众的面，
让数据自己学出一副骨架**。两张真神经网络在浏览器里就地运行，无任何 ML 库。

### A. SOM 自组织神经网格（Kohonen 竞争学习）

每颗星先被压成一枚 **26 维特征向量**（`makeFeat`）——城市填 0..9（宜居度/温差/日照/PM2.5/
海拔/灾害/单价/租售比/外流/年均温），工业填 10..19（出身 one-hot/成熟度/本地化/置信度/
年份/内核被用度/目标金额/证据等级/替代数），20..25 是 entity-type one-hot（×1.5 让分层占优）。
`finalize()` 按列 min/max 归一化为 `featM (N×26)`。

`buildSOM()` 在 boot 的 loader 遮挡下**一次性整训**一个 `9×7×5 = 315` 神经元的 3D Kohonen
晶格（桌面 26 epoch / 手机 14）：竞争找 BMU、邻域协同更新，α 与邻域半径 σ 指数衰减。
收敛后每颗星映射到其 BMU 的晶格坐标 → 写进**原本恒为 `CENTER` 的锚点 `anc`**；
晶格本身画成一张发光神经网（neighbor 连线，`aGlow` = 落入该神经元的星数 / `latticeMat`）。
**晶格→世界用球壳映射**（`nodeWorld`）：ix=经度（环视一圈）· iy=等面积纬度（避开极点）·
iz=球壳厚度（`SOM_R` 内/外半径 55→120），并对每个节点做确定性抖动 → 一张**包住视角的不规律
有机球面**，而非平面方盒；观者立于球心，呼气时被这层神经球壳环抱。

### 呼吸式自组织（让"学习"看得见）

全局呼吸量 `gOrg`（`animate()` 里由 `cos` + smootherstep 生成，长周期 ~48s，麦克风 `uPulse`
提速）在 `writeWorld()` 里插值：
- 有效锚点 `effAnc = CENTER + (anc − CENTER) · gOrg`
- 有效缩放 `effScl = scl · (1 − (1−0.5)·gOrg)`

→ **吸气**（gOrg→0）所有吸引子回到共心、重叠成混沌团，神经晶格隐去；
**呼气**（gOrg→1）星群铺开成学出来的神经地图、混沌缩成锚点周围的小笔触、晶格显形。
开场即从重叠态缓缓呼气，第一幕就是"深渊学会自己的形状"。

### B. CPPN 神经背景场（天穹 shader 里的微型 MLP）

`bgMat` 背景不再只是 fbm，而是一个 **`5→8→8→2` 的 CPPN**（compositional pattern-producing
network）逐像素前向：输入 `[dir.xyz, sin t, cos t]`，tanh 层 + sin 层，输出 2 个标量场去
**驱动既有 off-color 调色板的色相参数与 domain-warp**（不直接出 RGB → 防随机网络翻车、锁住美学）。
138 个权重由数据聚合量（climWarm、产品/突破/政策计数）经 mulberry32 PRNG **确定性播种**
（`seedCPPN`）一次性上传——"这场梦由数据塑形"。最后对**红主导像素**（`col.r − max(col.g,col.b)`）
做压暗 → 红改为**黑红**，其余色相不变。

## 交互

- 输入统一走 **Pointer Events**：**单指/鼠标拖动** = 环视（改 yaw/pitch）；**双指捏合** = 调焦距（FOV，捏开放大）；
  桌面**滚轮**亦调焦。canvas 设 `touch-action:none` 防浏览器手势劫持。
- **点击/轻触一颗星 = 锁定追踪**：相机以它为中心**环绕**（`applyLook` 在 `focusBlend` 上插值，相机=目标+视向·`ORBIT_R`，
  `lookAt` 目标；`_starSmooth` 平滑跟踪它在混沌中的漂移）；拖动/陀螺变成**绕它旋转**。点空白处 → 缓缓退回正中心。
- 星体详情中可以查看名称、来源、当前方程和相应的视觉参数。住房样本、工业软件产品和内核可直接打开原条目。按 Esc 返回。
- 按 D 或点「图层」查看八组星数，切换图层、轨迹、晶格、连线和音乐。已隐藏组不能被选中。关闭面板会将焦点交还按钮。
- 在画布上用方向键环顾、加减号缩放、回车或空格查看中心附近的星体。再次点左上标题可轮换两种语言和沉浸模式。
- **陀螺仪以「增量」驱动**（`deviceorientation` 的 α/β 帧间差 → 累加到 yaw/pitch）：与手指拖动**叠加共存、互不覆盖**，
  且避开绝对罗盘坐标在手机倾斜时的方向混乱。首次手势/点按下方按钮后授权生效。
  **温和阻尼**链过滤手抖与转头突跳：①**软死区** `gyroGate(d)=d·a²/(a²+t²)`（`GYRO_DZ=0.25°`）→ 微抖平方级衰减、大幅运动几乎无损；
  ②**速度低通**（`GYRO_SMOOTH=4.5`，TC≈220ms）厚平滑快抖；③**低增益**（`GYRO_GAIN=0.3`）让镜头随陀螺移动更缓；
  ④**单帧限幅** `GYRO_MAX_STEP=0.018rad` → 即便快速转头/手抖也不会让镜头骤然翻转或跳跃。
- **声音 / 律动 双模式**（下方按钮 toggle）：
  - **默认 = 音乐模式**：进入页面后（受浏览器自动播放策略约束，于首个手势内解锁）自动播放由**视觉/SOM 涌现态**确定性生成的音乐（`sonifier`，`musicDNA` 派生），**不开麦克风** → 即「通过视觉生成音频」。
    首音始终由 procedural Web Audio 立即生成；只有抽到毛毡钢琴 comp 的 universe（约 30%）才会在首音后懒加载 C4/C5 两枚真实触键。
    两枚全部解码成功后再等到下一 4-bar 乐句边界，只给最低 upper-comp voice 叠一枚低电平 attack anchor；
    完整和弦仍由合成主体负责，任何网络/codec/音域失败都不阻塞、不静音。
  - **点按按钮 = 俱乐部律动模式**：音乐静音、打开麦克风，环境声 → `uPulse` 驱动画面**脉冲式加速**（明灭/呼吸/积分提速），适合夜店等场景按音乐律动生成视觉；再按一次切回音乐模式。
- 传感器（陀螺仪/麦克风）需 **https + 用户授权**，仅在真机部署页生效

## 运行

静态页，需经 http(s) 提供（ES module + fetch 不能跑 file://）：

```bash
# 仓库根目录
python3 -m http.server 8099
# 打开 http://localhost:8099/demos/visual-page/
```

GitHub Pages 上直接访问 `/demos/visual-page/` 即可，sensors 自动可用。

音频代码改动后的本地门禁：

```bash
node demos/visual-page/tools/check-lofi.mjs
node demos/visual-page/tools/check-scheduler.mjs
node demos/visual-page/tools/check-felt-piano.mjs
node demos/visual-page/tools/check-housing.mjs
node demos/visual-page/tools/stamp-cache.mjs
node demos/visual-page/tools/stamp-cache.mjs --check
```

## TODO / 后续

- 摄像头（后置染光定昼夜 / 前置轮廓成天气）作为第二波
- 「可热插拔的皮」：滑块实时重映射字段→通道
- 时间轴 scrub：拖年份让突破逐年点亮、版图变色
- 性能：347+ 同屏已用 GPU points + 单 draw call；如需更密可加 LOD / 视锥裁剪

房源详情显示 CNY/㎡；跨币种样本同时标明内置汇率日期和非实时性质。缓存戳先由 Housing 的构建工具生成，再运行本页 stamp 工具同步共享模块版本。
