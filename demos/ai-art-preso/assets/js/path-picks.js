// P50. Each entry is a recommendation as of that year, not a release date.
// Keep the brief, output, access, evidence and extra inputs with the model.
window.AI_ART_PATH_PICKS = function (year,layer,lang) {
  'use strict';
  const M='mature',R='developing',E='early';
  const edges=[];
  const modelExample=year==='2026'?{page:'astra-blender'}:{};
  const paper=id=>({paper:'https://arxiv.org/abs/'+id});
  const code=repo=>({code:'https://github.com/'+repo});
  const pick=(level,label,zh,en,links,options={})=>({level,label,zh,en,links,...options});
  const plain=(zh,en,options={})=>pick('standard','',zh,en,{},options);
  function route(pair,choices) {
    const row=choices[year]||choices.common;
    if(!row)return;
    const [a,b]=pair.split('-');
    const {level,label,full=label,via=false,page,links}=row;
    edges.push({a,b,level,label,full,via,page,task:lang==='en'?row.en:row.zh,
      refs:Object.values(links),kinds:Object.keys(links)});
  }
  if(layer!=='space') {
    route('audio-text',{
      2018:pick(R,'DFSMN','普通话连续听写。用有限的前后文，控制听到说话与出字之间的延迟。','For Mandarin dictation, limit lookahead to control transcription delay.',paper('1803.05030')),
      2023:pick(M,'Paraformer','转写中文讲座。用 FunASR 加入人名、地名等热词，再对齐时间。','For Chinese lectures, supply names as hotwords in FunASR and align the transcript.',
        {...code('modelscope/FunASR'),...paper('2305.11013')}),
      2026:pick(M,'Qwen 3.1 ASR','中英混讲或带方言的短录音。先把建筑师和项目名加进热词表。','For bilingual talks or regional accents, supply architect and project names as hotwords.',
        {api:'https://www.qianwenai.com/models/qwen-audio-3.1-asr-flash',report:'https://qwenaudio.github.io/blog/asr-languages/'},{full:'Qwen-Audio-3.1-ASR-Flash'})
    });
    route('text-audio',{
      2018:pick(R,'Tacotron 2','英文单人朗读。先预测语音频谱，再用 WaveNet 合成声音。','For single-speaker English narration, predict a spectrogram and render it with WaveNet.',
        {paper:'https://research.google/pubs/natural-tts-synthesis-by-conditioning-wavenet-on-mel-spectrogram-predictions/'}),
      2023:pick(R,'XTTS v2','做跨语言旁白。提供一段获授权的声音样本，让同一音色读不同语言。','For multilingual narration in one voice, supply an authorized speech sample.',
        {weights:'https://huggingface.co/coqui/XTTS-v2',release:'https://github.com/coqui-ai/TTS/discussions/3146'},{via:true}),
      2026:pick(M,'Qwen 3.1 TTS','中文旁白先挑音色，再用指令调语气和节奏，逐句试听停顿。','Choose a voice for Chinese narration, then direct pace and tone and check pauses.',
        {api:'https://www.qianwenai.com/models/qwen-audio-3.1-tts-plus',bench:'https://qwenaudio.github.io/blog/tts-plus-artificial-analysis/'},{full:'Qwen-Audio-3.1-TTS-Plus'})
    });
    route('text-code',{
      2018:pick(E,'TRANX','把简短要求写成程序片段。先限定语法，适合研究小范围的代码生成。','Translate short requests into code snippets within a predefined grammar.',paper('1810.02720'),{via:true}),
      2023:pick(R,'GPT-4','写一个函数时，给出输入、输出和两个例子，用运行结果核对。','For a single function, specify inputs and outputs and run sample cases.',
        {report:'https://openai.com/index/gpt-4-research/'}),
      2026:pick(M,'GPT-6.3','在 Codex 里改已有项目。写清要改的交互，让它跨文件修改并跑测试。','For multi-file changes in Codex, describe the interaction and ask it to run tests.',
        {product:'https://openai.com/index/introducing-gpt-6-3-astra/'},{full:'GPT-6.3 Astra'})
    });
    route('code-text',{
      2018:pick(E,'code2seq','从语法树读出函数的用途，适合给短方法拟名或写一句摘要。','Use syntax-tree paths to name a method or summarize a short function.',paper('1808.01400')),
      2023:pick(R,'CodeT5+','给一批函数补文档。用代码摘要任务微调，逐段生成说明。','Fine-tune for code summaries to document a collection of functions.',paper('2305.07922')),
      2026:pick(M,'Opus 5.6','在 Claude Code 里问一次点击触发了什么。沿调用顺序解释，并列出文件位置。','Ask Claude Code to trace a click through the codebase and cite the files involved.',
        {guide:'https://code.claude.com/docs/en/common-workflows',release:'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6'},{full:'Claude Opus 5.6'})
    });
    route('text-image',{
      2018:pick(E,'AttnGAN','观察词语怎样对应局部。用 CUB 鸟类模型，分别改羽毛和鸟喙的颜色。','Use the CUB bird model to test how words affect individual parts such as beaks.',
        {...code('taoxugit/AttnGAN'),...paper('1711.10485')}),
      2023:pick(R,'DALL·E 3','当时适合按长描述安排多个物件。对照提示词检查位置和数量。原 API 已下线。','A 2023 pick for detailed prompts with several objects. Its API has since retired.',
        {release:'https://openai.com/index/dall-e-3/',status:'https://developers.openai.com/api/docs/models/dall-e-3'}),
      2026:pick(M,'GPT Image 2.6','海报和细节密集的插图选 Sunburst 最高画质。先写清构图和要排的字。','For detailed posters, use Sunburst at max quality. Specify layout and exact copy.',
        {product:'https://openai.com/index/introducing-images-2-6/',bench:'https://artificialanalysis.ai/embed/text-to-image-leaderboard/leaderboard/text-to-image'},
        {full:'GPT Image 2.6 Sunburst'})
    });
    route('image-text',{
      2018:pick(M,'YOLOv3','实时识别画面里的常见物体。检测框给出位置，这里取类别名称。','For real-time detection, read the class labels attached to the boxes.',
        {weights:'https://pjreddie.com/darknet/yolo/',...paper('1804.02767')}),
      2023:pick(M,'RT-DETR','在 GPU 上实时识别多个物体。直接输出检测框和类别，省去候选框去重。','For real-time GPU detection, get boxes and labels without a separate suppression step.',
        {...code('lyuwenyu/RT-DETR'),...paper('2304.08069')}),
      2026:pick(M,'YOLO26','本地实时识别选轻量的 YOLO26n。读取框旁的类别名称，速度优先时可关掉 NMS。','Use YOLO26n on a local CPU for class labels. Its end-to-end head can skip NMS.',
        {guide:'https://docs.ultralytics.com/models/yolo26'},{full:'YOLO26n'})
    });
    route('text-video',{
      2018:pick(E,'TGANs-C','用一句话指定主体和动作，观察短片是否对应。研究演示只适合简单运动。','Study short clips of simple motion conditioned on a caption.',paper('1804.08264')),
      2023:pick(E,'VideoCrafter1','想在本地试文生视频，选开源的 1024 × 576 模型，先做单个镜头。','For a local text-to-video test, start with one shot in the 1024 × 576 model.',
        {...code('AILab-CVC/VideoCrafter'),...paper('2310.19512')}),
      2026:pick(R,'Muse Video 2','按文字生成有声短片。需要续镜时，接着上一段的动作、光线和声音生成。','Generate a clip with sound, then extend the action, lighting and audio into the next shot.',
        {product:'https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/',bench:'https://arena.ai/leaderboard/video/text-to-video'})
    });
    route('video-text',{
      2018:pick(E,'DenseCap','按事件切分视频，再给每段写一句描述。这里用 Salesforce 的 Masked Transformer。','Use the Salesforce Masked Transformer to locate events and describe each segment.',
        {...code('salesforce/densecap'),...paper('1804.00819')},{full:'DenseCap · Masked Transformer'}),
      2023:pick(R,'Vid2Seq','给长视频做章节索引。一次生成多个事件的起止时间和描述。','Generate start times, end times and captions together for events in a long clip.',paper('2302.14115')),
      2026:pick(M,'Gemini 4','在长片里找特定动作。让它列出时间码和镜头描述，回原片核对剪辑点。','Find a specific action in a long film. Request timestamps, then verify cuts in the footage.',
        {guide:'https://ai.google.dev/gemini-api/docs/video-understanding',report:'https://deepmind.google/models/model-cards/gemini-4-neon/'},{full:'Gemini 4 Neon'})
    });
    route('image-video',{
      2018:pick(E,'MD-GAN','从一张天空照片预测云的变化，做固定机位的延时片段。','Use a single sky photo to predict cloud motion in a fixed-camera time lapse.',
        {...code('weixiong-ur/mdgan'),...paper('1709.07592')}),
      2023:pick(E,'SVD-XT','让静帧动起来。XT 版从首图生成 25 帧，原版不能靠文字指定动作。','Animate a still into 25 frames. The original XT model has no text control.',
        {weights:'https://huggingface.co/stabilityai/stable-video-diffusion-img2vid-xt',...paper('2311.15127')},{full:'Stable Video Diffusion XT'}),
      2026:pick(R,'Kling 4.5','用首图固定构图，写出运镜和动作。先用草稿模式试动势，再出高清版。','Set the first frame and describe the camera move. Test motion in Draft before rendering HD.',
        {try:'https://fal.ai/models/kling/v4.5-preview/image-to-video',bench:'https://artificialanalysis.ai/video/leaderboard/image-to-video'},{full:'Kling 4.5 Preview'})
    });
    route('video-image',{common:plain('选定一个时刻，把这一帧保存成图片。','Save a single frame from a video.',{page:'hall-frames'})});
    route('audio-video',{
      2018:pick(E,'Temporal GAN','给一张正面头像配语音，观察嘴形和眨眼。这是早期人脸动画实验。','Animate the lips and eyes of a frontal portrait from speech in this research demo.',
        paper('1805.09313'),{via:true}),
      2023:pick(R,'SadTalker','用一张人像和口播录音驱动嘴形、表情和头部动作。','Drive lips, expression and head motion from a portrait and a voice recording.',
        {...code('OpenTalker/SadTalker'),...paper('2211.12194')},{via:true}),
      2026:pick(R,'LiveAvatar','用人像和连续语音做长时间口播。复现实时报速需要多张高端显卡。','Stream a talking portrait from speech. Real-time performance requires multiple high-end GPUs.',
        code('Alibaba-Quark/LiveAvatar'),{full:'LiveAvatar 1.1',via:true})
    });
    route('video-audio',{
      2018:pick(E,'Visual to Sound','给无声短片配环境声。先试水流、乐器等画面里能看见声源的场景。','Start with a clip that shows the sound source, such as running water or an instrument.',
        {paper:'https://research.adobe.com/publication/visual-to-sound-generating-natural-sound-for-videos-in-the-wild/'}),
      2023:pick(E,'Diff-Foley','按画面里的动作生成音效。用脚落地的瞬间检查声画是否同步。','Generate effects from a silent clip. Check timing against visible footfalls.',paper('2306.17203')),
      2026:pick(R,'Omni2Sound','按动作自动拟音。想加看不见的声音，可以再用文字描述画外声。','Generate synced effects from video. Add a text cue for an off-screen sound.',
        {...code('omni2sound/Omni2Sound'),...paper('2601.02731')})
    });
    route('image-world',{
      2026:pick(E,'LingBot-World 2','首图确定起点，边走边转动视角。可下载模型，用动作和文字控制场景。','Start from an image and steer the camera as you move. Weights are available for experiments.',
        {...code('robbyant/lingbot-world-v2'),...paper('2607.07534')},{via:true,page:'lingbot'})
    });
    route('text-world',{
      2026:pick(E,'Genie 4','先描述环境，再边走边用文字改天气或加入角色。Project Genie 有地区和订阅限制。','Describe a place, then change weather as you explore. Project Genie access is limited.',
        {demo:'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/',report:'https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/'},{via:true,page:'world-model-def'})
    });
    route('world-video',{common:plain('把一次游玩的屏幕画面录下来，视频只保留走过的这条路线。','Record a playthrough. The video preserves only the route taken.')});
  }
  if(layer!=='media') {
    route('text-field',{
      2023:pick(E,'Shap-E','用一句话生成单个物件。选择 NeRF 渲染分支，从新机位看模型。','Generate an object from a prompt. Choose the NeRF renderer to view it from new angles.',
        {...code('openai/shap-e'),...paper('2305.02463')}),
      2026:pick(R,'Atlas','要漫游一个场景，先用文字生成首图，再补多视图和深度，导出 SPZ 高斯场景。','For a walkable scene, generate a first view, add posed depth views and export SPZ splats.',
        {guide:'https://docs.atlas.worldlabs.ai/task-overview',export:'https://docs.atlas.worldlabs.ai/scene-to-splats'},{full:'World Labs Atlas',via:true})
    });
    route('text-cloud',{
      2018:pick(E,'Text2Shape','输入桌椅的形状和颜色，得到彩色体素。主要验证了这两类家具。','Describe a chair or table to generate colored voxels. The study focused on those two categories.',
        {demo:'https://svl.stanford.edu/projects/text2shape/'}),
      2023:pick(E,'XCube','按提示词生成物体，从粗到细逐层补充稀疏体素。适合研究形体细节。','Generate an object as a hierarchy of sparse voxels, refining coarse shapes into fine details.',
        {demo:'https://research.nvidia.com/labs/toronto-ai/xcube/',...paper('2312.03806')}),
      2026:pick(R,'DVD','用文字搭出物体，再在选区里增删体素。想改局部形状时可以保留其余部分。','Build a shape from text, then add or remove voxels in a chosen region without redoing the rest.',
        {...code('TeCai/DVD'),...paper('2605.07971')},{full:'DVD · Discrete Voxel Diffusion'})
    });
    route('text-mesh',{
      2023:pick(E,'Text2Room','描述一间室内空间。逐个视角补图、估深度，拼成有贴图的房间网格。','Describe an interior. Fill in new views, estimate depth and fuse them into a textured room mesh.',
        {...code('lukasHoel/text2room'),...paper('2303.11989')},{via:true}),
      2026:pick(R,'Hy3D 3.6','做家具或道具时，写清形状与材质，直接生成贴图网格。建筑参数建模另看 P49。','Describe a prop and its materials for a textured mesh. See P49 for code-driven architecture.',
        {product:'https://cloud.tencent.com/act/pro/hy3d-3.6'},modelExample)
    });
    route('image-mesh',{
      2018:pick(E,'Pixel2Mesh','单张物件照片就能试。从椭球网格逐步拉出轮廓，背面靠推测。','Deform an ellipsoid into a mesh from one photo. The occluded side is inferred.',paper('1804.01654')),
      2023:pick(E,'One-2-3-45','单图快速出白模。先猜物件的其他视角，再重建三角网格。','For a quick blockout, synthesize extra views from one photo and reconstruct a mesh.',
        {...code('One-2-3-45/One-2-3-45'),...paper('2306.16928')},{via:true}),
      2026:pick(R,'Hy3D 3.6','参考图生成带 UV 和 PBR 材质的网格。转到背面，检查原图遮住的结构。','Generate a UV-mapped mesh with PBR materials. Inspect the back where the photo hid details.',
        {product:'https://cloud.tencent.com/act/pro/hy3d-3.6'},{page:'feedforward-3d'})
    });
    route('image-cloud',{
      2018:pick(E,'Matryoshka','把物件分成嵌套的薄层，从一张图重建高分辨率体素。','Use nested shape layers to predict the high-resolution voxel occupancy of an object.',paper('1804.10975')),
      2023:pick(R,'PC²','用照片里的局部特征引导点云去噪，补出整件物体。背面仍须核对。','Guide point-cloud diffusion with local image features. Verify the inferred back of the object.',
        {...code('lukemelas/projection-conditioned-point-cloud-diffusion'),...paper('2302.10668')}),
      2026:pick(R,'OmniPoint','论文演示用鱼眼或全景照片估计可见表面的点云。只有一张图时，遮挡处没有观测。','For a fisheye or panorama, estimate metric points on visible surfaces. Hidden geometry is unobserved.',
        {demo:'https://botaoye.github.io/omnipoint/',...paper('2609.09394')})
    });
    route('image-field',{
      2023:pick(E,'DreamGaussian','单图生成物体时，保留第一阶段的三维高斯，可以直接换视角渲染。','Keep the first-stage Gaussian representation of an object to render new views.',
        {...code('dreamgaussian/dreamgaussian'),...paper('2309.16653')}),
      2026:pick(R,'TripoSplat','从单张物件图直接生成三维高斯。按显存预算选择高斯数量，导出 PLY。','Generate a splat from one object photo. Set a Gaussian budget to suit memory and export PLY.',
        {...code('VAST-AI-Research/TripoSplat'),...paper('2605.16355')})
    });
    route('video-cloud',{
      2018:pick(E,'MVSNet','先标定机位。多张照片估出深度图，再融合成点云，适合静止建筑。','For a static building, estimate depth maps from calibrated views and fuse them into points.',
        {...code('YoYo000/MVSNet'),...paper('1804.02505')},{via:true}),
      2023:pick(R,'DUSt3R','两张未标定的照片就能估计三维点。多张照片还需全局对齐。','Predict points from two uncalibrated views. Align larger sets globally.',
        {...code('naver/dust3r'),paper:'https://arxiv.org/abs/2312.14132v1'},{page:'photogrammetry-limit'}),
      2026:pick(R,'Pi4','输入绕拍视频，同时估计机位、三维点和运动。用已知尺寸复核尺度。','Recover poses, 3D points and motion from a camera pass. Check scale against a known dimension.',
        {...code('yyfz/Pi4'),...paper('2611.23144')},{page:'photogrammetry-limit'})
    });
    route('video-field',{
      2023:pick(R,'3DGS','既有绕拍视频想自由换机位，先求相机位姿和稀疏点，再拟合三维高斯。','For free-viewpoint playback, recover camera poses and sparse points, then optimize Gaussians.',
        {demo:'https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/',...code('graphdeco-inria/gaussian-splatting')},{via:true,page:'capture-views'}),
      2026:pick(R,'EcoSplat','只有几张未标定照片时选 SPFSplat 分支。控制高斯数量，平衡细节和显存。','For sparse unposed views, use the SPFSplat branch. Trade detail for memory with a splat budget.',
        {...code('KAIST-VICLab/EcoSplat'),demo:'https://kaist-viclab.github.io/ecosplat-site/'},{page:'capture-views'})
    });
    if(year!=='2018'){
      route('field-video',{common:plain('让相机沿新路线移动，逐帧渲染成视频。','Render successive views along a new camera path.',{page:'capture-views'})});
      route('field-image',{common:plain('选一个新机位，渲染一张静帧。','Render a still from a chosen viewpoint.')});
    }
    route('cloud-mesh',{common:plain('估计点云的表面法线并拟合曲面，或从体素提取等值面。','Estimate normals and fit a surface to points, or extract a surface from voxels.',{via:true})});
    route('mesh-cloud',{common:plain('在网格表面采样得到点云，或把网格栅格化为体素。','Sample points on faces or rasterize the mesh into voxels.')});
    route('cloud-nurbs',{
      2018:plain('先把点云切成局部小片，逐片拟合，调整曲面刚度。','Split points into patches, fit each surface and adjust its stiffness.',{via:true}),
      2023:pick(E,'NURBS-Diff','用可微曲面拟合一小片点样本。研究网络预测的控制点怎样影响曲面。','Fit one patch to sampled points and study how predicted control points affect the surface.',
        {...code('idealab-isu/NURBSDiff'),...paper('2104.14547')},{via:true}),
      2026:pick(E,'GeoDeep','预印本用神经网络微调曲面控制点。想实际处理多片扫描，可试几何工具 NURBSFit。','A preprint on neural control-point refinement. For multi-patch fitting, try the geometric tool NURBSFit.',
        {preprint:'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7560354',NURBSFit:'https://github.com/lizOnly/nurbsfit'},{full:'GeoDeep-NURBS',via:true})
    });
    route('nurbs-mesh',{common:plain('按指定精度细分光滑曲面，得到多边形网格。','Tessellate a smooth surface to the chosen tolerance.')});
    route('mesh-nurbs',{common:plain('分区重新拟合曲面。原有的控制点无法直接找回。','Refit smooth patches by region. The original control points cannot be recovered directly.',{via:true})});
    route('cad-bim',{
      2018:plain('按图层整理墙线与门窗，匹配构件并补层高。','Organize walls and openings by layer, assign elements and supply heights.',{via:true}),
      2023:pick(E,'Mask R-CNN','CAD2BIM 研究。将混凝土建筑图纸转成图像，识别构件后写入 IFC。','CAD2BIM research on concrete buildings. Detect elements on rasterized plans and write IFC.',
        {paper:'https://sedici.unlp.edu.ar/handle/10915/160243'},{via:true}),
      2026:pick(R,'WiseBIM','CAD2BIM 用 Revit 插件。导入 DWG 平面，识别墙和门窗，检查比例与层高。','CAD2BIM in Revit. Import a DWG floor plan, detect walls and openings, then verify scale and heights.',
        {plugin:'https://marketplace.autodesk.com/apps/ecaecc60-e0de-452d-8ccf-88c96dbe6486'},{full:'WiseBIM AI for Revit',via:true})
    });
    route('bim-cad',{common:plain('从建筑信息模型导出平面图、立面图或剖面图。','Export a plan, elevation or section as editable 2D linework.')});
    route('cloud-bim',{
      2018:plain('按房间切分扫描，量测墙厚和开口，逐个建立构件。','Split scans by room, measure walls and openings, and model each element.',{via:true}),
      2023:pick(E,'A-Scan2BIM','Scan2BIM 辅助建墙。结合扫描、已有墙体和编辑历史，预测下一步操作。','Assisted Scan2BIM. Use scans, existing walls and edit history to suggest the next wall action.',
        {demo:'https://a-scan2bim.github.io/',...paper('2311.18166')},{via:true}),
      2026:pick(R,'BIMStruct3D','结构 Scan2BIM。分割构件，校正连接，输出 IFC。公开代码覆盖几何拟合等步骤。','Structural Scan2BIM. Segment elements and refine joins for IFC. Code covers parts of the pipeline.',
        {...paper('2604.24311'),modules:'https://github.com/humantecheu/pystruct3d'},{via:true})
    });
    route('code-cad',{common:plain('运行程序，按坐标和尺寸绘制矢量图纸。','Run code to draw dimensioned vector plans.')});
    route('code-mesh',{common:plain('运行建模程序，写入顶点和面，构建网格。','Run a modelling program to create vertices and faces.',modelExample)});
    route('code-bim',{common:plain('按程序给出的类型和参数创建建筑构件。','Run code that instantiates building elements and sets their properties.')});
    route('mesh-image',{common:plain('设置机位、光线和材质，把网格渲染成图像。','Render a mesh using a camera, lighting and materials.',modelExample)});
  }
  return edges;
};
