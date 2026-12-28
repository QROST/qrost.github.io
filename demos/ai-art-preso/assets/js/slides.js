(function () {
  'use strict';

  const slides = [];
  window.AI_ART_PRESO_DECK = {
    id: 'ai-art-preso',
    status: 'curated',
    updated: '2026-12',
    ui: {
      zh: {
        docTitle: '从 DeepDream 到世界模型 (2015–2026) | CuriousArc',
        brand: 'CuriousArc',
        deckLabel: '2015–2026 AI 视觉、空间与艺术演进',
        statusBadge: '设计与艺术课',
        outline: '目录',
        fullscreen: '全屏',
        print: '打印',
        langLabel: 'EN',
        langAria: 'Switch to English',
        skipLink: '跳到演示正文',
        controlsAria: '演示控制栏',
        progressAria: '演示进度',
        dotsAria: '幻灯片页码',
        prev: '上一页',
        next: '下一页',
        outlineTitle: '课程目录 · 七章',
        outlineClose: '关闭',
        lightboxClose: '关闭放大图',
        sourceLinkLabel: '项目与资料',
        zoomHint: '点击原比例放大',
        eraPrefix: '年代切换：',
        stepPrev: '上一步',
        stepNext: '下一步',
        overlayOpen: '看原理',
        overlayClose: '收起浮层',
        srSideBySide: '并排对照',
        srCurtain: '拉帘对比',
        srDetail: 'P038 · 红框细节放大',
        srCurtainLabel: '左右拖动对比超分前后细节',
        srBeforeTag: '超分前 · 低分放大',
        srAfterTag: '超分后 · 感知锐化',
        tlSearchPlaceholder: '搜索技术、机构、年份…',
        tlAllLanes: '全部主线',
        tlAllEras: '全部年代',
        tlStudioOnly: '只看原讲稿相关技术',
        tlReset: '重置',
        tlCountPrefix: '显示 ',
        tlCountMid: ' / ',
        tlCountSuffix: ' 个节点',
        tlEmpty: '没有匹配的节点。',
        tlStudioBadge: '原讲稿',
        tlKeyBadge: '核心跃迁',
        problemPrefix: '问题 · ',
        problemPillAria: '查看问题路线：',
        outlineByChapter: '按七章',
        outlineByProblem: '按九大问题',
        outlineFramework: '总览与附录',
        tlAllProblems: '全部问题',
        tlOriginsOnly: '只看问题提出',
        tlOriginBadge: '问题提出',
        tlConsistencyBadge: '多图一致性',
        slideAnnouncePrefix: '第',
        slideAnnounceMid: '页，共',
        slideAnnounceSuffix: '页：'
      },
      en: {
        docTitle: 'From DeepDream to World Models (2015–2026) | CuriousArc',
        brand: 'CuriousArc',
        deckLabel: '2015–2026 AI Visual, Spatial & Art Evolution',
        statusBadge: 'Studio lecture',
        outline: 'Outline',
        fullscreen: 'Fullscreen',
        print: 'Print',
        langLabel: '中',
        langAria: '切换为中文',
        skipLink: 'Skip to presentation',
        controlsAria: 'Presentation controls',
        progressAria: 'Presentation progress',
        dotsAria: 'Slide index',
        prev: 'Previous',
        next: 'Next',
        outlineTitle: 'Lecture outline · Seven chapters',
        outlineClose: 'Close',
        lightboxClose: 'Close Lightbox',
        sourceLinkLabel: 'Source',
        zoomHint: 'Inspect full plate',
        eraPrefix: 'Era:',
        stepPrev: 'Prev Step',
        stepNext: 'Next Step',
        overlayOpen: 'How it works',
        overlayClose: 'Close Overlay',
        srSideBySide: 'Side by side',
        srCurtain: 'Wipe',
        srDetail: 'P038 · Detail Zoom',
        srCurtainLabel: 'Drag to compare before & after super-resolution',
        srBeforeTag: 'Before · Low-Res',
        srAfterTag: 'After · Perceptual SR',
        tlSearchPlaceholder: 'Search tech, org, year…',
        tlAllLanes: 'All Tracks',
        tlAllEras: 'All Eras',
        tlStudioOnly: 'Lecture archive only',
        tlReset: 'Reset',
        tlCountPrefix: 'Showing ',
        tlCountMid: ' / ',
        tlCountSuffix: ' nodes',
        tlEmpty: 'No matching nodes.',
        tlStudioBadge: 'Archive',
        tlKeyBadge: 'Milestone',
        problemPrefix: 'Task · ',
        problemPillAria: 'Open problem track: ',
        outlineByChapter: 'By chapter',
        outlineByProblem: 'By problem',
        outlineFramework: 'Framework & appendix',
        tlAllProblems: 'All problems',
        tlOriginsOnly: 'Origins only',
        tlOriginBadge: 'Origin',
        tlConsistencyBadge: 'Consistency',
        slideAnnouncePrefix: 'Slide',
        slideAnnounceMid: 'of',
        slideAnnounceSuffix: ':'
      }
    },
    slides
  };

  // Share the sequence, assets and credits. Only bilingual fields vary by language.
  const t = (zh, en) => ({ zh, en });
  // Each end names a specific view. Derive page numbers from the current running order.
  window.AI_ART_PRESO_DECK.comparisons = [
    [
      {id:'blocks', tab:'widen', short:t('2D 扩图','2D'), label:t('DALL·E 2 · 2D 庭院扩图','DALL·E 2 · 2D panorama')},
      {id:'world-model-tracks', tab:'atlas', short:t('Atlas','Atlas'), label:t('Atlas · 3D 庭院漫游','Atlas · 3D walkthrough')}
    ],
    [
      {id:'huizao-comparison', tab:'syracuse', short:t('手作模型','By hand'), label:t('雪城 · 读图做模型','Syracuse · Hand-built models')},
      {id:'feedforward-3d', tab:'studio', short:t('Tripo','Tripo'), label:t('Tripo · 插画生成模型','Tripo · Illustration to 3D')}
    ],
    [
      {id:'sketch-rnn', short:t('下一笔','Stroke'), label:t('预测下一笔','Predict the next stroke')},
      {id:'deep-traffic', tab:'prediction', short:t('转弯','Turn'), label:t('预测转弯后的画面','Predict the road ahead')}
    ],
    [
      {id:'sciarc-nst-overview', tab:'grid', short:t('立面','Façade'), label:t('风格迁移 · 同一立面','Style transfer · One façade')},
      {id:'controlnet', tab:'outlines', short:t('线稿','Outline'), label:t('ControlNet · 同一线稿','ControlNet · One outline')}
    ],
    [
      {id:'depth-cave-and-print', tab:'light', short:t('Unreal','Unreal'), label:t('Unreal · 洞窟环视','Unreal · Cave view')},
      {id:'lingbot', short:t('LingBot','LingBot'), label:t('LingBot · 实时生成秀场','LingBot · Live runway')}
    ],
    [
      {id:'hall-frames', short:t('门框','Doorway'), label:t('光流 · 逐帧看门框','Optical flow · Doorway')},
      {id:'sora', tab:'frames', short:t('遮挡','Occlusion'), label:t('Sora · 逐帧看遮挡','Sora · Occlusion')}
    ],
    [
      {id:'carved-rooms', short:t('卧室','Rooms'), label:t('DALL·E 2 · 木雕卧室','DALL·E 2 · Carved rooms')},
      {id:'sora', tab:'work', short:t('Sora','Sora'), label:t('Sora · 木雕空间视频','Sora · Carved interiors')}
    ]
  ];
  function localize(value, lang) {
    if (Array.isArray(value)) return value.map(item => localize(item, lang));
    if (!value || typeof value !== 'object') return value;
    if ('zh' in value && 'en' in value) return value[lang];
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, lang)]));
  }
  const image = name => 'assets/img/works/' + name + '.webp';
  const plate = (name, title, meta, sourceUrl, mat) => ({src: image(name), title, meta, sourceUrl, mat});
  const link = (label, url) => ({label, url});
  const paper = id => 'https://arxiv.org/abs/' + id;
  const studio = 'Addin Cui · SCI-Arc · 2018';
  const team = 'Addin Cui & team · SCI-Arc · 2019';
  const archive = t('原讲稿选图', 'Lecture archive');
  const tab = (id, label, ...exhibits) => ({id, label, ...(exhibits.length === 1 ? {exhibit: exhibits[0]} : {exhibits})});
  let act;
  function chapter(id, zh, en, zhShort, enShort) {
    act = {id, zh, en, short: t(zhShort, enShort)};
  }
  function page(id, layout, kicker, title, lead, fields = {}, options = {}) {
    const copy = {kicker, title, lead, ...fields};
    slides.push({id, layout, act, ...options, zh: localize(copy, 'zh'), en: localize(copy, 'en')});
  }
  function reel(names, labels, meta, sourceUrl, start = 0, mat) {
    return { frames: names.map((name, i) => plate(name, labels[i], meta, sourceUrl, mat)), start };
  }


  const film = (name, title, meta, url, cues = []) => ({
    ...plate('film-' + name, title, meta, url), film:name, cues
  });
  const instagram = 'https://www.instagram.com/deephallucination/';
  const account = '@deephallucination';
  const workFilm = (id,title,meta,cues = [],poster) => ({
    ...film(id,title,meta,instagram,cues), linkLabel:account,
    ...(poster ? {src:image(poster)} : {})
  });
  const workReel = (names,labels,meta) => ({
    frames:names.map((n,i)=>({...plate(n,labels[i],meta,instagram),linkLabel:account})), start:0
  });
  const guided = (id, label, hint, ...exhibits) => ({...tab(id,label,...exhibits),hint});
  const cue = (time, zh, en) => ({time, label:t(zh,en)});

  chapter('seeing', '01 · 图像与观看', '01 · Seeing images', '图像与观看', 'Seeing images');

  page('cover', 'cover', '2015 — 2026',
    t("从 DeepDream 到世界模型","From DeepDream to World Models"),
    t("图像生成、建筑设计与空间重建","Image generation, architecture and 3D reconstruction"),
    {background: image('studio-cover')});

  const earlyWorks = [
    plate('zhang-yonghe',t('《绘访张永和》','An illustrated interview with Yung Ho Chang'),'DAS'),
    plate('das-yuan-center',t('快手元中心总部设计','Kuaishou Yuan Center HQ'),'DAS'),
    plate('wudaoying',t('五道营胡同','Wudaoying Hutong'),'DAS')
  ];
  const streetDrawing=plate('huizao-p05-months',t('卫星图与绘造社图绘','Satellite image and DAS drawing'),'绘造社 · DAS');
  const streetSample=plate('huizao-p07-minutes',t('用图绘局部引导风格迁移','A drawing detail guides the transfer'),'CNN · 2019');
  const streetBlock=plate('xinchang-test',t('新场古镇 · 风格迁移结果','Xinchang · Style transfer'),'CNN · 2019');
  const syracuseProject='https://www.d-a-s.cn/cn/showprojectbyitem.php?art_no=0081';
  const syracuseInterview='https://www.archdaily.com/975631/the-methodology-of-the-new-generation-they-are-architects-and-they-are-not-architects';
  function syracuseModel(id,zh,en,photoId) {
    const source=syracuseInterview+'/'+photoId+'-the-methodology-of-the-new-generation-they-are-architects-and-they-are-not-architects-photo';
    return {...plate('syracuse-'+id,t('《'+zh+'》',en),t('摄影 王洪跃','© Hongyue Wang'),source),
      detailSrc:'assets/img/detail/syracuse-'+id+'.webp',linkLabel:t('图源','Source')};
  }
  page('huizao-comparison','stage-switcher','Drawing Architecture Studio   ·   DAS',
    t("我在绘造社参与的早期作品","My early work with DAS"),
    t("从五道营胡同的街景图绘到快手元中心的建筑设计。","Street drawings and the Kuaishou Yuan Center."),
    {tabs:[
      tab('studio',t('早期作品','Early work'),...earlyWorks),
      {heading:t("新场古镇的图绘与卫星图","Xinchang from above"),...guided('months',t('图绘与卫星图','Drawing and satellite image'),t('我用卫星图做底图，用绘造社画的新场古镇做风格参考。','I used a satellite image for the layout and the DAS drawing for the style.'),streetDrawing,streetSample)},
      {id:'full',label:t('CNN 风格迁移','CNN style transfer'),heading:t("新场古镇的 CNN 风格迁移","CNN style transfer in Xinchang"),
        hint:t("左右拖动分界线，比较同一条街在卫星图和迁移结果中的样子。","Drag across the same street to compare the satellite view and the transfer."),
        before:plate('xinchang-satellite',t('卫星底图','Satellite image'),'Google'),after:streetBlock,start:24,inspect:true},
      {id:'syracuse',label:t('雪城大学工作室','Syracuse studio'),
        heading:t('《京师全图》与建筑模型','Copied in Beijing · Map and models'),
        hint:t('绘造社 × 雪城大学建筑学院 · 李涵、胡妍 · 2021 春','DAS × Syracuse Architecture · Li Han & Hu Yan · Spring 2021'),
        processSteps:[
          [t('CNN 风格迁移','CNN style transfer'),t('把现代建筑的轮廓和北京民居的纹理合成一张图。','Combine a modern building’s outline with textures from Beijing.')],
          [t('学生读图','Read the image'),t('哪条斜线是屋脊？回廊在哪里转弯？','Which line is a roof ridge? Where does the gallery turn?')],
          [t('做成实体模型','Build at 1∶100'),t('定下高度和连接方式，按 1∶100 搭出来。','Set the heights, resolve the joints and assemble the parts.')]
        ],
        exhibits:[
          {...plate('syracuse-map',t('《京师全图》','The Complete Map of Capital Beijing'),t('绘造社 × 雪城大学','DAS × Syracuse'),syracuseProject),
            detailSrc:'assets/img/detail/syracuse-map.webp',screenSrc:'assets/img/detail/syracuse-map-screen.webp',
            pixelView:true,linkLabel:t('项目','Project')},
          syracuseModel('temple','喵王寺','Meow Temple','61ec88463e4b31502f000035'),
          syracuseModel('palace','故宫新府','Neo-Forbidden City','61ec88323e4b316ba000003d'),
          syracuseModel('stairs','盘梯馆',"Pan' Long Stair Club",'61ec83db3e4b31502f00002e'),
          syracuseModel('metal','金刚舫','Casa de Metallica','61ec84033e4b31502f000030')
        ]
      }
    ]});

  page('deepdream-2015', 'sequence', '2015   ·   DeepDream',
    t("DeepDream 如何强化图像特征","How DeepDream amplifies features"),
    t("反复增强局部特征后，眼睛、喙和面部轮廓在画面中重复出现。","Eyes, beaks and faces recur across both images."),
    {start:0,sources:[link('Google Research','https://research.google/blog/inceptionism-going-deeper-into-neural-networks/')],frames: [
      plate('deepdream-dog', t('脸部轮廓里的动物特征', 'Animal features inside a face'), archive),
      plate('deepdream-swirl', t('漩涡里的重复形状', 'Repeating forms in a swirl'), archive)
    ]});

  page('bricks-vs-seed', 'two-up', t('创作方法', 'Studio methods'),
    t("手写规则与机器学习","Rules and machine learning"),
    t("手写规则告诉电脑每一步怎么做，机器学习让它从样本中找规律。","Rules specify the steps. Machine learning finds patterns in examples."),
    {exhibits:[
      plate('brick',t('写规则 · 指定每块砖的位置','Rules · Place each brick'),t('确定间距，重复排列','Define spacing and repeat')),
      plate('sprout',t('从样本学习 · 选择种子和条件','Learning · Choose examples and conditions'),t('观察长出的新形状','Observe the resulting shapes'))
    ]});

  const birdPlate = n => plate('sketch-bird-'+n,
    n ? t('续画 '+n,'Drawing '+n) : t('起笔','Starting line'),
    'Addin Cui · Magenta · 2019-02-25');
  page('sketch-rnn','bird-study','2019   ·   Addin Cui   /   Magenta',
    t('Sketch-RNN 接着画鸟','Drawing birds with Sketch-RNN'),
    t('RNN 记住前面的笔画，再猜下一笔往哪儿画。','An RNN remembers past strokes to predict the next one.'),
    {seed:birdPlate(0),birds:Array.from({length:9},(_,i)=>birdPlate(i+1)),
      sources:[link('Ha & Eck · 2017',paper('1704.03477')),link('Magenta','https://magenta.tensorflow.org/sketch-rnn-demo')]});

  page('cnn-anatomy', 'stage-switcher', t('视觉识别', 'Recognition'),
    t("卷积与最大池化","Convolution and max pooling"),
    t("图里的明暗变化，可以用数字记下来。","Numbers can describe changes in brightness."),
    {tabs: [
      tab('intuition',t('轮廓','Outlines'),plate('cnn-p20-swan',t('翅膀、长颈和喙','Wings, neck and beak'),archive)),
      tab('pixels',t('像素与 RGB','Pixels and RGB'),plate('cnn-p22-pixels',t('像素与 RGB 色值','Pixels and RGB values'),archive)),
      {id:'relations',label:t('卷积 · 局部特征','Convolution · Features'),features:true,
        hint:t("小框每次看两格，记下右边亮了几级。","Compare two squares. How much brighter is the one on the right?")},
      {id:'mechanism',label:t('最大池化','Max pooling'),pooling:true,
        hint:t("每四格选出最亮的一格，16 格变成 4 格。","Pick the brightest of each four squares. Sixteen become four.")}
    ]});

  const alignedSheet = (name,caption) => ({
    ...plate(name,caption,studio,paper('1508.06576')),centre:image('facade-original')
  });
  page('sciarc-nst-overview', 'stage-switcher', '2018   ·   Neural Style Transfer',
    t("神经风格迁移的八组立面试验","Eight style transfers on one façade"),
    t("同一张建筑照片分别与八张风格参考图配对。","One architectural photograph is paired with eight style references."),
    {tabs:[
      tab('map', t('八张参考', 'References'), alignedSheet('sciarc-nst-map',t('建筑摄影和雕刻参照','Architecture and carved surfaces'))),
      tab('grid', t('九宫格', 'Contact sheet'), alignedSheet('sciarc-nst-grid',t('原照与八幅试验','Photograph and eight studies')))
    ]});

  page('facade-study', 'sequence', '2018   ·   SCI-Arc',
    t("同一立面的材质变化","Material variations on one façade"),
    t("窗洞位置基本不变，墙面纹理和阴影随参考图变化。","The windows stay in place as texture and shadows change."),
    reel(['facade-original','facade-stone','facade-carving'], [t('原始摄影','Photograph'),t('浅色切面','Pale facets'),t('密集雕纹','Carved surface')], studio, null, 0));

  page('sciarc-nst-triptych', 'triptych-switcher', '2018   ·   SCI-Arc',
    t("建筑照片与浮雕纹理的合成","Façade and relief textures"),
    t("建筑照片提供构图，浮雕提供纹理。","The photo sets the composition. The carving supplies the texture."),
    {cases: [
      ['opera',t('玻璃帆','Glass sails'),'sciarc-p30-out','sciarc-p30-content','sciarc-p30-style',t('玻璃帆与大理石','Glass sails and marble'),t('大理石雕塑','Marble sculpture')],
      ['temple',t('殿宇','Temple'),'sciarc-p31-out','sciarc-p31-content','relief-wide',t('殿宇与金属浮雕','Temple and metallic relief'),t('金属浮雕','Metallic relief')],
      ['tower',t('楼层','Floors'),'tower-transfer','tower-source','tower-relief',t('层叠立面与孔雀','Carved façade'),t('孔雀木雕','Carved peacock')]
    ].map(([id,label,out,photo,ref,title,material]) => ({id,label,share:{opera:280/549,temple:273/(273+406*406/650),tower:851/(851+520*680/780)}[id],main:plate(out,title,studio),content:plate(photo,t('建筑摄影','Architectural photograph')),style:plate(ref,material)}))});

  page('relief-lens', 'lens', '2018   ·   SCI-Arc',
    t("立面合成图的局部放大","Façade synthesis in detail"),
    t("拖动滑杆，放大同一处立面和木雕纹理。","Use the slider to zoom in on the same carved detail."),
    {exhibit:plate('tower-transfer', t('立面合成全图','Façade synthesis'), studio)});

  chapter('generating', '02 · 生成图像', '02 · Generating images', '生成图像', 'Generating images');

  page('super-resolution-studio', 'sr-compare', 'Super Resolution',
    t("超分辨率与纹理细节","Super-resolution and surface detail"),
    t("放大后，细杆的边缘和阴影有什么变化？","Compare the edges and shadows of the rods."),
    {before:plate('sciarc-sr-before',t('低分辨率局部','Low-resolution detail'),studio),after:plate('sciarc-sr-after',t('超分结果','Super-resolution result'),studio),
      explanation:t('插值估算新像素的颜色，超分模型还能从样本中学到纹理。','Interpolation estimates colours. A model can also infer texture.'),
      sources:[link('SRGAN',paper('1609.04802')),link('SwinIR · 2021',paper('2108.10257'))]});

  page('gan-studio','interactive-steps',t('2014   ·   GAN 生成对抗网络','2014   ·   Generative adversarial networks'),
    t("GAN 的一堂评图课","A studio critique with a GAN"),
    t("学生看 1、2、3 号学画猫，老师每轮换三张图来比。","The student studies cats 1–3. The teacher uses three fresh cats each round."),
    {story:'critique',
      stepLabels:t(["01 两本画册","02 找出 A","03 评第一稿","04 找出 B","05 评第二稿","06 毕业考"],["01 Two albums","02 Find A","03 First critique","04 Find B","05 Second critique","06 Final test"]),
      hints:[
        t("学生看 1、2、3 号学画猫，老师每轮换三张图来比。","The student studies cats 1–3. The teacher uses three fresh cats each round."),
        t("A 混在 4、5、6 号里。点一张你觉得最不一样的。","A is mixed in with 4–6. Pick the one that stands out."),
        t("把 A 和旁边三只猫比一比，哪一笔露了馅？","What gives A away next to the other three cats?"),
        t("老师换了三张测试图。能从 7、8、9 号里找出 B 吗？","Three new test cats. Can you spot B among 7, 8 and 9?"),
        t("学生画出了猫的坐姿，老师怎么又猜中了？","B is sitting like a cat. How did the teacher spot it?"),
        t("第三稿 C 混在 10、11、12 号里。点一张揭晓答案。","C is mixed in with 10, 11 and 12. Pick one to see the answer.")
      ],sources:[link('Goodfellow et al.',paper('1406.2661'))]},
    {stepCount:6});

  const digitsDemo = 'https://www.tensorflow.org/tutorials/generative/dcgan';
  page('gan-critique','stage-switcher',t('2015   ·   DCGAN 深度卷积生成对抗网络','2015   ·   DCGAN'),
    t("DCGAN 生成的手写数字","Handwritten digits with DCGAN"),
    t("四个手写数字里，哪一个是 DCGAN 画的？","Which of these four digits did the DCGAN draw?"),
    {tabs:[
      {id:'guess',label:t('猜一猜','Cast a vote'),quiz:[0,1,2,3].map(i=>plate('digit-'+i,'ABCD'[i])),answer:2},
      {id:'practice',label:t('训练过程','Watch it learn'),heading:t("DCGAN 的训练过程","DCGAN training"),
        hint:t("看第一行第二格，刚才的 C 是怎样写成的？","Watch the second square in the top row. How does sample C take shape?"),
        // Preserve the six original plates and fill the gaps from that same animation.
        drafts:Array.from({length:25},(_,i)=>{
          const n=i+1, original=[1,5,9,14,19,25].indexOf(n);
          const title=t('记录 '+n+' / 25','Frame '+n+' / 25');
          return original<0 ? {title,detailSrc:'assets/img/detail/dcgan-'+String(n).padStart(2,'0')+'.webp'}
                            : plate('gan-draft-'+original,title);
        })}
    ],sources:[link('DCGAN',paper('1511.06434')),link('TensorFlow · DCGAN',digitsDemo)]});

  const cycleSource = 'https://taesung.me/cyclegan/2017/03/25/reconstructed-images.html';
  const cycleCards = letter=>['set','real','fake','rec','train-fake','train-rec'].map(type=>
    [0,1,2].map(i=>image('cycle-'+letter+'-'+type+'-'+i)));
  page('cyclegan-studios','interactive-steps','2017   ·   CycleGAN',
    t("CycleGAN 的两堂评图课","Two critiques with CycleGAN"),
    t("看三轮练习，灰猫怎样变成橙色老虎，再变回来？","Can a grey cat turn into an orange tiger and back in three rounds?"),
    {story:'cycle',
      stepLabels:t(["01 四组图","02 找老虎 A","03 评老虎","04 传给 F","05 找猫 B","06 评猫","07 传给 G","08 两次往返","09 测试往返"],["01 Sets","02 Find A","03 Tiger","04 To F","05 Find B","06 Cat","07 To G","08 Cycles","09 Test"]),
      cycle:[cycleCards('a'),cycleCards('b')],
      hints:[
        t("看三轮练习，灰猫怎样变成橙色老虎，再变回来？","Can a grey cat turn into an orange tiger and back in three rounds?"),
        t("老师拿老虎测试图 4、5、6 和 G 画的 A 比。","The teacher compares G’s drawing A with test tigers 4–6."),
        t("切换 01、02、03，看 A 的毛色、虎纹和体型怎样变。","Try rounds 01–03. Watch A change colour, stripes and size."),
        t("F 接过 A，照着它的姿势画回猫。","F turns A back into a cat in the same pose."),
        t("老师拿猫的测试图 4、5、6 和 F 画的 B 比。","The teacher compares F’s drawing B with test cats 4–6."),
        t("切换 01、02、03，看 B 怎样变小、褪去虎纹。","Try rounds 01–03. Watch B shrink and lose the stripes."),
        t("G 接过猫 B，把它再画回老虎。","G turns cat B back into a tiger."),
        t("原图和往返图越接近，循环一致性损失就越小。","Closer round trips mean a lower cycle consistency loss."),
        t("换用测试集的图，看看姿势和花纹保留了多少。","Try the test set. How much of the pose and pattern survives?")
      ],sources:[link('Zhu et al.',paper('1703.10593')),link(t('论文实验','Paper results'),cycleSource)]},
    {stepCount:9});

  page('cyclegan-kinch','stage-switcher','Kinch   ·   CycleGAN',
    t('从卫星图到博斯的《人间乐园》','From satellite images to Bosch'),
    t('这次的两组图，一组来自荒漠，一组来自油画。','The two sets now show desert terrain and a painting.'),
    {tabs:[
      tab('p102',t('素材','References'),plate('kinch-p102-domains',t('卫星图像与绘画','Satellite images and painting'),'Courtesy of Kinch')),
      guided('p103',t('切片','Patches'),t('两组图分别切片，无需一一配对。','The two sets of patches need no pairing.'),plate('kinch-p103-patches',t('两组独立的切片','Two independent sets of patches'),'Courtesy of Kinch')),
      guided('p104',t('结果','Result'),t('地貌的纹理里出现了密集的人群。','Figures take shape along the ridges.'),plate('kinch-p104-result',t('地貌的画面转译 · AI 修复图版','Landscape translation · AI-restored plate'),'Courtesy of Kinch',paper('1703.10593')))
    ]});

  const saltArchive = 'https://refikanadol.com/works/archive-dreaming/';
  function refikFilm(year,label,title,hint,poster,vimeo) {
    const id = 'refik-'+year;
    return {...guided(id,label,hint,{
      ...plate(poster,title,'Refik Anadol Studio','https://player.vimeo.com/video/'+vimeo),
      film:id, cues:[], linkLabel:'Vimeo'
    }),filmYear:year};
  }
  page('unsupervised','stage-switcher','2017 – 2024   ·   Refik Anadol Studio',
    t('Refik Anadol 的 AI 影像装置','Refik Anadol’s AI installations'),
    t('这次，DCGAN 学习的是 SALT 的档案影像。','A DCGAN learns from SALT’s archives.'),
    {tabs:[
      {...tab('archive',t('档案与生成','The archive'),
        plate('refik-archive',t('档案肖像','Archive portraits'),'SALT Research'),
        plate('refik-dcgan',t('生成图像','Generated images'),'Archive Dreaming · 2017')),process:'DCGAN'},
      refikFilm(2017,t('档案之梦','SALT'),'Archive Dreaming',
        t('档案铺满环形展厅，观众站在画面中央。','The archive surrounds visitors in a circular gallery.'),'refik-2017','218573298'),
      refikFilm(2018,t('外墙投影','LA Phil'),'WDCH Dreams',
        t('洛杉矶爱乐乐团的百年档案投上了音乐厅的金属外墙。','A century of LA Phil archives plays across the steel façade.'),'refik-wdch','308057695'),
      refikFilm(2019,t('纽约幻觉','New York'),'Machine Hallucination · NYC',
        t('纽约街景在墙面和地面上不断变形。','New York shifts across the walls and floor.'),'refik-2019','450313024'),
      refikFilm(2020,t('自然之梦','Nature Dreams'),'Nature Dreams / Study I',
        t('山、水和天空的轮廓怎样从一幅风景过渡到下一幅？','How does one landscape turn into the next?'),'refik-nature-dreams','446693797'),
      refikFilm(2022,'MoMA','Unsupervised',
        t('模型从 MoMA 馆藏中学习，在大厅里实时生成影像。','A model trained on the MoMA collection creates images live.'),'motion-gallery-unsupervised','856306786'),
      refikFilm(2024,t('自然档案','Living Archive'),'Large Nature Model',
        t('花瓣、枝叶和水流连成一幅不断变化的自然景观。','Petals, leaves and water form a changing landscape.'),'refik-nature','951497345')
    ],sources:[link(t('艺术家官网','Artist’s site'),saltArchive),link(t('4 张展照 · CC BY-SA 4.0','4 photos · CC BY-SA 4.0'),'https://creativecommons.org/licenses/by-sa/4.0/')]});

  const bigganPaper = paper('1809.11096');
  const breederPlates = Array.from({length:23},(_,i)=>plate('ganbreeder-'+(i+1),t('建筑变体 '+(i+1),'Variation '+(i+1)),'Addin Cui · GANbreeder · 2019'));
  page('biggan-morph','stage-switcher','2019   ·   Addin Cui   /   GANbreeder',
    t('我们的 BigGAN 影像实验','Our BigGAN film experiments'),
    t('和 Refik 一样，我们也试过让 GAN 生成的图像连续变化。','Like Refik, we made GAN images flow into one another.'),
    {autoAdvance:['architecture','flow'],tabs:[
      {id:'memory',label:t('分辨率与显存','Resolution & memory'),study:'memory',
        heading:t('大图为什么更吃显存？','Why do larger images need more VRAM?'),
        hint:t('宽和高各翻一倍，同一层的特征图就要占四倍显存。','Double the width and height to quadruple storage per channel.'),
        exhibit:plate('biggan-sample',t('论文原图 · 512 × 512','Original sample · 512 × 512'),'Brock et al. · Fig. 6','https://arxiv.org/pdf/1809.11096v1#page=12')},
      {id:'architecture',label:t('变化太大的像素流动','Pixel flow · Large changes'),study:'breeder',
        exhibit:workFilm('ganbreeder',t('成片选帧','Frames from the film'),'Addin Cui · 2019-03 · 01:40 · 10 fps'),
        // Nearest frames in the 1,000-frame export. See tools/ganbreeder_keys.py.
        keyframes:Array.from({length:142},(_,i)=>i===0 ? 0 : Math.round(i*1001/142+.85)),
        sheets:Array.from({length:6},(_,i)=>({src:image('ganbreeder-keys-'+(i+1))})),
        frameRate:10,perSheet:24},
      {id:'flow',label:t('关键帧相近的像素流动','Pixel flow · Similar keyframes'),study:'breeder',
        hint:t('看第 5 张，书柜的尖顶怎样变成钟楼？','Follow the cabinet top in image 5 as it becomes a bell tower.'),
        exhibit:workFilm('ganbreeder-flow',t('书柜、钟楼与岩洞','Shelves, towers and caves'),
          'Addin Cui · 00:46 · 24 fps',[],'ganbreeder-1'),
        pictures:breederPlates,interval:2,frameRate:24}
    ],sources:[link('BigGAN · 2018',bigganPaper)]});

  page('3dgan-tower','two-up','2019   ·   3D GAN',
    t("用 3D GAN 生成棋马","Generating chess knights with a 3D GAN"),
    t("我们用不同造型的国际象棋骑士（Knight）训练模型，选出一个做成木块雕塑。","We trained the model on chess knights and built one of its designs with wooden blocks."),
    {exhibits:[plate('voxels-only',t('体素试验与选形','Voxel studies and selection'),team,paper('1610.07584'),'light'),plate('sciarc-3dgan-tower',t('骑士木块雕塑','Knight sculpture in wood'),team)]});

  page('3dgan-fabrication','two-up',t('2019   ·   实体制作','2019   ·   Fabrication'),
    t("机械臂搭棋马","A robot builds a chess knight"),
    t("机械臂逐层叠放木块。转到侧面，能看出骑士的马头、颈部和底座。","A robot stacks the wooden blocks in layers. Look for the knight’s head, neck and base as it turns."),
    {exhibits:[
      {...workFilm('tower-assembly',t('逐层装配','Assembly'),'SCI-Arc · 2019 · 00:39'),still:plate('sciarc-3dgan-robot-arm',t('机械臂与木条','Robotic arm and timber strips'),team)},
      workFilm('tower-model',t('骑士雕塑转台','Knight turntable'),'IG · 2023-10-12')
    ]});

  chapter('studio', '03 · 深度与影像', '03 · Depth and motion', '深度与影像', 'Depth and motion');

  page('depth-human-vs-ai','stage-switcher','2018 / 2024   ·   MegaDepth / Depth Anything',
    t("单张图像的相对深度","Relative depth from one image"),
    t("深度图用颜色或明暗表示物体的远近，浮雕加工还需要确定实际厚度。","Depth maps show distance. Carving requires physical thickness."),
    {tabs:[
      {id:'burger',label:t('汉堡 · 深度对照','Burger · Depth map'),
        heading:t('Depth Anything 的单目深度估计','Depth Anything from one photo'),
        hint:t('同一张照片的深度预测。暖色较近，紫色较远。','Warm colours are nearer and purple is farther away.'),
        depth:true,before:plate('burger-photo',t('原始照片','Photograph'),'Addin Cui · IG · 2024-04-23'),
        after:{...plate('burger-depth',t('相对深度','Relative depth'),'Depth Anything',instagram),linkLabel:account}},
      guided('p40',t('工匠的线稿','Line drawing'),t('左侧是原画，右侧是工匠为雕刻绘制的线稿。','The original image is on the left and the artisan’s carving plan on the right.'),plate('craftsman-p40-pair',t('原画与工匠画的雕刻线稿','Image and carving plan'),t('原讲稿 · 工匠未署名','Archive · Artisan uncredited'))),
      tab('p43',t('模型的深度预测','Depth estimate'),plate('sciarc-depth-p43-pair',t('单张图像与相对深度','Single image and relative depth'),studio,'https://www.cs.cornell.edu/projects/megadepth/'))
    ]});

  page('cave-views','sequence','2018   ·   SCI-Arc / ZBrush',
    t("在 ZBrush 里把照片变成浮雕","Photo relief in ZBrush"),
    t("用深度图推拉表面，再把原图贴回去。从侧面能看到实际起伏。","Displace the surface using depth, then project the photo back onto it."),
    reel(['cave-front','cave-shell','cave-side'],[t('正面','Front'),t('外缘','Outer edge'),t('侧面','Oblique view')],studio));

  page('depth-cave-and-print','stage-switcher','2018   ·   ZBrush / Unreal Engine 4',
    t("全景图与球面位移","Displacing a sphere with depth"),
    t("在 ZBrush 里，深度图把球面推拉出高低，全景照片贴上颜色。","In ZBrush a depth map displaces the sphere. The panorama supplies colour."),
    {tabs:[
      tab('maps',t('全景与深度','Panorama and depth'),plate('sciarc-p51-panorama',t('全景图 · 颜色','Panorama · Colour')),plate('sciarc-p52-depth-color',t('深度图 · 球面位移','Depth · Displacement'))),
      {heading:t("ZBrush 的球形洞窟","A spherical cave in ZBrush"),...guided('virtual',t('球面形变','Displacement'),t("从球体内部看，洞口和岩壁的起伏围住了观察者。","The rock surface surrounds the viewer inside the sphere."),plate('sciarc-depth-cave',t('洞窟内部','Cave interior'),studio),plate('unreal-still',t('引擎截图','Unreal still'),studio))},
      {heading:t("洞窟的 3D 打印","A 3D print of the cave"),...guided('print',t('实体打印','3D print'),t('去掉照片的颜色，白色打印件只留下球面形变产生的起伏。','The white print shows the relief without the photograph.'),plate('print-white',t('3D 打印实体','3D print'),studio,null,'light'))},
      {heading:t("在 Unreal 里走进全景图","Inside the panorama in Unreal"),...guided('light',t('Unreal 交互','Interactive Unreal scene'),t('2018 年，我们把 ZBrush 球面导入 Unreal，让观众在洞窟里转动视角。','In 2018 we brought the ZBrush sphere into Unreal to look around inside it.'),
        {...workFilm('unreal-light',t('洞窟内的实时视角','Real-time cave view'),'Unreal Engine 4 · 2018',[cue(0,'起始视角','First view'),cue(17.6,'转动视角','Turn')],'sciarc-p53-ue4-fire'),
          connection:t('转动视角时，引擎根据已有几何绘制下一帧。今天的世界模型还会预测动作带来的变化，例如 V-JEPA 2 在视觉特征上做预测。','The engine rendered known geometry. Today, V-JEPA 2 predicts how visual features change after an action.')})}
    ],sources:[link('V-JEPA 2',paper('2506.09985'))]});

  page('aerial','two-up',t('2018   ·   航拍试验','2018   ·   Aerial study'),
    t("航拍视频的风格迁移","Style transfer on aerial footage"),
    t("以蓝色泳池为参照，对照航拍原片和木纹版。","The blue pool aligns the original and stylised clips."),
    {paired:true,exhibits:[workFilm('aerial-original',t('航拍原片','Aerial footage'),'16∶9 · 00:21',[],'aerial-source'),workFilm('aerial-treated',t('木纹风格迁移','Wood style transfer'),t('16∶9 · 横向校正','16∶9 · Width corrected'),[],'aerial-paint')]});

  page('deep-hallucination-video','hero-overlay','2019   ·   Addin Cui',
    t("Deep Hallucination","Deep Hallucination"),
    t("影像中的风格迁移、光流与超分辨率","Style transfer, optical flow and super-resolution in motion"),
    {filmLabels:t(['正片','幕前幕后'],['Film','Behind the scenes']),
      exhibits:[
        workFilm('hallucination','Deep Hallucination',t('循环版 · 08:08 · 节选发布于 2020-06-21','Loop · 08:08 · Excerpts posted 2020-06-21'),[
          cue(330,'走廊','Hallway'),cue(360.8,'木雕房间','Carved room')],'hall-room'),
        {...workFilm('hallucination-bts',t('Deep Hallucination · 幕前幕后','Deep Hallucination · Behind the scenes'),
          t('07:16 · 发布于 2026-12-01','07:16 · Published 2026-12-01'),[
            cue(2,'开场','Opening'),cue(145,'走廊','Hallway'),cue(348,'长颈鹿','Giraffe'),cue(421,'全景','Wide shot')]),
          hint:t('左侧是三维场景，右侧是木雕风格的成片。','Original 3D scene on the left, woodcarving effect on the right.')}
      ],
      overlayTitle:t("光流与帧间位移","Optical flow and frame displacement"),
      overlayExhibit:plate('deep-hallucination-flow',t('走廊 01 · 门框右上角','Hallway 01 · Upper right corner'),'Addin Cui · SCI-Arc · 2019'),
      archiveDiagram:plate('photogram-p75-entanglement',t('原稿中的视点示意','Viewpoints in the lecture'),archive),
      bullets:[t('门框上沿往上移了。光流估计画面中各处移动的方向和距离，让纹理跟着走，减少闪烁。','The top edge moves up. Optical flow estimates how far and in which direction each area moves, so the texture can follow with less flicker.')]},
    {diagram:'optical-flow-bridge'});

  page('hall-frames','sequence','2019   ·   Deep Hallucination',
    t("光流与相邻画面的纹理变化","Optical flow across frames"),
    t("切换三张选帧，看门框上沿和两侧墙纹怎样移动。","Follow the door lintel and wall textures across the three stills."),
    reel(['deep-hallucination-flow','hall-middle','hall-last'],[1,2,3].map(i=>t('走廊 0'+i,'Hallway 0'+i)),'Addin Cui · SCI-Arc · 2019',paper('1604.08610')));

  chapter('space', '04 · 三维重建', '04 · 3D and capture', '三维重建', '3D and capture');

  page('photogrammetry-limit','stage-switcher',t('摄影测量   ·   多视角重建','Photogrammetry   ·   Multiple views'),
    t("从视频帧到三维重建","From video frames to 3D"),
    t("移动相机拍到的不同帧也有视差。看蓝腿与背景网格之间的缝。","Frames from different positions show parallax. Watch the gap beside the blue leg."),
    {tabs:[
      tab('vr',t('双目视差','Stereo parallax'),{stereo:true,...plate('stereo-p64-vr',t('左眼和右眼看到的差异','Compare the left and right eyes'),archive)}),
      {id:'pawn',label:t('多目 · 棋子','Multiple views · Pawn'),pawn:true,
        heading:t("多机位拍摄与遮挡","Multiple cameras and occlusion"),
        hint:t("相机沿弧线排列，每个角度被棋子遮挡的方格不同。","Cameras placed along an arc see different squares behind the pawn.")},
      {heading:t("环绕摄影的视角覆盖","Coverage from a circular capture"),
        ...guided('apple',t('全角度 · 苹果','All angles · Apple'),
        t("不同高度的照片记录了苹果顶部、侧面和缺口的形状。","Several camera heights reveal the top, sides and missing piece."),
        {...plate('photogram-sphere',t('同一颗苹果的环绕照片','One apple from all sides'),archive),apple:true})},
      {heading:t("照片匹配与点云重建","Image matching and point clouds"),...guided('views',t('点云重建','Point cloud'),t("从移动镜头选取重叠帧，匹配同一点，估计机位并重建点云。","Match points across frames to recover camera poses and 3D points."),
        plate('scan-front',t('正面仍有屋顶轮廓','The roof from the front'),archive),
        {...plate('photogram-fail',t('远景 · 原始点云截图','Original point cloud'),archive),
          illustration:plate('cloud-detail',t('远景 · 散落的边缘','Scattered edges'),t('AI 重绘示意','AI-redrawn illustration'))})}
    ],sources:[link('Agisoft Metashape','https://www.agisoft.com/pdf/metashape_2_3_en.pdf#page=22')]});

  page('sam','stage-switcher',t('2015 – 2023   ·   视觉识别','2015 – 2023   ·   Visual recognition'),
    t("目标检测与图像分割","Object detection and segmentation"),
    t("YOLO 检测物体的位置和类别，右图把腾空的人识别成了飞机。","YOLO labels an airborne person as a plane."),
    {tabs:[
      tab('yolo',t('2015 · YOLO 目标检测','2015 · YOLO detection'),
        plate('recognition-munch',t('《呐喊》中的人物','The figure in The Scream'),'Redmon et al. · Fig. 6'),
        plate('recognition-flight',t('腾空的人与两辆车','A person in midair and two cars'),'Redmon et al. · Fig. 6')),
      guided('instances',t('2017 · Mask R-CNN 实例分割','2017 · Mask R-CNN instances'),t("同一类别的每个物体都有单独的蒙版，两位行人分别标为橙色和蓝色。","Separate masks mark the pedestrians in orange and blue."),
        plate('recognition-people',t('行人、伞与背包','People, umbrellas and a backpack'),'He et al. · Fig. 2'),
        plate('recognition-table',t('单把椅子的蒙版','A mask for each detected chair'),'He et al. · Fig. 2')),
      {id:'masks',label:t('2023 · SAM 选区','2023 · SAM masks'),
        hint:t("SAM 自动生成一组候选蒙版，颜色用来区分区域。","Colours distinguish the masks proposed by SAM."),
        before:plate('case-sam-photo',t('照片','Photograph')),after:plate('case-sam-masks',t('自动蒙版','Automatic masks'))}
    ],sources:[link('YOLO','https://arxiv.org/pdf/1506.02640#page=8'),link('Mask R-CNN','https://arxiv.org/pdf/1703.06870#page=2'),link('SAM','https://github.com/facebookresearch/segment-anything/blob/dca509fe793f601edb92606367a655c15ac00fdf/notebooks/automatic_mask_generator_example.ipynb')]});

  const survey = 'https://isprs-archives.copernicus.org/articles/XL-5-W4/229/2015/isprsarchives-XL-5-W4-229-2015.pdf';
  const splats = 'https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/';
  page('capture-views','stage-switcher','NeRF / 3D Gaussian Splatting',
    t("从多个机位合成新视角","New views from overlapping photos"),
    t("环绕拍摄时，让相邻的两张照片都看到同一扇窗。","Keep one window in both photos."),
    {tabs:[
      {id:'shoot',label:t('01 · 环绕拍摄','01 · Capture'),diagram:'capture-orbit',step:0},
      {id:'match',label:t('02 · 匹配机位','02 · Match views'),diagram:'capture-orbit',step:1,hint:t("相邻画面中的窗框和墙角提供对应点，用于估计相机位置和朝向。","Matching corners helps locate each camera.")},
      {id:'fit',label:t('03 · 新视角','03 · New view'),diagram:'capture-orbit',step:2,
        hint:t('在 A、B 之间加一个机位 C，AI 会画出哪几扇窗？','Which windows should appear at C, between A and B?')}
    ],sources:[link('NeRF',paper('2003.08934')),link('3DGS',splats)]});

  page('three-gen-3d','stage-switcher',t('三维重建   ·   点云 / NeRF','3D reconstruction   ·   Point clouds / NeRF'),
    t("激光扫描与摄影测量","Laser scanning and photogrammetry"),
    t("同一座建筑的两组点云，右图由 670 张航拍照片重建。","The same building from a scan and 670 photos."),
    {tabs:[
      tab('points',t('01 · 实测点云','01 · Point clouds'),
        plate('verginese-leica',t('Leica C10 · 地面激光扫描','Leica C10 · Terrestrial scan'),'Bolognesi et al. · 2015 · Fig. 3',survey+'#page=2','light'),
        plate('verginese-photoscan',t('Agisoft PhotoScan · 摄影测量','Agisoft PhotoScan · Photogrammetry'),'Bolognesi et al. · 2015 · Fig. 24',survey+'#page=6','light')),
      {heading:t("NeRF 的新视角合成","Novel views with NeRF"),...guided('nerf','02 · NeRF',t("NeRF 从多视角照片学习场景，沿视线合成新机位的画面。","NeRF learns from photographs and renders a new view along camera rays."),{
          ...plate('nerf-capture-1',t('实物环拍截帧','Capture stills'),'2022-04-13'),
          angles:[plate('nerf-capture-1',t('正面','Front')),plate('nerf-capture-2',t('侧面','Side')),plate('nerf-capture-3',t('俯视','Above')),{...plate('nerf-reconstruction',t('重建','Reconstruction')),rebuilt:true}]
        },workFilm('nerf-view',t('NeRF 新视角','NeRF novel views'),'IG · 2022-04-13'))}
    ],sources:[link('ISPRS · 2015',survey+'#page=6'),link('NeRF','https://www.matthewtancik.com/nerf')]});

  page('splat','stage-switcher',t('多视角采集与重建','Multi-view capture and reconstruction'),
    t("环拍与 3DGS 实例","Capture and a 3DGS study"),
    t("换个角度，看环拍时记录的场景。","Explore a captured scene from a new angle."),
    {autoAdvance:['capture','gs'],tabs:[
      {heading:t("手机环拍与重建","Phone capture and reconstruction"),...guided('capture',t('01 · 手机环拍','01 · Phone'),t("手机录屏记录了拍摄路线、点状重建和视角变化。","Follow the phone’s path through the point cloud."),workFilm('capture',t('从环拍到新视角','Capture and new views'),t('手机演示 · 00:33','Mobile demo · 00:33'),[cue(0,'采集','Capture'),cue(11,'点云','Points'),cue(17,'漫游','Explore')]))},
      {heading:t("3DGS 为什么没能收敛","Why this 3DGS fit failed"),...guided('gs',t('02 · 失败案例','02 · Failed fit'),t("拍摄时猫一直在动，各个机位拍到的轮廓对不上，重建没有收敛。","The cat kept moving, so its outlines no longer matched."),
        workFilm('gaussian',t('移动中的猫','Cat in motion'),'3DGS · IG · 2023-10-13',[cue(2,'侧面','Side'),cue(9,'转向','Turn')]))}
    ],sources:[link('3DGS',splats)]});

  page('feedforward-3d','stage-switcher','2024   ·   Tripo / TripoSR',
    t("从单张插画生成三维模型","A 3D model from one illustration"),
    t("左侧是绘造社的原画，右侧是 Tripo 生成的模型。","A DAS drawing beside the rotating Tripo model."),
    {tabs:[
      tab('studio',t('我的试验 · Tripo','Studio · Tripo'),{...plate('das-reference',t('绘造社 · 建筑插画','Drawing Architecture Studio'),t('原帖图 5 · @xhanqiu','Image 5 · @xhanqiu'),instagram),linkLabel:account},workFilm('das-turn',t('模型转台','Model turntable'),'Tripo · IG · 2024-10-22')),
      {id:'das',label:t('四个视角','Four views'),hint:t("同一个模型的四个角度，包含插画中未显示的屋顶和背面。","Four views reveal the hidden roof and rear."),...workReel(['das-view-1','das-view-2','das-view-3','das-view-4'],
        [t('仰视','Below'),t('侧面','Side'),t('斜俯视','Oblique'),t('顶视','Top')],'Tripo · IG · 2024-10-22')},
      {id:'paper',label:t('论文案例 · TripoSR','Paper · TripoSR'),hint:t("TripoSR 论文用一张椅子照片演示单图重建。","TripoSR reconstructs a chair from one photo."),...reel(['input','1','2','3'].map(key=>'space-alt-chair-'+key),[t('输入照片','Input'),t('网格 · 斜前','Mesh · Front'),t('网格 · 侧后','Mesh · Side'),t('网格 · 背面','Mesh · Back')],
       'D. Tochilkin et al. · TripoSR · Fig. 1 (cropped)','https://arxiv.org/pdf/2403.02151#page=1',0,'light')}
    ],sources:[link(t('论文图 · CC BY 4.0','Paper figure · CC BY 4.0'),'https://creativecommons.org/licenses/by/4.0/')]});

  const bananaPrompt = t('“把博物馆用胶带粘在香蕉上。”','“The museum was taped to the banana.”');
  page('vqgan-clip-venice','stage-switcher','2021   ·   VQGAN + CLIP',
    t('用文字引导 VQGAN 生成图像','Guiding VQGAN with text'),
    '“The museum was taped to the banana.”',
    {tabs:[
      {id:'comparison',label:t('作品对照','Works')},
      {id:'chain',label:t('制作流程','Process'),heading:t('从香蕉原图到三维模型','From the banana to a 3D model'),hint:bananaPrompt},
      {id:'explain',label:t('看原理','How it works'),heading:t('VQGAN 画图，CLIP 打分','VQGAN draws, CLIP scores'),hint:bananaPrompt}
    ],clipChain:[
      {label:t('原图','Original'),credit:'Andy Warhol',
        exhibit:plate('warhol-banana',t('香蕉原图','Banana artwork'),'Andy Warhol',null,'light'),
        note:t('原图里有一根香蕉，文字里还多了一座博物馆。','The picture shows a banana. The words add a museum.')},
      {label:t('生成过程','Generation'),credit:'David Ruy × Addin Cui',
        exhibit:workFilm('banana',t('香蕉与博物馆','Banana study'),'David Ruy × Addin Cui · IG 2021-10-07',[cue(0,'起点','Start'),cue(9,'体量','Volume')]),
        note:t('VQGAN 画一版。CLIP 看图和这句话有多像，给画面打分。','VQGAN draws a version. CLIP scores how well it matches the sentence.')},
      {label:t('结果图','Result'),credit:'VQGAN + CLIP',
        exhibit:plate('banana-final',t('生成结果 · 视频末帧','Generated image · Last frame'),'David Ruy × Addin Cui · 2021',instagram),
        note:t('程序按分数改图，再打分。反复几轮，香蕉周围出现了展厅。','The program revises the image and CLIP scores it again. A gallery takes shape.')},
      {label:t('手工三维建模','3D modelling by hand'),credit:'Ruy Klein · 2021',
        exhibit:plate('venice-vqgan-banana',t('雕塑构想','Sculpture study'),'Ruy Klein · 2021'),
        motion:{...film('ruy-klein-turn',t('香蕉雕塑旋转展示','Rotating banana sculpture'),'Ruy Klein · 2021'),
          src:image('venice-vqgan-banana')},
        note:t('设计师补上背面。模型一转，就能看出香蕉有多厚。','The designer models the back. As the banana turns, you can see how thick it is.')}
    ],sources:[link('DeViSE','https://research.google/pubs/devise-a-deep-visual-semantic-embedding-model/'),link('CLIP','https://openai.com/index/clip/'),link('VQGAN + CLIP',paper('2204.08583'))]});

  chapter('language', '05 · 图文与扩散', '05 · Text and diffusion', '图文与扩散', 'Text and diffusion');

  const studySet = (key,zh,en,credit) => workReel(
    zh.map((_,i)=>key==='timber' ? 'studio-wood-'+String(i+1).padStart(2,'0') : 'lab-'+key+'-'+(i+1)),zh.map((label,i)=>t(label,en[i])),credit);
  const timber = studySet('timber',
    ['方孔','体块','斜网','切口','木肋','曲面','横梁','楼板','桁架','弯带'],
    ['Opening','Mass','Lattice','Cuts','Ribs','Curve','Beams','Floors','Truss','Ribbon'],
    'Stable Diffusion · IG · 2022-09-08');
  const ebmPaper = paper('1903.08689');
  page('energy-model','stage-switcher',t('能量模型与扩散','Energy and diffusion'),
    t('能量模型怎样生成图像？','How does an EBM make an image?'),
    t('看第二列的披萨和蝴蝶，什么时候能认出它们？','Watch the second column. When do you see a pizza and a butterfly?'),
    {tabs:[
      {id:'energy',label:t('EBM 采样','EBM sampling'),study:'energy',
        exhibit:{...film('energy-model',t('ImageNet 采样','ImageNet sampling'),'Yilun Du & Igor Mordatch · 2019',ebmPaper),linkLabel:t('论文','Paper')},
        samples:[0,3,9].map(second=>({...plate('ebm-step-'+second,t(second+' 秒',second+' s'),'Du & Mordatch · 2019'),second}))},
      {id:'diffusion',label:t('从噪声到木构','From noise'),study:'diffusion',
        heading:t('Stable Diffusion 怎样画木构？','How does Stable Diffusion draw?'),
        hint:t('逐步去噪，先看大轮廓，再看方孔和木纹。','Watch the shape, openings and wood grain emerge.'),
        exhibit:timber.frames[0]},
      {id:'img2img',label:t('图生图接力','Image to image'),study:'img2img',
        heading:t('用上一张图生成下一张','From one image to the next'),
        hint:t('这一组示意中，两张图差别越大，加的噪声越多。','Larger changes are shown with more noise.'),
        // Relative image distances from tools/timber_noise.py, in publication order.
        pictures:timber.frames,noisePercent:[35,39,36,80,76,44,75,47,51]},
      {id:'wood',label:t('木构十图','Ten timber studies'),autoReverse:true,
        heading:t('木构十图','Ten timber studies'),
        hint:t('哪一张里，木板开始弯成了曲面？','When do the straight boards start to curve?'),
        ...timber}
    ],sources:[link(t('扩散 · 2015','Diffusion · 2015'),'https://proceedings.mlr.press/v37/sohl-dickstein15.html'),
      link(t('得分估计 · 2019','Score model · 2019'),paper('1907.05600')),link('DDPM · 2020',paper('2006.11239'))]});

  const portfolio = link(account,instagram);
  const studioPlate = (file,zh,en,credit) => ({
    ...plate('lab-'+file,t(zh,en),credit,instagram),linkLabel:account
  });

  page('latent-diffusion','stage-switcher','2022   ·   DALL·E 2',
    t('DALL·E 2 的三组文生图试验','Three DALL·E 2 studies'),
    t('同一句话能画出几种不同的构图？','How many compositions can one sentence suggest?'),
    {tabs:[
      {id:'museum',label:t('香蕉与博物馆','Banana and museum'),heading:t("DALL·E 2 的香蕉与博物馆","A banana and a museum in DALL·E 2"),
        hint:t("“The museum is taped to the banana.” 同一句文字生成了四种构图。","Four takes on “The museum is taped to the banana.”"),
        ...studySet('museum',['斜穿','穿顶','托举','缠绕'],['Diagonal','Through the roof','Support','Wrapped'],'David Ruy × Addin Cui · OpenAI DALL·E 2 · IG 2022-06-16')},
      {id:'court',label:t('枇杷树 · 庭院','Courtyard'),heading:t("《项脊轩志》中的庭院","The courtyard in Xiangji Xuan Zhi"),
        hint:t("“庭有枇杷树，吾妻死之年所手植也，今已亭亭如盖矣。” 归有光《项脊轩志》","The loquat tree comes from Gui Youguang’s essay."),
        ...studySet('court',['树下','院墙','树枝','檐口','门洞','窗格'],['Under the tree','Wall','Branches','Eaves','Door','Window'],t('DALL·E 2 · 本地原图 · 2022-06-17','DALL·E 2 · Local files · 2022-06-17'))},
      {id:'loquat',label:t('枇杷树 · 画意','Painted gardens'),heading:t("枇杷树的绘画变体","Painterly studies of the loquat tree"),
        hint:t("同一段文字生成的另一组图像，画面中出现了亭子、长凳和远山。","The same passage yields pavilions, benches and hills."),
        ...studySet('loquat',['树荫','山水','檐角','长凳','暮色','院落'],['Shade','Hills','Eaves','Bench','Dusk','Garden'],'DALL·E 2 · IG · 2022-06-17')}
    ],sources:[link('DALL·E 2',paper('2204.06125'))]});

  page('carved-rooms','sequence',t('2022   ·   DALL·E 2','2022   ·   DALL·E 2'),
    t("DALL·E 2 的九间木雕卧室","Nine carved bedrooms in DALL·E 2"),
    t("床的位置相近，天花、隔断和窗户的形状各有变化。","Ceilings, partitions and windows vary around the bed."),
    {autoReverse:true,...studySet('room',['折面','圆角','尖顶','雕纹','格栅','拱肋','梁架','曲墙','浮雕'],['Folds','Curve','Peak','Carving','Screen','Ribs','Beams','Wall','Relief'],'DALL·E 2 · IG · 2022-07-11'),sources:[portfolio]});

  page('blocks','stage-switcher','2022 – 2023   ·   DALL·E 2 / DreamStudio',
    t("DALL·E 2 的庭院扩图","Outpainting a garden in DALL·E 2"),
    t("从树下的步道向两端拖动，观察庭院的透视和色彩变化。","Drag to either end to see colour and perspective change."),
    {tabs:[
      {id:'widen',label:t('庭院扩图','Garden panorama'),panorama:Array.from({length:13},(_,i)=>image('courtyard-'+String(i+1).padStart(2,'0')))},
      {heading:t("DreamStudio 的木块实验","Block studies in DreamStudio"),...guided('cubes',t('木块实验','Block studies'),t("木块之间的接缝逐渐弯曲，中央形成了开口。","The joints curve and an opening appears in the centre."),
        plate('blocks-proposal',t('木块组合','Blocks'),'DreamStudio · 2023',null,'light'),
        plate('dreamstudio-curve',t('曲面','Curve'),'DreamStudio · 2023',null,'light'),
        plate('dreamstudio-opening',t('开口','Opening'),'DreamStudio · 2023',null,'light'))}
    ],sources:[portfolio]});

  page('stable-diffusion','stage-switcher',t('2023   ·   Stable Diffusion 图生图','2023   ·   Stable Diffusion img2img'),
    t("Stable Diffusion 图生图试验","Stable Diffusion image-to-image"),
    t("输入是一张透明方块的透视图，输出将后缘处理成木盒的内壁。","The cube’s back edges become the inside of a wooden box."),
    {tabs:[
      tab('block',t('输入与结果','Input and result'),
        plate('lab-block-sketch',t('透视图 · 透过前面看后缘','Sketch · Visible rear edges'),t('录屏 · 2023-12-22','Recording · 2023-12-22')),
        studioPlate('block-result','生成图 · 木纹与内壁','Output · Grain and inner walls','Stable Diffusion · 2023-12-22')),
      guided('record',t('操作回放','Recording'),t("提示词是「蓝天下的木块」，方块的后缘变成了盒口。","A wooden block under a blue sky becomes an open box."),
        workFilm('block-img2img',t('从方块到木盒','Cube to box'),t('录屏 · 2023-12-22','Recording · 2023-12-22'),[cue(0,'透视图','Sketch'),cue(4.2,'生成预览','Preview'),cue(6.3,'木盒','Box')]))
    ],sources:[portfolio]});

  const modelView=plate('library-model',t('模型内景','Model interior'),'SCI-Arc · 2016');
  const guideView=plate('library-ink',t('模型线稿','Model drawing'),'LineArt');
  const finishes=[
    ['oak',t('浅木','Oak'),t('木顶下方，远处仍能看到门洞。','Look for the doorway beneath the timber ceiling.')],
    ['glass',t('玻璃','Glass'),t('对照折面和玻璃顶，看看门洞上方的转角。','Follow the folded roof and compare the daylight.')],
    ['bronze',t('金属','Metal'),t('留意左侧的透光孔和地面上的光斑。','Compare the perforated screen and the light on the floor.')],
    ['stone',t('石材','Stone'),t('远处的门洞变成了墙面上的一块亮光。','The door becomes a rectangle of light on the wall.')]
  ];
  const photoSetup=t('ControlNet · LineArt + 摄影 LoRA','ControlNet · LineArt + photo LoRA');
  const views=finishes.map(([id,label,hint])=>({
    id:'library-'+id,label,hint,portrait:true,inspect:true,
    before:modelView,after:plate('library-'+id,t('生成图','Generated image'),photoSetup)
  }));
  const references=[
    plate('library-ref-2',t('树池上方的弧形顶棚','a rounded ceiling over indoor trees'),'Heydar Aliyev Center · © Mahmoodrezamo','https://commons.wikimedia.org/wiki/File:Heydar_Aliev_Interior_2.jpg'),
    plate('library-ref-7',t('两片白墙之间的高窗','a tall glass window between curving white gallery walls'),'Guggenheim Bilbao · © Elch33','https://commons.wikimedia.org/wiki/File:Guggenheim_museum_bilbau_inside.jpg'),
    plate('library-ref-10',t('候车厅里的长条天窗','white columns and a long skylight'),'Jiaxing Station · © DF7C5100','https://commons.wikimedia.org/wiki/File:CR_Jiaxing_Railway_Station_North_Waiting_Area.jpg'),
    plate('library-ref-11',t('金属桁架和粉红色连桥','a steel and glass terminal with salmon pink cladding and bridges'),'Kansai Airport · © Wpcpey','https://commons.wikimedia.org/wiki/File:Kansai_International_Airport_Terminal_1_Interior1_2014.jpg')
  ];
  const hallSet=studySet('recital',['放射顶','灯带','白色格栅','环形灯槽'],['Radial canopy','Light strips','White baffles','Ring lighting'],'Stable Diffusion · LoRA');
  const makeChapters = list => list.map(([,label],i)=>({time:i*4,label}));
  const chapters=makeChapters(finishes);
  const drawingChapters=makeChapters(['bronze','glass','oak','stone'].map(name=>finishes.find(([id])=>id===name)));
  page('controlnet','stage-switcher','Stable Diffusion 1.5   ·   ControlNet / LineArt',
    t('ControlNet 怎么控制构图','Guiding composition with ControlNet'),
    t('从图书馆模型的内景照片里提取线稿。','Line art traces the folded roof and doorway.'),
    {tabs:[
      {id:'control-guide',label:t('01 · ControlNet 原理','01 · ControlNet'),guidance:'controlnet',
        subject:modelView,drawing:guideView,result:views[1].after},
      {id:'outlines',label:t('02 · 轮廓对照','02 · Compare edges'),heading:t('一张线稿，四种材质','One drawing, four finishes'),comparisons:views},
      {heading:t('从模型照片到室内图','From scale model to interior'),...guided('line-film',t('03 · 生成回放','03 · Generation'),t('左边是模型内景，中间是线稿，右边逐步去噪。','Model at left, lines in the middle, denoising at right.'),
        workFilm('library-lineart',t('图书馆模型 · 生成过程','Library model · Denoising'),photoSetup,chapters))}
    ],sources:[portfolio,link('ControlNet',paper('2302.05543')),link('LineArt','https://huggingface.co/lllyasviel/control_v11p_sd15_lineart')]});

  page('lora-studio','stage-switcher','Stable Diffusion 1.5   ·   LoRA',
    t('在本地训练 LoRA','Training a LoRA locally'),
    t('我们在本地训练了两个 LoRA，一个学室内摄影，一个学建筑绘图。','We trained two LoRAs locally, one on interior photos and one on drawings.'),
    {tabs:[
      {id:'studio-guide',label:t('01 · LoRA 原理','01 · LoRA'),guidance:'lora',references,outputs:hallSet.frames},
      {heading:t('用绘造社的轴测图训练 LoRA','Training on DAS axonometrics'),...guided('lora-film',t('02 · 室内试验','02 · Interiors'),
        t('同一张模型照，改用简化线稿、原版 ControlNet 和绘图 LoRA。','Same photo, simpler lines, stock ControlNet and our drawing LoRA.'),
        {...workFilm('library-lora',t('同一张线稿，四组室内','One drawing, four interiors'),'SD 1.5',drawingChapters),
          still:plate('das-training-details',t('绘造社 · 建筑图局部','Drawing Architecture Studio · Architectural details'),t('空间组画、脏街 42 号楼、正阳门下 · 训练样本','Room and streetscape details · Training samples'),'https://www.d-a-s.cn/cn/drawing.php'),
          detailLabel:t('看训练图','Training images'),
          comparisonLabels:t(['模型原照','LineArt 线稿','自训绘图 LoRA'],['Model photo','Line art','Our drawing LoRA'])})},
      {heading:t('给阅览室的轴测图上色','Colouring a library cutaway'),...guided('reading-cutaway',t('03 · 轴测线稿','03 · Cutaway'),
        t('同一张线稿，比较加绘图 LoRA 前后的书架和桌面。','Compare the shelves and tables with and without the drawing LoRA.'),
        plate('reading-lines',t('阅览室线稿','Reading room'),t('为这次试验绘制的轴测示意','An axonometric drawn for this test')),
        plate('reading-base',t('ControlNet · 无 LoRA','ControlNet · No LoRA'),t('固定线稿、描述和种子','Same lines, prompt and seed')),
        plate('reading-drawing',t('加上自训 LoRA','With our LoRA'),t('在绘造社的建筑图上训练','Trained on drawings by DAS')))},
      {id:'concert',label:t('04 · 音乐厅','04 · Concert halls'),heading:t('用摄影 LoRA 生成四座音乐厅','Four halls with the photo LoRA'),
        hint:t('换回第一个 LoRA，只用文字描述四种顶棚。','Back to the first LoRA, with text alone to describe each ceiling.'),
        ...hallSet}
    ],sources:[portfolio,link('LoRA',paper('2106.09685')),link('Stable Diffusion','https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5')]});

  page('multimodal-web','stage-switcher',t('2018 – 2025   ·   图像引导','2018 – 2025   ·   Image guidance'),
    t("CNN 风格迁移","CNN style transfer"),
    t("一张风格图提供纹理，建筑照片保留立面的轮廓。","A style image supplies texture. The photograph guides the façade’s shape."),
    {tabs:[
      tab('texture',t('2018 · CNN 风格图','2018 · CNN'),
        plate('sciarc-p30-content',t('建筑摄影','Photograph')),plate('sciarc-p30-style',t('风格图 · 大理石雕塑','Style · Marble')),
        plate('sciarc-p30-out',t('迁移结果','Style transfer'),studio)),
      {heading:t("用棋马训练 3D GAN","Training a 3D GAN on chess knights"),...guided('dataset',t('2019 · 3D GAN 数据集','2019 · 3D GAN'),t("马头、脖子和底座都由小方块拼成，每个小方块叫作体素。","The model builds each knight from tiny cubes called voxels."),
        {...plate('voxels-only',t('棋马数据集、训练过程与生成结果','Chess knights, training snapshots and generated forms'),team,undefined,'light'),knights:true})},
      {heading:t("LoRA 与 ControlNet","LoRA and ControlNet"),...guided('layout','LoRA + ControlNet',t("10 张室内照片训练 LoRA，模型内景的线稿引导构图。","A small image set trains the LoRA. A drawing guides the layout at inference."),modelView,views[1].after)},
      {heading:t("参考图与文字指令","Image and instruction"),...guided('instruction',t('2025 · 图像与指令','2025 · Image + text'),t("输入海报和一句指令，把「霓裳汉服社」改成「通义实验室」。","Use the poster and one instruction to change 霓裳汉服社 to 通义实验室."),
        plate('case-edit-original',t('参考图 · 原海报','Reference poster'),'Canva 可画'),plate('case-edit-title',t('按指令替换标题','Revised title'),'Qwen-Image-Edit','https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md'))}
    ],sources:[link('3D GAN',paper('1610.07584')),link('LoRA',paper('2106.09685')),link('ControlNet',paper('2302.05543'))]});

  const caiDiary='https://mailchi.mp/caiguoqiang/aicaipressrelease';
  const caiTokyo='https://caiguoqiang.com/projects/projects-2023/ramble-in-the-cosmos-from-primeval-fireball-onward/';
  const caiEarth='https://caiguoqiang.com/projects/project-2013/falling-back-to-earth/';
  const caiMOCA='https://caiguoqiang.com/projects/projects-2012/la-moca/';
  const caiNY='https://caiguoqiang.com/projects/projects-2008/i-want-to-believe-srgm/';
  const caiFire='https://caiguoqiang.com/projects/projects-2015/';
  const caiFootage='https://www.thepaper.cn/newsDetail_forward_22806977';
  const caiCredit='Cai Studio / E.I. Art · 2023';
  page('cai-guo-qiang','storyboard','2017 – 2023   ·   Cai Guo-Qiang / cAI™',
    t('蔡国强与 cAI 的《月亮上的画布》','Cai and cAI · Canvas on the Moon'),
    t('蓝色的地球第一次出现在哪一步？','When does the blue Earth first appear?'),
    {exhibit:plate('cai-strip',t('蔡国强与 cAI 的创作过程','Cai Guo-Qiang’s process with cAI'),'Cai Studio / E.I. Art · 2023','https://caiguoqiang.com/projects/projects-2023/'),
      archiveDiagram:plate('cai-workflow',t('原稿 · 蔡国强与 cAI 的创作流程','Archive · Cai Guo-Qiang and cAI'),'Cai Studio / E.I. Art · 2023','https://mailchi.mp/caiguoqiang/aicaipressrelease','light'),
      // Each archive thumbnail represents the collection, not a claim of sample membership.
      collection:[
        plate('cai-reference',t('《外星人基地》手稿','Earth SETI Base · Ink study'),'Cai Guo-Qiang · 1991',caiDiary),
        plate('cai-heritage',t('《遗产》','Heritage'),'2013 · QAGOMA',caiEarth),
        plate('cai-sky-ladder',t('《天梯》','Sky Ladder'),'2015 · Cai Studio',caiFire),
        plate('cai-head-on',t('《撞墙》','Head On'),'2006 · Jon Linkins / QAGOMA',caiEarth),
        plate('cai-earth','Peaceful Earth','2020 · Wen-You Cai / Cai Studio',caiTokyo),
        plate('cai-mystery-circle','Mystery Circle','2012 · Joshua White / MOCA',caiMOCA),
        plate('cai-inopportune','Inopportune: Stage One','2004 · David Heald / Guggenheim',caiNY),
        plate('cai-seti',t('《外星人基地》','Earth SETI Base'),'1991 · Mengjia Zhao / Cai Studio',caiTokyo),
        plate('cai-nostalgia','Nostalgia for Homeland','2020 · Wen-You Cai / Cai Studio',caiTokyo),
        plate('cai-pyramid','Inverted Pyramid on the Moon','1991 · André Morin / Fondation Cartier',caiTokyo),
        plate('cai-eucalyptus',t('《桉树》','Eucalyptus'),'2013 · Jon Linkins / QAGOMA',caiEarth),
        plate('cai-milonga','Life is a Milonga: Tango Fireworks for Argentina','2015 · Cai Studio',caiFire),
        plate('cai-space','Space No. 1','1988 · Cai Studio',caiTokyo),
        plate('cai-arrows',t('《草船借箭》','Borrowing Your Enemy’s Arrows'),'1998 · Hiro Ihara / Cai Studio',caiNY),
        plate('cai-qmoca','QMoCA’s Universe','2022 · Mengjia Zhao / Cai Studio',caiTokyo),
        plate('cai-galaxy','Frolicking on Ice in the Galaxy','2020 · Wen-You Cai / Cai Studio',caiTokyo),
        plate('cai-crop-circles','Crop Circles','2012 · Joshua White / MOCA',caiMOCA),
        plate('cai-abode','Human Abode','1989 · Cai Studio',caiTokyo)
      ],
      // Art archive (150), gutter (9), then the original strip (900).
      steps:[
        [75,'用作品训练','Train on art'],[218,'文字生成图像','Text to image'],
        [330,'手动叠图','Layer images'],[421,'照图搭建模型','Build a model'],
        [511,'用文字改图','Edit with text'],[627,'搭建过程拍摄','Film the setup'],
        [783,'cAI 实时反馈','Live cAI response'],[975,'爆炸实拍','Film the ignition']
      ].map(([position,zh,en])=>({position,title:t(zh,en),caption:t(en,zh)})),
      tabs:[
        {id:'process',label:t('八步流程','Process')},
        {id:'layers',label:t('生成与叠图','Image studies'),hint:t('蔡国强贴入地球后，cAI 又给出了两种倒影。','After Cai added Earth, cAI proposed two more reflections.'),
          exhibits:[
            plate('cai-suggestions',t('02　cAI 给出的四个方案','02　Four proposals by cAI'),caiCredit,caiDiary),
            plate('cai-layer',t('03　蔡国强叠入地球','03　Cai adds Earth'),caiCredit,caiDiary),
            plate('cai-mirror-a',t('再生成　镜面中的地球','Next study　Earth in the mirror'),caiCredit,caiDiary),
            plate('cai-mirror-b',t('再生成　破碎的镜面','Next study　The broken mirror'),caiCredit,caiDiary)
          ]},
        {id:'footage',label:t('现场与反馈','Live footage'),hint:t('看下方的搭建画面怎样改变上方的画。','Watch how the setup below changes the image above.'),
          exhibits:[
            {...plate('cai-live',t('06 搭建过程拍摄 → 07 cAI 实时反馈','06 Setup → 07 Live cAI response'),caiCredit,caiFootage),clip:'cai-live'},
            {...plate('cai-flash',t('08 爆炸实拍','08 Ignition on camera'),caiCredit,caiFootage),clip:'cai-flash'}
          ]},
        {id:'screen',label:t('火药屏风','The screen'),hint:t('七扇屏风，火药在玻璃和镜面上留下痕迹。','Gunpowder marks across seven panels of glass and mirror.'),
          exhibit:plate('cai-screen',t('《月亮上的画布》','Canvas on the Moon'),'2023 · Mengjia Zhao / Cai Studio',caiTokyo)}
      ],
      sources:[link('Cai Studio / E.I. Art','https://caiguoqiang.com/projects/projects-2023/'),link(t('创作记录','Studio notes'),caiDiary),link('Getty · WE ARE','https://archive.pst.art/en/events/cai')]});

  chapter('film', '06 · 生成视频', '06 · Video generation', '生成视频', 'Video generation');

  page('masterpiece','stage-hero','2023   ·   Coca-Cola',
    t("《Masterpiece》的画风转场与合成","Compositing in Masterpiece"),
    t("两处高亮标出 AI 参与的入画转场和面部特写。","Two highlights show AI work on a transition and a close-up."),
    {exhibit:film('coke','Masterpiece','Coca-Cola · 01:52','https://www.youtube.com/watch?v=VGa1imApfdg',[
      cue(23,'沃霍尔 - 可口可乐 [4]','Warhol - Coca-Cola [4]'),
      cue(30,'特纳 - 海难','Turner - The Shipwreck'),
      cue(47,'蒙克 - 呐喊','Munch - The Scream'),
      {...cue(56,'梵高 - 阿尔勒的卧室','Van Gogh - Bedroom in Arles'),ai:true},
      {...cue(80,'特哈达 - 自然邂逅','Tejada - Natural Encounters'),ai:true},
      cue(106,'维米尔 - 戴珍珠耳环的少女','Vermeer - Girl with a Pearl Earring')
    ]),sources:[
      link('D&AD','https://www.dandad.org/work/annual-2023/behind-the-work/how-to-stop-worrying-and-learn-to-love-ai-according-to-the-team-behind-coca-colas-masterpiece'),
      link('Digiday','https://digiday.com/future-of-tv/future-of-tv-briefing-how-generative-ai-tools-are-speeding-up-video-production-processes/'),
      link(t('制作花絮','Making of'),'https://electrictheatre.com/work/the-coca-cola-company-the-making-of-masterpiece')
    ]});

  const frames = (prefix, times, credit, url) => reel(times.map((_,i)=>prefix+(i+1)),times.map(time=>time+' s'),credit,url);
  const tokyo = 'https://openai.com/index/sora/';

  page('sora','stage-switcher','2024 – 2025   ·   Sora / Hailuo / Veo 3.1',
    t("生成视频中的建筑与空间","Architecture in generated video"),
    t("Sora 的四段木雕空间试验，每段 5 秒。前两段从相似的室内画面出发。","Four five-second Sora studies begin in carved interiors."),
    {autoAdvance:['work','scale'],tabs:[
      tab('work',t('Sora · 木雕','Sora · Interiors'),workFilm('sora-wood',t('木雕空间','Carved spaces'),'Sora · IG · 2024-12-17',[
        cue(0,'亮窗','Window'),cue(5,'枝椅','Branches'),cue(10,'庭院','Courtyard'),cue(15,'屏风','Screen')])),
      {id:'scale',label:t('海螺 · 尺度','Hailuo · Scale'),
        heading:t('竖屏镜头中的建筑尺度','Architectural scale in a vertical shot'),
        hint:t('镜头从塔楼移向街面，汽车和行人先后进入画面。','The camera moves from a tower to cars and pedestrians.'),
        exhibit:workFilm('hailuo-scale','What scale?','Hailuo · IG · 2025-05-12',[
          cue(0.16,'塔楼','Tower'),cue(2.8,'车辆','Cars'),cue(5.35,'行人','Pedestrians')]),
        strip:[1,2,3].map(i=>({src:image('scale-still-'+i)}))},
      {id:'veo',label:t('Veo · 建筑','Veo · Buildings'),
        heading:t('Veo 3.1 的建筑镜头试验','Architecture in Veo 3.1'),
        hint:t('Fake Revit 的八段建筑镜头，每段约 8 秒。','Eight Fake Revit clips, about eight seconds each.'),
        playlist:[
          ['曲面外壳','Curved shell'],['玻璃转角','Glass corner'],['金属立面','Metal façade'],['双筒与屋架','Twin stacks'],
          ['白色网架','Space frame'],['砖墙凹口','Brick recess'],['弧形坡道','Curved ramp'],['底部支撑','Columns']
        ].map(([zh,en],i)=>workFilm('veo-'+(i+1),t(zh,en),'Veo 3.1 · IG · 2025-12-14'))},
      {...tab('film',t('Sora · 东京','Sora · Tokyo'),{fps:30,frameCount:1799,...film('sora','Tokyo Walk','OpenAI · 01:00',tokyo,[cue(12,'左侧路人','Pedestrian'),cue(35,'红衣远景','Wide shot'),cue(52,'领口特写','Neckline')])}),
        heading:t('Sora 的东京街景','Tokyo Walk by OpenAI'),
        hint:t('OpenAI 的一分钟示例包含街道远景和人物近景。','OpenAI’s one-minute example cuts from a wide street view to a close-up.')},
      {id:'frames',label:t('逐帧看路人','The pedestrian'),heading:t("街景中的行人遮挡","Pedestrian occlusion in Tokyo Walk"),
        hint:t("12.8–13.7 秒，两人交错，深色裤腿被遮挡后出现浅色轮廓。","A pale outline appears as dark trousers disappear at 12.8–13.7 s."),
        detailBoxes:[[480,314,157,180,162,121]],
        ...frames('motion-sora-',['12.800','13.033','13.133','13.200','13.300','13.700'],t('OpenAI · 左后方局部选帧','OpenAI · Left background · Six selected frames'),tokyo)},
      {id:'wardrobe',label:t('对照红衣','Costume check'),heading:t("镜头切换前后的服装细节","Costume detail across a cut"),
        hint:t("领口下方的亮线（36 秒）在近景中变成黑色宽纹（53.2 秒）。","The bright line at 36 s appears as a dark band at 53.2 s."),
        detailBoxes:[[400,300,150,129,90,109],[1096,822,390,350,272,315]],
        exhibits:[
          plate('motion-sora-shirt-1',t('36.000 秒 · 细亮线','36.000 s · Fine bright line'),t('OpenAI · 原片局部','OpenAI · Crop'),tokyo),
          plate('motion-sora-shirt-2',t('53.200 秒 · 黑色宽纹','53.200 s · Wide black stripe'),t('OpenAI · 原片局部','OpenAI · Crop'),tokyo)
        ]}
    ],sources:[portfolio]});

  chapter('world', '07 · 世界模型', '07 · World models', '世界模型', 'World models');

  const trafficPaper = paper('1801.02805');
  page('deep-traffic','stage-switcher','2017   ·   Addin Cui   /   MIT 6.S094',
    t('自动驾驶仿真与强化学习','Learning to drive in a simulator'),
    t('前面有车，红车下一步会选哪条车道？','Which lane will the red car choose next?'),
    {tabs:[
      {id:'drive',label:t('比赛回放','Replay'),study:'traffic',
        exhibit:{...film('deep-traffic',t('红车怎样学会变道','Learning to change lanes'),t('目标是提高平均车速 · 个人最好成绩 63.12 mph','Maximize average speed · Personal best 63.12 mph'),trafficPaper),linkLabel:t('论文','Paper')}},
      {id:'grid',study:'driving',label:t('周围的车','Traffic grid'),
        heading:t('DeepTraffic 怎样选择动作','How DeepTraffic picks an action'),
        hint:t('最右边的橙色网格有多大，红车就能看到多远。','The orange grid at far right limits what the red car sees.'),
        pictures:[plate('traffic-grid',t('模拟车流、位置网格、防撞范围与局部输入','Traffic, occupancy, safety and local input'),'Fridman, Terwilliger & Jenik · MIT · 2018 · Fig. 1','https://arxiv.org/pdf/1801.02805#page=2')],
        steps:[
          [t('记下车距和车速','Map nearby cars'),t('模拟器把七条车道切成小格。哪格有车，就在那格记下车速。','A seven-lane grid records each car’s position and speed.')],
          [t('给五个动作打分','Score five actions'),t('网络只看红车附近的格子，比较左移、右移、加速、减速和保持。','A DQN scores five moves from the local grid. Left, right, faster, slower or steady.')],
          [t('开一段再看成绩','Learn over a drive'),t('防撞系统拦下危险动作。反复试跑后，红车学会怎样提高平均车速。','A safety system blocks risky moves. Practice reveals which choices raise the average speed.')]
        ]},
      {id:'steering',study:'driving',label:t('从视频学转向','Video to steering'),
        heading:t('DAVE-2 从路况学转向','DAVE-2 learns to steer'),
        hint:t('方向盘开始左转时，摄像头拍到了什么？','What did the camera see as the driver turned left?'),
        pictures:[plate('traffic-road',t('模拟器回放实拍道路，亮框内是网络输入','Road footage in the simulator. The bright region feeds the network.'),'Bojarski et al. · NVIDIA · 2016 · Fig. 6','https://arxiv.org/pdf/1604.07316#page=7')],
        steps:[
          [t('同步记录','Record together'),t('三台摄像头拍下路面，同时记录司机怎样打方向盘。','Record three camera views alongside the driver’s steering.')],
          [t('看图猜方向','Match frames to steering'),t('把画面和同一时刻的转向配对。CNN 猜偏了，就根据差距调整。','Match each frame to a steering angle. The CNN learns from its errors.')],
          [t('一帧一次判断','Steer frame by frame'),t('行驶时只看中间摄像头的画面。这个模型负责转向，油门和刹车另算。','One camera now feeds the CNN. It predicts steering only.')]
        ]},
      {id:'prediction',study:'driving',label:t('预测下一刻','Predict what follows'),
        heading:t('World Models 预测动作后的画面','World Models predicts what follows'),
        hint:t('如果现在向左打方向，弯道会移到画面哪里？','Turn left now. Where will the bend appear next?'),
        pictures:[
          plate('traffic-track',t('模拟器里的赛道','Simulator track'),'Ha & Schmidhuber · 2018 · Fig. 12','https://arxiv.org/pdf/1803.10122#page=6'),
          plate('traffic-dream',t('模型生成的另一段赛道','Another track, imagined by the model'),'Ha & Schmidhuber · 2018 · Fig. 13','https://arxiv.org/pdf/1803.10122#page=6')],
        steps:[
          [t('把画面压缩','Compress the view'),t('每一帧都变成一小组数字，记下弯道和车的位置等信息。','A small set of numbers summarizes each frame, including the bend and the car.')],
          [t('把动作也告诉它','Include the action'),t('RNN 记着刚才的路。加上眼前的画面和方向盘的动作，它能猜下一组数字。','An RNN uses memory, the view and the driver’s action to predict the next values.')],
          [t('接着往前开','Keep driving'),t('把预测的数字还原成画面，一步步就能画出一段新赛道。','Decode the prediction into a picture. Repeat to imagine a track.')]
        ]}
    ],sources:[link('MIT 6.S094','https://www.youtube.com/watch?v=QDzM8r3WgBw'),link('World Models','https://worldmodels.github.io/')]});

  page('world-model-def','stage-hero','2025   ·   Genie 3',
    t("Genie 3 的短时场景一致性","Short-term scene consistency in Genie 3"),
    t("镜头从两道蓝色漆痕移向门口，随后转回墙面。","The view turns from the blue strokes to the door and back."),
    {exhibit:film('genie3',t('滚筒刷墙','Paint roller'),'Google DeepMind · 00:52','https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/#:~:text=paint%20roller',
      [cue(2,'第一笔','First stroke'),cue(10,'第二笔','Second stroke'),cue(16,'转身','Turn'),cue(22,'回看','Return')])});

  page('lingbot','stage-hero','2026   ·   LingBot 2',
    t("时装秀的实时生成","A real-time fashion show"),
    t("观众选择行进路线，LingBot 2 生成沿途的时装秀场景。","The audience chooses a route through a fashion show generated by LingBot 2."),
    {sources:[link(t('YouTube · 作品视频','YouTube · Project video'),'https://www.youtube.com/watch?v=bJLEk9lvp_w')],
      exhibit:workFilm('fashion-maze','The Fashion Maze',t('原速节选 · IG · 2026-07-21','Real-time excerpt · IG · 2026-07-21'),[
        cue(8,'秀场','Runway'),cue(18,'屋顶','Roof'),cue(37,'拱门','Arch'),cue(58,'侧台','Side platform')])});

  page('world-model-tracks','stage-switcher','2026   ·   Reactor / Genie 4 / Atlas',
    t("HappyOyster 的拼图世界","HappyOyster’s puzzle world"),
    t("一段文字生成可漫游的拼图地形。角色沿弯路从山谷走到坡脚。","A text prompt creates a valley of puzzle pieces to explore."),
    {tabs:[
      tab('oyster',t('HappyOyster · 拼图世界','HappyOyster · Jigsaw'),workFilm('happy-oyster',t('拼图世界','Jigsaw world'),'Reactor · IG · 2026-07-21',[cue(2,'起点','Start'),cue(12,'弯道','Bend'),cue(23,'坡脚','Hillside')])),
      {...guided('genie','Genie 4',t('Google DeepMind 的演示将角色转身、对话和声音放在同一个镜头里。','A rider turns and speaks in a single shot with sound.'),
        film('genie4',t('摩托车上的对话','Motorcycle dialogue'),'Google DeepMind · 2026','https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/',[cue(5,'提示','Prompt'),cue(9,'回头','Turn')])),
        heading:t('Genie 4 的动作与声音','Motion and sound in Genie 4')},
      {...guided('atlas','Atlas',t('World Labs 的示例从一张庭院照片生成可供漫游的空间。','A garden photo becomes a space to explore.'),
        film('atlas','Fantasy Garden','World Labs · 2026','https://worldlabs.ai/blog/atlas#explicit-3d-outputs',[cue(1.5,'输入','Input'),cue(8,'视角','View'),cue(25,'漫游','Explore')])),
        heading:t('Atlas 的单图场景生成','Atlas from one image')}
    ],sources:[link(t('HappyOyster 文档','HappyOyster docs'),'https://docs.modelstudio.console.alibabacloud.com/zh/model-studio/happyoyster-overview')]});

  const astra = 'https://developers.openai.com/blog/architectural-visualization-with-astra';
  page('astra-blender','studio-loop','2026   ·   GPT-6 Astra / Codex / Blender',
    t("用代码在 Blender 中搭建室内场景","Modelling in Blender with code"),
    t("Garden House 案例从平面图开始，经过脚本建模、渲染和灯光调整。","Garden House goes from floor plan to script, render and lighting."),
    {exhibits:[
      plate('astra-plan',t('设计师 · 审阅平面','Designer · Review the plan'),t('围着庭院排布房间，保留连通的走道。','Arrange rooms around a courtyard and keep the wings connected.')),
      plate('astra-model',t('Astra 写代码，Blender 建模','Astra scripts, Blender builds'),t('用 Python 搭墙、开门、摆家具，隐藏屋顶检查通路。','Use Python to build walls, doors and furniture. Hide the roof to check circulation.')),
      plate('astra-room',t('Blender 渲染，Astra 看图','Blender renders, Astra reviews'),t('客厅已经成形。光线有些平，桌面还缺少生活痕迹。','The room is furnished. The light feels flat and the table looks unused.')),
      plate('astra-finish',t('根据反馈改代码，重新渲染','Revise the code and render again'),t('移除多余补光，点亮书架，在桌上加日记和杯子。','Remove excess fill, light the shelves and add a journal and mug.'))
    ],sources:[link('OpenAI · Garden House',astra)]});

  page('multimodal-paths','interactive-multimodal',t('2015前 · 2015–2026   /   创作工具','Previously · 2015–2026   /   Creative tools'),
    t('多模态转换图','Multimodal workflows'),
    t('箭头指向输出，虚线还需补充条件或中间步骤。','Arrows point to outputs. Dashed routes need extra inputs or steps.'),
    {eras:[
      {year:'Pre',label:t('2015前','Previously')},
      {year:'2015'},
      {year:'2016'},
      {year:'2017'},
      {year:'2018',hint:t('一张立面照片，怎样换成木雕纹理？','How does a façade photograph take on a carved texture?'),
        pair:[plate('facade-original',t('立面摄影','Façade photograph'),studio),plate('facade-carving',t('风格迁移','Style transfer'),studio)]},
      {year:'2019'},
      {year:'2020'},
      {year:'2021'},
      {year:'2022'},
      {year:'2023',hint:t('用线稿固定构图，室内的材质还能怎么变？','How does a line drawing hold the layout as materials change?'),
        pair:[guideView,views[1].after]},
      {year:'2024'},
      {year:'2025'},
      {year:'2026',hint:t('从平面图到室内渲染，哪些步骤可以交给代码？','Which steps from plan to rendering can be scripted?'),
        pair:[plate('astra-plan',t('庭院住宅 · 平面图','Garden House · Plan'),'OpenAI · Garden House',astra),
          plate('astra-finish',t('修改脚本后重新渲染','Revised rendering'),'OpenAI · Garden House',astra)]}
    ]},
    {diagram:'multimodal-web'});

  page('problem-map','problem-map',t('问题树图   ·   2013 — 2026','Problem tree   ·   2013 — 2026'),
    t('九个问题与相关案例','Nine questions and their examples'),
    t('点选工作室作品或课堂观察，查看它们对应的问题。','Filter studio works or class observations to trace their questions.'));

  page('tech-lineage','lineage',t('技术谱系   ·   1989 — 2026','Lineage   ·   1989 — 2026'),
    t('视觉与语言模型的分支与交汇','Vision and language models'),
    t('沿时间轴从左向右看，前两段时间经过压缩。','Read left to right. The first two intervals are compressed.'));

  page('timeline-appendix','timeline',t('附录   ·   1989 — 2026','Appendix   ·   1989 — 2026'),
    t("视觉与语言技术年表","Vision and language timeline"),
    t("1989–2026 年的论文、作品与技术发布记录。","Papers, projects and releases from 1989 to 2026."));

  // Which question each page answers. Note: [id, problem, zh, en].
  const slideProblems = [
    ['huizao-comparison','image-gen','借用识别网络的多层特征，把手绘建筑图的画风迁移到卫星影像上。','Features learned for recognition carry a hand-drawn style onto a satellite image.'],
    ['bricks-vs-seed','recognition','区分“写规则让电脑照做”和“从样本里学规律”两种做法。','Contrasts writing explicit rules with learning patterns from examples.'],
    ['sketch-rnn','image-gen','保留前面的笔画，怎样接出不同的下一笔？','How can the same starting strokes lead to different drawings?'],
    ['cnn-anatomy','recognition','卷积和最大池化怎样把明暗变化记成可以平移识别的特征。','How convolution and max pooling turn brightness changes into features that work wherever they appear.'],
    ['deepdream-2015','image-gen','反过来放大识别网络内部的特征，识别器第一次成了画图工具。','Amplifying features inside a classifier turned a recognizer into an image maker for the first time.'],
    ['sciarc-nst-overview','image-gen','内容图不变，轮流换风格图，测试特征能否把构图和材质分开。','One content photo and eight style images test whether features can separate composition from material.'],
    ['facade-study','image-gen','风格迁移之后，窗洞这类结构还能保留多少。','How much structure, such as window openings, survives a style transfer.'],
    ['sciarc-nst-triptych','image-gen','并排看内容图、浮雕纹理和合成结果，观察跨材质的迁移。','Content, relief texture and result side by side show a transfer across materials.'],
    ['relief-lens','image-gen','放大早期风格迁移的高频纹理，看边缘和细节的极限。','Zooming into early style transfer shows its limits in fine texture and edges.'],
    ['super-resolution-studio','image-gen','并排看超分前后的细杆，模型补出了哪些细节？','Compare the rods before and after super-resolution. Which details did the model infer?'],
    ['gan-studio','image-gen','GAN 训练时，生成器学画图，判别器学辨别画的来源。','The generator learns to draw and the discriminator learns to tell where a picture came from.'],
    ['gan-critique','image-gen','DCGAN 用卷积网络把对抗训练稳住，噪声逐步长出清晰笔画。','DCGAN used convolutions to steady adversarial training, so strokes emerge from noise.'],
    ['cyclegan-studios','control','两组照片不用一一配对。把图画过去再画回来，看看还保留了什么。','The photos need no pairing. What survives a round trip between the two sets?'],
    ['cyclegan-kinch','control','在没有配对的卫星地貌和古典绘画之间转换，检验空间尺度的迁移。','Translating between unpaired satellite terrain and classical painting tests how spatial scale transfers.'],
    ['unsupervised','image-gen','把大量档案压进潜空间，生成模型成了建筑尺度的实时影像装置。','Archives compressed into a latent space become a real-time image installation at architectural scale.'],
    ['biggan-morph','image-gen','相邻两张图的轮廓越接近，像素越容易对上吗？','How do similar outlines affect the way pixels move between images?'],
    ['3dgan-tower','depth-3d','2016 年起把对抗生成从像素推进到体素，直接得到可以搭建的形体。','From 2016, adversarial generation moved from pixels to voxels and produced forms that can be built.'],
    ['3dgan-fabrication','depth-3d','把生成的离散体素翻译成机械臂能装配的真实构件。','Generated voxels are translated into parts a robot arm can assemble.'],
    ['depth-human-vs-ai','depth-3d','只看一张照片，怎样估计物体前后远近：2018 年提出，2024 年更稳。','How to estimate near and far from one photo: posed in 2018 and made steadier by 2024.'],
    ['cave-views','depth-3d','把单图深度图推拉成浮雕，检验二维深度和三维表面之间的落差。','A single-image depth map is pushed into relief to test the gap between 2D depth and a 3D surface.'],
    ['depth-cave-and-print','depth-3d','引擎实时绘制已知几何，世界模型则预测动作的后果。两种做法对照着看。','An engine renders known geometry, while a world model predicts the result of an action. Compare the two.'],
    ['aerial','video','把静态风格迁移用到航拍视频，立刻遇到逐帧处理的闪烁。','Applying still-image style transfer to aerial video immediately meets frame-by-frame flicker.'],
    ['deep-hallucination-video','video','画面怎样在时间里连贯：光流估计位移，风格迁移上色，超分补细节。','How to keep imagery coherent over time: flow estimates motion, style transfer paints, super-resolution adds detail.'],
    ['hall-frames','video','逐帧看门框和墙纹的位移，光流怎样让相邻帧保持一致。','Frame by frame, door lintels and wall textures show how optical flow keeps neighbouring frames consistent.'],
    ['photogrammetry-limit','depth-3d','视频帧和三维重建共用多视角视差与对应点，这是多图一致性的前提。','Video frames and 3D reconstruction share multi-view parallax and matched points, the premise of multi-view consistency.'],
    ['vqgan-clip-venice','text-to-image','让 CLIP 比较图和文字，怎样用它的分数引导改图？','How can a CLIP score guide changes to a picture?'],
    ['energy-model','image-gen','从杂乱的像素开始，反复调整能得到怎样的画面？','What can repeated small changes do to a noisy image?'],
    ['latent-diffusion','text-to-image','同一句话能让 DALL·E 2 画出几种不同的构图？','How many compositions can DALL·E 2 draw from one sentence?'],
    ['stable-diffusion','control','图生图用草图透视当起点，让已有图像来引导去噪。','Image-to-image starts from a perspective sketch and lets an existing image guide denoising.'],
    ['carved-rooms','text-to-image','同一句提示批量出方案，看纯文字在多样性和精确控制之间的张力。','One prompt yields many options and shows the tension between variety and precise control.'],
    ['blocks','text-to-image','用扩图把一张图延成连续庭院，检验跨画幅的透视和色彩。','Outpainting extends one image into a continuous garden and tests perspective and colour across frames.'],
    ['controlnet','control','2023 年提出：把线稿注入扩散过程，锁定构图，再自由换材质和光照。','Posed in 2023: inject line art into diffusion to fix composition while changing material and light.'],
    ['lora-studio','control','LoRA 降本：冻结底模，只用少量照片或轴测图定制个人画法。','LoRA cuts cost: freeze the base model and customize a style from a few photos or axonometrics.'],
    ['sam','segmentation','定位与分割的演进：2015 YOLO 框选，2017 Mask R-CNN 蒙版，2023 SAM 提示分割。','Detection and segmentation over time: YOLO boxes in 2015, Mask R-CNN masks in 2017, promptable SAM in 2023.'],
    ['multimodal-web','control','比较四种引导方式的成本：一张风格图、完整数据集、LoRA 加线稿、参考图加指令。','Compares the cost of four ways to guide a model: one style image, a dataset, LoRA with a drawing, and a reference plus instruction.'],
    ['cai-guo-qiang','image-gen','蔡国强与 cAI 通过叠图、模型照片和现场影像，反复修改同一件作品。','Cai and cAI work with layered images, model photographs and live footage.'],
    ['masterpiece','video','端到端视频模型成熟前的商业做法：扩散生成与传统合成配合。','A commercial workaround before end-to-end video models: diffusion generation combined with conventional compositing.'],
    ['sora','video','端到端视频模型做建筑空间，东京街景逐帧检验遮挡和切镜后的一致性。','End-to-end video models explore architectural space, and Tokyo Walk is checked frame by frame for consistency after occlusion and cuts.'],
    ['capture-views','depth-3d','新视角合成的共同前提：重叠拍摄、估计机位、跨视角对应。','What novel-view synthesis shares: overlapping photos, estimated camera poses and cross-view correspondence.'],
    ['three-gen-3d','depth-3d','激光扫描、摄影测量和 2020 年 NeRF 的新视角渲染，三种办法对照。','Laser scanning, photogrammetry and the 2020 NeRF compared on how they render new views.'],
    ['splat','depth-3d','3DGS 把辐射场做成实时渲染，移动的猫则说明多图一致性被破坏时拟合会失败。','3DGS made radiance fields render in real time, and the moving cat shows fitting fails when multi-view consistency breaks.'],
    ['feedforward-3d','depth-3d','不用环拍：Tripo 和 TripoSR 从一张插画几秒内推出完整网格，包括看不见的背面。','No orbit capture needed: Tripo and TripoSR infer a full mesh, including the hidden back, from one illustration in seconds.'],
    ['deep-traffic','world','红车学习下一步怎么开，模拟器负责算出下一刻的车流。','The red car learns to choose an action. The simulator computes what happens next.'],
    ['world-model-def','world','世界模型的标尺：镜头转走再回来，先前刷的蓝漆还在吗。','A yardstick for world models: after the camera turns away and back, is the blue paint still there?'],
    ['lingbot','world','实时交互：观众选路线，LingBot 2 随动作持续生成连贯的秀场。','Real-time interaction: the audience picks a route and LingBot 2 keeps generating a coherent runway.'],
    ['world-model-tracks','world','世界模型的几个方向：文字漫游和导演（HappyOyster）、声画同步（Genie 4）、单图空间（Atlas）。','Several directions for world models: roaming and directing (HappyOyster), synchronized sound (Genie 4) and a space from one image (Atlas).'],
    ['multimodal-paths','control','一张图可以生成短片、实时交互视频或三维网格。','One image can lead to a clip, interactive video or a polygon mesh.'],
    ['astra-blender','world','工具闭环：写代码、用引擎建模、看渲染再改，用程序守住三维状态。','A tool loop: write code, build in an engine, review renders and revise, so a program holds the 3D state.']
  ];
  for (const [id, problem, zh, en] of slideProblems) {
    const slide = slides.find(s => s.id === id);
    if (!slide) throw new Error('Unknown slide ' + id);
    slide.problem = problem;
    slide.zh.problemNote = zh;
    slide.en.problemNote = en;
  }
})();
