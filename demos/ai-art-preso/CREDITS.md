# 图版、视频与出处 · Image and film credits

文件名对应 `assets/img/works/` 中的 WebP，省略扩展名。页码从 1 开始，裁切坐标从原图左上角 (0, 0) 起算，单位为像素。原讲稿、工作室试验和第三方案例分别署名。

下列许可仅涵盖注明的材料。代码、模型、论文和示例图可能各有许可。尤其是艺术家项目页、检测与分割样图、纸艺样本、可画海报、官方案例图、广告片、演示视频及选帧，未核实独立的公开再分发许可。对外分发前请逐项确认权利，保留作者、来源、修改说明及适用许可。

The names below refer to WebP files in `assets/img/works/`. Each license applies only to the material identified. Check permissions for images, films and stills separately from software and model licenses. Keep attribution, source links, change notes and applicable licenses with the material.

## 原讲稿 · Lecture archive

[本地提取脚本](tools/extract.mjs)可重做 21 张 PDF 内嵌图和 2 张 PNG 图版。原稿与工作文件保留在 Git 忽略的 `source/` 和 `tmp/` 中。表内页码指原稿，方便从网页课件回查。

| PDF 页 | 图版 | 作品与署名 |
| --- | --- | --- |
| 1 | `studio-cover` | Addin Cui，原讲稿黑白封面底图 |
| 4、5、7、8 | `huizao-p04-studio`、`huizao-p05-months`、`huizao-p07-minutes`、`huizao-p08-full` | 绘造社 Drawing Architecture Studio，2015 年合作项目、新场古镇手绘街区与 2019 年快速试验 |
| 10、20、22 | `deepdream-dog`、`deepdream-swirl`、`cnn-p20-swan`、`cnn-p22-pixels` | 旧稿引用的 DeepDream、天鹅与像素教学图。方法参阅 [Google Inceptionism](https://research.google/blog/inceptionism-going-deeper-into-neural-networks/) |
| 11–13、15–16 | `facade-original`、`sciarc-nst-map`、`sciarc-nst-grid`、`facade-stone`、`facade-carving` | Addin Cui，SCI-Arc，2018。立面摄影、参照与八种表面试验。原稿未逐件列出参考摄影与雕塑作者 |
| 30–32 | `sciarc-p30-content`、`sciarc-p30-style`、`sciarc-p30-out`、`sciarc-p31-content`、`relief-wide`、`sciarc-p31-out`、`tower-source`、`tower-relief`、`tower-transfer` | Addin Cui，SCI-Arc，2018。建筑、浮雕参照与风格迁移结果 |
| 34–35、38 | `sciarc-sr-before`、`sciarc-sr-after`、`sr-idealo-archway`、`sciarc-p38-detail-zoom` | Addin Cui，SCI-Arc，2018。放大前后与原稿红框细节。第 35 页牌楼取自 [idealo 超分示例](https://github.com/idealo/image-super-resolution) |
| 40、43 | `craftsman-p40-pair`、`sciarc-depth-p43-pair` | 工匠线稿未署名，工期为当时的估计。另一图为工作室相对深度试验 |
| 44–47 | `cave-front`、`sciarc-depth-cave`、`cave-shell`、`cave-side` | Addin Cui，SCI-Arc，2018。洞窟与表面试验 |
| 51–54 | `sciarc-p51-panorama`、`sciarc-p52-depth-color`、`sciarc-p53-ue4-fire`、`print-white`、`unreal-still` | 同组全景、深度、Unreal Engine 4 与实体打印 |
| 60–61、75–78 | `aerial-source`、`aerial-paint`、`hall-room`、`photogram-p75-entanglement`、`deep-hallucination-flow`、`hall-middle`、`hall-last` | Addin Cui，[Deep Hallucination](https://www.youtube.com/watch?v=rNTKPqRTXDs) 及相关试验。走廊沿用原稿顺序，未推断帧率 |
| 64、67–68、70–71 | `stereo-p64-vr`、`photogram-sphere`、`scan-front`、`photogram-fail` | 第 67 页的多视点棋子在课件里改用交互 SVG。第 68 页按 (0, 6) 裁出 801 × 884，圆形放大区来自同一张苹果图。第 71 页全幅 2048 × 588 的点云可在远景下方切回。 |
| 102–104 | `kinch-p102-domains`、`kinch-p103-patches`、`kinch-p104-result` | Kinch 提供的卫星地貌与博斯《人间乐园》CycleGAN 试验。结果图经过 AI 修复，处理范围见下文 |
| 109、111、113–115 | `sciarc-3dgan-tower`、`voxels-only`、`sciarc-3dgan-robot-arm`、`sciarc-3dgan-elev`、`timber-open` | Addin Cui & team，SCI-Arc，2019。体素、木塔、机械臂组装与立面 |
| 117–118 | `warhol-banana`、`venice-vqgan-banana` | Andy Warhol 香蕉图像及 Ruy Klein 威尼斯双年展项目（2021） |

木塔实拍 `timber-open` 取自第 115 页 (52, 60) 起 848 × 1232。四立面 `sciarc-3dgan-elev` 取自第 114 页 (54, 242) 起 1992 × 884。制作视频占位底图 `sciarc-3dgan-robot-arm` 取自第 113 页 (0, 0) 起 1300 × 1190。

**教学配图与重绘 · AI-assisted illustrations and remakes.**

- 第 03 页的六幅 `bird-*` 水鸟插画来自同一张 Image 生成的 1536 × 1024 木刻风格图版。每格四边各裁去 2 像素，五张样本缩至 336 × 336，黑天鹅保留 508 × 508。程序使用人工标注的羽色与颈长，比较两条候选规则在已标注样本上的正确数。黑天鹅仅用作新图。
- 第 19 页的 `cloud-detail` 由 Image 参照原讲稿第 71 页的远景重绘。局部形状和点位有变化，点云缺失情况以同页的原始截图为准。

- `brick`、`sprout` 参照 2023 年 PNG 讲稿第 4 页的砌砖与育苗图，分别重制为 1280 × 960 的教学图。
- `kinch-p104-result` 参照 PDF 第 104 页结果拼贴，去掉带数字 16 的白色圆圈并补绘被遮挡的纹理，课件图为 1280 × 953。重制可能影响其他局部纹理，研究原始生成细节时请以原稿为准。

**历史裁片 · Reproducing the crops.** 三张母版可从 Git 提交 `cd971887d5d79a453a1068f52d04df7f47f9cc16` 的 `demos/ai-art-preso/assets/img/works/` 取回。以下操作在 FFmpeg 解码为 RGB24 后完成，坐标对应母版像素，保留原分辨率。

- PDF 31 的 `sciarc-p31-style.webp` 逆时针旋转 90°，得到 `relief-wide`（650 × 406），无损编码。
- PDF 54 的 `sciarc-vr-print-pair.webp`（1360 × 765）从 (0, 0) 取 680 × 765 的 `print-white`，从 (680, 191) 取 680 × 383 的 `unreal-still`，去掉虚拟场景上下黑边。两图使用精确裁切和无损编码。
- PDF 111 的 `sciarc-3dgan-voxels.webp`（1360 × 797）从 (0, 0) 取 1058 × 797 的 `voxels-only`，移去最右侧重复实物，保留全部体素。使用 `cwebp -m 6 -sharp_yuv -q 96`。

**PNG 讲稿 · 2023.** 原图均为 1600 × 900。

- 第 9 页展示 [Cai Studio / E.I. Art 的 cAI™ 工作流程](https://caiguoqiang.com/projects/projects-2023/)。从 (829, 0) 整条裁出原稿右侧的 289 × 900 像素图带，逆时针旋转 90°，无损保存为 `cai-strip`（900 × 289）。保留原图内的画面比例和分隔。图带上下的八步中英文标注依据原稿右侧流程改写。
- 第 28 页的 `blocks-proposal` 为木块起点，取自 (604, 284) 起 256 × 228 的图像区域。另两张 `remake-a` 和 `remake-b` 为依据同页曲面小样重制的 1254 × 1254 教学图。木纹、接缝及局部轮廓有变化。

## 手写数字 · GAN classroom study

- `digit-0`、`digit-1`、`digit-3` 分别来自 [Keras 提供的 MNIST](https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz) 测试集索引 61、134、110，均为 28 × 28。参见 [MNIST 数据说明](https://keras.io/api/datasets/mnist/)。
- `digit-2` 取自 [TensorFlow 的 DCGAN 教程](https://www.tensorflow.org/tutorials/generative/dcgan)所附[训练动画](https://tensorflow.org/images/gan/dcgan.gif)最后一帧首行第二格，按面积采样为 28 × 28。`gan-draft-0` 至 `gan-draft-5` 为动图的第 1、5、9、14、19、25 帧，原始 4 × 4 排列，裁去外白边。序号是动图里的位置。课堂投票仅演示判别任务，不更新网络。2014 是 [GAN 原论文](https://arxiv.org/abs/1406.2661)年份，练字图采用后来的 DCGAN 教程。

## 档案与装置 · Archives and installations

**Refik Anadol.** [Archive Dreaming](https://refikanadol.com/works/archive-dreaming/)（2017）项目页的[第 5 图](https://refikanadol.com/wp-content/uploads/2018/03/Portraits-from-Archive-2400x1350.jpg)与[第 6 图](https://refikanadol.com/wp-content/uploads/2018/03/Hallucinations-01.png)分别是 SALT Research 的档案肖像 `refik-archive` 和 DCGAN 的假想文献 `refik-dcgan`。两组材料没有一一对应关系。两图均全幅缩至 1600 像素宽。

以下四张展场照片均 © Refik Anadol，经 Wikimedia Commons 提供。原图及课件 WebP 均采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，保留全幅，调整尺寸及格式。展墙按屏幕比例居中或偏移裁显，点击可查看全幅。

| 图版 | 展览与摄影来源 | 放映尺寸 |
| --- | --- | --- |
| `refik-2017` | [Archive Dreaming](https://commons.wikimedia.org/wiki/File:Archive_Dreaming_by_Refik_Anadol.jpg)，SALT Galata，2017 | 640 × 360 |
| `refik-wdch` | [WDCH Dreams](https://commons.wikimedia.org/wiki/File:WDCH_Dreams_by_Refik_Anadol.jpg)，[迪士尼音乐厅外墙投影](https://refikanadol.com/works/wdch-dreams/)，洛杉矶，2018 | 1440 × 961 |
| `refik-2019` | [Machine Hallucination](https://commons.wikimedia.org/wiki/File:Machine_Hallucinations-Artechouse_NYC_by_Refik_Anadol.jpg)，ARTECHOUSE NYC，2019 | 1440 × 810 |
| `motion-gallery-unsupervised` | [Unsupervised](https://commons.wikimedia.org/wiki/File:Unsupervised_by_Refik_Anadol.jpg)，[MoMA](https://www.moma.org/calendar/exhibitions/5535)，2022 | 1440 × 760 |

**Refik Anadol Studio，2024**。[Large Nature Model — Living Art](https://refikanadol.com/works/large-nature-model-living-art/)，NVIDIA GTC。图版 `refik-nature` 取自作者官网的[舞台现场](https://refikanadol.com/wp-content/uploads/2024/06/GTC-2024-01-1-2400x1347.jpeg)，全幅缩至 1500 × 842。未核实独立公开再分发许可。

## 图像实验 · Image studies

- **Andrew Brock、Jeff Donahue、Karen Simonyan，2018**。[BigGAN 首稿第 12 页图 6](https://arxiv.org/pdf/1809.11096v1#page=12)。`biggan-sample` 是首排第二张红蘑菇。取出 PDF 对象 453 的 514 × 514 JPEG，四边各裁去 1 像素排版黑边，按原始生成分辨率 512 × 512 无损转码。课堂中的低分辨率对照由同一幅图降采样得到。训练时的内存限制见[表 6](https://arxiv.org/pdf/1809.11096v1#page=18)。
- **CompVis，2022**。[Stable Diffusion img2img](https://github.com/CompVis/stable-diffusion/tree/21f890f9da3cfbeaba8e2ac3c425ee9e998d5229/assets/stable-samples/img2img) 的 `case-sd-sketch`、`case-sd-a`、`case-sd-b` 依次取自 sketch-mountains-input、mountains-2 和 mountains-3，全幅转码。[示例命令](https://github.com/CompVis/stable-diffusion#image-modification-with-stable-diffusion)设定 strength 0.8。
- **Lvmin Zhang、Anyi Rao、Maneesh Agrawala，2023**。[ControlNet 涂鸦示例](https://github.com/lllyasviel/ControlNet/blob/ed85cd1e25a5ed592f7d8178495b4483de0331bf/github_page/p8.png)。`case-control-sketch`、`case-control-a`、`case-control-b`、`case-control-c` 分别从 (780, 65)、(1147, 65)、(1147, 432)、(780, 799) 取 356 × 356 的线稿与三张热气球。
- **Qwen Team，2025**。[Qwen-Image-Edit](https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md) 的[海报对照](https://qianwen-res.oss-cn-beijing.aliyuncs.com/Qwen-Image/edit_en/%E5%B9%BB%E7%81%AF%E7%89%8717.JPG)。`case-edit-original`、`case-edit-title` 从 (32, 209)、(340, 209) 各取 294 × 416，保留 Canva 可画署名。

## 检测与分割 · Detection and segmentation

- **Joseph Redmon 等，2015**。[YOLO 预印本图 6](https://arxiv.org/pdf/1506.02640#page=8)。`recognition-munch` 是蒙克《呐喊》中的人物，`recognition-flight` 是把腾空的人误判成飞机的例子。分别从论文第 8 页内嵌拼图的 (16, 12)、(422, 490) 取 606 × 458 和 798 × 452，保留原有检测框与标签。
- **Kaiming He 等，2017**。[Mask R-CNN 图 2](https://arxiv.org/pdf/1703.06870#page=2)。`recognition-people` 和 `recognition-table` 分别是 COCO 测试示例的首排第二张、第二排第四张。论文第 2 页按长边 3900 像素渲染，再从 (858, 358)、(2075, 816) 分别取 586 × 440、608 × 440，保留原有实例蒙版、边框与标签。
- **Kirillov 等，Meta AI，2023**。[Segment Anything 示例](https://github.com/facebookresearch/segment-anything/blob/dca509fe793f601edb92606367a655c15ac00fdf/notebooks/automatic_mask_generator_example.ipynb)。`case-sam-photo`、`case-sam-masks` 取自笔记本中 cells[13] 和 cells[22] 的首张已有输出，均从 (10, 10) 取 1550 × 1034，去除白边。

## LoRA 训练与使用 · Training and applying LoRAs

- **Ally Nicoll，Runware，2026 年 8 月 3 日**。[纸艺 LoRA 对照与数据集](https://runware.ai/blog/introducing-style-lora-training)。`lora-papercraft-*` 的十二张样本取自文中选图一节，2048 × 2048 缩至 540 × 540。示例图注为课程自拟。三张 `lora-tiger-*` 为 Qwen-Image 上的[底模](https://website.runware.ai/images/blog/introducing-style-lora-training/introducing-style-lora-training-qwen-no-lora.jpg)、[300 步版](https://website.runware.ai/images/blog/introducing-style-lora-training/introducing-style-lora-training-qwen-300-steps.jpg)和 [600 步版](https://website.runware.ai/images/blog/introducing-style-lora-training/introducing-style-lora-training-qwen-600-steps.jpg)，均保留 1024 × 1024 全幅。作者记录了相同的提示词、触发词 papercraft 和随机种子，未提供完整提示或种子值。页面切换的是已发布的结果。图像 LoRA 的早期实践见下一条。
- 关于作品挑选、后训练与加载，参考 [Alvdansen 的艺术家教程](https://huggingface.co/blog/alvdansen/training-lora-m3lt)、[Diffusers 的 LoRA 文档](https://huggingface.co/docs/diffusers/training/lora)与 [ComfyUI 的加载示例](https://docs.comfy.org/tutorials/basic/lora)。
- **Simo Ryu，2022**。[LoRA 插画实验](https://github.com/cloneofsimo/lora/tree/d84074b3e3496f1cfa8a3f49b8b9972ef463b483)的[原始记录](https://github.com/cloneofsimo/lora/blob/d84074b3e3496f1cfa8a3f49b8b9972ef463b483/scripts/make_alpha_gifs.ipynb)固定 Stable Diffusion 2 Base、盆花提示和随机种子 1。图版 `lora-flower-0`、`lora-flower-20`、`lora-flower-40`、`lora-flower-60`、`lora-flower-80` 选自[原动图](https://github.com/cloneofsimo/lora/blob/d84074b3e3496f1cfa8a3f49b8b9972ef463b483/contents/alpha_scale.gif)的第 0、10、20、30、40 帧，强度依次为 0、0.2、0.4、0.6、0.8。动图末帧的强度只有 0.96，故 `lora-flower-100` 取自实验记录里强度 1.0、种子 1 的 PNG 输出。六图均以 512 × 512 全幅转码。仓库附 [Apache 2.0 许可](https://github.com/cloneofsimo/lora/blob/d84074b3e3496f1cfa8a3f49b8b9972ef463b483/LICENSE)，未核实示例图独立再分发许可。

## 测绘、三维与建模 · Surveying and 3D modeling

**Marco Medici、Giulio Perda、Andrea Sterpin、Elisa Mariarosaria Farella、Stefano Settimo、Fabio Remondino，2024**。[罗马 Santa Maria di Loreto 教堂测绘研究](https://doi.org/10.5194/isprs-archives-XLVIII-2-2024-249-2024)，[图 3，第 251 页](https://isprs-archives.copernicus.org/articles/XLVIII-2-2024/249/2024/isprs-archives-XLVIII-2-2024-249-2024.pdf#page=3)。© Medici et al.，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。两张图均从 PDF 提取，按原尺寸合并配套透明通道，无损转码。

- `survey-leica` 对应图 3c，320 × 331。56 个站位的地面激光扫描点云，按回波强度着色。使用的设备包括 Leica P40。
- `survey-agisoft` 对应图 3b，448 × 465。Agisoft Metashape 用 711 张地面照片和 3943 张航拍照片重建彩色稠密点云。

**Dmitry Tochilkin 等，TripoSR，2024**。[图 1](https://arxiv.org/pdf/2403.02151#page=1)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。`space-alt-chair-input`、`space-alt-chair-1`、`space-alt-chair-2`、`space-alt-chair-3` 分别使用 PDF 第 1 页的图像与蒙版 038/039、022/023、024/025、060/061（pdfimages 从 0 编号），合并透明度后转为白底，均为 512 × 512。后三张是单张输入推断出的网格视角。

**Thomas Ricouard，OpenAI Developers，2026-09-04**。[Architectural visualization with Astra](https://developers.openai.com/blog/architectural-visualization-with-astra) 中的 Solace Garden House。模型由 Astra 在 Codex 中使用 Blender Python 接口搭建。下列各图均来自原文，保留完整画幅。课件中的流程图根据作者描述改绘。

| 图版 | 对应原图 | 处理 |
| --- | --- | --- |
| `astra-plan` | [概念平面图](https://cdn.openai.com/devhub/blog/architectural-visualization/garden-house-concept-plan-36481903216b.webp) | 缩至 1080 × 1051 |
| `astra-model` | [隐藏屋顶和材质的模型检查视图](https://cdn.openai.com/devhub/blog/architectural-visualization/garden-house-solid-cutaway-bc0ed029bcfb.webp) | 原图，1599 × 1066 |
| `astra-room` | [客厅与家具](https://cdn.openai.com/devhub/blog/architectural-visualization/garden-house-living-room-1c0e7ed4fa8f.webp) | 原图，1599 × 1066 |
| `astra-finish` | [增加生活细节后的客厅](https://cdn.openai.com/devhub/blog/architectural-visualization/atelier-living-library-887b57a4de62.webp) | 原图，1600 × 900 |

## 课堂视频与海报 · Classroom films and posters

五段课堂视频保存在本机 `tmp/class-media/`，不纳入 Git。文件名为海报名去掉 `film-` 前缀再加 `.mp4`。下表时间均按课堂副本的起点计秒。海报按原比例缩至不超过 1280 像素宽，保留完整画面及演示标记。公开出处链接供回看，未核实影片、音轨或海报的独立再分发许可。

| 海报 | 原片、演示与出处 | 本地处理 | 时长（秒） | 取帧（秒） |
| --- | --- | --- | ---: | ---: |
| `film-coke` | Coca-Cola，[Masterpiece](https://www.coca-colacompany.com/media-center/coca-cola-launches-masterpiece-campaign)，2023。[品牌影片](https://www.youtube.com/watch?v=VGa1imApfdg) | [Yessian 展示版](https://www.yessian.com/commercials?play=masterpiece)，原音画封装为 MP4 | 112.256 | 81.762 |
| `film-sora` | OpenAI，[Sora · Tokyo Walk](https://openai.com/index/sora/)，2024 | 东京街头，无声全片 | 59.967 | 5.50 |
| `film-genie3` | Google DeepMind，[Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/)，2025 | [滚筒刷墙](https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/media/genie_environmental_consistency_1_iNVUBuv.mp4)，无声全片 | 51.917 | 10.50 |
| `film-genie4` | Google DeepMind，[Genie 4](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/)，2026 | [摩托车双人对话](https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/MiidpBWn_XH7Tf66/wm_genie4_demo_motorcycle_hero_UI_with_disclaimer_16x9_final.webm)，全片转 H.264，Opus 转 AAC | 30.500 | 10.50 |
| `film-atlas` | World Labs，[Atlas · Fantasy Garden](https://worldlabs.ai/blog/atlas#explicit-3d-outputs)，2026 | [庭院漫游](https://wlt-ai-cdn.art/atlas/assets-0831/3d-outputs/optimized/ba33.webm)，无声全片转 H.264 | 41.792 | 37.50 |

### 可口可乐广告的 AI 片段 · AI-assisted shots in Masterpiece

课堂版设 15 个回看位置，其中三个 AI 标记对应两段有制作访谈支持的画面。时间取自本地放映版，略早于关键动作。

- **00:55.5、00:58**。人物跌入另一幅画时用 Stable Diffusion 做转场，梵高卧室的画面又经调整。制作团队在 [D&AD 访谈](https://www.dandad.org/work/annual-2023/behind-the-work/how-to-stop-worrying-and-learn-to-love-ai-according-to-the-team-behind-coca-colas-masterpiece)中讲述了这段试验。
- **01:19.4**。Stefania Tejada 画中的人物悬空时，团队在投射的手绘脸部上叠加 Stable Diffusion 生成的油画质感。视效总监 Ryan Knowles 在 [Digiday 访谈](https://digiday.com/future-of-tv/future-of-tv-briefing-how-generative-ai-tools-are-speeding-up-video-production-processes/)中分别说明了跌入转场和脸部特写的做法。

Knowles 估计约六到八成画中段落有过 AI 参与。这个比例按段落估算，无法换算为全片的时长占比。未查到逐镜头制作清单，其他跳点仅供比较画风。另见 [Electric Theatre Collective 制作花絮](https://electrictheatre.com/work/the-coca-cola-company-the-making-of-masterpiece)。

### 逐帧观察 · Selected frames

- [OpenAI，Sora · Tokyo Walk](https://openai.com/index/sora/)（2024）的 30 fps 课堂视频，原片 1920 × 1080。六帧用相同窗口截取左后方斑马线上的行人，自 (234, 384) 起 480 × 314，间隔不等。另两帧在切换景别前后取红衣局部，以便按领口高度比较。保留原片细节，无生成式修补。课堂黄框为独立 SVG 标注，可关闭。帧号从 0 开始，播放器计数从 1 开始。

| 图版 | 原帧号 | 原片秒数 | 截取窗口 |
|---|---:|---:|---|
| `motion-sora-1` | 384 | 12.800 | 480 × 314 |
| `motion-sora-2` | 391 | 13.033 | 480 × 314 |
| `motion-sora-3` | 394 | 13.133 | 480 × 314 |
| `motion-sora-4` | 396 | 13.200 | 480 × 314 |
| `motion-sora-5` | 399 | 13.300 | 480 × 314 |
| `motion-sora-6` | 411 | 13.700 | 480 × 314 |
| `motion-sora-shirt-1` | 1080 | 36.000 | (714, 198) 起 400 × 300 |
| `motion-sora-shirt-2` | 1596 | 53.200 | (784, 254) 起 1096 × 822 |

- Robbyant / Reactor 的 [LingBot-World 初版演示](https://github.com/Robbyant/lingbot-world#direct-feed-showcase)（2026）取自[官方录屏](https://github.com/user-attachments/assets/e9e93714-3309-4916-b8e6-f2a7a2162d32)中间隔不等的六帧，展示海湾光线变化，与课程中的时装秀项目分开标注。原片选帧保留完整画面，缩至 960 × 540。另有 `bay-1` 至 `bay-6`，由 Image 参照同一时刻重绘为无界面的教学配图，1280 × 720。纹理、船只和人物细节可能有变化。观察模型表现以原录屏为准。

| LingBot-World | 原帧号 | 原录屏秒数 |
| --- | ---: | ---: |
| `motion-lingbot-1` | 12 | 0.50 |
| `motion-lingbot-2` | 55 | 2.50 |
| `motion-lingbot-3` | 105 | 4.50 |
| `motion-lingbot-4` | 127 | 5.52 |
| `motion-lingbot-5` | 149 | 6.54 |
| `motion-lingbot-6` | 196 | 8.53 |
