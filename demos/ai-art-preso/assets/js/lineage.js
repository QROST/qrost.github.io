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
  // One baseline per task, shared with route geometry and captions.
  const rows={
    video:104, image:220, edit:312, denoising:374,
    geometry:432, dynamic:480, splats:528, mesh:582, scenes:662
  };
  // Separate points sharing a time column and task. Monthly pairs straddle the tick.
  const splitColumn={gpt4v:-4,gemini:32,'energy-model':-34,ncsn:28,'freeze-omni':49,genie3:-14,'matrix-game-2':14,skydive:-14,'skydive-neo':14};
  // Y is the branch height. Labels sit above or below a point without altering its year.
  function point(id,lane,y,label,zh,en,below=false,anchor='middle',dx=0) {
    const ref=records.get(id);
    if(!ref)throw new Error('Missing lineage source '+id);
    const month=Number(ref.date.split('.')[1]);
    points.push({id,lane,x:time(ref.year,month)+(splitColumn[id]||0),year:ref.year,date:ref.date,url:ref.url,y,label,zh,en,below,anchor,dx});
  }
  // Each row compares a task across models. Series and technical inputs are separate edges.
  const tasks={
    multimodal:['gpt4v','gemini','gpt4o-gemini15','o3','qwen3-vl','qwen38','astra-blender','gemini4-neon','gpt-63-astra'],
    image:['gpt-image-native','qwen-image','nano-pro','flux-klein','images-2','nano-3'],
    mesh:['triposr','hunyuan3d-2','trellis-2','meshy-75','tripo-h35'],
    video:['sora','wan21','seedance-1','wan22','sora-2','veo-3-1','hyvideo15','seedance-2','ltx23','minimax-h3','kling4','hidream-video-11'],
    action:['genie-1-3','cosmos-1-3','genie3','matrix-game-2','dreamer4','lingbot-happyoyster','matrix-game-3','happyoyster','cosmos3','lingbot-world-2','genie4','frameboy','oyster15'],
    program:['hybrid-programmable','matrix-game-4','hidream-a1']
  };
  function milestone(id,y,label,below=false,anchor='middle',dx=0){
    const n=records.get(id);
    point(id,n.lane,y,label,n.zh.summary,n.en.summary,below,anchor,dx);
  }
  milestone('moshi',-255,'Moshi');
  milestone('freeze-omni',-255,'Freeze-Omni',true);
  milestone('personaplex',-255,'PersonaPlex');
  milestone('gpt-live',-255,'GPT-Live');
  milestone('gpt-live-12',-255,'GPT-Live-1.2',false,'end');
  milestone('ellsa',-195,'ELLSA');
  milestone('minicpm-o-45',-195,'MiniCPM-o 4.5');
  milestone('skydive',-195,'Skydive',false,'middle',-112);
  milestone('skydive-neo',-195,'Skydive-Neo',false,'end');
  point('cnn-lenet','perception',63,['早期 CNN','Early CNN'],'卷积核在图像上移动，同一组权重能识别不同位置的笔画。','A convolutional filter recognizes a stroke in different parts of a page.');
  point('alexnet','perception',63,'AlexNet','用更深的卷积网络和 GPU 训练，让机器从手写数字识别走向大规模照片分类。','Deeper convolutional networks trained on GPUs classified photos across a thousand categories.');
  point('vgg','perception',102,'VGG','加深卷积网络，学习从边缘到物体的多层特征。后来的风格迁移会读取这些特征。','Stacks of small convolutional filters capture features at multiple depths. Style transfer later reused them.');
  point('deepdream','generation',41,'DeepDream','把识别网络找到的特征放大，反复修改输入图像。','DeepDream amplifies the features a trained classifier sees by changing the input image.');
  point('nst','generation',102,['风格迁移','Style transfer'],'在卷积网络里，分别用一张图的内容和另一张图的特征统计来引导生成。','A CNN supplies the content features of one image and the style statistics of another.',true,'middle',-34);
  milestone('flownet',-19,'FlowNet');
  milestone('flownet-2',-19,'FlowNet 2.0',false,'middle',28);
  point('ffn-style','generation',49,'FFN','前馈网络先学会一种画风。给它一张新照片，跑一遍就能换画风。逐帧处理视频时，笔触仍可能闪烁。','A feed-forward network learns one style and applies it to a new photo in one pass. Brushstrokes can still flicker if each video frame is processed separately.');
  milestone('fast-video-style',rows.video,['多帧 FFN','Video FFN'],true,'start');
  point('video-style','time',rows.video,['视频风格迁移','Video style'],'加上光流和时间约束，让相邻帧中移动的物体保持相近的笔触。','Optical flow and a temporal constraint keep brushstrokes consistent on moving objects.',true);
  point('gan','generation',rows.image,'GAN','生成器负责造样本，判别器学习区分真实和生成样本。两者在训练中互相影响。','A generator makes samples. A discriminator learns to tell them from real ones. Both learn during training.');
  point('srgan','generation',178,'SRGAN','把对抗训练用于放大图像，生成可能存在的纹理细节。','Adversarial training adds plausible texture when increasing image resolution.');
  point('3d-gan','generation',rows.image,'3D-GAN','把生成器和判别器换成三维卷积网络，生成体素形体。','Volumetric convolutions let the generator and discriminator work with 3D shapes.');
  point('cyclegan','generation',272,'CycleGAN','两个方向各做一次图像转换，再检查能否回到原图，因此不要求成对样本。','Two translations run in opposite directions. A round trip checks consistency without paired images.');
  point('biggan','generation',rows.image,'BigGAN','沿着 GAN 的另一条分支，扩大模型和训练批量，按类别生成高分辨率图像。','Scaling the network and batch size enabled high-resolution class-conditional image generation.');
  milestone('transformer',63,'Transformer');
  milestone('bert',-64,'BERT',false,'middle',16);
  point('gpt1','language',-135,'GPT-1','给 GPT-1 看「阳光从窗户」，让它接着写。训练时它只能看前面的词，预测下一个词。','Given “Sunlight came through the window”, GPT-1 predicts what comes next using only the preceding words.');
  point('gpt2','language',-135,'GPT-2','扩大模型和训练文本的规模。只给一段开头，它就能接着写一篇故事。','A larger model trains on more text. Give it a few opening lines and it can continue the story.');
  point('gpt3','language',-135,'GPT-3','在问题前放几个示例，它就能照着格式回答新问题。这一轮不用再训练。','A few examples in the prompt show the model how to answer a new question without updating its weights.');
  point('chatgpt','language',-135,'ChatGPT','最初的 ChatGPT 在 GPT-3.5 上学习人写的对话和对回答的评分，让人可以接着上一句追问。','The original ChatGPT used human demonstrations and rankings to train GPT-3.5 for conversations with follow-up questions.');
  point('gpt4v','language',-135,'GPT-4V','把照片和问题一起发给 GPT-4。你可以指着画面中的一个细节追问。','Send a photo and a question to GPT-4. You can ask a follow-up about a particular detail in the image.');
  point('gpt4o-gemini15','language',-135,'GPT-4o','文字、画面和声音交给同一个模型。你可以一边展示草图，一边用语音提问。','One model processes text, images and audio together. Show it a sketch and ask a question aloud.');
  milestone('deepseek-r1',-57,'DeepSeek-R1',false,'middle',20);
  milestone('o3',-135,'o3');
  milestone('codex-agent',-62,'Codex',true);
  milestone('qwen-coder-next',-62,'Qwen3-Coder-Next',true);
  milestone('qwen3-vl',-135,'Qwen3-VL 32B',false,'middle',48);
  milestone('qwen38',-135,'Qwen3.8 27B',true,'middle',-61);
  point('astra-blender','language',-135,'GPT-6 Astra','在 Codex 里，Astra 写脚本搭模型，检查预览图中的构图和灯光，再改脚本重画。','In Codex, Astra writes a modeling script, checks composition and light in a preview, then revises the script and renders again.',false,'middle',-63);
  milestone('gemini4-neon',-135,'Gemini 4 Neon',true,'middle',-20);
  milestone('gpt-63-astra',-135,'GPT-6.3 Astra',false,'end');
  point('chatgpt-flamingo','language',-54,'Flamingo','把视觉网络接到语言模型上。给几组图片和答案做示范，它就能照样回答下一张图的问题。','Flamingo connects a vision network to a language model. A few example images and answers guide its reply about a new image.');
  point('llava','language',-54,'LLaVA','一张图先经过 CLIP 的视觉编码器。投影层把图像特征转成 Vicuna 语言模型能读的输入，供它回答问题。','A projection layer maps features from CLIP’s image encoder into inputs that the Vicuna language model can use to answer questions.');
  point('gemini','language',-135,'Gemini','Google 让同一个模型一起学习文字、图片、声音和视频，可以对照图表和文字回答问题。','Google trained Gemini on text, images, audio and video. It can answer questions by reading a chart alongside its caption.',true);
  point('project-astra','language',-15,'Project Astra','Google 基于 Gemini 开发的助手原型。它结合连续画面和语音，能回答你刚刚把眼镜放在哪儿了。','Google’s Gemini-based assistant prototype combines live video and speech. It can recall where you just put your glasses.',false,'middle',-16);
  point('vit','perception',43,'ViT','把图像切成图块，再像 BERT 一样放一个分类标记，汇总整幅图的信息。','ViT splits images into patches and borrows a classification token from BERT to summarize the image.');
  point('sam','perception',43,'SAM','用 ViT 提取图像特征，再用点或方框指定要分割的物体。','A ViT encodes an image. A prompt such as a point or box selects an object to segment.');
  point('sam2','perception',43,'SAM 2','加入跨帧记忆，把提示式分割从图片扩展到视频。','Memory across frames extends promptable segmentation from stills to video.');
  milestone('siglip2',-15,'SigLIP 2');
  milestone('sa2va',43,'Sa2VA 1B',false,'middle',24);
  milestone('sam3',43,'SAM 3');
  milestone('sam31',43,'SAM 3.1');
  point('clip','perception',-15,'CLIP','给照片和一组文字，看哪句最匹配。CLIP 用图文配对训练两个编码器，图像端可以使用 ViT。','Which caption matches the photograph? CLIP trains two encoders on image–text pairs. Its image encoder can be a ViT.');
  point('lora','language',183,'LoRA','最初用于适配大型语言模型。冻结原权重，只训练少量低秩矩阵。','Originally for adapting language models, LoRA freezes the original weights and trains small low-rank matrices.');
  point('lora-sd','generation',183,['SD + LoRA','SD + LoRA'],'把 LoRA 用到 Stable Diffusion 上。第 39 页用一批建筑图训练画法。','LoRA can also adapt Stable Diffusion. The example on slide 39 trains on architectural drawings.');
  point('controlnet-lora','generation',280,'ControlNet','给已有扩散模型加入空间条件。第 38 页的线稿指定了主要轮廓的位置。','A spatial condition guides a pretrained diffusion model. On slide 38, lines locate the main edges.');
  point('vae','generation',326,'VAE','编码器把图像压缩到潜空间，解码器再把表示还原成图像。','An encoder compresses an image into a latent representation. A decoder turns it back into pixels.');
  milestone('ebm-framework',444,'EBM');
  milestone('energy-model',444,['EBM 采样','EBM sampling'],false,'middle',-51);
  milestone('ncsn',444,'NCSN',false,'middle',-9);
  point('diffusion-2015','generation',388,['扩散模型','Diffusion'],'先逐步加噪，再训练模型学习逆过程，从噪声中生成样本。','Gradually add noise and learn a reverse process that generates samples from noise.');
  point('unet','perception',304,'U-Net','把缩小前的细节接回放大后的画面。早期用它勾细胞轮廓，DDPM 用它估计噪声。','U-Net brings earlier details back as it upsamples. It first traced cell outlines. DDPM uses it to estimate noise.');
  point('ddpm','generation',388,'DDPM','模型学习估计每一步混进来的噪声。论文把逐步去噪和不同噪声强度下的得分估计联系起来。','Predict the noise mixed into an image. DDPM connects gradual denoising to score estimation at different noise levels.');
  point('ldm','generation',326,['潜空间扩散','Latent diffusion'],'先用自编码器压缩图片，再在潜空间里完成扩散去噪。','An autoencoder compresses an image before a diffusion model denoises it in latent space.');
  point('stable-diffusion','generation',255,'Stable Diffusion','把潜空间扩散用于文字生成图片。早期公开版本使用 CLIP 的文本编码器。','Stable Diffusion uses latent diffusion for text-to-image generation. Early releases used a CLIP text encoder.',false,'middle',-60);
  point('dit-flow','generation',rows.denoising,'DiT','把潜空间扩散中的 U-Net 换成处理图块的 Transformer。','DiT replaces the U-Net of a latent diffusion model with a Transformer operating on patches.');
  point('sora','time',rows.video,'Sora','DiT 处理图块，Sora 把时间也切进图块。第 25 页追踪已有门框的位移，这里连门框接下来怎么动也一起生成。','DiT works on image patches. Sora extends patches through time. On P25 we track a doorway in existing frames. Here the model generates the motion too.');
  milestone('rae',rows.denoising,'RAE');
  milestone('gpt-image-native',rows.image,['GPT-4o 生图','GPT-4o Image']);
  milestone('qwen-image',rows.image,'Qwen-Image',false,'middle',-43);
  milestone('flux-klein',rows.image,'FLUX.2 klein 4B',true);
  milestone('images-2',rows.image,'ChatGPT Images 2.0',false,'middle',27);
  milestone('nano-pro',rows.image,'Nano Banana Pro',false,'middle',6);
  milestone('nano-3',rows.image,'Nano Banana 3',false,'end');
  milestone('qwen-image-edit',rows.edit,'Qwen-Image-Edit',false,'middle',-24);
  milestone('qwen-layered',rows.edit,['Qwen 图层分解','Qwen Layered']);
  milestone('triposr',rows.mesh,'TripoSR');
  milestone('hunyuan3d-2',rows.mesh,['混元 3D 2.0','Hunyuan3D 2.0'],true);
  milestone('trellis-2',rows.mesh,'TRELLIS.2');
  milestone('meshy-75',rows.mesh,'Meshy 7.5');
  milestone('tripo-h35',rows.mesh,'Tripo H3.5',true,'end');
  milestone('wan21',rows.video,'Wan2.1');
  milestone('seedance-1',rows.video,'Seedance 1.0',false,'middle',-12);
  milestone('wan22',rows.video,'Wan2.2',true);
  milestone('sora-2',rows.video,'Sora 2',false,'middle',-7);
  milestone('veo-3-1',rows.video,'Veo 3.1',true);
  milestone('hyvideo15',rows.video,['混元视频 1.5','HYVideo 1.5'],false,'middle',37);
  milestone('seedance-2',rows.video,'Seedance 2.0',false,'middle',59);
  milestone('ltx23',rows.video,'LTX-2.3',true);
  milestone('minimax-h3',rows.video,'MiniMax H3',false,'middle',-22);
  milestone('kling4',rows.video,['可灵 4.0','Kling 4.0'],false,'middle',24);
  milestone('hidream-video-11',rows.video,'HiDream-O1-Video-1.1',true,'end');
  point('photo-tour','spatial',494,'Photo Tourism','从多张照片的对应点估算相机位置，恢复稀疏的三维点。','Matching points in multiple photographs reveals the camera poses and a sparse 3D point cloud.');
  point('colmap','spatial',494,'COLMAP','同样使用运动恢复结构（SfM），从多视角照片估算相机位姿和稀疏点云。','Structure from motion (SfM) estimates camera poses and a sparse point cloud from overlapping photos.');
  point('nerf','spatial',476,'NeRF','已知照片的拍摄位姿后，用神经网络表示空间中各处的颜色和密度。','With known camera poses, a neural field describes colour and density throughout the scene.');
  point('instant-ngp','spatial',476,'Instant-NGP','用多分辨率哈希网格编码空间坐标，加快 NeRF 等神经场的训练。','A multiresolution hash grid encodes coordinates to accelerate training of fields such as NeRF.');
  point('3dgs','spatial',rows.splats,'3DGS','从相机标定产生的稀疏点出发，优化可直接投影的三维高斯。','Starting from sparse points from camera calibration, 3DGS optimizes Gaussian primitives for rendering.');
  milestone('dust3r',rows.geometry,'DUSt3R');
  milestone('vggt',rows.geometry,'VGGT');
  milestone('da3-base',rows.geometry,'DA3 Base');
  milestone('vggt-omega',rows.geometry,'VGGT-Ω');
  milestone('4dgt',rows.dynamic,'4DGT');
  milestone('tracks-4dgs',rows.dynamic,'TracksTo4DGS');
  milestone('anysplat',rows.splats,'AnySplat');
  milestone('sharp',rows.splats,'SHARP');
  milestone('rt2-vla',658,'RT-2');
  milestone('gemini-robotics',658,'Gemini Robotics');
  milestone('smolvla',658,'SmolVLA',false,'middle',38);
  milestone('marble-atlas',rows.scenes,'Marble');
  point('atlas','spatial',rows.scenes,'Atlas','在庭院里换一个机位，Atlas 会参考已有照片和相机位置，补出新视角下的景物。','Move the camera in a courtyard. Atlas uses the known views and camera poses to fill in the new view.',true);
  milestone('frameboy',806,'Frameboy',false,'middle',56);
  milestone('martel',rows.scenes,'Martel');
  point('vqvae','generation',566,'VQ-VAE','用离散编码表示图像。Genie 借用这种做法，把视频转成可预测的符号序列。','A discrete codebook represents an image. Genie uses this idea to encode videos as token sequences.');
  point('v-jepa','world',708,'V-JEPA','用视频中可见片段的特征，预测被遮住的时空区域的特征。','A video encoder predicts the features of missing regions from the visible parts of a video.',true);
  point('v-jepa-2','world',708,'V-JEPA 2','先用视频学会预测特征，再用机器人数据训练带动作条件的模型。','Video pretraining is followed by action-conditioned learning from robot data.',true);
  point('world-models-2018','world',958,'World Models','把画面压缩成潜变量，学习动作之后环境会怎样变化。','A compressed visual state helps a model predict how an environment changes after an action.');
  point('muzero-dreamer','world',958,'Dreamer','从学到的世界模型中想象未来轨迹，用它们训练行动策略。','Dreamer learns a policy from imagined trajectories in a learned world model.',true);
  milestone('sima2',708,'SIMA 2');
  milestone('leworldmodel',708,'LeWorldModel');
  point('genie-1-3','world',806,'Genie','从没有操作标签的视频里学习动作。换一个动作，模型就会生成不同的下一帧。','Genie learns latent actions from unlabeled video. Choose another action to change the next frame.');
  milestone('cosmos-1-3',806,'Cosmos',true,'middle',20);
  milestone('genie3',806,'Genie 3',true,'middle',-60);
  milestone('matrix-game-2',806,'Matrix-Game 2.0',false,'middle',-133);
  milestone('dreamer4',806,'Dreamer 4',false,'middle',25);
  milestone('lingbot-happyoyster',806,'LingBot-World',true);
  milestone('matrix-game-3',806,'Matrix-Game 3.0',false,'middle',-62);
  milestone('happyoyster',806,'HappyOyster',true,'middle',41);
  milestone('cosmos3',806,'Cosmos 3',false,'middle',-5);
  milestone('lingbot-world-2',806,'LingBot-World 2.0',false,'middle',60);
  milestone('genie4',806,'Genie 4',true,'middle',-68);
  milestone('oyster15',806,'HappyOyster 1.5',true,'middle',-8);
  milestone('hybrid-programmable',918,['可编程世界模型','Programmable WM'],false,'middle',-61);
  milestone('matrix-game-4',918,'Matrix-Game 4.0',true,'middle',-90);
  milestone('hidream-a1',918,'HiDream-A1',true,'end');
  const ids = new Map(points.map(p=>[p.id,p]));
  const relations=[];
  // Dashed edges show documented use of a method or input. Dotted edges
  // compare capabilities without asserting an architectural dependency.
  function edge(from,to,path='',related=false,secondary=false) {
    const route={from,to,path,related,secondary};
    relations.push(route);
    return route;
  }
  function capability(from,to,path='',secondary=false) {relations.push({from,to,path,capability:true,secondary});}
  for(const row of Object.values(tasks)){
    row.slice(1).forEach((id,i)=>capability(row[i],id));
  }
  edge('cnn-lenet','deepdream','H190 C248 63 223 19 304 19 H362 C408 19 414 41 456 41',true);
  edge('cnn-lenet','alexnet');
  edge('alexnet','vgg','H320 C366 63 366 102 423 102',true);
  edge('vgg','nst','',true);
  edge('vgg','srgan','C467 102 471 178 535 178',true,true);
  edge('cnn-lenet','flownet','H190 C250 63 224 -19 298 -19',true);
  edge('flownet','flownet-2');
  edge('nst','ffn-style','H553 C575 102 579 49 610 49');
  edge('nst','video-style','H556 C577 102 577 104 607 104');
  edge('flownet-2','fast-video-style','H644 C671 -19 638 104 702 104',true);
  edge('ffn-style','fast-video-style','H645 C666 49 661 104 697 104',true);
  edge('video-style','fast-video-style');
  // The two approaches share the goal of temporal consistency.
  capability('fast-video-style','sora');
  edge('gan','srgan','H489 C540 220 536 178 587 178');
  edge('gan','3d-gan');
  edge('gan','cyclegan','H489 C540 220 536 272 587 272');
  edge('gan','biggan','H492 C533 220 532 242 565 242 H662 C701 242 715 220 760 220');
  edge('transformer','gpt1','H770 C804 63 773 -135 794 -135');
  edge('transformer','bert','H770 C818 63 781 -64 794 -64');
  edge('bert','vit','H840 C941 -64 899 43 975 43',true);
  edge('gpt1','gpt2');
  edge('gpt2','gpt3');
  edge('gpt3','chatgpt');
  capability('chatgpt','gpt4v');
  capability('deepseek-r1','o3');
  edge('o3','codex-agent','H1568 Q1572 -135 1572 -126 V-72 Q1572 -62 1581 -62',true);
  capability('codex-agent','qwen-coder-next');
  // H3 uses Qwen3-VL-32B as its encoder.
  edge('qwen3-vl','minimax-h3','H1880 C2090 -135 1990 104 2156 104',true,true);
  edge('codex-agent','astra-blender','H1668 C1740 -62 1775 -82 1850 -82 H2154 C2196 -82 2181 -135 2194 -135',true);
  capability('gpt3','chatgpt-flamingo');
  edge('clip','llava','',true);
  capability('llava','gpt4o-gemini15','H1310 C1340 -54 1320 -135 1340 -135',true);
  capability('chatgpt-flamingo','gemini','C1200 -54 1219 -98 1238 -105 S1281 -115 1282 -135',true);
  edge('gemini','project-astra','H1325 Q1340 -135 1340 -110 V-32 Q1340 -15 1341 -15',true);
  edge('gemini','gemini4-neon');
  // Task comparisons do not imply shared weights or an underlying model.
  capability('moshi','freeze-omni');
  capability('freeze-omni','personaplex');
  capability('personaplex','gpt-live');
  edge('gpt-live','gpt-live-12');
  capability('project-astra','ellsa','H1382 C1411 -15 1382 -179 1515 -179 H1690 C1750 -179 1743 -195 1776 -195',true);
  capability('ellsa','minicpm-o-45');
  capability('minicpm-o-45','gpt-live-12','',true);
  capability('minicpm-o-45','skydive');
  capability('skydive','skydive-neo');
  edge('vit','sam','',true);
  edge('sam','sam2');
  edge('sam2','sa2va','',true);
  capability('sa2va','sam3');
  edge('sam3','sam31');
  edge('vit','clip','C1031 43 1030 -15 1064 -15',true);
  edge('transformer','lora','H785 C849 63 846 183 919 183',true);
  edge('lora','lora-sd');
  edge('clip','stable-diffusion','C1143 -15 1143 134 1119 173 C1101 202 1084 208 1084 223 C1084 247 1101 255 1126 255',true);
  edge('vae','ldm','',true);
  edge('ebm-framework','energy-model');
  capability('energy-model','ncsn');
  edge('ncsn','ddpm','H944 C990 444 954 388 975 388',true);
  edge('cnn-lenet','unet','H210 C311 63 242 276 372 276 H416 C465 276 447 304 490 304',true,true);
  edge('unet','ddpm','H681 C805 304 766 352 860 352 H923 C958 352 958 388 977 388',true);
  edge('diffusion-2015','ddpm');
  edge('ddpm','ldm','C1039 388 1039 326 1060 326');
  edge('ldm','stable-diffusion','C1124 326 1124 255 1151 255');
  edge('stable-diffusion','lora-sd','C1237 255 1216 183 1246 183',true);
  edge('stable-diffusion','controlnet-lora','C1190 255 1195 280 1228 280');
  edge('ldm','dit-flow','C1124 326 1124 374 1151 374');
  edge('transformer','dit-flow','H780 C892 63 870 346 958 346 H1045 C1075 346 1098 374 1142 374',true);
  edge('gpt4o-gemini15','gpt-image-native','C1416 -135 1412 -110 1412 -54 V153 Q1412 220 1479 220');
  capability('stable-diffusion','qwen-image-edit','C1218 255 1196 218 1246 218 H1318 C1412 218 1356 312 1460 312');
  edge('gpt-image-native','images-2');
  edge('nano-pro','nano-3');
  capability('qwen-image-edit','qwen-layered');
  capability('qwen-layered','nano-3');
  capability('3d-gan','triposr','H646 C700 220 649 322 721 322 C827 322 678 582 933 582',true);
  capability('clip','siglip2','H1130 C1210 -15 1220 7 1270 7 H1410 C1440 7 1444 -15 1468 -15');
  edge('dit-flow','rae','',true);
  edge('dit-flow','hunyuan3d-2','H1228 C1446 374 1356 582 1434 582',true);
  edge('dit-flow','sora','H1235 C1318 374 1321 327 1321 269 V155 C1321 120 1324 104 1341 104',true);
  edge('dit-flow','seedance-1','',true);
  edge('seedance-1','seedance-2');
  edge('sora','sora-2');
  edge('photo-tour','colmap','',true);
  edge('colmap','nerf','H721 C810 494 827 476 886 476',true);
  edge('colmap','3dgs','',true);
  edge('nerf','instant-ngp');
  capability('colmap','dust3r','H1208 C1266 494 1214 432 1250 432');
  capability('dust3r','vggt');
  capability('vggt','da3-base');
  capability('da3-base','vggt-omega');
  edge('vggt-omega','tracks-4dgs','',true);
  edge('3dgs','4dgt','',true);
  capability('4dgt','tracks-4dgs');
  edge('3dgs','anysplat','',true);
  capability('anysplat','sharp');
  edge('3dgs','marble-atlas','H1320 C1370 528 1360 542 1415 542 H1650 C1771 542 1705 662 1814 662',true);
  capability('marble-atlas','atlas');
  edge('atlas','frameboy','C2264 662 2286 690 2286 744 V790',false,true).fromAbove=true;
  edge('atlas','martel');
  edge('vae','vqvae','H380 C450 326 421 566 537 566');
  edge('vae','world-models-2018','H378 C417 326 386 958 635 958',true);
  edge('vqvae','genie-1-3','H740 C910 566 764 806 1040 806',true);
  edge('transformer','genie-1-3','H758 C870 63 900 132 900 254 C900 322 887 366 887 425 C887 530 935 578 1038 611 S1085 741 1210 741 H1250 C1310 741 1295 806 1341 806',true,true);
  edge('vit','v-jepa','H1013 C1110 43 991 160 991 267 V293 C991 345 1035 326 1035 388 S1056 471 1081 509 S1190 708 1341 708',true,true);
  edge('v-jepa','v-jepa-2');
  capability('v-jepa-2','leworldmodel','H1660 C1710 708 1710 726 1750 726 H1890 C1920 726 1920 708 1950 708');
  capability('rt2-vla','gemini-robotics');
  capability('gemini-robotics','smolvla');
  capability('gemini-robotics','sima2','C1543 658 1534 675 1575 675 H1710 C1791 675 1755 708 1814 708',true);
  edge('world-models-2018','muzero-dreamer','',true);
  // Matrix-Game 2.0 sits immediately to the left of Dreamer 4.
  edge('muzero-dreamer','dreamer4','H1490 C1660 958 1754 921 1754 822').fromBelow=true;
  edge('genie3','genie4');
  edge('matrix-game-2','matrix-game-3');
  edge('matrix-game-3','matrix-game-4','C1982 839 2006 862 2040 862 H2192 C2227 862 2248 878 2248 902',false,true).fromAbove=true;
  edge('genie3','sima2','C1720 786 1700 708 1814 708',true);
  edge('lingbot-happyoyster','lingbot-world-2');
  edge('happyoyster','oyster15');
  edge('cosmos-1-3','cosmos3');
  capability('genie-1-3','hybrid-programmable','H1370 C1422 806 1402 918 1518 918');
  capability('genie4','hidream-a1','C2220 829 2233 842 2260 859 S2281 918 2308 918',true);

  // Transitive reduction of the chronological graph. A long path may cross
  // competing models. Show its direct meaning in the selected node's details.
  const edges=[],selectionLinks=[];
  const outgoing=new Map(points.map(p=>[p.id,[]]));
  for(const link of relations)outgoing.get(link.from).push(link);
  for(const link of relations){
    const reachable=new Set([link.from]);
    for(const id of reachable){
      for(const next of outgoing.get(id)){
        if(next!==link)reachable.add(next.to);
      }
      if(reachable.has(link.to))break;
    }
    (reachable.has(link.to)?selectionLinks:edges).push(link);
  }
  // Each close-up includes enough of the preceding years to show how the branches meet.
  const X=2394;
  const views={
    all:{left:0,top:-296,axis:1006},
    roots:{left:0,top:-178,right:1440,axis:482,limit:450},
    media:{left:997,top:-296,axis:rows.denoising+55,limit:rows.geometry-35},
    space:{left:997,top:rows.video-46,axis:1006}
  };
  const actionIds=new Set(tasks.action);
  const color = lane=>'var(--lane-'+(lane==='code'?'language':lane)+')';
  // P51 groups examples by the task shown. P50 links still address the
  // more specific questions, which can include supporting methods.
  const sceneModels=['marble-atlas','atlas','martel'];
  const generation3D=new Set(['3d-gan',...tasks.mesh,...sceneModels]);
  const visualTopics=[
    {id:'recognition-2d',lane:'perception',y:3,
      zh:{short:'二维识别',question:'画面里有什么？它在哪里，轮廓是什么样的？'},
      en:{short:'2D recognition',question:'What is in the image, where is it, and what is its outline?'}},
    {id:'generation-2d',lane:'generation',y:rows.image+6,
      zh:{short:'二维生成',question:'怎样从文字、噪声或参考图出发，生成或修改一张图像？'},
      en:{short:'2D generation',question:'How can we create or edit an image using text, noise or a reference image?'}},
    {id:'reconstruction-3d',lane:'spatial',y:rows.splats,
      zh:{short:'三维重建',question:'从照片或视频里，怎样还原拍到的物体和空间？'},
      en:{short:'3D reconstruction',question:'How can we recover the shape of an object or scene from photos or video?'}},
    {id:'generation-3d',lane:'synthesis',y:rows.mesh+6,
      zh:{short:'三维生成',question:'怎样用文字或参考图生成三维物体，或补出画面以外的场景？'},
      en:{short:'3D generation',question:'How can a prompt or reference image guide the creation of a 3D object or an unseen part of a scene?'}}
  ];
  const tone=p=>generation3D.has(p.id)?'synthesis':p.lane;
  for(const p of points)p.visualTopic=visualTopics.find(topic=>topic.lane===tone(p));
  const problemList=[...visualTopics,...history.indexTopics];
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
    problemSelect.setAttribute('aria-label',t('按任务或问题筛选','Filter by task or question'));
    const videoLabel=t('视频与运动','Video & motion');
    const videoQuestion=t('怎样估计两帧之间的位移，又怎样在视频生成时让动作连贯？',
      'How can we estimate motion between frames and generate a video with consistent movement?');
    const topicName=topic=>topic.id==='video'?videoLabel:topic[lang].short;
    html('option','',t('全部任务','All tasks'),problemSelect).value='all';
    for(const [heading,items] of [[t('视觉任务','Visual tasks'),visualTopics],[t('具体问题','Questions'),history.indexTopics]]){
      const group=html('optgroup','','',problemSelect);
      group.label=heading;
      for(const topic of items){
        const year=topic.posedYear?' ('+topic.posedYear+')':'';
        html('option','',topicName(topic)+year,group).value=topic.id;
      }
    }
    const range=html('select','lineage-range','',bar);
    range.setAttribute('aria-label',t('放大谱系图局部','Magnify a branch'));
    for(const [key,name] of [['all',t('全图','Full chart')],['roots',t('1989–2024 · 早期方法','1989–2024 · Foundations')],['media',t('2025–26 · 语言与影像','2025–26 · Language & media')],['space',t('2025–26 · 三维与世界','2025–26 · 3D & worlds')]]){
      const option=html('option','',name,range);option.value=key;
    }
    const openButton=html('button','lineage-open',history.openLabel[lang],bar);
    openButton.type='button';
    openButton.title=t('高亮有开源实现或开放权重的项目，具体许可见 P52','Highlight projects with open code or weights. See P52 for licenses.');
    let openOnly=false;
    const matchesAccess=id=>!openOnly||history.hasOpenResource(records.get(id));
    const legend=html('div','lineage-key','',bar);
    html('span','',t('延续','Lineage'),legend).title=t('方法延续或分支','Method or family extension');
    html('span','',t('借用','Reuse'),legend).title=t('借用技术或输入','Shared method or input');
    html('span','',t('同类任务','Similar tasks'),legend).title=t('任务相近，未必使用同一种方法','Similar task, possibly different methods');
    const detail=html('div','lineage-detail','',bar);
    detail.setAttribute('aria-live','polite');
    const credit=html('a','lineage-source',t('资料 ↗','Source ↗'),bar);
    credit.target='_blank';credit.rel='noopener noreferrer';credit.hidden=true;
    const repo=html('a','lineage-repo','',bar);
    repo.target='_blank';repo.rel='noopener noreferrer';repo.hidden=true;
    const download=html('a','lineage-checkpoint',t('权重 ↗','Weights ↗'),bar);
    download.target='_blank';download.rel='noopener noreferrer';download.hidden=true;
    const hintText=window.AI_ART_PRESO_DECK?.ui?.[lang]?.swipeHint||t('← 左右滑动查看完整图谱 →','← Swipe sideways to view full chart →');
    html('p','chart-swipe-hint',hintText,wrap).setAttribute('aria-hidden','true');
    const view=html('div','lineage-view','',wrap);
    const svg=draw('svg',{role:'group','aria-label':t('技术谱系图，按年份从左至右排列','Technology tree by year, from left to right')},view);
    const guides=draw('g',{'aria-hidden':true},svg);
    const yearList=[1989,2006,...Array.from({length:15},(_,i)=>i+2012)];
    function axisFor({left,top,axis,right=X}){
      guides.replaceChildren();
      const line=(x,major)=> {
        if(major)draw('line',{x1:x,x2:x,y1:top+6,y2:axis,class:'lineage-guide'},guides);
        draw('line',{x1:x,x2:x,y1:axis-3,y2:axis+(major?9:5),class:'lineage-tick'},guides);
      };
      for(const year of yearList){
        const x=time(year);
        if(x<left||x>=right)continue;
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
      const end=right-24;
      draw('path',{d:start+'H'+end+' M'+(end-8)+' -6l9 6 -9 6'+breaks,transform:'translate(0 '+axis+')',class:'lineage-tick'},guides);
      const boundary=(time(2025,12)+time(2026,1))/2;
      if(boundary<right)draw('line',{x1:boundary,x2:boundary,y1:top+4,y2:axis+51,class:'lineage-divider'},guides);
    }
    const secondary=draw('g',{'aria-hidden':true},svg);
    const lines=draw('g',{'aria-hidden':true},svg);
    const focus=draw('g',{'aria-hidden':true},svg);
    const routeElements=edges.map(e=>{
      const a=ids.get(e.from),b=ids.get(e.to);
      const g=draw('g',{class:'lineage-route'+(e.related?' related':'')+(e.secondary?' secondary':'')+(e.capability?' capability':''),'data-from':a.id,'data-to':b.id},e.secondary?secondary:lines);
      g.style.color=color(tone(e.related?a:b));
      const mid=(a.x+b.x-16)/2;
      const path=e.path||(a.y===b.y?'':'C'+mid+' '+a.y+' '+mid+' '+b.y+' '+(b.x-16)+' '+b.y);
      const vertical=e.fromBelow?-1:e.fromAbove?1:0;
      const endX=vertical?b.x:b.x-16,endY=b.y-vertical*16;
      const d='M'+a.x+' '+a.y+path+'L'+endX+' '+endY;
      draw('path',{d,class:'lineage-buffer'},g);
      draw('path',{d,class:'lineage-stroke'},g);
      if(!e.capability)draw('path',{d:'M-6 -5l10 5 -10 5z',fill:'currentColor',
        transform:'translate('+endX+' '+endY+') rotate('+vertical*90+')'},g);
      return g;
    });
    const labels=draw('g',{'aria-hidden':true},svg);
    function tag(x,y,lane,zh,eng){
      const g=draw('g',{class:'lineage-tag','data-lane':lane},labels);
      g.style.color=color(lane);
      draw('line',{x1:x,x2:x+22,y1:y-6,y2:y-6,stroke:'currentColor','stroke-width':4},g);
      draw('text',{x:x+32,y},g,t(zh,eng));
      return g;
    }
    tag(36,-219,'sound','全双工交互 · Full duplex','Full-duplex interaction');
    tag(345,-249,'sound','边说边听','Listening while speaking');
    tag(345,-189,'sound','边做边听','Listening while acting');
    tag(36,-129,'language','大语言模型 · LLM','Large language models · LLM');
    tag(36,-77,'language','视觉语言模型 · VLM','Vision-language models · VLM');
    tag(36,rows.video+12,'time',videoLabel,videoLabel);
    tag(36,715,'world','世界模型','World models');
    for(const topic of visualTopics)tag(36,topic.y,topic.lane,topic.zh.short,topic.en.short);
    // Close-ups crop the main legend. Label the visible branches in place.
    const detailTags=new Map();
    for(const [lane,x,y,viewName] of [['perception',1544,29,'media'],['generation',1970,rows.edit+22,'media'],['spatial',1020,rows.geometry-8,'space']]){
      const topic=visualTopics.find(item=>item.lane===lane);
      detailTags.set(tag(x,y,lane,topic.zh.short,topic.en.short),viewName);
    }
    const tips=[
      [650,-189,'拖动标题时说「再往左一点」，助手能接着改。','Say “a little farther left” while the assistant is moving a title.'],
      [650,-249,'模型说话时，也能听见你插话。','The model can listen even while it speaks.'],
      [390,-129,'预测下一个词 → 读示例 → 多轮对话','Next-token prediction → examples → dialogue'],
      [390,-77,'匹配图文 → 看图问答 → 语音交互','Match captions → answer questions → talk'],
      [681,172,'超分辨率','Upscaling'],[675,219,'体素生成','Voxels','synthesis'],[742,278,'无配对转换','Unpaired translation'],
      [773,246,'大规模训练','Scaling up'],[1182,301,'线稿控制','Line control'],[1121,160,'小样本适配','Adaptation'],
      [1610,-148,'通用多模态','Multimodal'],[1429,rows.video+31,'视频生成','Video generation','time'],
      [1518,rows.mesh-14,'三维生成 · 网格','3D generation · Meshes','synthesis'],[1928,rows.scenes-14,'三维生成 · 场景','3D generation · Scenes','synthesis'],
      [969,653,'看图执行动作','Vision to action'],[920,704,'预测特征','Feature prediction'],
      [1030,790,'动作驱动视频生成','Action-conditioned video'],[1496,903,'程序模拟与视频渲染','Simulation and rendering'],
      [920,943,'在模拟中学习','Learning in simulation']
    ];
    tips.forEach(([x,y,zh,eng,lane],i)=>{
      const hint=draw('text',{x,y,class:'lineage-hint'+(i<4?' is-prose':'')},labels,t(zh,eng));
      if(lane){
        hint.dataset.lane=lane;
        hint.style.fill=color(lane);
      }
    });
    const buttons=draw('g',{},svg);
    let selected=null;
    const controls=points.map(p=>{
      const name=label(p),record=records.get(p.id),open=history.hasOpenResource(record);
      const marker=record.implementation?t(' · 开源实现',' · Open code'):record.release?t(' · 开放权重',' · Open weights'):'';
      const g=draw('g',{class:'lineage-point'+(open?' with-open':''),role:'button',tabindex:0,'data-point':p.id,
        'aria-pressed':false,'aria-label':p.date+' · '+name+marker+'。'+p[lang]},buttons);
      g.style.setProperty('--tone',color(tone(p)));
      if(open){
        draw('path',{d:'M'+p.x+' '+(p.y-9.5)+'l9.5 9.5 -9.5 9.5 -9.5 -9.5z',class:'lineage-circle'},g);
      }else draw('circle',{r:9,cx:p.x,cy:p.y,class:'lineage-circle'},g);
      draw('circle',{r:3.9,cx:p.x,cy:p.y,class:'lineage-core'},g);
      const textX=p.anchor==='end'?Math.min(p.x+40,X-10):p.anchor==='start'?p.x-14:p.x+p.dx;
      if(Math.abs(p.dx)>40){
        const x2=textX-Math.sign(p.dx)*Math.min(28,Math.abs(p.dx)/2);
        draw('line',{x1:p.x,y1:p.y+(p.below?8:-8),x2,y2:p.y+(p.below?16:-14),class:'lineage-leader'},g);
      }
      const labelY=p.y+(p.below?31:-15);
      draw('text',{x:textX,y:labelY,'text-anchor':p.anchor},g,name);
      const targetWidth=Math.max(56,Math.min(244,Array.from(name).reduce((n,c)=>n+(/[\u4e00-\u9fff]/.test(c)?21:/[ ._iljrt-]/.test(c)?6:12),8)));
      const hitX=p.anchor==='end'?textX-targetWidth:p.anchor==='start'?textX:textX-targetWidth/2;
      draw('rect',{x:hitX,y:labelY-20,width:targetWidth,height:26,rx:4,class:'lineage-hit'},g);
      draw('circle',{cx:p.x,cy:p.y,r:13,class:'lineage-hit'},g);
      const choose=()=>select(selected===p.id?null:p.id);
      g.addEventListener('click',choose);
      g.addEventListener('keydown',ev=>{
        if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose();}
      });
      return g;
    });
    // Stretch the time axis and paths, keeping each label, marker and hit area
    // at its original aspect ratio around its anchor on the timeline.
    const anchors=controls.map((g,i)=>[g,points[i].x]);
    for(const item of labels.children){
      anchors.push([item,+(item.querySelector('text')||item).getAttribute('x')]);
    }
    function fitWidth(){
      const {width,height}=svg.getBoundingClientRect();
      if(!width||!height)return;
      const box=svg.viewBox.baseVal;
      const scale=Math.min(1,box.width*height/(box.height*width));
      svg.setAttribute('preserveAspectRatio',scale<1?'none':'xMidYMid meet');
      function pin(item,x){
        if(scale===1)item.removeAttribute('transform');
        else item.setAttribute('transform','matrix('+scale+' 0 0 1 '+x*(1-scale)+' 0)');
      }
      for(const [item,x] of anchors)pin(item,x);
      for(const item of guides.querySelectorAll('text'))pin(item,+item.getAttribute('x'));
    }
    const observer=new ResizeObserver(()=>{
      if(view.isConnected)fitWidth();
      else observer.disconnect();
    });
    observer.observe(svg);
    // A close-up includes earlier context only where a connection is visible.
    const visiblePoints=new Set();
    function setView(name){
      const {left,top,axis,right=X,limit=axis}=views[name];
      const inside=p=>p.x>=left&&p.x<right&&p.y>=top&&p.y<limit;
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
      svg.setAttribute('viewBox',[left,top,right-left,axis+61-top].join(' '));
      axisFor(views[name]);
      fitWidth();
      for(const child of labels.children){
        const text=child.querySelector('text')||child;
        const x=+text.getAttribute('x'),y=+text.getAttribute('y');
        const within=x>=left&&x<right-110&&y>=top+17&&y<limit;
        const specific=detailTags.get(child);
        child.setAttribute('display',within&&(!specific||name===specific)?'inline':'none');
      }
      controls.forEach((g,i)=>{
        const show=visiblePoints.has(points[i].id);
        g.setAttribute('display',show?'inline':'none');
        g.setAttribute('tabindex',show?0:-1);
      });
    }
    // mode: 'node' for one milestone, 'problem' for a problem track, null for all paths.
    function paint(keep,routes,mode,peers=new Map()){
      const picked=!!mode;
      wrap.classList.toggle('picked',picked);
      const lanes=new Set(points.filter(p=>keep.has(p.id)).map(tone));
      for(const tag of labels.querySelectorAll('[data-lane]')){
        tag.classList.toggle('highlight',picked&&lanes.has(tag.dataset.lane));
      }
      legend.hidden=picked;credit.hidden=mode!=='node';download.hidden=true;
      repo.hidden=true;
      openButton.setAttribute('aria-pressed',String(openOnly));
      reset.setAttribute('aria-pressed',String(!picked&&!openOnly&&range.value==='all'));
      controls.forEach((g,i)=>{
        const key=points[i].id;
        g.classList.toggle('lineage-peer',peers.has(key)&&matchesAccess(key));
        g.setAttribute('aria-pressed',String(mode==='node'&&key===selected));
        g.classList.toggle('faint',!matchesAccess(key)||(picked&&!keep.has(key)));
      });
      routeElements.forEach((g,i)=>{
        const e=edges[i];
        const faint=!matchesAccess(e.from)||!matchesAccess(e.to)||(picked&&!routes.has(i));
        const active=picked&&!faint;
        const direct=active&&(selected===e.from||selected===e.to);
        g.classList.toggle('faint',faint);
        g.classList.toggle('active',active);
        g.classList.toggle('direct',direct);
        // Foreground links stay below the nodes and their labels.
        const layer=direct?focus:e.secondary?secondary:lines;
        if(g.parentNode!==layer)layer.append(g);
      });
      detail.replaceChildren();
      options.onViewChange?.({range:range.value,problem:problemSelect.value,point:selected,openOnly});
    }
    function select(id){
      selected=id;
      if(id&&!matchesAccess(id))openOnly=false;
      problemSelect.value='all';
      const keep=new Set(),routes=new Set(),peers=new Map();
      function visit(key,direction){
        keep.add(key);
        edges.forEach((edge,i)=>{
          if(edge[direction]!==key||routes.has(i))return;
          routes.add(i);visit(edge[direction==='from'?'to':'from'],direction);
        });
      }
      if(id){
        visit(id,'to');visit(id,'from');
        for(const e of selectionLinks){
          if(id===e.from)peers.set(e.to,e);
          if(id===e.to)peers.set(e.from,e);
        }
        // Keep the DiT input visible when comparing stylization with generated motion.
        if(['flownet','flownet-2','ffn-style','video-style','fast-video-style'].includes(id)){
          keep.add('dit-flow');
          routes.add(edges.findIndex(e=>e.from==='dit-flow'&&e.to==='sora'));
        }
      }
      paint(keep,routes,id?'node':null,peers);
      if(options.onProblemChange)options.onProblemChange('all');
      if(id){
        const p=ids.get(id),record=records.get(id);
        const track=p.visualTopic||problemList.find(item=>item.id===record.problem);
        html('strong','',p.date+' · '+label(p),detail);
        if(actionIds.has(id))html('span','lineage-role-tag',t('动作驱动视频生成','Action-conditioned video'),detail);
        else if(track){
          const task=p.lane==='time'&&!tasks.video.includes(id)?videoLabel:track[lang].short;
          html('span','lineage-role-tag',(record.role==='origin'?t('问题提出','Origin'):t('优化演进','Iteration'))+' · '+task,detail);
        }
        detail.append(document.createTextNode(p[lang]));
        for(const [peer,e] of peers){
          const kind=e.related?(id===e.from?t('用于','Used by'):t('借用','Uses')):
            e.capability?t('同类任务','Similar task'):t('同系列','Same family');
          html('span','lineage-reference',kind+' · '+label(ids.get(peer)),detail);
        }
        credit.href=p.url;
        const {release,implementation}=record;
        if(implementation){
          repo.hidden=false;
          repo.href=implementation.code;
          repo.textContent=implementation[lang]+' · '+implementation.license+' ↗';
          repo.title=implementation.project;
        }
        credit.textContent=release&&release.code===p.url?t('代码 ↗','Code ↗'):t('资料 ↗','Source ↗');
        if(release){
          download.hidden=false;
          const sourceIsWeights=release.weights===p.url;
          if(sourceIsWeights)credit.textContent=t('权重 ↗','Weights ↗');
          download.textContent=sourceIsWeights?t('代码 ↗','Code ↗'):t('权重 ↗','Weights ↗');
          download.href=sourceIsWeights?release.code:release.weights;
          download.title=release[lang]+(release.notice?' · '+release.notice[lang]:'');
        }
      }else{
        detail.textContent=openOnly?t('点选菱形查看资源','Select a diamond'):t('点选节点看分支','Select a node');
        credit.removeAttribute('href');
      }
    }
    // A problem track keeps its own milestones. A track with one or two points also shows its neighbours.
    function selectProblem(problem,manualView=false){
      const track=problemList.find(item=>item.id===problem);
      if(!track)return select(null);
      selected=null;
      problemSelect.value=problem;
      const keep=new Set(),routes=new Set();
      points.forEach(p=>{if(records.get(p.id).problem===problem||p.visualTopic?.id===problem)keep.add(p.id);});
      // These branches also address a second question in the lecture.
      if(problem==='recognition')for(const key of ['bert','clip'])keep.add(key);
      if(problem==='image-gen')keep.add('unet');
      if(problem==='segmentation')keep.add('cnn-lenet');
      if(problem==='image-to-text')for(const key of ['transformer','vit',...tasks.multimodal])keep.add(key);
      if(problem==='text-to-image')for(const key of tasks.image)keep.add(key);
      if(problem==='control')for(const key of ['gan','stable-diffusion'])keep.add(key);
      if(problem==='video')for(const key of ['nst','ffn-style','dit-flow'])keep.add(key);
      if(problem==='world')for(const key of sceneModels)keep.add(key);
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
      // A single shared node, such as Astra, must not strand the rest of a new topic off screen.
      const matches=[...keep].filter(matchesAccess);
      if(range.value!=='all'&&(!matches.some(id=>visiblePoints.has(id))||
        (!manualView&&range.value!=='roots'&&matches.some(id=>ids.get(id).year>=2025&&!visiblePoints.has(id)))))setView('all');
      paint(keep,routes,'problem');
      html('strong','',(track.posedYear?track.posedYear+' · ':'')+topicName(track),detail);
      detail.append(document.createTextNode(problem==='video'?videoQuestion:track[lang].question));
      credit.removeAttribute('href');
      if(options.onProblemChange)options.onProblemChange(problem);
    }
    function refresh(manualView=false){
      if(problemSelect.value!=='all')selectProblem(problemSelect.value,manualView);
      else select(null);
    }
    openButton.onclick=()=>{openOnly=!openOnly;refresh(true);};
    range.onchange=()=>{setView(range.value);refresh(true);};
    reset.onclick=()=>{openOnly=false;if(range.value!=='all')setView('all');select(null);};
    problemSelect.onchange=()=>selectProblem(problemSelect.value);
    wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&(selected||openOnly||problemSelect.value!=='all')){e.stopPropagation();openOnly=false;select(null);}});
    function restore({problem='all',point,range:zoom='all',openOnly:filter=false}={}){
      openOnly=filter;
      setView(zoom);
      if(point&&ids.has(point)){
        select(point);
        // A P52 link can land to the right of the phone viewport.
        requestAnimationFrame(()=>{
          if(!view.isConnected||view.scrollWidth<=view.clientWidth||selected!==point)return;
          const dot=controls[points.indexOf(ids.get(point))].querySelector('.lineage-core').getBoundingClientRect();
          view.scrollLeft+=dot.left+dot.width/2-view.getBoundingClientRect().left-view.clientWidth/2;
        });
      }else if(problem!=='all')selectProblem(problem,true);
      else select(null);
    }
    restore(options.initialView||{problem:options.initialProblem});
    return {selectProblem,restore};
  }
  window.AI_ART_LINEAGE={mount,points,edges,selectionLinks,tasks};
})();
