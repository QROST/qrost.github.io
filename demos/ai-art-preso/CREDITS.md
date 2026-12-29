# 图版、视频与出处 · Image and film credits

图版名对应 `assets/img/works/` 中的 WebP，省略扩展名。课件内置的七段 MP4 位于 `assets/media/`。页码从 1 开始，裁切坐标从原图左上角 (0, 0) 起算，单位为像素。原讲稿、工作室试验和第三方案例分别署名。

下列许可仅涵盖注明的材料。代码、模型、论文和示例图可能各有许可。尤其是艺术家项目页、检测与分割样图、可画海报、官方案例图、广告片、演示视频及选帧，未核实独立的公开再分发许可。对外分发前请逐项确认权利，保留作者、来源、修改说明及适用许可。

The names below refer to WebP files in `assets/img/works/`. Each license applies only to the material identified. Check permissions for images, films and stills separately from software and model licenses. Keep attribution, source links, change notes and applicable licenses with the material.

## 原讲稿 · Lecture archive

本地提取脚本 `tools/extract.mjs` 可重做 19 张 PDF 内嵌图和 3 张 PNG 图版。原稿与工作文件保留在 Git 忽略的 `source/` 和 `tmp/` 中。表内页码指原稿，方便从网页课件回查。

| PDF 页 | 图版 | 作品与署名 |
| --- | --- | --- |
| 1 | `studio-cover` | Addin Cui，原讲稿黑白封面底图 |
| 4、5、7、8 | `zhang-yonghe`、`wudaoying`、`huizao-p05-months`、`huizao-p07-minutes`、`xinchang-satellite`、`xinchang-test` | 绘造社 Drawing Architecture Studio。《绘访张永和》及五道营胡同店面照分别取自原稿两张独立嵌图。新场古镇采用绘造社的图绘作风格参考，Google 卫星图作内容底图。拉帘使用归档的底图和 Addin Cui 的 CNN 风格迁移结果，两图按街区边界对齐。 |
| 10、20、22 | `deepdream-dog`、`deepdream-swirl`、`cnn-p20-swan`、`cnn-p22-pixels` | 旧稿引用的 DeepDream、天鹅与像素教学图。方法参阅 [Google Inceptionism](https://research.google/blog/inceptionism-going-deeper-into-neural-networks/) |
| 11–13、15–16 | `facade-original`、`sciarc-nst-map`、`sciarc-nst-grid`、`facade-stone`、`facade-carving` | Addin Cui，SCI-Arc，2018。立面摄影、参照与八种表面试验。原稿未逐件列出参考摄影与雕塑作者 |
| 30–32 | `sciarc-p30-content`、`sciarc-p30-style`、`sciarc-p30-out`、`sciarc-p31-content`、`relief-wide`、`sciarc-p31-out`、`tower-source`、`tower-relief`、`tower-transfer` | Addin Cui，SCI-Arc，2018。建筑、浮雕参照与风格迁移结果 |
| 34–35 | `sciarc-sr-before`、`sciarc-sr-after` | Addin Cui，SCI-Arc，2018。超分辨率处理前后的局部对照 |
| 40、43 | `craftsman-p40-pair`、`sciarc-depth-p43-pair` | 工匠线稿未署名，工期为当时的估计。另一图为工作室相对深度试验 |
| 44–47 | `cave-front`、`sciarc-depth-cave`、`cave-shell`、`cave-side` | Addin Cui，SCI-Arc，2018。洞窟与表面试验 |
| 51–54 | `sciarc-p51-panorama`、`sciarc-p52-depth-color`、`sciarc-p53-ue4-fire`、`print-white`、`unreal-still` | 同组全景、深度、Unreal Engine 4 与实体打印 |
| 60–61、75–78 | `aerial-source`、`aerial-paint`、`hall-room`、`photogram-p75-entanglement`、`deep-hallucination-flow`、`hall-middle`、`hall-last` | Addin Cui，[Deep Hallucination](https://www.youtube.com/watch?v=rNTKPqRTXDs) 及相关试验。走廊沿用原稿顺序，未推断帧率 |
| 64、67–68、70–71 | `stereo-p64-vr`、`photogram-sphere`、`scan-front`、`photogram-fail` | 第 67 页的多视点棋子在课件里改用交互 SVG。第 68 页按 (0, 6) 裁出 801 × 884，圆形放大区来自同一张苹果图。远景默认显示第 71 页的点云原始截图，点击可看全幅 2048 × 588 原图。 |
| 102–104 | `kinch-p102-domains`、`kinch-p103-patches`、`kinch-p104-result` | Kinch 提供的卫星地貌与博斯《人间乐园》CycleGAN 试验。结果图经过 AI 修复，处理范围见下文 |
| 109、111、113 | `sciarc-3dgan-tower`、`voxels-only`、`sciarc-3dgan-robot-arm` | Addin Cui & team，SCI-Arc，2019。国际象棋骑士（Knight）的体素模型、木块雕塑与机械臂装配 |
| 117–118 | `warhol-banana`、`venice-vqgan-banana` | Andy Warhol 香蕉图像及 Ruy Klein 威尼斯双年展项目（2021） |

机械臂近景 `sciarc-3dgan-robot-arm` 取自第 113 页 (0, 0) 起 1300 × 1190。

**教学配图与重绘 · AI-assisted illustrations and redraws.**

- 第 04 页照片取自同一组立面摄影。左侧把亮度分为三档，右侧以三组灰度与颜色训练一个小型网络。隐藏层使用四个固定的 sigmoid 特征，输出权重在浏览器内拟合。下方色条展示两种映射方式。第 07 页两张图版共用同一张中央立面照，周围图片按中心建筑配准。
- 第 26 页的 `cloud-detail` 由 Image 参照原讲稿第 71 页的远景重绘。局部形状和点位有变化，点云缺失情况以同页的原始截图为准。

- `brick`、`sprout` 参照 2023 年 PNG 讲稿第 4 页的砌砖与育苗图，分别绘制为 1280 × 960 的教学图。
- `kinch-p104-result` 参照 PDF 第 104 页结果拼贴，去掉带数字 16 的白色圆圈并补绘被遮挡的纹理，课件图为 1280 × 953。补绘可能影响其他局部纹理，研究原始生成细节时请以原稿为准。

**历史裁片 · Reproducing the crops.** 三张母版可从 Git 提交 `cd971887d5d79a453a1068f52d04df7f47f9cc16` 的 `demos/ai-art-preso/assets/img/works/` 取回。以下操作在 FFmpeg 解码为 RGB24 后完成，坐标对应母版像素，保留原分辨率。

- PDF 31 的 `sciarc-p31-style.webp` 逆时针旋转 90°，得到 `relief-wide`（650 × 406），无损编码。
- PDF 54 的 `sciarc-vr-print-pair.webp`（1360 × 765）从 (0, 0) 取 680 × 765 的 `print-white`，从 (680, 191) 取 680 × 383 的 `unreal-still`，去掉虚拟场景上下黑边。两图使用精确裁切和无损编码。
- PDF 111 的 `sciarc-3dgan-voxels.webp`（1360 × 797）从 (0, 0) 取 1058 × 797 的 `voxels-only`，移去最右侧重复实物，保留全部体素。第 40 页第二个标签以这张图为底图，分区展示 Addin Cui 与 SCI-Arc 团队 2019 年 Knight 项目的棋马样本、六个训练阶段和五个生成结果。点图可看全图。使用 `cwebp -m 6 -sharp_yuv -q 96`。

**PNG 讲稿 · 2023.** 原图均为 1600 × 900。

- 原讲稿第 28 页的 `blocks-proposal` 是 2023 年 DreamStudio 木块实验的起点，取自 (604, 284) 起 256 × 228 的区域。`dreamstudio-curve` 和 `dreamstudio-opening` 由同期小样放大至 1254 × 1254，局部纹理、接缝和轮廓可能与小样有差异。

## 早期 AI 试验 · SCI-Arc Thesis Prep

Addin Cui 的《Deep Architecture》（2019-04-06）收录了下列四组材料。表内分别列出课件和原刊页码。三段原片的海报以 `film-` 加视频名命名。P17 的像素流动版用第一张变体作海报。日期按原始截图、视频元数据或成绩卡标注，未核实 Instagram 发表日。

| 课件 | 原刊 | 素材、署名与处理 |
| --- | --- | --- |
| 05 | 40–41 | Addin Cui 于 2019-02-25 在 Magenta 网页中选用鸟类模型，用同一起笔测试九种续画。`sketch-bird-0` 是起笔，`sketch-bird-1` 至 `sketch-bird-9` 为同一画布的九种续画，均为 750 × 750。模型见 David Ha、Douglas Eck 的 [A Neural Representation of Sketch Drawings](https://arxiv.org/abs/1704.03477)（2017）。 |
| 17 | 36 | Addin Cui 的 GANbreeder 建筑试验，平台作者 Joel Simon，见 [GANbreeder 与 BigGAN](https://www.joelsimon.net/ganbreeder)。课件中的 `ganbreeder.mp4` 以 10 fps 放映，时长 01:40，保留全部 1,000 帧。原片为 512 × 512、25 fps、40 秒，导出时间为洛杉矶当地 2019-03-18。AE 工程引用 `ia_10000.jpeg` 至 `ia_10141.jpeg`，原目录未见该序列。第一组右侧的 `ganbreeder-keys-1` 至 `ganbreeder-keys-6` 来自 25 fps 原始导出片，按 142 张序列的时间重映射与帧间运动转折选取。首帧为 0，末帧为 995，部分画面可能偏一帧。另存的 23 张单图修改于 2019-03-23，与视频内容有差异。`ganbreeder-1` 至 `ganbreeder-23` 从 512 × 512 等比缩至 306 × 306。用这 23 张 512 × 512 原图另制 `ganbreeder-flow.mp4`。通过建筑特征点配准和双向光流计算中间帧，每两秒经过一张原图，末张接回第一张。共 1,104 帧，24 fps，时长 00:46。论文分辨率样本另见下方「图像实验」。 |
| 33 | 38–39 | `energy-model.mp4` 取自归档的 ImageNet 演示，原片 10 秒、512 × 512。署名 Yilun Du、Igor Mordatch，见 [Implicit Generation and Generalization in Energy-Based Models](https://arxiv.org/abs/1903.08689)（2019）。课件用这段研究演示引入迭代采样，再比较扩散模型按噪声水平逐步去噪的过程。扩散概率模型的早期研究见 [Sohl-Dickstein 等，2015](https://arxiv.org/abs/1503.03585)。 |
| 44 | 42–43 | MIT DeepTraffic 竞赛，Addin Cui 以 Addin 参赛。仿真成绩卡日期为 2017-02-27，最高平均速度 63.12 mph。`deep-traffic.mp4` 源自 2019-03-18 归档的 960 × 540 动图，共 302 帧，每帧 0.1 秒。模拟环境与方法见 Lex Fridman、Jack Terwilliger、Benedikt Jenik 的 [DeepTraffic](https://arxiv.org/abs/1801.02805)（2018）。 |

第 44 页从 MIT 6.S094 课程的[运动规划课](https://www.youtube.com/watch?v=QDzM8r3WgBw)与[视觉驾驶课](https://www.youtube.com/watch?v=U1toUkZw6VI)展开。个人参赛回放与下列研究者发表的图版分别署名。

- [DeepTraffic 图 1](https://arxiv.org/pdf/1801.02805#page=2)，Fridman、Terwilliger 和 Jenik，2018。模拟器提供七条车道的车辆位置与速度。红车的策略网络只看局部区域，另有防撞规则。[课程代码](https://github.com/lexfridman/deeptraffic)
- [DAVE-2 图 6](https://arxiv.org/pdf/1604.07316#page=7)，Bojarski 等，NVIDIA，2016。模拟器回放道路实拍，亮区是网络输入。训练时同步采集摄像头画面与人工转向记录，运行时用前方单个摄像头判断转向。
- [World Models 图 12、13](https://arxiv.org/pdf/1803.10122#page=6)，Ha 和 Schmidhuber，2018。两图分别记录 CarRacing 环境和模型生成的另一段赛道。RNN 根据历史、压缩的画面特征和动作预测下一步特征分布。[交互演示](https://worldmodels.github.io/)


## 手写数字 · GAN classroom study

- `digit-0`、`digit-1`、`digit-3` 分别来自 [Keras 提供的 MNIST](https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz) 测试集索引 61、134、110，均为 28 × 28。参见 [MNIST 数据说明](https://keras.io/api/datasets/mnist/)。
- `digit-2` 取自 [TensorFlow 的 DCGAN 教程](https://www.tensorflow.org/tutorials/generative/dcgan)所附[训练动画](https://tensorflow.org/images/gan/dcgan.gif)最后一帧首行第二格，按面积采样为 28 × 28。教程图示采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。第 13 页「训练过程」按原顺序播放全部 25 帧，裁去外白边，保留 4 × 4 排列，单独放大首行第二格并调整播放节奏。`gan-draft-0` 至 `gan-draft-5` 对应第 1、5、9、14、19、25 帧，其余帧按原编号存放于 `assets/img/detail/dcgan-XX.webp`。序号表示动图帧号，训练轮次另见教程。展示用的每个格子在不同阶段复用相同的随机输入。课堂投票仅演示判别任务，不更新网络。第 12 页的 2014 年指 [GAN 论文](https://arxiv.org/abs/1406.2661)。第 13 页的 2015 年指 [DCGAN 论文](https://arxiv.org/abs/1511.06434)首次公开的年份。

## 档案与装置 · Archives and installations

**Refik Anadol.** [Archive Dreaming](https://refikanadol.com/works/archive-dreaming/)（2017）项目页的[第 5 图](https://refikanadol.com/wp-content/uploads/2018/03/Portraits-from-Archive-2400x1350.jpg)与[第 6 图](https://refikanadol.com/wp-content/uploads/2018/03/Hallucinations-01.png)分别是 SALT Research 的档案肖像 `refik-archive` 和 DCGAN 的假想文献 `refik-dcgan`。两组材料没有一一对应关系。两图均全幅缩至 1600 像素宽。

以下四张展场照片均 © Refik Anadol，经 Wikimedia Commons 提供。原图及课件 WebP 均采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，保留全幅，调整尺寸及格式。课件中的页签缩略图及放映封面按版面居中裁显。

| 图版 | 展览与摄影来源 | 放映尺寸 |
| --- | --- | --- |
| `refik-2017` | [Archive Dreaming](https://commons.wikimedia.org/wiki/File:Archive_Dreaming_by_Refik_Anadol.jpg)，SALT Galata，2017 | 640 × 360 |
| `refik-wdch` | [WDCH Dreams](https://commons.wikimedia.org/wiki/File:WDCH_Dreams_by_Refik_Anadol.jpg)，[迪士尼音乐厅外墙投影](https://refikanadol.com/works/wdch-dreams/)，洛杉矶，2018 | 1440 × 961 |
| `refik-2019` | [Machine Hallucination](https://commons.wikimedia.org/wiki/File:Machine_Hallucinations-Artechouse_NYC_by_Refik_Anadol.jpg)，ARTECHOUSE NYC，2019 | 1440 × 810 |
| `motion-gallery-unsupervised` | [Unsupervised](https://commons.wikimedia.org/wiki/File:Unsupervised_by_Refik_Anadol.jpg)，[MoMA](https://www.moma.org/calendar/exhibitions/5535)，2022 | 1440 × 760 |

**Refik Anadol Studio，2024**。[Large Nature Model — Living Art](https://refikanadol.com/works/large-nature-model-living-art/)，NVIDIA GTC。图版 `refik-nature` 取自作者官网的[舞台现场](https://refikanadol.com/wp-content/uploads/2024/06/GTC-2024-01-1-2400x1347.jpeg)，全幅缩至 1500 × 842。未核实独立公开再分发许可。

第 16 页的六件作品由 Refik Anadol 及其工作室创作。影片通过外部播放器载入，课件只保存海报。2020 年《Nature Dreams / Study I》的海报 `refik-nature-dreams` 来自作者 Vimeo 提供的[公开预览图](https://i.vimeocdn.com/video/938408079-a72889305f049c2f6f524f9e3608ca50eea35428f7924ee2b714613485760052-d_1280?region=us)，1280 × 720。不同来源可能使用不同剪辑、拍摄场次或片段。B 站列出的是上传者。

| 作品 | 艺术家影片 | B 站版本 |
| --- | --- | --- |
| Archive Dreaming · 2017 | [Vimeo](https://player.vimeo.com/video/218573298) | [Artpower艺力国际出版 · 第 24 段](https://www.bilibili.com/video/BV1LK4y1e7Ad/?p=24)，57 秒 |
| WDCH Dreams · 2018 | [Vimeo · 长版](https://player.vimeo.com/video/308057695) | [由如艺术设计中心 · Refik Anadol 的 TED 演讲](https://www.bilibili.com/video/BV1Zt4y1i76Q/?t=584)，外墙投影片段约 09:44–10:10，之后演讲继续 |
| [Machine Hallucination · NYC](https://refikanadol.com/works/machine-hallucination/) · 2019 | [Vimeo](https://player.vimeo.com/video/450313024) | [Aooooxixi](https://www.bilibili.com/video/BV1US4y127HA/) |
| Nature Dreams / Study I · 2020 | [Vimeo](https://vimeo.com/446693797) | [虾美术馆](https://www.bilibili.com/video/BV1xX4y1G7Ur/) |
| [Unsupervised · MoMA](https://refikanadol.com/works/unsupervised/) · 2022 | [Vimeo](https://player.vimeo.com/video/856306786) | [HikaruPhilosophy](https://www.bilibili.com/video/BV1Rz421k7mM/) |
| Large Nature Model · 2024 | [Vimeo · NVIDIA GTC](https://player.vimeo.com/video/951497345) | [火星学会 · Living Archive: Nature](https://www.bilibili.com/video/BV1Kw4m1i7dx/) |

## 图像实验 · Image studies

- **Andrew Brock、Jeff Donahue、Karen Simonyan，2018**。[BigGAN 首稿第 12 页图 6](https://arxiv.org/pdf/1809.11096v1#page=12)。课件第 17 页的 `biggan-sample` 是首排第二张红蘑菇。取出 PDF 对象 453 的 514 × 514 JPEG，四边各裁去 1 像素排版黑边，按原始生成分辨率 512 × 512 无损转码。课堂中的低分辨率对照由同一幅图降采样得到。训练时的内存限制见[表 6](https://arxiv.org/pdf/1809.11096v1#page=18)。
- **Qwen Team，2025**。[Qwen-Image-Edit](https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md) 的[海报对照](https://qianwen-res.oss-cn-beijing.aliyuncs.com/Qwen-Image/edit_en/%E5%B9%BB%E7%81%AF%E7%89%8717.JPG)。`case-edit-original`、`case-edit-title` 从 (32, 209)、(340, 209) 各取 294 × 416，保留 Canva 可画署名。

## 检测与分割 · Detection and segmentation

- **Joseph Redmon 等，2015**。[YOLO 预印本图 6](https://arxiv.org/pdf/1506.02640#page=8)。`recognition-munch` 是蒙克《呐喊》中的人物，`recognition-flight` 是把腾空的人误判成飞机的例子。分别从论文第 8 页内嵌拼图的 (16, 12)、(422, 490) 取 606 × 458 和 798 × 452，保留原有检测框与标签。
- **Kaiming He 等，2017**。[Mask R-CNN 图 2](https://arxiv.org/pdf/1703.06870#page=2)。`recognition-people` 和 `recognition-table` 分别是 COCO 测试示例的首排第二张、第二排第四张。论文第 2 页按长边 3900 像素渲染，再从 (858, 358)、(2075, 816) 分别取 586 × 440、608 × 440，保留原有实例蒙版、边框与标签。
- **Kirillov 等，Meta AI，2023**。[Segment Anything 示例](https://github.com/facebookresearch/segment-anything/blob/dca509fe793f601edb92606367a655c15ac00fdf/notebooks/automatic_mask_generator_example.ipynb)。`case-sam-photo`、`case-sam-masks` 取自笔记本中 cells[13] 和 cells[22] 的首张已有输出，均从 (10, 10) 取 1550 × 1034，去除白边。

## LoRA 训练与使用 · Training and applying LoRAs

- 关于作品挑选、后训练与加载，参考 [Alvdansen 的艺术家教程](https://huggingface.co/blog/alvdansen/training-lora-m3lt)、[Diffusers 的 LoRA 文档](https://huggingface.co/docs/diffusers/training/lora)与 [ComfyUI 的加载示例](https://docs.comfy.org/tutorials/basic/lora)。

## 测绘、三维与建模 · Surveying and 3D modeling

**M. Bolognesi、A. Furini、V. Russo、A. Pellegrinelli、P. Russo，2015**。[Testing the low-cost RPAS potential in 3D cultural heritage reconstruction](https://isprs-archives.copernicus.org/articles/XL-5-W4/229/2015/)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。Verginese 庄园同一栋建筑，视点略有差异。图像均由论文内嵌图转为 WebP。

- [图 3，第 230 页](https://isprs-archives.copernicus.org/articles/XL-5-W4/229/2015/isprsarchives-XL-5-W4-229-2015.pdf#page=2) 的 `verginese-leica` 为 Leica C10 地面激光扫描点云，1676 × 884。
- [图 24，第 234 页](https://isprs-archives.copernicus.org/articles/XL-5-W4/229/2015/isprsarchives-XL-5-W4-229-2015.pdf#page=6) 的 `verginese-photoscan` 为 Agisoft PhotoScan 使用 670 张垂直和倾斜航拍影像、40 个地面控制点的重建结果，1071 × 559。

**Dmitry Tochilkin 等，TripoSR，2024**。[图 1](https://arxiv.org/pdf/2403.02151#page=1)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。`space-alt-chair-input`、`space-alt-chair-1`、`space-alt-chair-2`、`space-alt-chair-3` 分别使用 PDF 第 1 页的图像与蒙版 038/039、022/023、024/025、060/061（pdfimages 从 0 编号），合并透明度后转为白底，均为 512 × 512。后三张是单张输入推断出的网格视角。

**Thomas Ricouard，OpenAI Developers，2026-09-04**。[Architectural visualization with Astra](https://developers.openai.com/blog/architectural-visualization-with-astra) 中的 Solace Garden House。模型由 Astra 在 Codex 中使用 Blender Python 接口搭建。下列各图均来自原文，保留完整画幅。课件中的流程图根据作者描述改绘。

| 图版 | 对应原图 | 处理 |
| --- | --- | --- |
| `astra-plan` | [概念平面图](https://cdn.openai.com/devhub/blog/architectural-visualization/garden-house-concept-plan-36481903216b.webp) | 缩至 1080 × 1051 |
| `astra-model` | [隐藏屋顶和材质的模型检查视图](https://cdn.openai.com/devhub/blog/architectural-visualization/garden-house-solid-cutaway-bc0ed029bcfb.webp) | 原图，1599 × 1066 |
| `astra-room` | [客厅与家具](https://cdn.openai.com/devhub/blog/architectural-visualization/garden-house-living-room-1c0e7ed4fa8f.webp) | 原图，1599 × 1066 |
| `astra-finish` | [增加生活细节后的客厅](https://cdn.openai.com/devhub/blog/architectural-visualization/atelier-living-library-887b57a4de62.webp) | 原图，1600 × 900 |

## 课堂视频与海报 · Classroom films and posters

在线影片点击后在页面内加载，原始出处链接保留。时间码按课堂参考版计算，平台播放精度可能不同。影片、音轨和海报的独立再分发许可未核实。可口可乐可选 [YouTube 官方版](https://www.youtube.com/watch?v=VGa1imApfdg)、[制作方 Yessian](https://www.yessian.com/commercials?play=masterpiece) 的 Mux 播放器和 [B 站同片](https://www.bilibili.com/video/BV1dk4y187k5/)。东京街景可选 [OpenAI 原片](https://cdn.openai.com/sora/videos/tokyo-walk.mp4) 和 [B 站同片](https://www.bilibili.com/video/BV1vZ42127sb/)。海报按原比例保留画面及演示标记。下表时长和取帧点均以秒计。

| 海报 | 原片、演示与出处 | 本地处理 | 时长（秒） | 取帧（秒） |
| --- | --- | --- | ---: | ---: |
| `film-coke` | Coca-Cola，[Masterpiece](https://www.coca-colacompany.com/media-center/coca-cola-launches-masterpiece-campaign)，2023。[品牌影片](https://www.youtube.com/watch?v=VGa1imApfdg) | [Yessian 展示版](https://www.yessian.com/commercials?play=masterpiece)，原音画封装为 MP4 | 112.256 | 81.762 |
| `film-sora` | OpenAI，[Sora · Tokyo Walk](https://openai.com/index/sora/)，2024 | 东京街头，无声全片 | 59.967 | 5.50 |
| `film-genie3` | Google DeepMind，[Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/)，2025 | [滚筒刷墙](https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/media/genie_environmental_consistency_1_iNVUBuv.mp4)，无声全片 | 51.917 | 10.50 |
| `film-genie4` | Google DeepMind，[Genie 4](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/)，2026 | [摩托车双人对话](https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/MiidpBWn_XH7Tf66/wm_genie4_demo_motorcycle_hero_UI_with_disclaimer_16x9_final.webm)，全片转 H.264，Opus 转 AAC | 30.500 | 10.50 |
| `film-atlas` | World Labs，[Atlas · Fantasy Garden](https://worldlabs.ai/blog/atlas#explicit-3d-outputs)，2026 | [庭院漫游](https://wlt-ai-cdn.art/atlas/assets-0831/3d-outputs/optimized/ba33.webm)，无声全片转 H.264 | 41.792 | 37.50 |

### 可口可乐广告的 AI 片段 · AI-assisted shots in Masterpiece

六个跳转按 Yessian 展示版的画面定位。00:23 沃霍尔《可口可乐 [4]》、00:30 特纳《海难》、00:47 蒙克《呐喊》、00:56 梵高《阿尔勒的卧室》、01:20 特哈达《自然邂逅》、01:46 维米尔《戴珍珠耳环的少女》。作品信息见[可口可乐发布记录](https://www.coca-colacompany.com/media-center/coca-cola-launches-masterpiece-campaign)和 [Stefania Tejada 的创作页](https://stefaniatejada.com/Coca-Cola-Masterpiece)。Natural Encounters 中文名为意译，外部片源的片头长度可能略有不同。

- **00:56**。人物跌入另一幅画时用 Stable Diffusion 做转场，梵高卧室的画面又经调整。制作团队在 [D&AD 访谈](https://www.dandad.org/work/annual-2023/behind-the-work/how-to-stop-worrying-and-learn-to-love-ai-according-to-the-team-behind-coca-colas-masterpiece)中讲述了这段试验。
- **01:20**。Stefania Tejada 画中的人物悬空时，团队在投射的手绘脸部上叠加 Stable Diffusion 生成的油画质感。视效总监 Ryan Knowles 在 [Digiday 访谈](https://digiday.com/future-of-tv/future-of-tv-briefing-how-generative-ai-tools-are-speeding-up-video-production-processes/)中分别说明了跌入转场和脸部特写的做法。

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


## 工作室图像与视频

网页为 32 段影片提供 B 站对应版本，共 18 条公开稿件。分 P 按发布顺序核对，包括[航拍对照](https://www.bilibili.com/video/BV12e2VzJExm/)的 P1 木纹版和 P2 原片。[《Deep Hallucination》正片](https://www.bilibili.com/video/BV12e2VzJEjR/)与[幕前幕后](https://www.bilibili.com/video/BV1zm2Vz6EeZ/)为两条稿件。

第 17 页 GANbreeder 的[跳帧版](https://www.bilibili.com/video/BV1MR25zRENu/?p=1)和[光流版](https://www.bilibili.com/video/BV1MR25zRENu/?p=2)分列 P1、P2。第 32 页 [Ruy Klein 的香蕉雕塑](https://www.bilibili.com/video/BV1T925zxEXB/)和第 33 页 [Yilun Du 与 Igor Mordatch 的能量模型演示](https://www.bilibili.com/video/BV1MR25zRE2Q/)均经授权转载。第 44 页为 [MIT DeepTraffic 比赛回放](https://www.bilibili.com/video/BV1MR25zREjE/)。

[工作室作品主页 @deephallucination](https://www.instagram.com/deephallucination/) · 标为 IG 的日期取自账号导出的普通帖子、Reels 与 IGTV，指对应版本的发表日。其余工作室资料按原图、文件名或录屏日期标注。课件节选、原速片段和重新渲染的模型沿用相应作品的发表日期。作品归属以各项署名为准。

| 页 | 来源及处理 |
| --- | --- |
| 02 | `das-yuan-center`，绘造社 Drawing Architecture Studio，快手元中心总部设计。项目夜景照片由讲者提供。 |
| 02 | 2021 年春季 [Copied in Beijing](https://www.d-a-s.cn/en/news.php?page=16)，李涵、胡妍与雪城大学建筑学院 16 名学生。左图为绘造社与雪城大学建筑学院合作的《京师全图》，采用 [Architizer 2021 年获奖图版](https://architizer.com/blog/competitions/one-drawing-challenge-2021-special-mention-awards/)的 [5300 × 5300 完整轴测图](https://blog.architizer.com/wp-content/uploads/Complete-Map-of-Beijing-1.jpeg)。右侧《喵王寺》《故宫新府》《盘梯馆》《金刚舫》均由王洪跃摄影，取自 [ArchDaily 李涵访谈图册第 11–14 图](https://www.archdaily.com/975631/the-methodology-of-the-new-generation-they-are-architects-and-they-are-not-architects)，各 2000 × 1334。课件使用 WebP 预览，点开放大时再加载完整像素的 WebP 图版。全体绘图、模型和装置作者见[项目原页](https://www.d-a-s.cn/cn/showprojectbyitem.php?art_no=0081)。[李涵访谈](https://www.activehousechina.info/topics/557/xin-yi-dai-de-gong-zuo-fang-fa-ta-men-shi-jian-zhu-shi-ta-men-ye-bu-shi-jian-zhu-shi)刊有《喵王寺》和轴测底图。项目的[风格迁移与比例说明](https://www.world-architects.com/en/drawing-architecture-studio-beijing/project/the-complete-map-of-capital-beijing)和[读图过程](https://www.trueart.com/news/516830.html)可查。CNN 一词据讲者回忆，未查到具体网络版本。轴测底图为展览阶段绘制，未作为算法输出展示。 |
| 24–25 | Addin Cui，Deep Hallucination，SCI-Arc，2019。循环版长 08:08。另收录 [Behind the Scenes – Deep Hallucination 2019](https://www.youtube.com/watch?v=vfHuld-UCH8) 横版，2026-12-01 发表，长约 07:16，左侧为三维场景，右侧为风格迁移结果。海报选自 05:48，放映副本由 1920 × 1080、60 fps 转为 1280 × 720、30 fps。原页眉写 2018，本版按影片片头及作品配文标年。IG 节选于 2020-06-21 发表。第 24 页光流图解对照第 25 页的走廊 01、03。黄圈、箭头和基准线按门框位置手工标注，仅示意位移。原稿第 75 页的视点图可由「原稿图解」打开。 |
| 19 | Addin Cui 与合作团队，SCI-Arc。左侧为机械臂装配录像，海报取自 29.75 秒，另保留原讲稿中的机械臂近景。右侧为骑士木块雕塑 MD_01 的转台，IG 2023-10-12。此日期仅适用于成品展示。 |
| 20 | Addin Cui，IG 2024-04-23。汉堡手机照片与 Depth Anything 相对深度图分别为同组第 2、1 张，均由 1440 × 1800 等比缩为 1080 × 1350。 |
| 22 | 工作室 2018 年在 Unreal Engine 4 中体验 ZBrush 球形空间的录屏，约 50 秒。与 [V-JEPA 2](https://arxiv.org/abs/2506.09985) 的联系是今日回看时的比较。 |
| 23 | 航拍原片前 502 帧和木纹版 251 帧。用蓝色泳池和路口确定大致进度，将右侧每帧对应左侧两帧，均为约 20.94 秒。右侧木纹版文件为 1024 × 768，课件内的 MP4 和预览图按原片的 16∶9 横向校正。B 站嵌入框也按同一比例显示。 |
| 29 | 同一白色模型，2022-04-13 实拍环绕视频的 1、7、65.6 秒截帧和重建截图。未确认实际训练使用的单帧。NeRF 新视角从横版 00:02 起居中取方形，IG 2022-04-13。 |
| 30 | 手机环拍录像取前 33 秒，用于观察机位和重建，尚无法确认应用或算法。3DGS 的猫取自 Inria 演示的浏览器录屏，IG 2023-10-13。据作者说明，被拍摄的猫持续移动，本次拟合未收敛。 |
| 31 | Drawing Architecture Studio（绘造社）、Addin Cui，Tripo-lized DAS，IG 2024-10-22。插画取同帖第 5 张，原帖标注 Photo 5 为 @xhanqiu。四个静态视角来自同组本地 JPG。转台取保存的 GLB 几何和贴图重新渲染一周，时长 10 秒。工作室案例使用 Tripo，具体模型版本未确认。TripoSR 仅指独立的论文示例。 |
| 32 | CLIP + VQGAN，The museum was taped to the banana，IG 2021-10-07。发表时共同署名 David Ruy 和 Addin Cui。以 Andy Warhol 的香蕉图像为起点。`banana-final` 取自课件视频的最后一帧（从 0 计第 746 帧，640 × 640）。「作品对照」保留 Ruy Klein 的高清雕塑方案渲染图，点图可看全幅。「制作流程」与「看原理」播放 Ruy Klein 的模型旋转动画 `ruy-klein-turn.mp4`。原始预览文件 `PART_1625373183368_preview.3gp` 的内嵌时间为洛杉矶当地 2021-07-03。课件保留全部 50 帧，去掉上下黑边及音轨，正放 5 秒、倒放 5 秒。两端不重复帧，一轮 98 帧（9.8 fps）。全屏可看 320 × 180 的完整画面。 |
| 33 | Addin Cui，Stable Diffusion 木构试验，IG 2022-09-08。作者回忆当时将上一轮结果加噪，再生成下一张。十图按发表顺序展示，对应原文件 04、16、09、08、06、05、03、02、11、07。图解沿用此顺序示范接力方式。中间画面是教学示意。按相邻图的结构差异依次叠加 35%、39%、36%、80%、76%、44%、75%、47%、51% 的噪声。当年的实际强度参数和逐步采样图未留存。参见[潜空间扩散](https://arxiv.org/abs/2112.10752)与[图生图原理](https://huggingface.co/docs/diffusers/en/using-diffusers/img2img)。 |
| 34 | 香蕉与博物馆四图取自 IG 2022-06-16，配文署名 David Ruy、OpenAI DALL·E 和 Addin Cui。枇杷树庭院六图按 DALL·E 原文件名标为 2022-06-17。画意组另取 IG 2022-06-17 发表的六图。 |
| 35 | DALL·E 2 木雕卧室九图来自 IG 2022-07-11。 |
| 36 | 庭院长卷使用 13,312 × 1,024 的归档图像，按原顺序分为 13 张无重叠的 1024 像素方块供浏览。IG 2022-09-01 七幅横图覆盖长卷的大部分。初始位置与 8 月旧图中的树和步道对应。木块为 2023 年 DreamStudio 试验。 |
| 37 | 2023-12-22 工作室录屏。透明方块与木盒取自 10.4、19.4 秒。`block-img2img` 取原 30 fps 课堂节选的第 260–448 帧、489 帧至末帧（从 0 计），保留输入、生成预览和木盒大图，共 10.3 秒。 |
| 38、40 | Addin Cui，SCI-Arc 图书馆实体模型内景，2016 年 12 月 12 日。提取 LineArt 线稿作为 ControlNet 输入。第 38 页可叠加同一线稿。第三个标签展示每次生成过程中解码的九个中间结果和最终图。第 40 页复用模型原照和玻璃顶结果。 |
| 39 | 原理与音乐厅使用室内摄影 LoRA。室内试验使用另行训练的绘图 LoRA。16 秒影片并排展示模型原照、LineArt 线稿和加入绘图 LoRA 的生成图。第 38、40 页保留原室内摄影试验。 |
| 43 | Sora，IG 2024-12-17。四段各 5 秒，按导出顺序串联。前两段与[合集 P3](https://www.bilibili.com/video/BV1me2VzJEaF/?p=3) 同稿的 P1、P2 相同。文件名日期为 2024-12-16。 |
| 43 | 海螺《What scale?》，IG 2025-05-12。竖屏原速片段约 5.6 秒，取 0.16、2.80、5.35 秒作为跳转图。 |
| 43 | Google Veo 3.1，Fake Revit 系列，IG 2025-12-14。按发表顺序展示同组八个建筑镜头，每段约 8 秒。海螺及 Veo 素材均保留导出视频流，移除音轨。 |
| 46 | SIGGRAPH Hackathon，The Fashion Maze，LingBot 2 / Reactor。IG 2026-07-21 发布三倍速版本。课堂节选使用 640 × 416 原速录屏 07:27 至片尾，约 76 秒。[YouTube 项目视频](https://www.youtube.com/watch?v=bJLEk9lvp_w) 由 Addin Cui 于 2026-07-21 发表，应用开发 Addin Cui，视觉 Anina Net。 |
| 47 | HappyOyster，Alibaba / Reactor，IG 2026-07-21。原始漫游录屏约 32 秒。 |

工作室放映副本采用 H.264。Deep Hallucination 正片和幕前幕后均保留原声，其余工作室片段均为静音。课件仅供本机与课堂审阅，公开再分发前需核实各作品和引用材料的许可。

## 原理图与实验图版

- 第 11 页的拱廊为程序绘制的示意图。双三次插值按取样位置实时计算，参考 [Getreuer, 2011](https://www.ipol.im/pub/art/2011/g_lmii/)。GAN 练习用事先绘制的砖缝和老师的评语解释训练过程。Transformer 用图块颜色向量的余弦相似度模拟注意力，连线粗细由此计算。两种方法放大后的图均为教学插图。参阅 [SRGAN](https://arxiv.org/abs/1609.04802)、[SwinIR](https://arxiv.org/abs/2108.10257) 和 [ART](https://arxiv.org/abs/2210.01427)。
- 第 12 页的师生和猫、第 14 页的四个角色为本课件绘制的 SVG 示意图。师生对白用于讲解 [Goodfellow 等的 GAN](https://arxiv.org/abs/1406.2661)，模型以数值传递反馈。三轮盲评和学生毕业是课堂比喻。一次漏判不能证明 GAN 已收敛。
- 第 14 页参考 Zhu、Park、Isola 和 Efros 的 [CycleGAN](https://junyanz.github.io/CycleGAN/)（2017）。猫和老虎的 36 张图卡由 `tools/cycle-cards.cjs` 绘制，横线帮助比较体型。两组训练图各编号 1–3，两组测试图各编号 4–6。课堂猜图和往返变化均为示意，实际论文结果可见[作者的往返实验](https://taesung.me/cyclegan/2017/03/25/reconstructed-images.html)。训练判别器时使用训练集的真图与生成图，测试集留作评估。
- 第 26 页双目放大区域取自原讲稿第 64 页，局部按同一条网格线对齐。视频抽帧见 [Agisoft Metashape 手册](https://www.agisoft.com/pdf/metashape_2_3_en.pdf#page=22)。第 28 页图解对照 [NeRF](https://arxiv.org/abs/2003.08934) 与 [3D Gaussian Splatting](https://arxiv.org/abs/2308.04079) 的多视角输入和新视角渲染。

## 图书馆模型与两组 LoRA · Model study and training references

本地使用 [Stable Diffusion 1.5](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5) 和 [Lineart ControlNet](https://huggingface.co/lllyasviel/control_v11p_sd15_lineart)。[LineArt 提取器](https://huggingface.co/lllyasviel/Annotators)固定，显示的黑线白底与送入 ControlNet 的白线黑底互为反色。第 38、40 页的室内摄影试验先训练 U-Net 的摄影 LoRA，再用照片与线稿微调 ControlNet 分支。第 39 页「室内试验」另用原版 LineArt ControlNet。第三列使用 SD 1.5 和本地训练的绘图 LoRA，四组内景共用同一张线稿。图书馆模型照仅用于提取线稿和展示。音乐厅使用文字和摄影 LoRA。

绘图 LoRA 从[绘造社 Drawing Architecture Studio](https://www.d-a-s.cn/cn/drawing.php)的 33 张公开图版取出 164 个局部，按原作或组画中的独立场景合为 28 组，均衡抽样。其中 128 个来自[三里屯组画](https://www.d-a-s.cn/cn/projectdetail.php?currcategory=drawing&page=34)、[七九八组画](https://www.d-a-s.cn/cn/projectdetail.php?currcategory=drawing&page=32)和[南锣鼓巷组画](https://www.d-a-s.cn/cn/projectdetail.php?currcategory=drawing&page=30)。另外 36 个来自团结湖、南锣鼓巷、大栅栏、海口骑楼老街、[脏街 42 号楼的轮回](https://www.gooood.cn/the-samsara-of-building-no-42-on-dirty-street-by-drawing-architecture-studio.htm)、[该作其他图版](https://www.makearchitects.com/media/news-events/winners-of-the-2018-architecture-drawing-prize-announced/)和[正阳门下](https://www.archdaily.com/909304/das-transform-qianmens-urban-composition-into-a-lively-axonometric-mural/5c3863b408a5e55d3300000a-das-transform-qianmens-urban-composition-into-a-lively-axonometric-mural-image)。第 39 页用原模型照片重新提取较简洁的线稿，保留相同的折板、门洞和地面网格供对照。

「看训练图」展示八个局部。上排从左到右为[老书虫](https://www.d-a-s.cn/cn/projectdetail_arts.php?currcategory=drawing&page=7&art_no=0005)、[尤伦斯当代艺术中心](https://www.d-a-s.cn/cn/projectdetail_arts.php?currcategory=drawing&page=2&art_no=0008)、[咂摸](https://www.d-a-s.cn/cn/projectdetail_arts.php?currcategory=drawing&page=3&art_no=0009)、[老伍酒吧](https://www.d-a-s.cn/cn/projectdetail_arts.php?currcategory=drawing&page=6&art_no=0009)。下排从左到右为[青年](https://www.d-a-s.cn/cn/projectdetail_arts.php?currcategory=drawing&page=4&art_no=0005)、[时态空间](https://www.d-a-s.cn/cn/projectdetail_arts.php?currcategory=drawing&page=6&art_no=0008)、[脏街 42 号楼的轮回](https://www.gooood.cn/the-samsara-of-building-no-42-on-dirty-street-by-drawing-architecture-studio.htm)、[正阳门下](https://www.archdaily.com/909304/das-transform-qianmens-urban-composition-into-a-lively-axonometric-mural/5c3863b408a5e55d3300000a-das-transform-qianmens-urban-composition-into-a-lively-axonometric-mural-image)。原图版权归绘造社及原作者。完整图版、训练数据和自训权重保留在本地实验目录。

第 39 页「轴测线稿」的阅览室是为本次对照专门绘制的矢量示意，与实体模型内景分开展示。两张生成图都以同一幅线稿为条件，只有最右侧使用绘图 LoRA。该线稿、白模和生成结果均未用于训练。

每张参考照片取两个方形裁切用于训练。第 39 页展示的四张裁切转为 WebP，附中文图注摘意和原作链接。相应照片裁切沿用各自原许可，未获摄影者或事务所背书。Architects are credited for buildings and photographers for images. The four square crops shown in the deck retain the individual image licenses below.

| 用途或图版 | 建筑项目 · Wikimedia Commons | 摄影 | 许可 |
| --- | --- | --- | --- |
| 训练 | [Heydar Aliyev Center](https://commons.wikimedia.org/wiki/File:Heydar_Aliev_Center_Interior1.jpg) · Zaha Hadid | Mahmoodrezamo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `library-ref-2` | [Heydar Aliyev Center](https://commons.wikimedia.org/wiki/File:Heydar_Aliev_Interior_2.jpg) · Zaha Hadid | Mahmoodrezamo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 训练 | [MAXXI](https://commons.wikimedia.org/wiki/File:MAXXI_Museum_interior_05.JPG) · Zaha Hadid | Commonurbock23 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 训练 | [British Museum](https://commons.wikimedia.org/wiki/File:Brit_Museum.jpg) · Foster + Partners | Schlaier | Public domain |
| 训练 | [British Museum](https://commons.wikimedia.org/wiki/File:Great_Court%2C_British_Museum_2024-12-20.jpg) · Foster + Partners | Andy Li | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `library-ref-7` | [Guggenheim Bilbao](https://commons.wikimedia.org/wiki/File:Guggenheim_museum_bilbau_inside.jpg) · 毕尔巴鄂古根海姆博物馆 | Elch33 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 训练 | [Guggenheim Bilbao](https://commons.wikimedia.org/wiki/File:Interior_of_Guggenheim_Museum_Bilbao_1.jpg) · 毕尔巴鄂古根海姆博物馆 | Xabier | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 训练 | [Guggenheim Bilbao](https://commons.wikimedia.org/wiki/File:Guggenheim_Museum_interior%2C_Bilbao%2C_July_2010_%2801%29.JPG) · 毕尔巴鄂古根海姆博物馆 | Ardfern | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `library-ref-10` | [Jiaxing Railway Station](https://commons.wikimedia.org/wiki/File:CR_Jiaxing_Railway_Station_North_Waiting_Area.jpg) · MAD | DF7C5100 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `library-ref-11` | [Kansai Airport](https://commons.wikimedia.org/wiki/File:Kansai_International_Airport_Terminal_1_Interior1_2014.jpg) · Renzo Piano | Wpcpey | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |


## 第 41 页 · 蔡国强与 cAI 的创作过程

**蔡国强《月亮上的画布：为外星人作的计划第 38 号》**。第 41 页展示 [Cai Studio / E.I. Art 的 cAI™ 工作流程](https://caiguoqiang.com/projects/projects-2023/)。[蔡工作室发布的创作记录](https://mailchi.mp/caiguoqiang/aicaipressrelease)说明，第 03 步由蔡国强在镜面上叠入地球图像。「原稿图解」保留原讲稿第 9 页全幅 `cai-workflow`（1600 × 900）。另见 Getty 委约的另一件作品 [WE ARE（2024）](https://archive.pst.art/en/events/cai)。

原稿右侧从 (829, 0) 开始的 289 × 900 像素图带逆时针旋转 90°，无损保存为 `cai-strip`（900 × 289）。点击图带可看原图。第 01 步在图带左边排列 18 幅作品，图带中的四张生成图属于第 02 步。课件把拍摄和实时反馈移至点燃之前，原稿与图带原文件保留原序。

| 位置 | 作品、图源和处理 |
| --- | --- |
| 01 作品档案示例 | 蔡国强在[创作记录](https://www.thepaper.cn/newsDetail_forward_22806977)中提及《外星人基地》构想，`cai-reference` 是该记录中的 1991 年墨稿。另两幅为 1991 年《外星人基地》（`cai-seti`，摄影 Mengjia Zhao）与 2020 年 Peaceful Earth（`cai-earth`，摄影 Wen-You Cai），图源为 [Cai Studio 东京展览图录](https://caiguoqiang.com/projects/projects-2023/ramble-in-the-cosmos-from-primeval-fireball-onward/)。所有档案图仅举例说明作品库的内容。项目方未逐件公布训练样本。 |
| 01 装置 | [古根海姆展览档案](https://caiguoqiang.com/projects/projects-2008/i-want-to-believe-srgm/)的 Inopportune: Stage One（David Heald © Solomon R. Guggenheim Foundation）和《草船借箭》（Hiro Ihara / Cai Studio）。[Falling Back to Earth](https://caiguoqiang.com/projects/project-2013/falling-back-to-earth/) 的 Heritage（© Queensland Art Gallery / Gallery of Modern Art）、Head On 和 Eucalyptus（Jon Linkins / QAGOMA）。 |
| 01 火药与爆破 | [MOCA 展览档案](https://caiguoqiang.com/projects/projects-2012/la-moca/)的 Mystery Circle、Crop Circles，摄影 Joshua White / JWPictures.com，MOCA 提供。[蔡工作室 2015 年记录](https://caiguoqiang.com/projects/projects-2015/)的 Sky Ladder 与 Life is a Milonga。 |
| 01 早期与近期作品 | [蔡工作室东京展图录](https://caiguoqiang.com/projects/projects-2023/ramble-in-the-cosmos-from-primeval-fireball-onward/)的 Space No. 1、Human Abode（Cai Studio）、Inverted Pyramid on the Moon（André Morin / Fondation Cartier pour l’art contemporain）、Nostalgia for Homeland 与 Frolicking on Ice in the Galaxy（Wen-You Cai）、QMoCA’s Universe（Mengjia Zhao）。 |
| 生成与叠图 | [蔡工作室英文稿](https://mailchi.mp/caiguoqiang/aicaipressrelease)实验一中的四张图版按原图比例转码。依次为第一轮四幅方案（`cai-suggestions`，1200 × 489）、蔡国强手动叠图（`cai-layer`，1200 × 430）和再次生成的两个倒影（`cai-mirror-a`、`cai-mirror-b`）。第 04、05 步沿用连续图带的模型和照片。 |
| 现场与反馈 | [蔡工作室供稿的中文记录](https://www.thepaper.cn/newsDetail_forward_22806977)刊登的[点燃瞬间](https://imagecloud.thepaper.cn/thepaper/image/248/625/905.gif)和[拍摄与实时反馈](https://imagecloud.thepaper.cn/thepaper/image/248/625/903.gif)。`cai-flash` 为 960 × 540、1.40 秒，`cai-live` 为 4.64 秒，原宽 563 像素，右侧补 1 像素以便编码。完整静音转码为 25 fps H.264，并保留第一帧作封面。 |
| 火药屏风 | [《月亮上的画布》七扇屏风全幅](https://caiguoqiang.com/wp-content/uploads/2023/07/2023_Canvas-on-the-Moon_Project-for-Extraterrestrials-No.-38-scaled.jpg)，2023。摄影 Mengjia Zhao，图片由 Cai Studio 提供，`cai-screen` 保留 2048 × 705。 |

## 第 49 页 · 多模态转换图

图中按任务和年份选用技术。2015 至 2025 取当年年底，2026 更新至 12 月 28 日。蓝线按当时的具体任务列出一种或多种方案。箭头上的「+N」表示还有 N 款工具，点选后可逐项比较。每对节点每个方向只画一条箭头。旁白与音乐、短片与实时交互在各自的方向内合并，表中按任务分列。线条的成熟度与是否需要额外步骤按第一项标注。若有可比评测，优先参考对应任务的数据。建筑等缺少统一榜单的任务，重点核对输出格式、实作条件和可用入口。论文日期有时早于所选年份。项目仓库、商用服务和在线榜单可能继续更新。

点选箭头再切换年份，可以对照同一对输入和输出。提取原有音轨与根据画面生成新音效的箭头方向相同，任务不同。颜色表示课堂对当年使用情况的估计。深色箭头表示在常见条件下可稳定使用的 AI 方法。蓝色箭头合并早期与发展中的方法，包括研究演示和仍需经常校正的工具。灰色箭头表示常规转换。实线表示直接转换，虚线表示需要补充输入或中间步骤，点划线表示 AI 调用软件。下表概述三个年份，其他案例及沿用关系见年度图层。

环上的 11 个节点按结果组织。照片、扫描线稿和深度图由像素组成。二维矢量用可编辑的路径表示线条和轮廓，包含 SVG 插画、建筑平面图等。NURBS 几何用非均匀有理 B 样条表示曲线或曲面。构件的属性和连接关系可以附在几何上。代码与运行后得到的几何分列。NeRF 和三维高斯能从新视角渲染画面。点云记录采样点，体素记录空间格子的值，这里合并为一组。短片和实时交互视频都输出连续画面，区别在于观众的操作能否改变下一帧。它们和多视图共用节点，重建时要核对视差和主体运动。

### 2015前 · 传统转换

「2015前」展示不依赖训练模型的传统转换。实线表示给定现有输入，可用默认设置一步得到所示结果，例如从视频中提取当前帧。虚线表示还要编排输入、设置参数或经过中间步骤，例如把图片排成序列再编码成视频。分类按图中所示的具体操作判断。切换到年份视图后，灰线上不再标注名称。

| 连接 | 方法与资料 | 操作 |
| --- | --- | --- |
| 文字 → 声音 | [eSpeak](https://espeak.sourceforge.net/) | eSpeak 用发音规则把文字拆成音素，再用共振峰合成器读出来。 |
| 代码 → 声音 | [Csound](https://csound.com/docs/manual/oscil.html) | 用 Csound 的 oscil 振荡器指定波形、频率和音量，合成一段声音。 |
| 代码 → 文字 | [pydoc](https://docs.python.org/3/library/pydoc.html) | Python 的 pydoc 读取函数签名和注释文档，排成说明页。 |
| 代码 → 图像 | [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/putImageData) | 用 Canvas 2D 的 putImageData 把代码算出的像素颜色写到画布。 |
| 文字 → 图像 | [FreeType](https://freetype.org/freetype2/docs/tutorial/step1.html) | FreeType 读取字体，按字号把每个字形光栅化成像素。 |
| 图像 → 视频 / 多视图 | [FFmpeg image2](https://ffmpeg.org/ffmpeg-formats.html#image2-1) | 给连续图片编号，用 FFmpeg 的 image2 指定帧率，编码成视频。 |
| 视频 / 多视图 → 图像 | [VLC 快照](https://docs.videolan.me/vlc-user/en/support/faq/vlcmediaplayer.html) | 在 VLC 里暂停视频，点「快照」把这一帧保存成图片。 |
| 声音 → 视频 / 多视图 | [showwaves](https://ffmpeg.org/ffmpeg-filters.html#showwaves) | 用 FFmpeg 的 showwaves 滤镜指定颜色和画幅，把录音画成随时间滚动的波形。 |
| 视频 / 多视图 → 声音 | [FFmpeg -vn](https://ffmpeg.org/ffmpeg.html#Streamcopy) | 用 FFmpeg 的 -vn 排除视频流，再用 -c:a copy 直接复制已有音轨。 |
| 网格 → 视频 / 多视图 | [Maya Batch](https://download.autodesk.com/global/docs/maya2014/en_us/files/Vari_Batch_render_a_still_or_animation.htm) | 在 Maya 里设置相机关键帧和帧段，用 Batch Render 渲染序列帧，再合成视频。 |
| 视频 / 多视图 → 点云 / 体素 | [Agisoft PhotoScan · 摄影测量](https://www.agisoft.com/pdf/photoscan-pro_1_2_en.pdf) | 摄影测量（Photogrammetry）。用重叠照片或视频抽帧，在 Agisoft PhotoScan 中匹配特征、解算机位，再做稠密匹配得到点云。 |
| 点云 / 体素 → 网格 | [泊松重建](https://www.hhoppe.com/proj/poissonrecon/) | 用泊松表面重建将带方向的点连成网格。先估计法线并统一朝向，再求解表面。 |
| 网格 → 点云 / 体素 | [ExtractPt](https://docs.mcneel.com/rhino/8/help/en-us/commands/extractpt.htm) | Rhino 的 ExtractPt 在每个网格顶点放置一个点，得到保留原顶点分布的点集。 |
| 点云 / 体素 → NURBS | [Rhino Patch](https://docs.mcneel.com/rhino/8/help/en-us/commands/patch.htm) | 先把点云分区，再用 Rhino 的 Patch 调整刚度和曲面分段，拟合各片曲面。 |
| NURBS → 网格 | [Rhino Mesh](https://docs.mcneel.com/rhino/8/help/en-us/commands/mesh.htm) | 用 Rhino 的 Mesh 命令按默认精度把 NURBS 曲面转成多边形网格。 |
| 网格 → NURBS | [MeshToNURB](https://docs.mcneel.com/rhino/8/help/en-us/commands/meshtonurb.htm) | Rhino 的 MeshToNURB 把每个多边形转成一片 NURBS 曲面。原来网格的棱角仍然保留。 |
| 文字 → 矢量 | [Illustrator 转曲](https://helpx.adobe.com/illustrator/desktop/design-with-text/edit-format-text/convert-type-to-outlines-and-set-anti-aliasing.html) | 用 Illustrator 的「创建轮廓」提取字形，转成能单独编辑锚点的矢量路径。 |
| 矢量 → 图像 | [Cairo](https://cairographics.org/manual/cairo-Image-Surfaces.html) | 用 Cairo 把矢量路径绘制到像素缓冲区，按目标尺寸保存成 PNG。 |
| 矢量 → NURBS | [ExtrudeCrv](https://docs.mcneel.com/rhino/8/help/en-us/commands/extrudecrv.htm) | 用 Rhino 的 ExtrudeCrv 沿进深拉伸拱窗的轮廓线。选择曲面输出，得到拱形的 NURBS 曲面。 |
| NURBS → 矢量 | [Make2D](https://docs.mcneel.com/rhino/8/help/en-us/commands/make2d.htm) | 在 Rhino 里选定投影视图和隐藏线设置，用 Make2D 提取二维轮廓。 |
| 代码 → 矢量 | [SVG path](https://www.w3.org/TR/SVG11/paths.html) | 用 SVG path 的 M、L、C 指令指定起点、直线和贝塞尔曲线，画出拱形窗框。 |
| 代码 → 网格 | [polyCreateFacet](https://help.autodesk.com/cloudhelp/2024/ENU/Maya-Tech-Docs/CommandsPython/polyCreateFacet.html) | 在 Maya 的 Python 里，用 polyCreateFacet 按顶点的坐标和顺序创建多边形。 |
| 网格 → 图像 | [POV-Ray](https://www.povray.org/documentation/view/3.6.1/292/) | 在 POV-Ray 里指定机位、光源和材质，用光线追踪把三角网格渲染成一张图。 |

[PhotoScan 历史版本记录](https://www.agisoft.com/pdf/photoscan_changelog.pdf)可核对稠密点云流程的年代。软件命令链接用于查阅用法，手册版本可能较新。

### 声画与交互

| 输入 → 输出 | 2018 | 2023 | 2026 |
|---|---|---|---|
| 代码 → 声音 | 常规操作 | 常规操作 | [数字合成](https://csound.com/docs/manual/oscil.html) |
| 声音 → 代码 | — | [VS Code Speech](https://code.visualstudio.com/updates/v1_84) | [Skydive](https://openai.com/index/meet-skydive/) · [Cursor Voice Chat](https://cursor.com/changelog/voice-chat) · [Typeless](https://www.typeless.com/use-cases) |
| 声音 → 文字 | [DFSMN](https://arxiv.org/abs/1803.05030) | [Whisper large-v3](https://huggingface.co/openai/whisper-large-v3) · [Paraformer](https://github.com/modelscope/FunASR) · [论文](https://arxiv.org/abs/2305.11013) | [Whisper large-v3-turbo](https://huggingface.co/openai/whisper-large-v3-turbo) · [豆包 ASR 2.0](https://docs.volcengine.com/docs/doubao-voice/bidirectional-streaming-automatic-speech-recognition-websocket?lang=zh) · [Qwen-Audio-3.1-ASR-Flash](https://www.qianwenai.com/models/qwen-audio-3.1-asr-flash) · [千问报告](https://qwenaudio.github.io/blog/asr-languages/) |
| 文字 → 声音（旁白） | [Tacotron 2](https://research.google/pubs/natural-tts-synthesis-by-conditioning-wavenet-on-mel-spectrogram-predictions/) | [XTTS v2](https://huggingface.co/coqui/XTTS-v2) · [发布](https://github.com/coqui-ai/TTS/discussions/3146) | [豆包 Seed-TTS 3.0](https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-websocket?lang=zh) · [Qwen-Audio-3.1-TTS-Plus](https://www.qianwenai.com/models/qwen-audio-3.1-tts-plus) · [千问评测](https://qwenaudio.github.io/blog/tts-plus-artificial-analysis/) |
| 文字 → 声音（音乐） | — | [MusicGen](https://arxiv.org/abs/2306.05284) | [Suno v6.1](https://suno.com/release-notes/v6-1-based-on-your-feedback) · [豆包音乐](https://docs.volcengine.com/docs/audio-video-understanding-and-processing/product-overview-1?lang=zh) |
| 文字 → 代码 | [TRANX](https://arxiv.org/abs/1810.02720) | [GPT-4](https://openai.com/index/gpt-4-research/) | [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) · [Gemini 4 Neon](https://deepmind.google/models/model-cards/gemini-4-neon/) · [Qwen Code](https://github.com/QwenLM/qwen-code) · [GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/chat-with-copilot/chat-in-ide) · [DeepSeek V4.1 Flash](https://api-docs.deepseek.com/updates/) |
| 代码 → 文字 | [code2seq](https://arxiv.org/abs/1808.01400) | [CodeT5+](https://arxiv.org/abs/2305.07922) | [Gemini 4 Neon](https://deepmind.google/models/model-cards/gemini-4-neon/) · [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) · [Qwen Code](https://github.com/QwenLM/qwen-code) · [GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/chat-with-copilot/chat-in-ide) · [DeepSeek V4.1 Flash](https://api-docs.deepseek.com/updates/) |
| 文字 → 图像 | [AttnGAN](https://github.com/taoxugit/AttnGAN) · [论文](https://arxiv.org/abs/1711.10485) | [DALL·E 3](https://openai.com/index/dall-e-3/) · [状态](https://developers.openai.com/api/docs/models/dall-e-3) | [GPT Image 2.6 Sunburst](https://openai.com/index/introducing-images-2-6/) · [Gemini Nano Banana 3](https://aistudio.google.com/docs/models/gemini-nano-banana-3) · [Midjourney V9](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version) · [评测](https://artificialanalysis.ai/embed/text-to-image-leaderboard/leaderboard/text-to-image) |
| 图像 → 文字 | [YOLOv3](https://pjreddie.com/darknet/yolo/) · [论文](https://arxiv.org/abs/1804.02767) | [RT-DETR](https://github.com/lyuwenyu/RT-DETR) · [论文](https://arxiv.org/abs/2304.08069) | [YOLO26n](https://docs.ultralytics.com/models/yolo26) |
| 文字 → 视频 | [TGANs-C](https://arxiv.org/abs/1804.08264) | [VideoCrafter1](https://github.com/AILab-CVC/VideoCrafter) · [论文](https://arxiv.org/abs/2310.19512) | [智象元一 · HiDream-O1-Video-1.1](https://hiharness.ai/docs/hidream_o/video/introduction.html) · [Seedance 2.6](https://docs.volcengine.com/docs/ark/seedance-2-5-and-2-6?lang=zh) · [MiniMax H3](https://platform.minimax.io/docs/guides/video-generation) · [Muse Video 2](https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/) · [评测](https://arena.ai/leaderboard/video/text-to-video) |
| 视频 → 文字 | [DenseCap · Masked Transformer](https://github.com/salesforce/densecap) · [论文](https://arxiv.org/abs/1804.00819) | [Vid2Seq](https://arxiv.org/abs/2302.14115) | [Gemini 4 Neon](https://ai.google.dev/gemini-api/docs/video-understanding) · [报告](https://deepmind.google/models/model-cards/gemini-4-neon/) |
| 图像 → 视频 | [MD-GAN](https://github.com/weixiong-ur/mdgan) · [论文](https://arxiv.org/abs/1709.07592) | [Stable Video Diffusion XT](https://huggingface.co/stabilityai/stable-video-diffusion-img2vid-xt) · [论文](https://arxiv.org/abs/2311.15127) | [智象元一 · HiDream-O1-Video-1.1](https://hiharness.ai/docs/hidream_o/video/introduction.html) · [Kling 4.5 Preview](https://fal.ai/models/kling/v4.5-preview/image-to-video) · [Seedance 2.6](https://docs.volcengine.com/docs/ark/seedance-2-5-and-2-6?lang=zh) · [MiniMax H3](https://platform.minimax.io/docs/guides/video-generation) · [评测](https://artificialanalysis.ai/video/leaderboard/image-to-video) |
| 声音 → 视频 | [Temporal GAN](https://arxiv.org/abs/1805.09313) | [SadTalker](https://github.com/OpenTalker/SadTalker) · [论文](https://arxiv.org/abs/2211.12194) | [LiveAvatar 1.1](https://github.com/Alibaba-Quark/LiveAvatar) |
| 视频 → 声音 | [Visual to Sound](https://research.adobe.com/publication/visual-to-sound-generating-natural-sound-for-videos-in-the-wild/) | [Diff-Foley](https://arxiv.org/abs/2306.17203) | [Seed Audio 1.5](https://seed.bytedance.com/en/blog/introducing-seed-audio-1-5-audio-creation-for-professional-production) · [Omni2Sound](https://github.com/omni2sound/Omni2Sound) · [Omni2Sound 论文](https://arxiv.org/abs/2601.02731) |
| 图像 → 视频（实时交互） | — | — | [LingBot-World 2](https://github.com/robbyant/lingbot-world-v2) · [论文](https://arxiv.org/abs/2607.07534) |
| 文字 → 视频（实时交互） | — | — | [Genie 4](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/) · [报告](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/) |

声音包含人声、音乐与环境音。转写可用 Whisper，讲座实时字幕可用豆包流式识别。旁白和音乐合在文字到声音的一条箭头里。字节跳动的豆包 Seed-TTS 生成旁白，豆包音乐和 Suno 可生成歌曲或器乐。Seed Audio 1.5 可以参考视频生成与动作同步的声音。

说出修改要求时，Cursor 的语音对话能把要求交给编程助手。Skydive 可操作桌面应用并输入要求，Typeless 将口述整理成文字提示。后两种做法需要搭配编程助手完成代码修改。

两条短片路径都以智象元一的 HiDream O1 为例，同时收录 Seedance 2.6 和 MiniMax H3。HiDream-O1-Video-1.1 支持纯文字、首帧、首尾帧和多素材参考。十张图的上限适用于参考模式。MiniMax H3 可以只给结束画面。展开同一箭头可以比较实时交互视频，模型随观众操作继续生成画面。

2026 年生成类推荐分别参照正文中链接的 Artificial Analysis 文生图、Arena 文生视频及 Artificial Analysis 图生视频偏好评测。它们比较不同任务，排名会变。语音推荐侧重中文、中英混讲和声音控制。检测路线只取类别名称。原 DALL·E 3 API 已下线。视频抽帧沿用灰线。LingBot 和 Genie 还可输入动作，展开对应的视频箭头可跳转到课件里的演示。

### 年度图层 · 各方向的补充来源

每年取截至当年已有公开资料的代表案例。下表补充 2018、2023、2026 三个重点年份的对照表，未更新的方向沿用上一项。选入年份与首次发表年份可能不同。同一方向的常规操作转为 AI 案例时，原位置的灰线会变蓝。右上角显示当前年份和筛选范围内的连接总数。蓝色和灰色箭头都计入，双向计两条，同一方向有多种方法仍计一条。

| 方向 | 年份与依据 |
| --- | --- |
| 文字 → 图像 | 2015 [alignDRAW](https://arxiv.org/abs/1511.02793) · 2016 [GAN-CLS](https://arxiv.org/abs/1605.05396) · 2017 [StackGAN++](https://arxiv.org/abs/1710.10916) · 2019 [DM-GAN](https://arxiv.org/abs/1904.01310) · 2020 [DF-GAN](https://arxiv.org/abs/2008.05865) · 2021 [DALL·E](https://arxiv.org/abs/2102.12092) · 2022 [DALL·E 2](https://arxiv.org/abs/2204.06125) · 2024 [SD3](https://arxiv.org/abs/2403.03206) · 2025 [GPT-4o](https://openai.com/index/introducing-4o-image-generation/) |
| 图像 → 文字 | 2015 [Faster R-CNN](https://arxiv.org/abs/1506.01497) · 2016 [YOLOv2](https://arxiv.org/abs/1612.08242) · 2017 [RetinaNet](https://arxiv.org/abs/1708.02002) · 2019 [CenterNet](https://arxiv.org/abs/1904.07850) · 2020 [DETR](https://arxiv.org/abs/2005.12872) · 2021 [YOLOX](https://arxiv.org/abs/2107.08430) · 2022 [YOLOv7](https://arxiv.org/abs/2207.02696) · 2024 [YOLOv10](https://arxiv.org/abs/2405.14458) · 2025 [YOLOv12](https://arxiv.org/abs/2502.12524) |
| 文字 → 视频 / 多视图 | 2016 [Sync-DRAW](https://arxiv.org/abs/1611.10314v1) · 2017 [Li et al.](https://arxiv.org/abs/1710.00421) · 2019 [Balaji et al.](https://ijcai.org/proceedings/2019/276) · 2021 [NÜWA](https://arxiv.org/abs/2111.12417) · 2022 [Make-A-Video](https://arxiv.org/abs/2209.14792) · 2024 [CogVideoX](https://arxiv.org/abs/2408.06072) · 2025 [Seedance 1.0](https://arxiv.org/abs/2506.09113) |
| 图像 → 视频 / 多视图 | 2015 [Yang et al.](https://papers.nips.cc/paper_files/paper/2015/hash/109a0ca3bc27f3e96597370d5c8cf03d-Abstract.html) · 2016 [VGAN](https://arxiv.org/abs/1609.02612) · 2017 [Chen et al.](https://arxiv.org/abs/1706.04124) · 2019 [FOMM](https://papers.nips.cc/paper/2019/hash/31c0b36aef265d9221af80872ceb62f9-Abstract.html) · 2020 [Eulerian](https://arxiv.org/abs/2011.15128) · 2022 [Make-A-Video](https://makeavideo.studio/) · 2024 [ConsistI2V](https://arxiv.org/abs/2402.04324) · 2025 [Seedance 1.0](https://arxiv.org/abs/2506.09113) |
| 视频 / 多视图 → 文字 | 2015 [S2VT](https://arxiv.org/abs/1505.00487) · 2016 [Long et al.](https://arxiv.org/abs/1612.00234) · 2017 [DenseCap](https://arxiv.org/abs/1705.00754) · 2019 [SDVC](https://arxiv.org/abs/1904.03870) · 2020 [MART](https://arxiv.org/abs/2005.05402) · 2021 [PDVC](https://arxiv.org/abs/2108.07781) · 2022 [MV-GPT](https://arxiv.org/abs/2201.08264) · 2024 [Gemini 1.5](https://arxiv.org/abs/2403.05530) · 2025 [Qwen2.5-VL](https://arxiv.org/abs/2502.13923) |
| 声音 → 文字 | 2015 [Deep Speech 2](https://arxiv.org/abs/1512.02595) · 2016 [Microsoft ASR · Switchboard](https://arxiv.org/abs/1610.05256) · 2017 [LAS](https://arxiv.org/abs/1712.01769) · 2019 [Gboard](https://research.google/blog/an-all-neural-on-device-speech-recognizer/) · 2020 [wav2vec 2.0](https://arxiv.org/abs/2006.11477) · 2021 [XLS-R](https://arxiv.org/abs/2111.09296) · 2022 [Whisper](https://openai.com/index/whisper/) · 2024 [Whisper turbo](https://github.com/openai/whisper/discussions/2363) · 2025 [GPT-4o ASR](https://openai.com/index/introducing-our-next-generation-audio-models/) |
| 文字 → 声音 | 2015 [LSTM-RNN](https://research.google/pubs/unidirectional-long-short-term-memory-recurrent-neural-network-with-recurrent-output-layer-for-low-latency-speech-synthesis/) · 2016 [WaveNet](https://arxiv.org/abs/1609.03499) · 2017 [Tacotron](https://arxiv.org/abs/1703.10135) · 2019 [FastSpeech](https://arxiv.org/abs/1905.09263) · 2020 [FastSpeech 2](https://arxiv.org/abs/2006.04558) · 2021 [VITS](https://arxiv.org/abs/2106.06103) · 2022 [NaturalSpeech](https://arxiv.org/abs/2205.04421) · 2024 [F5-TTS](https://arxiv.org/abs/2410.06885)、[Suno v4](https://suno.com/blog/v4) · 2025 [GPT-4o mini TTS](https://openai.com/index/introducing-our-next-generation-audio-models/)、[Suno v5](https://suno.com/release-notes) |
| 声音 → 视频 / 多视图 | 2017 [Speech2Vid](https://arxiv.org/abs/1705.02966) · 2019 [Voice Puppetry](https://arxiv.org/abs/1912.05566) · 2020 [Wav2Lip](https://arxiv.org/abs/2008.10010) · 2021 [Audio2Head](https://arxiv.org/abs/2107.09293) · 2022 [StyleHEAT](https://arxiv.org/abs/2203.04036) · 2024 [EMO](https://arxiv.org/abs/2402.17485) · 2025 [OmniHuman-1](https://arxiv.org/abs/2502.01061) |
| 视频 / 多视图 → 声音 | 2015 [Owens et al.](https://arxiv.org/abs/1512.08512) · 2017 [Visual to Sound](https://arxiv.org/abs/1712.01393) · 2020 [AutoFoley](https://arxiv.org/abs/2002.10981) · 2021 [SpecVQGAN](https://arxiv.org/abs/2110.08791) · 2022 [VarietySound](https://arxiv.org/abs/2211.10666) · 2024 [MMAudio](https://arxiv.org/abs/2412.15322) · 2025 [Hunyuan Foley](https://arxiv.org/abs/2508.16930) |
| 文字 → 代码 | 2016 [LPN](https://arxiv.org/abs/1603.06744) · 2017 [Yin & Neubig](https://arxiv.org/abs/1704.01696) · 2019 [IRNet](https://arxiv.org/abs/1905.08205) · 2020 [RAT-SQL](https://aclanthology.org/2020.acl-main.677/) · 2021 [Codex](https://arxiv.org/abs/2107.03374) · 2022 [AlphaCode](https://arxiv.org/abs/2203.07814) · 2024 [Copilot Edits](https://github.blog/changelog/2024-12-18-announcing-github-copilot-free/) · 2025 [Codex](https://openai.com/index/introducing-codex/) |
| 代码 → 文字 | 2016 [CODE-NN](https://aclanthology.org/P16-1195/) · 2017 [CodeSum](https://arxiv.org/abs/1708.01837) · 2019 [AST + GRU](https://arxiv.org/abs/1902.01954) · 2020 [CodeBERT](https://arxiv.org/abs/2002.08155) · 2021 [CodeT5](https://arxiv.org/abs/2109.00859) · 2022 [UniXcoder](https://arxiv.org/abs/2203.03850) · 2024 [Copilot Chat](https://github.blog/changelog/2024-01-30-code-faster-and-better-with-github-copilots-new-features-in-visual-studio/) · 2025 [Codex](https://openai.com/index/introducing-codex/) |
| 声音 → 代码 | 2020 [Serenade](https://serenade.ai/blog/creating-serenade/) · 2022 [Hey GitHub](https://github.blog/news-insights/product-news/everything-new-from-github-universe-2022/) · 2023 [VS Code Speech](https://code.visualstudio.com/updates/v1_84) · 2024 [Hey Code](https://github.blog/changelog/2024-02-12-vs-code-copilot-chat-january-2024-version-0-12/) · 2025 [Cursor 2.0](https://cursor.com/changelog/2-0) |
| 图像 → 网格 | 2015 [Kar et al.](https://arxiv.org/abs/1411.6069) · 2017 [NMR](https://arxiv.org/abs/1711.07566) · 2019 [Mesh R-CNN](https://arxiv.org/abs/1906.02739) · 2020 [PIFuHD](https://arxiv.org/abs/2004.00452) · 2021 [MCMR](https://arxiv.org/abs/2110.11256) · 2022 [GenMesh](https://arxiv.org/abs/2208.02676) · 2024 [TripoSR](https://arxiv.org/abs/2403.02151) · 2025 [Hunyuan3D 2](https://arxiv.org/abs/2501.12202) |
| 图像 → 点云 / 体素 | 2016 [3D-R2N2](https://arxiv.org/abs/1604.00449) · 2017 [PSGN](https://arxiv.org/abs/1612.00603) · 2019 [Pix2Vox](https://arxiv.org/abs/1901.11153) · 2020 [Pix2Vox++](https://arxiv.org/abs/2006.12250) · 2022 [Point-E](https://arxiv.org/abs/2212.08751) · 2024 [MoGe](https://arxiv.org/abs/2410.19115) · 2025 [MoGe-2](https://arxiv.org/abs/2507.02546) |
| 文字 → 点云 / 体素 | 2021 [CLIP-Forge](https://arxiv.org/abs/2110.02624) · 2022 [Point-E](https://arxiv.org/abs/2212.08751) |
| 文字 → 网格 | 2022 [Magic3D](https://arxiv.org/abs/2211.10440) · 2024 [Hunyuan3D](https://arxiv.org/abs/2411.02293) · 2025 [Marble](https://worldlabs.ai/blog/marble-world-model) |
| 视频 / 多视图 → 点云 / 体素 | 2019 [CasMVSNet](https://arxiv.org/abs/1912.06378) · 2020 [PatchmatchNet](https://arxiv.org/abs/2012.01411) · 2021 [NeuralRecon](https://arxiv.org/abs/2104.00681) · 2022 [SimpleRecon](https://arxiv.org/abs/2208.14743) · 2024 [MASt3R](https://arxiv.org/abs/2406.09756) · 2025 [VGGT](https://arxiv.org/abs/2503.11651) |
| 视频 / 多视图 → NeRF / 3DGS | 2020 [NeRF](https://arxiv.org/abs/2003.08934) · 2021 [mip-NeRF](https://arxiv.org/abs/2103.13415) · 2022 [Instant-NGP](https://arxiv.org/abs/2201.05989) · 2024 [InstantSplat](https://arxiv.org/abs/2403.20309) · 2025 [AnySplat](https://arxiv.org/abs/2505.23716) |
| 文字 → NeRF / 3DGS | 2021 [Dream Fields](https://arxiv.org/abs/2112.01455) · 2022 [DreamFusion](https://arxiv.org/abs/2209.14988) · 2024 [LGM](https://arxiv.org/abs/2402.05054) · 2025 [Marble](https://worldlabs.ai/blog/marble-world-model) |
| 图像 → NeRF / 3DGS | 2020 [pixelNeRF](https://arxiv.org/abs/2012.02190) · 2022 [SinNeRF](https://arxiv.org/abs/2204.00928) · 2024 [TRELLIS](https://arxiv.org/abs/2412.01506) · 2025 [SHARP](https://arxiv.org/abs/2512.10685) |
| 点云 / 体素 → NURBS | 2020 [ParSeNet](https://arxiv.org/abs/2003.12181) · 2021 [NURBS-Diff](https://arxiv.org/abs/2104.14547) |
| 文字 → 矢量 | 2021 [CLIPDraw](https://arxiv.org/abs/2106.14843) · 2022 [VectorFusion](https://arxiv.org/abs/2211.11319) · 2024 [Recraft V3](https://www.recraft.ai/blog/recraft-introduces-a-revolutionary-ai-model-that-thinks-in-design-language) · 2025 [OmniSVG](https://arxiv.org/abs/2504.06263) |
| 图像 → 矢量 | 2017 [Floorplan](https://openaccess.thecvf.com/content_ICCV_2017/papers/Liu_Raster-To-Vector_Revisiting_Floorplan_ICCV_2017_paper.pdf) · 2020 [Deep Vector](https://arxiv.org/abs/2003.05471) · 2022 [LIVE](https://arxiv.org/abs/2206.04655) · 2024 [SuperSVG](https://arxiv.org/abs/2406.09794) · 2025 [OmniSVG](https://arxiv.org/abs/2504.06263) |
| 文字 → NURBS | 2025 [NURBGen](https://arxiv.org/abs/2511.06194) |
| 视频 / 多视图 → 4DGS | 2024 [L4GM](https://arxiv.org/abs/2406.10324) · 2025 [4DGT](https://arxiv.org/abs/2506.08015) |
| 图像 → 4DGS | 2024 [Disco4D](https://arxiv.org/abs/2409.17280) · 2025 [DLA](https://arxiv.org/abs/2507.15979) |
| 文字 → 4DGS | 2023 [AYG](https://arxiv.org/abs/2312.13763) · 2025 [STP4D](https://arxiv.org/abs/2504.18318) |
| NeRF / 3DGS → 4DGS | 2024 [Gaussians2Life](https://arxiv.org/abs/2411.19233) |

### 4DGS · 动态高斯

图上把可换机位、可选择时间的动态高斯放在视频与 NeRF / 3DGS 之间。以舞者为例，固定时间可以绕到背面，固定机位可以继续看动作。这里包括让三维高斯随时间变形的 [4D-GS](https://arxiv.org/abs/2310.08528v1) 和直接表示时空的 [4D Gaussians](https://arxiv.org/abs/2310.10642v1)。不同方法保存运动的方式各异，文件未必能互换。2020 年前 NeRF 的位置保留灰点，2023 年加入三维高斯，同时点亮 4DGS。

| 输入 → 输出 | 2023 | 2026 |
|---|---|---|
| 视频 / 多视图 → 4DGS | [4D-GS 论文](https://arxiv.org/abs/2310.08528v1) · [作者代码](https://github.com/hustvl/4DGaussians) | [Gracia 多机位制作](https://gracia.ai/4dgs) · [FreeTimeGS 多视角重建](https://zju3dv.github.io/freetimegs/) · [TracksTo4DGS 单目研究](https://research.nvidia.com/labs/par/projects/tracks-to-4dgs/) |
| 二维图像 → 4DGS | [DreamGaussian4D](https://arxiv.org/abs/2312.17142) · [作者代码](https://github.com/jiawei-ren/dreamgaussian4d) | [TESLA](https://weiqi-zhang.github.io/TESLA/) 另需描述动作 · [推理代码](https://github.com/weiqi-zhang/TESLA) |
| 文字 → 4DGS | [Align Your Gaussians](https://arxiv.org/abs/2312.13763) | [4DHumanDiff](https://arxiv.org/abs/2607.27634) 只演示动态人体 |
| 静态 3DGS → 4DGS | — | [Gaussians2Life](https://wimmerth.github.io/gaussians2life.html) 将参考视频里的动作转到三维高斯 |

Gracia 需要多机位拍摄。TracksTo4DGS 从单目视频估计三维轨迹，属于研究方法。TESLA、4DHumanDiff 和 Gaussians2Life 展示不同的生成任务，和实拍重建分开列出。

反向的灰线表示从已有动态高斯选取结果。用选好的相机和时间线可以[渲染静帧或导出视频](https://github.com/hustvl/4DGaussians/blob/master/render.py#L40-L86)。2023 年的 4D-GS 可以求出某一时刻的三维高斯，图上用虚线表示。2026 视图以作者的[逐帧导出工具](https://github.com/hustvl/4DGaussians/blob/master/export_perframe_3DGS.py#L90-L101)为例，保存的 3DGS 仍可换视角，但不再含有运动。还可以从[动态三维高斯](https://arxiv.org/abs/2308.09713v1)中选定一个时刻，[读取高斯中心作为点云](https://github.com/JonathonLuiten/Dynamic3DGaussians/blob/main/visualize.py#L184-L194)。这些点不一定在物体表面。

### 矢量与三维

| 输入 → 输出 | 2018 | 2023 | 2026 |
|---|---|---|---|
| 文字 → NeRF / 3DGS | — | [Shap-E](https://github.com/openai/shap-e) · [论文](https://arxiv.org/abs/2305.02463) | [World Labs Atlas](https://docs.atlas.worldlabs.ai/task-overview) · [Aholo World](https://labs.aholo.ai/api-docs/en/intro) · [Tripo Image to Gaussian Splat](https://developers.tripo3d.ai/en/docs/generation-image-to-splat) · [Atlas 导出](https://docs.atlas.worldlabs.ai/scene-to-splats) · [Tripo 文生图](https://developers.tripo3d.ai/en/docs/generation-text-to-image) |
| 文字 → 点云 / 体素 | [Text2Shape](https://svl.stanford.edu/projects/text2shape/) | [XCube](https://research.nvidia.com/labs/toronto-ai/xcube/) · [论文](https://arxiv.org/abs/2312.03806) | [DVD](https://github.com/TeCai/DVD) · [论文](https://arxiv.org/abs/2605.07971) · [XCube](https://research.nvidia.com/labs/toronto-ai/xcube/) · [Point-E](https://github.com/openai/point-e) |
| 文字 → 网格 | — | [Text2Room](https://github.com/lukasHoel/text2room) · [论文](https://arxiv.org/abs/2303.11989) | [Tripo H3.5](https://developers.tripo3d.ai/en/models/v3-5) · [Meshy 7.5](https://docs.meshy.ai/en/api/v2/text-to-3d) · [Hy3D 3.6](https://cloud.tencent.com/act/pro/hy3d-3.6) · [Aholo3D](https://labs.aholo.ai/api-docs/skills/lux3d) |
| 图像 → 网格 | [Pixel2Mesh](https://arxiv.org/abs/1804.01654) | [One-2-3-45](https://github.com/One-2-3-45/One-2-3-45) · [论文](https://arxiv.org/abs/2306.16928) | [Tripo H3.5](https://developers.tripo3d.ai/en/models/v3-5) · [World Labs Martel](https://worldlabs.ai/blog/martel) · [Meshy 7.5](https://docs.meshy.ai/en/api/image-to-3d) · [Hy3D 3.6](https://cloud.tencent.com/act/pro/hy3d-3.6) · [Aholo3D](https://labs.aholo.ai/api-docs/skills/lux3d) · [评测](https://www.benchmark.ai/image-to-3d) · [几何评测](https://www.top3d.ai/leaderboard?type=geometry) |
| 图像 → 点云 / 体素 | [Matryoshka](https://arxiv.org/abs/1804.10975) | [PC²](https://github.com/lukemelas/projection-conditioned-point-cloud-diffusion) · [论文](https://arxiv.org/abs/2302.10668) | [MoGe-3](https://microsoft.github.io/MoGe-3/) · [论文](https://arxiv.org/abs/2607.17967) · [OmniPoint](https://botaoye.github.io/omnipoint/) · [OmniPoint 论文](https://arxiv.org/abs/2609.09394) · [DVD](https://github.com/TeCai/DVD) |
| 图像 → NeRF / 3DGS | — | [DreamGaussian](https://github.com/dreamgaussian/dreamgaussian) · [论文](https://arxiv.org/abs/2309.16653) | [Apple SHARP](https://github.com/apple-aiml-research/ml-sharp) · [World Labs Atlas](https://docs.atlas.worldlabs.ai/task-overview) · [World Labs Martel](https://worldlabs.ai/blog/martel) · [Tripo Image to Gaussian Splat](https://developers.tripo3d.ai/en/docs/generation-image-to-splat) · [TripoSplat](https://github.com/VAST-AI-Research/TripoSplat) · [Aholo World](https://labs.aholo.ai/api-docs/en/intro) · [Atlas 导出](https://docs.atlas.worldlabs.ai/scene-to-splats) · [TripoSplat 论文](https://arxiv.org/abs/2605.16355) |
| 视频 → 点云 / 体素 | [MVSNet](https://github.com/YoYo000/MVSNet) · [论文](https://arxiv.org/abs/1804.02505) | [DUSt3R](https://github.com/naver/dust3r) · [论文](https://arxiv.org/abs/2312.14132v1) | [Pi4](https://github.com/yyfz/Pi4) · [论文](https://arxiv.org/abs/2611.23144) |
| 视频 → NeRF / 3DGS | — | [3DGS](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) · [代码](https://github.com/graphdeco-inria/gaussian-splatting) | [Postshot](https://www.jawset.com/user-guide/postshot/1.1.1596/getting-started) · [Nerfstudio Nerfacto](https://docs.nerf.studio/nerfology/methods/nerfacto.html) · [Inria 3DGS](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) · [EcoSplat](https://github.com/KAIST-VICLab/EcoSplat) · [Nerfstudio 视频处理](https://docs.nerf.studio/quickstart/custom_dataset.html) · [EcoSplat 演示](https://kaist-viclab.github.io/ecosplat-site/) |
| 点云 / 体素 → NURBS | 常规操作 | [NURBS-Diff](https://github.com/idealab-isu/NURBSDiff) · [论文](https://arxiv.org/abs/2104.14547) | [GeoDeep-NURBS](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7560354) · [NURBSFit](https://github.com/lizOnly/nurbsfit) |
| 文字 → 二维矢量 | 常规转曲 | [Firefly Vector Model](https://blog.adobe.com/en/publish/2023/10/10/revolutionizing-graphic-design-try-out-latest-innovative-adobe-illustrator-features) | [Recraft V4 Vector](https://www.recraft.ai/ai-models/recraft) · [Adobe Illustrator](https://www.adobe.com/products/illustrator/text-to-vector-graphic.html) · [QuiverAI Arrow 2.5](https://docs.quiver.ai/developers/models/arrow-2-5) |
| 图像 → 二维矢量 | [Kim 等，线稿分割与矢量化](https://cgl.ethz.ch/publications/papers/paperKim18a.php) | [Vectorizer.AI](https://vectorizer.ai/) · [2023 年示例](https://gigazine.net/gsc_news/en/20230514-vectorizer-ai) | [Recraft Vectorizer Pro](https://www.recraft.ai/blog/vectorizer-pro) · [Vectorizer.AI](https://vectorizer.ai/) · [QuiverAI Arrow 2.5](https://docs.quiver.ai/developers/models/arrow-2-5) |
| 文字 → NURBS 几何 | — | — | [Rhino MCP Platform](https://mcneel.github.io/RhinoAI/) · [Rhino 创建 NURBS 曲面](https://developer.rhino3d.com/api/rhinoscript/surface_and_polysurface_methods/addnurbssurface.htm) |

文字生成三维高斯以 Atlas 为例，先生成首图，再补相机位姿、深度和视角，最后导出 SPZ。Apple SHARP 能从单张图生成三维高斯，适合在原视角附近移动机位。绕拍视频可用 Postshot 重建三维高斯，或用 Nerfstudio 的 Nerfacto 拟合 NeRF。World Labs 在 Atlas 之后公布的 [Martel 研究演示](https://worldlabs.ai/blog/martel) 可以从一张图生成整片场景，输出带材质的三角网格或三维高斯。

2020 年从 NeRF 反投影深度图，2023 年起也可以从三维高斯提取点。灰线表示已有场景的几何转换。可以把 [NeRF 深度反投影成点云](https://github.com/nerfstudio-project/nerfstudio/blob/main/nerfstudio/exporter/exporter_utils.py)，或读取 [3DGS 的高斯中心坐标](https://github.com/graphdeco-inria/gaussian-splatting/blob/main/scene/gaussian_model.py#L206-L235)，再做[点云体素化](https://www.open3d.org/docs/release/tutorial/geometry/voxelization.html)。中心点不一定落在物体表面。也可以[根据高斯不透明度划分体素](https://developer.playcanvas.com/user-manual/splat-transform/collision/)。

文字生成体素可用 DVD、XCube。Point-E 的 text2pointcloud 纯文本支路可以直接生成简单物件的彩色点云。图像输入时，MoGe-3 估计可见表面上逐像素的三维点，OmniPoint 也支持全景和鱼眼照片。DVD 能按参考图生成物件的稀疏体素，遮挡处是模型的推测。三维高斯单列，Tripo 可先从文字生成图片，再将图片转为三维高斯。Aholo World 可直接用文字或图片生成室内场景。

生成网格时，Tripo、Meshy、混元和 Aholo3D 都接受文字或图片。图生网格的 [Rapidata 评测](https://www.benchmark.ai/image-to-3d) 比较单图生成物体的几何与还原度，[Top 3D 的几何榜](https://www.top3d.ai/leaderboard?type=geometry) 用去掉贴图的模型比较外形。这两项结果都不能直接推断文生网格的表现，也没有衡量布线是否便于修改。P31 的 Tripo 案例拍摄于 2024 年，未确认当时的具体版本。

矢量示例用同一扇拱窗。2018 年的论文先辨认交叉处的笔画，再分别描成路径。2023 年可以从线稿描摹，也可以直接用文字生成矢量图。把拱线沿进深方向[拉伸成曲面](https://docs.mcneel.com/rhino/8/help/en-us/commands/extrudecrv.htm)，也可以把曲面[投影成二维线条](https://docs.mcneel.com/rhino/8/help/en-us/commands/make2d.htm)。这两步都是常规几何操作。矢量图的锚点可以编辑，实际尺寸仍需核对。

点划线表示 AI 通过 MCP 调用 Rhino 建立可编辑曲面，需要安装连接工具并允许写入模型。GeoDeep-NURBS 是研究预印本。另列的 [NURBSFit](https://lizonly.github.io/publication/nurbsfit) 通过几何优化拟合多片曲面，可用于实际扫描点云。

其余灰线覆盖从辐射场或三维高斯渲染静帧与视频、[点云重建曲面](https://www.open3d.org/docs/latest/tutorial/geometry/surface_reconstruction.html)、导出网格顶点、[体素化](https://www.open3d.org/docs/latest/tutorial/geometry/voxelization.html)、[网格与曲面转换](https://docs.mcneel.com/rhino/8/help/en-us/commands/meshtonurb.htm)、矢量图栅格化、运行代码绘制路径或创建模型、网格渲染。直接导出网格顶点得到点云。若要均匀覆盖表面，需要另行采样。将网格面转为曲面片无法直接恢复原有的光滑曲面与控制点。

## 第 51 页 · 视觉、语言与世界模型的技术谱系

谱系图采用代表性节点，实线表示方法延续、同系列版本或分支，虚线表示借用技术、架构或输入。无箭头的点线连接可比较的任务。不同团队的模型可在同一条线上。点选节点后显示跨越其他节点的版本连线。节点的年份按相应论文或公开演示标注。图上的时间轴压缩了 1989 至 2006 年和 2006 至 2012 年两段，2025 年 1 月至 2026 年 12 月按月展开。「早期方法」放大截至 2024 年的主要方法，两个近期视图保留 2021 至 2024 年作为参照。点选节点可查看说明与原始资料。第 52 页的年表收录了谱系图中的全部节点。

[GPT-1](https://openai.com/index/language-unsupervised/) 于 2018 年 6 月公开，[BERT](https://arxiv.org/abs/1810.04805) 于 10 月公开。两者从 [Transformer](https://arxiv.org/abs/1706.03762) 分出，分别演示续写与双向填空。[ViT 的第 3.1 节](https://arxiv.org/pdf/2010.11929) 说明了它借用 BERT 分类标记的做法。

[FlowNet](https://arxiv.org/abs/1504.06852) 估计像素如何移动。[2016 年视频风格迁移论文第 4 页](https://arxiv.org/pdf/1604.08610#page=4) 采用 DeepFlow 和 EpicFlow。[后续多帧论文](https://arxiv.org/abs/1708.04538) 把 [Johnson 等人的前馈风格迁移](https://arxiv.org/abs/1603.08155) 扩展到视频，[作者代码说明](https://github.com/manuelruder/fast-artistic-videos) 明确了实验使用 [FlowNet 2.0](https://arxiv.org/abs/1612.01925)。这里的 FFN 指一次前向计算完成换风格的网络，在 Transformer 内则指逐位置前馈网络。视频风格迁移与 Sora 的点线表示二者都要保持跨帧连贯。第 17 页的插帧使用 OpenCV DIS。

[2006 年能量模型教程](https://yann.lecun.org/exdb/publis/pdf/lecun-06.pdf) 介绍如何用能量描述匹配程度。第 33 页展示 [Du 与 Mordatch 的图像采样](https://arxiv.org/abs/1903.08689)。[NCSN](https://arxiv.org/abs/1907.05600) 直接学习不同噪声水平的得分。[DDPM](https://arxiv.org/abs/2006.11239) 把去噪得分匹配与[早期扩散模型](https://arxiv.org/abs/1503.03585)联系起来。早期扩散和能量采样分别入图。

动作驱动视频生成按输入和输出归类。[Cosmos 第 6 节](https://arxiv.org/html/2501.03575v1) 和 [Cosmos 3 的动作前向动力学示例](https://huggingface.co/nvidia/Cosmos3-Nano#action-forward-dynamics) 包含镜头位姿或机械臂动作控制。[Dreamer 4](https://arxiv.org/html/2509.24527v1) 根据键鼠动作预测画面，[Frameboy](https://worldlabs.ai/blog/atlas-realtime) 用相机移动控制新视角。[Matrix-Game 4.0](https://arxiv.org/abs/2610.27999) 与 [HiDream-A1](https://arxiv.org/abs/2612.22396) 先由程序更新场景状态，再根据结果生成视频，列入程序模拟与视频渲染。

近两年的节点沿用第 52 页的论文首版或产品公开月份。多模态图的年份则表示课堂选用该工具的年份。以 [Codex](https://openai.com/index/introducing-codex/) 为例，最初的 codex-1 基于 o3，所以两者之间用虚线。[SIMA 2](https://deepmind.google/blog/sima-2-an-agent-that-plays-reasons-and-learns-with-you-in-virtual-3d-worlds/) 在 Genie 3 生成的环境里行动，也用虚线标示这种输入关系。

第 30 页的动猫可以参照 [4DGT](https://arxiv.org/abs/2506.08015) 与 [TracksTo4DGS](https://arxiv.org/abs/2612.00210) 理解动态重建。两篇论文提供了后来的方法，原案例使用静态 3DGS。影像分支可对照 [SAM 3](https://arxiv.org/abs/2511.16719) 的概念分割和 [Qwen-Image-Layered](https://arxiv.org/abs/2512.15603) 的图层分解。

补充资料包括 [VGG](https://arxiv.org/abs/1409.1556)、[Photo Tourism](https://phototour.cs.washington.edu/)、[COLMAP](https://colmap.github.io/tutorial.html)、[V-JEPA](https://arxiv.org/abs/2404.08471) 和 [V-JEPA 2](https://arxiv.org/abs/2506.09985)。谱系图与年表共用资料链接。年表另收录 [DALL·E 2](https://arxiv.org/abs/2204.06125)。[VGGT 论文第 3、5 页](https://arxiv.org/pdf/2503.11651#page=3)区分了三维点图和各视角中的二维对应点。

[U-Net](https://arxiv.org/abs/1505.04597) 最初用于生物医学图像分割。[DDPM 第 5 页](https://arxiv.org/pdf/2006.11239#page=5) 说明了逆过程所用的 U-Net 主干。[DiT](https://arxiv.org/abs/2212.09748) 结合潜空间扩散和 Transformer。[Sora 技术报告](https://openai.com/index/video-generation-models-as-world-simulators/)描述了时空图块和扩散 Transformer。[Genie 论文](https://arxiv.org/abs/2402.15391)描述了视频编码、隐动作和动态预测。[NeRF](https://arxiv.org/abs/2003.08934) 与 [3D Gaussian Splatting](https://arxiv.org/abs/2308.04079) 都利用标定结果合成新视角，两者的场景表示不同。


语言模型分支从 [Transformer](https://arxiv.org/abs/1706.03762) 通向 [GPT 系列的语言训练](https://arxiv.org/abs/2005.14165)。[CLIP](https://arxiv.org/abs/2103.00020) 学习图文配对，初版 [LLaVA](https://arxiv.org/abs/2304.08485) 将 CLIP 的视觉编码器接到 Vicuna 语言模型。对照 [GPT-4o 的视觉和音频能力](https://openai.com/index/hello-gpt-4o/)与 [GPT-6.3 Astra 的视觉设计和编程能力](https://developers.openai.com/api/docs/models/gpt-6.3-astra)时，点线只比较两者能完成的任务。[Google Project Astra](https://deepmind.google/models/project-astra/) 是另一项使用 Gemini 的研究。

[Marble](https://worldlabs.ai/blog/marble-world-model) 可以导出三维高斯或三角网格。[Atlas](https://worldlabs.ai/blog/atlas) 从已有视角推断移动相机后看到的画面。World Labs 在同一基座上发展了两条路线。11 月的 [Frameboy](https://worldlabs.ai/blog/atlas-realtime) 让用户实时控制镜头。12 月的 [Martel](https://worldlabs.ai/blog/martel) 通过微调直接生成可编辑的三维场景。图中从 Atlas 分出的两条实线对应这两项工作。

[TripoSR](https://arxiv.org/abs/2403.02151) 与 [Tripo H3.5](https://developers.tripo3d.ai/en/models/v3-5) 都能由单张照片生成物体网格。H3.5 也支持文字和多视图输入，年表采用 [12 月 21 日正式发布](https://developers.tripo3d.ai/en/blog/h35-official-release)的月份。第 31 页保留 2024 年的原始实践。

智象的[视频接口](https://hiharness.ai/docs/hidream_o/video/video_request.html)列出 HiDream-O1-Video-1.1。团队的[12 月技术报告](https://arxiv.org/abs/2612.22396)分别介绍了生成连贯视频的 O1-Video 和通过程序维护世界状态的 HiDream-A1。

[Seedance 1.0 技术报告](https://arxiv.org/abs/2506.09113)记录了扩散 Transformer 和多镜头生成。[Seedance 2.0](https://seed.bytedance.com/en/blog/seedance-2-0-official-launch) 展示文字、图片、视频与音频如何组合成参考。两代之间用实线。第 43 页的 [Veo 3.1](https://developers.googleblog.com/introducing-veo-3-1-and-new-creative-capabilities-in-the-gemini-api/) 与 Sora、HiDream 按视频生成任务对照。

[混元 3D 2.0](https://arxiv.org/abs/2501.12202) 用扩散 Transformer 生成几何形状，贴图由另一模型完成。[Meshy 7.5](https://www.meshy.ai/blog/meshy-7-5-launch) 展示低面数网格与法线烘焙。与 Tripo H3.5 之间的点线表示可比较物体网格的形状与表面细节。二维分支另列 [GPT-4o 生图](https://openai.com/index/introducing-4o-image-generation/) 与 [Qwen-Image-Edit](https://huggingface.co/Qwen/Qwen-Image-Edit)，可结合第 40 页的指令改图试验阅读。

### 全双工交互

[Moshi](https://arxiv.org/abs/2410.00037) 将用户和模型的声音放在两条并行的音频流中处理。[PersonaPlex](https://research.nvidia.com/labs/adlr/personaplex/) 在 Moshi 上继续训练，加入角色与音色控制，详见 [NVIDIA 模型卡](https://huggingface.co/nvidia/personaplex-7b-v1)。[GPT-Live](https://openai.com/index/introducing-gpt-live/) 支持边听边说，[GPT-Live-1.2](https://openai.com/index/introducing-gpt-live-1-2/) 将持续接收的输入扩展到视频。两组各自用实线连接。

[MiniCPM-o 4.5](https://arxiv.org/abs/2604.27393) 把实时画面、语音和回复放在同一时间线上。[ELLSA](https://arxiv.org/abs/2510.16756) 演示机器人在动作中听取新指令。[Skydive](https://openai.com/index/meet-skydive/) 允许用户在桌面操作过程中改口，点线用于比较执行中接收反馈的能力。图中未指定 Skydive 使用的语音模型。Moshi 和 ELLSA 按论文第一版月份排列。MiniCPM-o 4.5 采用 [OpenBMB 发布模型的月份](https://openbmb.cn/newsroom/minicpm-o-4-5-full-duplex-open-source)。

[Freeze-Omni](https://arxiv.org/abs/2411.00774) 与 Moshi 都处理对话中的接话和打断。[Skydive-Neo](https://arxiv.org/abs/2612.36607) 是独立研究，和 Skydive 之间的点线只比较全双工桌面操作。[作者的推理说明](https://github.com/Skywalker-yqz/Skydive-Neo)与[模型卡](https://huggingface.co/Skywalker0410/Skydive-Neo)区分了 OSS 和 Internal。这里链接 OSS 版，CC0 适用于作者自有贡献，上游组件各有许可。

### 早期方法的开源实现

P51 与 P52 共用「◆ 开源与开放权重」筛选。早期方法中，标为菱形的节点有可查的开源实现。P52 列出实现名称、仓库链接和代码许可。年份以方法发表时间为准，复现代码可能晚于原论文。许可只对应所链接的代码，模型权重、数据集和其他依赖各有自己的条款。

- 25 项作者代码，例如 [GAN](https://github.com/goodfeli/adversarial)、[DeepDream](https://github.com/google/deepdream/blob/master/LICENSE)、[BERT](https://github.com/google-research/bert) 和 [NeRF](https://github.com/bmild/nerf)。
- 20 项独立复现，包括 [DiT 的 Diffusers 实现](https://github.com/huggingface/diffusers/blob/main/src/diffusers/models/transformers/dit_transformer_2d.py) 和 [3DGS 的 gsplat 实现](https://github.com/nerfstudio-project/gsplat)。原始的 [DiT](https://github.com/facebookresearch/DiT/blob/main/LICENSE.txt) 和 [3DGS](https://github.com/graphdeco-inria/gaussian-splatting/blob/main/LICENSE.md) 仓库另有许可。
- 4 项教学示例，分别为 [Caffe 版 LeNet](https://github.com/BVLC/caffe/tree/master/examples/mnist)、[EBM 采样](https://github.com/davidkhjo/ebmkit)、[Stable Diffusion 的 LoRA 训练](https://github.com/huggingface/diffusers/blob/main/examples/text_to_image/train_text_to_image_lora.py) 和 [V-JEPA 简化实现](https://github.com/keon/jepa/blob/main/vjepa.py)。

仅有公开论文或带用途限制的源码，暂不标为开源实现，例如[多帧视频风格迁移的原作者代码](https://github.com/manuelruder/fast-artistic-videos/blob/master/LICENSE)。未标记的节点也可能有尚未收录的实现。

### 开放权重选例

菱形也标记 2025–26 年的开放权重选例。每项列出公开的推理代码和具体版本的权重入口。许可说明对应所列权重，代码、基础模型和配套编码器可能有各自的许可。有些项目需申请访问。未标记的节点仍可能有公开版本。课件只收录链接，未分发模型。

视频分支中，[Wan2.1 T2V-1.3B](https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B) 的 8.19 GB 显存用量取自官方示例。[Wan2.2 A14B](https://huggingface.co/Wan-AI/Wan2.2-T2V-A14B)、[混元视频 1.5](https://huggingface.co/tencent/HunyuanVideo-1.5) 和 [LTX-2.3](https://huggingface.co/Lightricks/LTX-2.3) 链接各自的模型卡。[MiniMax H3 发布说明](https://www.minimax.io/news/minimax-h3-open-source)区分了 H3-Base 和首发时依赖在线服务的完整 2K 流程。下载与使用须查看[社区许可的适用地区](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE)。

[SigLIP 2](https://huggingface.co/google/siglip2-base-patch16-224) 和 CLIP 可用同一组图文做匹配对照。[RAE](https://arxiv.org/abs/2510.11690) 展示识别模型提取的特征如何用于扩散生成，另有[作者发布的权重](https://huggingface.co/nyu-visionx/RAE-collections)。

[Matrix-Game 2.0](https://huggingface.co/Skywork/Matrix-Game-2.0) 和 [3.0](https://huggingface.co/Skywork/Matrix-Game-3.0) 放在动作驱动视频一行。[3.0 的技术说明](https://github.com/SkyworkAI/Matrix-Game/tree/main/Matrix-Game-3)讨论了相机位置与长期记忆。[4.0](https://github.com/SkyworkAI/Matrix-Game/tree/main/Matrix-Game-4) 由游戏引擎维护状态，仍归入程序模拟与视频渲染。同月同一行的两个节点对称分列在月份刻度两侧。

[Cosmos 7B Video2World](https://huggingface.co/nvidia/Cosmos-Predict1-7B-Video2World) 接收文字和图像或视频，图上的动作条件实验涉及微调。[V-JEPA 2 的动作条件预测](https://github.com/facebookresearch/vjepa2#v-jepa-2-ac)需要独立的 2-AC 权重。[LingBot-World](https://github.com/robbyant/lingbot-world#news) 的初版日期与动作版推理代码的发布时间分开标注。

## 第 52 页 · AI 技术年表与索引

年表中的日期对应条目所引的论文、书籍、技术发布、展览或工作室作品。Tripo 绘造社插画与海螺尺度试验按作品发表月排列。页码链接指向使用或讲解相关方法的课件页面。光流、单目深度和图像补绘等条目给出代表性论文，具体作品使用的模型版本以案例本身的记录为准。

多模态选例沿用第 49 页各次更新的名称、用途和来源，按选用年份分组。一个模型用于不同任务时分别列出，逐年沿用同一项选择时仅收录一次。语音识别中的 [FunASR 和 Paraformer](https://arxiv.org/abs/2305.11013) 作为相关工具单列。技术谱系中的 [Vicuna 与 LLaVA](https://llava-vl.github.io/)、[GPT-3.5 与 ChatGPT](https://openai.com/index/chatgpt/) 和 [World Models 的 MDN-RNN](https://worldmodels.github.io/) 可按组件名检索。

全双工交互的年表另收录 [Freeze-Omni](https://arxiv.org/abs/2411.00774) 与 [Skydive-Neo](https://arxiv.org/abs/2612.36607)。前者在冻结语言模型参数的情况下训练语音模块，后者是 Yu 等人独立开展的开源桌面操作研究。第 51、52 页的「全双工交互」按课件所选研究从 2024 年开始，年份对应这里展示的模型与案例。
