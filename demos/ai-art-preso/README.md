# 从 DeepDream 到世界模型 · AI Art Preso

这是一份面向艺术与设计学生的中英双语课件，讲述 2015–2026 年的视觉创作与空间实践。七章共 43 页，包含 161 张本地图版和 5 段课堂视频。末页年表有 81 个节点，可从 1989 年开始回查技术、作品和原始资料。

## 放映

双击 [index.html](index.html) 即可放映。**F** 全屏，**O** 目录，**N** 讲稿，**M** 切换长卷。方向键翻页，选中滑杆后用方向键调整。点图放大，按 **Esc** 关闭。手机可滑动翻页。打印保留每页当前选项，用封面代替影片，年表按内容分页。

本机课件及解压后的离线包可直接播放五段 MP4。点击时间码可回看关键动作。换页或切换标签会暂停播放。普通 Git 检出包含图版、互动和视频封面，原片链接需要联网。Refik Anadol 的两段展览录像通过作品下方的 Vimeo 链接观看。课件不会调用模型或上传图像。

| 页 | 章节 | 课堂观察 |
| --- | --- | --- |
| 01–10 | 图像与观看 | 从 2015 年参与的绘造社项目开场。第 03 页给训练样本加一只白鸭，观察机器怎样在羽色和颈长之间做选择。第 04 页调亮整张图，再改动一个像素，比较两张九宫格怎样产生相同或不同的特征。第 10 页先看原稿红框，最后比较不同方法。 |
| 11–15 | 生成图像 | 从四个「8」中找出生成的字，滑动回看 GAN 练字。把 Refik Anadol 的五个展场放在一起看，再看马和斑马如何往返。用蘑菇切换分辨率，解释为什么前一页要切片。 |
| 16–24 | 深度与影像 | 对照深度预测与线稿，追踪全景图如何变成打印件。从双目虫钳、棋子多视点走到苹果的环绕拍摄。远景可切回点云原图。最后将木塔实拍与四向立面对读。 |
| 25–33 | 图文与扩散 | 看文字怎样引导构图。沿蔡国强的横向原稿图带，从左到右看八个创作步骤。用 12 张纸艺样本讲 LoRA。比较老虎在未加载、300 步版和 600 步版下的差异，切换加载状态。另用盆花比较六档使用强度。第 32 页从 YOLO 的方框走到 SAM 选区。 |
| 34–35 | 生成视频 | 《Masterpiece》有 15 个跳点，其中 3 个标有 AI。Sora 东京演示支持前后逐帧，8 张原片局部用可关闭的黄框标出行人裤腿和红衣饰纹的连续性疑点。 |
| 36–38 | 三维重建 | 比较同一座教堂的实测点云。跟着圆窗看机位匹配，再比较 NeRF、3D Gaussian Splatting 和 TripoSR。 |
| 39–43 | 世界模型与建模 | 比较刷墙、时装秀和拼图漫游。第 40 页可在同一时刻切换海湾重绘图和原录屏，判断模型表现请看原录屏。第 42 页可切换 Garden House 的平面、几何模型、初次渲染与调整结果。末页按年份或方向查资料。 |

第 04 页演示一种特定的明暗差滤镜。第 10 页拉帘对照只缩放、平移了超分结果，原图与放大图的局部形状仍有差异。第 15 页的 128 和 256 像素预览从论文 512 像素样本缩小得到。内存数值只估算一层特征图。第 34 页的 AI 标记依据制作团队访谈，完整逐镜工艺未公开。第 42 页展示官方记录的设计过程，页面本身不启动 Blender。

## 工作室素材清单

目录和页眉标出 12 个待补页，画面中共 16 个 **TEMP** 占位。两个素材共用一页时保留各自的位置。后续替换时，按下表在 `assets/js/slides.js` 中定位对应的 `pending` 条目。

| 现页 | 最早 46 页版 | 需要的素材 | 位置 |
| --- | --- | --- | --- |
| 18 | 14 | Unreal 灯光视频 | 灯光标签，`unreal-light` |
| 20 | 16 | 同一段航拍的原片和风格迁移视频 | 左右等大，`aerial-original`、`aerial-treated` |
| 21 | 17 | Deep Hallucination 作品视频 | 主画面，`hallucination` |
| 24 | 24 | 木塔制作视频 | 制作过程标签，`tower-assembly` |
| 25 | 25 | 威尼斯双年展 VQGAN + CLIP 视频 | 左侧，`venice-clip` |
| 26 | 26 | 自己用扩散模型生成的图片 | 主图，`diffusion-still` |
| 35 | 35 | Sora 个人作品 | 我的试验，`sora-studio` |
| 36 | 36 | NeRF 输入照片、新视角视频，3DGS 重建画面 | `nerf-input`、`nerf-video`、`gs-study` |
| 37 | 37 | Scaniverse 录屏 | Scaniverse 标签，`scaniverse` |
| 38 | 38 | TripoSR 输入图、旋转视频 | `tripo-input`、`tripo-video` |
| 40 | 39 | LingBot 时装秀视频和作品链接 | 我的试验标签，`lingbot-studio` |
| 41 | 41 | HappyOyster 拼图世界漫游录屏 | `happy-oyster` |

## 素材与构建

- [CREDITS.md](CREDITS.md) 记录图源、原稿页码、选帧时码、处理与署名。部分第三方展览图和视频尚未核实公开再分发许可。页面保留 `noindex,follow`，未加入首页或站点地图。
- 原始 PNG、PDF 所在的 `source/` 以及放映视频、构建包所在的 `tmp/` 均由 Git 忽略。课件不读取原稿。需要重提 23 张图版时，核实原稿版本后运行 `node demos/ai-art-preso/tools/extract.mjs`，依赖 pdfimages、ffmpeg、ffprobe 和 cwebp。日常构建无需此步骤。
- `assets/js/slides.js` 管理章节、标签与讲稿。`timeline.js` 的原讲稿标记包含引用案例。`pooling.js`、`diagrams.js` 和 `deck.js` 提供交互。图版预算共 13 MiB，单张最多 350 KiB。
- 从仓库根目录运行以下检查。最后一步需要 `tmp/class-media/` 中的 coke、sora、genie3、atlas、genie4 五个同名 MP4。离线包输出到 `tmp/AI-Art-Preso.zip`，拷贝到其他电脑后先完整解压，再打开其中的 `index.html`。

```sh
python3 demos/ai-art-preso/tools/build.py
python3 demos/ai-art-preso/tools/build.py --check
npx playwright test demos/ai-art-preso/tools/deck.spec.cjs
python3 demos/ai-art-preso/tools/pack.py
```
