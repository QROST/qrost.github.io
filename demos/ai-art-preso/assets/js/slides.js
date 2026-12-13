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
        srCurtain: '交互拉帘对比',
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
        srCurtain: 'Interactive Split Curtain',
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


  // Pending studio work is deliberately distinct from published examples.
  const pending = (slot, title, still) => ({slot, title, ...(still ? {src:image(still)} : {})});
  const film = (name, title, meta, url, cues = []) => ({
    ...plate('film-' + name, title, meta, url), film:name, cues
  });
  const guided = (id, label, hint, ...exhibits) => ({...tab(id,label,...exhibits),hint});
  const cue = (time, zh, en) => ({time, label:t(zh,en)});

  chapter('seeing', '01 · 图像与观看', '01 · Seeing images', '图像与观看', 'Seeing images');

  page('cover', 'cover', '2015 — 2026',
    t('从 DeepDream 到世界模型', 'From DeepDream to World Models'),
    t('当机器参与创作，你想保留画面里的什么？', 'When a machine changes an image, what do you want to keep?'),
    t('先让大家选一个细节，猜猜它来自照片、雕塑，还是模型的联想。封面沿用原讲稿的黑白底图。', 'Ask everyone to choose a detail and guess its origin. The opening image comes from the original lecture.'),
    {background: image('studio-cover')});

  page('huizao-comparison','stage-switcher','2015 / 2019   ·   Drawing Architecture Studio',
    t('我参与的绘造社项目','My work with Drawing Architecture Studio'),
    t('2015 年，我参与了《绘访张永和》和五道营胡同店铺更新。一项在纸上讲建筑，另一项走进了街道。','In 2015 I worked on an illustrated interview with Zhang Yonghe and a shop renovation in Wudaoying Hutong. One project unfolded on paper, the other on the street.'),
    t('从这两次合作讲起。后来给央美和绘造社做 AI 咨询时，我又回到建筑绘画的问题。老讲稿把手绘的几个月和试验的几分钟并置。任务、尺度与完成度不同。','Begin with the two collaborations, then explain how AI consulting for CAFA and DAS brought the discussion back to drawing architecture. The months and minutes in the original talk describe different tasks.'),
    {tabs:[
      tab('studio',t('2015 · 合作','2015 · Projects'),plate('huizao-p04-studio',t('左 · 《绘访张永和》　　右 · 五道营胡同店铺更新','Left · Illustrated interview with Zhang Yonghe　 Right · Wudaoying shop renovation'),'DAS · 2015')),
      guided('months',t('手绘街区','Drawing'),t('沿着新场古镇的一条街走。手绘几个月，画师在屋顶之间留下了哪些生活细节？','Follow a street in Xinchang. Which signs of daily life did the artists include over months of drawing?'),plate('huizao-p05-months',t('手绘全景与卫星图','Drawing and satellite view'),'绘造社 · DAS')),
      guided('minutes',t('局部试验','Test'),t('2019 年的快速试验只用了几分钟。只给它一小片屋顶，它能接着画出什么？','A quick test in 2019 took minutes. What could a system extend from a small patch of roofs?'),plate('huizao-p07-minutes',t('参照与生成的街区','Reference and generated neighborhood'),'Quick test for DAS · 2019')),
      guided('full',t('街区全幅','Full view'),t('现在挑一栋房子。哪些细节能让你讲出住户的故事？','Choose one house. What could you tell us about its occupants?'),plate('huizao-p08-full',t('街道的走向与重复的屋顶','Street patterns and repeating roofs'),'Quick test for DAS · 2019'))
    ]});

  page('bricks-vs-seed', 'stage-switcher', t('创作方法', 'Studio methods'),
    t('砌砖和育苗，哪一步由你决定？', 'Laying bricks or growing a plant?'),
    t('砌墙时能指定每块砖的位置。育苗时可以调节水和光，却很难指定下一片叶子的形状。', 'You can place each brick. You can adjust light and water for a seedling, but the next leaf may surprise you.'),
    t('把这个比喻换成设计动作。写一条让窗格等距排列的规则，再挑一组想用来训练的窗户照片。样本的选择会排除哪些可能？', 'Write a rule for evenly spaced windows. Then curate a set of window photos for training. What did the selection leave out?'),
    {tabs:[
      tab('pictures',t('规则与学习','Rules and learning'),plate('brick',t('写规则 · 指定每块砖的位置','Rules · Place each brick'),t('确定间距，重复排列','Define spacing and repeat')),plate('sprout',t('从样本学习 · 选择种子和条件','Learning · Choose examples and conditions'),t('观察长出的新形状','Observe the resulting shapes'))),
      {id:'example',label:t('换个例子','Another example'),diagram:'thermostat-vs-ml'}
    ]});

  page('cnn-anatomy', 'stage-switcher', t('视觉识别', 'Recognition'),
    t('你从哪里认出了天鹅？', 'Which detail gives away the swan?'),
    t('先看翅膀的轮廓，再看放大的色块。卷积网络把局部明暗和颜色的变化组合成识别线索。', 'Look at the wing outline, then the enlarged color patches. A convolutional network combines local changes in light and color into clues.'),
    t('用手遮住鸟身，只露一截颈部。请学生描述还能认出来的理由。调亮整张图，看特征怎样保持不变。单改一个像素，再看哪个小框包含它。切到池化，播放扫描。四处亮度差为 0、120、60、100。只要有一处强亮边，最大值就很高。只要有一处没有变化，最小值就降到零。平均值会把明暗差摊平。翻转后位置变了，三个汇总值都没变。这里示范一个手选的滤镜，网络还可以自己学出不同的滤镜。', 'Cover most of the bird. How little of the neck do you need to recognize it? Brighten the whole image, then change a single pixel. Which window touches it? Play the scan in the pooling tab. The responses are 0, 120, 60 and 100. A single edge can set a high maximum. A flat patch brings the minimum to zero. The mean spreads the effect. Flip the grid to show how all three lose location. A network can learn filters like this one.'),
    {tabs: [
      tab('intuition', t('轮廓与像素', 'Outline and pixels'), plate('cnn-p20-swan', t('翅膀、长颈和喙', 'Wings, neck and beak'), archive, null, 'light'), plate('cnn-p22-pixels', t('另一张照片放大后的像素', 'Pixels in a second photograph'), 'RGB', null, 'light')),
      {id:'relations',label:t('卷积 · 找关系','Convolution · Compare'),features:true,
        hint:t('两个九宫格都左上深、右下浅。卷积让同一个小框在四处比较左右明暗，把九个像素变成四个差值。这组关系就是一种特征。','Both grids go from dark at the top left to light at the bottom right. Slide one filter across nine pixels. Four brightness differences describe a feature.')},
      {id:'mechanism',label:t('池化 · 留什么','Pooling · Summarize'),pooling:true,
        hint:t('回到图 A，扫描四次。想知道有没有一条强亮边，和想知道这片区域整体变化多大，该留下同一个数吗？','Scan image A again. Would you keep the same number to find a single strong edge and to describe the whole region?')}
    ]});

  page('deepdream-2015', 'two-up', '2015   ·   DeepDream',
    t('星空里为什么长出了眼睛？', 'Why are there eyes in the sky?'),
    t('DeepDream 反复强化网络已经认出的特征。盯着一个漩涡看，哪一笔开始像一张脸？', 'DeepDream amplifies features a network already detects. Follow a swirl until it starts to resemble a face.'),
    t('两幅图沿用原稿。让学生找三处重复的眼睛或喙。下一组实验增加一张独立的风格参照，比较两种作法。', 'Find three recurring eyes or beaks in these archive examples. The next experiment adds a separate style reference.'),
    {exhibits: [
      plate('deepdream-dog', t('脸部轮廓里的动物特征', 'Animal features inside a face'), archive, 'https://research.google/blog/inceptionism-going-deeper-into-neural-networks/'),
      plate('deepdream-swirl', t('漩涡里的重复形状', 'Repeating forms in a swirl'), archive)
    ]});

  page('sciarc-nst-overview', 'stage-switcher', '2018   ·   Neural Style Transfer',
    t('给同一座建筑换八种表面', 'Eight surfaces for one building'),
    t('先挑一幅参考，猜猜它会怎样改变建筑。再打开九宫格，沿着窗洞和天际线找出原照。', 'Pick a reference and predict how it will change the façade. In the grid, use the windows and skyline to find the original.'),
    t('2015 年 Gatys 等人提出用网络特征分别描述内容和风格。这里用 2018 年的同一立面，比较雕刻材料和明暗如何改变建筑的重量感。', 'Gatys and colleagues described content and style with different feature statistics in 2015. Compare the apparent weight of the façade across the 2018 studies.'),
    {tabs:[
      tab('map', t('八张参考', 'References'), plate('sciarc-nst-map', t('建筑摄影和雕刻参照', 'Architecture and carved surfaces'), studio)),
      tab('grid', t('九宫格', 'Contact sheet'), plate('sciarc-nst-grid', t('原照与八幅试验', 'Photograph and eight studies'), studio, paper('1508.06576')))
    ]});

  page('facade-study', 'sequence', '2018   ·   SCI-Arc',
    t('街道没动，墙面变厚了', 'The street stays still as the wall thickens'),
    t('切换底片，盯住左上角的窗洞。哪一版让你觉得墙体最重？', 'Switch between studies. Watch the upper-left windows and decide which wall feels heaviest.'),
    t('这几张来自原讲稿第 11、15、16 页。请学生选一版，指出支撑判断的一处明暗或边缘。', 'Choose one study and point to a particular edge or shadow that supports the choice.'),
    reel(['facade-original','facade-stone','facade-carving'], [t('原始摄影','Photograph'),t('浅色切面','Pale facets'),t('密集雕纹','Carved surface')], studio, null, 0));

  page('sciarc-nst-triptych', 'triptych-switcher', '2018   ·   SCI-Arc',
    t('建筑留下了哪些线，雕塑带来了哪些纹理？', 'Which lines belong to the building?'),
    t('先看右侧两张参考，再读左侧的合成图。试着在成品里分别找出空间骨架和表面肌理。', 'Study the two references first. Then locate a structural line and a surface detail in the result at left.'),
    t('请学生在两张参考里各选一个细节。切换到第三组，注意孔雀羽毛遇到水平楼板后如何变形。', 'Choose one detail in each reference. In the third study, look at what happens to the feathers along each floor.'),
    {cases: [
      ['opera',t('玻璃帆','Glass sails'),'sciarc-p30-out','sciarc-p30-content','sciarc-p30-style',t('玻璃帆与大理石','Glass sails and marble'),t('大理石雕塑','Marble sculpture')],
      ['temple',t('殿宇','Temple'),'sciarc-p31-out','sciarc-p31-content','relief-wide',t('殿宇与金属浮雕','Temple and metallic relief'),t('金属浮雕','Metallic relief')],
      ['tower',t('楼层','Floors'),'tower-transfer','tower-source','tower-relief',t('层叠立面与孔雀','Layered façade and peacock'),t('孔雀木雕','Carved peacock')]
    ].map(([id,label,out,photo,ref,title,material]) => ({id,label,main:plate(out,title,studio),content:plate(photo,t('建筑摄影','Architectural photograph')),style:plate(ref,material)}))});

  page('relief-lens', 'lens', '2018   ·   SCI-Arc',
    t('一幢楼里藏着多少幅小画？', 'How many pictures fit inside a façade?'),
    t('在整幅图上移动红框，或选中滑杆后用方向键取景。找一处像房间的局部，再找一处像森林的局部。', 'Move the red frame with a pointer or arrow keys. Find a room in the texture, then a forest.'),
    t('原稿用固定红框放大一个细部。请两位同学各取一次景，比较构图如何改变同一张图的主题。', 'The archive used a fixed red crop. Have two students frame the same picture and compare what their choices imply.'),
    {exhibit:plate('tower-transfer', t('立面合成全图','Façade synthesis'), studio)});

  page('super-resolution-studio', 'sr-compare', '2018   ·   Super Resolution',
    t('放大之后，多出来的细节从哪里来？', 'Where did the extra detail come from?'),
    t('从原稿的红框开始，观察细杆和阴影。哪个细节更清楚了？哪个细节你不敢当作测量依据？', 'Start with the red frame and compare the rods and shadows. Which detail is clearer? Which would you hesitate to measure?'),
    t('请先判断好不好看，再判断有什么证据。旧作记录了放大前后的差异，没有保存每一道处理的参数。', 'Separate the visual preference from the evidence. The archive shows the result without a complete record of the settings.'),
    {before:plate('sciarc-sr-before',t('低分辨率局部','Low-resolution detail'),studio),after:plate('sciarc-sr-after',t('超分结果','Super-resolution result'),studio),
      benchmark:plate('sr-idealo-archway',t('牌楼檐口 · 对比各列的线条和瓦片','Compare roof tiles across the columns'),'idealo / image-super-resolution','https://github.com/idealo/image-super-resolution'),
      explanation:t('插值按邻近像素补点。按像素误差训练容易把几种可能的纹理平均掉。感知损失鼓励保留相似的视觉特征，但清晰的瓦片也可能是推测。','Interpolation uses neighboring pixels. Pixel error can favor an average of several textures. Perceptual loss rewards similar visual features, so even crisp tiles can be guesses.'),
      detailLabel:t('原稿放大图','Archive detail'), detailExhibit:plate('sciarc-p38-detail-zoom', t('固定取景框与局部','Fixed crop and enlargement'),studio)});

  chapter('generating', '02 · 生成图像', '02 · Generating images', '生成图像', 'Generating images');

  page('gan-critique','interactive-steps',t('回看 2014   ·   生成对抗网络','Revisiting 2014   ·   GAN'),
    t('如果画室里有一位只判断真假的老师','A critic with just one question'),
    t('生成器不断交稿，判别器学习分辨样本与生成图。老师能分辨真假，就能判断一幅画的价值吗？','One network makes images. The other learns to distinguish them from the data. Can that tell us what a painting is worth?'),
    t('评图只是比喻。两个网络都在更新，判别器的反馈是训练信号，没有审美标准。','Both networks update. The critic supplies a training signal, and the artist still decides what matters.'),
    {stepLabels:t(['角色','初稿','改稿','再评','训练循环'],['Roles','First draft','Revision','Review','Training loop']),sources:[link('GAN',paper('1406.2661'))]},
    {diagram:'gan-critique',stepCount:5});

  const moma = 'https://www.moma.org/calendar/exhibitions/5535';

  page('unsupervised','stage-switcher','2017 – 2022   ·   Refik Anadol',
    t('哪些档案真的存在过？','Which documents actually existed?'),
    t('SALT 的 170 万份文献中，有这样一组肖像。看几张脸，再切到模型生成的档案。','These portraits come from a SALT collection of 1.7 million documents. Study a few faces before opening the generated set.'),
    t('《Archive Dreaming》在 2017 年展出。比较真实肖像和 DCGAN 的假想文献，不能逐张对应。2019 年纽约作品换用城市影像。通过作品链接播放形变片段，最后回看 MoMA 大厅中的观众。','Archive Dreaming opened in 2017. The two collections are unpaired. The 2019 installation draws on a separate archive of New York imagery. Follow the film link to see the transformations and finish with the scale of the MoMA lobby.'),
    {tabs:[
      tab('archive',t('档案','Archive'),plate('refik-archive',t('SALT 档案肖像','SALT archive portraits'),'Archive Dreaming · 2017','https://refikanadol.com/works/archive-dreaming/')),
      guided('dcgan',t('生成图像','DCGAN'),t('看面孔与纸张的边缘。哪些痕迹让一件虚构的文献看起来可信？','Look at the faces and edges of the paper. What makes an invented record look credible?'),plate('refik-dcgan',t('假想文献','Alternative documents'),'DCGAN · Refik Anadol')),
      guided('spaces',t('展场与影像','Installations'),t('左边的文献包围观众，右边的纽约城市影像铺到地面。点图下链接观看变化。','The archive surrounds the visitor at left. New York imagery spills onto the floor at right. Open each film below.'),plate('refik-2017','Archive Dreaming','2017 · © Refik Anadol · CC BY-SA 4.0','https://player.vimeo.com/video/218573298'),plate('refik-2019','Machine Hallucination','2019 · © Refik Anadol · CC BY-SA 4.0','https://player.vimeo.com/video/450313024')),
      guided('moma','MoMA',t('换成 MoMA 的馆藏。对照观众的身高，想象站在图像面前的尺度。','The source is now the MoMA collection. Use a visitor’s height to estimate the scale of the image.'),plate('motion-gallery-unsupervised','Unsupervised','2022 · © Refik Anadol · CC BY-SA 4.0',moma))
    ],sources:[link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')]});

  page('cyclegan-studios','interactive-steps','2017   ·   CycleGAN',
    t('把马画成斑马，再画回来','A horse, a zebra and a round trip'),
    t('两组照片没有一一配对。往返一次，画面能回到多接近原来的姿势？','The two photo collections have no matching pairs. How close does a round trip get to the original pose?'),
    t('循环一致性鼓励重建原图，仍可能改变局部。下一页看看两组完全不同的素材会发生什么。','Cycle consistency encourages reconstruction. It can still change details. Next, try two very different image collections.'),
    {stepLabels:t(['两组素材','画成斑马','画回马','比较差异'],['Two sets','Translate','Translate back','Compare']),sources:[link('CycleGAN',paper('1703.10593'))]},
    {diagram:'cyclegan-studios',stepCount:4});

  page('cyclegan-kinch','stage-switcher','Kinch   ·   CycleGAN',
    t('博斯的《人间乐园》落在了哪片荒漠？','Where does Bosch meet the desert?'),
    t('从整幅素材看到两组切片，再打开结果。一条地形褶皱，在画里变成了什么？','Start with the source images, then inspect the patches and the result. What becomes of a ridge in the landscape?'),
    t('原图由 Kinch 提供。比较两组切片各自保留的空间尺度，再讨论交换它们的纹理会怎样。','Images courtesy of Kinch. Compare the spatial scales in the two sample sets and how they affect the translation.'),
    {tabs:[
      tab('p102',t('素材','References'),plate('kinch-p102-domains',t('卫星图像与绘画','Satellite images and painting'),'Courtesy of Kinch')),
      tab('p103',t('切片','Patches'),plate('kinch-p103-patches',t('两组独立的切片','Two independent sets of patches'),'Courtesy of Kinch')),
      tab('p104',t('结果','Result'),plate('kinch-p104-result',t('地貌的画面转译','Landscape translation'),'Courtesy of Kinch',paper('1703.10593')))
    ]});

  page('biggan-morph','stage-switcher','2018   ·   BigGAN',
    t('从哪一格开始，你看见了一只鸡？','At which frame do you see a chicken?'),
    t('先看两组样本，再切换到连续变化。找出你改口的那一格。是喙、羽毛，还是站姿让你改变了答案？','Switch from samples to interpolation. Is it the beak, the feathers or the stance that changes your answer?'),
    t('图中逐步混合两种类别条件。两排的转折点相同吗？观察者给出的类别往往比画面变化更突然。','These studies interpolate between class conditions. Compare where the class seems to change in each row.'),
    {tabs:[
      tab('p91',t('样本与判断','Examples'),plate('biggan-p91',t('生成与判断','Generation and discrimination'),archive)),
      tab('p92',t('连续变化','Interpolation'),plate('biggan-p92-morph',t('两排类别插值','Two class interpolations'),'Brock et al. · BigGAN',paper('1809.11096')))
    ]});

  chapter('studio', '03 · 深度与影像', '03 · Depth and motion', '深度与影像', 'Depth and motion');

  page('depth-human-vs-ai','stage-switcher',t('2018   ·   浮雕试验','2018   ·   Relief study'),
    t('把一张画做成浮雕，需要几种深浅？','How deep should a relief be?'),
    t('模型从一张图预测相对深度，工匠用线条交代转折。两种图里，哪些地方仍要由人决定厚度？','A model predicts relative depth from one image. An artisan draws the turns. Where do you still need to choose a thickness?'),
    t('原稿中的三个月是工匠报价时的估算。第一幅的相对深度没有毫米单位，不能直接当加工尺寸。','Three months was the artisan’s estimate. Relative depth has no millimeter scale for fabrication.'),
    {tabs:[
      tab('p43',t('模型的深度预测','Depth estimate'),plate('sciarc-depth-p43-pair',t('单张图像与相对深度','Single image and relative depth'),studio,'https://www.cs.cornell.edu/projects/megadepth/')),
      tab('p40',t('工匠的线稿','Line drawing'),plate('craftsman-p40-pair',t('原画与工匠画的雕刻线稿','Image and carving plan'),t('原讲稿 · 工匠未署名','Archive · Artisan uncredited')))
    ]});

  page('cave-views','sequence','2018   ·   SCI-Arc',
    t('换个角度，洞窟变成一张薄壳','A cave seen edge-on'),
    t('从正面转到侧面。哪一刻你第一次看出，远处的门洞没有通向另一间房？','Turn from the front to the side. When do you first notice that the distant door leads nowhere?'),
    t('这是三个独立的工作截图。比较遮挡与轮廓，弄清楚哪些深度来自图像，哪些来自表面起伏。','These are three separate studio views. Which depth cues come from the picture, and which come from surface relief?'),
    reel(['cave-front','cave-shell','cave-side'],[t('正面','Front'),t('外缘','Outer edge'),t('侧面','Oblique view')],studio));

  page('depth-cave-and-print','stage-switcher','2018   ·   Unreal Engine 4',
    t('把一张全景图变成手里的空间','Holding a panorama in your hand'),
    t('深度图决定球面各点离球心多远，全景图给表面着色。右侧是把 Unreal 里的这件几何体打印出来的结果。','Depth moves points on a sphere toward or away from its center. The panorama colors the surface. At right is a print of that same geometry from Unreal.'),
    t('在左边找一个窗洞，沿深度图找到对应位置，再在白色实体上找它的起伏。打开虚拟场景，最后看动态灯光如何改变判断。','Locate an opening on the panorama, then on the depth map and print. Compare the scene in Unreal before watching how lighting alters the impression of depth.'),
    {tabs:[
      tab('maps',t('全景、深度与打印','Panorama, depth and print'),plate('sciarc-p51-panorama',t('全景图 · 颜色','Panorama · Color')),plate('sciarc-p52-depth-color',t('深度图 · 球面位移','Depth · Displacement')),plate('print-white',t('3D 打印实体','3D print'),studio,null,'light')),
      guided('virtual',t('虚拟场景','Virtual scene'),t('对照同一几何体在 Unreal 里的两个画面。火光让哪些表面显得更深？','Compare two views in Unreal. Which surfaces look deeper in firelight?'),plate('sciarc-depth-cave',t('洞窟内部','Cave interior'),studio),plate('unreal-still',t('引擎截图','Unreal still'),studio)),
      guided('light',t('灯光','Lighting'),t('光源移动时，找出一直不动的轮廓。','As the light moves, find a contour that stays still.'),pending('unreal-light',t('Unreal 动态灯光视频','Unreal lighting video'),'sciarc-p53-ue4-fire'))
    ]});

  page('photogrammetry-limit','stage-switcher',t('摄影测量','Photogrammetry'),
    t('左右眼看见的虫子，哪里不同？','What changes between the two eyes?'),
    t('同色圆圈标出同一只虫子的钳与触角。交替遮住左右两幅图，比较钳和触角相对背景移动了多少。','Matching circles identify the same claw and antenna. Compare their shifts against the background in the two views.'),
    t('请学生标出值得补拍的位置。遮挡、反光和单色墙面都可能造成困难，无法单凭这幅截图确定原因。','Mark where you would take more photos. Occlusion and featureless surfaces are possible causes. The image alone cannot identify the cause.'),
    {tabs:[
      tab('vr',t('双目观看','Stereo'),{stereo:true,...plate('stereo-p64-vr',t('左眼和右眼看到的差异','Compare the left and right eyes'),archive)}),
      guided('capture',t('视点分布','Viewpoints'),t('把两只眼睛换成一圈相机。相邻照片需要保留哪些相同的细节？','Imagine a ring of cameras. What details must neighboring views share?'),plate('photogram-sphere',t('围绕场景的视点','Views around a scene'),archive),plate('stereo-p67-continuous',t('增加观察角度','Adding more viewpoints'),archive,null,'light')),
      guided('views',t('点云重建','Point cloud'),t('照片里的对应点帮助我们估计相机位置。看看重建的屋顶边缘，哪里还需要补拍？','Matching details help estimate camera positions. Where might another photograph help complete the roof?'),plate('scan-front',t('正面仍有屋顶轮廓','The roof still has a silhouette'),archive),plate('photogram-fail',t('拉远后暴露的边缘','Missing edges at a distance'),archive))
    ]});

  page('aerial','two-up',t('2018   ·   航拍试验','2018   ·   Aerial study'),
    t('树冠变成木纹以后，还认得出那条街吗？','Can you still find the street?'),
    t('从蓝色泳池出发，沿道路找下一个转角。颜色还在，原来的物体还在吗？','Start at the turquoise pool and trace the road to the bend. What remains when the material changes?'),
    t('两条视频从同一处地标开始对照。请同学找对应物，讨论色彩、方向和轮廓哪一种更可靠。','Start at the same landmark in both videos. Compare the value of color, direction and outline when matching details.'),
    {exhibits:[pending('aerial-original',t('航拍原片','Original aerial video'),'aerial-source'),pending('aerial-treated',t('风格迁移视频','Stylized aerial video'),'aerial-paint')]});

  page('deep-hallucination-video','hero-overlay','2018   ·   Addin Cui',
    'Deep Hallucination',
    t('先跟着镜头走一遍，再盯住一道门框。墙上的纹理跟着墙走，还是跟着画框走？','Follow the camera, then track a doorway. Do the marks stick to the wall or to the screen?'),
    t('这件作品结合了风格迁移、光流估计和超分辨率。只看一帧，分不出笔触是否在抖。下一页逐帧比较。','The work combines style transfer, optical flow and super-resolution. A still cannot establish temporal stability. Compare frames next.'),
    {exhibits:[pending('hallucination',t('Deep Hallucination 作品视频','Deep Hallucination film'),'hall-room')],
      overlayTitle:t('光流如何帮笔触跟上镜头？','How can a brushstroke follow the camera?'),
      overlayExhibit:plate('photogram-p75-entanglement',t('原稿中的视点示意','Viewpoints in the lecture'),archive),
      bullets:[t('光流估计相邻画面中像素的位移。把上一帧的颜色沿着位移带过来，有助于减少闪烁。','Optical flow estimates how pixels move. Carrying color along that motion can reduce flicker.')]},
    {diagram:'optical-flow-bridge'});

  page('hall-frames','sequence','2018   ·   Deep Hallucination',
    t('走廊里，哪一道线最稳？','Which line holds still in the corridor?'),
    t('来回拖动三张静帧。先追踪门框，再观察右侧墙上的细纹。两者的移动方式一样吗？','Scrub the three stills. Track the doorframe, then the fine lines on the right wall. Do they move together?'),
    t('原稿第 76 至 78 页的三幅选帧。选帧间隔未知，只讨论位置变化。请学生用手指示出可能闪烁的位置。','These three archive stills have no timing information. Discuss displacement and where flicker might occur.'),
    reel(['deep-hallucination-flow','hall-middle','hall-last'],['P076','P077','P078'],studio,paper('1604.08610')));

  page('3dgan-tower','two-up','2019   ·   3D GAN',
    t('把体素堆成一座木塔','A timber tower built from voxels'),
    t('左图里每一格都可以占满或留空。对照右边的实体，你会保留哪一个孔洞？','Each cell can be filled or left empty. Which opening would you keep in the physical model?'),
    t('团队用 64³ 体素试验塔形。请区分生成的形态、团队选中的方案和最后加工的构件。','The team worked with a 64³ voxel grid. Separate the generated form, the selected design and the parts actually made.'),
    {exhibits:[plate('voxels-only',t('体素试验与选形','Voxel studies and selection'),team,paper('1610.07584'),'light'),plate('sciarc-3dgan-tower',t('木塔模型','Timber model'),team)]});

  page('3dgan-fabrication','stage-switcher',t('2019   ·   实体制作','2019   ·   Fabrication'),
    t('木条应该从哪一根开始放？','Which strip of wood goes down first?'),
    t('先看木塔背面的悬挑，再切到四个立面和机械臂。挑一处生成图没有回答的接合问题。','Look under the overhang, then compare the elevations and the robotic arm. Find a joint the generated image leaves unresolved.'),
    t('把原稿第 115 页的背面和第 114 页的立面放在一起。讨论顺序、支撑和工具能否到达。','Compare the open face with the elevations. Ask about sequence, support and whether the tool can reach.'),
    {tabs:[
      tab('faces',t('换个角度','Other side'),plate('timber-open',t('开口与悬挑','Opening and overhang'),team),plate('sciarc-3dgan-elev',t('四向立面','Elevations'),team,null,'light')),
      tab('assembly',t('制作过程','Assembly'),pending('tower-assembly',t('木塔制作与机械臂组装视频','Timber tower assembly video'),'sciarc-3dgan-robot-arm'))
    ]});

  chapter('language', '04 · 图文与扩散', '04 · Text and diffusion', '图文与扩散', 'Text and diffusion');

  page('vqgan-clip-venice','hero-overlay','2021   ·   VQGAN + CLIP',
    t('一句话怎样引导一件雕塑的构想？','How can a phrase guide a sculpture study?'),
    t('看左边的变化，再看右边的威尼斯双年展方案。一个平面的香蕉轮廓，在哪一步开始有了体积？','Watch the changes at left, then look at the Venice Biennale proposal. When does a flat banana silhouette gain volume?'),
    t('从沃霍尔的香蕉讲起。2013 年的 DeViSE 已在探索视觉语义嵌入。2021 年 CLIP 用大规模图文配对学习匹配，让创作者用语言给生成过程指方向。右图是设计方案，几何体的制作另有步骤。','Start with Warhol’s banana. DeViSE explored visual and semantic embeddings in 2013. In 2021, CLIP learned from image and text pairs at scale. Artists could use the score to steer images. Building a sculpture takes further work.'),
    {exhibits:[pending('venice-clip',t('威尼斯双年展 · VQGAN + CLIP 视频','Venice Biennale · VQGAN + CLIP film')),plate('venice-vqgan-banana',t('雕塑构想','Sculpture study'),'Ruy Klein · 2021')],
      sources:[link('DeViSE','https://research.google/pubs/devise-a-deep-visual-semantic-embedding-model/'),link('CLIP','https://openai.com/index/clip/'),link('VQGAN + CLIP',paper('2204.08583'))],
      overlayTitle:t('视觉语言模型（VLM）如何比较图像和文字？','How does a vision-language model compare words and images?'),
      overlayExhibit:plate('warhol-banana',t('香蕉图像','Banana artwork'),'Andy Warhol',null,'light'),
      bullets:[t('CLIP 把文字和图像分别变成向量，放进同一个空间，这叫嵌入（embedding）。两个向量的方向越接近，模型判断图文越相配。','CLIP turns an image and a caption into two vectors called embeddings. In a shared space, vectors pointing in similar directions suggest a match.'),
        t('VQGAN 生成画面，CLIP 评价它与描述的匹配程度。用这个分数反复调整画面。','VQGAN generates an image. CLIP scores its match to a description. The score guides repeated revisions.')]},
    {diagram:'clip-embedding'});

  page('latent-diffusion','interactive-diffusion','2020 — 2022   ·   Diffusion',
    t('到哪一步，你认出了建筑？','When does a building emerge?'),
    t('扩散模型通过逐步去噪生成图像。拖动下面的模拟画面，屋顶的弧线和石头的质感，哪个先出现？','Diffusion models form images by denoising in steps. Scrub the simulation. Do you see the roofline before the stone?'),
    t('扩散模型学习在不同噪声水平下逐步去噪。此处给一张已知作品加噪、模糊再显现，便于观察，不是模型采样记录。','Diffusion models learn to denoise at different noise levels. This exercise reveals an existing artwork through blur and noise. It does not record model sampling.'),
    {steps:t(['噪点','色块','轮廓','细节','原图'],['Noise','Color','Form','Detail','Image']),
      sliderLabel:t('噪点比例','Noise level'),playLabel:t('▶ 逐步显影','▶ Reveal'),pauseLabel:t('暂停','Pause'),
      rangeLow:t('原图','Image'),rangeHigh:t('噪点','Noise'),canvasTitle:t('课堂模拟 · 在已有作品上加噪与显影','Class simulation · Adding noise to an existing image'),
      canvasMeta:studio, sources:[link('DDPM',paper('2006.11239')),link('Latent Diffusion',paper('2112.10752'))]},
    {demoImage:image('sciarc-p30-out')});

  const sd = 'https://github.com/CompVis/stable-diffusion#image-modification-with-stable-diffusion';

  page('stable-diffusion','sequence','2022   ·   Stable Diffusion',
    t('河流留下了，城堡去哪了？','The river stayed. Where did the castle go?'),
    t('一张色块草图，同一句风景描述。切换两张生成图，找找右下角的紫色城堡。','One sketch and one landscape prompt. Compare two outputs and look for the purple castle in the lower right.'),
    t('CompVis 示例使用 “A fantasy landscape, trending on artstation”，图生图强度为 0.8。模型在压缩的图像表示中去噪。请指出三块保留下来的颜色。','The CompVis example uses “A fantasy landscape, trending on artstation” at strength 0.8. Denoising happens in a compressed representation. Which three colors survived?'),
    reel(['case-sd-sketch','case-sd-a','case-sd-b'],[t('色块草图','Color sketch'),t('生成 A · 山雾','A · Mist'),t('生成 B · 尖峰','B · Peaks')],'CompVis · img2img',sd));

  page('cai-guo-qiang','stage-hero','2017 – 2023   ·   Cai Guo-Qiang / cAI™',
    t('蔡国强把自己的档案带回工作台','Cai Guo-Qiang brings the archive back into the studio'),
    t('顺着右侧的回箭头看。为什么把实体模型拍成照片，再交给 AI 修改？','Follow the return arrow at right. Why photograph the physical model and bring it back into the image process?'),
    t('蔡工作室从 2017 年开始研究 AI，2023 年公开 cAI。左侧是艺术家对合作的想象。对照中间图带和右侧工序，从档案、生成、手改到实体，再从模型照片回到生成。','Cai Studio began AI research in 2017 and presented cAI in 2023. Read the artist’s vision on the left. Follow the image strip and process from archives and manual editing to a physical model and back to generation.'),
    {exhibit:plate('cai-workflow',t('原讲稿 · 点击放大完整流程','Archive · Enlarge the full process'),'Cai Studio / E.I. Art · 2023','https://caiguoqiang.com/projects/projects-2023/','light')});

  page('blocks','stage-switcher','2023   ·   DreamStudio',
    t('木块从哪里开始弯曲？','Where do the blocks begin to bend?'),
    t('从左边的木块出发，沿上缘看向右边。哪两块之间出现了连续的曲面？','Follow the upper edges from left to right. Where does one block start flowing into the next?'),
    t('原始实验的两个小样只有约 128 像素宽。重制版补出了木纹和接缝，也改变了局部轮廓。核对 2023 年的生成结果时，请切回截图。','The two original studies are about 128 pixels wide. The reconstructions add grain and seams and change some contours. Use the archive tab to check the 2023 results.'),
    {tabs:[['remade',t('高清重制','Reconstruction'),'remake-a','remake-b',t('AI 重制 · 2026','AI remake · 2026')],
      ['archive',t('原始小样','Archive'),'blocks-variation','blocks-curve',t('原截图 · 2023','Screenshot · 2023')]]
      .map(([id,label,a,b,meta])=>tab(id,label,plate('blocks-proposal',t('起点 · 木块','Starting blocks'),'2023',null,'light'),
        plate(a,t('变化一 · 曲面','A · Curved surface'),meta,null,'light'),plate(b,t('变化二 · 空洞','B · Opening'),meta,null,'light')))});

  const control = 'https://github.com/lllyasviel/ControlNet#controlnet-with-user-scribbles';

  page('controlnet','gallery-wall','2023   ·   ControlNet',
    t('同一张线稿，能飞出几只热气球？','How many balloons fit one sketch?'),
    t('提示词只有 “hot air balloon”。看吊篮和外轮廓，再数一数远处的气球。','The prompt is “hot air balloon”. Check the basket and the outline, then count the balloons in the distance.'),
    t('ControlNet 用线稿等空间条件引导生成，仍允许构图变化。LoRA 则通过少量可训练参数适配模型，可以学习某种画风。两者解决的问题不同。','ControlNet adds spatial guidance. LoRA adapts a model through a small set of trainable parameters, which can help it learn a visual style.'),

    {exhibits:['sketch','a','b','c'].map((name,i)=>plate('case-control-'+name,[t('输入线稿','Scribble'),t('田野','Fields'),t('云海','Clouds'),t('逆光','Backlight')][i],i===0?'Zhang et al.':null,null,'light')),
      sources:[link('ControlNet',control)]});

  page('lora-studio','stage-switcher','2024   ·   SDXL + LoRA',
    t('让自己画的角色去巴黎喝咖啡','Send your character to a café in Paris'),
    t('挑一组有权使用的原画。Hugging Face 团队选了 31 幅 Huggy 插画，下面是三幅。哪些特征始终没变？','Choose drawings you have permission to use. These are three of 31 Huggy illustrations selected by the Hugging Face team. What stays constant?'),
    t('这次后训练结合 DreamBooth、LoRA 和新标记的学习。LoRA 冻结底模的原有权重，只训练小规模的增量。保存适配权重和标记，之后配合相同底模使用。巴黎两幅图来自相同提示和两种训练配置，都使用了 LoRA。','This example combines DreamBooth LoRA with learned tokens. LoRA leaves the original model weights fixed and trains small updates. Save the adapter and tokens for use with the same base. Both Paris images use LoRA, with one prompt and two training configurations.'),
    {tabs:[
      tab('collect',t('选原画','Curate'),plate('lora-train',t('写字板、卷尺和小提琴','Clipboard, measuring tape and violin'),'Chunte-Lee · Huggy',null,'light')),
      guided('train',t('标注与后训练','Caption and train'),t('给每幅图写一句说明。用相同的标记指代角色，把动作和道具分别写清楚。','Caption each drawing. Use the same token for the character and describe the action and props separately.'),
        {...plate('lora-train',t('三条图注，共用同一个 TOK','Three captions share the token TOK'),'Hugging Face',null,'light'),guide:[
          t('把角色和动作分开写，例如「TOK 拿着写字板」。','Separate identity from action, as in “TOK holding a clipboard”.'),
          t('在已有的 SDXL 上训练一小组额外权重，让模型学到角色和画风。','Train a small set of extra weights on top of SDXL to learn the character and style.'),
          t('保存这份 LoRA 和学到的标记。下次加载它们，只换场景和动作。','Save the LoRA and learned tokens. Load them again and change the setting and action.')] }),
      guided('paris',t('载入并生成','Load and generate'),t('载入各自训练的 LoRA，同样要求「在巴黎喝咖啡」。哪一张保留了圆脸、黑色描边和握杯的手？','Load each trained adapter and ask for coffee in Paris. Compare the round face, black outline and grip on the cup.'),
        plate('lora-paris-a',t('训练配置 A','Training setup A'),'Prodigy'),plate('lora-paris-b',t('训练配置 B','Training setup B'),'AdamW')),
      guided('guitar',t('再换道具','Change the prop'),t('这次换成电吉他。回看原画里的小提琴，手势和帽子各有什么变化？','Now ask for an electric guitar. Compare the hands and cap with the violin drawing.'),plate('lora-guitar',t('新提示 · 弹电吉他','New prompt · Electric guitar'),'Hugging Face',null,'light'))
    ],sources:[link('LoRA',paper('2106.09685')),link('Hugging Face','https://huggingface.co/blog/sdxl_lora_advanced_script#experiments-settings-and-results')]});

  page('sam','wipe','2023   ·   Segment Anything',
    t('抠出一只碗，要选几个区域？','How many masks make a bowl?'),
    t('在照片上拖动分界线，检查碗沿和碗底。再看裤脚。哪些选区可以合并？','Drag across the bowl and inspect the rim. Now look at the trousers. Which masks would you combine?'),
    t('这是 Meta 官方笔记本的自动分割示例。颜色区分区域，不代表语义类别。若要换地面，讨论阴影该不该保留。','The colors separate regions without naming them. If you replace the floor, what should happen to the shadows?'),
    {before:plate('case-sam-photo',t('照片','Photograph')),after:plate('case-sam-masks',t('自动蒙版','Automatic masks')),
      sources:[link('Kirillov et al. · Meta AI','https://github.com/facebookresearch/segment-anything/blob/main/notebooks/automatic_mask_generator_example.ipynb')]});

  page('multimodal-web','stage-switcher',t('2018 – 2025   ·   图像编辑','2018 – 2025   ·   Image editing'),
    t('要改哪里？要怎么改？','Where should the edit happen?'),
    t('同一个立面，换一张材料参考。观察哪些窗洞和屋顶轮廓保留下来。','Keep the façade and change the material reference. Which windows and rooflines survive?'),
    t('2022 年 DALL·E 2 已能按文字重绘指定区域。参考图、选区、线稿和自然语言各自规定不同的部分。描述一次修改后，检查没有要求改变的地方。','DALL·E 2 already supported text-guided edits inside a selected region in 2022. Compare the control offered by an example, a mask, a sketch and a written instruction. Check for unintended changes.'),
    {tabs:[
      tab('texture',t('表面','Surface'),plate('facade-original',t('建筑摄影','Photograph')),plate('facade-carving',t('更换肌理','Texture change'),studio)),
      guided('layout',t('构图','Composition'),t('给一张线稿，固定大轮廓，留出颜色和环境的变化。','Use a sketch to fix the outline while leaving color and setting open.'),plate('case-control-sketch',t('轮廓','Outline')),plate('case-control-c',t('构图引导','Guided layout'),'ControlNet',control)),
      guided('instruction',t('语言指令','Instruction'),t('请把「霓裳汉服社」改为「通义实验室」。对照图案和字距，检查哪些地方也跟着变了。','Ask for a new title in the poster. Compare the pattern and spacing to see what else changed.'),
        plate('case-edit-original',t('原稿','Original'),'Canva 可画'),plate('case-edit-title',t('替换标题','New title'),'Qwen-Image-Edit','https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md'))
    ],sources:[link('DALL·E 2','https://openai.com/index/dall-e-2/')]});

  chapter('film', '05 · 生成视频', '05 · Video generation', '生成视频', 'Video generation');

  page('masterpiece','stage-hero','2023   ·   Coca-Cola',
    t('《Masterpiece》里的一次接力','A relay in Masterpiece'),
    t('先跟着瓶子看完影片。再回看绿衣女子抛瓶的瞬间，下一镜接住的是动作、轮廓，还是画风？','Follow the bottle through the film. Replay the throw. Does the next shot pick up a gesture, a silhouette or a painting style?'),
    t('01:12 到 01:32 从绿衣人物进入雪景版画，再转到戴珍珠耳环的少女。实拍、视觉特效与生成工具共同完成了这些镜头。','From 01:12 to 01:32, follow the woman in green, the snowy print and the girl with the pearl earring. The production combines live action, effects and generative tools.'),
    {exhibit:film('coke','Masterpiece','Coca-Cola · 01:52','https://www.youtube.com/watch?v=VGa1imApfdg',[cue(72,'绿衣人物','Woman in green'),cue(82,'雪景','Snow'),cue(90,'珍珠耳环','Pearl earring')]),
      sources:[link('D&AD','https://www.dandad.org/annual/2023/editorial/behind-the-work-learn-to-love-AI-from-the-team-behind-coca-colas-masterpiece')]});

  const wan = 'https://github.com/Wan-Video/Wan2.1#video-demos';

  const frames = (prefix, times, credit, url) => reel(times.map((_,i)=>prefix+(i+1)),times.map(time=>time+' s'),credit,url);

  page('wan','stage-switcher','2022 – 2025   ·   Imagen Video / Sora / Wan2.1',
    t('镜头越长，哪些细节越难保持？','What has to hold together in a long shot?'),
    t('2022 年已有 Imagen Video 等文生视频实验。2024 年 Sora 展示了接近一分钟的东京街头镜头。盯住行人的脚步和玻璃里的倒影。','Imagen Video demonstrated text-to-video in 2022. Follow the footsteps and reflections in this nearly minute-long Tokyo shot from Sora in 2024.'),
    t('把 Sora 作为长镜头生成的转折点。再看 2025 年开放权重的 Wan2.1，用慢放检查雕塑。视频的连贯性和物理准确性可以分开判断。','Use Sora as a milestone in generating longer shots. Slow down the open-weight Wan2.1 example from 2025. Judge continuity separately from physical accuracy.'),
    {tabs:[
      tab('sora','2024 · Sora',film('sora',t('东京街头','Tokyo Walk'),'OpenAI · 01:00','https://openai.com/index/sora/',[cue(12,'脚步','Footsteps'),cue(30,'回看倒影','Reflections')])),
      guided('wan','2025 · Wan2.1',t('雕塑的翅尖散开时，跟着一片碎石走。放慢四倍再看一次。','Track one fragment as the wing breaks apart. Watch again at quarter speed.'),film('wan','Broken Sculpture','Wan2.1 · 1.16 s',wan)),
      {id:'frames',label:t('逐帧看','Inspect frames'),hint:t('选帧相隔 0.12 秒，时间码取自原片。翅尖、碎石和背景的移动有什么不同？','The stills are 0.12 seconds apart. Compare the wing, debris and background using the original timecodes.'),
        ...frames('motion-wan-',['32.36','32.48','32.60','32.72','32.84','32.96'],t('通义万相 · 原片选帧','Wan2.1 · Selected frames'),wan)}
    ],sources:[link('Imagen Video','https://imagen.research.google/video/'),link('Sora','https://openai.com/index/video-generation-models-as-world-simulators/')]});

  chapter('space', '06 · 三维重建', '06 · 3D and capture', '三维重建', '3D and capture');

  page('three-gen-3d','stage-switcher','2020 – 2022   ·   NeRF / Instant-NGP',
    t('用一圈照片，拍一个没拍过的角度','A camera angle you never photographed'),
    t('在工作室小样上找一块镂空。转动视点时，透过它看到的背景应该怎么变？','Find a gap in the studio model. As you move around it, how should the background through that gap change?'),
    t('回看 2020 年的 NeRF，用多个角度的照片学习场景如何随视点显现。Instant-NGP 加快了 NeRF 等表示的训练。能合成新视图，并不保证有可以直接加工的实体。','Return to NeRF in 2020. Multi-view images teach a field how the scene looks from different directions. Instant-NGP accelerates fitting. A novel view alone gives no fabrication guarantee.'),
    {tabs:[
      tab('work',t('工作室试验','Studio study'),pending('nerf-input',t('NeRF 拍摄照片','NeRF capture photos'),'instant-ngp-2022'),pending('nerf-video',t('NeRF 新视角视频','NeRF novel-view video'))),
      tab('still',t('原稿截图','Archive still'),plate('instant-ngp-2022',t('桌上的建筑模型','Architectural model on a table'),'Addin Cui · Instant-NGP · 2022',paper('2201.05989'))),
      {id:'method',label:t('三种空间表示','Three representations'),diagram:'three-gen-3d'}
    ],sources:[link('NeRF','https://www.matthewtancik.com/nerf')]});

  page('splat','stage-switcher','2023   ·   3D Gaussian Splatting',
    t('怎样把一条街带进展厅？','How can a street fill a gallery?'),
    t('绕着场景拍一圈，再回到原来的位置。相邻画面中有哪些不动的细节能帮助我们对齐视角？','Circle a scene and return to the start. Which stationary details in neighboring shots could help align the views?'),
    t('用 Scaniverse 示范采集过程。艺术案例另选 Gerry Li 的《Generated Memories – Hong Kong》，结合激光雷达、高斯泼溅和体积捕捉。讨论拆除一处空间后，哪些生活痕迹还能重现。','Use Scaniverse for the capture demonstration. Gerry Li’s separate installation combines LiDAR, Gaussian splatting and volumetric capture. Ask which traces of life survive when a place is demolished.'),
    {tabs:[
      tab('capture',t('拍摄','Capture'),pending('scaniverse',t('Scaniverse 采集与重建录屏','Scaniverse capture and reconstruction'))),
      guided('match',t('匹配与重建','Match and reconstruct'),t('先还原每个镜头站在哪里、朝向哪里，再从这些位置检查画面。','Recover the position and direction of each camera, then check the scene from those views.'),
        {...plate('photogram-sphere',t('多视角采集示意','Multiple camera positions'),archive),guide:[
          t('绕着对象拍照片或视频。相邻画面保留重叠，从不同高度补拍。','Capture overlapping photos or video. Return at different heights.'),
          t('匹配照片里同一处细节，估计相机位置和朝向，得到稀疏点云。','Match details across frames to estimate camera poses and a sparse point cloud.'),
          t('调整许多三维高斯的形状、颜色和透明度，让渲染贴近实拍。换到新视角检查缺口。','Fit the shape, color and opacity of 3D Gaussians to reproduce the photos. Look for gaps from a new angle.')]}),
      guided('installation',t('作品现场','Installation'),t('Gerry Li 把香港街区的痕迹带到环形屏幕上。观众站到画面中央，哪些街道细节变成了身体的尺度？','Gerry Li surrounds visitors with traces of Hong Kong. Which details take on a human scale as you step inside?'),
        plate('gs-studio',t('幕后制作','Behind the scenes'),'Gerry Li'),plate('gs-install',t('环形展场','360° installation'),'Generated Memories – Hong Kong','https://www.youtube.com/watch?v=4XMWWj0_uOs'))
    ],sources:[link('3DGS','https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/'),link('CVPR Art 2026','https://www.thecvf-art.com/project.php?artist=gerry-li&id=955&year=2026')]});

  page('feedforward-3d','stage-switcher','2024   ·   TripoSR',
    t('只给一张照片，背面从哪里来？','One photograph. What is on the other side?'),
    t('先看输入，画出你猜测的轮廓。再转到背面，找出照片中没有依据的一处细节。','Sketch the hidden outline before turning the model around. Which details have no evidence in the photograph?'),
    t('多视角重建用不同照片互相印证。TripoSR 从一张图推测三维形状。切换到论文案例，只看正面的椅背，再检查后腿弧度与背面缝线。','Multiple views can corroborate one another. TripoSR infers shape from one image. Try the paper’s chair example. Check the rear legs and seams.'),
    {tabs:[
      tab('studio',t('我的试验','Studio test'),pending('tripo-input',t('TripoSR 输入图','TripoSR input image')),pending('tripo-video',t('TripoSR 旋转视频','TripoSR turntable video'))),
      {id:'paper',label:t('论文案例','Paper example'),...reel(['input','1','2','3'].map(key=>'space-alt-chair-'+key),[t('输入照片','Input'),t('网格 · 斜前','Mesh · Front'),t('网格 · 侧后','Mesh · Side'),t('网格 · 背面','Mesh · Back')],
       'D. Tochilkin et al. · TripoSR · Fig. 1 (cropped)','https://arxiv.org/pdf/2403.02151#page=1',0,'light')}
    ],sources:[link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')]});

  chapter('world', '07 · 世界模型', '07 · World models', '世界模型', 'World models');

  page('world-model-def','stage-hero','2025   ·   Genie 3',
    t('转过身再看，刚刷的蓝漆还在吗？','Turn away and come back. Is the paint still there?'),
    t('滚筒刷下两笔，视线移向门口。回头时，比较两道蓝漆的间距、形状和边缘。','Watch two blue strokes go on the wall. Look toward the door and back. Compare their spacing, shapes and edges.'),
    t('把生成下一帧的问题改成「如果我现在做一个动作，世界会怎样变化」。约 2 秒刷第一笔，10 秒第二笔，16 秒看门，22 秒回望。短时一致性只是一个可观察的行为。','Ask how the scene responds to an action. Watch the first stroke at 2 s, the second at 10 s, the door at 16 s and the return at 22 s. The clip demonstrates a short interval of consistency.'),
    {exhibit:film('genie3',t('滚筒刷墙','Paint roller'),'Google DeepMind · 00:52','https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/#:~:text=paint%20roller',
      [cue(2,'第一笔','First stroke'),cue(10,'第二笔','Second stroke'),cue(16,'转身','Turn'),cue(22,'回看','Return')])});

  const ling = 'https://github.com/Robbyant/lingbot-world#direct-feed-showcase';

  page('lingbot','stage-switcher','2026   ·   LingBot-World',
    t('一条指令能改变多少画面？','How much can one command change?'),
    t('看清发出指令的时刻。近处先变，还是远处先变？转身再回来时，哪些细节仍在原位？','Watch the moment a command arrives. What changes first, foreground or distance? Which details survive a return visit?'),
    t('工作室录屏配实际操作和作品链接。官方海湾演示的选帧间隔不等，观察第三帧出现的黄昏指令，以及云层、水面和灯塔的响应。','Pair the studio recording with its command and project link. The official bay frames have uneven intervals. Look for the sunset command in frame three and follow the clouds, water and lighthouse.'),
    {tabs:[
      tab('studio',t('我的试验','Studio test'),pending('lingbot-studio',t('LingBot 个人演示视频与作品链接','LingBot studio video and project link'))),
      {id:'sample',label:t('官方演示选帧','Official stills'),hint:t('第三帧出现黄昏指令。对照天空、水面和灯塔，观察光线先变在哪里。','The sunset command appears in frame three. Compare the changing sky, water and lighthouse.'),
        ...frames('motion-lingbot-',['0.50','2.50','4.50','5.52','6.54','8.53'],t('Robbyant / Reactor · 演示录屏选帧','Robbyant / Reactor · Recorded demonstration'),ling)}
    ]});

  page('world-model-tracks','stage-switcher','2025 – 2026   ·   Genie / Atlas / JEPA',
    t('生成世界、补出空间、预测动作','Simulating scenes, inferring space and planning actions'),
    t('输入要求之后，前座人物何时回头？对照动作和声音，看看这段对话怎样展开。','Watch for the passenger in front to turn after the prompt. How does the sound line up with the action?'),
    t('Genie 4 展示交互和声音。Atlas 以一张照片推测未见空间。V-JEPA 2.1 用颜色显示相似的视觉特征。最后的粉杯是另一个实验，机器人先规划，再真实执行。','Genie 4 demonstrates action and sound. Atlas infers space from one image. V-JEPA 2.1 visualizes feature similarity. The last example shows an earlier system planning and executing a real movement.'),
    {tabs:[
      tab('genie','Genie 4',film('genie4',t('摩托车上的对话','Motorcycle dialogue'),'Google DeepMind · 2026','https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/',[cue(5,'提示','Prompt'),cue(9,'回头','Turn')])),
      guided('atlas','Atlas',t('从一张苔藓庭院照片开始。漫游到拱廊后面时，哪些细节来自推测？','Begin with one garden image. Which details beyond the arches must be inferred?'),film('atlas','Fantasy Garden','World Labs · 2026','https://worldlabs.ai/blog/atlas#explicit-3d-outputs',[cue(1.5,'输入','Input'),cue(8,'视角','View'),cue(25,'漫游','Explore')])),
      guided('jepa','V-JEPA 2.1',t('从上到下是原图、旧版和新版的特征着色。追踪跳水者，观察颜色能否跟随身体移动。','The rows show the input and two versions of color-coded features. Follow the diver. Which colors move with the body?'),plate('jepa-color',t('特征可视化 · PCA 着色','Feature visualization · PCA'),'Mur-Labadia et al. · 2026 · Fig. 1','https://arxiv.org/html/2603.14482v1#S0.F1','light')),
      guided('cup','V-JEPA 2-AC',t('实拍八帧。机械臂要把杯子搬到高台，必须先让杯底高过哪条边？','Eight real frames. Which edge must the cup clear before it can reach the raised platform?'),plate('jepa-cup',t('粉杯 · 机械臂执行记录','Cup transfer · Robot execution'),'Assran et al. · 2025 · Fig. 10 · CC BY 4.0','https://arxiv.org/html/2506.09985v1#S4.F10','light'))
    ]});

  page('timeline-appendix','timeline',t('附录   ·   1989 — 2026','Appendix   ·   1989 — 2026'),
    t('图像、时间与空间的技术年表','A timeline of images, time and space'),
    t('按年份、方向或名称查找项目。打开原文，对照课上见到的输入和结果。','Search by date, field or name. Compare the authors’ examples with the ones you saw in class.'),
    t('原讲稿标签表示有关联的技术，包含引用案例。跨年项目按起始年筛选。','Archive tags include referenced examples. A spanning entry is filtered by its starting year.'));
})();
