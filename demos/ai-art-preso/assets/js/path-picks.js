// P50. Each entry is a recommendation as of that year, not a release date.
// Keep the brief, output, access, evidence and extra inputs with the model.
window.AI_ART_PATH_PICKS = function (year,layer,lang) {
  'use strict';
  const M='mature',E='early';
  const edges=[];
  const modelExample=year==='2026'?{page:'astra-blender'}:{};
  const paper=(id,key='paper')=>({[key]:'https://arxiv.org/abs/'+id});
  const code=repo=>({code:'https://github.com/'+repo});
  const pick=(level,label,zh,en,links,options={})=>({level,label,zh,en,links,...options});
  // Names appear on conventional arrows only in the Pre view.
  const plain=(zh,en,options)=>pick('standard','',zh,en,{},options);
  const classic=(label,zh,en,guide,options={})=>year==='Pre'
    ? pick('standard',label,zh,en,{guide},options)
    : plain(zh,en,options);
  // A route can compare several products without adding duplicate arrows.
  const products={
    gracia:['Gracia','https://gracia.ai/4dgs'],
    freetime:['FreeTimeGS','https://zju3dv.github.io/freetimegs/'],
    tracks:['TracksTo4DGS','https://research.nvidia.com/labs/par/projects/tracks-to-4dgs/'],
    cursorVoice:['Cursor Voice Chat','https://cursor.com/changelog/voice-chat','Cursor','Cursor'],
    skydive:['OpenAI Skydive','https://openai.com/index/meet-skydive/','Skydive','Skydive'],
    typeless:['Typeless','https://www.typeless.com/use-cases'],
    f5:['F5-TTS','https://arxiv.org/abs/2410.06885'],
    miniTts:['GPT-4o mini TTS','https://openai.com/index/introducing-our-next-generation-audio-models/'],
    suno4:['Suno v4','https://suno.com/blog/v4'],
    suno5:['Suno v5','https://suno.com/release-notes'],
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
    xcube:['XCube','https://research.nvidia.com/labs/toronto-ai/xcube/'],
    moge:['MoGe-3','https://microsoft.github.io/MoGe-3/'],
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
    // A year's overlay can inherit past picks, never future ones.
    // Object.keys visits these integer year keys in ascending order.
    const versions=Object.keys(choices).filter(key=>/^\d{4}$/.test(key)&&+key<=+year);
    const edition=versions.at(-1);
    const row=choices[edition]||choices.common||choices.Pre;
    if(!row)return;
    const [a,b]=pair.split('-');
    const {level,label,full=level==='standard'?'':label,via=false,page,links,choices:options=[],featured=1}=row;
    const mode=row.mode||'direct';
    const since=versions.find(key=>choices[key].level!=='standard');
    edges.push({id:pair,a,b,mode,level,edition:edition||'',since:since||'',label,full,via,page,task:lang==='en'?row.en:row.zh,
      more:Math.max(0,options.length-featured),
      choices:options,refs:[...Object.values(links),...options.map(o=>o.url)],
      kinds:[...Object.keys(links),...options.map(()=>'option')]});
  }
  if(layer!=='space') {
    route('audio-text',{
      2015:pick(E,'Deep Speech 2','把英语或普通话录音转成文字。','Transcribe spoken English or Mandarin.',paper('1512.02595')),
      2016:pick(E,'MS ASR','微软用 Switchboard 英语电话对话测试语音转写。','Microsoft evaluated transcription on Switchboard telephone conversations.',paper('1610.05256')),
      2017:pick(E,'LAS','从语音搜索中直接预测用户说的词。','Predict words directly from spoken search queries.',paper('1712.01769')),
      2018:pick(E,'DFSMN','普通话连续听写。用有限的前后文，控制听到说话与出字之间的延迟。','For Mandarin dictation, limit lookahead to control transcription delay.',paper('1803.05030')),
      2019:pick(M,'Gboard','在 Pixel 手机上离线听写美式英语。','Dictate US English offline on a Pixel phone.',{demo:'https://research.google/blog/an-all-neural-on-device-speech-recognizer/'}),
      2020:pick(E,'wav2vec 2.0','先听未标注的录音，再用少量带文字的样本训练转写。','Learn from unlabeled audio, then fine-tune on a small set of transcripts.',paper('2006.11477'),{via:true}),
      2021:pick(E,'XLS-R','用多语录音预训练，再针对目标语言微调识别器。','Pretrain on many languages and adapt the recognizer to one language.',paper('2111.09296'),{via:true}),
      2022:pick(M,'Whisper','把多语访谈转成带时间信息的字幕。','Transcribe a multilingual interview with timestamps.',{demo:'https://openai.com/index/whisper/'}),
      2023:pick(M,'Whisper v3','用 Whisper large-v3 转写多语讲座。中文人名较多时，也可用 FunASR 给 Paraformer 加热词。','Transcribe a multilingual talk with Whisper large-v3. For Chinese names, try Paraformer with hotwords in FunASR.',
        {weights:'https://huggingface.co/openai/whisper-large-v3',...code('modelscope/FunASR'),...paper('2305.11013')},{full:'Whisper large-v3'}),
      2024:pick(M,'Whisper turbo','加速本地转写。需要译成英文时换用其他版本。','Speed up local transcription. Use a different checkpoint for translation.',{demo:'https://github.com/openai/whisper/discussions/2363'}),
      2025:pick(M,'GPT-4o ASR','用 GPT-4o Transcribe 识别带口音的讲座录音。','Use GPT-4o Transcribe for a recorded lecture with accents.',{demo:'https://openai.com/index/introducing-our-next-generation-audio-models/'}),
      2026:compare(M,'Whisper','把讲座转成字幕，核对人名和建筑名。选豆包可以边讲边出字。','Transcribe a talk. Check names and places. Use Doubao for live captions.',[
        ['whisper','本地多语转写','Local transcription'],
        ['doubaoASR','流式字幕','Live captions'],
        ['qwenASR','方言与中英混讲','Mixed languages']
      ],{qwenReport:'https://qwenaudio.github.io/blog/asr-languages/'})
    });
    route('text-audio',{
      Pre:classic('eSpeak','eSpeak 用发音规则把文字拆成音素，再用共振峰合成器读出来。','eSpeak applies pronunciation rules and uses formant synthesis to voice the phonemes.','https://espeak.sourceforge.net/'),
      2015:pick(E,'LSTM-RNN','网络预测发音参数，还需文字前端和声码器合成语音。','Predict acoustic parameters between a text front end and a vocoder.',{demo:'https://research.google/pubs/unidirectional-long-short-term-memory-recurrent-neural-network-with-recurrent-output-layer-for-low-latency-speech-synthesis/'},{via:true}),
      2016:pick(E,'WaveNet','给出发音等语言特征，逐个采样点生成声音。','Generate a waveform one sample at a time from linguistic features.',paper('1609.03499'),{via:true}),
      2017:pick(E,'Tacotron','从字符预测声音频谱，再从频谱还原波形。','Predict a spectrogram from characters, then reconstruct audio.',paper('1703.10135'),{via:true}),
      2018:pick(E,'Tacotron 2','英文单人朗读。先预测语音频谱，再用 WaveNet 合成声音。','For single-speaker English narration, predict a spectrogram and render it with WaveNet.',
        {paper:'https://research.google/pubs/natural-tts-synthesis-by-conditioning-wavenet-on-mel-spectrogram-predictions/'}),
      2019:pick(E,'FastSpeech','估计每个音读多久，再并行生成语音频谱。','Predict phoneme durations to synthesize speech in parallel.',paper('1905.09263')),
      2020:pick(E,'FastSpeech 2','把同一句话读得更慢，或者提高音调。','Adjust duration or pitch while reading the same sentence.',paper('2006.04558')),
      2021:pick(E,'VITS','一次生成语音波形，同一句话可以有不同节奏。','Synthesize the waveform directly with varied rhythm.',paper('2106.06103')),
      2022:pick(E,'NaturalSpeech','听一段英语朗读，比较停顿和重音。','Compare pauses and emphasis in an English reading.',paper('2205.04421')),
      2023:compare(E,'XTTS · MusicGen','给 XTTS 一段授权录音，合成不同语言的旁白。给 MusicGen 描述乐器和节奏，生成一段器乐。','Give XTTS a licensed voice sample for multilingual narration. Describe instruments and tempo for MusicGen.',[
        ['xtts','跨语言旁白','Multilingual speech'],
        ['musicgen','文字配乐','Instrumental music']
      ],{release:'https://github.com/coqui-ai/TTS/discussions/3146'},{featured:2,via:true}),
      2024:compare(E,'F5-TTS · Suno','用授权录音引导旁白的声音，或描述节奏和乐器来配乐。','Guide narration with a licensed voice sample or describe a rhythm and instruments for music.',[
        ['f5','参考声音读旁白','Reference voice'],
        ['suno4','按描述写歌','Songs from text']
      ],{},{featured:2,via:true}),
      2025:compare(M,'4o TTS · Suno','用指令调整导览词的语气，或描述曲风来生成配乐。','Direct the tone of a tour narration or describe a style for the soundtrack.',[
        ['miniTts','用指令调语气','Direct speech'],
        ['suno5','按曲风配乐','Music by style']
      ],{},{featured:2}),
      2026:compare(M,'Seed-TTS · Suno','同一句导览词，用语音合成读出来，或当作歌词唱出来。','Read a line of the tour script as narration or use it as the lyrics of a song.',[
        ['seedTTS','中文导览旁白','Tour narration'],
        ['suno','歌曲与器乐','Songs and scores'],
        ['qwenTTS','用指令调语气','Direct the tone'],
        ['doubaoMusic','中文歌词配曲','Set lyrics to music']
      ],{qwenBench:'https://qwenaudio.github.io/blog/tts-plus-artificial-analysis/'},{featured:2})
    });
    route('code-audio',{common:classic('Csound','用 Csound 的 oscil 振荡器指定波形、频率和音量，合成一段声音。','Set the waveform, frequency and amplitude of the Csound oscil oscillator to synthesize a tone.','https://csound.com/docs/manual/oscil.html',{via:true})});
    route('audio-code',{
      2020:pick(E,'Serenade','说出英语指令，在编辑器里插入函数骨架。','Speak English commands to insert a function skeleton in the editor.',{demo:'https://serenade.ai/blog/creating-serenade/'},{via:true}),
      2022:pick(E,'Hey GitHub','GitHub Next 的语音实验能听取编程指令，交给 Copilot 补全。','Dictate a coding request to Copilot in a GitHub Next experiment.',{demo:'https://github.blog/news-insights/product-news/everything-new-from-github-universe-2022/'},{via:true}),
      2023:pick(E,'VS Code','用语音扩展把口述变成文字，再交给 Copilot Chat。','Dictate a prompt into Copilot Chat with the Speech extension.',{demo:'https://code.visualstudio.com/updates/v1_84'},{full:'VS Code Speech',via:true}),
      2024:pick(E,'Hey Code','唤醒语音输入，向 Copilot Chat 描述修改要求。','Activate dictation and give Copilot Chat an editing request.',{demo:'https://github.blog/changelog/2024-02-12-vs-code-copilot-chat-january-2024-version-0-12/'},{via:true}),
      2025:pick(E,'Cursor 2.0','口述要改什么，听写成提示词后交给编程代理。','Dictate an editing request for the coding agent.',{demo:'https://cursor.com/changelog/2-0'},{via:true}),
      2026:compare(E,'Skydive','说“把按钮移到右上角”。Skydive 可把要求输入编辑器，由编程助手改代码。','Say “Move the button to the top right.” Skydive enters the request in an editor for a coding agent to implement.',[
        ['skydive','语音操作编辑器','Control the editor'],
        ['cursorVoice','语音指挥编程助手','Direct the agent'],
        ['typeless','口述编程提示','Dictate a prompt']
      ],{},{via:true})
    });
    route('text-code',{
      2016:pick(E,'LPN','按卡牌文字和结构化字段生成游戏代码，限特定规则。','Generate game code from card text and structured fields.',paper('1603.06744'),{via:true}),
      2017:pick(E,lang==='en'?'AST':'生成语法树','把简短说明逐步展开成 Python 语法树。','Expand a short description into a Python syntax tree.',paper('1704.01696'),{full:'Syntax-based Code Generation · Yin & Neubig'}),
      2018:pick(E,'TRANX','把简短要求写成程序片段。先限定语法，适合研究小范围的代码生成。','Translate short requests into code snippets within a predefined grammar.',paper('1810.02720'),{via:true}),
      2019:pick(E,'IRNet','给出数据表结构，把一句问题写成 SQL 查询。','Turn a question and a database schema into a SQL query.',paper('1905.08205'),{via:true}),
      2020:pick(E,'RAT-SQL','先把问题里的词对应到表和列，再生成 SQL。','Link words to tables and columns before generating SQL.',{demo:'https://aclanthology.org/2020.acl-main.677/'},{via:true}),
      2021:pick(E,'Codex','按函数注释补全 Python 实现，用样例检验。','Complete a Python function from a docstring and test it on examples.',paper('2107.03374')),
      2022:pick(E,'AlphaCode','读一道编程题，生成多种解法，再通过测试筛选。','Generate candidate programs for a contest problem and filter them by tests.',paper('2203.07814'),{via:true}),
      2023:pick(E,'GPT-4','写一个函数时，给出输入、输出和两个例子，用运行结果核对。','For a single function, specify inputs and outputs and run sample cases.',
        {report:'https://openai.com/index/gpt-4-research/'}),
      2024:pick(E,'Copilot Edits','在预览功能中用一次请求修改多个文件。','Preview changes across several project files from one request.',{demo:'https://github.blog/changelog/2024-12-18-announcing-github-copilot-free/'}),
      2025:pick(M,'Codex','让云端代理修改项目并运行测试，再审阅改动。','Delegate a project change and its tests to a cloud coding agent.',{demo:'https://openai.com/index/introducing-codex/'}),
      2026:compare(M,'GPT-6.3','加一个按钮，只显示矢量和三维路径。','Add a button for vector and 3D paths.',[
        ['astra','用 Codex 改交互','Edit with Codex'],
        ['neon','拆解交互逻辑','Plan UI logic'],
        ['qwen','在终端修改项目','Edit in terminal'],
        ['copilot','补单元测试','Add unit tests'],
        ['deepseek','写筛选函数','Write a filter']
      ],{})
    });
    route('code-text',{
      Pre:classic('pydoc','Python 的 pydoc 读取函数签名和注释文档，排成说明页。','Python’s pydoc turns function signatures and docstrings into documentation.','https://docs.python.org/3/library/pydoc.html'),
      2016:pick(E,'CODE-NN','用一句话概括一段 C# 或 SQL 代码。','Summarize a short C# or SQL snippet.',{demo:'https://aclanthology.org/P16-1195/'}),
      2017:pick(E,'CodeSum','从程序的语法结构里提取信息，写成简短注释。','Use a syntax tree to write a short comment.',paper('1708.01837')),
      2018:pick(E,'code2seq','从语法树读出函数的用途，适合给短方法拟名或写一句摘要。','Use syntax-tree paths to name a method or summarize a short function.',paper('1808.01400')),
      2019:pick(E,'AST + GRU','同时读 Java 代码和语法树，概括方法的用途。','Combine Java source and its syntax tree to summarize a method.',paper('1902.01954')),
      2020:pick(E,'CodeBERT','加上解码器并微调，从函数生成说明文字。','Fine-tune with a decoder to write documentation for a function.',paper('2002.08155'),{via:true}),
      2021:pick(E,'CodeT5','读函数和变量名，生成一句摘要。','Summarize a function using its identifiers and implementation.',paper('2109.00859')),
      2022:pick(E,'UniXcoder','用同一个模型为不同编程语言的函数写摘要。','Summarize functions across programming languages with one model.',paper('2203.03850')),
      2023:pick(E,'CodeT5+','给一批函数补文档。用代码摘要任务微调，逐段生成说明。','Fine-tune for code summaries to document a collection of functions.',paper('2305.07922')),
      2024:pick(M,'Copilot Chat','选中代码，用 /explain 查看解释。','Select code and ask for an explanation with /explain.',{demo:'https://github.blog/changelog/2024-01-30-code-faster-and-better-with-github-copilots-new-features-in-visual-studio/'}),
      2025:pick(M,'Codex','在 Ask 模式中询问某个交互如何实现。','Use Ask mode to trace an interaction through the repository.',{demo:'https://openai.com/index/introducing-codex/'}),
      2026:compare(M,'Gemini 4','点击「矢量与三维」后，哪些箭头会消失？','Which arrows disappear in the Vector / 3D view?',[
        ['neon','追踪一次点击','Trace a click'],
        ['astra','解释跨文件调用','Trace calls'],
        ['qwen','梳理项目结构','Map a project'],
        ['copilot','解释选中代码','Explain a block'],
        ['deepseek','概括筛选规则','Describe filters']
      ],{})
    });
    route('code-image',{Pre:classic('Canvas 2D','用 Canvas 2D 的 putImageData 把代码算出的像素颜色写到画布。','Write pixel colors calculated in code to a Canvas 2D bitmap with putImageData.','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/putImageData',{via:true})});
    route('text-image',{
      Pre:classic('FreeType','FreeType 读取字体，按字号把每个字形光栅化成像素。','FreeType rasterizes each glyph at the requested size into a bitmap.','https://freetype.org/freetype2/docs/tutorial/step1.html'),
      2015:pick(E,'alignDRAW','输入“红色巴士”，观察颜色和大轮廓。分辨率还很低。','Ask for a red bus and look for its color and silhouette at low resolution.',paper('1511.02793')),
      2016:pick(E,'GAN-CLS','描述鸟的翅膀和腹部颜色，模型在鸟类、花卉上做了实验。','Describe wing and belly colors. The study used birds and flowers.',paper('1605.05396')),
      2017:pick(E,'StackGAN++','先画出鸟的大轮廓，再分级提高分辨率。','Build a bird from a rough outline at progressively higher resolutions.',paper('1710.10916')),
      2018:pick(E,'AttnGAN','观察词语怎样对应局部。用 CUB 鸟类模型，分别改羽毛和鸟喙的颜色。','Use the CUB bird model to test how words affect individual parts such as beaks.',
        {...code('taoxugit/AttnGAN'),...paper('1711.10485')}),
      2019:pick(E,'DM-GAN','图像初稿生成后，再读描述里的词，补上喙和羽毛的细节。','Revisit the prompt after a first draft to refine the beak and feathers.',paper('1904.01310')),
      2020:pick(E,'DF-GAN','在一个生成阶段里，把文字特征多次加入图像。','Inject the description repeatedly within a single generation stage.',paper('2008.05865')),
      2021:pick(E,'DALL·E','把两种熟悉的东西组合起来，例如一把牛油果形的椅子。','Combine familiar objects, such as an avocado and an armchair.',paper('2102.12092')),
      2022:pick(E,'DALL·E 2','描述一间卧室，比较同一句话生成的不同陈设。','Describe a bedroom and compare arrangements from one prompt.',paper('2204.06125')),
      2023:pick(E,'DALL·E 3','当时适合按长描述安排多个物件。对照提示词检查位置和数量。原 API 已下线。','A 2023 pick for detailed prompts with several objects. Its API has since retired.',
        {release:'https://openai.com/index/dall-e-3/',status:'https://developers.openai.com/api/docs/models/dall-e-3'}),
      2024:pick(E,'SD3','生成带短标题的海报，逐字核对拼写。','Generate a poster with a short title and check the spelling.',paper('2403.03206')),
      2025:pick(M,'GPT-4o','连续对话修改海报，例如保留构图，只换背景色。','Revise a poster in conversation. Keep the layout and change the background.',{demo:'https://openai.com/index/introducing-4o-image-generation/'}),
      2026:compare(M,'GPT Image 2.6','做一张展览海报，看看标题、建筑和底纹分别用什么生成。','For an exhibition poster, choose a tool for the type, building or pattern.',[
        ['gpt','密集文字与版式','Poster typography'],
        ['nano','搜索建筑实景参考','Visual search'],
        ['mj','横向连续纹样','Repeating friezes']
      ],{bench:'https://artificialanalysis.ai/embed/text-to-image-leaderboard/leaderboard/text-to-image'})
    });
    route('image-text',{
      2015:pick(E,'Faster R-CNN','先找可能有物体的位置，再给每个框标上类别。','Propose regions and attach a class name to each detection.',paper('1506.01497')),
      2016:pick(E,'YOLOv2','一次看完整张画面，定位物体并读出类别。','Locate objects and name their classes in one pass.',paper('1612.08242')),
      2017:pick(E,'RetinaNet','在密集检测中，让训练更关注不容易判断的物体。','Train a dense detector to focus on difficult examples.',paper('1708.02002')),
      2018:pick(M,'YOLOv3','实时识别画面里的常见物体。检测框给出位置，这里取类别名称。','For real-time detection, read the class labels attached to the boxes.',
        {weights:'https://pjreddie.com/darknet/yolo/',...paper('1804.02767')}),
      2019:pick(M,'CenterNet','先找每个物体的中心点，再读类别和大小。','Find each object center and read the category and size.',paper('1904.07850')),
      2020:pick(M,'DETR','让模型直接输出一组物体框和类别。','Predict a set of boxes and categories directly.',paper('2005.12872')),
      2021:pick(M,'YOLOX','用无锚框检测器找出街景中的行人和车辆。','Detect pedestrians and vehicles without predefined anchor boxes.',paper('2107.08430')),
      2022:pick(M,'YOLOv7','实时读出多个物体的类别和位置。','Read object classes and positions in real time.',paper('2207.02696')),
      2023:pick(M,'RT-DETR','在 GPU 上实时识别多个物体。直接输出检测框和类别，省去候选框去重。','For real-time GPU detection, get boxes and labels without a separate suppression step.',
        {...code('lyuwenyu/RT-DETR'),...paper('2304.08069')}),
      2024:pick(M,'YOLOv10','直接输出类别和位置，省去重复框筛选。','Predict class labels and boxes without a separate suppression step.',paper('2405.14458')),
      2025:pick(M,'YOLOv12','用带注意力机制的实时检测器读出物体名称。','Read labels from an attention-based real-time detector.',paper('2502.12524')),
      2026:pick(M,'YOLO26','本地实时识别选轻量的 YOLO26n。读取框旁的类别名称，速度优先时可关掉 NMS。','Use YOLO26n on a local CPU for class labels. Its end-to-end head can skip NMS.',
        {guide:'https://docs.ultralytics.com/models/yolo26'},{full:'YOLO26n'})
    });
    route('text-video',{
      2016:pick(E,'Sync-DRAW','用短句控制数字的移动方向，输出低分辨率动画。','Use a short caption to direct moving digits in a low-resolution animation.',paper('1611.10314v1')),
      2017:pick(E,'VAE + GAN','先安排背景和物体位置，再让描述中的动作发生。','Lay out the scene, then generate the action in the caption.',paper('1710.00421'),{full:'Video Generation from Text · Li et al.'}),
      2018:pick(E,'TGANs-C','用一句话指定主体和动作，观察短片是否对应。研究演示只适合简单运动。','Study short clips of simple motion conditioned on a caption.',paper('1804.08264')),
      2019:pick(E,'TFGAN','用短句指定主体和简单动作，观察连续几帧的变化。','Describe a subject and a simple action, then compare consecutive frames.',{demo:'https://ijcai.org/proceedings/2019/276'},{full:'TFGAN · Balaji et al.'}),
      2021:pick(E,'NÜWA','从文字生成一段短视频，留意主体在前后帧的变化。','Generate a short clip and compare its subject across frames.',paper('2111.12417')),
      2022:pick(E,'Make-A-Video','让画面里的物体开始移动，检查动作和提示词是否一致。','Compare the generated movement with the caption.',paper('2209.14792')),
      2023:pick(E,'VideoCrafter1','想在本地试文生视频，选开源的 1024 × 576 模型，先做单个镜头。','For a local text-to-video test, start with one shot in the 1024 × 576 model.',
        {...code('AILab-CVC/VideoCrafter'),...paper('2310.19512')}),
      2024:pick(E,'CogVideoX','把主体、动作和镜头分别写清楚，检查动作是否完整。','Describe subject, action and camera, then check that the action completes.',paper('2408.06072')),
      2025:pick(E,'Seedance 1.0','在同一提示中写两个镜头，观察切镜后人物能否保持一致。','Describe two shots and check the character after the cut.',paper('2506.09113')),
      2026:compare(E,null,'用 Genie 4 实时控制画面。','Make a clip or steer live in Genie 4.',[
        ['hi','5–16 秒 · 4K','5–16 s · 4K'],
        ['seed','单次最长 30 秒','Up to 30 s'],
        ['mini','4–15 秒 · 2K','4–15 s · 2K'],
        ['muse','有声短片续镜','Extend clips'],
        ['genie','实时 · 文字与动作','Live control']
      ],{bench:'https://arena.ai/leaderboard/video/text-to-video',genieReport:'https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/'},{page:'world-model-tracks'})
    });
    route('video-text',{
      2015:pick(E,'S2VT','把几秒钟的短片概括成一句话。','Describe a short clip in one sentence.',paper('1505.00487')),
      2016:pick(E,lang==='en'?'LSTM attention':'LSTM 注意力','按要写的词，选择视频里的相关线索。','Attend to relevant video features while generating each word.',paper('1612.00234'),{full:'Multi-Faceted Attention · Long et al.'}),
      2017:pick(E,'DenseCap','找出视频里的多个事件，分别标出时间并写一句描述。','Locate several events in a video and caption each time interval.',paper('1705.00754')),
      2018:pick(E,'DenseCap','按事件切分视频，再给每段写一句描述。这里用 Salesforce 的 Masked Transformer。','Use the Salesforce Masked Transformer to locate events and describe each segment.',
        {...code('salesforce/densecap'),...paper('1804.00819')},{full:'DenseCap · Masked Transformer'}),
      2019:pick(E,'SDVC','按事件先后写描述，把前一段的信息带到下一段。','Caption consecutive events using the preceding event as context.',paper('1904.03870')),
      2020:pick(E,'MART','给多个片段写一段连贯的说明，减少句子之间的重复。','Use memory to write a coherent paragraph about several events.',paper('2005.05402')),
      2021:pick(E,'PDVC','同时预测事件的起止时间和文字说明。','Predict each event interval and its caption together.',paper('2108.07781')),
      2022:pick(E,'MV-GPT','利用画面和语音转写，为短片生成说明。','Use video and transcribed speech to generate a caption.',paper('2201.08264'),{via:true}),
      2023:pick(E,'Vid2Seq','给长视频做章节索引。一次生成多个事件的起止时间和描述。','Generate start times, end times and captions together for events in a long clip.',paper('2302.14115')),
      2024:pick(E,'Gemini 1.5','向长视频提问，定位某个动作出现的时间。','Ask about an event in a long video and locate it in time.',paper('2403.05530')),
      2025:pick(E,'Qwen2.5-VL','查一个动作从哪一秒开始，再回到原片确认。','Find when an action begins and verify the time against the footage.',paper('2502.13923')),
      2026:pick(M,'Gemini 4','在长片里找特定动作。让它列出时间码和镜头描述，回原片核对剪辑点。','Find a specific action in a long film. Request timestamps, then verify cuts in the footage.',
        {guide:'https://ai.google.dev/gemini-api/docs/video-understanding',report:'https://deepmind.google/models/model-cards/gemini-4-neon/'},{full:'Gemini 4 Neon'})
    });
    route('image-video',{
      2015:pick(E,lang==='en'?'RNN views':'RNN 换视角','给定一张椅子或人脸照片和旋转指令，逐步预测从其他角度看到的图像。','Start with a chair or face photo and rotation commands. Predict a sequence of new views.',{paper:'https://papers.nips.cc/paper_files/paper/2015/hash/109a0ca3bc27f3e96597370d5c8cf03d-Abstract.html'},{via:true,full:'Recurrent View Synthesis · Yang et al.'}),
      Pre:classic('FFmpeg image2','给连续图片编号，用 FFmpeg 的 image2 指定帧率，编码成视频。','Number the images, set the frame rate in the FFmpeg image2 demuxer, then encode the sequence.','https://ffmpeg.org/ffmpeg-formats.html#image2-1',{via:true}),
      2016:pick(E,'VGAN','给一张照片，推测接下来约一秒里哪些地方会动。','Predict about a second of motion from a still.',paper('1609.02612')),
      2017:pick(E,lang==='en'?'Predict motion':'预测变换','从静帧预测连续的图像变换，用这些变换生成短片。','Predict a sequence of transformations from a still and apply them to make a clip.',paper('1706.04124'),{full:'Transformation Generation · Chen et al.'}),
      2018:pick(E,'MD-GAN','从一张天空照片预测云的变化，做固定机位的延时片段。','Use a single sky photo to predict cloud motion in a fixed-camera time lapse.',
        {...code('weixiong-ur/mdgan'),...paper('1709.07592')}),
      2019:pick(E,'FOMM','给一张人像和一段驱动视频，把转头、眨眼的动作移到照片上。','Animate a portrait using head motion and blinks from a driving clip.',{demo:'https://papers.nips.cc/paper/2019/hash/31c0b36aef265d9221af80872ceb62f9-Abstract.html'},{via:true}),
      2020:pick(E,'Eulerian','让静态照片里的水流或烟雾做循环运动。','Loop flowing water or smoke in a still photograph.',paper('2011.15128')),
      2022:pick(E,'Make-A-Video','给一张静帧，想象画面里的物体接下来怎样移动。','Animate a still image by predicting plausible motion.',{demo:'https://makeavideo.studio/'}),
      2023:pick(E,'SVD-XT','让静帧动起来。XT 版从首图生成 25 帧，原版不能靠文字指定动作。','Animate a still into 25 frames. The original XT model has no text control.',
        {weights:'https://huggingface.co/stabilityai/stable-video-diffusion-img2vid-xt',...paper('2311.15127')},{full:'Stable Video Diffusion XT'}),
      2024:pick(E,'ConsistI2V','用首帧锁定场景外观，再用提示词描述运动。','Condition on the first frame and a motion prompt.',paper('2402.04324'),{via:true}),
      2025:pick(E,'Seedance 1.0','给起始画面，观察人物运动时服装和背景是否稳定。','Use a starting image and check the costume and background as the subject moves.',paper('2506.09113')),
      2026:compare(E,null,'前四款生成短片。LingBot 2 可按键转向。','Use LingBot 2 to steer in real time.',[
        ['hi','最多 10 张参考图','Up to 10 images'],
        ['kling','先试运镜草稿','Camera draft'],
        ['seed','首尾图衔接','Start & end'],
        ['mini','可单独指定尾帧','End frame'],
        ['lingbot','实时 · 按键转向','Live steering']
      ],{bench:'https://artificialanalysis.ai/video/leaderboard/image-to-video',...paper('2607.07534','lingbotPaper')},{page:'lingbot'})
    });
    route('video-image',{common:classic(lang==='en'?'VLC Snapshot':'VLC 快照','在 VLC 里暂停视频，点「快照」把这一帧保存成图片。','Pause in VLC and take a snapshot to save the displayed frame.','https://docs.videolan.me/vlc-user/en/support/faq/vlcmediaplayer.html',{page:'hall-frames'})});
    route('audio-video',{
      Pre:classic('showwaves','用 FFmpeg 的 showwaves 滤镜指定颜色和画幅，把录音画成随时间滚动的波形。','Choose a color and frame size in FFmpeg’s showwaves filter to animate an audio waveform.','https://ffmpeg.org/ffmpeg-filters.html#showwaves',{via:true}),
      2017:pick(E,'Speech2Vid','给几张同一个人的照片和语音，让嘴形跟上说话。','Use reference portraits to synthesize a face speaking the input audio.',paper('1705.02966'),{via:true}),
      2018:pick(E,'Temporal GAN','给一张正面头像配语音，观察嘴形和眨眼。这是早期人脸动画实验。','Animate the lips and eyes of a frontal portrait from speech in this research demo.',
        paper('1805.09313'),{via:true}),
      2019:pick(E,'Voice Puppetry','用新的口播录音驱动特定人物的脸。','Use speech to drive a performer in Neural Voice Puppetry.',paper('1912.05566'),{via:true}),
      2020:pick(E,'Wav2Lip','给原片换一句对白，再按录音修改嘴形。','Match the lips in an existing clip to replacement dialogue.',paper('2008.10010'),{via:true}),
      2021:pick(E,'Audio2Head','用录音让照片里的人跟着语调点头。','Animate head motion in a portrait from speech.',paper('2107.09293'),{via:true}),
      2022:pick(E,'StyleHEAT','让一张人像跟随声音做面部动作。','Drive a portrait with facial movements inferred from speech.',paper('2203.04036'),{via:true}),
      2023:pick(E,'SadTalker','用一张人像和口播录音驱动嘴形、表情和头部动作。','Drive lips, expression and head motion from a portrait and a voice recording.',
        {...code('OpenTalker/SadTalker'),...paper('2211.12194')},{via:true}),
      2024:pick(E,'EMO','给一张人像与一段录音，让人像说话或唱歌。','Animate a portrait with speech or singing.',paper('2402.17485'),{via:true}),
      2025:pick(E,'OmniHuman-1','参考全身照片，让肢体动作也跟随声音。','Use a full-body photo to extend audio-driven motion beyond the face.',paper('2502.01061'),{via:true}),
      2026:pick(E,'LiveAvatar','用人像和连续语音做长时间口播。复现实时报速需要多张高端显卡。','Stream a talking portrait from speech. Real-time performance requires multiple high-end GPUs.',
        code('Alibaba-Quark/LiveAvatar'),{full:'LiveAvatar 1.1',via:true})
    });
    route('video-audio',{
      Pre:classic('FFmpeg','用 FFmpeg 的 -vn 排除视频流，再用 -c:a copy 直接复制已有音轨。','Exclude the video stream with FFmpeg -vn and copy the existing audio with -c:a copy.','https://ffmpeg.org/ffmpeg.html#Streamcopy'),
      2015:pick(E,lang==='en'?'Impact sound':'敲击拟音','看鼓槌敲击或刮擦物体，预测声音特征，再用声音样本合成拟音。','Predict audio features from a drumstick hitting or scraping a surface. Synthesize the sound from samples.',paper('1512.08512'),{via:true,full:'Visually Indicated Sounds · Owens et al.'}),
      2017:pick(E,'Visual to Sound','看没有声音的画面，预测水流等环境音。','Generate ambient sound such as running water from silent video.',paper('1712.01393')),
      2018:pick(E,'Visual to Sound','给无声短片配环境声。先试水流、乐器等画面里能看见声源的场景。','Start with a clip that shows the sound source, such as running water or an instrument.',
        {paper:'https://research.adobe.com/publication/visual-to-sound-generating-natural-sound-for-videos-in-the-wild/'}),
      2020:pick(E,'AutoFoley','按视频里可识别的动作类别生成拟音。','Generate Foley for a limited set of visible events.',paper('2002.10981')),
      2021:pick(E,'SpecVQGAN','根据画面预测声音频谱，再还原声音。','Generate a spectrogram from video and turn it into sound.',paper('2110.08791')),
      2022:pick(E,'VarietySound','另给参考音频，控制拟音的音色。','Condition the sound of a visible event on a reference recording.',paper('2211.10666'),{via:true}),
      2023:pick(E,'Diff-Foley','按画面里的动作生成音效。用脚落地的瞬间检查声画是否同步。','Generate effects from a silent clip. Check timing against visible footfalls.',paper('2306.17203')),
      2024:pick(E,'MMAudio','让生成的音效对齐画面里的撞击时间。','Synchronize generated sound with visible impacts.',paper('2412.15322')),
      2025:pick(E,'Hunyuan Foley','用 HunyuanVideo-Foley 给无声短片配同步环境音。','Add synchronized ambience to silent footage with HunyuanVideo-Foley.',paper('2508.16930')),
      2026:compare(E,'Seed Audio','给无声的街景配音，看看脚步声能否对上行人的落脚点。','Add sound to a silent street scene. Do the footsteps match each step?',[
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
      2024:pick(E,'L4GM','从单段物件视频生成其他视角，再重建动态高斯。','Generate extra views from an object video and reconstruct dynamic Gaussians.',paper('2406.10324'),{via:true}),
      2025:pick(E,'4DGT','给一段带机位信息的视频，预测随时间变化的高斯。','Predict time-varying Gaussians from a video with camera poses.',paper('2506.08015'),{via:true}),
      2026:compare(E,'Gracia','Gracia 用多机位同步拍摄。单机位可看 TracksTo4DGS 的实验。','Gracia uses a camera rig. TracksTo4DGS tests a single video.',[
        ['gracia','多机位重建','Camera rig'],
        ['freetime','大幅动作','Fast motion'],
        ['tracks','单机位','One view']
      ],{},{via:true})
    });
    route('image-dynamic',{
      2023:pick(E,'DG4D','从一张物件照片生成静态高斯和一段参考视频，再按视频里的动作让高斯变形。','Build static Gaussians and generate a guide video from an object photo. Fit their motion to the video.',
        {...paper('2312.17142'),...code('jiawei-ren/dreamgaussian4d')},{via:true,full:'DreamGaussian4D'}),
      2024:pick(E,'Disco4D','从单张人像建出身体和衣物的高斯表示，再用姿态驱动。','Build body and clothing Gaussians from a portrait and animate them with poses.',paper('2409.17280'),{via:true}),
      2025:pick(E,'DLA','从一张人物照片补全不同视角，再生成能用姿态驱动的高斯角色。','Dream, Lift, Animate generates additional views, then a pose-driven Gaussian avatar.',paper('2507.15979'),{via:true}),
      2026:pick(E,'TESLA','给一张玩具照片，再写一句“让它原地跳两下”。这个研究演示直接生成能换角度看的动态高斯。','Pair a toy photo with “jump twice in place.” This research model generates a moving object you can view from other angles.',
        {demo:'https://weiqi-zhang.github.io/TESLA/',...code('weiqi-zhang/TESLA')},{via:true})
    });
    route('text-dynamic',{
      2023:pick(E,'AYG','用 Align Your Gaussians 先优化静态物件，再按描述生成运动。','Align Your Gaussians optimizes a static object, then its motion from a caption.',paper('2312.13763'),{via:true}),
      2025:pick(E,'STP4D','在不同时间和视角检查动作与提示词是否一致。','Optimize prompt alignment across time and viewpoints.',paper('2504.18318'),{via:true}),
      2026:pick(E,'4DHumanDiff','写下人物外形和动作，例如“穿红衣的舞者转一圈”。这项研究专门生成人体。','Describe a person and an action, such as a dancer in red turning around. This study is limited to humans.',
        paper('2607.27634'))
    });
    route('field-dynamic',{
      2024:pick(E,'Gaussians2Life','给静态三维高斯描述一个动作，用生成视频里的轨迹驱动形体。','Describe an action and transfer motion from generated video into static Gaussians.',paper('2411.19233'),{via:true}),
      2026:pick(E,'Gaussians2Life','选中静态 3DGS 里的雕像，描述转头动作。先生成参考视频，再把运动轨迹转到三维高斯上。','Describe a head turn for a statue in a static 3D splat. Transfer motion from a generated guide video to the Gaussians.',
        {demo:'https://wimmerth.github.io/gaussians2life.html'},{via:true})
    });
    if(+year>=2023){
      route('dynamic-video',{common:plain('按已有机位和时间线渲染，导出一段普通视频。观众看到的是选好的镜头。','Render the existing camera and timeline to a video. The viewer sees the chosen shot.')});
      route('dynamic-image',{common:plain('暂停动作，选定视角，把当前画面保存为一张图片。','Pause the action, choose a view and save a still image.')});
      route('dynamic-cloud',{common:plain('选一个时刻，提取高斯中心的三维坐标。得到的点不一定都落在物体表面。','Select a time and extract the Gaussian centers as points. They need not lie on the physical surface.',{via:true})});
      route('dynamic-field',{
        2023:plain('固定时间，计算这一刻每个高斯的位置、形状和颜色，得到一组静态三维高斯。','Evaluate the positions, shapes and colors at one time to obtain static 3D Gaussians.',{via:true}),
        2026:plain('用 4D-GS 的逐帧导出脚本保存静态 3DGS。还能绕着看这一刻，动作停住了。','Export a time slice as a static 3D splat with the 4D-GS script. You can orbit the frozen moment.')
      });
    }
    route('text-field',{
      2021:pick(E,'Dream Fields','让辐射场从不同角度渲染，用文字与图像的匹配程度调整形体。','Optimize a radiance field by comparing rendered views with a caption.',paper('2112.01455'),{via:true}),
      2022:pick(E,'DreamFusion','用文生图模型从多个角度反复指导辐射场的形状。','Use a text-to-image model to guide a radiance field across views.',paper('2209.14988'),{via:true}),
      2023:pick(E,'Shap-E','用一句话生成单个物件。选择 NeRF 渲染分支，从新机位看模型。','Generate an object from a prompt. Choose the NeRF renderer to view it from new angles.',
        {...code('openai/shap-e'),...paper('2305.02463')}),
      2024:pick(E,'LGM','先用文字生成多视图，再重建三维高斯。','Synthesize multiple views from text and reconstruct a Gaussian object.',paper('2402.05054'),{via:true}),
      2025:pick(E,'Marble','描述一个空间，生成场景后导出三维高斯。','Describe a space and export a Gaussian splat of the generated scene.',{demo:'https://worldlabs.ai/blog/marble-world-model'},{via:true}),
      2026:compare(E,'Atlas','用 Atlas 先生成庭院首图，再补机位、深度和其他视角，导出三维高斯。','Generate a courtyard image in Atlas. Add views, camera poses and depth, then export a 3D splat.',[
        ['atlas','多视图合成场景','Scene from views'],
        ['aholoWorld','室内空间','Indoor scene'],
        ['tripoGS','先生成物件图','Via an object image']
      ],{atlasExport:'https://docs.atlas.worldlabs.ai/scene-to-splats',tripoImage:'https://developers.tripo3d.ai/en/docs/generation-text-to-image'},{via:true})
    });
    route('text-cloud',{
      2018:pick(E,'Text2Shape','输入桌椅的形状和颜色，得到彩色体素。主要验证了这两类家具。','Describe a chair or table to generate colored voxels. The study focused on those two categories.',
        {demo:'https://svl.stanford.edu/projects/text2shape/'}),
      2021:pick(E,'CLIP-Forge','用一句话生成训练类别里的体素形状。','Generate a voxel shape in one of the learned categories.',paper('2110.02624')),
      2022:pick(E,'Point-E','先按文字生成参考图，再估计一组带颜色的三维点。','Sample a reference image from text, then a colored point cloud.',paper('2212.08751'),{via:true}),
      2023:pick(E,'XCube','按提示词生成物体，从粗到细逐层补充稀疏体素。适合研究形体细节。','Generate an object as a hierarchy of sparse voxels, refining coarse shapes into fine details.',
        {demo:'https://research.nvidia.com/labs/toronto-ai/xcube/',...paper('2312.03806')}),
      2026:compare(E,'DVD','描述一把椅子。DVD 和 XCube 预测哪些小格被占用，Point-E 的纯文字模型直接生成彩色点。','Describe a chair. DVD and XCube predict occupied cells. The text-only Point-E model generates colored points.',[
        ['dvd','生成稀疏体素','Sparse voxels'],
        ['xcube','逐层细化体素','Refine voxels'],
        ['pointE','简单物体的彩色点云','Colored points']
      ],paper('2605.07971','dvdPaper'))
    });
    route('text-mesh',{
      2022:pick(E,'Magic3D','按文字优化粗略的密度场，再提取并细化网格。','Optimize a coarse density field, extract a mesh and refine it.',paper('2211.10440'),{via:true}),
      2023:pick(E,'Text2Room','描述一间室内空间。逐个视角补图、估深度，拼成有贴图的房间网格。','Describe an interior. Fill in new views, estimate depth and fuse them into a textured room mesh.',
        {...code('lukasHoel/text2room'),...paper('2303.11989')},{via:true}),
      2024:pick(E,'Hunyuan3D','先画出物体，再合成多个角度用于网格重建。','Generate an object image and additional views before mesh reconstruction.',paper('2411.02293'),{via:true}),
      2025:pick(E,'Marble','用文字搭建可漫游的环境，再导出场景网格。','Build an explorable environment from text and export the scene mesh.',{demo:'https://worldlabs.ai/blog/marble-world-model'},{via:true}),
      2026:compare(E,'Tripo','描述同一把椅子，比轮廓、面数和材质。建筑参数建模见 P49。','Compare a chair’s shape and materials.',[
        ['tripo','高面数几何细节','Fine detail'],
        ['meshyT','先做白模再贴图','Shape first'],
        ['hy','金属度与粗糙度','PBR maps'],
        ['aholo','文字配合参考图','Add a reference']
      ],{},modelExample)
    });
    route('image-mesh',{
      2015:pick(E,lang==='en'?'Template fit':'模板拟合','从椅子等已学习类别的照片拟合三维模板。','Fit a category-specific 3D template to a photo, for example a chair.',paper('1411.6069'),{via:true,full:'Category-Specific Reconstruction · Kar et al.'}),
      2017:pick(E,'NMR','用轮廓训练神经渲染器，从一张照片推断三角网格。','Learn single-view mesh reconstruction with silhouette supervision and a neural renderer.',paper('1711.07566')),
      2018:pick(E,'Pixel2Mesh','单张物件照片就能试。从椭球网格逐步拉出轮廓，背面靠推测。','Deform an ellipsoid into a mesh from one photo. The occluded side is inferred.',paper('1804.01654')),
      2019:pick(E,'Mesh R-CNN','在一张图里逐个找出物体，分别预测网格。','Detect objects in a photo and predict one mesh per instance.',paper('1906.02739')),
      2020:pick(E,'PIFuHD','从单张人体照片估计表面，再提取带衣褶的网格。','Estimate a clothed human surface and extract a mesh with garment folds.',paper('2004.00452'),{via:true}),
      2021:pick(E,'MCMR','从一个类别模板开始，调整形状并估计贴图。','Deform a category template and predict texture from a photo.',paper('2110.11256')),
      2022:pick(E,'GenMesh','先估计物体表面的点，再构建网格。','Predict surface points before building a mesh.',paper('2208.02676'),{via:true}),
      2023:pick(E,'One-2-3-45','单图快速出白模。先猜物件的其他视角，再重建三角网格。','For a quick blockout, synthesize extra views from one photo and reconstruct a mesh.',
        {...code('One-2-3-45/One-2-3-45'),...paper('2306.16928')},{via:true}),
      2024:pick(E,'TripoSR','从单张物体照快速出网格，转到背面检查。','Build a quick object mesh from one photo and inspect the back.',paper('2403.02151')),
      2025:pick(E,'Hunyuan3D 2','先生成白模，再按参考图制作贴图。','Generate a bare mesh, then texture it from the reference.',paper('2501.12202')),
      2026:compare(E,'Tripo','Tripo 做单个物件，Martel 能从照片生成整条街的网格。','Tripo models objects. Martel can model a whole street.',[
        ['tripo','单图还原形体','One view'],
        ['martel','场景网格 · 研究','Scene mesh demo'],
        ['meshyI','可同时输出低模','Low-poly copy'],
        ['hy','UV 与 8K 贴图','UVs & 8K'],
        ['aholo','多张图还原物件','Multiview input']
      ],{bench:'https://www.benchmark.ai/image-to-3d',geometry:'https://www.top3d.ai/leaderboard?type=geometry'},{page:'feedforward-3d'})
    });
    route('image-cloud',{
      2016:pick(E,'3D-R2N2','输入一张或多张物件照片，预测哪些小方格里有物体。','Predict occupied voxels from one or more object photos.',paper('1604.00449')),
      2017:pick(E,'PSGN','用点集表示单张照片里物件的完整形状。','Predict the complete surface of an object as a point set.',paper('1612.00603')),
      2018:pick(E,'Matryoshka','把物件分成嵌套的薄层，从一张图重建高分辨率体素。','Use nested shape layers to predict the high-resolution voxel occupancy of an object.',paper('1804.10975')),
      2019:pick(E,'Pix2Vox','把每个视角的体素预测合成同一个形体。','Fuse voxel predictions from individual views.',paper('1901.11153')),
      2020:pick(E,'Pix2Vox++','混合不同尺度的特征，改善多视角体素重建。','Fuse features across scales for multi-view voxel reconstruction.',paper('2006.12250')),
      2022:pick(E,'Point-E','从一张物件参考图生成稀疏彩色点云。','Generate a sparse colored point cloud from an object image.',paper('2212.08751')),
      2023:pick(E,'PC²','用照片里的局部特征引导点云去噪，补出整件物体。背面仍须核对。','Guide point-cloud diffusion with local image features. Verify the inferred back of the object.',
        {...code('lukemelas/projection-conditioned-point-cloud-diffusion'),...paper('2302.10668')}),
      2024:pick(E,'MoGe','从单图恢复可见表面的三维点，尺度仍需确认。','Recover visible 3D points from a single image, then verify scale.',paper('2410.19115')),
      2025:pick(E,'MoGe-2','估计可见表面的公制坐标，用已知尺寸复核。','Estimate metric coordinates for visible surfaces and check a known dimension.',paper('2507.02546')),
      2026:compare(E,'MoGe-3','MoGe-3 估计照片里每个可见位置的三维坐标。DVD 预测完整物件的体素，看不见的背面靠推测。','MoGe-3 estimates 3D points on visible surfaces. DVD predicts a voxel shape for an object, including its unseen back.',[
        ['moge','单张照片估计点云','Photo to points'],
        ['omni','全景和鱼眼点云','Wide-angle views'],
        ['dvd','单个物件的体素','Object voxels']
      ],{...paper('2607.17967'),...paper('2609.09394','omniPaper')})
    });
    route('image-field',{
      2020:pick(E,'pixelNeRF','从一张或少量照片估计辐射场，未拍到的区域靠预测。','Infer a radiance field from one or a few views. Unseen regions are inferred.',paper('2012.02190')),
      2022:pick(E,'SinNeRF','从一张照片构造辅助监督，再为这个场景拟合辐射场。','Construct supervision from a single photo to fit a scene-specific radiance field.',paper('2204.00928'),{via:true}),
      2023:pick(E,'DreamGaussian','单图生成物体时，保留第一阶段的三维高斯，可以直接换视角渲染。','Keep the first-stage Gaussian representation of an object to render new views.',
        {...code('dreamgaussian/dreamgaussian'),...paper('2309.16653')}),
      2024:pick(E,'TRELLIS','用一张物件照生成三维表示，选择高斯输出。','Generate an object from a photo and select the Gaussian output.',paper('2412.01506')),
      2025:pick(E,'SHARP','从单图生成三维高斯，适合在原机位附近看视差。','Predict 3D Gaussians for viewpoints near the original camera.',paper('2512.10685')),
      2026:compare(E,'SHARP','用 SHARP 转换单张照片，移动机位看视差。','Use SHARP to see parallax from one photo.',[
        ['sharp','单图近景视差','Parallax'],
        ['atlas','补视角再建场景','Add views first'],
        ['martel','场景高斯 · 研究','Scene research'],
        ['tripoGS','单物件 .splat','Object to .splat'],
        ['tripoSplat','调整高斯数量','Set splat count'],
        ['aholoWorld','室内场景','Indoor scene']
      ],{atlasExport:'https://docs.atlas.worldlabs.ai/scene-to-splats',...paper('2605.16355','splatPaper')})
    });
    route('mesh-video',{Pre:classic('Maya Batch','在 Maya 里设置相机关键帧和帧段，用 Batch Render 渲染序列帧，再合成视频。','Animate the camera in Maya, choose a frame range, then use Batch Render and encode the resulting frames.','https://download.autodesk.com/global/docs/maya2014/en_us/files/Vari_Batch_render_a_still_or_animation.htm',{via:true})});
    route('video-cloud',{
      Pre:classic(lang==='en'?'PhotoScan · Photogrammetry':'Agisoft PhotoScan · 摄影测量','摄影测量（Photogrammetry）需要从不同角度拍到同一位置。Agisoft PhotoScan 先匹配照片或视频帧，解算机位，再做稠密匹配得到点云。','Photogrammetry in Agisoft PhotoScan. Match overlapping photos or video frames, solve camera poses, then use dense matching to build a point cloud.','https://www.agisoft.com/pdf/photoscan-pro_1_2_en.pdf',{via:true}),
      2018:pick(E,'MVSNet','先标定机位。多张照片估出深度图，再融合成点云，适合静止建筑。','For a static building, estimate depth maps from calibrated views and fuse them into points.',
        {...code('YoYo000/MVSNet'),...paper('1804.02505')},{via:true}),
      2019:pick(E,'CasMVSNet','给出相机位置，逐级细化深度图，再融合成点云。','Refine depth maps from calibrated views and fuse them into a cloud.',paper('1912.06378'),{via:true}),
      2020:pick(E,'PatchmatchNet','从相邻机位匹配像素，估深度后再合并。','Match pixels in neighboring calibrated views, then fuse depth estimates.',paper('2012.01411'),{via:true}),
      2021:pick(E,'NeuralRecon','输入带机位信息的视频，逐段更新三维体素。','Update a voxel distance field from posed video frames.',paper('2104.00681'),{via:true}),
      2022:pick(E,'SimpleRecon','从标好机位的多张照片估深度，再融合成体素。','Fuse estimated depth from known camera poses into a voxel grid.',paper('2208.14743'),{via:true}),
      2023:pick(E,'DUSt3R','两张未标定的照片就能估计三维点。多张照片还需全局对齐。','Predict points from two uncalibrated views. Align larger sets globally.',
        {...code('naver/dust3r'),paper:'https://arxiv.org/abs/2312.14132v1'},{page:'photogrammetry-limit'}),
      2024:pick(E,'MASt3R','找出两张照片里的对应点，多张照片还要全局对齐。','Match image pairs in 3D. Align the results across views.',paper('2406.09756')),
      2025:pick(E,'VGGT','用一组照片一起估计机位、深度和三维点。','Estimate camera poses, depth and points from a photo set.',paper('2503.11651')),
      2026:pick(E,'Pi4','输入绕拍视频，同时估计机位、三维点和运动。用已知尺寸复核尺度。','Recover poses, 3D points and motion from a camera pass. Check scale against a known dimension.',
        {...code('yyfz/Pi4'),...paper('2611.23144')},{page:'photogrammetry-limit'})
    });
    route('video-field',{
      2020:pick(E,'NeRF','围绕静物拍一圈，先求机位，再拟合能从新角度看的辐射场。','Estimate camera poses around a static subject, then fit a radiance field for novel views.',paper('2003.08934'),{via:true}),
      2021:pick(E,'mip-NeRF','用标定过的多视图重建场景，减少缩放时的锯齿。','Fit calibrated views at multiple scales to reduce aliasing.',paper('2103.13415'),{via:true}),
      2022:pick(E,'Instant-NGP','用已知机位的照片训练辐射场，多分辨率网格让拟合更快。','Speed up radiance field fitting with a multiresolution grid and posed photos.',paper('2201.05989'),{via:true}),
      2023:pick(E,'3DGS','既有绕拍视频想自由换机位，先求相机位姿和稀疏点，再拟合三维高斯。','For free-viewpoint playback, recover camera poses and sparse points, then optimize Gaussians.',
        {demo:'https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/',...code('graphdeco-inria/gaussian-splatting')},{via:true,page:'capture-views'}),
      2024:pick(E,'InstantSplat','只给少量照片，联合优化机位和三维高斯。','Optimize camera poses and 3D Gaussians together from sparse views.',paper('2403.20309')),
      2025:pick(E,'AnySplat','从未标定的多视图直接估计机位和三维高斯。','Predict cameras and 3D Gaussians directly from uncalibrated views.',paper('2505.23716')),
      2026:compare(E,'Postshot','绕拍一座建筑，重建三维高斯或 NeRF。','Film a building from several angles.',[
        ['postshot','视频重建 3DGS','Video to 3DGS'],
        ['nerfacto','多视图训练 NeRF','Train a NeRF'],
        ['inriaGS','原始 3DGS 方法','Original 3DGS'],
        ['eco','稀疏视角重建','Sparse views']
      ],{Nerfstudio:'https://docs.nerf.studio/quickstart/custom_dataset.html',ecoDemo:'https://kaist-viclab.github.io/ecosplat-site/'},{page:'capture-views'})
    });
    if(+year>=2020){
      route('field-cloud',{common:+year<2023
        ? plain('从多个机位渲染 NeRF 深度图，把像素还原成三维点。','Back-project NeRF depth maps from several views into 3D points.',{via:true})
        : plain('从 NeRF 深度图还原三维点，或取三维高斯的中心。把空间分成小格，标记有点的格子，就能得到体素。高斯中心可能偏离物体表面。','Back-project NeRF depth or take the centers of 3D Gaussians. Bin the points into voxels. Gaussian centers may lie off the surface.',{via:true})});
      route('field-video',{common:plain('让相机沿新路线移动，逐帧渲染成视频。','Render successive views along a new camera path.',{via:true,page:'capture-views'})});
      route('field-image',{common:plain('选一个新机位，渲染一张静帧。','Render a still from a chosen viewpoint.')});
    }
    route('cloud-mesh',{common:classic(lang==='en'?'Poisson':'泊松重建','用泊松表面重建将带方向的点连成网格。先估计法线并统一朝向，再求解表面。','For Poisson surface reconstruction, estimate and orient the point normals, then solve for a surface and extract its mesh.','https://www.hhoppe.com/proj/poissonrecon/',{via:true})});
    route('mesh-cloud',{common:classic('ExtractPt','Rhino 的 ExtractPt 在每个网格顶点放置一个点，得到保留原顶点分布的点集。','Rhino ExtractPt creates a point at each mesh vertex, preserving the vertex distribution.','https://docs.mcneel.com/rhino/8/help/en-us/commands/extractpt.htm')});
    route('cloud-nurbs',{
      common:classic('Patch','先把点云分区，再用 Rhino 的 Patch 调整刚度和曲面分段，拟合各片曲面。','Split the cloud into patches and adjust stiffness and spans in Rhino Patch to fit each surface.','https://docs.mcneel.com/rhino/8/help/en-us/commands/patch.htm',{via:true}),
      2020:pick(E,'ParSeNet','先将点云分区，再拟合基本形体和 B 样条曲面。','Segment a point cloud before fitting primitives and B-spline patches.',paper('2003.12181'),{via:true}),
      2021:pick(E,'NURBS-Diff','根据采样点反复调整一片 NURBS 曲面的控制点。','Refine the control points of one NURBS patch from samples.',paper('2104.14547'),{via:true}),
      2023:pick(E,'NURBS-Diff','用可微曲面拟合一小片点样本。研究网络预测的控制点怎样影响曲面。','Fit one patch to sampled points and study how predicted control points affect the surface.',
        {...code('idealab-isu/NURBSDiff'),...paper('2104.14547')},{via:true}),
      2026:pick(E,'GeoDeep','预印本用神经网络微调曲面控制点。想实际处理多片扫描，可试几何工具 NURBSFit。','A preprint on neural control-point refinement. For multi-patch fitting, try the geometric tool NURBSFit.',
        {preprint:'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7560354',NURBSFit:'https://github.com/lizOnly/nurbsfit'},{full:'GeoDeep-NURBS',via:true})
    });
    route('nurbs-mesh',{common:classic('Rhino Mesh','用 Rhino 的 Mesh 命令按默认精度把 NURBS 曲面转成多边形网格。','Run Rhino Mesh at default settings to tessellate the NURBS surface into polygons.','https://docs.mcneel.com/rhino/8/help/en-us/commands/mesh.htm')});
    route('mesh-nurbs',{common:classic('MeshToNURB','Rhino 的 MeshToNURB 把每个多边形转成一片 NURBS 曲面。原来网格的棱角仍然保留。','Rhino MeshToNURB makes a NURBS patch for each polygon. The original facets remain visible.','https://docs.mcneel.com/rhino/8/help/en-us/commands/meshtonurb.htm')});
    route('text-vector',{
      Pre:classic('Illustrator','用 Illustrator 的「创建轮廓」提取字形，转成能单独编辑锚点的矢量路径。','Use Create Outlines in Illustrator to convert the glyphs into editable vector paths.','https://helpx.adobe.com/illustrator/desktop/design-with-text/edit-format-text/convert-type-to-outlines-and-set-anti-aliasing.html'),
      2021:pick(E,'CLIPDraw','反复调整一组彩色曲线，让它们接近文字描述。','Optimize colored curves against a description.',paper('2106.14843'),{via:true}),
      2022:pick(E,'VectorFusion','借文生图模型引导一组可编辑的 SVG 路径。','Guide editable SVG paths with a text-to-image model.',paper('2211.11319'),{via:true}),
      2023:pick(E,'Firefly Vector','在 Illustrator 测试版里描述一扇拱窗。展开生成的图组，单独调整窗框的锚点。','Describe an arched window in Illustrator’s beta. Open the generated group and edit the frame’s anchor points.',
        {release:'https://blog.adobe.com/en/publish/2023/10/10/revolutionizing-graphic-design-try-out-latest-innovative-adobe-illustrator-features'},{full:'Adobe Firefly Vector Model'}),
      2024:pick(E,'Recraft V3','按描述生成矢量插图，导出后编辑路径。','Generate a vector illustration and edit its paths after export.',{demo:'https://www.recraft.ai/blog/recraft-introduces-a-revolutionary-ai-model-that-thinks-in-design-language'}),
      2025:pick(E,'OmniSVG','用文字描述图标，生成可继续编辑的 SVG。','Describe an icon and generate editable SVG.',paper('2504.06263')),
      2026:compare(E,'Recraft','用文字描述一扇拱窗。打开生成的 SVG，把圆拱改成尖拱。','Describe an arched window. Open the SVG and change the round arch to a pointed one.',[
        ['recraft','生成 SVG 插画','SVG illustration'],
        ['illustrator','分组编辑路径','Edit grouped paths'],
        ['arrow','成套窗型图标','Matching icons']
      ],{})
    });
    route('image-vector',{
      2017:pick(E,'Floorplan','检测平面图里的墙角和门端点，再连成矢量线条。','Detect wall junctions and door ends in a floor plan and connect them as vector lines.',{demo:'https://openaccess.thecvf.com/content_ICCV_2017/papers/Liu_Raster-To-Vector_Revisiting_Floorplan_ICCV_2017_paper.pdf'},{via:true}),
      2018:pick(E,lang==='en'?'Path segmentation':'笔画分割','两条线交叉时，网络先判断哪一段接哪一段，再分别描成矢量路径。','At a crossing, two networks help identify which strokes continue together. Each stroke is then traced separately.',
        {paper:'https://cgl.ethz.ch/publications/papers/paperKim18a.php'},{full:'Kim et al. · Line drawing vectorization',via:true}),
      2020:pick(E,'Deep Vector','清理扫描图，再把线条分解成几何图元。','Clean scanned technical drawings and fit geometric primitives.',paper('2003.05471'),{via:true}),
      2022:pick(E,'LIVE','按图层逐步贴合轮廓与色块，得到可编辑路径。','Fit outlines and color regions layer by layer as editable paths.',paper('2206.04655'),{via:true}),
      2023:pick(E,'Vectorizer.AI','上传拱窗的线稿，导出 SVG。放大窗棂交叉处，检查线条有没有断开。','Upload the window drawing and export SVG. Zoom in where the bars cross to check for broken lines.',
        {product:'https://vectorizer.ai/',demo:'https://gigazine.net/gsc_news/en/20230514-vectorizer-ai'}),
      2024:pick(E,'SuperSVG','先按颜色分区，再把局部图形转成矢量路径。','Group pixels into regions and vectorize them as paths.',paper('2406.09794')),
      2025:pick(E,'OmniSVG','按参考图生成 SVG，检查拱窗的交点有没有断开。','Generate SVG from a reference and inspect intersections around the arch.',paper('2504.06263')),
      2026:compare(M,'Vectorizer Pro','把拱窗线稿转成 SVG。拖动拱顶的锚点，看看窗框会不会跟着变形。','Trace the window to SVG. Move the top anchor and see if the frame moves with it.',[
        ['vectorizerPro','细线与排线','Fine hatching'],
        ['vectorizer','导出 SVG 或 DXF','SVG or DXF'],
        ['arrow','描摹后用文字修改','Edit with a prompt']
      ],{})
    });
    route('vector-image',{common:classic('Cairo','用 Cairo 把矢量路径绘制到像素缓冲区，按目标尺寸保存成 PNG。','Rasterize paths onto a Cairo image surface at the target size and save as PNG.','https://cairographics.org/manual/cairo-Image-Surfaces.html')});
    route('vector-nurbs',{common:classic('ExtrudeCrv','用 Rhino 的 ExtrudeCrv 沿进深拉伸拱窗的轮廓线。选择曲面输出，得到拱形的 NURBS 曲面。','Use Rhino ExtrudeCrv with surface output to extrude the arch profile into a vaulted NURBS surface.','https://docs.mcneel.com/rhino/8/help/en-us/commands/extrudecrv.htm',{via:true})});
    route('nurbs-vector',{common:classic('Make2D','在 Rhino 里选定投影视图和隐藏线设置，用 Make2D 提取二维轮廓。','Set the projection and hidden-line options in Rhino Make2D to extract 2D outlines.','https://docs.mcneel.com/rhino/8/help/en-us/commands/make2d.htm',{via:true})});
    route('text-nurbs',{
      2025:pick(E,'NURBGen','用文字描述零件，研究模型生成可编辑的 NURBS 几何。','Generate editable NURBS geometry from a part description in this research model.',paper('2511.06194')),
      2026:pick(E,'Rhino MCP','描述屋顶的跨度和拱高。AI 通过 MCP 调用 Rhino 建曲面，之后还能拖动控制点改形。','Describe a roof span and rise. AI calls Rhino via MCP to build a surface with editable control points.',
        {guide:'https://mcneel.github.io/RhinoAI/',api:'https://developer.rhino3d.com/api/rhinoscript/surface_and_polysurface_methods/addnurbssurface.htm'},{mode:'tool',via:true,full:'Rhino MCP Platform'})
    });
    route('code-vector',{common:classic('SVG path','用 SVG path 的 M、L、C 指令指定起点、直线和贝塞尔曲线，画出拱形窗框。','Use the M, L and C commands of an SVG path to draw an arched window with lines and Bézier curves.','https://www.w3.org/TR/SVG11/paths.html',{via:true})});
    route('code-mesh',{common:classic('polyCreateFacet','在 Maya 的 Python 里，用 polyCreateFacet 按顶点的坐标和顺序创建多边形。','Pass vertex positions in order to Maya’s polyCreateFacet command in Python to build a polygon.','https://help.autodesk.com/cloudhelp/2024/ENU/Maya-Tech-Docs/CommandsPython/polyCreateFacet.html',{...modelExample,via:true})});
    route('mesh-image',{common:classic('POV-Ray','在 POV-Ray 里指定机位、光源和材质，用光线追踪把三角网格渲染成一张图。','Set the camera, lights and material in POV-Ray and use ray tracing to render the triangle mesh.','https://www.povray.org/documentation/view/3.6.1/292/',{...modelExample,via:true})});
  }
  return edges;
};
