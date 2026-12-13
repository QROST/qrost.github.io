# 图版与出处 · Image credits

课件使用 WebP 放映副本。原讲稿中的作品、第三方引用和作者团队试验分别署名。项目的代码、模型和示例图可能采用不同许可。除下方明确列出的许可外，不推定图像可独立再分发。对外使用前请核对图像权利。

The lecture uses WebP study copies. Credits distinguish studio work from references in the earlier talks. Software and model licenses do not establish permissions for individual illustrations. Check image permissions before further distribution.

## 原课件选图 · Lecture archive

页码从 1 开始。附带的提取脚本记录了本次新增的 17 张内嵌图与 10 张局部裁片。其余 47 张沿用已有 WebP。原文件与中间结果均在版本库外。

| 原稿 | 放映内容和署名 |
| --- | --- |
| PDF 1, 123 | 原讲稿黑白封面底图，开场与收尾共用 |
| 4–8 | 绘造社 Drawing Architecture Studio，2015。街区快速试验 Quick test for DAS，2019 |
| 10, 20, 22 | DeepDream、天鹅和像素教学图。图版来自旧稿，方法参阅 [Google Inceptionism](https://research.google/blog/inceptionism-going-deeper-into-neural-networks/) |
| 11–17, 30–34, 38 | Addin Cui，SCI-Arc，2018。风格迁移、建筑摄影与雕刻参照、放大试验。原稿中参考摄影与雕塑的作者未逐件列出 |
| 35, 40 | [idealo 超分示例](https://github.com/idealo/image-super-resolution)及未署名工匠线稿。工期是原稿中的估计 |
| 43–47, 51–54 | 工作室深度、表面置换、Unreal Engine 4 及打印试验 |
| 55–61, 75–78 | Addin Cui，《Deep Hallucination》及相关试验。走廊按原稿顺序展示，未推断帧率。原讲稿[视频链接](https://www.youtube.com/watch?v=rNTKPqRTXDs) |
| 64, 67, 68, 70, 71 | 双目、视点分布与摄影测量片段，沿用原稿 |
| 91–92, 102–104 | [BigGAN](https://arxiv.org/abs/1809.11096) 教学图。卫星地貌和博斯绘画的 CycleGAN 试验图由 Kinch 提供 |
| 109, 111, 113–115 | Addin Cui & team，SCI-Arc，2019。体素试验、木构实体及机械臂组装 |
| 117–118, 120 | Andy Warhol 香蕉图像与 Ruy Klein 双年展项目，2021。Addin Cui 的 Instant-NGP 试验，2022 |
| PNG 4, 9–10 | 原讲稿砌砖与育苗局部，[蔡工作室](https://caiguoqiang.com/archive/)过程图，[Coca-Cola《Masterpiece》](https://www.coca-colacompany.com/media-center/coca-cola-launches-masterpiece-campaign)静帧，2023。蔡工作室图版早于 2024 年 [WE ARE](https://archive.pst.art/en/events/cai) |
| PNG 13, 28 | 仅取木块练习图像区域，2023。未引入操作账号、提示文字、内部项目资料或整页截图 |

## 新增图例 · Additional studies

- **CompVis, 2022**. [Stable Diffusion img2img](https://github.com/CompVis/stable-diffusion/tree/21f890f9da3cfbeaba8e2ac3c425ee9e998d5229/assets/stable-samples/img2img). `case-sd-*` uses sketch-mountains-input and mountains-2 / mountains-3 at full frame. The [example command](https://github.com/CompVis/stable-diffusion#image-modification-with-stable-diffusion) uses strength 0.8.
- **Refik Anadol, Unsupervised, 2022**. [Installation photograph © Refik Anadol via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Unsupervised_by_Refik_Anadol.jpg). `motion-gallery-unsupervised.webp` was resized and converted to WebP. The photograph and this derivative are both [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [MoMA exhibition](https://www.moma.org/calendar/exhibitions/5535).
- **Lvmin Zhang, Anyi Rao and Maneesh Agrawala, 2023**. [ControlNet, scribble demo](https://github.com/lllyasviel/ControlNet/blob/ed85cd1e25a5ed592f7d8178495b4483de0331bf/github_page/p8.png). `case-control-*` uses the interface and four 356 px square details at (780,65), (1147,65), (1147,432) and (780,799).
- **Kirillov et al., Meta AI, 2023**. [Segment Anything example notebook](https://github.com/facebookresearch/segment-anything/blob/dca509fe793f601edb92606367a655c15ac00fdf/notebooks/automatic_mask_generator_example.ipynb). `case-sam-*` uses existing outputs of cells 13 and 22, with identical margins removed.
- **Kerbl, Kopanas, Leimkühler and Drettakis, 2023**. [3D Gaussian Splatting](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/), [Bicycle recording](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/content/videos/bicycle.mp4), scene from [Mip-NeRF 360](https://jonbarron.info/mipnerf360/). `space-bike-*` shows the viewport at approximately 0.45, 1.35, 2.10 and 2.72 seconds, cropped to the scene and scaled to 1280 × 720.
- **Dmitry Tochilkin et al., TripoSR, 2024**. [Figure 1](https://arxiv.org/pdf/2403.02151#page=1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `space-alt-chair-*` uses four extracted panels on white, converted to WebP. The three mesh views are inferred from one input.
- **Qwen Team, 2025**. [Qwen-Image-Edit](https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md), [original comparison](https://qianwen-res.oss-cn-beijing.aliyuncs.com/Qwen-Image/edit_en/%E5%B9%BB%E7%81%AF%E7%89%8717.JPG). `case-edit-*` contains four 294 × 416 crops with the Canva 可画 credit intact. The three edits share the same source.
- **Wan-Video, Wan2.1, 2025**. [Official examples](https://github.com/Wan-Video/Wan2.1#video-demos), [film](https://github.com/user-attachments/assets/4aca6063-60bf-4953-bfb7-e265053f49ef). `motion-wan-*` contains six full frames of Broken Sculpture, 32.36–32.96 s in 0.12 s steps.
- **Robbyant / Reactor, LingBot-World, 2026**. [First release demonstration](https://github.com/Robbyant/lingbot-world#direct-feed-showcase), [recording](https://github.com/user-attachments/assets/e9e93714-3309-4916-b8e6-f2a7a2162d32). `motion-lingbot-*` contains full frames 12, 55, 105, 127, 149 and 196. The timestamps reflect unequal intervals.
