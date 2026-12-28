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
        modeDeck: '幻灯片',
        modeScroll: '长卷阅读',
        outline: '目录',
        notes: '讲稿备注',
        fullscreen: '全屏',
        print: '打印 / PDF',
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
        notesHeading: '讲者备注',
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
        notesProblemLabel: '核心问题',
        notesPosedLabel: '提出时间',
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
        modeDeck: 'Deck',
        modeScroll: 'Scroll',
        outline: 'Outline',
        notes: 'Notes',
        fullscreen: 'Fullscreen',
        print: 'Print / PDF',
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
        notesHeading: 'Speaker Notes',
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
        notesProblemLabel: 'Core problem',
        notesPosedLabel: 'Posed',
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
  function page(id, layout, kicker, title, lead, notes, fields = {}, options = {}) {
    const copy = {kicker, title, lead, notes, ...fields};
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
    t("课程按七个主题组织，穿插工作室项目、合作作品和研究案例。","Seven chapters bring together studio work, collaborations and research examples."),
    {background: image('studio-cover')});

  const earlyWorks = [
    plate('zhang-yonghe',t('《绘访张永和》','An illustrated interview with Yung Ho Chang'),'DAS'),
    plate('wudaoying',t('五道营胡同','Wudaoying Hutong'),'DAS')
  ];
  const streetDrawing=plate('huizao-p05-months',t('卫星图与绘造社图绘','Satellite image and DAS drawing'),'绘造社 · DAS');
  const streetSample=plate('huizao-p07-minutes',t('用图绘局部引导风格迁移','A drawing detail guides the transfer'),'CNN · 2019');
  const streetBlock=plate('xinchang-test',t('新场古镇 · 风格迁移结果','Xinchang · Style transfer'),'CNN · 2019');
  page('huizao-comparison','stage-switcher','Drawing Architecture Studio   ·   DAS',
    t("我在绘造社参与的早期作品","My early work with DAS"),
    t("五道营胡同的街景，画进了《绘访张永和》。","The Wudaoying streetscape appears in the illustrated interview."),
    t("绘造社画了新场古镇。2019 年，我取了同一地区的卫星图，用卷积神经网络把绘造社图绘的风格迁移到卫星图上。最后一幅是这次试验的结果。","DAS drew Xinchang. In 2019 I took a satellite image of the town and used a convolutional neural network to transfer the style of the DAS drawing to it. The last view shows the result."),
    {tabs:[
      tab('studio',t('早期作品','Early work'),...earlyWorks),
      {heading:t("新场古镇的图绘与卫星图","Xinchang from above"),...guided('months',t('图绘与卫星图','Drawing and satellite image'),t('我用卫星图做底图，用绘造社画的新场古镇做风格参考。','I used a satellite image for the layout and the DAS drawing for the style.'),streetDrawing,streetSample)},
      {id:'full',label:t('CNN 风格迁移','CNN style transfer'),heading:t("新场古镇的 CNN 风格迁移","CNN style transfer in Xinchang"),
        hint:t("左右拖动分界线，比较同一条街在卫星图和迁移结果中的样子。","Drag across the same street to compare the satellite view and the transfer."),
        before:plate('xinchang-satellite',t('卫星底图','Satellite image'),'Google'),after:streetBlock,start:24,inspect:true}
    ]});

  page('deepdream-2015', 'sequence', '2015   ·   DeepDream',
    t("DeepDream 如何强化图像特征","How DeepDream amplifies features"),
    t("反复增强局部特征后，眼睛、喙和面部轮廓在画面中重复出现。","Eyes, beaks and faces recur across both images."),
    t("DeepDream 逐步改变输入图像，使选中层的特征响应增强。这两幅图沿用原讲稿。","DeepDream adjusts the input image to increase responses in a selected network layer. Both illustrations come from the lecture archive."),
    {start:0,sources:[link('Google Research','https://research.google/blog/inceptionism-going-deeper-into-neural-networks/')],frames: [
      plate('deepdream-dog', t('脸部轮廓里的动物特征', 'Animal features inside a face'), archive),
      plate('deepdream-swirl', t('漩涡里的重复形状', 'Repeating forms in a swirl'), archive)
    ]});

  page('bricks-vs-seed', 'stage-switcher', t('创作方法', 'Studio methods'),
    t("手写规则与机器学习","Rules and machine learning"),
    t("手写规则告诉电脑每一步怎么做，机器学习让它从样本中找规律。","Rules specify the steps. Machine learning finds patterns in examples."),
    t("左边逐块排砖，位置和间距都可以预先写好。右边用种子打比方，训练时我们挑选样本、调整条件，再看模型学到了什么。第二组用同一张照片比较基于规则的自动化和神经网络。","A brick pattern can be specified by its positions and spacing. The seed is an analogy for choosing training data and conditions. The next study compares rule-based automation and a neural network on one photograph."),
    {tabs:[
      tab('pictures',t('规则与学习','Rules and learning'),plate('brick',t('写规则 · 指定每块砖的位置','Rules · Place each brick'),t('确定间距，重复排列','Define spacing and repeat')),plate('sprout',t('从样本学习 · 选择种子和条件','Learning · Choose examples and conditions'),t('观察长出的新形状','Observe the resulting shapes'))),
      {id:'example',label:t('照片上色','Colour a photo'),
        heading:t("同一张照片的两种上色方法","Two ways to colour a photo"),
        hint:t("左边按明暗分三档，右边让神经网络从三个配色样本中学习。","One method uses three brightness bands. The network learns from three examples."),
        colourStudy:plate('facade-original',t('立面摄影','Façade photograph'),studio)}
    ]});

  const birdPlate = n => plate('sketch-bird-'+n,
    n ? t('续画 '+n,'Drawing '+n) : t('起笔','Starting line'),
    'Addin Cui · Magenta · 2019-02-25');
  page('sketch-rnn','bird-study','2019   ·   Addin Cui   /   Magenta',
    t('Sketch-RNN 接着画鸟','Drawing birds with Sketch-RNN'),
    t('RNN 记住前面的笔画，再猜下一笔往哪儿画。','An RNN remembers past strokes to predict the next one.'),
    t('先看大图里的起笔，你会从哪里接下一笔？看九只鸟依次叠上来。点九宫格里的一张可以停下来细看，点「起笔」可以单看原来的线。我们在 Magenta 选了鸟类模型，画下同一条折线，让它反复试。循环神经网络（RNN）每画一笔，都更新一份关于前面笔画的记忆，再用它猜下一笔的方向、长短和是否抬笔。看第二排左右两只，鸟嘴朝向相反。九张是九次结果。换到下一页，我们把画面当成一格格像素，看看网络怎样找边缘。',
      'Where would your next stroke go? Watch nine drawings take turns over the starting line. Pick one in the grid to pause, or select “First stroke” to see the line alone. In Magenta we picked the bird model and gave it the same line each time. A recurrent neural network (RNN) updates a memory of past strokes and uses it to predict how far to move, in which direction and whether to lift the pen. Compare the two beaks at opposite ends of the middle row. These are separate endings. Next we will look for edges in a grid of pixels.'),
    {seed:birdPlate(0),birds:Array.from({length:9},(_,i)=>birdPlate(i+1)),
      sources:[link('Ha & Eck · 2017',paper('1704.03477')),link('Magenta','https://magenta.tensorflow.org/sketch-rnn-demo')]});

  page('cnn-anatomy', 'stage-switcher', t('视觉识别', 'Recognition'),
    t("卷积与最大池化","Convolution and max pooling"),
    t("图里的明暗变化，可以用数字记下来。","Numbers can describe changes in brightness."),
    t("数字越大，格子越亮。先看相邻的两格，B 整体调亮后，四组明暗差还是 0、4、2、3。只改右下角，最后一组就从 3 变成 0。最大池化换用一张新图，每四格选出最大值，得到 6、9、4、7。","Higher numbers mean brighter squares. Brightening all of B leaves the four differences at 0, 4, 2 and 3. Changing just the corner takes the last difference to zero. In a new grid, max pooling picks 6, 9, 4 and 7 from four groups."),
    {tabs: [
      {id:'intuition',label:t('轮廓与像素','Outline and pixels'),start:0,frames:[
        plate('cnn-p20-swan',t('翅膀、长颈和喙','Wings, neck and beak'),archive),
        plate('cnn-p22-pixels',t('像素与 RGB 色值','Pixels and RGB values'),archive)
      ]},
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
    t("Gatys 等人在 2015 年提出利用神经网络特征分别描述内容与风格。九宫格中保留了原照，便于比较窗洞位置和表面明暗。","In 2015, Gatys and colleagues described content and style using different statistics of network features. The grid includes the original photograph alongside eight outputs."),
    {tabs:[
      tab('map', t('八张参考', 'References'), alignedSheet('sciarc-nst-map',t('建筑摄影和雕刻参照','Architecture and carved surfaces'))),
      tab('grid', t('九宫格', 'Contact sheet'), alignedSheet('sciarc-nst-grid',t('原照与八幅试验','Photograph and eight studies')))
    ]});

  page('facade-study', 'sequence', '2018   ·   SCI-Arc',
    t("同一立面的材质变化","Material variations on one façade"),
    t("窗洞位置基本不变，墙面纹理和阴影随参考图变化。","The windows stay in place as texture and shadows change."),
    t("原讲稿第 11、15、16 页记录了这组立面变化。照片中的开口和天际线提供了共同的定位点。","The studies come from pages 11, 15 and 16 of the source lecture. Openings and the skyline provide shared landmarks."),
    reel(['facade-original','facade-stone','facade-carving'], [t('原始摄影','Photograph'),t('浅色切面','Pale facets'),t('密集雕纹','Carved surface')], studio, null, 0));

  page('sciarc-nst-triptych', 'triptych-switcher', '2018   ·   SCI-Arc',
    t("建筑照片与浮雕纹理的合成","Façade and relief textures"),
    t("建筑照片提供构图，浮雕提供纹理。","The photo sets the composition. The carving supplies the texture."),
    t("三组案例分别展示合成结果、内容图和风格图。第三组把孔雀羽毛的雕刻纹理转移到层叠立面上。","Each set shows an output and its content and style references. The third transfers carved peacock feathers onto a layered façade."),
    {cases: [
      ['opera',t('玻璃帆','Glass sails'),'sciarc-p30-out','sciarc-p30-content','sciarc-p30-style',t('玻璃帆与大理石','Glass sails and marble'),t('大理石雕塑','Marble sculpture')],
      ['temple',t('殿宇','Temple'),'sciarc-p31-out','sciarc-p31-content','relief-wide',t('殿宇与金属浮雕','Temple and metallic relief'),t('金属浮雕','Metallic relief')],
      ['tower',t('楼层','Floors'),'tower-transfer','tower-source','tower-relief',t('层叠立面与孔雀','Carved façade'),t('孔雀木雕','Carved peacock')]
    ].map(([id,label,out,photo,ref,title,material]) => ({id,label,share:{opera:280/549,temple:273/(273+406*406/650),tower:851/(851+520*680/780)}[id],main:plate(out,title,studio),content:plate(photo,t('建筑摄影','Architectural photograph')),style:plate(ref,material)}))});

  page('relief-lens', 'lens', '2018   ·   SCI-Arc',
    t("立面合成图的局部放大","Façade synthesis in detail"),
    t("拖动滑杆，放大同一处立面和木雕纹理。","Use the slider to zoom in on the same carved detail."),
    t("左右两幅取自同一张合成图。倍率越高，左图红框越小，右图显示的纹理越大。再把细节放大一倍，还能看见原先看不清的刻痕吗？","Both views use the same image. Increasing the zoom shrinks the red frame and enlarges the texture at right. If we zoom in again, can we see any new grooves?"),
    {exhibit:plate('tower-transfer', t('立面合成全图','Façade synthesis'), studio)});

  chapter('generating', '02 · 生成图像', '02 · Generating images', '生成图像', 'Generating images');

  page('super-resolution-studio', 'sr-compare', 'Super Resolution',
    t("超分辨率与纹理细节","Super-resolution and surface detail"),
    t("看右下角的木纹。原来的小图里有这么多细线吗？","Were all those fine lines at lower right in the small image?"),
    t("先看《Deep Hallucination》的木雕房间。右下角密密的刻线，放大时怎么补？我们在片中用 GAN 做超分。要单独看清这一步，切到 2018 年 SCI-Arc 的细杆对照，拖动拉帘看边缘。原理图解里，双三次插值用周围 4 × 4 个像素估算颜色。切到 GAN，让学生练两次，再数砖。学生画了 7 块，原图有 9 块。为什么数量不同，也能看着像真的？下一页看老师怎么评图。若有时间再试 Transformer，点窗顶和窗格，粗线用相似度示意注意力。这里的模型演示只用来讲原理。","Start with the carved room in Deep Hallucination. How do we fill in fine grooves as the image grows? We used GAN-based super-resolution in the film. Switch to the 2018 SCI-Arc study to isolate that step. Slide across the rods. Bicubic interpolation estimates a colour from 4 × 4 pixels. In the GAN demo, practise twice and count the bricks. The student drew 7, the original has 9. How can the count be wrong and the drawing look real? Meet the critic next. Optionally, try the Transformer demo. Tap the arch and bars to see how patch similarity illustrates attention. These models illustrate the principles."),
    {scene:plate('hall-room',t('《Deep Hallucination》木雕房间','Deep Hallucination · Carved room'),'Addin Cui · SCI-Arc · 2019'),
      comparisonLead:t('看看细杆的边缘和阴影，放大后多了哪些细节？','Look at the rods and shadows. Which details have appeared?'),
      before:plate('sciarc-sr-before',t('低分辨率局部','Low-resolution detail'),studio),after:plate('sciarc-sr-after',t('超分结果','Super-resolution result'),studio),
      explanation:t('插值估算新像素的颜色，超分模型还能从样本中学到纹理。','Interpolation estimates colours. A model can also infer texture.'),
      sources:[link('SRGAN',paper('1609.04802')),link('SwinIR · 2021',paper('2108.10257'))]});

  page('gan-studio','interactive-steps',t('2014   ·   GAN 生成对抗网络','2014   ·   Generative adversarial networks'),
    t("GAN 的一堂评图课","A studio critique with a GAN"),
    t("学生看 1、2、3 号学画猫，老师拿 4、5、6 号评图。","The student studies 1–3. The teacher judges with 4–6."),
    t("先让大家记住两本画册。学生从一团墨开始，画好 A。把它夹进老师的 4、5、6 号里，遮住编号，看看谁能一眼挑出来。揭晓后指给大家看，耳朵已经像了，前腿和背还连在一起。学生回去翻自己的 1、2、3 号，照着坐姿再画 B。老师这次看走了眼，核对答案后又发现了尾巴的区别。最后让大家评 C。下一页换成真正的模型画的数字。这里的测试集是课堂猜图用的对照。实际训练 GAN 时，判别器用训练集真图和生成图练习，生成器从评分的变化中学习。测试集留作评估，不参与参数更新。","Give the class two albums. Mix drawing A into the teacher’s pictures 4–6 and hide the labels. Which picture stands out? The ears work, but the back and legs run together. The student returns to pictures 1–3 to study a seated cat and draws B. The teacher guesses wrong, checks the answer and notices the tail. Invite the audience to find C, then try the handwritten digits on the next slide. The test pictures are references for the classroom game. In GAN training the discriminator learns from real training images and generated images. The generator learns from changes in the scores. Test data is kept out of parameter updates."),
    {story:'critique',
      stepLabels:t(["01 两本画册","02 找出 A","03 评第一稿","04 再画一张","05 揭晓 B","06 你来评图"],["01 Two albums","02 Find A","03 First critique","04 Try again","05 Reveal B","06 Your turn"]),
      hints:[
        t("学生看 1、2、3 号学画猫，老师拿 4、5、6 号评图。","The student studies 1–3. The teacher judges with 4–6."),
        t("A 混在 4、5、6 号里。点一张你觉得最不一样的。","A is mixed in with 4–6. Pick the one that stands out."),
        t("把 A 和旁边三只猫比一比，哪一笔露了馅？","What gives A away next to the other three cats?"),
        t("学生翻回训练集，照着猫的坐姿画了 B。你能找出来吗？","Back to the training set for a better pose. Can you spot B?"),
        t("这次老师猜错了。B 和 5 号哪里像，哪里又不一样？","B fooled the teacher. How does it differ from 5?"),
        t("点一张你觉得是学生画的猫，看看猜对了没有。","Pick the student’s cat to reveal the answer.")
      ],sources:[link('Goodfellow et al.',paper('1406.2661'))]},
    {stepCount:6});

  const digitsDemo = 'https://www.tensorflow.org/tutorials/generative/dcgan';
  page('gan-critique','stage-switcher',t('2015   ·   DCGAN 深度卷积生成对抗网络','2015   ·   DCGAN'),
    t("DCGAN 生成的手写数字","Handwritten digits with DCGAN"),
    t("四个手写数字里，哪一个是 DCGAN 画的？","Which of these four digits did the DCGAN draw?"),
    t("先让大家选一张，再问是哪一笔露出了破绽。C 来自 TensorFlow 的 DCGAN 训练记录，另外三张来自 MNIST 测试集。投票只模拟判别，不参与训练。看看训练过程中笔画怎么长出来。接下来给学生一张指定的照片，要求它画斑马，还得保留照片里那匹马的姿势。老师只看它像不像斑马，怎么知道它还保持着原来那匹马的姿势？","Vote first. Which stroke gave it away? C comes from a TensorFlow DCGAN training run. The others are MNIST test samples. The vote simulates judging and has no effect on training. Watch the strokes take shape. Now ask the student to turn a particular horse into a zebra. Can a critic who only looks for convincing zebras tell whether the pose stayed the same?"),
    {tabs:[
      {id:'guess',label:t('猜一猜','Cast a vote'),quiz:[0,1,2,3].map(i=>plate('digit-'+i,'ABCD'[i])),answer:2},
      {id:'practice',label:t('训练过程','Watch it learn'),heading:t("DCGAN 的训练过程","DCGAN training"),
        hint:t("从 25 帧动画中选出 6 帧，看笔画怎样成形。","Six of the 25 frames show how the strokes take shape."),
        drafts:[1,5,9,14,19,25].map((n,i)=>plate('gan-draft-'+i,t('记录 '+n+' / 25','Still '+n+' / 25')))}
    ],sources:[link('DCGAN',paper('1511.06434')),link('TensorFlow · DCGAN',digitsDemo)]});

  const cycleSource = 'https://taesung.me/cyclegan/2017/03/25/reconstructed-images.html';
  const cyclePhotos = letter=>['set','real','fake','rec','train-fake','train-rec'].map(type=>
    [0,1,2].map(i=>image('cycle-'+letter+'-'+type+'-'+i)));
  page('cyclegan-studios','interactive-steps','2017   ·   CycleGAN',
    t("CycleGAN 的两堂评图课","Two critiques with CycleGAN"),
    t("把这匹马画成斑马，怎样保留它的姿势？","How can we turn this horse into a zebra and keep its pose?"),
    t("两位学生各有一套训练照。G 学着把马画成斑马，F 学着把斑马画成马。老师各拿自己那一类动物的 4、5、6 号测试照评图。先把 G 画的斑马 A 混进三张斑马照，猜一张，再看条纹和眼睛。认得出是斑马，能保证姿势没变吗？让 F 接过 A，画回马，和 G 的起点比一比。再从另一头出发，让 G 接过 F 的马 B。两次往返的差异都能帮两位学生调整。最后用论文的测试照演示训练结束后的往返。四选一和老师的评语是课堂游戏。真实训练中，两位判别器分别用目标域的真实训练照和生成图学习，两组训练照无需一一配对，测试照不参与参数更新。","G learns to draw zebras from horses. F learns the reverse. Give each teacher test photos 4–6 of the animal they judge. Hide G’s zebra A among the three zebra photos and invite a guess. Look at the stripes and eyes. Does a convincing zebra still have the horse’s pose? Have F turn A back into a horse and compare it with G’s starting image. Then let G work from F’s horse B. Both students learn from the two round trips. Finish with the paper’s test examples. The four-way vote and comments are a classroom exercise. During training each discriminator learns from real training photos in its target domain and generated images. The two training collections need no pairing. Test photos stay out of training."),
    {story:'cycle',
      stepLabels:t(["01 四份图","02 找斑马 A","03 评斑马","04 传给 F","05 找马 B","06 评马","07 传给 G","08 两次往返","09 测试往返"],["01 Sets","02 Find A","03 Zebra","04 To F","05 Find B","06 Horse","07 To G","08 Cycles","09 Test"]),
      cycle:[cyclePhotos('a'),cyclePhotos('b')],
      hints:[
        t("把这匹马画成斑马，怎样保留它的姿势？","How can we turn this horse into a zebra and keep its pose?"),
        t("把 G 画的斑马 A 混进 4、5、6 号，请老师来猜。","G’s zebra A is mixed in with test zebras 4–6."),
        t("把 A 和 4、5、6 号放在一起看，条纹画到了哪里？","Compare A with 4–6. Where do the stripes go?"),
        t("F 接过 A，把斑马画回马。","F turns G’s zebra A back into a horse."),
        t("把 F 画的马 B 混进 4、5、6 号，换一位老师来猜。","F’s horse B is mixed in with test horses 4–6."),
        t("把 B 和 4、5、6 号放在一起看，斑马纹还在吗？","Compare B with 4–6. Are there any stripes left?"),
        t("G 接过 B，把马画回斑马。","G turns F’s horse B back into a zebra."),
        t("原图和往返图越接近，循环一致性损失就越小。","Closer round trips mean a lower cycle consistency loss."),
        t("改用 4、5、6 号做起点，看看姿势和花纹保留了多少。","Start with 4–6. How much of the pose and pattern survives?")
      ],sources:[link('Zhu et al.',paper('1703.10593')),link(t('实验图','Experiments'),cycleSource)]},
    {stepCount:9});

  page('cyclegan-kinch','stage-switcher','Kinch   ·   CycleGAN',
    t('从卫星图到博斯的《人间乐园》','From satellite images to Bosch'),
    t('这次的两组图，一组来自荒漠，一组来自油画。','The two sets now show desert terrain and a painting.'),
    t("还记得新场古镇的卫星图吗？那次用一张绘造社的画提供纹理。这次 Kinch 把卫星图和《人间乐园》分别切成两组小图，训练时不用给每块地貌配一幅画。切到结果，沿着山脊找人群。换个问题，如果只给模型一组档案，让它自己画一张新肖像呢？","Recall the satellite view of Xinchang and its single style reference. Kinch cut satellite images and The Garden of Earthly Delights into two unpaired sets of patches. In the result, look for crowds along the ridges. What happens if we train on one archive and ask for a new portrait?"),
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
    t('Refik Anadol 是把生成影像带进公共空间的代表性 AI 艺术家。先看《Archive Dreaming》。左边是 SALT 的档案肖像，右边是 DCGAN 看过许多文献后生成的新图。把两边放大，看看哪里像旧照片，哪里又露出了破绽。切到展场，找一个站在画面前的人，看看影像有多大。音乐厅的金属外墙、纽约的整间展厅、MoMA 大厅里的屏幕，给同样流动的影像带来了不同的尺度。再看《Nature Dreams》里一处轮廓怎样变成下一处。我们在 2019 年也试过让 GAN 生成的图像这样连续变化，下一页看我们的做法。',
      'Refik Anadol is a leading AI artist working with moving images in public spaces. In Archive Dreaming, compare portraits from SALT with new images a DCGAN generated after learning from the collection. Zoom in on the traces of aged paper. In the films, use a visitor for scale. Compare the steel façade in Los Angeles, the room in New York and the screen at MoMA. Track one contour through Nature Dreams. We also experimented with continuous transitions between GAN images in 2019. The next page shows how we did it.'),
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
    t('我们和 Refik Anadol 都试过让 GAN 生成的图像连续变化。《纽约幻觉》里，Refik 在模型学到的图像空间里连续取样。我们的起点是 Joel Simon 的 GANbreeder，先用 BigGAN 混合出一系列变体，再在选好的图片之间做变形。先看第一组开头的动物、机械和亭子，试着指一指上一张的边缘在下一张里去了哪里。形状和位置都变得很大时，像素容易连错地方，轮廓会扭曲、拉长。右边按当年 AE 工程的时间线从成片选出 142 张关键画面。点一张就能暂停。再看第二组的第 5 张，书柜上的三角形怎样变成钟楼？这次用 23 张单独保存的原图，尽量选轮廓相近的图做邻居。我们给屋檐、门洞和塔尖找对应点，再用双向光流估计周围像素往哪儿挪。两张图之间补 47 帧，结尾的岩洞接回书柜。两版的播放速度和插帧方法也有差异。最后看分辨率与显存，宽高都翻倍，一层特征图要占多少空间？',
      'Like Refik Anadol, we explored continuous changes between GAN images. Machine Hallucination moves through the model’s latent space. We chose BigGAN variations in Joel Simon’s GANbreeder and morphed between the selected images. Follow an edge through the animal, machine and kiosk at the start. When the shapes and positions change drastically, a poor match can stretch or twist the outline. The 142 images at right were sampled from the film using the original After Effects timing. Select one to pause. Now start on image 5 of the second sequence. How does the triangular cabinet top become a bell tower? We used 23 surviving stills, matching similar shapes in neighbouring images. Landmarks on cornices, doorways and spires guide bidirectional optical flow, with 47 intermediate frames between images. The last cave flows back into the cabinet. Playback speeds and interpolation methods also differ. Finally, double the width and height to see how much memory a feature map needs.'),
    {tabs:[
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
        pictures:breederPlates,interval:2,frameRate:24},
      {id:'memory',label:t('分辨率与显存','Resolution & memory'),study:'memory',
        heading:t('BigGAN 的图像分辨率与显存','BigGAN and GPU memory'),
        hint:t('通道数相同时，宽和高各翻一倍，特征图占用四倍空间。','Double the width and height to quadruple storage per channel.'),
        exhibit:plate('biggan-sample',t('论文原图 · 512 × 512','Original sample · 512 × 512'),'Brock et al. · Fig. 6','https://arxiv.org/pdf/1809.11096v1#page=12')}
    ],sources:[link('BigGAN · 2018',bigganPaper)]});

  page('3dgan-tower','two-up','2019   ·   3D GAN',
    t("用 3D GAN 生成棋马","Generating chess knights with a 3D GAN"),
    t("我们用不同造型的国际象棋骑士（Knight）训练模型，选出一个做成木块雕塑。","We trained the model on chess knights and built one of its designs with wooden blocks."),
    t("刚才每个像素填一种颜色。再加一层深度，每个格子可以放一块木头，也可以留空。我们用 64 × 64 × 64 个小方块表示实体和空隙。团队从生成的体素形态中选择方案，再根据木条尺寸和搭接方式调整构件。","Move from a flat grid of colours to a volume. A 64 × 64 × 64 grid represents solid and empty space. The team selected a generated voxel form and adapted the parts to the timber dimensions and joints."),
    {exhibits:[plate('voxels-only',t('体素试验与选形','Voxel studies and selection'),team,paper('1610.07584'),'light'),plate('sciarc-3dgan-tower',t('骑士木块雕塑','Knight sculpture in wood'),team)]});

  page('3dgan-fabrication','two-up',t('2019   ·   实体制作','2019   ·   Fabrication'),
    t("机械臂搭棋马","A robot builds a chess knight"),
    t("机械臂逐层叠放木块。转到侧面，能看出骑士的马头、颈部和底座。","A robot stacks the wooden blocks in layers. Look for the knight’s head, neck and base as it turns."),
    t("左侧记录机械臂逐块搭建骑士雕塑的过程，点开近景可以看夹具。右侧是成品 MD_01 的转台，长木块的两端搭在下层，跨过中间的空隙。转台一动就能看清木块的前后。如果手里只有一张照片，还能分出远近吗？","The close-up shows the gripper placing a block. As the finished knight, MD_01, rotates, watch how long pieces bridge gaps in the layer below. Rotation reveals depth. What if we only have a single photograph?"),
    {exhibits:[
      {...workFilm('tower-assembly',t('逐层装配','Assembly'),'SCI-Arc · 2019 · 00:39'),still:plate('sciarc-3dgan-robot-arm',t('机械臂与木条','Robotic arm and timber strips'),team)},
      workFilm('tower-model',t('骑士雕塑转台','Knight turntable'),'IG · 2023-10-12')
    ]});

  chapter('studio', '03 · 深度与影像', '03 · Depth and motion', '深度与影像', 'Depth and motion');

  page('depth-human-vs-ai','stage-switcher','2018 / 2024   ·   MegaDepth / Depth Anything',
    t("单张图像的相对深度","Relative depth from one image"),
    t("深度图用颜色或明暗表示物体的远近，浮雕加工还需要确定实际厚度。","Depth maps show distance. Carving requires physical thickness."),
    t("浮雕试验和工匠线稿来自早期讲稿，三个月是当时的工期估算。2024 年的汉堡试验用 Depth Anything 处理同一张照片，颜色表示画面内的相对远近。","The relief study and the artisan’s drawing come from the original lecture. Three months was the estimated production time. The 2024 burger study uses Depth Anything to predict relative depth from one photograph."),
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
    t("在 ZBrush 中用估计的深度图驱动表面位移，照片提供颜色。对照正面、外缘和侧面，可以看到原图中深邃的门洞对应着模型表面的一处凹陷。","In ZBrush the estimated depth map displaces the surface and the photograph supplies colour. In the side view the deep-looking entrance is an indentation in the model."),
    reel(['cave-front','cave-shell','cave-side'],[t('正面','Front'),t('外缘','Outer edge'),t('侧面','Oblique view')],studio));

  page('depth-cave-and-print','stage-switcher','2018   ·   ZBrush / Unreal Engine 4',
    t("全景图与球面位移","Displacing a sphere with depth"),
    t("在 ZBrush 里，深度图把球面推拉出高低，全景照片贴上颜色。","In ZBrush a depth map displaces the sphere. The panorama supplies colour."),
    t("2018 年我们把球面放进 Unreal Engine 4，让观众从内部转动视角。引擎根据已建好的几何实时渲染画面。到 2026 年再看这个问题，世界模型还会尝试预测动作之后的环境变化。例如 V-JEPA 2 在特征空间里做预测，给机器人规划动作。","In 2018 we imported the displaced sphere into Unreal Engine 4 to look around from inside it. The engine renders known geometry. A related question in world models is how an environment will respond to an action. V-JEPA 2 predicts in feature space for planning."),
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
    t("木纹版已调速。两段的画幅不同，转弯处有少量错位。离线包中，左侧进度条控制两段视频。","The stylised version was retimed. The frame shapes differ, with a slight offset at the turn. In the offline package the left player controls both clips."),
    {paired:true,exhibits:[workFilm('aerial-original',t('航拍原片','Aerial footage'),'16∶9 · 00:21',[],'aerial-source'),workFilm('aerial-treated',t('木纹风格迁移','Wood style transfer'),t('4∶3 · 已调速','4∶3 · Retimed'),[],'aerial-paint')]});

  page('deep-hallucination-video','hero-overlay','2019   ·   Addin Cui',
    t("Deep Hallucination","Deep Hallucination"),
    t("影像中的风格迁移、光流与超分辨率","Style transfer, optical flow and super-resolution in motion"),
    t("正片跳到 06:00 附近，找回讲超分时的木雕房间。这次看镜头移动时，细线能不能跟着物体走。风格迁移给画面加上木雕纹理，超分补细节，光流估计相邻帧的位移，让纹理随画面移动，减少闪烁。切到「幕前幕后」的 05:48，从长颈鹿看到窗框。左边是三维场景，右边是成片，几道处理都在里面。下一页把走廊拆成三帧看。","Use the carved-room cue around 06:00 to revisit the still from the super-resolution lesson. Do the fine lines move with the objects? Style transfer gives the scene its carved look. Super-resolution adds detail. Optical flow estimates motion so textures can follow with less flicker. In Behind the scenes at 05:48, compare the giraffe and window frames. The left shows the 3D scene and the right the full treatment. Next, follow three frames of the hallway."),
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
    t("三幅画面按原讲稿第 76 至 78 页排列。选帧间隔没有记录，不能据此计算移动速度。","The stills follow the order of pages 76–78 in the original lecture. Their timing is unknown, so they cannot establish speed."),
    reel(['deep-hallucination-flow','hall-middle','hall-last'],[1,2,3].map(i=>t('走廊 0'+i,'Hallway 0'+i)),'Addin Cui · SCI-Arc · 2019',paper('1604.08610')));

  chapter('space', '04 · 三维重建', '04 · 3D and capture', '三维重建', '3D and capture');

  page('photogrammetry-limit','stage-switcher',t('摄影测量   ·   多视角重建','Photogrammetry   ·   Multiple views'),
    t("从视频帧到三维重建","From video frames to 3D"),
    t("移动相机拍到的不同帧也有视差。看蓝腿与背景网格之间的缝。","Frames from different positions show parallax. Watch the gap beside the blue leg."),
    t("左右眼的位置不同，看到的遮挡也不同。把相机移动的视频拆成相互重叠的帧，就有了一组不同机位的照片。Agisoft Metashape 一类软件可以匹配共同特征，估计机位并重建点云。原地转动缺少平移视差。生成视频还需要跨帧保持几何一致。后面的 NeRF、3DGS 和世界模型都会遇到视角变化的问题。","The two eyes see different occlusions. Overlapping frames from a translating camera give multiple views. Software such as Agisoft Metashape matches features, estimates camera poses and reconstructs points. Pure rotation lacks translational parallax. Generated frames also need consistent geometry. Changes of viewpoint recur in NeRF, 3DGS and world models."),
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
    t("Mask R-CNN 为同一类别的不同物体分别生成蒙版。SAM 可以接收点或框作为提示，这里展示的是自动生成的候选区域。想象把棋马放在转台上。棋马在转，后面的墙却没动。重建棋马时，可以用蒙版遮掉背景，只匹配棋马上的点。","Mask R-CNN separates individual objects within a class. SAM can take a point or a box as a prompt. The example shows automatically generated masks. Imagine the chess knight on a turntable. The knight rotates while the wall behind it stays still. Masking the background lets us match points on the knight alone."),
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
    t("先从不同角度拍摄，再通过共同特征估计相机的位置和方向。以相片和机位为依据，NeRF 学习空间中每一点的密度和不同方向的颜色，3DGS 则拟合许多带颜色和透明度的三维高斯。两者都能合成没有实际拍到的机位 C。","Capture overlapping views and use shared features to estimate camera poses. NeRF learns density and view-dependent colour. 3DGS fits coloured, translucent 3D Gaussians. Both can render a new view at camera C."),
    {tabs:[
      {id:'shoot',label:t('01 · 环绕拍摄','01 · Capture'),diagram:'capture-orbit',step:0},
      {id:'match',label:t('02 · 匹配机位','02 · Match views'),diagram:'capture-orbit',step:1,hint:t("相邻画面中的窗框和墙角提供对应点，用于估计相机位置和朝向。","Matching corners helps locate each camera.")},
      {id:'fit',label:t('03 · 新视角','03 · New view'),diagram:'capture-orbit',step:2,
        hint:t('NeRF 学习辐射场，3DGS 拟合一组三维高斯，再从机位 C 看同一栋楼。','NeRF and 3DGS both render the new view from C.')}
    ],sources:[link('NeRF',paper('2003.08934')),link('3DGS',splats)]});

  page('three-gen-3d','stage-switcher',t('三维重建   ·   点云 / NeRF','3D reconstruction   ·   Point clouds / NeRF'),
    t("激光扫描与摄影测量","Laser scanning and photogrammetry"),
    t("同一座建筑的两组点云，右图由 670 张航拍照片重建。","The same building from a scan and 670 photos."),
    t("Bolognesi 等人在 2015 年发表了意大利 Verginese 庄园的测绘结果。左图为地面 Leica C10 激光扫描，右图为 Agisoft PhotoScan 处理垂直和倾斜航拍照片的结果。视点略有不同。","Bolognesi and colleagues published this survey of the Verginese estate in 2015. The Leica C10 scan is terrestrial. PhotoScan processed vertical and oblique aerial images. The viewpoints differ slightly."),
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
    t("手机录屏用于观察拍摄路径，应用及算法版本未核实。第二段是一次 3DGS 实验。拍摄时猫一直在动，身体轮廓无法在多视图之间对齐，这次重建没能收敛。","The phone recording shows a camera path. Its app and algorithm version are unconfirmed. In the 3DGS example the cat kept moving during capture. Its silhouette changed between views and the fit failed to converge."),
    {tabs:[
      {heading:t("手机环拍与重建","Phone capture and reconstruction"),...guided('capture',t('01 · 手机环拍','01 · Phone'),t("手机录屏记录了拍摄路线、点状重建和视角变化。","Follow the phone’s path through the point cloud."),workFilm('capture',t('从环拍到新视角','Capture and new views'),t('手机演示 · 00:33','Mobile demo · 00:33'),[cue(0,'采集','Capture'),cue(11,'点云','Points'),cue(17,'漫游','Explore')]))},
      {heading:t("3DGS 为什么没能收敛","Why this 3DGS fit failed"),...guided('gs',t('02 · 失败案例','02 · Failed fit'),t("拍摄时猫一直在动，各个机位拍到的轮廓对不上，重建没有收敛。","The cat kept moving, so its outlines no longer matched."),
        workFilm('gaussian',t('移动中的猫','Cat in motion'),'3DGS · IG · 2023-10-13',[cue(2,'侧面','Side'),cue(9,'转向','Turn')]))}
    ],sources:[link('3DGS',splats)]});

  page('feedforward-3d','stage-switcher','2024   ·   Tripo / TripoSR',
    t("从单张插画生成三维模型","A 3D model from one illustration"),
    t("左侧是绘造社的原画，右侧是 Tripo 生成的模型。","A DAS drawing beside the rotating Tripo model."),
    t("转台由保存的三维模型重新渲染。工作室案例只确认使用 Tripo，TripoSR 的椅子来自独立的论文示例。","The turntable was rendered from the saved model. The studio project used Tripo. The TripoSR chair comes from a separate research example."),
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
    t('左边是 David Ruy 和 Addin Cui 的生成试验，右边是 Ruy Klein 的雕塑方案。我们的起点是 Andy Warhol 画的香蕉。读一遍这句话，谁被粘在了谁身上？视频里，香蕉的轮廓还在，周围慢慢出现了展墙、灯光和观众。VQGAN 把一组数字画成图。CLIP 比较图和文字有多相符，程序根据分数调整这组数字，让 VQGAN 再画一版。反复修改后，二维图里的香蕉看起来已经有了厚度。真正做三维模型时，设计师还要把看不见的侧面和背面建出来。',
      'David Ruy and Addin Cui made the film at left. Ruy Klein’s sculpture proposal is at right. Start with Andy Warhol’s banana. Read the sentence aloud. Which object is taped to which? The curve stays in view as gallery walls, lights and visitors emerge. VQGAN turns a set of numbers into a picture. CLIP scores how well the picture matches the words. The program adjusts those numbers using the score and VQGAN draws again. The final image suggests depth. The designer still has to model the hidden sides and back.'),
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
    t('上一页的 CLIP 评价图和文字是否相配。这里的能量模型（EBM）给一张图打一个分，叫能量。在这个实验里，越像训练样本的画面，能量通常越低。采样时每次朝降低能量的方向改一点，再加一点随机变化。扩散模型的早期工作发表于 2015 年。2019 年的多噪声得分估计研究学习了不同噪声下应该往哪边调整。2020 年的 DDPM 把扩散训练和去噪得分匹配联系起来。两种方法都能逐步生成图像，第一段研究录像只演示 EBM。下一步看木构。Stable Diffusion 在压缩后的图像表示里逐步去噪。先从一片杂色得到第一张图。再把这一张加些噪声，让模型以它为起点画出下一张。我们当时就这样一轮接一轮地做出了木构系列。点「用这张继续」，看右侧的图怎样成为左侧的起点。对比方孔到体块、切口到木肋这两轮，哪一轮的轮廓变化更大？示意图按相邻作品的画面差异调整噪声比例。当年的具体参数没有记录。十张作品按发表顺序展示。',
      'CLIP scored how well a picture matched the words. Here an energy-based model assigns a number to an image. Images resembling the training set tend to have lower energy. Sampling nudges pixels toward lower energy and adds a little randomness. Diffusion models appeared in 2015. In 2019 score models learned directions for different noise levels. DDPM connected diffusion training and denoising score matching in 2020. Both approaches can build images in steps. The film shows EBM sampling only. Stable Diffusion denoises a compressed representation. Our first timber image starts from noise. For the next one we added noise to the previous result and ran the model again. Choose “Use this result” to see the image on the right become the new starting point. Compare Opening to Mass and Cuts to Ribs. Which pair changes shape more? In the illustration, larger differences between adjacent images get more noise. The original settings are unknown. The gallery follows publication order.'),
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
    t('这一页换成三组 DALL·E 2 文生图试验。香蕉与博物馆延续了我们用 VQGAN 和 CLIP 做过的题材。两组枇杷树都用了《项脊轩志》里的同一句话。对照庭院和画意两组，看看树冠、院墙和远山的位置怎样变化。',
      'These three DALL·E 2 series start from text. The banana and museum revisit our VQGAN and CLIP experiment. The two loquat series use the same passage from Xiangji Xuan Zhi. Compare the canopy, walls and hills in the courtyard and painted versions.'),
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
    t("九间卧室往返轮播。点一张缩略图停下来，比较床架、墙面和天花之间的木纹如何衔接。","The nine rooms cycle back and forth. Pick a thumbnail to pause and compare how wood grain continues across the bed, walls and ceiling."),
    {autoReverse:true,...studySet('room',['折面','圆角','尖顶','雕纹','格栅','拱肋','梁架','曲墙','浮雕'],['Folds','Curve','Peak','Carving','Screen','Ribs','Beams','Wall','Relief'],'DALL·E 2 · IG · 2022-07-11'),sources:[portfolio]});

  page('blocks','stage-switcher','2022 – 2023   ·   DALL·E 2 / DreamStudio',
    t("DALL·E 2 的庭院扩图","Outpainting a garden in DALL·E 2"),
    t("从树下的步道向两端拖动，观察庭院的透视和色彩变化。","Drag to either end to see colour and perspective change."),
    t("8 月的图中已经有这棵树和步道。9 月 1 日发布的七幅横图来自这张长卷。完整画幅为 13,312 × 1,024，最右端比发布版多出一段。","The tree and path were already present in an August image. Seven panels were posted on 1 September. The full 13,312 × 1,024 image extends farther to the right."),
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
    t("当时输入的提示词是 “a wooden block with blue sky in the back”。沿着方块后面的两条边看，原来透过正面看到的线，在生成图里成了盒口和内壁。","The prompt was “a wooden block with blue sky in the back”. Follow the two back edges of the cube. In the generated image they become the rim and inside walls of the box."),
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
    t('我们在 2016 年拍了这张图书馆模型的内景。LineArt 从照片里提取线条，ControlNet 把线条的位置传给扩散模型。试着叠加线稿，看看门洞、地面和顶棚哪些地方对得上，哪些发生了变化。四组图共用同一张线稿、微调过的 ControlNet 和自训的室内摄影 LoRA。','Our 2016 library model provides the interior view. LineArt extracts contours and ControlNet passes their positions to the diffusion model. Overlay the lines to see where the doorway, floor and ceiling align and where they move. All four trials share one drawing, a fine-tuned ControlNet and our interior photography LoRA.'),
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
    t('第一个 LoRA 用十张室内照片训练。第二个用绘造社建筑图里的 164 个局部训练。这次从同一张模型照片提取更简洁的线稿，换回原版 LineArt ControlNet，再加上绘图 LoRA。从左到右是模型原照、提取的线稿和生成图。四组试验共用一张线稿，ControlNet 控制轮廓，自训 LoRA 影响画法。再换一张专为这次试验绘制的阅览室轴测线稿。观察两次生成的书架和桌面。最后的音乐厅用的是第一个 LoRA。','We trained one LoRA on ten interior photographs and another on 164 details from DAS drawings. For the interior film we simplified the line drawing from the same model photo, switched to the original LineArt ControlNet and used the drawing LoRA. From left to right are the model photo, its line drawing and the generated image. All four scenes share one drawing. ControlNet guides the outlines and our LoRA influences the rendering style. The next test uses an original library cutaway. Compare the shelves and the tabletops. The concert halls use the first LoRA.'),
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
    t("这组案例按输入方式比较。CNN 风格迁移使用一张风格图。2019 年我们收集了不同造型的国际象棋马，用它们训练 3D GAN。先看上排的训练过程，再比较下排五个生成结果的头部和底座。点图可查看完整记录。室内项目用少量样本训练 LoRA，生成时再给 ControlNet 一张线稿。最后一组把参考图和编辑指令一起交给模型。","These examples compare inputs. CNN style transfer takes one style reference. In 2019 our team trained a 3D GAN on a collection of chess knights. Follow the training snapshots above, then compare the heads and bases of the five generated pieces below. Open the plate for the full record. The interior study trains a LoRA on a small set and supplies a drawing to ControlNet at generation time. The final edit pairs a reference image with a written request."),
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
  const caiFootage='https://www.thepaper.cn/newsDetail_forward_22806977';
  const caiCredit='Cai Studio / E.I. Art · 2023';
  page('cai-guo-qiang','storyboard','2017 – 2023   ·   Cai Guo-Qiang / cAI™',
    t('蔡国强与 cAI 的《月亮上的画布》','Cai and cAI · Canvas on the Moon'),
    t('蓝色的地球第一次出现在哪一步？','When does the blue Earth first appear?'),
    t('2017 年蔡工作室开始研究 AI，2023 年与 E.I. Art 公开 cAI。01 的三张作品是档案示例。蔡国强提到曾把《外星人基地》的构想告诉 cAI，工作室未公布逐件训练清单。02 的四幅图是 cAI 听完构想后给出的方案。第 03 步，蔡国强把地球图像叠在 cAI 画出的镜面上。第 05 步生成的图像可以带回第 04 步，继续调整模型。到了现场，拍下的影像又成了新的输入。打开原稿，看右侧从 05 回到 04 的箭头。还可对照 2024 年 Getty 委约的另一件作品《WE ARE》。','Cai Studio began researching AI in 2017 and presented cAI with E.I. Art in 2023. Step 01 illustrates the archive. Cai cited Earth SETI Base as a reference. The studio did not list individual training samples. The four images in step 02 are cAI’s response. In step 03 Cai places an image of Earth on the mirror in cAI’s picture. A new image from step 05 can guide another model revision in step 04. Live footage then becomes a new input. Open the original diagram and follow the arrow from 05 back to 04. Compare the scale of WE ARE, a separate work commissioned by Getty in 2024.'),
    {exhibit:plate('cai-strip',t('蔡国强与 cAI 的创作过程','Cai Guo-Qiang’s process with cAI'),'Cai Studio / E.I. Art · 2023','https://caiguoqiang.com/projects/projects-2023/'),
      archiveDiagram:plate('cai-workflow',t('原稿 · 蔡国强与 cAI 的创作流程','Archive · Cai Guo-Qiang and cAI'),'Cai Studio / E.I. Art · 2023','https://mailchi.mp/caiguoqiang/aicaipressrelease','light'),
      reading:link('Getty · WE ARE','https://archive.pst.art/en/events/cai'),
      // Each archive thumbnail represents the collection, not a claim of sample membership.
      collection:[
        plate('cai-reference',t('《外星人基地》手稿','Earth SETI Base · Ink study'),'Cai Guo-Qiang · 1991',caiDiary),
        plate('cai-seti',t('《外星人基地》','Earth SETI Base'),'1991 · Mengjia Zhao / Cai Studio',caiTokyo),
        plate('cai-earth','Peaceful Earth','2020 · Wen-You Cai / Cai Studio',caiTokyo)
      ],
      // Units are pixels in the combined 1013 × 289 layout, including a 113 px archive column and gutter.
      steps:[
        [52,'用作品训练','Train on art'],[172,'文字生成图像','Generate from text'],
        [284,'手动叠图','Layer images'],[375,'照图搭建模型','Build a model'],
        [465,'用文字修改模型照片','Edit the photo with text'],[597,'现场火药创作','Create with gunpowder'],
        [743,'拍摄现场','Film the event'],[899,'实时视觉反馈','Live visual feedback']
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
        {id:'footage',label:t('现场与反馈','Live footage'),hint:t('对照视频里，下方是现场，上方是 cAI 的实时反馈。','In the paired clip, cAI’s response appears above the camera feed.'),
          exhibits:[
            {...plate('cai-flash',t('06　火药屏风点燃瞬间','06　Ignition of the screen'),caiCredit,caiFootage),clip:'cai-flash'},
            {...plate('cai-live',t('07　现场拍摄　/　08　实时反馈','07　Camera feed　/　08　Live response'),caiCredit,caiFootage),clip:'cai-live'}
          ]},
        {id:'screen',label:t('火药屏风','The screen'),hint:t('七扇屏风，火药在玻璃和镜面上留下痕迹。','Gunpowder marks across seven panels of glass and mirror.'),
          exhibit:plate('cai-screen',t('《月亮上的画布》','Canvas on the Moon'),'2023 · Mengjia Zhao / Cai Studio',caiTokyo)}
      ],
      sources:[link('Cai Studio / E.I. Art','https://caiguoqiang.com/projects/projects-2023/'),link(t('创作记录','Studio notes'),caiDiary)]});

  chapter('film', '06 · 生成视频', '06 · Video generation', '生成视频', 'Video generation');

  page('masterpiece','stage-hero','2023   ·   Coca-Cola',
    t("《Masterpiece》的画风转场与合成","Compositing in Masterpiece"),
    t("三处 AI 标记对应画作间的转场、卧室和面部特写。","AI markers identify a transition, a bedroom and a close-up."),
    t("据特效总监 Ryan Knowles 的访谈，团队用 Stable Diffusion 试验入画转场，随后人工调整卧室镜头。面部特写将生成的油画质感叠加在手绘投射上。三处标记对应访谈提及的两段。","In interviews, VFX supervisor Ryan Knowles described Stable Diffusion tests for the transition and manual work on the bedroom shot. The close-up combines generated paint texture with a projected drawing. The three markers cover these two sequences."),
    {exhibit:film('coke','Masterpiece','Coca-Cola · 01:52','https://www.youtube.com/watch?v=VGa1imApfdg',[
      cue(19,'伸手','Reach'),cue(23,'沃霍尔','Warhol'),cue(30,'海难','Shipwreck'),
      cue(38,'飞纸','Papers'),cue(43,'长臂','Long arm'),cue(45.8,'呐喊','Scream'),cue(48,'红帽','Red hood'),
      {...cue(55.5,'AI · 入画','AI · Fall'),ai:true},{...cue(58,'AI · 卧室','AI · Bedroom'),ai:true},
      cue(63,'铜像','Bronze'),cue(72,'绿衣','Green'),
      {...cue(79.4,'AI · 脸部','AI · Face'),ai:true},
      cue(82,'雪景','Snow'),cue(90,'开瓶','Bottle cap'),cue(106,'眨眼','Wink')
    ]),sources:[
      link('D&AD','https://www.dandad.org/work/annual-2023/behind-the-work/how-to-stop-worrying-and-learn-to-love-ai-according-to-the-team-behind-coca-colas-masterpiece'),
      link('Digiday','https://digiday.com/future-of-tv/future-of-tv-briefing-how-generative-ai-tools-are-speeding-up-video-production-processes/'),
      link(t('制作花絮','Making of'),'https://electrictheatre.com/work/the-coca-cola-company-the-making-of-masterpiece')
    ]});

  page('sora-rooms','two-up','2024   ·   Sora',
    t("Sora 的两段室内镜头","Two interior shots in Sora"),
    t("约 1.6 秒时，左侧出现亮窗，右侧的家具向外分枝。","At 1.6 s a window brightens on the left and furniture branches on the right."),
    t("两段木雕室内短片各长 5 秒。在离线包中同步播放，可以比较镜头移动时家具和墙面发生的变化。回想《Deep Hallucination》里跟着门框移动的木纹。那次镜头运动来自原片。Sora 用扩散 Transformer（DiT）处理压缩视频的时空小块，连镜头里的运动也一起生成。","In the offline package, play the two five-second clips together to compare how the furniture and walls change as the camera moves. Recall the wood grain following the door frame in Deep Hallucination. The original footage supplied the motion. Sora uses a diffusion transformer (DiT) on spacetime patches of compressed video to generate the motion as well."),
    {exhibits:[
      workFilm('room-take-1',t('亮窗与长沙发','Window and sofa'),'Sora · IG · 2024-12-17'),
      workFilm('room-take-2',t('分枝的家具','Branching furniture'),'Sora · IG · 2024-12-17')
    ],paired:true,sources:[portfolio]});

  const frames = (prefix, times, credit, url) => reel(times.map((_,i)=>prefix+(i+1)),times.map(time=>time+' s'),credit,url);
  const tokyo = 'https://openai.com/index/sora/';

  page('sora','stage-switcher','2024 – 2025   ·   Sora / Hailuo / Veo 3.1',
    t("生成视频中的建筑与空间","Architecture in generated video"),
    t("Sora 的四段木雕空间试验，每段 5 秒。前两段从相似的室内画面出发。","Four five-second Sora studies begin in carved interiors."),
    t("个人试验包括 Sora 的木雕房间、海螺的竖屏街景和 Veo 3.1 的八段建筑镜头。Fake Revit 模拟建模软件界面。东京街景是 OpenAI 的 Sora 示例，局部选帧用于比较遮挡前后的衣着细节。","The studio studies include carved rooms in Sora, a vertical street view in Hailuo and eight architectural clips in Veo 3.1. Fake Revit simulates a modelling interface. The Tokyo street scene is an OpenAI example, with crops showing changes in clothing."),
    {tabs:[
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
  const trafficFrames = [[1,2.1,80],[8,2.7,41],[2,10.7,79],[3,15.1,80],[4,17.2,79],[5,22.7,80],[6,27,80],[7,29.8,78]];
  page('deep-traffic','stage-switcher','2017   ·   Addin Cui   /   MIT DeepTraffic',
    t('自动驾驶仿真与强化学习','Learning to drive in a simulator'),
    t('前面有车，红车下一步会选哪条车道？','Which lane will the red car choose next?'),
    t('这是我参加 MIT DeepTraffic 比赛的回放。红车在模拟的车流中反复尝试，根据速度等反馈学习选动作。成绩卡上的 63.12 mph 是最高平均速度，左边随时变化的是瞬时速度。点「八个时刻」，比较前两张，0.6 秒里车距和速度怎样变化？回放只显示结果，不能单凭它推断模型做决定的原因。这里给定了模拟器，模型负责选动作。下一页反过来，给定动作，接下来会看到什么？',
      'This is my MIT DeepTraffic competition replay. The agent practises choosing actions in simulated traffic and learns from feedback such as speed. The best average was 63.12 mph. The speed at left is instantaneous. Compare the first two snapshots, 0.6 seconds apart. The replay shows outcomes, but cannot tell us why a choice was made. Here we supply the simulator and learn to choose an action. Next, given an action, what will we see?'),
    {tabs:[
      {id:'drive',label:t('比赛回放','Replay'),study:'traffic',
        exhibit:{...film('deep-traffic',t('红车怎样学会变道','Learning to change lanes'),t('目标是提高平均车速 · 个人最好成绩 63.12 mph','Maximize average speed · Personal best 63.12 mph'),trafficPaper),linkLabel:t('论文','Paper')}},
      {id:'snapshots',label:t('八个时刻','Eight moments'),study:'traffic-frames',
        hint:t('前两张只差 0.6 秒，车速从 80 降到 41 mph。','In the first 0.6 seconds shown, speed drops from 80 to 41 mph.'),
        snapshots:trafficFrames.map(([id,time,speed])=>({...plate('traffic-'+id,time.toFixed(1)+' s  ·  '+speed+' mph','Addin Cui · MIT DeepTraffic · 2017-02-27'),time,speed}))}
    ],sources:[link('DeepTraffic · 2018',trafficPaper)]});

  page('world-model-def','stage-hero','2025   ·   Genie 3',
    t("Genie 3 的短时场景一致性","Short-term scene consistency in Genie 3"),
    t("镜头从两道蓝色漆痕移向门口，随后转回墙面。","The view turns from the blue strokes to the door and back."),
    t("录屏约第 2 秒和第 10 秒各刷一笔，第 16 秒转向门，第 22 秒回看墙面。","The two strokes appear at about 2 and 10 seconds. The camera turns towards the door at 16 seconds and back to the wall at 22."),
    {exhibit:film('genie3',t('滚筒刷墙','Paint roller'),'Google DeepMind · 00:52','https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/#:~:text=paint%20roller',
      [cue(2,'第一笔','First stroke'),cue(10,'第二笔','Second stroke'),cue(16,'转身','Turn'),cue(22,'回看','Return')])});

  page('lingbot','stage-hero','2026   ·   LingBot 2',
    t("时装秀的实时生成","A real-time fashion show"),
    t("观众选择行进路线，LingBot 2 生成沿途的时装秀场景。","The audience chooses a route through a fashion show generated by LingBot 2."),
    t("SIGGRAPH Hackathon 合作项目，Addin Cui 开发应用，Anina Net 负责视觉。项目使用 LingBot 2 和 Reactor SDK。8 秒和 37 秒的画面均可见秀场尽头的红色圆拱。","A SIGGRAPH Hackathon project built with LingBot 2 and the Reactor SDK. Addin Cui developed the app and Anina Net created the visuals. The red arch is visible at 8 and 37 seconds."),
    {sources:[link(t('YouTube · 作品视频','YouTube · Project video'),'https://www.youtube.com/watch?v=bJLEk9lvp_w')],
      exhibit:workFilm('fashion-maze','The Fashion Maze',t('原速节选 · IG · 2026-07-21','Real-time excerpt · IG · 2026-07-21'),[
        cue(8,'秀场','Runway'),cue(18,'屋顶','Roof'),cue(37,'拱门','Arch'),cue(58,'侧台','Side platform')])});

  page('world-model-tracks','stage-switcher','2026   ·   Reactor / Genie 4 / Atlas',
    t("HappyOyster 的拼图世界","HappyOyster’s puzzle world"),
    t("一段文字生成可漫游的拼图地形。角色沿弯路从山谷走到坡脚。","A text prompt creates a valley of puzzle pieces to explore."),
    t("工作室通过 Reactor 使用 Alibaba 的 HappyOyster。其余两段是外部示例，Genie 4 展示对话和动作，Atlas 展示由单张图像扩展出的空间。","The studio used Alibaba’s HappyOyster through Reactor. Two external examples show dialogue and movement in Genie 4 and a space extended from one image in Atlas."),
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
    t("在 OpenAI 的案例中，Astra 通过 Codex 编写 Blender 脚本，调用 bpy 搭建场景。渲染结果用于检查门洞、墙体、家具和照明，再修改脚本。","In the OpenAI example, Astra writes Blender scripts in Codex and uses bpy to build the scene. Rendered views inform revisions to openings, walls, furniture and lighting."),
    {exhibits:[
      plate('astra-plan',t('设计师 · 审阅平面','Designer · Review the plan'),t('围着庭院排布房间，保留连通的走道。','Arrange rooms around a courtyard and keep the wings connected.')),
      plate('astra-model',t('Astra 写代码，Blender 建模','Astra scripts, Blender builds'),t('用 Python 搭墙、开门、摆家具，隐藏屋顶检查通路。','Use Python to build walls, doors and furniture. Hide the roof to check circulation.')),
      plate('astra-room',t('Blender 渲染，Astra 看图','Blender renders, Astra reviews'),t('客厅已经成形。光线有些平，桌面还缺少生活痕迹。','The room is furnished. The light feels flat and the table looks unused.')),
      plate('astra-finish',t('根据反馈改代码，重新渲染','Revise the code and render again'),t('移除多余补光，点亮书架，在桌上加日记和杯子。','Remove excess fill, light the shelves and add a journal and mug.'))
    ],sources:[link('OpenAI · Garden House',astra)]});

  page('multimodal-paths','interactive-multimodal',t('2015前 · 2015–2026   /   创作工具','Previously · 2015–2026   /   Creative tools'),
    t('多模态转换图','Multimodal workflows'),
    t('箭头指向输出，虚线还需补充条件或中间步骤。','Arrows point to outputs. Dashed routes need extra inputs or steps.'),
    t('从「2015前」的 Agisoft PhotoScan 开始。把一段环拍视频抽成重叠的照片，用摄影测量解算机位和点云。点「逐年播放」，留意 2020 年的 NeRF 和 2023 年的三维高斯。灰线变蓝时，旧的操作有了 AI 做法。再看代码和声音。过去能用 Csound 合成声音，到了 2026 年也能用语音要求编程助手改代码。再选「二维图像 → 视频」，切换年份。2018 年的 MD-GAN 研究云层怎样移动。2023 年的 SVD-XT 能把静帧变成 25 帧的片段。2026 年用 HiDream O1，试试让镜头从第一张街景图走到第二张庭院图。同一条线里还有 LingBot。按键转向时，接下来的几帧跟着改变。再看一扇拱窗。扫描的线稿放大后能看见像素。把它转成二维矢量，就可以拖动锚点来改拱线。沿进深方向拉伸拱线，就得到拱形曲面。选中文字到 NURBS 几何的点划线，看看 AI 怎样通过 MCP 调用 Rhino 建曲面。点声音，比较讲座转写、旁白和配乐。再看图生网格，Tripo 处理一个物件，Martel 的研究演示能生成整条街。点开文字到点云与体素的箭头，DVD 可以根据描述生成稀疏体素。输入照片时，MoGe-3 估计可见表面的三维点。深色表示成熟的 AI 方法，蓝色表示早期或发展中的方法，灰色表示常规转换。实线表示直接转换，虚线需要补充输入或步骤，点划线表示 AI 调用软件。看推荐时，分清论文演示、可下载模型和在线服务。','Select “Previously” and start with Agisoft PhotoScan. Extract overlapping frames from an orbiting shot. Photogrammetry recovers the cameras and a point cloud. Play the years and watch for NeRF in 2020 and Gaussian splatting in 2023. A gray arrow turns blue when an AI example joins an existing route. In 2026 you can also ask a coding agent to make changes by voice. Select 2D image → Video and switch years. In 2018, MD-GAN studied cloud motion. In 2023, SVD-XT turned a still into 25 frames. In 2026, use HiDream O1 to move from a street view to a courtyard using two images as the first and last frames. The same arrow includes LingBot, which responds to your movements as it generates the next frames. Now consider an arched window. Zoom in on the scanned drawing to see pixels. Trace it into vector paths to edit the arch by moving anchors. Extrude the curve to form a vaulted surface. The dash-dot arrow from text to NURBS geometry shows AI using MCP to call Rhino. Select Audio to compare transcription, narration and music. Look at image-to-mesh next. Tripo builds an object, while the Martel research demo can generate an entire street. Follow the text-to-voxels arrow. DVD generates sparse voxels from a description. With a photo, MoGe-3 estimates 3D points on visible surfaces. Dark arrows show mature AI methods, blue arrows show early or developing methods, and gray arrows show conventional conversions. Solid lines indicate direct conversion, dashed lines need extra steps or inputs, and dash-dot lines show AI calling software. Distinguish research demos, downloadable models and hosted tools.'),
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
    t('九个问题，十年追问','Nine questions, ten years'),
    t('从左向右看：问题域 → 核心问题与提出年份 → 破题与优化 → 我们的作品与观察。','Read left to right: domains → problems & year posed → origin to optimization → studio works & observations.'),
    t('整张树图从左向右展开。最左是三大问题域：二维像素、语言与控制、三维时间与世界；中间是九个核心问题及各自的提出年份，再向右是“破题 → 优化演进”的主干；最右把我们自己的工作室作品（菱形）和课堂观察（圆圈）逐一挂回对应的问题分支。三维、视频和世界模型共用底部的多图与时空一致性（不变性与等变性）。点选问题可高亮整条分支并跳到技术谱系或年表，点选作品或观察可直接打开对应课件页。','The tree reads left to right: three domains (2D pixels, language & control, and 3D/time/worlds), nine core problems with the year each was posed, an origin-to-optimization spine, and studio works (diamonds) and classroom observations (circles). 3D, video and world models share the shaded multi-view & spatio-temporal consistency band (invariance & equivariance). Select a problem to jump to the lineage chart or timeline, or select a work/observation to open its slide.'));

  page('tech-lineage','lineage',t('技术谱系   ·   1989 — 2026','Lineage   ·   1989 — 2026'),
    t('视觉技术的分支与交汇','Branches of visual AI'),
    t('沿时间轴从左向右看，前两段时间经过压缩。','Read left to right. The first two intervals are compressed.'),
    t('从 GAN 的分叉看起。同一种对抗训练能用于超分辨率、三维体素和图像转换。再看潜空间扩散，它一边发展出 Stable Diffusion，另一边结合 Transformer，出现了 DiT。下方的 NeRF 和 3DGS 各自利用多视角相机信息。点节点查看原始资料，下一页可按名称或年份查找。','Start at GAN. Adversarial training branches into super-resolution, voxel generation and translation. Latent diffusion leads to Stable Diffusion and, with a Transformer, to DiT. NeRF and 3DGS both use camera information from multiple views. Select a node to open its source. Search by name or year on the next page.'));

  page('timeline-appendix','timeline',t('附录   ·   1989 — 2026','Appendix   ·   1989 — 2026'),
    t("图像、视频与三维技术年表","Image, video and 3D timeline"),
    t("1989–2026 年的论文、作品与技术发布记录。","Papers, projects and releases from 1989 to 2026."),
    t("年表按起始年份归类。原讲稿标签包括讲稿中引用的研究和外部案例。","Entries are grouped by starting year. Archive tags include research and external examples referenced in the original lecture."));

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
    ['super-resolution-studio','image-gen','从《Deep Hallucination》的一帧看超分。补出的细节有多接近原图？','Start with a frame from Deep Hallucination. How close are the inferred details to the original?'],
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
    ['sora-rooms','video','从静态木雕卧室走向端到端视频，看镜头移动时空间结构怎样变。','From still carved bedrooms to end-to-end video: how does spatial structure change as the camera moves?'],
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
