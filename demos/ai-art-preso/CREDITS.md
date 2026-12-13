# 图版、视频与出处 · Image and film credits

文件名对应 `assets/img/works/` 中的 WebP，省略扩展名。页码从 1 开始，裁切坐标从原图左上角 (0, 0) 起算，单位为像素。原讲稿、工作室试验和第三方案例分别署名。

下列许可仅涵盖注明的材料。代码、模型、论文和示例图可能各有许可。尤其是艺术家项目页、Huggy 插画、可画海报、广告片、演示视频及选帧，未核实独立的公开再分发许可。对外分发前请逐项确认权利，保留作者、来源、修改说明及适用许可。

The names below refer to WebP files in `assets/img/works/`. Each license applies only to the material identified. Check permissions for images, films and stills separately from software and model licenses. Keep attribution, source links, change notes and applicable licenses with the material.

## 原讲稿 · Lecture archive

[本地提取脚本](tools/extract.mjs)可重做 17 张 PDF 内嵌图和 6 张 PNG 图版。原稿与工作文件保留在 Git 忽略的 `source/` 和 `tmp/` 中。表内页码指原稿，方便从网页课件回查。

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
| 64、67–68、70–71 | `stereo-p64-vr`、`stereo-p67-continuous`、`photogram-sphere`、`scan-front`、`photogram-fail` | 原讲稿的双目、视点分布及摄影测量示例 |
| 91–92 | `biggan-p91`、`biggan-p92-morph` | [Brock 等，BigGAN](https://arxiv.org/abs/1809.11096) 样本与类别插值教学图 |
| 102–104 | `kinch-p102-domains`、`kinch-p103-patches`、`kinch-p104-result` | Kinch 提供的卫星地貌与博斯《人间乐园》CycleGAN 试验 |
| 109、111、113–115 | `sciarc-3dgan-tower`、`voxels-only`、`sciarc-3dgan-robot-arm`、`sciarc-3dgan-elev`、`timber-open` | Addin Cui & team，SCI-Arc，2019。体素、木塔、机械臂组装与立面 |
| 117–118、120 | `warhol-banana`、`venice-vqgan-banana`、`instant-ngp-2022` | Andy Warhol 香蕉图像、Ruy Klein 威尼斯双年展项目（2021）及 Addin Cui 的 Instant-NGP 试验（2022） |

**历史裁片 · Reproducing the crops.** 以下三张母版可从 Git 提交 `cd971887d5d79a453a1068f52d04df7f47f9cc16` 的 `demos/ai-art-preso/assets/img/works/` 取回。以下操作在 FFmpeg 解码为 RGB24 后完成，坐标对应母版像素，保留原分辨率。

- PDF 31 的 `sciarc-p31-style.webp` 逆时针旋转 90°，得到 `relief-wide`（650 × 406），无损编码。
- PDF 54 的 `sciarc-vr-print-pair.webp`（1360 × 765）从 (0, 0) 取 680 × 765 的 `print-white`，从 (680, 191) 取 680 × 383 的 `unreal-still`，去掉虚拟场景上下黑边。两图使用精确裁切和无损编码。
- PDF 111 的 `sciarc-3dgan-voxels.webp`（1360 × 797）从 (0, 0) 取 1058 × 797 的 `voxels-only`，移去最右侧重复实物，保留全部体素。使用 `cwebp -m 6 -sharp_yuv -q 96`。

**PNG 讲稿 · 2023.** 原图均为 1600 × 900。下列图版由脚本直接提取。

- 第 4 页的 `brick` 和 `sprout` 为砌砖与育苗局部。第 9 页的 `cai-workflow` 为 [Cai Studio / E.I. Art 的 cAI™](https://caiguoqiang.com/projects/projects-2023/) 流程整页，保留三栏与回箭头。脚本仅对这张核过内容的页面做全幅转码。
- 第 28 页的 `blocks-proposal`、`blocks-variation`、`blocks-curve` 只取木块图像区域。课堂另备 `remake-a` 和 `remake-b`，依次依据两个原始小样重制。两张 1254 × 1254 的教学图均全幅转码，木纹、接缝及部分轮廓有变化。历史试验以原始小样为准。

## 档案与装置 · Archives and installations

**Refik Anadol.** [Archive Dreaming](https://refikanadol.com/works/archive-dreaming/)（2017）项目页的[第 5 图](https://refikanadol.com/wp-content/uploads/2018/03/Portraits-from-Archive-2400x1350.jpg)与[第 6 图](https://refikanadol.com/wp-content/uploads/2018/03/Hallucinations-01.png)分别是 SALT Research 的档案肖像 `refik-archive` 和 DCGAN 的假想文献 `refik-dcgan`。两组材料没有一一对应关系。两图均全幅缩至 1600 像素宽。

以下三张展场照片均 © Refik Anadol，经 Wikimedia Commons 提供。原图及课件 WebP 均采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，保留全幅，只调整尺寸及格式。

| 图版 | 展览与摄影来源 | 放映尺寸 |
| --- | --- | --- |
| `refik-2017` | [Archive Dreaming](https://commons.wikimedia.org/wiki/File:Archive_Dreaming_by_Refik_Anadol.jpg)，SALT Galata，2017 | 640 × 360 |
| `refik-2019` | [Machine Hallucination](https://commons.wikimedia.org/wiki/File:Machine_Hallucinations-Artechouse_NYC_by_Refik_Anadol.jpg)，ARTECHOUSE NYC，2019 | 1600 × 900 |
| `motion-gallery-unsupervised` | [Unsupervised](https://commons.wikimedia.org/wiki/File:Unsupervised_by_Refik_Anadol.jpg)，[MoMA](https://www.moma.org/calendar/exhibitions/5535)，2022 | 2048 × 1080 |

**Gerry Li.** [Generated Memories – Hong Kong，CVPR Art 2026](https://www.thecvf-art.com/project.php?artist=gerry-li&id=955&year=2026)。`gs-studio` 为[幕后制作](https://www.thecvf-art.com/images/2026/gerry-li/art_6a0e6430ab746.jpg)，`gs-install` 为 [360° LED 装置现场](https://www.thecvf-art.com/images/2026/gerry-li/art_6a0e625df147c.jpg)。两张均为原尺寸全幅转码。

## 图像实验 · Image studies

- **CompVis，2022**。[Stable Diffusion img2img](https://github.com/CompVis/stable-diffusion/tree/21f890f9da3cfbeaba8e2ac3c425ee9e998d5229/assets/stable-samples/img2img) 的 `case-sd-sketch`、`case-sd-a`、`case-sd-b` 依次取自 sketch-mountains-input、mountains-2 和 mountains-3，全幅转码。[示例命令](https://github.com/CompVis/stable-diffusion#image-modification-with-stable-diffusion)设定 strength 0.8。
- **Lvmin Zhang、Anyi Rao、Maneesh Agrawala，2023**。[ControlNet 涂鸦示例](https://github.com/lllyasviel/ControlNet/blob/ed85cd1e25a5ed592f7d8178495b4483de0331bf/github_page/p8.png)。`case-control-sketch`、`case-control-a`、`case-control-b`、`case-control-c` 分别从 (780, 65)、(1147, 65)、(1147, 432)、(780, 799) 取 356 × 356 的线稿与三张热气球。
- **Kirillov 等，Meta AI，2023**。[Segment Anything 示例](https://github.com/facebookresearch/segment-anything/blob/dca509fe793f601edb92606367a655c15ac00fdf/notebooks/automatic_mask_generator_example.ipynb)。`case-sam-photo`、`case-sam-masks` 取自笔记本中 cells[13] 和 cells[22] 的首张已有输出，均从 (10, 10) 取 1550 × 1034，去除白边。
- **Linoy Tsaban 和 Apolinário，Hugging Face，2024**。[SDXL DreamBooth LoRA 实验](https://huggingface.co/blog/sdxl_lora_advanced_script#experiments-settings-and-results)。Chunte-Lee 绘制 Huggy。`lora-train` 保留[三张原画及图注](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/huggy_dataset_example.png)。`lora-paris-a`、`lora-paris-b` 从[同一提示的两种训练配置](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/adamw_prodigy_comparsion_huggy.png)的 (17, 144)、(557, 144) 各取 512 × 512，依次为 Prodigy、AdamW。`lora-guitar` 从[另一组实验](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/snr_comparison_huggy_s0s1.png)的 (456, 166) 取 512 × 512。四张均无损转码。
- **Qwen Team，2025**。[Qwen-Image-Edit](https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md) 的[海报对照](https://qianwen-res.oss-cn-beijing.aliyuncs.com/Qwen-Image/edit_en/%E5%B9%BB%E7%81%AF%E7%89%8717.JPG)。`case-edit-original`、`case-edit-title` 从 (32, 209)、(340, 209) 各取 294 × 416，保留 Canva 可画署名。

## 空间与特征 · 3D and feature visualization

- **Dmitry Tochilkin 等，TripoSR，2024**。[图 1](https://arxiv.org/pdf/2403.02151#page=1)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。`space-alt-chair-input`、`space-alt-chair-1`、`space-alt-chair-2`、`space-alt-chair-3` 分别使用 PDF 第 1 页的图像与蒙版 038/039、022/023、024/025、060/061（pdfimages 从 0 编号），合并透明度后转为白底，均为 512 × 512。后三张是单张输入推断出的网格视角。
- **Assran 等，V-JEPA 2-AC，2025**。[图 10](https://arxiv.org/html/2506.09985v1#S4.F10)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。`jepa-cup` 使用[机械臂搬运粉杯的实拍序列](https://arxiv.org/html/2506.09985v1/assets/mido/traj-pnp-0.jpg)，保留全部八帧，整体缩至 2880 × 354。
- **Mur-Labadia 等，V-JEPA 2.1，2026**。[图 1](https://arxiv.org/html/2603.14482v1#S0.F1)，论文采用 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)。`jepa-color` 来自 [Meta FAIR 仓库](https://github.com/facebookresearch/vjepa2#v-jepa-21-pre-training)的[完整对照图](https://raw.githubusercontent.com/facebookresearch/vjepa2/main/assets/teaser_screenshot_5dice.png)，仅缩至 1764 × 714 并转码。三行依次是输入、V-JEPA 2 和 2.1 的 PCA 特征着色。未见独立的单图授权，使用时请留意非商业及禁止演绎条款。

## 课堂视频与海报 · Classroom films and posters

六段课堂视频保存在本机 `tmp/class-media/`，不纳入 Git。文件名为海报名去掉 `film-` 前缀再加 `.mp4`。下表时间均按课堂副本的起点计秒。海报按原比例缩至不超过 1280 像素宽，保留完整画面及演示标记。公开出处链接供回看，未核实影片、音轨或海报的独立再分发许可。

| 海报 | 原片、演示与出处 | 本地处理 | 时长（秒） | 取帧（秒） |
| --- | --- | --- | ---: | ---: |
| `film-coke` | Coca-Cola，[Masterpiece](https://www.coca-colacompany.com/media-center/coca-cola-launches-masterpiece-campaign)，2023。[品牌影片](https://www.youtube.com/watch?v=VGa1imApfdg) | [Yessian 展示版](https://www.yessian.com/commercials?play=masterpiece)，原音画封装为 MP4 | 112.256 | 81.762 |
| `film-sora` | OpenAI，[Sora · Tokyo Walk](https://openai.com/index/sora/)，2024 | 东京街头，无声全片 | 59.967 | 5.50 |
| `film-wan` | Wan-Video，[Wan2.1 · Broken Sculpture](https://github.com/Wan-Video/Wan2.1#video-demos)，2025 | [原片](https://github.com/user-attachments/assets/4aca6063-60bf-4953-bfb7-e265053f49ef)取 31.88 秒至 33.04 秒前，原速、带声音，海报对应原片 32.96 秒 | 1.160 | 1.08 |
| `film-genie3` | Google DeepMind，[Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/)，2025 | [滚筒刷墙](https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/media/genie_environmental_consistency_1_iNVUBuv.mp4)，无声全片 | 51.917 | 10.50 |
| `film-genie4` | Google DeepMind，[Genie 4](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/)，2026 | [摩托车双人对话](https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/MiidpBWn_XH7Tf66/wm_genie4_demo_motorcycle_hero_UI_with_disclaimer_16x9_final.webm)，全片转 H.264，Opus 转 AAC | 30.500 | 10.50 |
| `film-atlas` | World Labs，[Atlas · Fantasy Garden](https://worldlabs.ai/blog/atlas#explicit-3d-outputs)，2026 | [庭院漫游](https://wlt-ai-cdn.art/atlas/assets-0831/3d-outputs/optimized/ba33.webm)，无声全片转 H.264 | 41.792 | 37.50 |

**逐帧观察 · Selected frames.** 两组都保留原画幅，帧号从 0 开始。Wan2.1 课堂短片保留原片第 797–825 帧，25 fps。Robbyant / Reactor 的 [LingBot-World 初版演示](https://github.com/Robbyant/lingbot-world#direct-feed-showcase)（2026）仅取[原录屏](https://github.com/user-attachments/assets/e9e93714-3309-4916-b8e6-f2a7a2162d32)中间隔不等的六帧。

| Wan2.1 | 原片（秒） | 课堂短片（秒） | LingBot-World | 原录屏帧号 | 原录屏（秒） |
| --- | ---: | ---: | --- | ---: | ---: |
| `motion-wan-1` | 32.36 | 0.48 | `motion-lingbot-1` | 12 | 0.50 |
| `motion-wan-2` | 32.48 | 0.60 | `motion-lingbot-2` | 55 | 2.50 |
| `motion-wan-3` | 32.60 | 0.72 | `motion-lingbot-3` | 105 | 4.50 |
| `motion-wan-4` | 32.72 | 0.84 | `motion-lingbot-4` | 127 | 5.52 |
| `motion-wan-5` | 32.84 | 0.96 | `motion-lingbot-5` | 149 | 6.54 |
| `motion-wan-6` | 32.96 | 1.08 | `motion-lingbot-6` | 196 | 8.53 |
