# 从 DeepDream 到世界模型 · AI Art Preso

这是一份面向艺术与设计学生的中英双语课件，讲述 2015–2026 年的视觉创作与空间实践。七章共 42 页，包含 117 张本地图版和 6 段课堂视频。末页年表有 83 个节点，可从 1989 年开始回查技术、作品和原始资料。

## 放映

双击 [index.html](index.html) 即可放映。**F** 全屏，**O** 目录，**N** 讲稿，**M** 切换长卷。方向键翻页，选中滑杆后用方向键调整。点图放大，按 **Esc** 关闭。手机可滑动翻页。打印保留每页当前选项，用封面代替影片，年表按内容分页。

本机课件及解压后的离线包可直接播放六段 MP4。点击时间码可回看关键动作。换页或切换标签会暂停播放。普通 Git 检出包含图版、互动和视频封面，原片链接需要联网。Refik Anadol 的两段展览录像通过作品下方的 Vimeo 链接观看。课件不会调用模型或上传图像。

| 页 | 章节 | 课堂观察 |
| --- | --- | --- |
| 01–10 | 图像与观看 | 从 2015 年参与的绘造社项目开场。第 04 页播放九格扫描，再翻转图像。第 10 页先看原稿红框，最后比较不同方法。 |
| 11–15 | 生成图像 | 回到 GAN 的两种角色。比较 Refik Anadol 的真实档案和生成文献，再看 CycleGAN、BigGAN。 |
| 16–24 | 深度与影像 | 对照深度预测与线稿，追踪全景图如何变成打印件。看虫钳的视差、航拍与光流，最后回到木塔。 |
| 25–33 | 图文与扩散 | 看文字怎样引导构图。沿蔡国强原稿的回箭头读工作流。第 29 页可在木块高清重制和原始小样间切换。第 31 页从角色原画讲到训练并载入 LoRA。 |
| 34–35 | 生成视频 | 看完《Masterpiece》，回到 01:12 追踪瓶子。看 Sora 的街头长镜头，再用四分之一速度观察 Wan 的雕塑碎片。 |
| 36–38 | 三维重建 | 比较 NeRF、3D Gaussian Splatting 和 TripoSR，区分拍到的表面与推测的背面。 |
| 39–42 | 世界模型 | 用 Genie 3 刷墙片段观察转身前后，接着比较 LingBot、Genie 4、Atlas 与 V-JEPA。末页按年份或方向查资料。 |

第 04 页的明暗差计算是教学示例。第 26 页使用已有图像模拟去噪。第 29 页两张重制图补绘了表面与接缝，查看历史结果请切到「原始小样」。

## 工作室素材清单

目录和页眉标出 9 个待补页，画面中共 12 个 **TEMP** 占位。两个素材共用一页时保留各自的位置。后续替换时，按下表在 `assets/js/slides.js` 中定位对应的 `pending` 条目。

| 新页 | 原页 | 需要的素材 | 位置 |
| --- | --- | --- | --- |
| 18 | 14 | Unreal 灯光视频 | 灯光标签，`unreal-light` |
| 20 | 16 | 同一段航拍的原片和风格迁移视频 | 左右等大，`aerial-original`、`aerial-treated` |
| 21 | 17 | Deep Hallucination 作品视频 | 主画面，`hallucination` |
| 24 | 24 | 木塔制作视频 | 制作过程标签，`tower-assembly` |
| 25 | 25 | 威尼斯双年展 VQGAN + CLIP 视频 | 左侧，`venice-clip` |
| 36 | 36 | NeRF 拍摄照片、新视角视频 | `nerf-input`、`nerf-video` |
| 37 | 37 | Scaniverse 录屏 | 拍摄标签，`scaniverse` |
| 38 | 38 | TripoSR 输入图、旋转视频 | `tripo-input`、`tripo-video` |
| 40 | 39 | LingBot 个人演示视频和作品链接 | 我的试验标签，`lingbot-studio` |

## 素材与构建

- [CREDITS.md](CREDITS.md) 记录图源、原稿页码、选帧时码、处理与署名。部分第三方展览图和视频尚未核实公开再分发许可。页面保留 `noindex,follow`，未加入首页或站点地图。
- 原始 PNG、PDF 所在的 `source/` 以及放映视频、构建包所在的 `tmp/` 均由 Git 忽略。课件不读取原稿。需要重提 23 张图版时，核实原稿版本后运行 `node demos/ai-art-preso/tools/extract.mjs`，依赖 pdfimages、ffprobe 和 cwebp。日常构建无需此步骤。
- `assets/js/slides.js` 管理章节、标签与讲稿。`timeline.js` 的原讲稿标记包含引用案例。`pooling.js`、`diagrams.js` 和 `deck.js` 提供交互。图版预算共 12 MiB，单张最多 350 KiB。
- 从仓库根目录运行以下检查。最后一步需要 `tmp/class-media/` 中的 coke、sora、wan、genie3、atlas、genie4 六个同名 MP4。离线包输出到 `tmp/AI-Art-Preso.zip`，拷贝到其他电脑后先完整解压，再打开其中的 `index.html`。

```sh
python3 demos/ai-art-preso/tools/build.py
python3 demos/ai-art-preso/tools/build.py --check
npx playwright test demos/ai-art-preso/tools/deck.spec.cjs
python3 demos/ai-art-preso/tools/pack.py
```
