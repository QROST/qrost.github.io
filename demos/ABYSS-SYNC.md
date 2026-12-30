# ABYSS-SYNC.md — 双 abyss 同步账本

> `visual-page`（数渊 Data Abyss）与 `neon-abyss`（霓虹渊 Neon Abyss）是**同一数据宇宙的双生页**：
> 同一套混沌吸引子星海 + SOM/CPPN 神经地图，一个配 lo-fi hip-hop 呼吸感，一个配 138 BPM Trance
> 夜店感。两者代码 fork 独立、运行时零共享，但**改进默认互相评估是否移植**——这正是本文件存在
> 的意义：改一侧前先来这里查有没有该同步的债，改完再回来记账。

---

## 1. 定位

- `demos/visual-page/index.html` — 数渊，lo-fi、内省、mic 聆听 + 陀螺仪
- `demos/neon-abyss/index.html` — 霓虹渊，Trance、外放、beat-synced bloom + 频闪
- 两者共享：同一套四层真实数据（housing/industrial/pharma/shelter-cats，相对路径引用兄弟 demo，
  **不复制数据**）、同一套 FEAT_DIM=28 SOM 训练、同一套三维吸引子渲染骨架（`app.js` /
  `app-club.js` 互为 fork 起点）。
- 运行时**不共享代码**——两份 `audio.js` / `audio-club.js`、两份 `app*.js` 各自独立维护，
  只共享方法论。所以"同步"不是自动的，是人工评估 + 移植的纪律。

---

## 2. 共享不变量（未来改动不得破坏）

以下条目对两个页面**都成立**；改任一侧时如果会违反下列任一条，先停下重新设计。

1. **音乐确定性纪律**——两套引擎全程禁止在影响音乐参数的路径上使用
   `Math.random()` / `Date.now()`：
   - `this._rng()` 只允许出现在既有调用点（构造/`start()` 的一次性 setup，以及
     `_onBar()`/`_scheduleStep()` 内部）；数量变化用各自 `tools/check-rng.mjs` /
     `check-lofi.mjs [3/3]` 棘轮核对，变了就人工核对新增/减少的调用点再手动更新
     `EXPECTED`。lofi 的合法范围比 neon 宽（`_rng()` 也用于每步人性化微抖），
     neon 更严格（只准 `_onBar`/构造），**这个宽严差异本身是有意分歧**（见 §3），
     但"禁止裸随机数进音乐参数"这条纪律本身两侧都不可违反。
   - 每宇宙一次性参数（bpm/swing/prog/groove/motif/mode/kickBoom/drumVar/...）
     必须走 `this._sigMix(salt)`，挑未用过的新 salt 整数（先 `grep -n "_sigMix("`
     确认占用表，两侧当前已用到 ~1-46，新增前查一遍避免撞号）。
   - 每 step 的概率触发门用 `this._h(...)`（确定性 hash 门），不是裸 `Math.random()`。
   - 纯视觉/UI 层的瞬时选择（例如粒子闪烁抖动、无关听感的渲染细节）允许
     `Math.random`，边界是"是否影响音乐参数"。

2. **和声舒适不变量（m2/m9 撞车检查）**——`bass/pad/stab/arp/lead/hook`（或 lofi 侧对应的
   `chord/bass/mel`）等"同响声部"在每种和弦类型下产生的全部音高，两两比较
   `|差| ∈ {1, 13}`（小二度/小九度）即视为撞车，除非落在 **+14 spice 白名单**（neon 侧；
   lofi 侧目前没有白名单，任何撞车都计入违规，是两侧尚存的规则不对称，见 §3 债务）。
   改动 voicing/和弦表前后必须跑对应 `check-harmony.mjs`（neon）或 `check-lofi.mjs [1/3]`
   （lofi）。

3. **聚合量 vs 指纹陷阱**——SOM 训练出的聚合量（`domType`/`concentration`/`speedMean`/
   `speedSpread`/`populatedFrac`/`hueStar` 等 `musicDNA` 字段）只负责**定倾向**（基调/调式/
   BPM 中枢/和弦桶选择的粗粒度锚点），真正的"每次加载都不同"必须靠 `_sig0` 指纹
   （`_sigMix` 折叠）在这些锚点上做逐载散开。只用聚合量会导致"跨 session 听起来一样"
   （neon 05/06 两轮 diversity pass、lofi 的 `d2f1786`/`ed333e2` 都是修这个类别的回归）；
   只用指纹不用聚合量则会让音乐和视觉脱节（宇宙听起来跟星海形态无关）。两者必须都保留。

4. **pick 手感**——点选星体的射线拾取用 `distanceToRay` 排序，**排除当前已 focus 的 idx**
   （被选中几何体不再遮挡/吞掉后续点击），阈值 2.6→3.6 放宽；相机切换用 `smoothstep`
   ease-in-out 过渡（~200ms），不是硬切。此手感在 `a39be9e`（neon 首发）→ `7265e85`
   （移植进 visual-page）已双侧对齐，未来改拾取逻辑两侧都要保持这个手感。

5. **按钮可见性规则**——底部控制条（`#enable` 等）在音频开始后：桌面端默认隐藏，
   `hover`/`focus-visible` 才显现（沉浸感优先）；触屏（`hover: none`）常驻但半透明
   （0.4 透明度，保证可发现性）。CSS 主导可见性，不用 JS opacity 淡出/淡入 timer
   （`9bec334` neon 首发 → `7265e85` 移植进 visual-page，都已对齐）。

6. **SOM → musicDNA → 引擎的管线**——星海位置/聚簇由 SOM/CPPN 训练得到，训练结果
   折算成 `musicDNA{hueStar, concentration, clusters, speed, motif, sig}` 一份结构化
   摘要，两套音频引擎各自消费这份摘要映射到自己的音乐语法（不是各自重新分析原始
   数据）。改 `musicDNA` 的字段形状是**双侧破坏性变更**，必须同步改两份 app 的
   feed 逻辑和两份引擎的消费逻辑。

7. **觉醒机制**——用户交互（点击/hover 星体）触发引擎"觉醒"式音色/参数微调
   （如 `9edc8cd`/`ed333e2` 提到的 hiShelf 暖度更新），两侧都遵循"觉醒时用当前
   `_sig0` 温柔重算，不整段重启"的原则。

8. **数据来源纪律**——四层数据一律相对路径引用兄弟 demo（`../china-housing/...`、
   `fetch('../china-industrial-software/...')`、`fetch('../pharm-companies/...')`、
   `fetch('../shelter-cats/...')`），**绝不复制数据文件**进 `visual-page/` 或
   `neon-abyss/` 自己的 `assets/data/`。每层独立 `try/catch`，缺数据不拖垮其他层。

---

## 3. 有意分歧表（永不同步项）

以下差异是**设计意图**，改进移植时**不要**试图消除，只需确认双方都还站得住理由。

| 维度 | visual-page（数渊/lofi） | neon-abyss（霓虹渊） | 分歧理由 |
|---|---|---|---|
| 配乐体裁 | lo-fi hip-hop，72–89 BPM，Rhodes + boom-bap，呼吸感 | Trance/Progressive，128–146 BPM，four-on-the-floor + supersaw + sidechain | 两种情绪定位（内省研究 vs 夜店律动），体裁本身就是产品差异化 |
| 进入页面 | 进入前可选声音或静音，也可直接读数据来源 | 进入前有动态效果警示，频闪默认关闭 | 每页保留独立选择和说明 |
| 频闪/beat-sync 视觉 | 无 strobe，无 bloom | `UnrealBloomPass`（桌面）+ camera shake + FOV punch + drop 段 strobe | lofi 追求沉浸放松，strobe 与其情绪相悖；neon 追求律动冲击 |
| 静音与聆听 | 可主动选择麦克风输入并用陀螺仪导航 | 静音时仍可单独选择麦克风，暂停会停止采集 | 静音控制输出，聆听另需用户主动开启 |
| 弧线结构 | 磁带"翻面"（A 面/B 面，`_side`，7–10 分钟/面） | 32-bar DJ-set 弧线（intro→build→drop→breakdown→loop），`breatherEvery`/`_apex` 控制能量顶点节奏 | 磁带比喻服务 lofi 的怀旧感；DJ-set 结构服务 neon 的夜店叙事，两套时间尺度和呼吸模型不可互换 |
| 资源版本 | `tools/stamp-cache.mjs` 按内容更新 | `tools/stamp-cache.mjs` 按内容更新 | 两个页面按文件复用住房页的汇率、房源、区位和风险脚本版本 |
| `_rng()` 合法范围严格度 | 宽：允许用于 `_scheduleStep()` 每步人性化微抖/概率触发 | 严：仅 `_onBar()`/构造一次性 setup | lofi 的"人性化演奏感"设计需要更细粒度的逐步抖动；neon 的精确 beat-lock 不允许步内抖动破坏节拍网格 |
| m2/m9 白名单 | 无白名单，任何撞车计入违规（目前已知 6 处待决） | +14 spice 白名单（9th 和弦音允许） | neon 经过两轮 harmony pass 主动引入白名单换取和声丰富度；lofi 尚未做等价的 harmony pass，是否引入白名单是独立待决问题，不能直接照搬 neon 规则 |

---

## 4. 移植账本（`305b9da..HEAD`）

范围：`git log --oneline 305b9da..HEAD -- demos/neon-abyss demos/visual-page`。

| 特性 | neon commit | lofi commit | 状态 |
|---|---|---|---|
| DJ-set 呼吸弧线（每 ~3 cycle 一次 rest-then-lift） | `1fe172a` | — | 有意不移植：lofi 用磁带翻面模型，无 DJ-set 能量弧线概念（§3） |
| 数据驱动每宇宙 key + tempo variance | `fc53098` | 对等已有（lofi bpm 公式自带 sig 散开，`audio.js:154`） | 已对齐（各自原生实现，非直接移植） |
| 每宇宙情绪 MODE（minor/major/dorian/phrygian，据 domType） | `02f30e0` | `ed333e2`（"per-universe emotional mood + timbre signature"，adapt neon `02f30e0` + `e731d85`） | **已移植**（comfort-preserving 改写，非逐字复刻） |
| 主控低通 filter-down → slam 的"赚来的 drop" + breather sink | `7c87f9f` | — | 有意不移植：lofi 无 drop 段结构 |
| breakdown 里的 solo lead hook（DJ #4a） | `59d4ceb` | — | 有意不移植：lofi 弧线模型不同 |
| 几何边可变线宽（capped ribbon subset, mobile-safe） | `35546e2` | `9edc8cd`（"port neon 35546e2"） | **已移植**（视觉层，直接对齐） |
| 每宇宙乐器音色组（sonic signature，DJ #5） | `e731d85` | 并入 `ed333e2` 的 timbre signature 部分 | **已移植** |
| 16-bar breakdown（DJ #4b，可变 cycle via BARS 常量） | `97382bf` | — | 有意不移植：lofi 无 bar-cycle 结构概念 |
| 系统性 dissonance 修复（arp/hook 锁定和弦音） | `92f2ab0` | 对应 lofi `check-lofi.mjs [1/3]` 报告的 6 处 m2/m9 待决 | **未移植 / 待决**：lofi 尚未做等价 harmony pass，见 §3 白名单差异 |
| 旋律 sameness 修复（motif + progression 折 sig） | `03bd523` | `d2f1786`（"fix per-load sameness — fold sig fingerprint into bpm/swing/prog/groove/motif, borrow neon `03bd523`"） | **已移植** |
| 和声舒适 pass（arp spice 9th-only ~5%，lead delay 收敛） | `ac3fdc8` | — | 有意不移植（暂缓）：依赖 lofi 先有白名单机制，属于上一行"未决" |
| 侧链修复（arpBus + 让位给 active lead） | `e799922` | — | 未评估：lofi 无对等 arpBus 结构，需先确认是否适用 |
| pick 跟手 + 必切换 + 缓入过渡（`distanceToRay` 排除已选 + smoothstep） | `a39be9e` | `7265e85`（"port neon-abyss pick 跟手 + 缓入 + bottom-control auto-hide"） | **已移植**（见 §2 不变量 4） |
| 底部控制条 auto-hide（hover/focus-visible 桌面，触屏半透明） | `9bec334` | 并入 `7265e85` | **已移植**（见 §2 不变量 5） |
| m2/m9 残余撞车清零（harmony pass 2，6 处枚举撞车→0） | `25e0222` | `17e30e2` | **已移植**：check-lofi 首跑抓出 lofi 侧 6 处历史撞车（+24 高八度旋律变体撞 maj7/9th），改走五度后清零 |
| 跨 session 熟悉感修复（sig 折入三个常量锚点 + 鼓/lead 变体，diversity pass 2） | `5a338b8` | — | 待评估：lofi 是否有等价"熟悉感"回归尚未系统核查过 |

---

## 5. 本批次新特性（本次改动落地，9 项，双侧同落）

> 本节记录**这一批次**（编排者当前批次）双侧同步落地的特性；commit 尚未由编排者提交，
> 下列 commit 列先留空，提交后回填 sha。

| # | 特性 | neon commit | lofi commit | 备注 |
|---|---|---|---|---|
| 1 | 验证门禁工具沉淀（check-harmony/diversity/rng + check-lofi） | `add7f56` | `add7f56` | 双侧共享一个 tools commit；改音频引擎前后必跑 |
| 2 | parse-time 音频解锁（冷网点击不再被丢弃） | `f08d55c` | `17e30e2` | inline script 同步接住手势建 ctx，module 兜底补跑 |
| 3 | 癫痫门柔和出口（.ep-alt → visual-page） | `f08d55c` | — | neon 专属（有意分歧：lofi 是无频闪欢迎门） |
| 4 | 静音态 mic 驱动视觉（带上你自己的 DJ） | `f08d55c` | — | 有意分歧：lofi 静音=mic 聆听+陀螺仪（既有） |
| 5 | SOM 觉醒（_applyDNA/updateDNA，沉睡起步→边界绽放） | `f08d55c` | `17e30e2` | dnaPassed 竞态修成开场叙事 |
| 6 | 微弱空间声像（±0.25 pan cap + closeness 偏置） | `f08d55c` | `17e30e2` | neon=lead/arp 总线；lofi=melody 总线（陀螺仪天然联动） |
| 7 | 长时结构 | `f08d55c` | `17e30e2` | 有意分歧的对偶：neon=DJ-set 宏弧（15–25min warmup→lift→peak→afterglow）；lofi=磁带 A/B 面（7–10min side 折 sig 换歌，宇宙不变） |
| 8 | 数据叙事低语（now-playing 诗句 + #whisper） | `f08d55c` | `17e30e2` | 气质对偶：夜店 MC vs 梦呓；文案禁工程词 |
| 9 | lofi 历史 m2/m9 清零（工具首跑发现的存量问题） | （neon 对应 `25e0222`） | `17e30e2` | 见 §4 移植账本对应行 |

---

## 5b. 悦耳度 pass（2026-07-16，lofi 单侧；owner 反馈"略微刺耳"）

流程：5 视角专业评审（母带/心理声学/lofi 制作人/爵士配器/WebAudio DSP，全 opus）
→ 综合实施 → 2 视角对抗验证（回归猎手 APPROVE + 过度矫正裁判 APPROVE_WITH_TWEAKS）
→ round-2 微调。全程用 `tools/measure-harshness.html`（新增，确定性离线渲染测量）
出 before/after 数字：尖锐度 −17.1..−19.7dB → −20.9..−24.0dB，clicks/min 13–71 → ~0，
RMS ±0.2dB（响度不变）。`_rng` 棘轮 18 不变；harmony/diversity 门全绿。

| # | 改动 | lofi commit | neon 侧评估 |
|---|------|------------|-------------|
| 1 | hat 收带 6.8–9k + 起音 3ms + 降电平（原高通后敞到 Nyquist，5/5 评审头号刺耳源） | 本批 | 有意不移植倾向：trance hat 本来就该亮；若 neon 也收"刺耳"反馈再评 |
| 2 | 母带低通顶棚 7.6–11.2k→6.7–9.4k、hi-shelf −6..−1.5→−8..−3.5@2.8k | 本批 | 有意不移植：体裁频谱倾斜不同（§3） |
| 3 | sidechain duck 瞬时跳变→12ms 连续下坡（每记 kick 一次宽带咔哒） | 本批 | **待评估，优先**：neon 若同样用 `setValueAtTime` 阶跃 duck 则同 bug |
| 4 | 全乐器包络"尾闭"（stop 前 setTargetAtTime(0)；bass 残余曾 ~22%、和弦 ~25%） | 本批 | **待评估，优先**：截断咔哒是引擎通病模式，与体裁无关 |
| 5 | FM 电钢键盘亮度跟随（kbTame，高音自动纯化）+ 全表 idx 调暗 + focus 一次性音收敛 | 本批 | 待评估：neon supersaw 无 FM 结构，但 lead 高音区亮度值得对照检查 |
| 6 | 噪层补 4.2k 低通再进 limiter（原绕过全部暖化链）+ 噪带 2.4k→1.5k 移出耳敏峰 | 本批 | 待评估：查 neon 是否也有绕过母带链的直连支路 |
| 7 | 混响 IR 烘焙时一阶低通调暗（白噪 IR=亮金属尾；ConvolverNode normalize=true，常数增益惰性） | 本批 | 待评估：neon 若同样用白噪 IR 则同理适用 |
| 8 | 噪声 buffer loop 接缝 256 样本交叉淡化（消 2.4s 周期咔哒） | 本批 | **待评估，优先**：同为通病模式 |
| 9 | 军鼓 1.9k→1.5k/起音 6ms、tanh 1.3→1.15+4x 过采样+增益重排、tremolo 减半、答句只落根三五、翻面噪爆 0.5→0.3 | 本批 | 逐项体裁相关，暂不移植 |

round-2 裁定要点（防过度矫正）：暗宇宙 hat 曾被四层衰减叠没 → 低通暗端 6.4k 抬回
6.7k 对齐 hat 高通 + hat 电平微回 0.42→0.45；air 频段占比 −50dB 略暗于 Nujabes 级
参考（−38..−42），属"背景聆听少疲劳"的有意取向，若日后觉得闷，恢复杆=低通顶棚系数
（`pitchN*1800→*2000`）；若噪底觉得"太干净不像黑胶"，恢复杆=crackle 增益 0.45→0.55。

---

## 5c. 自然乐器 ensemble（2026-07-16，双侧同落；owner："增加钢琴、吉他等自然乐器音色"）

流程：2 视角实现前设计评审（lofi 制作人 + trance 制作人，双 SOUND_WITH_CHANGES，11 条修正全采）
→ 实现 → 2 视角对抗验证（lofi APPROVE / neon 抓 1 真回归后修复）。零采样零依赖：吉他=Karplus-Strong
弦模型、钢琴=非谐加法合成（2cos 递推），预渲染 AudioBuffer 按音高缓存（`_applyDNA` 清缓存=身份边界）；
激励读各自既有确定性噪声缓冲 → **零新增 `_rng` 位点**（lofi 18 / neon 5 棘轮均不动）；全部走既有
音高选择路径（子集/纯替换）→ 和声枚举零新增。salt 注册：`_sigMix` 50/51（lofi ensemble）、
52/53（neon 钢琴/pluck）；neon `_h(13)` pluck 微移速（`_h` 注册表已加到源码注释）。

| 侧 | 新配器 | 触发 |
|----|--------|------|
| lofi | 尼龙吉他（暖 KS，ring 1.5s，wow→detune 同磁带摆动）接管旋律（25% 宇宙）或答句（15% "对话"宇宙：乐句 Rhodes、答句吉他） | `ens.mel`，每宇宙/每磁带面重掷 |
| lofi | 毛毡钢琴（8 分音 n^-1.4 + 2.6k 毡阻尼 + 400Hz 软槌噪）接管 comp 敲击（40% 宇宙），走新 pianoBus（吃 duck、绕 tremolo） | `ens.comp` |
| neon | 情绪钢琴（7 分音、tau≤1.8s）breakdown 当家（替换 supersaw，纯音色替换）+ intro 轻弹；音量随 DJ-set 相位收放；polka/hardgroove 不配 | `patch.pianoBrk`（60% 宇宙） |
| neon | KS pluck 琶音变体（ring 0.3s 防 16 分糊、4.5k 静态低通、`_h(13)` 微移速） | `patch.arpPluck`（40% 宇宙） |

验证抓到并修复：polka×钢琴宇宙的 breakdown 曾双双缺席（钢琴不配 polka + supersaw 被让位逻辑压掉）
→ supersaw 让位条件补 `style !== 'polka'`。不变量：lofi 落拍 Rhodes pad / focus 一次性音、neon
supersaw stab/lead/four-on-floor 均原样（身份不换，只加"有些宇宙是原声日"的变化极）。

---

## 5d. 自然乐器二批（2026-07-17，双侧同落；owner：除人声外全部引入）

同 §5c 流程（2 视角实现前设计评审 → 实现 → 2 视角对抗验证双 APPROVE 零 blocker）。物理配方经评审确认
教科书级正确（拇指琴=悬臂梁本征模 1:6.27:17.55，颤音琴=拱形调音条 1:4:10）。零新增 `_rng`（棘轮 18/5 不动）；
新增 salt：lofi 54(贝斯)/55(响指)/56(竖琴)/57(康加+pattern)，neon 58(竖琴)/59(弦乐机)。

| 侧 | 新配器 | 要点 |
|----|--------|------|
| lofi | 拇指琴（10% 旋律） | 悬臂梁三模 + 指甲 tick；孤独长吟 1.3s |
| lofi | 颤音琴（10% 旋律 / 15% comp） | 马达颤 4–6Hz 每宇宙、烘焙进 buffer（绝不 playbackRate 变调）；pianoBus 防双 tremolo |
| lofi | 竖琴滚奏（35% 宇宙） | 和弦边界 +45ms 让和弦先说话；**+24 套用 mel 撞车避让 → 枚举声部严格子集**（verify 逐和弦证明） |
| lofi | 指弹电贝斯（30% 宇宙） | **混合合成**：KS 起音 + 三角波延音——纯 KS 替换实测 RMS −3.7dB（测量抓真回归），混合后 −1.1dB 性格级差异 |
| lofi | 响指 backbeat（25% 宇宙） | 1.7k Q1.5 宽带（评审：Q2.8=合成 ping 且堆回刚腾出的敏感带）；三角体保留 |
| lofi | 康加鬼音（30% 宇宙） | 奇数步 pattern 骑 swing 口袋；少数组合与 kick/fill 重合（verify 枚举确认无害） |
| neon | breakdown 竖琴琶音（40% 宇宙） | 奇数小节与偶数小节钢琴成同和弦 call-response；钢琴宇宙 +12 / 非钢琴 +24（避免同八度堆根音）+ lead 同款 min9 避让；arp 落拍让位防双拨弦 flam |
| neon | string-machine pad（40% 宇宙） | Solina 式：双锯对称 ±4¢ + 每声部反相慢漩涡 LFO 0.6+k·0.12Hz（评审：齐相快颤只是"带颤音的 pad"）+ HP160/LP2200；每声部仍恰好一次 _rngV → 隔离流形状不变 |

不变量照旧：Rhodes 保 lead 明确多数（50%）+ 永远的和弦床；neon supersaw/four-on-floor 不动；
polka/hardgroove 不配抒情乐器（wave-2 dropout 教训已内建到 harpNow 条件，verify 走查全组合无空小节）。

---

## 5e. Web 轻量背景聆听 pass（2026-07-25，lofi 单侧）

从 DataAbyssLofi App 的 2026-07-24 采样实验只取“真实触键增加微观复杂度”这一经验，
没有照搬通用 SampleBank、drum samples 或 warm drone。网页侧用更窄的 purpose-built 切片：

- scheduler 保留 ≤50ms 的普通 RAF 抖动；遇到非有限、明显落后或异常超前的 `nextTime`，
  重基到未来 50ms，长静音、后台冻结、mic 模式恢复时不再补发历史 step 或长期静音。
- 只部署 felt piano C4+C5，两枚 content-addressed AAC/M4A 共 **74,691 bytes（72.9 KiB）**；
  C3 对当前 upper-comp 音域几乎不增加覆盖，却多 43,767 bytes，明确不带。
- 首音永远 procedural；仅约 30% 的 felt-comp universe 在首音 350ms 后按需加载，
  其他 universe 初始额外传输为 0；静音/club mode/后台页也不启动可选 fetch/decode，恢复音乐或回前台才重臂。
  两枚串行 decode、整族 `armed`，只在下一 4-bar 边界变 `active`。
- 真实采样不替换合成毛毡钢琴，只在最低 upper-comp voice 叠一枚低约 9–12dB、
  4.2kHz 低通、短尾的 attack anchor；生产初始调性域穷举保证每套 4 和弦进行至少 2 次可命中。
  任一 fetch/decode/音域失败都保持完整 procedural 主体，Rhodes 落拍床与全部 anti-elevator 宏结构不动。
- 有意不移植：warm drone（低频 masking / elevator-risk 尚未解决）、鼓采样（App oneshot schema
  与 hat 响度问题尚未闭环）、runtime manifest、逐根音 hot switch。

快速门禁：`check-lofi.mjs`、`check-scheduler.mjs`、`check-felt-piano.mjs`；
`stamp-cache.mjs` 自动刷新 `audio.js → app.js → index.html` 两级 content hash，随后用 `--check` fail closed。
`measure-harshness.html&felt=1` 用于与默认 procedural baseline 做当前 HEAD 的离线频谱 A/B；
自动门禁、实际浏览器 decode 和真人长听是三种不同证据，不互相替代。

2026-07-25 本地 in-app browser 最终候选证据：两枚 AAC 均可由 `decodeAudioData` 解码；
felt preset 为 `bank=active / error=null / 16 attack hits`。同一 `bright(cat)` 的
procedural → felt 指标为 RMS `−12.22 → −12.22 dB`、尖锐度 `−23.20 → −23.19 dB`、
频谱质心 `240.1 → 240.2 Hz`、clicks/min `0 → 0`；其余未抽到 felt comp 的三个 preset
保持相同。这个结果证明低电平纹理没有形成可见的频谱/瞬态回退，但仍不等于 Safari 真机或真人长听。

---

### 2026-12-30　双页数据和操作

- 两侧读取相同的四个目录。本次实测 9,277 个点，含 392 条住房样本、984 条工业记录、7,638 条医药记录、258 份猫咪历史档案及 5 家机构。页面按实际载入量显示，某一层不可用时单独说明。
- 工业成熟度与本地化按当前枚举解读。医药营收在同币种中排序。研发投入与收入只有在财年和币种一致时才计算比例。通过 `node demos/visual-page/tools/check-layer-mappings.mjs` 双向核对。
- 两页均可在触屏和键盘上操作图层。隐藏组不再响应拾取。加载失败能重试、返回或直接查看来源。使用现有音频引擎。
- 霓虹渊的主动频闪两次触发至少相隔 420 毫秒，可随系统减少动画偏好调整。此项只检查触发逻辑，未进行整屏闪光测量。

## 6. 同步流程规则

1. **改一侧前**：先读本文件 §2（不变量，不能碰）与 §3（有意分歧，不要误移植）。
2. **改一侧后**：
   - 在 §4（或若属于当前批次则 §5）登记这次改动。
   - 评估是否该移植到另一侧：能移植 → 开一个对应改动并在表里标注双向 commit；
     不移植 → 在"状态"列写明是"有意不移植"还是"待评估"，附一句理由（对齐 §3 的分歧类别，
     或写清楚为什么还没评估）。
   - 不要把这一步拖到"以后有空再补"——账本的价值就在于改完立刻记，账本本身也是
     未来判断"这个特性到底同步过没有"的唯一真源。
3. **改音频引擎（`audio.js` 或 `audio-club.js`）前后必须跑对应回归脚本**：
   ```bash
   # 改 demos/visual-page/audio.js 前后
   node demos/visual-page/tools/check-lofi.mjs
   node demos/visual-page/tools/check-scheduler.mjs
   node demos/visual-page/tools/check-felt-piano.mjs
   node demos/visual-page/tools/stamp-cache.mjs
   node demos/visual-page/tools/stamp-cache.mjs --check

   # 改 demos/neon-abyss/audio-club.js 前后
   node demos/neon-abyss/tools/check-harmony.mjs
   node demos/neon-abyss/tools/check-diversity.mjs
   node demos/neon-abyss/tools/check-rng.mjs
   node demos/neon-abyss/tools/stamp-cache.mjs
   node demos/neon-abyss/tools/stamp-cache.mjs --check
   ```
   任一脚本 `exit 1` = 发现真实回归（和声撞车 / 多样性坍缩 / rng 计数漂移，需人工核对）；
   `exit 2` = 源码漂移导致脚本的规则复刻已经过期，需要先同步脚本里的规则再重跑，
   不能凭旧规则跑出的绿灯下结论。
4. **改 `_sigMix` salt 表前**：`grep -n "_sigMix(" demos/visual-page/audio.js
   demos/neon-abyss/audio-club.js`，确认新用的 salt 整数没有跟已占用的撞号
   （见 §2 不变量 1）。
5. **改 SOM/musicDNA 字段形状前**：视为双侧破坏性变更，两份 `app*.js` 的 feed 逻辑
   和两份引擎的消费逻辑必须一起改，不能只改一侧。
