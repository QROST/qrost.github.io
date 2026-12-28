// P50. Each entry is a recommendation as of that year, not a release date.
// Keep the brief, output, access, evidence and extra inputs with the model.
window.AI_ART_PATH_PICKS = function (year,layer,lang) {
  'use strict';
  const M='mature',R='developing',E='early';
  const edges=[];
  const modelExample=year==='2026'?{page:'astra-blender'}:{};
  const paper=(id,key='paper')=>({[key]:'https://arxiv.org/abs/'+id});
  const code=repo=>({code:'https://github.com/'+repo});
  const pick=(level,label,zh,en,links,options={})=>({level,label,zh,en,links,...options});
  // Names appear on conventional arrows only in the Pre view.
  const classic=(cn,name,zh,en,options={})=>pick('standard',year==='Pre'?(lang==='en'?name:cn):'',zh,en,{},options);
  const plain=(zh,en,options)=>classic('','',zh,en,options);
  // A route can compare several products without adding duplicate arrows.
  const products={
    gracia:['Gracia','https://gracia.ai/4dgs'],
    freetime:['FreeTimeGS','https://zju3dv.github.io/freetimegs/'],
    tracks:['TracksTo4DGS','https://research.nvidia.com/labs/par/projects/tracks-to-4dgs/'],
    cursorVoice:['Cursor Voice Chat','https://cursor.com/changelog/voice-chat','Cursor','Cursor'],
    skydive:['OpenAI Skydive','https://openai.com/index/meet-skydive/','Skydive','Skydive'],
    typeless:['Typeless','https://www.typeless.com/use-cases'],
    xtts:['XTTS v2','https://huggingface.co/coqui/XTTS-v2'],
    musicgen:['MusicGen','https://arxiv.org/abs/2306.05284'],
    lingbot:['LingBot-World 2','https://github.com/robbyant/lingbot-world-v2','LingBot 2','LingBot 2'],
    genie:['Genie 4','https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/'],
    whisper:['Whisper large-v3-turbo','https://huggingface.co/openai/whisper-large-v3-turbo','Whisper turbo','Whisper turbo'],
    doubaoASR:['Doubao Streaming ASR 2.0','https://docs.volcengine.com/docs/doubao-voice/bidirectional-streaming-automatic-speech-recognition-websocket?lang=zh','豆包 ASR 2.0','Doubao ASR 2.0'],
    qwenASR:['Qwen-Audio-3.1-ASR-Flash','https://www.qianwenai.com/models/qwen-audio-3.1-asr-flash','Qwen 3.1 ASR','Qwen 3.1 ASR'],
    seedTTS:['Doubao Seed-TTS 3.0','https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-websocket?lang=zh','豆包 Seed-TTS 3.0','Seed-TTS 3.0'],
    qwenTTS:['Qwen-Audio-3.1-TTS-Plus','https://www.qianwenai.com/models/qwen-audio-3.1-tts-plus','Qwen 3.1 TTS','Qwen 3.1 TTS'],
    suno:['Suno v6.1','https://suno.com/release-notes/v6-1-based-on-your-feedback'],
    doubaoMusic:['Doubao Music','https://docs.volcengine.com/docs/audio-video-understanding-and-processing/product-overview-1?lang=zh','豆包音乐','Doubao Music'],
    seedAudio:['Seed Audio 1.5','https://seed.bytedance.com/en/blog/introducing-seed-audio-1-5-audio-creation-for-professional-production'],
    omniSound:['Omni2Sound','https://github.com/omni2sound/Omni2Sound'],
    martel:['World Labs Martel','https://worldlabs.ai/blog/martel','Martel','Martel'],
    sharp:['Apple SHARP','https://github.com/apple-aiml-research/ml-sharp'],
    postshot:['Postshot','https://www.jawset.com/user-guide/postshot/1.1.1596/getting-started'],
    nerfacto:['Nerfstudio Nerfacto','https://docs.nerf.studio/nerfology/methods/nerfacto.html','Nerfacto','Nerfacto'],
    inriaGS:['Inria 3DGS','https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/'],
    eco:['EcoSplat','https://github.com/KAIST-VICLab/EcoSplat'],
    recraft:['Recraft V4 Vector','https://www.recraft.ai/ai-models/recraft'],
    illustrator:['Adobe Illustrator','https://www.adobe.com/products/illustrator/text-to-vector-graphic.html','Illustrator','Illustrator'],
    arrow:['QuiverAI Arrow 2.5','https://docs.quiver.ai/developers/models/arrow-2-5','Arrow 2.5','Arrow 2.5'],
    vectorizerPro:['Recraft Vectorizer Pro','https://www.recraft.ai/blog/vectorizer-pro'],
    vectorizer:['Vectorizer.AI','https://vectorizer.ai/'],
    astra:['GPT-6.3 Astra','https://openai.com/index/introducing-gpt-6-3-astra/'],
    neon:['Gemini 4 Neon','https://deepmind.google/models/model-cards/gemini-4-neon/'],
    qwen:['Qwen Code','https://github.com/QwenLM/qwen-code'],
    copilot:['GitHub Copilot','https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/chat-with-copilot/chat-in-ide'],
    deepseek:['DeepSeek V4.1 Flash','https://api-docs.deepseek.com/updates/','DeepSeek V4.1','DeepSeek V4.1'],
    aholo:['Aholo3D','https://labs.aholo.ai/api-docs/skills/lux3d'],
    pointE:['Point-E','https://github.com/openai/point-e'],
    dvd:['DVD · Discrete Voxel Diffusion','https://github.com/TeCai/DVD','DVD','DVD'],
    omni:['OmniPoint','https://botaoye.github.io/omnipoint/'],
    tripoGS:['Tripo Image to Gaussian Splat','https://developers.tripo3d.ai/en/docs/generation-image-to-splat','Tripo','Tripo'],
    tripoSplat:['TripoSplat','https://github.com/VAST-AI-Research/TripoSplat'],
    atlas:['World Labs Atlas','https://docs.atlas.worldlabs.ai/task-overview','Atlas','Atlas'],
    aholoWorld:['Aholo World','https://labs.aholo.ai/api-docs/en/intro'],
    seed:['Seedance 2.6','https://docs.volcengine.com/docs/ark/seedance-2-5-and-2-6?lang=zh'],
    mini:['MiniMax H3','https://platform.minimax.io/docs/guides/video-generation'],
    hi:['HiDream-O1-Video-1.1','https://hiharness.ai/docs/hidream_o/video/introduction.html','HiDream O1','HiDream O1'],
    muse:['Muse Video 2','https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/'],
    kling:['Kling 4.5 Preview','https://fal.ai/models/kling/v4.5-preview/image-to-video','可灵 4.5 预览','Kling 4.5 Preview'],
    tripo:['Tripo H3.5','https://developers.tripo3d.ai/en/models/v3-5'],
    meshyT:['Meshy 7.5','https://docs.meshy.ai/en/api/v2/text-to-3d'],
    meshyI:['Meshy 7.5','https://docs.meshy.ai/en/api/image-to-3d'],
    hy:['Hy3D 3.6','https://cloud.tencent.com/act/pro/hy3d-3.6','混元 3D 3.6','Hy3D 3.6'],
    gpt:['GPT Image 2.6 Sunburst','https://openai.com/index/introducing-images-2-6/','GPT Image 2.6','GPT Image 2.6'],
    nano:['Gemini Nano Banana 3','https://aistudio.google.com/docs/models/gemini-nano-banana-3','Nano Banana 3','Nano Banana 3'],
    mj:['Midjourney V9','https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version']
  };
  function compare(level,label,zh,en,items,links,options={}) {
    const choices=items.map(([key,cn,use])=>{
      const [name,url,cnLabel=name,enLabel=name]=products[key];
      return {name,url,display:lang==='en'?enLabel:cnLabel,use:lang==='en'?use:cn};
    });
    return pick(level,label??choices[0].display,zh,en,links,{...options,choices,full:choices.map(c=>c.name).join(' · ')});
  }
  function route(pair,choices) {
    const row=choices[year]||choices.common;
    if(!row)return;
    const [a,b]=pair.split('-');
    const {level,label,full=level==='standard'?'':label,via=false,page,links,choices:options=[],featured=1}=row;
    const mode=row.mode||'direct';
    edges.push({id:pair,a,b,mode,level,label,full,via,page,task:lang==='en'?row.en:row.zh,
      more:Math.max(0,options.length-featured),
      choices:options,refs:[...Object.values(links),...options.map(o=>o.url)],
      kinds:[...Object.keys(links),...options.map(()=>'option')]});
  }
  if(layer!=='space') {
    route('audio-text',{
      2018:pick(R,'DFSMN','普通话连续听写。用有限的前后文，控制听到说话与出字之间的延迟。','For Mandarin dictation, limit lookahead to control transcription delay.',paper('1803.05030')),
      2023:pick(M,'Whisper v3','用 Whisper large-v3 转写多语讲座。中文人名较多时，也可用 FunASR 给 Paraformer 加热词。','Transcribe a multilingual talk with Whisper large-v3. For Chinese names, try Paraformer with hotwords in FunASR.',
        {weights:'https://huggingface.co/openai/whisper-large-v3',...code('modelscope/FunASR'),...paper('2305.11013')},{full:'Whisper large-v3'}),
      2026:compare(M,'Whisper','把讲座转成字幕，核对人名和建筑名。选豆包可以边讲边出字。','Transcribe a talk. Check names and places. Use Doubao for live captions.',[
        ['whisper','本地多语转写','Local transcription'],
        ['doubaoASR','流式字幕','Live captions'],
        ['qwenASR','方言与中英混讲','Mixed languages']
      ],{qwenReport:'https://qwenaudio.github.io/blog/asr-languages/'})
    });
    route('text-audio',{
      Pre:classic('规则朗读','Rule-based TTS','按词典和发音规则把文字拆成音素，再合成语音。','Use a dictionary and pronunciation rules to map text to phonemes, then synthesize speech.'),
      2018:pick(R,'Tacotron 2','英文单人朗读。先预测语音频谱，再用 WaveNet 合成声音。','For single-speaker English narration, predict a spectrogram and render it with WaveNet.',
        {paper:'https://research.google/pubs/natural-tts-synthesis-by-conditioning-wavenet-on-mel-spectrogram-predictions/'}),
      2023:compare(R,'XTTS · MusicGen','给 XTTS 一段授权录音，合成不同语言的旁白。给 MusicGen 描述乐器和节奏，生成一段器乐。','Give XTTS a licensed voice sample for multilingual narration. Describe instruments and tempo for MusicGen.',[
        ['xtts','跨语言旁白','Multilingual speech'],
        ['musicgen','文字配乐','Instrumental music']
      ],{release:'https://github.com/coqui-ai/TTS/discussions/3146'},{featured:2,via:true}),
      2026:compare(M,'Seed-TTS · Suno','同一句导览词，用语音合成读出来，或当作歌词唱出来。','Read a line of the tour script as narration or use it as the lyrics of a song.',[
        ['seedTTS','中文导览旁白','Tour narration'],
        ['suno','歌曲与器乐','Songs and scores'],
        ['qwenTTS','用指令调语气','Direct the tone'],
        ['doubaoMusic','中文歌词配曲','Set lyrics to music']
      ],{qwenBench:'https://qwenaudio.github.io/blog/tts-plus-artificial-analysis/'},{featured:2})
    });
    route('code-audio',{common:classic('数字合成','Synthesis','用代码控制振荡器的频率、音量和时长，合成声音。','Set oscillator frequency, amplitude and duration in code to synthesize sound.',{via:true})});
    route('audio-code',{
      2026:compare(R,'Skydive','说“把按钮移到右上角”。Skydive 可把要求输入编辑器，由编程助手改代码。','Say “Move the button to the top right.” Skydive enters the request in an editor for a coding agent to implement.',[
        ['skydive','语音操作编辑器','Control the editor'],
        ['cursorVoice','语音指挥编程助手','Direct the agent'],
        ['typeless','口述编程提示','Dictate a prompt']
      ],{},{via:true})
    });
    route('text-code',{
      2018:pick(E,'TRANX','把简短要求写成程序片段。先限定语法，适合研究小范围的代码生成。','Translate short requests into code snippets within a predefined grammar.',paper('1810.02720'),{via:true}),
      2023:pick(R,'GPT-4','写一个函数时，给出输入、输出和两个例子，用运行结果核对。','For a single function, specify inputs and outputs and run sample cases.',
        {report:'https://openai.com/index/gpt-4-research/'}),
      2026:compare(M,'GPT-6.3','加一个按钮，只显示矢量和三维路径。','Add a button for vector and 3D paths.',[
        ['astra','用 Codex 改交互','Edit with Codex'],
        ['neon','拆解交互逻辑','Plan UI logic'],
        ['qwen','在终端修改项目','Edit in terminal'],
        ['copilot','补单元测试','Add unit tests'],
        ['deepseek','写筛选函数','Write a filter']
      ],{})
    });
    route('code-text',{
      Pre:classic('生成文档','API docs','读取函数签名和说明注释，按统一格式排成文档。','Format function signatures and documentation strings into reference pages.'),
      2018:pick(E,'code2seq','从语法树读出函数的用途，适合给短方法拟名或写一句摘要。','Use syntax-tree paths to name a method or summarize a short function.',paper('1808.01400')),
      2023:pick(R,'CodeT5+','给一批函数补文档。用代码摘要任务微调，逐段生成说明。','Fine-tune for code summaries to document a collection of functions.',paper('2305.07922')),
      2026:compare(M,'Gemini 4','点击「矢量与三维」后，哪些箭头会消失？','Which arrows disappear in the Vector / 3D view?',[
        ['neon','追踪一次点击','Trace a click'],
        ['astra','解释跨文件调用','Trace calls'],
        ['qwen','梳理项目结构','Map a project'],
        ['copilot','解释选中代码','Explain a block'],
        ['deepseek','概括筛选规则','Describe filters']
      ],{})
    });
    route('code-image',{Pre:classic('程序绘图','Draw pixels','按程序指定的坐标和颜色在画布上绘图，保存成像素图。','Draw on a canvas using coordinates and colors in code. Save it as a raster image.',{via:true})});
    route('text-image',{
      Pre:classic('文字栅格化','Render text','按当前字体和字号，将文字直接转为像素图层。','Rasterize the text layer using its current font and size.'),
      2018:pick(E,'AttnGAN','观察词语怎样对应局部。用 CUB 鸟类模型，分别改羽毛和鸟喙的颜色。','Use the CUB bird model to test how words affect individual parts such as beaks.',
        {...code('taoxugit/AttnGAN'),...paper('1711.10485')}),
      2023:pick(R,'DALL·E 3','当时适合按长描述安排多个物件。对照提示词检查位置和数量。原 API 已下线。','A 2023 pick for detailed prompts with several objects. Its API has since retired.',
        {release:'https://openai.com/index/dall-e-3/',status:'https://developers.openai.com/api/docs/models/dall-e-3'}),
      2026:compare(M,'GPT Image 2.6','做一张展览海报，看看标题、建筑和底纹分别用什么生成。','For an exhibition poster, choose a tool for the type, building or pattern.',[
        ['gpt','密集文字与版式','Poster typography'],
        ['nano','搜索建筑实景参考','Visual search'],
        ['mj','横向连续纹样','Repeating friezes']
      ],{bench:'https://artificialanalysis.ai/embed/text-to-image-leaderboard/leaderboard/text-to-image'})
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
      2026:compare(R,null,'从街口穿过长廊。前四款生成短片，Genie 4 可边走边改天气。','Walk through a corridor. The first four make clips. In Genie 4 you can change the weather as you move.',[
        ['hi','5–16 秒，可选 4K','5–16 s, up to 4K'],
        ['seed','单次最长 30 秒','Up to 30 seconds'],
        ['mini','4–15 秒，可选 2K','4–15 s, up to 2K'],
        ['muse','有声短片续镜','Extend with audio'],
        ['genie','实时 · 文字与动作','Live · text & actions']
      ],{bench:'https://arena.ai/leaderboard/video/text-to-video',genieReport:'https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/'},{page:'world-model-tracks'})
    });
    route('video-text',{
      2018:pick(E,'DenseCap','按事件切分视频，再给每段写一句描述。这里用 Salesforce 的 Masked Transformer。','Use the Salesforce Masked Transformer to locate events and describe each segment.',
        {...code('salesforce/densecap'),...paper('1804.00819')},{full:'DenseCap · Masked Transformer'}),
      2023:pick(R,'Vid2Seq','给长视频做章节索引。一次生成多个事件的起止时间和描述。','Generate start times, end times and captions together for events in a long clip.',paper('2302.14115')),
      2026:pick(M,'Gemini 4','在长片里找特定动作。让它列出时间码和镜头描述，回原片核对剪辑点。','Find a specific action in a long film. Request timestamps, then verify cuts in the footage.',
        {guide:'https://ai.google.dev/gemini-api/docs/video-understanding',report:'https://deepmind.google/models/model-cards/gemini-4-neon/'},{full:'Gemini 4 Neon'})
    });
    route('image-video',{
      Pre:classic('序列合成','Image sequence','把图片按播放顺序排好，设定帧率，再编码成视频。','Order the images, set a frame rate and encode the sequence as video.',{via:true}),
      2018:pick(E,'MD-GAN','从一张天空照片预测云的变化，做固定机位的延时片段。','Use a single sky photo to predict cloud motion in a fixed-camera time lapse.',
        {...code('weixiong-ur/mdgan'),...paper('1709.07592')}),
      2023:pick(E,'SVD-XT','让静帧动起来。XT 版从首图生成 25 帧，原版不能靠文字指定动作。','Animate a still into 25 frames. The original XT model has no text control.',
        {weights:'https://huggingface.co/stabilityai/stable-video-diffusion-img2vid-xt',...paper('2311.15127')},{full:'Stable Video Diffusion XT'}),
      2026:compare(R,null,'同一张街景图，前四款生成短片。LingBot 2 随按键实时生成下一帧。','Start with one street view. The first four make clips. LingBot 2 responds to each turn in real time.',[
        ['hi','最多 10 张参考图','Up to 10 references'],
        ['kling','先试运镜草稿','Draft camera moves'],
        ['seed','首尾图衔接','First and last frames'],
        ['mini','可单独指定尾帧','End frame alone'],
        ['lingbot','实时 · 按键转向','Live · steer by key']
      ],{bench:'https://artificialanalysis.ai/video/leaderboard/image-to-video',...paper('2607.07534','lingbotPaper')},{page:'lingbot'})
    });
    route('video-image',{common:classic('提取帧','Frame grab','选定一个时刻，把这一帧保存成图片。','Save a single frame from a video.',{page:'hall-frames'})});
    route('audio-video',{
      Pre:classic('波形动画','Waveform','选定波形样式和画幅，再把随录音变化的波形渲染成视频。','Choose a waveform style and frame size, then render the changing waveform as video.',{via:true}),
      2018:pick(E,'Temporal GAN','给一张正面头像配语音，观察嘴形和眨眼。这是早期人脸动画实验。','Animate the lips and eyes of a frontal portrait from speech in this research demo.',
        paper('1805.09313'),{via:true}),
      2023:pick(R,'SadTalker','用一张人像和口播录音驱动嘴形、表情和头部动作。','Drive lips, expression and head motion from a portrait and a voice recording.',
        {...code('OpenTalker/SadTalker'),...paper('2211.12194')},{via:true}),
      2026:pick(R,'LiveAvatar','用人像和连续语音做长时间口播。复现实时报速需要多张高端显卡。','Stream a talking portrait from speech. Real-time performance requires multiple high-end GPUs.',
        code('Alibaba-Quark/LiveAvatar'),{full:'LiveAvatar 1.1',via:true})
    });
    route('video-audio',{
      Pre:classic('分离音轨','Extract audio','从已有声音的视频中取出音轨，保存成单独的音频文件。','Extract an existing audio track and save it separately.'),
      2018:pick(E,'Visual to Sound','给无声短片配环境声。先试水流、乐器等画面里能看见声源的场景。','Start with a clip that shows the sound source, such as running water or an instrument.',
        {paper:'https://research.adobe.com/publication/visual-to-sound-generating-natural-sound-for-videos-in-the-wild/'}),
      2023:pick(E,'Diff-Foley','按画面里的动作生成音效。用脚落地的瞬间检查声画是否同步。','Generate effects from a silent clip. Check timing against visible footfalls.',paper('2306.17203')),
      2026:compare(R,'Seed Audio','给无声的街景配音，看看脚步声能否对上行人的落脚点。','Add sound to a silent street scene. Do the footsteps match each step?',[
        ['seedAudio','对白、环境与配乐','Voices and score'],
        ['omniSound','按动作拟音','Synced effects']
      ],paper('2601.02731','soundPaper'))
    });
  }
  if(layer!=='media') {
    // Dynamic Gaussian scenes can time-condition the splats themselves or
    // move a set of 3D splats. A camera flight through a static field stays video.
    route('video-dynamic',{
      2023:pick(E,'4D-GS','用不同机位拍同一段动作，对齐时间和机位，再学习每个高斯怎样随时间变化。','Synchronize the views of an action, recover camera poses and learn how the Gaussians change over time.',
        {...paper('2310.08528v1'),...code('hustvl/4DGaussians')},{via:true,full:'4D-GS · Wu et al.'}),
      2026:compare(R,'Gracia','Gracia 用多机位同步拍摄。单机位可看 TracksTo4DGS 的实验。','Gracia uses a camera rig. TracksTo4DGS tests a single video.',[
        ['gracia','多机位拍摄与重建','Multi-camera rig'],
        ['freetime','多视角大幅动作','Large motions'],
        ['tracks','单目视频实验','Single video']
      ],{},{via:true})
    });
    route('image-dynamic',{
      2023:pick(E,'DG4D','从一张物件照片生成静态高斯和一段参考视频，再按视频里的动作让高斯变形。','Build static Gaussians and generate a guide video from an object photo. Fit their motion to the video.',
        {...paper('2312.17142'),...code('jiawei-ren/dreamgaussian4d')},{via:true,full:'DreamGaussian4D'}),
      2026:pick(E,'TESLA','给一张玩具照片，再写一句“让它原地跳两下”。这个研究演示直接生成能换角度看的动态高斯。','Pair a toy photo with “jump twice in place.” This research model generates a moving object you can view from other angles.',
        {demo:'https://weiqi-zhang.github.io/TESLA/',...code('weiqi-zhang/TESLA')},{via:true})
    });
    route('text-dynamic',{
      2026:pick(E,'4DHumanDiff','写下人物外形和动作，例如“穿红衣的舞者转一圈”。这项研究专门生成人体。','Describe a person and an action, such as a dancer in red turning around. This study is limited to humans.',
        paper('2607.27634'))
    });
    route('field-dynamic',{
      2026:pick(E,'Gaussians2Life','选中静态 3DGS 里的雕像，描述转头动作。先生成参考视频，再把运动轨迹转到三维高斯上。','Describe a head turn for a statue in a static 3D splat. Transfer motion from a generated guide video to the Gaussians.',
        {demo:'https://wimmerth.github.io/gaussians2life.html'},{via:true})
    });
    if(year==='2023'||year==='2026'){
      route('dynamic-video',{common:plain('按已有机位和时间线渲染，导出一段普通视频。观众看到的是选好的镜头。','Render the existing camera and timeline to a video. The viewer sees the chosen shot.')});
      route('dynamic-image',{common:plain('暂停动作，选定视角，把当前画面保存为一张图片。','Pause the action, choose a view and save a still image.')});
      route('dynamic-cloud',{common:plain('选一个时刻，提取高斯中心的三维坐标。得到的点不一定都落在物体表面。','Select a time and extract the Gaussian centers as points. They need not lie on the physical surface.',{via:true})});
      route('dynamic-field',{
        2023:plain('固定时间，计算这一刻每个高斯的位置、形状和颜色，得到一组静态三维高斯。','Evaluate the positions, shapes and colors at one time to obtain static 3D Gaussians.',{via:true}),
        2026:plain('用 4D-GS 的逐帧导出脚本保存静态 3DGS。还能绕着看这一刻，动作停住了。','Export a time slice as a static 3D splat with the 4D-GS script. You can orbit the frozen moment.')
      });
    }
    route('text-field',{
      2023:pick(E,'Shap-E','用一句话生成单个物件。选择 NeRF 渲染分支，从新机位看模型。','Generate an object from a prompt. Choose the NeRF renderer to view it from new angles.',
        {...code('openai/shap-e'),...paper('2305.02463')}),
      2026:compare(R,'Atlas','用 Atlas 先生成庭院首图，再补机位、深度和其他视角，导出三维高斯。','Generate a courtyard image in Atlas. Add views, camera poses and depth, then export a 3D splat.',[
        ['atlas','多视图合成场景','Scene from views'],
        ['aholoWorld','室内空间','Indoor scene'],
        ['tripoGS','先生成物件图','Via an object image']
      ],{atlasExport:'https://docs.atlas.worldlabs.ai/scene-to-splats',tripoImage:'https://developers.tripo3d.ai/en/docs/generation-text-to-image'},{via:true})
    });
    route('text-cloud',{
      2018:pick(E,'Text2Shape','输入桌椅的形状和颜色，得到彩色体素。主要验证了这两类家具。','Describe a chair or table to generate colored voxels. The study focused on those two categories.',
        {demo:'https://svl.stanford.edu/projects/text2shape/'}),
      2023:pick(E,'XCube','按提示词生成物体，从粗到细逐层补充稀疏体素。适合研究形体细节。','Generate an object as a hierarchy of sparse voxels, refining coarse shapes into fine details.',
        {demo:'https://research.nvidia.com/labs/toronto-ai/xcube/',...paper('2312.03806')}),
      2026:compare(R,'Tripo','用 Tripo 或 Aholo3D 生成网格，再用 Open3D 在表面采样，得到点云。','For Tripo or Aholo3D, sample the mesh surface with Open3D to get a point cloud.',[
        ['tripo','高面数网格采样','High-poly mesh'],
        ['aholo','可加参考图建模','Optional reference'],
        ['pointE','直接生成点云','Direct point cloud'],
        ['dvd','生成与编辑体素','Edit voxels']
      ],{Open3D:'https://www.open3d.org/docs/release/tutorial/geometry/mesh.html#sampling',...paper('2605.07971','dvdPaper')},{via:true})
    });
    route('text-mesh',{
      2023:pick(E,'Text2Room','描述一间室内空间。逐个视角补图、估深度，拼成有贴图的房间网格。','Describe an interior. Fill in new views, estimate depth and fuse them into a textured room mesh.',
        {...code('lukasHoel/text2room'),...paper('2303.11989')},{via:true}),
      2026:compare(R,'Tripo','描述同一把椅子，比轮廓、面数和材质。建筑参数建模见 P49。','Compare chair shapes and materials. See P49 for architectural scripting.',[
        ['tripo','高面数几何细节','Detailed geometry'],
        ['meshyT','先做白模再贴图','Shape before texture'],
        ['hy','金属度与粗糙度','PBR material maps'],
        ['aholo','文字配合参考图','Add a reference']
      ],{},modelExample)
    });
    route('image-mesh',{
      2018:pick(E,'Pixel2Mesh','单张物件照片就能试。从椭球网格逐步拉出轮廓，背面靠推测。','Deform an ellipsoid into a mesh from one photo. The occluded side is inferred.',paper('1804.01654')),
      2023:pick(E,'One-2-3-45','单图快速出白模。先猜物件的其他视角，再重建三角网格。','For a quick blockout, synthesize extra views from one photo and reconstruct a mesh.',
        {...code('One-2-3-45/One-2-3-45'),...paper('2306.16928')},{via:true}),
      2026:compare(R,'Tripo','Tripo 生成单个物件。Martel 的研究演示从一张图生成整条街的带材质网格。','Tripo models an object. The Martel demo builds a textured street mesh from one image.',[
        ['tripo','单图还原形体','Single-view shape'],
        ['martel','场景网格 · 研究','Scene mesh demo'],
        ['meshyI','可同时输出低模','Low-poly copy'],
        ['hy','UV 与 8K 贴图','UVs and 8K textures'],
        ['aholo','多张图还原物件','Multiview input']
      ],{bench:'https://www.benchmark.ai/image-to-3d',geometry:'https://www.top3d.ai/leaderboard?type=geometry'},{page:'feedforward-3d'})
    });
    route('image-cloud',{
      2018:pick(E,'Matryoshka','把物件分成嵌套的薄层，从一张图重建高分辨率体素。','Use nested shape layers to predict the high-resolution voxel occupancy of an object.',paper('1804.10975')),
      2023:pick(R,'PC²','用照片里的局部特征引导点云去噪，补出整件物体。背面仍须核对。','Guide point-cloud diffusion with local image features. Verify the inferred back of the object.',
        {...code('lukemelas/projection-conditioned-point-cloud-diffusion'),...paper('2302.10668')}),
      2026:compare(R,'Tripo','前两种先生成网格，再用 Open3D 采样。照片里看不见的背面是推测的。','Sample either mesh in Open3D. The back of the object is inferred.',[
        ['tripo','单图建模再采样','Sample a mesh'],
        ['aholo','多视图建模再采样','Multiview mesh'],
        ['omni','全景图估计点云','Panorama to points']
      ],{Open3D:'https://www.open3d.org/docs/release/tutorial/geometry/mesh.html#sampling',...paper('2609.09394','omniPaper')},{via:true})
    });
    route('image-field',{
      2023:pick(E,'DreamGaussian','单图生成物体时，保留第一阶段的三维高斯，可以直接换视角渲染。','Keep the first-stage Gaussian representation of an object to render new views.',
        {...code('dreamgaussian/dreamgaussian'),...paper('2309.16653')}),
      2026:compare(R,'SHARP','用 SHARP 从一张照片生成三维高斯，左右小幅移动机位看视差。','Use SHARP on one photo. Move the camera slightly to see parallax.',[
        ['sharp','单图近景视差','Small view shifts'],
        ['atlas','补视角再建场景','Add views first'],
        ['martel','场景高斯 · 研究','Scene research'],
        ['tripoGS','单物件 .splat','Object to .splat'],
        ['tripoSplat','调整高斯数量','Set splat count'],
        ['aholoWorld','室内场景','Indoor scene']
      ],{atlasExport:'https://docs.atlas.worldlabs.ai/scene-to-splats',...paper('2605.16355','splatPaper')})
    });
    route('mesh-video',{Pre:classic('动画渲染','Animation','先设定相机绕模型运动的路线和时长，再逐帧渲染。','Set a camera path and duration, then render the animation frame by frame.',{via:true})});
    route('video-cloud',{
      Pre:classic('摄影测量','Photogrammetry','匹配不同角度照片中的同名点，解算机位，再三角测量得到点云。','Match features across overlapping views, estimate camera poses and triangulate 3D points.',{via:true}),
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
      2026:compare(R,'Postshot','绕拍一座静止的建筑。用 Postshot 重建三维高斯，或用 Nerfacto 训练 NeRF。','Film a static building. Try Postshot for 3DGS or Nerfacto for NeRF.',[
        ['postshot','视频重建 3DGS','Video to 3DGS'],
        ['nerfacto','多视图训练 NeRF','Train a NeRF'],
        ['inriaGS','原始 3DGS 方法','Original 3DGS'],
        ['eco','稀疏视角重建','Sparse views']
      ],{Nerfstudio:'https://docs.nerf.studio/quickstart/custom_dataset.html',ecoDemo:'https://kaist-viclab.github.io/ecosplat-site/'},{page:'capture-views'})
    });
    if(year==='2023'||year==='2026'){
      route('field-cloud',{common:plain('从 NeRF 深度图还原三维点，或取三维高斯的中心。把空间分成小格，标记有点的格子，就能得到体素。高斯中心可能偏离物体表面。','Back-project NeRF depth or take the centers of 3D Gaussians. Bin the points into voxels. Gaussian centers may lie off the surface.',{via:true})});
      route('field-video',{common:plain('让相机沿新路线移动，逐帧渲染成视频。','Render successive views along a new camera path.',{via:true,page:'capture-views'})});
      route('field-image',{common:plain('选一个新机位，渲染一张静帧。','Render a still from a chosen viewpoint.')});
    }
    route('cloud-mesh',{common:classic('表面重建','Surface fit','估计点云的表面法线并拟合曲面，或从体素提取等值面。','Estimate normals and fit a surface to points, or extract a surface from voxels.',{via:true})});
    route('mesh-cloud',{common:classic('导出顶点','Vertices','直接导出网格的顶点坐标，得到点云。','Export the mesh vertices as a point cloud.')});
    route('cloud-nurbs',{
      common:classic('点集拟合','Fit patches','先把点云切成局部小片，逐片拟合，调整曲面刚度。','Split points into patches, fit each surface and adjust its stiffness.',{via:true}),
      2023:pick(E,'NURBS-Diff','用可微曲面拟合一小片点样本。研究网络预测的控制点怎样影响曲面。','Fit one patch to sampled points and study how predicted control points affect the surface.',
        {...code('idealab-isu/NURBSDiff'),...paper('2104.14547')},{via:true}),
      2026:pick(E,'GeoDeep','预印本用神经网络微调曲面控制点。想实际处理多片扫描，可试几何工具 NURBSFit。','A preprint on neural control-point refinement. For multi-patch fitting, try the geometric tool NURBSFit.',
        {preprint:'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7560354',NURBSFit:'https://github.com/lizOnly/nurbsfit'},{full:'GeoDeep-NURBS',via:true})
    });
    route('nurbs-mesh',{common:classic('曲面细分','Tessellate','按默认精度将曲面导出为多边形网格。','Export the surface as a polygon mesh at the default tolerance.')});
    route('mesh-nurbs',{common:classic('曲面拟合','Refit','分区重新拟合曲面。原有的控制点无法直接找回。','Refit smooth patches by region. The original control points cannot be recovered directly.',{via:true})});
    route('text-vector',{
      Pre:classic('文字转曲','Outlines','从选定的字体中提取字形轮廓，得到可编辑的矢量路径。','Extract editable glyph outlines from a typeface.'),
      2023:pick(R,'Firefly Vector','在 Illustrator 测试版里描述一扇拱窗。展开生成的图组，单独调整窗框的锚点。','Describe an arched window in Illustrator’s beta. Open the generated group and edit the frame’s anchor points.',
        {release:'https://blog.adobe.com/en/publish/2023/10/10/revolutionizing-graphic-design-try-out-latest-innovative-adobe-illustrator-features'},{full:'Adobe Firefly Vector Model'}),
      2026:compare(R,'Recraft','用文字描述一扇拱窗。打开生成的 SVG，把圆拱改成尖拱。','Describe an arched window. Open the SVG and change the round arch to a pointed one.',[
        ['recraft','生成 SVG 插画','SVG illustration'],
        ['illustrator','分组编辑路径','Edit grouped paths'],
        ['arrow','成套窗型图标','Matching icons']
      ],{})
    });
    route('image-vector',{
      2018:pick(E,lang==='en'?'Path segmentation':'笔画分割','两条线交叉时，网络先判断哪一段接哪一段，再分别描成矢量路径。','At a crossing, two networks help identify which strokes continue together. Each stroke is then traced separately.',
        {paper:'https://cgl.ethz.ch/publications/papers/paperKim18a.php'},{full:'Kim et al. · Line drawing vectorization',via:true}),
      2023:pick(R,'Vectorizer.AI','上传拱窗的线稿，导出 SVG。放大窗棂交叉处，检查线条有没有断开。','Upload the window drawing and export SVG. Zoom in where the bars cross to check for broken lines.',
        {product:'https://vectorizer.ai/',demo:'https://gigazine.net/gsc_news/en/20230514-vectorizer-ai'}),
      2026:compare(M,'Vectorizer Pro','把拱窗线稿转成 SVG。拖动拱顶的锚点，看看窗框会不会跟着变形。','Trace the window to SVG. Move the top anchor and see if the frame moves with it.',[
        ['vectorizerPro','细线与排线','Fine hatching'],
        ['vectorizer','导出 SVG 或 DXF','SVG or DXF'],
        ['arrow','描摹后用文字修改','Edit with a prompt']
      ],{})
    });
    route('vector-image',{common:classic('栅格化','Rasterize','把矢量线条按指定尺寸栅格化，存成由像素组成的 PNG。','Rasterize the paths at the chosen resolution and save the pixels as a PNG.')});
    route('vector-nurbs',{common:classic('拉伸','Extrude','取拱窗上沿的矢量曲线，给定进深，沿直线拉伸成拱形曲面。','Take the arch at the top of the window. Set a depth and extrude the curve into a vaulted surface.',{via:true})});
    route('nurbs-vector',{common:classic('投影','Project','选择投影平面和视线方向，提取曲面的二维轮廓线。','Choose a projection plane and view direction to extract the surface outlines.',{via:true})});
    route('text-nurbs',{
      2026:pick(R,'Rhino MCP','描述屋顶的跨度和拱高。AI 通过 MCP 调用 Rhino 建曲面，之后还能拖动控制点改形。','Describe a roof span and rise. AI calls Rhino via MCP to build a surface with editable control points.',
        {guide:'https://mcneel.github.io/RhinoAI/',api:'https://developer.rhino3d.com/api/rhinoscript/surface_and_polysurface_methods/addnurbssurface.htm'},{mode:'tool',via:true,full:'Rhino MCP Platform'})
    });
    route('code-vector',{common:classic('绘制路径','Draw paths','用代码指定坐标和曲线，画出窗框，再按间距重复排列。','Define the frame with coordinates and curves in code, then repeat it at regular intervals.',{via:true})});
    route('code-mesh',{common:classic('程序建模','Modeling','在程序中指定顶点的位置和连接关系，再构建网格。','Specify vertex positions and face connectivity in code, then build the mesh.',{...modelExample,via:true})});
    route('mesh-image',{common:classic('静帧渲染','Rendering','设置机位、光线和材质，把网格渲染成图像。','Render a mesh using a camera, lighting and materials.',{...modelExample,via:true})});
  }
  return edges;
};
