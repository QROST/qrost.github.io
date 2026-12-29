// P52 combines dated events with a separate index of the map's yearly selections.
(function () {
  'use strict';
  const T = window.AI_ART_PRESO_TIMELINE;
  const slides = window.AI_ART_PRESO_DECK.slides;
  const numbers = new Map(slides.map((slide,i) => [slide.id, i+1]));
  const map = slides.find(s => s.id === 'multimodal-paths');

  // Dated references for the lesson examples. Publication dates and case dates are identified in the text.
  T.nodes.push(
    { id:"elman-rnn", date:"1990.03", year:1990, lane:"generation", problem:"image-gen", role:"origin",
      org:"Jeffrey L. Elman", studioWork:false, consistency:false,
      url:"https://doi.org/10.1207/s15516709cog1402_1",
      zh:{"name":"RNN（循环神经网络）","summary":"Elman 的循环网络把上一步的内部状态传给下一步，从中学习序列的规律。","delta":"在画鸟的例子里，前面几笔会影响笔尖接下来往哪儿走。"},
      en:{"name":"RNN (recurrent neural network)","summary":"Elman’s network carries its previous hidden state into the next step to learn patterns in a sequence.","delta":"In the bird example, earlier strokes help predict where the pen will go next."},
      aliases:["Elman network","简单循环网络","循环网络","序列预测","下一笔","笔画续写","Sketch-RNN"] },
    { id:"machine-learning", date:"1997", year:1997, lane:"perception", problem:"recognition", role:"evolve",
      org:"Tom M. Mitchell", studioWork:false, consistency:false,
      url:"https://www.cs.cmu.edu/~tom/mlbook.html",
      zh:{"name":"机器学习（Mitchell 教材）","summary":"Mitchell 用任务、经验和衡量表现的指标来描述机器学习。","delta":"识别数字时，训练样本提供经验，新样本上的识别率衡量进步。"},
      en:{"name":"Machine Learning (Mitchell’s textbook)","summary":"Mitchell defines learning in terms of a task, experience and a measure of performance.","delta":"For digit recognition, training examples provide experience and accuracy on new digits measures progress."},
      aliases:["ML","从样本学习","手写规则与机器学习","规则与学习","Rules vs machine learning","training data","训练集","测试集"] },
    { id:"max-pooling", date:"2010.09", year:2010, lane:"perception", problem:"recognition", role:"evolve",
      org:"Scherer, Müller & Behnke", studioWork:false, consistency:false,
      url:"https://www.ais.uni-bonn.de/papers/icann2010_maxpool.pdf",
      zh:{"name":"最大池化（池化方法对比）","summary":"研究者比较了卷积网络缩小特征图的几种方法。最大池化保留每个小区域的最大值。","delta":"把 16 格分成四组，每组只留最亮的一格，就得到 4 个值。"},
      en:{"name":"Max pooling (comparison study)","summary":"The authors compared ways to shrink feature maps in a CNN. Max pooling keeps the largest value in each region.","delta":"Divide 16 cells into four groups and keep the brightest cell in each. Four values remain."},
      aliases:["MaxPooling","MaxPool","pooling","池化","下采样","CNN","卷积神经网络"] },
    { id:"dqn", date:"2013.12", year:2013, lane:"world", problem:"world", role:"origin",
      org:"Mnih et al. / DeepMind", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/1312.5602",
      zh:{"name":"DQN（深度 Q 网络）","summary":"网络给每个动作打分，估计选它之后能积累多少奖励。最初的实验用游戏画面做输入。","delta":"在 DeepTraffic 里，红车根据附近车流给变道、加速等五种动作打分。"},
      en:{"name":"DQN (Deep Q-Network)","summary":"A network estimates the future reward for each possible action. The original experiments used Atari game frames.","delta":"In DeepTraffic, the red car uses the nearby traffic grid to score five actions, including a lane change."},
      aliases:["DQN","Deep Q-Network","Deep Q-Learning","深度 Q 学习","深度强化学习","强化学习","动作价值","DeepTraffic"] },
    { id:"googlenet", date:"2014.09", year:2014, lane:"perception", problem:"recognition", role:"evolve",
      org:"Szegedy et al.", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/1409.4842",
      zh:{"name":"GoogLeNet（Inception）","summary":"同一块图像经过不同大小的卷积核，网络把各个尺度的特征合在一起。","delta":"Google 的 DeepDream 示例用这个识别网络放大画面里的特征。"},
      en:{"name":"GoogLeNet (Inception)","summary":"Parallel filters of different sizes let the network combine features at several scales.","delta":"Google’s DeepDream example uses this classifier to amplify features in a picture."},
      aliases:["Inception v1","Inceptionism","DeepDream","CNN","卷积神经网络","多尺度卷积"] },
    { id:"dave-2", date:"2016.04", year:2016, lane:"world", problem:"world", role:"evolve",
      org:"Bojarski et al. / NVIDIA", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/1604.07316",
      zh:{"name":"DAVE-2（从路况学转向）","summary":"把车载相机拍到的画面和司机当时的转向配对，让卷积网络学习怎样打方向。","delta":"训练时记录三台相机的画面。行驶时只看中间那台，油门和刹车另行控制。"},
      en:{"name":"DAVE-2 (learning to steer)","summary":"A convolutional network learns steering from road images paired with the driver’s steering commands.","delta":"Training uses three cameras. At driving time, the center camera guides steering. Throttle and braking are separate."},
      aliases:["DAVE-2","DAVE 2","DAVE2","CNN","端到端驾驶","自动驾驶","模仿学习","行为克隆","end-to-end driving","imitation learning"] },
    { id:"inpainting", date:"2016.04", year:2016, lane:"generation", problem:"image-gen", role:"evolve",
      org:"Pathak et al.", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/1604.07379",
      zh:{name:"图像补绘（Context Encoders）",summary:"遮住一块画面，让网络根据周围的内容预测缺失的部分。",delta:"博斯案例的展示图补过被标记遮挡的纹理。这是图版修复，和原作的 CycleGAN 转换是两道工序。"},
      en:{name:"Image inpainting (Context Encoders)",summary:"A network uses the surrounding image to predict the contents of a masked region.",delta:"The Bosch plate had texture restored beneath a marker. This was a separate step from the original CycleGAN translation."},
      aliases:["图像修复","AI 修复","AI-restored","补全","restoration"] },
    { id:"ganbreeder", date:"2018.11", year:2018, lane:"generation", problem:"image-gen", role:"evolve",
      org:"Joel Simon", studioWork:false, consistency:false,
      url:"https://www.joelsimon.net/ganbreeder",
      zh:{"name":"GANbreeder（图像混合）","summary":"在浏览器里挑选两张图，混合它们在 BigGAN 中的参数，再从生成结果里挑选下一轮的起点。","delta":"留意建筑变体里，书柜的尖顶怎样逐渐变成钟楼。"},
      en:{"name":"GANbreeder","summary":"Choose images in a browser, mix their BigGAN inputs and select a new starting point from the results.","delta":"Watch the pointed top of a bookcase turn into a bell tower in the architectural study."},
      aliases:["Artbreeder","BigGAN","建筑变体","潜空间","latent space","图像变体","图像杂交"] },
    { id:"vqgan", date:"2020.12", year:2020, lane:"generation", problem:"image-gen", role:"evolve",
      org:"Esser, Rombach & Ommer", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/2012.09841",
      zh:{"name":"VQGAN（用编号表示图像）","summary":"把图像压成一格格编号。每个编号对应一种学到的视觉特征，解码器再把这张编号表还原成图。","delta":"在香蕉与博物馆的试验里，VQGAN 负责画出每一版，CLIP 负责比较它和文字的意思。"},
      en:{"name":"VQGAN (visual codes)","summary":"An encoder represents an image as a grid of numbers. Each points to a learned visual feature. A decoder turns the grid back into pixels.","delta":"In the banana and museum study, VQGAN draws each version and CLIP scores its match to the words."},
      aliases:["VQGAN","VQ-GAN","Vector Quantized GAN","向量量化","码本","Taming Transformers"] },
    { id:"swinir", date:"2021.08", year:2021, lane:"generation", problem:"image-gen", role:"evolve",
      org:"Liang et al.", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/2108.10257",
      zh:{"name":"SwinIR（图像超分辨率）","summary":"Swin Transformer 把图像分成小窗口，在窗口里比较各处的特征，再移动窗口。","delta":"窗口移动后，原来分在两边的半条砖缝也能放在一起比较。"},
      en:{"name":"SwinIR (super-resolution)","summary":"Swin Transformer compares features in small windows and shifts the windows between layers.","delta":"A shift brings both halves of a mortar line into the same window."},
      aliases:["Swin Transformer","Image Restoration","Transformer 超分","超分","SR","super resolution","图像修复","窗口注意力","shifted windows"] },
    { id:"sdedit", date:"2021.08", year:2021, lane:"generation", problem:"control", role:"evolve",
      org:"Meng et al.", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/2108.01073",
      zh:{"name":"SDEdit（加噪再改图）","summary":"给草图或照片加一些噪声，再让生成模型去噪。加得越多，画面通常越容易偏离原图。","delta":"木构十图展示了相似的图生图思路。每次沿用上一张的结果，观察哪些轮廓留到了下一张。"},
      en:{"name":"SDEdit (editing with noise)","summary":"Add noise to a sketch or photo, then let a generative model remove it. More noise usually allows a larger change.","delta":"The timber series illustrates a similar image-to-image idea. Each result becomes the next input. Which outlines carry over?"},
      aliases:["SDEdit","img2img","image-to-image","图生图","加噪去噪","接力生成","木构十图","噪声强度"] },
    { id:"dreamstudio", date:"2022.08", year:2022, lane:"generation", problem:"text-to-image", role:"evolve",
      org:"Stability AI", studioWork:true, consistency:false,
      url:"https://stability.ai/news/stable-diffusion-public-release",
      zh:{"name":"DreamStudio（在线生成图像）","summary":"Stability AI 发布 Stable Diffusion 时，也提供了在浏览器里生成图片的 DreamStudio。","delta":"2023 年的木块试验从同一张设计图出发，比较曲面和开口的变化。"},
      en:{"name":"DreamStudio (image generation in a browser)","summary":"Stability AI offered DreamStudio as a browser interface when it released Stable Diffusion.","delta":"The 2023 wood block study starts with a single design and explores changes in curved surfaces and openings."},
      aliases:["DreamStudio","Dream Studio","Stable Diffusion","木块实验","木块雕塑","wood blocks"] },
    { id:"dalle-2-outpainting", date:"2022.08", year:2022, lane:"generation", problem:"text-to-image", role:"evolve",
      org:"OpenAI", studioWork:true, consistency:false,
      url:"https://openai.com/index/dall-e-introducing-outpainting/",
      zh:{"name":"DALL·E 2 扩图","summary":"保留已有画面，把画布向外扩。模型参考边缘处的构图、光线和纹理，接着画出原来画框外的部分。","delta":"沿庭院步道向左右两端看，树木和铺地的颜色随画面延伸逐渐变化。"},
      en:{"name":"DALL·E 2 Outpainting","summary":"Extend the canvas beyond the frame. The model uses the existing composition, light and texture to fill the new area.","delta":"Follow the courtyard path toward both ends. Watch the colors of the trees and pavement shift."},
      aliases:["DALL·E 2","DALL-E 2","DALLE 2","Outpainting","扩图","横向扩图","庭院长卷","画布扩展"] },
    { id:"art-sr", date:"2022.10", year:2022, lane:"generation", problem:"image-gen", role:"evolve",
      org:"Zhang et al.", studioWork:false, consistency:false,
      url:"https://arxiv.org/abs/2210.01427",
      zh:{"name":"ART（稠密与稀疏注意力）","summary":"图像修复时，模型交替比较相邻的图块和隔得较远的图块。","delta":"补一处模糊的砖缝时，还可以参考墙另一端的砌法。"},
      en:{"name":"ART (Attention Retractable Transformer)","summary":"ART alternates dense and sparse attention to compare nearby patches and patches farther apart.","delta":"A clear pattern at one end of a wall can help restore blurred mortar lines at the other."},
      aliases:["Attention Retractable Transformer","稠密注意力","稀疏注意力","Transformer 超分","超分辨率","SR","super-resolution","图像修复","注意力机制","Image Restoration"] },
    { id:"sd-15", date:"2022.10", year:2022, lane:"generation", problem:"text-to-image", role:"evolve",
      org:"Runway / Stable Diffusion", studioWork:true, consistency:false,
      url:"https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5",
      zh:{"name":"Stable Diffusion 1.5","summary":"文字描述提供内容，U-Net 在压缩的图像表示上逐步预测噪声，最后由解码器还原画面。","delta":"图书馆实验沿用同一底模。线稿控制门洞和书架的位置，摄影和绘图两种 LoRA 分别改变表现方式。"},
      en:{"name":"Stable Diffusion 1.5","summary":"Text guides a U-Net that predicts noise in a compressed image representation. A decoder turns the result into pixels.","delta":"The library studies keep this base model. Line drawings locate the door and shelves, while photography and drawing LoRAs change the rendering."},
      aliases:["Stable Diffusion 1.5","Stable Diffusion v1.5","SD 1.5","SD1.5","SD15","SD v1.5","U-Net","图书馆模型"] },
    { id:"controlnet-lineart", date:"2023.04", year:2023, lane:"generation", problem:"control", role:"evolve",
      org:"Zhang et al. / lllyasviel", studioWork:true, consistency:false,
      url:"https://github.com/lllyasviel/ControlNet-v1-1-nightly#controlnet-11-lineart",
      zh:{"name":"ControlNet 1.1（LineArt 线稿控制）","summary":"先从照片中提取线稿，再让 ControlNet 把线条位置传给扩散模型。手绘线稿也可以直接输入。","delta":"把图书馆线稿叠回生成图，比较折面边缘、门洞和地砖接缝的位置。"},
      en:{"name":"ControlNet 1.1 (LineArt)","summary":"Extract a line drawing from a photo or draw it by hand. ControlNet uses the lines to guide the layout during generation.","delta":"Overlay the library drawing on the result. Check where the folds, doorway and floor joints line up."},
      aliases:["LineArt","Line Art","线稿提取","线稿控制","Lineart ControlNet","ControlNet 1.1","control_v11p_sd15_lineart","SD 1.5"] },
    { id:"tripo-das", date:"2024.10", year:2024, lane:"spatial", problem:"depth-3d", role:"evolve",
      org:"Tripo / Addin Cui", studioWork:true, consistency:true,
      url:"https://www.tripo3d.ai/about-us",
      zh:{"name":"Tripo（绘造社插画试验）","summary":"工作室用 Tripo 把一幅建筑插画变成带贴图的三维模型。转动模型，可以看到原画里没有露出的屋顶和背面。","delta":"对照原画和俯视图，分辨哪些结构有图可循，哪些来自模型推测。"},
      en:{"name":"Tripo (DAS illustration study)","summary":"The studio used Tripo to turn an architectural drawing into a textured mesh. Rotating it reveals the roof and rear hidden in the drawing.","delta":"Compare the original with a top view. Which parts are visible in the drawing and which did the model infer?"},
      aliases:["Tripo","Tripo AI","Tripo 3D","Tripo-lized DAS","单图三维","单图生成网格","绘造社","Drawing Architecture Studio"] },
    { id:"sora-turbo", date:"2024.12", year:2024, lane:"time", problem:"video", role:"evolve",
      org:"OpenAI", studioWork:false, consistency:true,
      url:"https://openai.com/index/sora-is-here/",
      zh:{"name":"Sora Turbo（视频创作工具）","summary":"OpenAI 在公开版 Sora 中推出 Turbo。可以从图片开始生成视频，也可以用分镜安排不同时间出现的画面。","delta":"同月发表的 Sora 木雕试验有四个短镜头。前两段起点相似，向前移动时，柱子和隔断怎样变化？"},
      en:{"name":"Sora Turbo (video creation)","summary":"OpenAI launched Sora Turbo with tools to animate a still image and place scenes at different times on a storyboard.","delta":"The studio published four Sora clips of carved interiors that month. The first two start alike. How do the columns and screens change?"},
      aliases:["Sora Turbo","Sora","Sora 公开版","Sora 木雕","木雕空间","Storyboard","分镜"] },
    { id:"hailuo-scale", date:"2025.05", year:2025, lane:"time", problem:"video", role:"evolve",
      org:"MiniMax / Addin Cui", studioWork:true, consistency:true,
      url:"https://hailuoai.video/",
      zh:{"name":"海螺 AI（尺度试验）","summary":"工作室用海螺 AI 生成《What scale?》。几秒钟里，塔楼、车辆和行人依次成为判断空间大小的参照。","delta":"在车辆和行人出现时分别停一下。同一座塔看起来有多高？"},
      en:{"name":"Hailuo AI (scale study)","summary":"The studio used Hailuo AI to generate What scale? A tower, cars and pedestrians give successive clues to the size of the space.","delta":"Pause as the cars appear, then again when people come into view. How tall does the tower look each time?"},
      aliases:["MiniMax","Hailuo","Hailuo AI","海螺","海螺 AI","海螺视频","What scale?","尺度"] }
  );
  T.nodes.sort((a,b)=>a.date.localeCompare(b.date));

  const records = new Map(T.nodes.map(n=>[n.id,n]));
  // References also include demonstrations of the general method, not claims
  // that a specific model was used to produce a given studio image.
  const topics = {
    cover: 'deepdream world-models-2018',
    'huizao-comparison': 'cnn-lenet nst',
    'deepdream-2015': 'googlenet cnn-lenet deepdream',
    'bricks-vs-seed': 'machine-learning',
    'sketch-rnn': 'elman-rnn sketch-rnn',
    'cnn-anatomy': 'cnn-lenet max-pooling',
    'sciarc-nst-overview': 'cnn-lenet nst',
    'facade-study': 'cnn-lenet nst',
    'sciarc-nst-triptych': 'cnn-lenet nst',
    'relief-lens': 'nst srgan',
    'super-resolution-studio': 'gan srgan transformer swinir art-sr',
    'gan-studio': 'gan',
    'gan-critique': 'gan dcgan',
    'cyclegan-studios': 'gan cyclegan',
    'cyclegan-kinch': 'gan cyclegan inpainting',
    unsupervised: 'gan dcgan archive-dreaming moma-unsupervised',
    'biggan-morph': 'gan biggan ganbreeder flownet',
    '3dgan-tower': 'gan 3d-gan',
    '3dgan-fabrication': 'gan 3d-gan',
    'depth-human-vs-ai': 'megadepth-depth depth-anything',
    'cave-views': 'megadepth-depth',
    'depth-cave-and-print': 'megadepth-depth world-models-2018 v-jepa-2',
    aerial: 'nst ffn-style video-style fast-video-style',
    'deep-hallucination-video': 'nst srgan video-style flownet',
    'hall-frames': 'video-style flownet flownet-2 fast-video-style',
    'photogrammetry-limit': 'photo-tour colmap',
    sam: 'yolo mask-rcnn sam',
    'capture-views': 'photo-tour nerf 3dgs vggt sharp',
    'three-gen-3d': 'photo-tour colmap nerf 3dgs',
    splat: '3dgs 4dgt tracks-4dgs',
    'feedforward-3d': 'triposr tripo-das',
    'vqgan-clip-venice': 'devise clip vqgan-clip vqgan',
    'energy-model': 'ebm-framework energy-model diffusion-2015 ncsn ddpm ldm stable-diffusion sdedit',
    'latent-diffusion': 'dalle-2 clip',
    'carved-rooms': 'dalle-2',
    blocks: 'ldm dalle-2 stable-diffusion dreamstudio dalle-2-outpainting',
    'stable-diffusion': 'stable-diffusion ldm sdedit',
    controlnet: 'ldm controlnet-lora stable-diffusion lora lora-sd unet sd-15 controlnet-lineart',
    'lora-studio': 'ldm lora lora-sd controlnet-lora stable-diffusion unet sd-15 controlnet-lineart',
    'multimodal-web': 'ldm cnn-lenet nst gan 3d-gan stable-diffusion controlnet-lora lora lora-sd qwen-image-edit unet sd-15 controlnet-lineart',
    'cai-guo-qiang': 'cai',
    masterpiece: 'gan stable-diffusion',
    sora: 'dit-flow sora sora-turbo hailuo-scale veo-3-1',
    'deep-traffic': 'deep-traffic world-models-2018 vae cnn-lenet elman-rnn dqn dave-2',
    'world-model-def': 'genie3',
    lingbot: 'lingbot-world-2',
    'world-model-tracks': 'happyoyster genie4 atlas',
    'astra-blender': 'astra-blender codex-agent',
    'multimodal-paths': [
      'nst photo-tour controlnet-lora controlnet-lineart lora lora-sd astra-blender',
      'nerf dalle-2 dreamfusion instant-ngp dust3r 3dgs triposr gemini15 trellis',
      'gpt4o-gemini15 codex-agent hunyuan3d-2 seedance-1 gpt-image-native 4dgt vggt anysplat sharp marble-atlas',
      'skydive gemini4-neon gpt-63-astra nano-3 minimax-h3 hidream-video-11 lingbot-world-2 genie4',
      'atlas meshy-75 tripo-h35 martel tracks-4dgs'
    ].join(' '),
    'problem-map': [
      'machine-learning cnn-lenet max-pooling alexnet vgg vit yolo mask-rcnn sam sam2',
      'deepdream sketch-rnn nst srgan swinir art-sr gan dcgan archive-dreaming moma-unsupervised biggan ganbreeder energy-model ddpm ldm dit-flow cai',
      'devise clip gpt4v gpt4o-gemini15 vqgan vqgan-clip dalle-2-outpainting sdedit controlnet-lineart dalle-2 stable-diffusion gpt-image-native pix2pix cyclegan controlnet-lora lora lora-sd qwen-image-edit',
      'photo-tour 3d-gan megadepth-depth nerf 3dgs triposr tripo-das hailuo-scale veo-3-1 video-style flownet sora deep-traffic world-models-2018 muzero-dreamer genie-1-3 genie3 genie4 lingbot-world-2 happyoyster astra-blender'
    ].join(' '),
    'tech-lineage': window.AI_ART_LINEAGE.points.map(p=>p.id).join(' ')
  };
  for (const n of T.nodes) n.pages = [];
  for (const [slide,ids] of Object.entries(topics)) {
    for (const id of new Set(ids.split(' '))) records.get(id).pages.push(numbers.get(slide));
  }
  // Map examples have their own dates. A paper may predate the work shown in class.
  const examplesByYear={'2018':['nst'],'2023':['lora','lora-sd','controlnet-lora','controlnet-lineart'],'2026':['astra-blender']};
  for(const n of T.nodes.filter(n=>n.pages.includes(numbers.get(map.id)))){
    const example=Object.keys(examplesByYear).find(year=>examplesByYear[year].includes(n.id));
    const edition={'photo-tour':'Pre','gpt4o-gemini15':'2025'}[n.id];
    n.mapTarget={year:example||edition||String(n.year),example:!!example};
  }
  // Curated inference releases, not a closed/open classification. License refers to the listed weights.
  // The date on the timeline may be earlier than the release of the inference package.
  const Apache='Apache-2.0', community=['腾讯混元社区许可 · 地区限制','Hunyuan community · territorial limits'];
  const apply=['需申请','Request access'];
  function release(id, repo, checkpoint, license, note, terms){
    const n=records.get(id);
    const code=repo.startsWith('https:')?repo:'https://github.com/'+repo;
    const weights=checkpoint.startsWith('https:')?checkpoint:'https://huggingface.co/'+checkpoint;
    const [zh,en]=Array.isArray(license)?license:[license,license];
    n.release={code,weights,terms,zh,en,notice:note?{zh:note[0],en:note[1]}:null};
    n.aliases=(n.aliases||[]).concat('开放权重 公开权重 推理代码 open weights inference code',zh,en,checkpoint.split('/').pop());
  }
  // Speech, vision, language and code
  release('ellsa','bytedance/SALMONN/tree/ELLSA','tsinghua-ee/ELLSA',Apache,
    ['2026.04 发布权重，底模另需申请','Weights released Apr 2026. Base model requires access.']);
  release('personaplex','NVIDIA/personaplex','nvidia/personaplex-7b-v1','NVIDIA Open Model',
    ['需登录并同意许可','Sign in and accept terms']);
  release('minicpm-o-45','OpenBMB/MiniCPM-o','openbmb/MiniCPM-o-4_5',Apache);
  release('skydive-neo','Skywalker-yqz/Skydive-Neo','Skywalker0410/Skydive-Neo',
    ['OSS 版自有贡献 · CC0-1.0','OSS original contributions · CC0-1.0'],
    ['上游权重另有许可，Internal 版另需授权','Upstream terms apply. Internal requires separate access.'],
    'https://github.com/Skywalker-yqz/Skydive-Neo/blob/main/LICENSES.md');
  release('deepseek-r1','deepseek-ai/DeepSeek-V3/blob/main/inference/generate.py','deepseek-ai/DeepSeek-R1','MIT',
    ['原版 R1，蒸馏版另计','Original R1. Distilled variants differ.']);
  release('qwen3-vl','QwenLM/Qwen3-VL','Qwen/Qwen3-VL-32B-Instruct',Apache);
  release('qwen38','huggingface/transformers/blob/main/src/transformers/models/qwen3_5/modeling_qwen3_5.py','Qwen/Qwen3.8-27B',Apache);
  release('qwen-coder-next','huggingface/transformers/blob/main/src/transformers/models/qwen3_next/modeling_qwen3_next.py','Qwen/Qwen3-Coder-Next',Apache);
  release('siglip2','huggingface/transformers/blob/main/src/transformers/models/siglip2/modeling_siglip2.py','google/siglip2-base-patch16-224',Apache);
  release('sa2va','bytedance/Sa2VA','ByteDance/Sa2VA-1B',Apache);
  for(const [id,name] of [['sam3','sam3'],['sam31','sam3.1']]){
    release(id,'facebookresearch/sam3','facebook/'+name,'SAM License',apply,'https://github.com/facebookresearch/sam3/blob/main/LICENSE');
  }
  // Image generation and editing
  release('rae','bytetriper/RAE','nyu-visionx/RAE-collections','MIT',['预训练编码器另有许可','Encoder terms vary by checkpoint']);
  const qwenPipeline='huggingface/diffusers/tree/main/src/diffusers/pipelines/qwenimage';
  release('qwen-image',qwenPipeline,'Qwen/Qwen-Image',Apache);
  release('qwen-image-edit',qwenPipeline,'Qwen/Qwen-Image-Edit',Apache);
  release('qwen-layered',qwenPipeline,'Qwen/Qwen-Image-Layered',Apache);
  release('flux-klein','black-forest-labs/flux2','black-forest-labs/FLUX.2-klein-4B',Apache);
  // Video
  release('wan21','Wan-Video/Wan2.1','Wan-AI/Wan2.1-T2V-1.3B',Apache);
  release('wan22','Wan-Video/Wan2.2','Wan-AI/Wan2.2-T2V-A14B',Apache);
  release('hyvideo15','Tencent-Hunyuan/HunyuanVideo-1.5','tencent/HunyuanVideo-1.5',community,null,
    'https://huggingface.co/tencent/HunyuanVideo-1.5/blob/main/LICENSE');
  release('ltx23','Lightricks/LTX-2','Lightricks/LTX-2.3','LTX Community',
    ['商用有条件，Gemma 编码器另有许可','Commercial conditions apply. Separate Gemma terms.'],
    'https://github.com/Lightricks/LTX-2/blob/main/LICENSE-2');
  release('minimax-h3','MiniMax-AI/MiniMax-H3','MiniMaxAI/MiniMax-H3','MiniMax H3 Community',
    ['基础模型 · 有地区限制','Base model · territorial limits'],'https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE');
  // Mesh, geometry and reconstruction
  release('hunyuan3d-2','Tencent-Hunyuan/Hunyuan3D-2','tencent/Hunyuan3D-2',community,null,
    'https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE');
  release('trellis-2','microsoft/TRELLIS.2','microsoft/TRELLIS.2-4B','MIT');
  release('vggt','facebookresearch/vggt','facebook/VGGT-1B','CC BY-NC 4.0',['原版 · 非商用','Original · noncommercial']);
  release('da3-base','ByteDance-Seed/Depth-Anything-3','depth-anything/DA3-BASE',Apache);
  release('vggt-omega','facebookresearch/vggt-omega','facebook/VGGT-Omega',['FAIR 非商业研究','FAIR noncommercial research'],apply);
  release('anysplat','Sage-PhysicalAI/AnySplat','lhjiang/anysplat','MIT');
  release('4dgt','facebookresearch/4DGT','projectaria/4DGT','CC BY-NC-SA 4.0',
    ['非商用 · 代码另有许可','Noncommercial · separate code terms']);
  release('sharp','apple-aiml-research/ml-sharp','https://github.com/apple-aiml-research/ml-sharp#using-the-cli',
    ['Apple 非商业科研许可','Apple noncommercial research'],null,'https://github.com/apple-aiml-research/ml-sharp/blob/main/LICENSE_MODEL');
  // Robotics and world models
  release('smolvla','huggingface/lerobot/tree/main/src/lerobot/policies/smolvla','lerobot/smolvla_base',Apache);
  release('v-jepa-2','facebookresearch/vjepa2','facebook/vjepa2-vitl-fpc64-256','MIT',
    ['ViT-L 视频编码器 · 动作条件预测另用基于 ViT-g 的 2-AC','ViT-L encoder · action conditioning uses the separate ViT-g based 2-AC']);
  release('leworldmodel','lucas-maes/le-wm','quentinll/lewm-pusht','MIT',['PushT 环境','PushT environment']);
  release('cosmos-1-3','nvidia-cosmos/cosmos-predict1','nvidia/Cosmos-Predict1-7B-Video2World','NVIDIA Open Model',
    ['7B Video2World 输入为文字加图片或视频','7B Video2World takes text plus images or video']);
  release('cosmos3','NVIDIA/cosmos','nvidia/Cosmos3-Nano','OpenMDW 1.1');
  release('lingbot-happyoyster','robbyant/lingbot-world','robbyant/lingbot-world-base-act-preview',Apache,
    ['动作控制预览版 · 3 月发布权重，4 月发布推理脚本','Action preview · weights in March, inference script in April']);
  release('lingbot-world-2','robbyant/lingbot-world-v2','robbyant/lingbot-world-v2-14b-causal-fast','CC BY-NC-SA 4.0',
    ['非商用 · 14B 推理版','Noncommercial · 14B inference']);
  release('matrix-game-2','SkyworkAI/Matrix-Game/tree/main/Matrix-Game-2','Skywork/Matrix-Game-2.0','MIT');
  release('matrix-game-3','SkyworkAI/Matrix-Game/tree/main/Matrix-Game-3','Skywork/Matrix-Game-3.0',Apache);
  release('matrix-game-4','SkyworkAI/Matrix-Game/tree/main/Matrix-Game-4','Skywork/Matrix-Game-4.0',Apache,
    ['场景权重，游戏素材另有许可','Scene weights. Game assets have separate terms.']);

  // The date belongs to the method. Its linked implementation can be newer.
  // Only the listed code is covered here, not training data, checkpoints or an entire product.
  const codeOrigins={
    authors:['作者开源','Authors’ code'],
    independent:['开源复现','Reimplementation'],
    example:['开源示例','Code example']
  };
  function implementation(id,origin,repo,license,name){
    const n=records.get(id);
    const [zh,en]=codeOrigins[origin];
    const project=name||repo.split('/').slice(0,2).join('/');
    n.implementation={code:'https://github.com/'+repo,license,project,origin,zh,en};
    n.aliases=(n.aliases||[]).concat('开源实现 开源代码 open source implementation open-source code',zh,en,project,license);
  }
  const BSD='BSD-3-Clause', MIT='MIT';
  // Recognition, motion and style
  implementation('cnn-lenet','example','BVLC/caffe/tree/master/examples/mnist','BSD-2-Clause','Caffe · LeNet');
  implementation('alexnet','independent','pytorch/vision/blob/main/torchvision/models/alexnet.py',BSD,'Torchvision · AlexNet');
  implementation('vgg','independent','pytorch/vision/blob/main/torchvision/models/vgg.py',BSD,'Torchvision · VGG');
  implementation('deepdream','authors','google/deepdream',Apache);
  implementation('nst','independent','jcjohnson/neural-style',MIT);
  implementation('unet','independent','milesial/Pytorch-UNet','GPL-3.0');
  implementation('flownet','independent','ClementPinard/FlowNetPytorch',MIT);
  implementation('flownet-2','independent','NVIDIA/flownet2-pytorch',Apache);
  implementation('ffn-style','independent','pytorch/examples/tree/main/fast_neural_style',BSD,'PyTorch · Fast Neural Style');
  implementation('video-style','independent','cysmith/neural-style-tf','GPL-3.0');
  implementation('vit','authors','google-research/vision_transformer',Apache);
  implementation('sam','authors','facebookresearch/segment-anything',Apache);
  implementation('sam2','authors','facebookresearch/sam2',Apache);
  // Generative models and control
  implementation('ebm-framework','example','davidkhjo/ebmkit',MIT);
  implementation('energy-model','independent','chrku/TF2-Energy-Based-Models',MIT);
  implementation('vae','independent','pytorch/examples/tree/main/vae',BSD,'PyTorch · VAE');
  implementation('gan','authors','goodfeli/adversarial',BSD);
  implementation('diffusion-2015','authors','Sohl-Dickstein/Diffusion-Probabilistic-Models',MIT);
  implementation('srgan','independent','Lornatang/srgan',Apache);
  implementation('3d-gan','independent','meetps/tf-3dgan',MIT);
  implementation('cyclegan','authors','junyanz/CycleGAN','BSD-2-Clause');
  implementation('vqvae','authors','google-deepmind/sonnet/blob/v2/sonnet/src/nets/vqvae.py',Apache,'DeepMind · Sonnet VQ-VAE');
  implementation('biggan','authors','ajbrock/BigGAN-PyTorch',MIT);
  implementation('ncsn','authors','ermongroup/ncsn','GPL-3.0');
  implementation('ddpm','independent','tqch/ddpm-torch',MIT);
  implementation('ldm','authors','CompVis/latent-diffusion',MIT);
  const diffusers='huggingface/diffusers/blob/main/';
  implementation('stable-diffusion','independent',diffusers+'src/diffusers/pipelines/stable_diffusion/pipeline_stable_diffusion.py',Apache,'Diffusers · Stable Diffusion');
  implementation('dit-flow','independent',diffusers+'src/diffusers/models/transformers/dit_transformer_2d.py',Apache,'Diffusers · DiT');
  implementation('lora','authors','microsoft/LoRA',MIT);
  implementation('lora-sd','example',diffusers+'examples/text_to_image/train_text_to_image_lora.py',Apache,'Diffusers · LoRA');
  implementation('controlnet-lora','authors','lllyasviel/ControlNet',Apache);
  // Language, multimodal models and interaction
  implementation('transformer','authors','tensorflow/tensor2tensor/blob/master/tensor2tensor/models/transformer.py',Apache,'Tensor2Tensor · Transformer');
  implementation('bert','authors','google-research/bert',Apache);
  implementation('gpt1','authors','openai/finetune-transformer-lm',MIT);
  implementation('gpt2','authors','openai/gpt-2','Modified MIT');
  implementation('clip','authors','openai/CLIP',MIT);
  implementation('chatgpt-flamingo','independent','mlfoundations/open_flamingo',MIT);
  implementation('llava','authors','haotian-liu/LLaVA',Apache);
  implementation('moshi','authors','kyutai-labs/moshi#license',MIT,'Kyutai · Moshi Python');
  // Geometry, reconstruction and world models
  implementation('photo-tour','authors','snavely/bundler_sfm','GPL-2.0-or-later','Bundler · SfM');
  implementation('colmap','authors','colmap/colmap',BSD);
  implementation('nerf','authors','bmild/nerf',MIT);
  implementation('instant-ngp','independent','nerfstudio-project/nerfstudio/blob/main/nerfstudio/models/instant_ngp.py',Apache,'Nerfstudio · Instant-NGP');
  implementation('3dgs','independent','nerfstudio-project/gsplat',Apache);
  implementation('triposr','authors','VAST-AI-Research/TripoSR',MIT);
  implementation('world-models-2018','independent','ctallec/world-models',MIT);
  implementation('muzero-dreamer','authors','danijar/dreamer',MIT);
  implementation('v-jepa','example','keon/jepa/blob/main/vjepa.py',MIT,'keon/jepa · Moving MNIST');
  implementation('genie-1-3','independent','FLAIROx/jafar',Apache);

  // One filter for both pages. Each entry keeps its own license and source links.
  T.hasOpenResource=n=>!!(n.implementation||n.release);
  T.openLabel={zh:'◆ 开源与开放权重',en:'◆ Open code or weights'};

  // P51 compares tasks across research groups. P52 accepts the same terms in either language.
  const taskTerms={
    multimodal:'通用多模态 multimodal models',
    mesh:'网格生成 物体网格 mesh generation',
    image:'图像生成 image generation',
    video:'视频生成 video generation',
    action:'动作驱动视频生成 动作条件视频生成 action-conditioned video generation',
    program:'程序模拟与视频渲染 simulation and rendering'
  };
  for(const [key,row] of Object.entries(window.AI_ART_LINEAGE.tasks)){
    for(const id of row){
      const n=records.get(id);
      n.aliases=(n.aliases||[]).concat(taskTerms[key]);
    }
  }
  for(const p of window.AI_ART_LINEAGE.points){
    const n=records.get(p.id);
    if(p.spatialTopic)n.aliases=(n.aliases||[]).concat(p.spatialTopic.zh.short,p.spatialTopic.en.short);
    if(p.lane==='time')n.aliases=(n.aliases||[]).concat('视频与运动 Video & motion');
  }
  for(const n of T.nodes)if(n.problem==='duplex'){
    n.aliases=(n.aliases||[]).concat('全双工交互 full-duplex interaction');
  }
  // Include labels and terms that are only visible on hover or inside a tab.
  const aliases = {
    'cnn-lenet':'CNN 1989 卷积神经网络 卷积核 局部特征 共享权重 卷积明暗差 convolutional neural network shared weights',
    deepdream:'Inceptionism 特征放大 深度梦境',
    nst:'NST CNN 风格迁移 绘造社 DAS 新场古镇 雪城大学 喵王寺 立面 浮雕 SCI-Arc style transfer',
    'sketch-rnn':'RNN 循环神经网络 下一笔 画鸟 Magenta',
    srgan:'SR 超分辨率 GAN 超分 双三次插值对照 bicubic baseline 感知损失 perceptual loss',
    transformer:'FFN position-wise feed-forward network 逐位置前馈网络 Attention 自注意力 注意力机制 余弦相似度 cosine similarity',
    gan:'生成器 判别器 generator discriminator 训练集 测试集 评图课',
    dcgan:'TensorFlow 手写数字 MNIST SALT',
    cyclegan:'循环一致性损失 cycle consistency 无配对图像翻译 猫与老虎 Kinch 博斯 人间乐园',
    'archive-dreaming':'档案之梦 SALT Refik Anadol DCGAN',
    'moma-unsupervised':'MoMA Refik Anadol',
    biggan:'建筑变体 显存 VRAM 特征图',
    '3d-gan':'棋马 Knight 体素 木块雕塑 机械臂',
    'megadepth-depth':'单目深度估计 相对深度 深度图 浮雕 球面位移 ZBrush Unreal Engine UE4',
    'depth-anything':'单图深度 汉堡',
    'v-jepa-2':'JEPA 视觉特征预测',
    flownet:'FlowNet 2015 双向光流 帧间位移 optical flow DIS 光流',
    'flownet-2':'FlowNet2 FlowNet 2 光流 optical flow',
    'ffn-style':'FFN feedforward style transfer 快速风格迁移 前馈神经网络',
    'fast-video-style':'FFN FlowNet2 fast artistic videos 视频风格迁移 时间一致性 temporal consistency',
    'ebm-framework':'EBM energy based learning 能量模型 能量函数',
    ncsn:'score matching denoising score matching 得分匹配 朗之万采样 Langevin',
    bert:'Bidirectional Encoder Representations from Transformers MLM masked language model 掩码语言模型 双向编码器 填空',
    'video-style':'Deep Hallucination 视频风格迁移 光流 时间损失 帧间一致性 航拍试验 temporal loss',
    'photo-tour':'SfM 运动恢复结构 摄影测量 Agisoft PhotoScan Metashape 视差 photogrammetry structure from motion',
    colmap:'SfM MVS 多视图立体重建 摄影测量',
    yolo:'YOLO 2015 目标检测 bounding box 误认飞人',
    sam:'提示式分割 遮挡 抠图 segment anything',
    sam2:'跨帧记忆与追踪 视频分割 tracking',
    nerf:'神经辐射场 新视角合成 多视图一致性 novel view synthesis',
    '3dgs':'三维高斯泼溅 高斯溅射 新视角合成 环拍 移动的猫 多视图一致性 gaussian splatting',
    'instant-ngp':'多分辨率哈希网格 multiresolution hash grid',
    vqvae:'离散码本 codebook', vit:'图块注意力 patch attention',
    devise:'DeViSE 2013',
    clip:'VLM 图文匹配 图文对齐 对比学习 contrastive learning',
    llava:'VLM 视觉问答 图文问答 VQA vision language model',
    'vqgan-clip':'VQGAN+CLIP 2021 香蕉 博物馆 安迪沃霍尔 Warhol Ruy Klein',
    'energy-model':'EBM 能量函数 朗之万采样 Langevin dynamics 木构 ImageNet',
    'diffusion-2015':'扩散模型 前向加噪 反向去噪',
    'dalle-2':'文生图 木雕卧室 枇杷树 庭院 木块 扩图 outpainting',
    'stable-diffusion':'SD 图生图 img2img image to image 木构接力 木盒 可口可乐 Masterpiece Coca-Cola 画风转场 油画质感',
    'controlnet-lora':'线稿引导 LineArt 轮廓控制 图书馆',
    lora:'低秩微调 冻结底座 low rank adaptation',
    'lora-sd':'摄影 LoRA photo LoRA 绘图 LoRA 绘造社 DAS 本地训练 室内试验 风格微调',
    'qwen-image-edit':'QwenLM 通义千问',
    cai:'月亮上的画布 蔡国强 cAI 爆炸 实时反馈 E.I. Art',
    sora:'时空图块 spacetime patches 东京街景 遮挡 木雕 Tokyo Walk',
    'diffusion-forcing':'因果流式 causal streaming',
    'deep-traffic':'强化学习 自动驾驶 MIT 6.S094 变道 reinforcement learning',
    'world-models-2018':'世界模型 World Models 2018 VAE MDN-RNN CarRacing',
    'muzero-dreamer':'想象轨迹 imagined trajectories',
    'rt2-vla':'动作 token action tokens',
    'lingbot-world-2':'LingBot 2 时装秀 The Fashion Maze',
    happyoyster:'Reactor 拼图世界', atlas:'庭院 Fantasy Garden',
    'astra-blender':'Garden House 庭院住宅 渲染图 工具调用闭环 VLM Python',
    gpt1:'LLM 大语言模型 下一词预测 next token prediction',
    gpt3:'LLM 上下文学习 少样本学习 in-context learning',
    chatgpt:'GPT-3.5 RLHF 人类反馈强化学习',
    'gpt-image-native':'4o Edit GPT-4o 图像编辑',
    'gpt-63-astra':'工具调用 function calling'
  };
  for (const [id,term] of Object.entries(aliases)) {
    const n = records.get(id);
    n.aliases = (n.aliases||[]).concat(term);
  }
  for (const p of window.AI_ART_LINEAGE.points) {
    const n = records.get(p.id);
    n.aliases = (n.aliases||[]).concat(p.label,p.zh,p.en);
  }

  // P49's year denotes a selection, not necessarily the year of publication.
  // A later map may carry an older selection unchanged. Index each edition once.
  const media = {
    text:['文字','Text'], audio:['声音','Audio'], code:['代码','Code'],
    image:['二维图像','Image'], video:['视频','Video'], vector:['矢量','Vector'],
    field:['NeRF / 3DGS','NeRF / 3DGS'], dynamic:['4DGS','4DGS'], mesh:['网格','Mesh'],
    cloud:['点云 / 体素','Cloud / voxels'], nurbs:['NURBS','NURBS']
  };
  const paths = {
    'audio-text':['sound',null,'ASR 语音识别 speech recognition'],
    'text-audio':['sound',null,'TTS 语音合成 音乐生成 speech synthesis music generation'],
    'video-audio':['sound',null,'Foley 拟音 音效生成'],
    'audio-video':['time','video','音频驱动 口型同步 lip sync'],
    'text-code':['code',null,'代码生成 code generation'],
    'code-text':['code',null,'代码解释 code summarization'],
    'audio-code':['code',null,'语音编程 voice coding'],
    'text-image':['generation','text-to-image','文生图 text to image'],
    'image-text':['perception','segmentation','图像识别 目标检测 object detection'],
    'video-text':['language','image-to-text','视频理解 视频描述 video captioning'],
    'text-video':['time','video','文生视频 text to video'],
    'image-video':['time','video','图生视频 image to video'],
    'image-vector':['generation','image-gen','矢量化 vectorization SVG'],
    'text-vector':['generation','text-to-image','矢量生成 SVG']
  };
  const names = {
    'AYG':'Align Your Gaussians', 'DLA':'Dream Lift Animate',
    'Hunyuan Foley':'HunyuanVideo-Foley', 'GPT-4o ASR':'GPT-4o Transcribe',
    'SD3':'Stable Diffusion 3', 'LAS':'Listen Attend and Spell',
    'SHARP':'Apple SHARP', 'SDVC':'Streamlined Dense Video Captioning',
    'YOLO26n':'NMS 非极大值抑制 non maximum suppression'
  };
  T.lanes.push({id:'code',zh:'代码',en:'Code',color:'var(--lane-language)'});
  T.selections = [];
  const page = numbers.get(map.id);
  for (const {year} of map.zh.eras) {
    if (year === 'Pre') continue;
    const english = new Map(window.AI_ART_PATH_PICKS(year,'all','en').map(r=>[r.id,r]));
    for (const zh of window.AI_ART_PATH_PICKS(year,'all','zh')) {
      if (zh.level === 'standard' || zh.edition !== year) continue;
      const en = english.get(zh.id);
      const [lane,problem,terms] = paths[zh.id] || ['spatial','depth-3d','三维 3D'];
      const route = i=>media[zh.a][i]+' → '+media[zh.b][i];
      const entries = zh.choices.length ? zh.choices : [{name:en.full,url:zh.refs[0]}];
      const related = zh.id==='audio-text' && year==='2023'
        ? [{name:'FunASR',url:zh.refs[1]},{name:'Paraformer',url:zh.refs[2]}] : [];
      entries.forEach(({name,url},i)=>{
        const option = r=>r.choices[i];
        const copy = (r,j)=>({route:route(j),use:option(r)?.use || r.task,display:option(r)?.display || r.label});
        const aliases = [terms,names[name],zh.b==='dynamic'?'动态高斯 dynamic gaussian splatting':''];
        const groupNames = new Set();
        for (const r of [zh,en]) {
          if (!option(r)) aliases.push(r.full);
          else {
            const labels = r.label.split(' · ');
            aliases.push(labels[i]);
            groupNames.add(r.full);
            if (labels.length>1 && i<labels.length) groupNames.add(r.label);
          }
        }
        T.selections.push({name,url,year:Number(year),pages:[page],lane,problem,route:zh.id,groupNames:[...groupNames],
          zh:copy(zh,0),en:copy(en,1),aliases,related});
      });
    }
  }

  // Keep text normalization and page matching identical in both languages.
  const normalize = s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s·・.,‐‑–—-]+/g,'');
  // Read short names in their original case before removing word boundaries.
  // This keeps CycleGAN and TripoSR while excluding "same", "editing" and "color and".
  const abbreviations = new Map([
    'AI','SAM','GAN','DiT','LoRA','CLIP','CNN','RNN','FFN','VAE','EBM',
    'VLM','LLM','ViT','ASR','TTS','SfM','MVS','MCP','DQN','DDPM','LDM','VQA'
  ].map(name=>[name.toLowerCase(),new RegExp(name)]));
  abbreviations.set('unet',/\bU[ -]?Net\b/i);
  abbreviations.set('sr',/\bSR|TripoSR|ESRGAN/);
  abbreviations.set('art',/\bART\b/);
  abbreviations.set('ml',/\bML\b/);
  abbreviations.set('sd',/\bSD(?![A-Z])/);
  const keywords = new Map(), original = new Map();
  for (const n of [...T.nodes,...T.selections]) {
    const terms = [n.name,n.org,n.date,n.year,...(n.aliases||[]),...(n.related||[]).map(r=>r.name)];
    for (const lang of ['zh','en']) terms.push(...Object.values(n[lang]));
    if (n.consistency) terms.push('多图一致性 不变性 等变性 consistency invariance equivariance');
    const track = T.indexTopics.find(p=>p.id===n.problem);
    if (track) terms.push(track.zh.short,track.en.short,track.zh.question,track.en.question);
    original.set(n,terms.filter(Boolean).join('\n'));
    keywords.set(n,terms.filter(Boolean).map(normalize).join('\n'));
  }
  const openTerms = new Set(['开放资源','open resources',...Object.values(T.openLabel).map(s=>s.slice(2))].map(normalize));
  T.search = function (input) {
    const page = input.trim().match(/^(?:p\s*|第\s*)(\d{1,2})(?:\s*页)?(?:\s+|$)/i);
    const query = normalize(page ? input.trim().slice(page[0].length) : input);
    const open = openTerms.has(query.replace(/^◆/,''));
    const abbreviation = abbreviations.get(query);
    // A combined label such as “Seed-TTS · Suno” selects both named products.
    // “Suno” alone must not match the neighboring speech model.
    return n=>(!page || n.pages.includes(Number(page[1]))) &&
      (open ? T.hasOpenResource(n) : abbreviation ? abbreviation.test(original.get(n)) :
        keywords.get(n).includes(query) || n.groupNames?.some(term=>normalize(term)===query));
  };
})();
