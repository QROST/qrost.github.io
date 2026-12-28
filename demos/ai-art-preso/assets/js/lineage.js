(function () {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const history=window.AI_ART_PRESO_TIMELINE;
  const records=new Map(history.nodes.map(n=>[n.id,n]));
  // The last two years use one column per month. Earlier years keep their original spacing.
  const months=Array.from({length:12},(_,i)=>i+1);
  function time(year,month) {
    if(year===1989)return 75;
    if(year===2006)return 165;
    if(year>=2025)return 1450+((year-2025)*12+(month||1)-1)*38;
    return 265+(year-2012)*91;
  }
  const points=[];
  // Y is the branch height. Labels sit above or below a point without altering its year.
  function point(id,lane,y,label,zh,en,below=false,anchor='middle',dx=0) {
    const ref=records.get(id);
    if(!ref)throw new Error('Missing lineage source '+id);
    const month=Number(ref.date.split('.')[1]);
    points.push({id,lane,x:time(ref.year,month),year:ref.year,date:ref.date,url:ref.url,y,label,zh,en,below,anchor,dx});
  }
  function milestone(id,y,label,below=false,anchor='middle',dx=0){
    const n=records.get(id);
    point(id,n.lane,y,label,n.zh.summary,n.en.summary,below,anchor,dx);
  }
  milestone('moshi',-255,'Moshi');
  milestone('personaplex',-255,'PersonaPlex');
  milestone('gpt-live',-255,'GPT-Live');
  milestone('gpt-live-12',-255,'GPT-Live-1.2',false,'end');
  milestone('ellsa',-195,'ELLSA');
  milestone('minicpm-o-45',-195,'MiniCPM-o 4.5');
  milestone('skydive',-195,'Skydive',false,'end');
  point('cnn-lenet','perception',63,['早期 CNN','Early CNN'],'卷积核在图像上移动，同一组权重能识别不同位置的笔画。','A convolutional filter recognizes a stroke in different parts of a page.');
  point('alexnet','perception',63,'AlexNet','用更深的卷积网络和 GPU 训练，让机器从手写数字识别走向大规模照片分类。','Deeper convolutional networks trained on GPUs classified photos across a thousand categories.');
  point('vgg','perception',102,'VGG','加深卷积网络，学习从边缘到物体的多层特征。后来的风格迁移会读取这些特征。','Stacks of small convolutional filters capture features at multiple depths. Style transfer later reused them.');
  point('deepdream','perception',41,'DeepDream','把识别网络找到的特征放大，反复修改输入图像。','DeepDream amplifies the features a trained classifier sees by changing the input image.');
  point('nst','perception',102,['风格迁移','Style transfer'],'在卷积网络里，分别用一张图的内容和另一张图的特征统计来引导生成。','A CNN supplies the content features of one image and the style statistics of another.',true);
  point('video-style','time',102,['视频风格迁移','Video style'],'加上光流和时间约束，让相邻帧中移动的物体保持相近的笔触。','Optical flow and a temporal constraint keep brushstrokes consistent on moving objects.');
  point('gan','generation',220,'GAN','生成器负责造样本，判别器学习区分真实和生成样本。两者在训练中互相影响。','A generator makes samples. A discriminator learns to tell them from real ones. Both learn during training.');
  point('srgan','generation',178,'SRGAN','把对抗训练用于放大图像，生成可能存在的纹理细节。','Adversarial training adds plausible texture when increasing image resolution.');
  point('3d-gan','generation',220,'3D-GAN','把生成器和判别器换成三维卷积网络，生成体素形体。','Volumetric convolutions let the generator and discriminator work with 3D shapes.');
  point('cyclegan','generation',272,'CycleGAN','两个方向各做一次图像转换，再检查能否回到原图，因此不要求成对样本。','Two translations run in opposite directions. A round trip checks consistency without paired images.');
  point('biggan','generation',220,'BigGAN','沿着 GAN 的另一条分支，扩大模型和训练批量，按类别生成高分辨率图像。','Scaling the network and batch size enabled high-resolution class-conditional image generation.');
  point('transformer','language',63,'Transformer','用注意力计算序列中不同位置的联系。后来图像也能切成图块，作为序列处理。','Attention connects positions in a sequence. Patches let images be treated as sequences too.',false,'end');
  point('gpt1','language',-135,'GPT-1','先让 Transformer 读大量文章，练习预测下一个词。再用带答案的例子教它做阅读理解。','A Transformer first learns to predict the next token in books. Labelled examples then teach it tasks such as reading comprehension.');
  point('gpt2','language',-135,'GPT-2','扩大模型和训练文本的规模。只给一段开头，它就能接着写一篇故事。','A larger model trains on more text. Give it a few opening lines and it can continue the story.');
  point('gpt3','language',-135,'GPT-3','在问题前放几个示例，它就能照着格式回答新问题。这一轮不用再训练。','A few examples in the prompt show the model how to answer a new question without updating its weights.');
  point('chatgpt','language',-135,'ChatGPT','最初的 ChatGPT 在 GPT-3.5 上学习人写的对话和对回答的评分，让人可以接着上一句追问。','The original ChatGPT used human demonstrations and rankings to train GPT-3.5 for conversations with follow-up questions.');
  point('gpt4v','language',-135,'GPT-4V','把照片和问题一起发给 GPT-4。你可以指着画面中的一个细节追问。','Send a photo and a question to GPT-4. You can ask a follow-up about a particular detail in the image.');
  point('gpt4o-gemini15','language',-135,'GPT-4o','文字、画面和声音交给同一个模型。你可以一边展示草图，一边用语音提问。','One model processes text, images and audio together. Show it a sketch and ask a question aloud.');
  milestone('deepseek-r1',-135,'DeepSeek-R1',false,'middle',17);
  milestone('o3',-135,'o3');
  milestone('codex-agent',-75,'Codex',true);
  point('astra-blender','language',-135,'GPT-6 Astra','在 Codex 里，Astra 写脚本搭模型，检查预览图中的构图和灯光，再改脚本重画。','In Codex, Astra writes a modeling script, checks composition and light in a preview, then revises the script and renders again.',false,'middle',-34);
  milestone('gemini4-neon',-15,'Gemini 4 Neon');
  milestone('gpt-63-astra',-135,'GPT-6.3 Astra',true,'end');
  point('chatgpt-flamingo','language',-75,'Flamingo','把视觉网络接到语言模型上。给几组图片和答案做示范，它就能照样回答下一张图的问题。','Flamingo connects a vision network to a language model. A few example images and answers guide its reply about a new image.');
  point('llava','language',-75,'LLaVA','一张图先经过 CLIP 的视觉编码器。投影层把图像特征转成 Vicuna 语言模型能读的输入，供它回答问题。','A projection layer maps features from CLIP’s image encoder into inputs that the Vicuna language model can use to answer questions.');
  point('gemini','language',-15,'Gemini','Google 让同一个模型一起学习文字、图片、声音和视频，可以对照图表和文字回答问题。','Google trained Gemini on text, images, audio and video. It can answer questions by reading a chart alongside its caption.',false,'middle',-30);
  point('project-astra','language',-15,'Project Astra','Google 基于 Gemini 开发的助手原型。它结合连续画面和语音，能回答你刚刚把眼镜放在哪儿了。','Google’s Gemini-based assistant prototype combines live video and speech. It can recall where you just put your glasses.',false,'middle',-16);
  point('vit','language',43,'ViT','把图片切成一串小块，交给 Transformer 做图像分类。','An image becomes a sequence of patches for a Transformer classifier.');
  point('sam','perception',43,'SAM','用 ViT 提取图像特征，再用点或方框指定要分割的物体。','A ViT encodes an image. A prompt such as a point or box selects an object to segment.');
  point('sam2','perception',43,'SAM 2','加入跨帧记忆，把提示式分割从图片扩展到视频。','Memory across frames extends promptable segmentation from stills to video.');
  milestone('sam3',43,'SAM 3');
  milestone('sam31',43,'SAM 3.1');
  point('clip','language',-15,'CLIP','给照片和一组文字，看哪句最匹配。CLIP 用图文配对训练两个编码器，图像端可以使用 ViT。','Which caption matches the photograph? CLIP trains two encoders on image–text pairs. Its image encoder can be a ViT.');
  point('lora','language',183,'LoRA','最初用于适配大型语言模型。冻结原权重，只训练少量低秩矩阵。','Originally for adapting language models, LoRA freezes the original weights and trains small low-rank matrices.');
  point('lora-sd','generation',183,['SD + LoRA','SD + LoRA'],'把 LoRA 用到 Stable Diffusion 上。第 39 页用一批建筑图训练画法。','LoRA can also adapt Stable Diffusion. The example on slide 39 trains on architectural drawings.');
  point('controlnet-lora','generation',280,'ControlNet','给已有扩散模型加入空间条件。第 38 页的线稿指定了主要轮廓的位置。','A spatial condition guides a pretrained diffusion model. On slide 38, lines locate the main edges.');
  point('vae','generation',326,'VAE','编码器把图像压缩到潜空间，解码器再把表示还原成图像。','An encoder compresses an image into a latent representation. A decoder turns it back into pixels.');
  point('diffusion-2015','generation',388,['扩散模型','Diffusion'],'先逐步加噪，再训练模型学习逆过程，从噪声中生成样本。','Gradually add noise and learn a reverse process that generates samples from noise.');
  point('ddpm','generation',388,'DDPM','训练网络预测加入图像的噪声，再逐步去噪生成图像。','A network predicts the noise added to an image, then removes noise step by step.');
  point('ldm','generation',326,['潜空间扩散','Latent diffusion'],'先用自编码器压缩图片，再在潜空间里完成扩散去噪。','An autoencoder compresses an image before a diffusion model denoises it in latent space.');
  point('stable-diffusion','generation',255,'Stable Diffusion','把潜空间扩散用于文字生成图片。早期公开版本使用 CLIP 的文本编码器。','Stable Diffusion uses latent diffusion for text-to-image generation. Early releases used a CLIP text encoder.',false,'middle',-60);
  point('dit-flow','generation',374,'DiT','把潜空间扩散中的 U-Net 换成处理图块的 Transformer。','DiT replaces the U-Net of a latent diffusion model with a Transformer operating on patches.');
  point('sora','time',354,'Sora','把视频压缩为跨越空间和时间的图块，用扩散 Transformer 生成连续画面。','Sora uses a diffusion Transformer on patches spanning both space and time to generate video.');
  milestone('gpt-image-native',104,['GPT-4o 生图','GPT-4o Image'],false,'start');
  milestone('images-2',104,'ChatGPT Images 2.0');
  milestone('nano-pro',104,'Nano Banana Pro',false,'middle',-13);
  milestone('nano-3',104,'Nano Banana 3',false,'end');
  milestone('qwen-image-edit',166,'Qwen-Image-Edit',false,'middle',-24);
  milestone('qwen-layered',166,['Qwen 图层分解','Qwen Layered']);
  milestone('hunyuan3d-2',235,['混元 3D 2.0','Hunyuan3D 2.0']);
  milestone('meshy-75',235,'Meshy 7.5');
  milestone('triposr',301,'TripoSR',false,'start');
  milestone('tripo-h35',301,'Tripo H3.5',false,'middle',5);
  milestone('sora-2',354,'Sora 2');
  milestone('kling4',354,['可灵 4.0','Kling 4.0']);
  milestone('seedance-1',404,'Seedance 1.0');
  milestone('seedance-2',404,'Seedance 2.0');
  milestone('wan22',454,'Wan2.2');
  milestone('veo-3-1',454,'Veo 3.1');
  milestone('hidream-video-11',454,'HiDream-O1-Video-1.1',false,'end');
  point('photo-tour','spatial',494,'Photo Tourism','从多张照片的对应点估算相机位置，恢复稀疏的三维点。','Matching points in multiple photographs reveals the camera poses and a sparse 3D point cloud.');
  point('colmap','spatial',494,'COLMAP','同样使用运动恢复结构（SfM），从多视角照片估算相机位姿和稀疏点云。','Structure from motion (SfM) estimates camera poses and a sparse point cloud from overlapping photos.');
  point('nerf','spatial',464,'NeRF','已知照片的拍摄位姿后，用神经网络表示空间中各处的颜色和密度。','With known camera poses, a neural field describes colour and density throughout the scene.');
  point('instant-ngp','spatial',464,'Instant-NGP','用多分辨率哈希网格编码空间坐标，加快 NeRF 等神经场的训练。','A multiresolution hash grid encodes coordinates to accelerate training of fields such as NeRF.');
  point('3dgs','spatial',608,'3DGS','从相机标定产生的稀疏点出发，优化可直接投影的三维高斯。','Starting from sparse points from camera calibration, 3DGS optimizes Gaussian primitives for rendering.');
  milestone('dust3r',508,'DUSt3R');
  milestone('vggt',508,'VGGT');
  milestone('vggt-omega',508,'VGGT-Ω');
  milestone('4dgt',558,'4DGT');
  milestone('tracks-4dgs',558,'TracksTo4DGS');
  milestone('anysplat',608,'AnySplat');
  milestone('sharp',608,'SHARP');
  milestone('rt2-vla',658,'RT-2');
  milestone('gemini-robotics',658,'Gemini Robotics');
  milestone('marble-atlas',658,'Marble');
  point('atlas','spatial',658,'Atlas','在庭院里换一个机位，Atlas 会参考已有照片和相机位置，补出新视角下的景物。','Move the camera in a courtyard. Atlas uses the known views and camera poses to fill in the new view.',true);
  milestone('frameboy',608,'Frameboy');
  milestone('martel',658,'Martel');
  point('vqvae','generation',566,'VQ-VAE','用离散编码表示图像。Genie 借用这种做法，把视频转成可预测的符号序列。','A discrete codebook represents an image. Genie uses this idea to encode videos as token sequences.');
  point('v-jepa','world',708,'V-JEPA','用视频中可见片段的特征，预测被遮住的时空区域的特征。','A video encoder predicts the features of missing regions from the visible parts of a video.',true);
  point('v-jepa-2','world',708,'V-JEPA 2','先用视频学会预测特征，再用机器人数据训练带动作条件的模型。','Video pretraining is followed by action-conditioned learning from robot data.');
  point('world-models-2018','world',958,'World Models','把画面压缩成潜变量，学习动作之后环境会怎样变化。','A compressed visual state helps a model predict how an environment changes after an action.');
  point('muzero-dreamer','world',958,'Dreamer','从学到的世界模型中想象未来轨迹，用它们训练行动策略。','Dreamer learns a policy from imagined trajectories in a learned world model.',true);
  point('dreamer4','world',958,'Dreamer 4','把模拟环境中的练习扩展到更复杂的视频和动作任务。','The Dreamer family extends training inside a simulated environment to more complex video and action tasks.',true);
  point('genie-1-3','world',758,'Genie','从没有操作标签的视频里学习动作，生成可交互的下一帧。','Genie learns latent actions from unlabelled videos and predicts the next frame in response to an action.',true);
  point('genie3','world',758,'Genie 3','延续 Genie 系列，让用户实时控制生成环境里的运动。','The Genie series adds real-time navigation through generated environments.');
  point('genie4','world',758,'Genie 4','在互动环境模拟中引入声音和对话。','This generation of Genie adds sound and conversation to interactive world simulation.',false,'end');
  milestone('sima2',708,'SIMA 2');
  milestone('leworldmodel',708,'LeWorldModel');
  milestone('lingbot-happyoyster',808,'LingBot-World');
  milestone('lingbot-world-2',808,'LingBot-World 2.0');
  milestone('happyoyster',858,'HappyOyster');
  milestone('oyster15',858,'HappyOyster 1.5',false,'end');
  milestone('cosmos-1-3',908,'Cosmos');
  milestone('cosmos3',908,'Cosmos 3');
  milestone('hybrid-programmable',908,['可编程世界模型','Programmable WM'],false,'middle',23);
  milestone('matrix-game-4',958,'Matrix-Game 4.0',true,'end');
  milestone('hidream-a1',958,'HiDream-A1',false,'end');
  const edges=[];
  // Dashed edges show documented use of a method or input. Dotted edges
  // compare capabilities without asserting an architectural dependency.
  function edge(from,to,path='',related=false,secondary=false) {edges.push({from,to,path,related,secondary});}
  function capability(from,to,path='',secondary=false) {edges.push({from,to,path,capability:true,secondary});}
  edge('cnn-lenet','deepdream','H135 C185 63 172 11 224 11 H362 C408 11 414 41 456 41',true);
  edge('cnn-lenet','alexnet');
  edge('alexnet','vgg','H320 C366 63 366 102 423 102',true);
  edge('vgg','nst','',true);
  edge('vgg','srgan','C467 102 471 178 535 178',true,true);
  edge('nst','video-style');
  edge('gan','srgan','H489 C540 220 536 178 587 178');
  edge('gan','3d-gan');
  edge('gan','cyclegan','H489 C540 220 536 272 587 272');
  edge('gan','biggan','H492 C533 220 532 242 565 242 H662 C701 242 715 220 760 220');
  edge('transformer','gpt1','H756 C788 63 756 -135 791 -135');
  edge('gpt1','gpt2');
  edge('gpt2','gpt3');
  edge('gpt3','chatgpt');
  capability('chatgpt','gpt4v');
  edge('gpt4v','gpt4o-gemini15');
  capability('gpt4o-gemini15','gpt-63-astra','',true);
  capability('gpt4o-gemini15','deepseek-r1');
  capability('deepseek-r1','o3');
  edge('o3','codex-agent','H1568 Q1572 -135 1572 -126 V-85 Q1572 -75 1581 -75',true);
  edge('codex-agent','astra-blender','',true);
  capability('o3','astra-blender');
  edge('astra-blender','gpt-63-astra');
  capability('project-astra','gemini4-neon');
  capability('gpt3','chatgpt-flamingo','H1020 C1072 -135 1076 -75 1132 -75');
  edge('clip','llava','H1110 C1174 -15 1194 -75 1242 -75',true);
  capability('llava','gpt4o-gemini15','H1304 C1326 -75 1314 -135 1338 -135');
  capability('chatgpt-flamingo','gemini','C1200 -75 1178 -15 1213 -15');
  edge('gemini','project-astra','',true);
  // Two documented continuations. Comparisons do not claim shared weights
  // or a specific speech model behind the Skydive desktop interface.
  edge('moshi','personaplex');
  capability('moshi','gpt-live','',true);
  capability('personaplex','gpt-live');
  edge('gpt-live','gpt-live-12');
  capability('project-astra','ellsa','',true);
  capability('ellsa','minicpm-o-45');
  capability('minicpm-o-45','gpt-live-12','',true);
  capability('minicpm-o-45','skydive');
  capability('ellsa','skydive','',true);
  edge('transformer','vit','H795 C847 63 855 43 906 43');
  edge('vit','sam','',true);
  edge('sam','sam2');
  edge('sam2','sam3');
  edge('sam3','sam31');
  edge('transformer','clip','H795 C855 63 865 -15 924 -15',true);
  edge('vit','clip','C1031 43 1030 -15 1064 -15',true);
  edge('transformer','lora','H785 C849 63 846 183 919 183',true);
  edge('lora','lora-sd');
  edge('clip','stable-diffusion','C1143 -15 1143 134 1119 173 C1101 202 1084 208 1084 223 C1084 247 1101 255 1126 255',true);
  edge('vae','ldm','',true);
  edge('diffusion-2015','ddpm');
  edge('ddpm','ldm','C1039 388 1039 326 1060 326');
  edge('ldm','stable-diffusion','C1124 326 1124 255 1151 255');
  edge('stable-diffusion','lora-sd','C1237 255 1216 183 1246 183',true);
  edge('stable-diffusion','controlnet-lora','C1190 255 1195 280 1228 280');
  edge('ldm','dit-flow','C1124 326 1124 374 1151 374');
  edge('transformer','dit-flow','H780 C892 63 870 346 958 346 H1045 C1075 346 1098 374 1142 374',true);
  edge('gpt4o-gemini15','gpt-image-native','C1416 -135 1422 -110 1422 -54 V81 Q1422 104 1432 104');
  capability('stable-diffusion','qwen-image-edit','C1214 255 1197 218 1247 218 H1328 C1373 218 1363 166 1427 166');
  edge('gpt-image-native','images-2','H1570 C1630 104 1630 126 1690 126 H1920 C1960 126 1960 104 1990 104');
  capability('gpt-image-native','nano-pro');
  edge('nano-pro','nano-3','H1891 Q1907 104 1907 89 V77 Q1907 62 1923 62 H2155 Q2170 62 2170 77 V89 Q2170 104 2186 104');
  capability('qwen-image-edit','qwen-layered');
  capability('qwen-layered','nano-3');
  // Mesh and video peers share tasks. Only documented methods and series get arrows.
  capability('3d-gan','triposr','H648 C683 220 654 299 731 299 H995 C1043 299 1038 333 1096 333 H1190 C1257 333 1250 301 1330 301',true);
  edge('dit-flow','hunyuan3d-2','H1220 C1310 374 1288 235 1424 235',true);
  capability('hunyuan3d-2','meshy-75');
  capability('triposr','tripo-h35');
  capability('meshy-75','tripo-h35','H2289 C2297 235 2270 248 2270 270 C2270 300 2281 301 2303 301');
  edge('dit-flow','sora','',true);
  edge('dit-flow','seedance-1','H1220 C1300 374 1280 404 1380 404',true);
  edge('dit-flow','wan22','H1210 C1290 374 1270 454 1370 454',true);
  edge('seedance-1','seedance-2');
  edge('sora','sora-2');
  capability('sora-2','kling4');
  capability('wan22','veo-3-1');
  capability('sora','veo-3-1','',true);
  capability('veo-3-1','hidream-video-11');
  capability('seedance-2','hidream-video-11','H2010 C2050 404 2050 454 2095 454');
  edge('photo-tour','colmap','',true);
  edge('colmap','nerf','H721 C810 494 827 464 886 464',true);
  edge('colmap','3dgs','',true);
  edge('nerf','instant-ngp');
  capability('colmap','dust3r');
  capability('dust3r','vggt');
  edge('vggt','vggt-omega');
  edge('vggt-omega','tracks-4dgs','',true);
  edge('3dgs','4dgt','',true);
  capability('4dgt','tracks-4dgs');
  edge('3dgs','anysplat','',true);
  edge('3dgs','sharp','',true,true);
  capability('anysplat','sharp');
  edge('3dgs','marble-atlas','H1340 C1380 608 1360 622 1420 622 H1710 C1750 622 1750 658 1790 658',true);
  capability('marble-atlas','atlas');
  edge('atlas','frameboy');
  edge('atlas','martel');
  edge('vae','vqvae','H380 C450 326 421 566 537 566');
  edge('vae','world-models-2018','H378 C417 326 386 958 635 958',true);
  edge('vqvae','genie-1-3','H712 C875 566 792 758 1040 758',true);
  edge('transformer','genie-1-3','',true,true);
  edge('vit','v-jepa','',true,true);
  edge('v-jepa','v-jepa-2');
  capability('v-jepa-2','leworldmodel','H1660 C1710 708 1710 720 1750 720 H1890 C1920 720 1920 708 1950 708');
  capability('rt2-vla','gemini-robotics');
  capability('gemini-robotics','sima2','',true);
  edge('world-models-2018','muzero-dreamer','',true);
  edge('muzero-dreamer','dreamer4');
  edge('genie-1-3','genie3');
  edge('genie3','genie4');
  edge('genie3','sima2','H1757 C1790 758 1781 708 1810 708',true);
  capability('genie3','lingbot-happyoyster');
  edge('lingbot-happyoyster','lingbot-world-2');
  capability('genie3','happyoyster','H1750 C1820 758 1750 858 1880 858');
  edge('happyoyster','oyster15');
  edge('cosmos-1-3','cosmos3');
  capability('cosmos3','hybrid-programmable');
  capability('hybrid-programmable','matrix-game-4');
  capability('dreamer4','matrix-game-4');
  capability('matrix-game-4','hidream-a1');
  capability('genie4','hidream-a1','',true);
  // Route rendering follows below.
  const ids = new Map(points.map(p=>[p.id,p]));
  // The two close-ups include 2021–24 for context and overlap at the video branch.
  const X=2394;
  const views={
    all:{left:0,top:-296,axis:1006},
    media:{left:997,top:-296,axis:480},
    space:{left:997,top:195,axis:1006}
  };
  const color = lane=>'var(--lane-'+(lane==='code'?'language':lane)+')';
  const problemList=history.indexTopics;
  function mount(body,en,options={}) {
    const lang=en?'en':'zh';
    const t=(zh,eng)=>en?eng:zh;
    const label=p=>Array.isArray(p.label)?p.label[+en]:p.label;
    function html(tag,cl,txt,parent){
      const e=document.createElement(tag);e.className=cl;e.textContent=txt||'';parent.append(e);return e;
    }
    function draw(tag,attrs,parent,txt){
      const e=document.createElementNS(ns,tag);
      for(const [attr,v] of Object.entries(attrs))e.setAttribute(attr,v);
      if(txt)e.textContent=txt;
      parent.append(e);return e;
    }
    const wrap=html('div','lineage','',body);
    const bar=html('div','lineage-bar','',wrap);
    const reset=html('button','lineage-reset',t('全部路线','All paths'),bar);
    reset.type='button';
    const problemSelect=html('select','lineage-problem-select','',bar);
    problemSelect.setAttribute('aria-label',t('按核心问题筛选','Filter by core problem'));
    for(const [value,text] of [['all',t('全部问题','All problems')],...problemList.map(p=>[p.id,p[lang].short+' ('+p.posedYear+')'])]){
      const option=document.createElement('option');
      option.value=value;option.textContent=text;problemSelect.append(option);
    }
    const range=html('select','lineage-range','',bar);
    range.setAttribute('aria-label',t('放大谱系图局部','Magnify a branch'));
    for(const [key,name] of [['all',t('全图','Full chart')],['media',t('2025–26 · 语言与影像','2025–26 · Language & media')],['space',t('2025–26 · 三维与世界','2025–26 · 3D & worlds')]]){
      const option=html('option','',name,range);option.value=key;
    }
    const legend=html('div','lineage-key','',bar);
    html('span','',t('方法延续或分支','Extension'),legend);
    html('span','',t('借用技术或输入','Shared method or input'),legend);
    html('span','',t('相近能力','Similar skills'),legend);
    const detail=html('div','lineage-detail','',bar);
    detail.setAttribute('aria-live','polite');
    const credit=html('a','lineage-source',t('资料 ↗','Source ↗'),bar);
    credit.target='_blank';credit.rel='noopener noreferrer';credit.hidden=true;
    const view=html('div','lineage-view','',wrap);
    const svg=draw('svg',{role:'group','aria-label':t('技术谱系图，按年份从左至右排列','Technology tree by year, from left to right')},view);
    const guides=draw('g',{'aria-hidden':true},svg);
    const yearList=[1989,2006,...Array.from({length:15},(_,i)=>i+2012)];
    function axisFor({left,top,axis}){
      guides.replaceChildren();
      const line=(x,major)=> {
        if(major)draw('line',{x1:x,x2:x,y1:top+6,y2:axis,class:'lineage-guide'},guides);
        draw('line',{x1:x,x2:x,y1:axis-3,y2:axis+(major?9:5),class:'lineage-tick'},guides);
      };
      for(const year of yearList){
        const x=time(year);
        if(x<left)continue;
        const recent=year>=2025;
        if(recent){
          for(const month of months){
            const at=time(year,month);
            line(at,month%3===1);
            draw('text',{x:at,y:axis+26,'text-anchor':'middle',class:'lineage-month'},guides,String(month).padStart(2,'0'));
          }
        }else line(x,true);
        draw('text',{x:recent?(x+time(year,12))/2:x,y:axis+50,'text-anchor':'middle',class:'lineage-year'},guides,year);
      }
      const start=left?'M'+(left+16)+' 0':'M28 0H112 M128 0H206 M222 0';
      const breaks=left?'':' M114 5l5 -10m2 10l5 -10 M208 5l5 -10m2 10l5 -10';
      draw('path',{d:start+'H2370 M2362 -6L2371 0L2362 6'+breaks,transform:'translate(0 '+axis+')',class:'lineage-tick'},guides);
      const boundary=(time(2025,12)+time(2026,1))/2;
      draw('line',{x1:boundary,x2:boundary,y1:top+4,y2:axis+51,class:'lineage-divider'},guides);
    }
    const lines=draw('g',{'aria-hidden':true},svg);
    const routeElements=edges.map(e=>{
      const a=ids.get(e.from),b=ids.get(e.to);
      const g=draw('g',{class:'lineage-route'+(e.related?' related':'')+(e.secondary?' secondary':'')+(e.capability?' capability':''),'data-from':a.id,'data-to':b.id},lines);
      g.style.color=color(e.related?a.lane:b.lane);
      const mid=(a.x+b.x-16)/2;
      const path=e.path||(a.y===b.y?'':'C'+mid+' '+a.y+' '+mid+' '+b.y+' '+(b.x-16)+' '+b.y);
      const d='M'+a.x+' '+a.y+path+'L'+(b.x-16)+' '+b.y;
      draw('path',{d,class:'lineage-buffer'},g);
      draw('path',{d,class:'lineage-stroke'},g);
      if(!e.capability)draw('path',{d:'M'+(b.x-22)+' '+(b.y-5)+'l10 5 -10 5z',fill:'currentColor'},g);
      return g;
    });
    const labels=draw('g',{'aria-hidden':true},svg);
    function tag(x,y,lane,zh,eng){
      const g=draw('g',{class:'lineage-tag'},labels);
      g.style.color=color(lane);
      draw('line',{x1:x,x2:x+22,y1:y-6,y2:y-6,stroke:'currentColor','stroke-width':4},g);
      draw('text',{x:x+32,y},g,t(zh,eng));
    }
    tag(36,-249,'sound','全双工对话 · Full duplex','Full-duplex conversation');
    tag(36,-189,'sound','视听与行动','Seeing, listening and acting');
    tag(36,-129,'language','大语言模型 · LLM','Large language models · LLM');
    tag(36,-60,'language','视觉语言模型 · VLM','Vision-language models · VLM');
    tag(36,220,'generation','对抗生成','Adversarial training');
    tag(36,359,'generation','扩散与控制','Diffusion & control');
    tag(36,433,'spatial','三维重建','3D reconstruction');
    tag(36,715,'world','世界模型','World models');
    tag(36,612,'spatial','三维高斯','Gaussian splatting');
    tag(36,126,'perception','图像识别与风格','Recognition & style');
    const tips=[
      [390,-189,'操作到一半，也能听到你改口。','The assistant hears a change of plan mid-task.'],
      [390,-249,'模型说话时，也能听见你插话。','The model can listen even while it speaks.'],
      [390,-129,'预测下一个词 → 读示例 → 多轮对话','Next-token prediction → examples → dialogue'],
      [390,-60,'匹配图文 → 看图问答 → 语音交互','Match captions → answer questions → talk'],
      [681,172,'超分辨率','Upscaling'],[675,219,'体素生成','Voxels'],[742,278,'无配对转换','Unpaired translation'],
      [773,246,'大规模训练','Scaling up'],[1182,301,'线稿控制','Line control'],[1121,160,'小样本适配','Adaptation'],
      [1460,339,'视频生成','Video synthesis'],[1480,286,'物体网格','Object meshes'],
      [920,653,'看图执行动作','Vision to action'],[920,704,'预测特征','Feature prediction'],
      [920,753,'生成互动环境','Interactive worlds'],[920,903,'物理模拟','Physical simulation'],
      [920,953,'在模拟中学习','Learning in simulation']
    ];
    for(const [x,y,zh,eng] of tips)if(zh)draw('text',{x,y,class:'lineage-hint'},labels,t(zh,eng));
    const buttons=draw('g',{},svg);
    let selected=null;
    const controls=points.map(p=>{
      const name=label(p);
      const g=draw('g',{class:'lineage-point',role:'button',tabindex:0,'data-point':p.id,
        'aria-pressed':false,'aria-label':p.date+' · '+name+'。'+p[en?'en':'zh']},buttons);
      g.style.setProperty('--tone',color(p.lane));
      draw('circle',{r:9,cx:p.x,cy:p.y,class:'lineage-circle'},g);
      draw('circle',{r:3.9,cx:p.x,cy:p.y,class:'lineage-core'},g);
      const textX=p.anchor==='end'?Math.min(p.x+40,X-10):p.anchor==='start'?p.x-14:p.x+p.dx;
      draw('text',{x:textX,y:p.y+(p.below?31:-15),'text-anchor':p.anchor},g,name);
      const targetWidth=Math.max(56,Math.min(244,Array.from(name).reduce((n,c)=>n+(/[\u4e00-\u9fff]/.test(c)?21:/[ ._iljrt-]/.test(c)?6:12),8)));
      const hitX=p.anchor==='end'?textX-targetWidth:p.anchor==='start'?textX:textX-targetWidth/2;
      draw('rect',{x:hitX,y:p.y-(p.below?11:37),width:targetWidth,height:50,rx:6,class:'lineage-hit'},g);
      const choose=()=>select(selected===p.id?null:p.id);
      g.addEventListener('click',choose);
      g.addEventListener('keydown',ev=>{
        if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose();}
      });
      return g;
    });
    // A close-up includes earlier context only where a connection is visible.
    const visiblePoints=new Set();
    function setView(name){
      const {left,top,axis}=views[name];
      const inside=p=>p.x>=left&&p.y>=top&&p.y<axis;
      visiblePoints.clear();
      routeElements.forEach((g,i)=>{
        const {from,to}=edges[i];
        const show=inside(ids.get(from))&&inside(ids.get(to));
        if(show){visiblePoints.add(from);visiblePoints.add(to);}
        g.setAttribute('display',show?'inline':'none');
      });
      range.value=name;
      view.setAttribute('data-view',name);
      view.scrollLeft=0;
      svg.setAttribute('viewBox',[left,top,X-left,axis+61-top].join(' '));
      axisFor(views[name]);
      labels.setAttribute('display',left?'none':'inline');
      controls.forEach((g,i)=>{
        const show=visiblePoints.has(points[i].id);
        g.setAttribute('display',show?'inline':'none');
        g.setAttribute('tabindex',show?0:-1);
      });
    }
    setView('all');
    // mode: 'node' for one milestone, 'problem' for a problem track, null for all paths.
    function paint(keep,routes,mode){
      const picked=!!mode;
      wrap.classList.toggle('picked',picked);
      legend.hidden=picked;credit.hidden=mode!=='node';
      reset.setAttribute('aria-pressed',String(!picked&&range.value==='all'));
      controls.forEach((g,i)=>{
        const key=points[i].id;
        g.setAttribute('aria-pressed',String(mode==='node'&&key===selected));
        g.classList.toggle('faint',picked&&!keep.has(key));
      });
      routeElements.forEach((g,i)=>{
        g.classList.toggle('faint',picked&&!routes.has(i));
        g.classList.toggle('active',picked&&routes.has(i));
      });
      detail.replaceChildren();
    }
    function select(id){
      selected=id;
      problemSelect.value='all';
      const keep=new Set(),routes=new Set();
      function visit(key,direction){
        keep.add(key);
        edges.forEach((edge,i)=>{
          if(edge[direction]!==key||routes.has(i))return;
          routes.add(i);visit(edge[direction==='from'?'to':'from'],direction);
        });
      }
      if(id){visit(id,'to');visit(id,'from');}
      paint(keep,routes,id?'node':null);
      if(options.onProblemChange)options.onProblemChange('all');
      if(id){
        const p=ids.get(id),record=records.get(id);
        const track=problemList.find(item=>item.id===record.problem);
        html('strong','',p.date+' · '+label(p),detail);
        if(track)html('span','lineage-role-tag',(record.role==='origin'?t('问题提出','Origin'):t('优化演进','Iteration'))+' · '+track[lang].short,detail);
        detail.append(document.createTextNode(p[en?'en':'zh']));
        credit.href=p.url;
      }else{
        detail.textContent=t('点选节点，查看它的来路和分支','Select a node to trace its inputs and branches');
        credit.removeAttribute('href');
      }
    }
    // A problem track keeps its own milestones. A track with one or two points also shows its neighbours.
    function selectProblem(problem){
      const track=problemList.find(item=>item.id===problem);
      if(!track)return select(null);
      selected=null;
      problemSelect.value=problem;
      const keep=new Set(),routes=new Set();
      points.forEach(p=>{if(records.get(p.id).problem===problem)keep.add(p.id);});
      // These branches also address a second question in the lecture.
      if(problem==='image-to-text')for(const key of ['transformer','vit'])keep.add(key);
      if(problem==='world')for(const key of ['marble-atlas','atlas','martel'])keep.add(key);
      if(problem==='depth-3d')keep.add('frameboy');
      edges.forEach((edge,i)=>{if(keep.has(edge.from)&&keep.has(edge.to))routes.add(i);});
      if(keep.size<=2){
        const near=[];
        edges.forEach((edge,i)=>{
          if(keep.has(edge.from)===keep.has(edge.to))return;
          routes.add(i);near.push(keep.has(edge.from)?edge.to:edge.from);
        });
        near.forEach(id=>keep.add(id));
      }
      if(range.value!=='all'&&![...keep].some(id=>visiblePoints.has(id)))setView('all');
      paint(keep,routes,'problem');
      html('strong','',track.posedYear+' · '+track[lang].short,detail);
      detail.append(document.createTextNode(track[lang].question));
      credit.removeAttribute('href');
      if(options.onProblemChange)options.onProblemChange(problem);
    }
    range.onchange=()=>{
      setView(range.value);
      if(problemSelect.value!=='all')selectProblem(problemSelect.value);
      else select(null);
    };
    reset.onclick=()=>{if(range.value!=='all')setView('all');select(null);};
    problemSelect.onchange=()=>selectProblem(problemSelect.value);
    wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&(selected||problemSelect.value!=='all')){e.stopPropagation();select(null);}});
    if(options.initialProblem&&options.initialProblem!=='all')selectProblem(options.initialProblem);
    else select(null);
    return {selectProblem};
  }
  window.AI_ART_LINEAGE={mount,points,edges};
})();
