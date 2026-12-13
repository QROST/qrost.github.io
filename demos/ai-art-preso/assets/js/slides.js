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
    ].map(([id,label,out,photo,ref,title,material]) => ({id,label,share:{opera:280/549,temple:273/(273+406*406/650),tower:851/(851+520*680/780)}[id],main:plate(out,title,studio),content:plate(photo,t('建筑摄影','Architectural photograph')),style:plate(ref,material)}))});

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

  page('unsupervised','stage-switcher','2017 – 2024   ·   Refik Anadol',
    t('档案怎样变成一座展厅？','How do archives become a room?'),
    t('这组肖像来自 SALT 的 170 万份文献。先记住一张脸，再看模型生成的档案。哪些痕迹让你相信照片是真的？','These portraits come from an archive of 1.7 million SALT documents. Remember one face, then look at the generated set. What makes a photograph convincing?'),
    t('《Archive Dreaming》把真实档案和模型想象的文献放在一起，两组图不能逐张配对。打开两段展场影像，观察画面怎样越过墙角。最后看三件代表作。洛杉矶爱乐的百年档案投上音乐厅，MoMA 的馆藏数据在大厅里流动，Large Nature Model 让一朵花铺满舞台。请用观众的身高估算花瓣有多大。','Archive Dreaming shows both real and imagined documents. The two sets are unpaired. Play the films and watch the imagery cross the corners of the room. Compare a century of LA Phil records on the concert hall, MoMA collection data in the lobby and a flower generated with the Large Nature Model. Use a viewer’s height to estimate the size of a petal.'),
    {tabs:[
      tab('archive',t('档案','Archive'),plate('refik-archive',t('SALT 档案肖像','SALT archive portraits'),'Archive Dreaming · 2017','https://refikanadol.com/works/archive-dreaming/')),
      guided('dcgan',t('生成图像','DCGAN'),t('从脸看到纸的边缘。模型学会了哪些与年代、纸张和拍摄方式有关的细节？','Look from the faces to the edges of the paper. Which traces of age, paper and photographic technique has the model picked up?'),plate('refik-dcgan',t('假想文献','Imagined documents'),'DCGAN · Refik Anadol','https://refikanadol.com/works/archive-dreaming/')),
      guided('spaces',t('展场与影像','Installations'),t('左边的文献包围观众，右边的纽约城市影像铺到地面。点图下链接看两段影片。','The archive surrounds the visitor at left. New York imagery spills onto the floor at right. Open each film below.'),plate('refik-2017','Archive Dreaming','2017 · © Refik Anadol · CC BY-SA 4.0','https://player.vimeo.com/video/218573298'),plate('refik-2019','Machine Hallucination','2019 · © Refik Anadol · CC BY-SA 4.0','https://player.vimeo.com/video/450313024')),
      guided('works',t('代表作','Selected works'),t('乐团档案、美术馆藏和自然影像，分别落在建筑曲面、大厅屏幕和舞台上。如果把三块画布互换，哪件作品会变得最不一样？','Orchestra records, museum collections and nature imagery meet a curved façade, a lobby screen and a stage. Which work would change most if you swapped their surfaces?'),
        plate('refik-wdch','WDCH Dreams',t('2018 · 迪士尼音乐厅投影 · CC BY-SA 4.0','2018 · Walt Disney Concert Hall · CC BY-SA 4.0'),'https://refikanadol.com/works/wdch-dreams/'),
        plate('motion-gallery-unsupervised','Unsupervised','2022 · MoMA · CC BY-SA 4.0',moma),
        plate('refik-nature','Large Nature Model',t('2024 · 自然影像 · NVIDIA GTC','2024 · Nature imagery · NVIDIA GTC'),'https://refikanadol.com/works/large-nature-model-living-art/'))
    ],sources:[link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')]});

  page('cyclegan-studios','interactive-steps','2017   ·   CycleGAN',
    t('把马画成斑马，再画回来','A horse, a zebra and a round trip'),
    t('两组照片没有一一配对。往返一次，画面能回到多接近原来的姿势？','The two photo collections have no matching pairs. How close does a round trip get to the original pose?'),
    t('上排画马、评马，下排画斑马、评斑马。评图老师各自判断像不像，循环一致性另外检查来回两次有没有丢掉原来的姿态。两个方向都要走一遍。','Each row has a painter and a critic for one species. Critics check realism. Cycle consistency separately checks how much of the starting image survived a round trip, in both directions.'),
    {stepLabels:t(['两组素材','画成斑马','画回马','循环 GAN'],['Two sets','Translate','Translate back','CycleGAN']),sources:[link('CycleGAN',paper('1703.10593'))]},
    {diagram:'cyclegan-studios',stepCount:4});

  page('cyclegan-kinch','stage-switcher','Kinch   ·   CycleGAN',
    t('博斯的《人间乐园》落在了哪片荒漠？','Where does Bosch meet the desert?'),
    t('从整幅素材看到两组切片，再打开结果。一条地形褶皱，在画里变成了什么？','Start with the source images, then inspect the patches and the result. What becomes of a ridge in the landscape?'),
    t('原图由 Kinch 提供。比较两组切片各自保留的空间尺度，再讨论交换它们的纹理会怎样。','Images courtesy of Kinch. Compare the spatial scales in the two sample sets and how they affect the translation.'),
    {tabs:[
      tab('p102',t('素材','References'),plate('kinch-p102-domains',t('卫星图像与绘画','Satellite images and painting'),'Courtesy of Kinch')),
      guided('p103',t('切片','Patches'),t('大图一次放不进显存，就先取一块。切片把算力留给细节，也会切断远处的联系。怎样选取景框，才能保留地貌的走向？','A crop fits into less device memory and preserves local detail. Which way would you frame it to keep the shape of the terrain?'),plate('kinch-p103-patches',t('两组独立的切片','Two independent sets of patches'),'Courtesy of Kinch')),
      tab('p104',t('结果','Result'),plate('kinch-p104-result',t('地貌的画面转译 · AI 修复图版','Landscape translation · AI-restored plate'),'Courtesy of Kinch',paper('1703.10593')))
    ]});

  page('biggan-morph','resolution','2018   ·   BigGAN',
    t('为什么要把大图切成小块？','Why work in patches?'),
    t('BigGAN 把实验推进到 512 × 512。切换分辨率，盯住蘑菇上的白点和细草。边长翻倍，画面要多存多少个像素？','BigGAN reached 512 × 512. Watch the white spots and the grass as you change resolution. How many pixels do you need when each side doubles?'),
    t('这是一张真实的 512 像素生成图，低分辨率由浏览器缩小得到。训练时，电脑内存能放下照片，显卡的显存未必能放下每一层的特征和梯度。BigGAN 论文还专门调整了耗内存的层，512 档实验用到 512 个 TPU v3 核心。前页切片能减轻负担，也会影响能看到的上下文。','The two smaller previews are downsampled from a 512-pixel output. A photo may fit in RAM while its intermediate maps and gradients exhaust GPU memory. The BigGAN authors moved a memory-intensive layer and trained their 512 model with 512 TPU v3 cores. Patches trade context for detail.'),
    {exhibit:plate('biggan-sample',t('论文原图 · 512 × 512','Original sample · 512 × 512'),'Brock et al. · Fig. 6','https://arxiv.org/pdf/1809.11096v1#page=12'),
      sources:[link('BigGAN','https://arxiv.org/pdf/1809.11096v1#page=18')]});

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
      {heading:t('要从哪些角度拍摄？','Where should we place the cameras?'),...guided('capture',t('视点分布','Viewpoints'),t('把两只眼睛换成一圈相机。相邻照片需要保留哪些相同的细节？','Imagine a ring of cameras. What details must neighboring views share?'),plate('photogram-sphere',t('围绕场景的视点','Views around a scene'),archive),plate('stereo-p67-continuous',t('增加观察角度','Adding more viewpoints'),archive,null,'light'))},
      {heading:t('拉远视点，屋顶还完整吗？','Does the roof hold up from a distance?'),...guided('views',t('点云重建','Point cloud'),t('照片里的对应点帮助我们估计相机位置。看看重建的屋顶边缘，哪里还需要补拍？','Matching details help estimate camera positions. Where might another photograph help complete the roof?'),plate('scan-front',t('正面仍有屋顶轮廓','The roof still has a silhouette'),archive),plate('photogram-fail',t('拉远后暴露的边缘','Missing edges at a distance'),archive))}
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

  page('latent-diffusion','stage-hero','2020 – 2022   ·   Diffusion',
    t('从噪声里长出一幅图','An image emerges from noise'),
    t('训练时给图片逐步加噪，让模型练习辨认噪声。生成时从噪声出发，一步步去噪，直到画面成形。','During training, noise is added to images and the model learns to identify it. Generation begins with noise and gradually resolves an image.'),
    t('提示词引导每一步的方向。潜空间扩散先在压缩的表示里工作，最后解码成可见图像。给学生看工作室生成的成品，请他们区分大构图与局部材质。单张成品无法还原真实采样过程。','A prompt guides denoising. Latent diffusion operates in a compressed space before decoding the result. Compare broad composition and local materials. A finished image alone does not show the actual sampling steps.'),
    {exhibit:pending('diffusion-still',t('工作室作品 · 扩散模型生成图','Studio work · Diffusion image')),
      sources:[link('DDPM',paper('2006.11239')),link('Latent Diffusion',paper('2112.10752'))]});

  const sd = 'https://github.com/CompVis/stable-diffusion#image-modification-with-stable-diffusion';

  page('stable-diffusion','sequence','2022   ·   Stable Diffusion',
    t('河流留下了，城堡去哪了？','The river stayed. Where did the castle go?'),
    t('一张色块草图，同一句风景描述。切换两张生成图，找找右下角的紫色城堡。','One sketch and one landscape prompt. Compare two outputs and look for the purple castle in the lower right.'),
    t('CompVis 示例使用 “A fantasy landscape, trending on artstation”，图生图强度为 0.8。模型在压缩的图像表示中去噪。请指出三块保留下来的颜色。','The CompVis example uses “A fantasy landscape, trending on artstation” at strength 0.8. Denoising happens in a compressed representation. Which three colors survived?'),
    reel(['case-sd-sketch','case-sd-a','case-sd-b'],[t('色块草图','Color sketch'),t('生成 A · 山雾','A · Mist'),t('生成 B · 尖峰','B · Peaks')],'CompVis · img2img',sd));

  page('cai-guo-qiang','storyboard','2017 – 2023   ·   Cai Guo-Qiang / cAI™',
    t('拍下模型，再把照片交给 cAI','A model returns to cAI as a photograph'),
    t('从左向右看，蓝色的地球在哪一步第一次出现？再看它怎样从画面进入实体模型，又随照片回到 cAI。','Follow the blue Earth from left to right. When does it first appear? How does it move from a drawing into a model and back to cAI?'),
    t('2017 年，蔡工作室开始研究 AI。2023 年，蔡工作室与 E.I. Art 公开了用蔡国强的作品和档案训练的 cAI。第 03 步，蔡国强手绘加入地球。第 05 步生成的图像可以带回第 04 步，继续调整模型。到了现场，拍下的影像又成了新的输入。','Cai Studio began its AI research in 2017. In 2023 the studio and E.I. Art presented cAI, trained on Cai’s work and archives. Cai adds Earth by hand in step 03. A new image from step 05 can guide another model revision in step 04. Live footage then becomes a new input.'),
    {exhibit:plate('cai-strip',t('蔡国强与 cAI 的创作过程','Cai Guo-Qiang’s process with cAI'),'Cai Studio / E.I. Art · 2023'),
      // Anchor the captions to the original strip, in pixels from its top edge.
      steps:[
        [58,'用作品训练','Train on art'],[97,'文字生成图像','Generate from text'],
        [171,'手绘修改构图','Edit by hand'],[262,'照图搭建模型','Build a model'],
        [352,'用文字修改模型照片','Edit the photo with text'],[484,'现场火药创作','Create with gunpowder'],
        [630,'拍摄现场','Film the event'],[786,'实时转绘影像','Transform footage live']
      ].map(([position,zh,en])=>({position,title:t(zh,en),caption:t(en,zh)})),
      sources:[link('Cai Studio / E.I. Art','https://caiguoqiang.com/projects/projects-2023/')]});

  page('blocks','gallery-wall','2023   ·   DreamStudio',
    t('木块从哪里开始弯曲？','Where do the blocks begin to bend?'),
    t('从左边的木块出发，沿上缘看向右边。哪两块之间出现了连续的曲面？','Follow the upper edges from left to right. Where does one block start flowing into the next?'),
    t('右侧两图按 2023 年曲面试验的小样重制。木纹、接缝和部分边界有补绘，用来比较体块和连续曲面的关系。','The two reconstructions are based on small 2023 studies. Grain, seams and some contours were redrawn. Compare the blocks and their continuous curves.'),
    {exhibits:[plate('blocks-proposal',t('起点 · 木块','Starting blocks'),'2023',null,'light'),
      plate('remake-a',t('变化一 · 曲面','A · Curved surface'),t('AI 重制 · 2026','AI remake · 2026'),null,'light'),
      plate('remake-b',t('变化二 · 空洞','B · Opening'),t('AI 重制 · 2026','AI remake · 2026'),null,'light')]});

  const control = 'https://github.com/lllyasviel/ControlNet#controlnet-with-user-scribbles';

  page('controlnet','gallery-wall','2023   ·   ControlNet',
    t('同一张线稿，能飞出几只热气球？','How many balloons fit one sketch?'),
    t('提示词只有 “hot air balloon”。看吊篮和外轮廓，再数一数远处的气球。','The prompt is “hot air balloon”. Check the basket and the outline, then count the balloons in the distance.'),
    t('ControlNet 用线稿等空间条件引导生成，仍允许构图变化。LoRA 则通过少量可训练参数适配模型，可以学习某种画风。两者解决的问题不同。','ControlNet adds spatial guidance. LoRA adapts a model through a small set of trainable parameters, which can help it learn a visual style.'),

    {exhibits:['sketch','a','b','c'].map((name,i)=>plate('case-control-'+name,[t('输入线稿','Scribble'),t('田野','Fields'),t('云海','Clouds'),t('逆光','Backlight')][i],i===0?'Zhang et al.':null,null,'light')),
      sources:[link('ControlNet',control)]});

  const huggyStudy = 'https://huggingface.co/blog/sdxl_lora_advanced_script#experiments-settings-and-results';
  const huggyCard = 'https://huggingface.co/linoyts/huggy_edm_lora_v11';
  const flowerStudy = 'https://github.com/cloneofsimo/lora/blob/d84074b3e3496f1cfa8a3f49b8b9972ef463b483/scripts/make_alpha_gifs.ipynb';

  page('lora-studio','stage-switcher',t('2022 – 2024   ·   LoRA 低秩适配','2022 – 2024   ·   LoRA · Low-rank adaptation'),
    t('换了道具，还认得你画的角色吗？','New props, same character?'),
    t('Hugging Face 选了 31 幅 Huggy 原画。每张图注都用 TOK 指代角色，另写动作和道具。猜猜它换成电吉他后，哪些线条还会保留？','The team chose 31 Huggy drawings. Each caption uses TOK for the character and names the action and prop separately. What should survive a switch to electric guitar?'),
    t('先请学生给中图写图注。选自己有权使用的图，让动作和道具有变化。LoRA 是后训练的一种做法，固定底模参数，学习一组小矩阵来调整它。Huggy 还单独学了两个文字标记，TOK 是占位符。咖啡图比较两套训练配置。盆花是另一项插画实验，固定提示和随机种子，只改加载强度。六档都是实际生成图。最后打开同一团队另一个 Huggy 版本的文件清单，找出要成对加载的文件。',
      'Caption the middle drawing. Choose art you may use and vary the actions and props. LoRA freezes the base weights and learns small matrices that adjust them. Huggy also learns two text tokens in place of TOK. The café images compare two training setups. The flower study holds the prompt and seed fixed and changes only the LoRA strength. Each stop is a real output. Finally inspect the paired files in a separate Huggy release.'),
    {tabs:[
      tab('collect',t('选图与标注','Curate and caption'),
        plate('lora-train',t('同一角色，三种动作','One character, three actions'),'Huggy · Chunte-Lee',huggyStudy,'light')),
      guided('train',t('后训练与保存','Train and save'),t('从会画很多东西的 SDXL 出发，再用自己的图教它画一个特定角色。这一步叫后训练。','Start with SDXL, which already knows how to draw many things. Teaching it a particular character is a form of post-training.'),
        {...plate('lora-guitar',t('试画 · 小提琴换成了电吉他','Test · From violin to electric guitar'),'Hugging Face',huggyStudy),guide:[
          t('锁住原模型。反复给它看图和图注，只调整一小组额外参数。','Keep the base model fixed. Show it the captioned drawings repeatedly, updating a small set of extra parameters.'),
          t('用原画里没出现的动作试画。圆脸和描边还在吗？帽子该跟着琴一起出现吗？','Try a new action. Did the outline and round face survive? Should the beret come with the instrument?'),
          t('把学到的调整存成 LoRA 文件。这个实验还要保存角色名称对应的词向量。','Save the learned changes as a LoRA file. This experiment also saves the vectors learned for the character name.')]}),
      guided('generate',t('加载与试画','Load and test'),t('在同一底模上分别加载两版 LoRA 和配套词向量，都让 Huggy 在巴黎喝咖啡。哪一版连街景也保留了插画感？','Load each LoRA and its matching embeddings on the same base model. Ask Huggy to have coffee in Paris. In which version does the whole street look illustrated?'),
        plate('lora-paris-a',t('训练方案 A','Training setup A'),'Prodigy'),plate('lora-paris-b',t('训练方案 B','Training setup B'),'AdamW')),
      {id:'strength',label:t('调强度','Adjust strength'),
        hint:t('换用插画 LoRA。固定「一盆花」的提示和随机种子，拖动滑杆。0 是原模型，1 是完整强度。花盆的纹理在哪一档变成了色块？','Switch to an illustration LoRA. Keep the potted flower prompt and seed fixed. Drag from 0 (base) to 1 (full strength). When does the pot become flat color?'),
        ...reel([0,20,40,60,80,100].map(n=>'lora-flower-'+n),['0.0','0.2','0.4','0.6','0.8','1.0'],
          t('Simo Ryu · SD 2 · 六档实测','Simo Ryu · SD 2 · Six original outputs'),flowerStudy)},
      guided('community',t('找社区模型','Find a LoRA'),t('在 Hugging Face 或 Civitai 找到喜欢的效果，先看作者的使用说明。这是另一个公开的 Huggy 版本，需要哪两个文件？','Check the instructions on Hugging Face or Civitai before downloading a LoRA. Which two files does this separate Huggy release need?'),
        {...plate('lora-files',t('Hugging Face · 文件清单','Hugging Face · Files'),'linoyts',huggyCard,'light'),guide:[
          t('查底模和许可。这一版配 SDXL 1.0。','Check the base model and license. This version uses SDXL 1.0.'),
          t('按说明载入 93.1 MB 的 LoRA 和 16.5 kB 的配套词向量。','Load the 93.1 MB LoRA and its 16.5 kB companion embedding.'),
          t('用作者指定的触发词试画，再换动作或调强度。每次只改一项。','Try the trigger in the model card. Change the action or the strength, one at a time.') ]})
    ],sources:[link('Huggy',huggyStudy),link('LoRA',paper('2106.09685')),link('ComfyUI · Civitai','https://docs.comfy.org/tutorials/basic/lora')]});

  page('sam','stage-switcher',t('2015 – 2023   ·   视觉识别','2015 – 2023   ·   Visual recognition'),
    t('从框出人，到剪下轮廓','From finding people to cutting them out'),
    t('YOLO 一眼看完整张图，同时给出位置和类别。它认出了蒙克《呐喊》中的人。再读右图最上面那个框，它把腾空的人看成了什么？','YOLO looks at the whole image in one pass and predicts locations and labels. It spots the figure in Munch’s The Scream. What does it call the person in midair?'),
    t('右图把人认成了飞机。遮住标签，看看学生是否还相信这个框。Mask R-CNN 能为同类中的每个实例分别画出蒙版，比如两位行人和两把伞。SAM 可以按点或框选取物体，这里演示它自动给出的候选区域，颜色没有类别含义。换地面时，碗和阴影应该一起保留吗？','The flying figure was labeled an aeroplane. Cover the label and ask whether the box still seems useful. Mask R-CNN gives each detected instance its own mask. Compare two people and their umbrellas. SAM can take a point or a box as a prompt. Here we see automatic mask proposals. Colors distinguish regions without naming them. Should a bowl keep its shadow when the floor changes?'),
    {tabs:[
      tab('yolo',t('2015 · YOLO 目标检测','2015 · YOLO detection'),
        plate('recognition-munch',t('《呐喊》中的人物','The figure in The Scream'),'Redmon et al. · Fig. 6'),
        plate('recognition-flight',t('腾空的人与两辆车','A person in midair and two cars'),'Redmon et al. · Fig. 6')),
      guided('instances',t('2017 · Mask R-CNN 实例分割','2017 · Mask R-CNN instances'),t('两个人的手牵在一起，仍然能分开选。沿着橙色和蓝色的交界看，再到右图找一把能单独换色的椅子。','The people are holding hands, yet each has a separate mask. Follow the boundary between orange and blue. Which chair at right could you recolor on its own?'),
        plate('recognition-people',t('行人、伞与背包','People, umbrellas and a backpack'),'He et al. · Fig. 2'),
        plate('recognition-table',t('单把椅子的蒙版','A mask for each detected chair'),'He et al. · Fig. 2')),
      {id:'masks',label:t('2023 · SAM 选区','2023 · SAM masks'),
        hint:t('SAM 可以按点或框生成蒙版。这里让它自动寻找选区。拖动分界线看碗沿和碗底。想抠出完整的碗，哪些区域要合并？','SAM can segment from a point or box. Here it proposes masks automatically. Drag across the rim and base. Which regions would you combine to cut out the bowl?'),
        before:plate('case-sam-photo',t('照片','Photograph')),after:plate('case-sam-masks',t('自动蒙版','Automatic masks'))}
    ],sources:[link('YOLO','https://arxiv.org/pdf/1506.02640#page=8'),link('Mask R-CNN','https://arxiv.org/pdf/1703.06870#page=2'),link('SAM','https://github.com/facebookresearch/segment-anything/blob/dca509fe793f601edb92606367a655c15ac00fdf/notebooks/automatic_mask_generator_example.ipynb')]});

  page('multimodal-web','stage-switcher',t('2018 – 2025   ·   图像编辑','2018 – 2025   ·   Image editing'),
    t('从换材质、定构图到改文字','Changing texture, composition and lettering'),
    t('同一个立面，换一张材料参考。观察哪些窗洞和屋顶轮廓保留下来。','Keep the façade and change the material reference. Which windows and rooflines survive?'),
    t('2022 年 DALL·E 2 已能按文字重绘指定区域。参考图、选区、线稿和自然语言各自规定不同的部分。描述一次修改后，检查没有要求改变的地方。','DALL·E 2 already supported text-guided edits inside a selected region in 2022. Compare the control offered by an example, a mask, a sketch and a written instruction. Check for unintended changes.'),
    {tabs:[
      tab('texture',t('2018 · 迁移材质','2018 · Transfer texture'),plate('facade-original',t('建筑摄影','Photograph')),plate('facade-carving',t('更换肌理','Texture change'),studio)),
      guided('layout',t('2023 · 控制构图','2023 · Guide composition'),t('给一张线稿，固定大轮廓，留出颜色和环境的变化。','Use a sketch to fix the outline while leaving color and setting open.'),plate('case-control-sketch',t('轮廓','Outline')),plate('case-control-c',t('构图引导','Guided layout'),'ControlNet',control)),
      guided('instruction',t('2025 · 指令编辑','2025 · Edit by instruction'),t('请把「霓裳汉服社」改为「通义实验室」。对照图案和字距，检查哪些地方也跟着变了。','Ask for a new title in the poster. Compare the pattern and spacing to see what else changed.'),
        plate('case-edit-original',t('原稿','Original'),'Canva 可画'),plate('case-edit-title',t('替换标题','New title'),'Qwen-Image-Edit','https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md'))
    ],sources:[link('DALL·E 2','https://openai.com/index/dall-e-2/')]});

  chapter('film', '05 · 生成视频', '05 · Video generation', '生成视频', 'Video generation');

  page('masterpiece','stage-hero','2023   ·   Coca-Cola',
    t('一瓶可乐，穿过多少种画风？','How many styles can one bottle travel through?'),
    t('先跟着瓶子看一遍，再回看梵高的床单和绿衣女子的脸。标有 AI 的跳点对应特效总监讲过的制作环节，其余跳点供比较画风。','Watch the bottle, then revisit the bed in Van Gogh’s room and the woman in green. AI marks scenes discussed by the VFX supervisor. Use the other cues to compare styles.'),
    t('特效总监 Ryan Knowles 估计，约六到八成段落用过 AI。人物跌入另一幅画时，Stable Diffusion 接手了画风转换。梵高卧室还经过人工调整。绿衣女子悬空时，团队把手绘脸部投射到人物上，再叠加 Stable Diffusion 生成的油画质感。三个跳点对应这两段。团队未公布逐镜清单，其他镜头也可能用过 AI。','VFX supervisor Ryan Knowles estimates that AI contributed to 60–80% of the vignettes. Stable Diffusion took over as a figure fell into another painting. Artists refined the Van Gogh sequence. In the airborne close-up, the team projected a hand-painted face and layered in oil texture from Stable Diffusion. Three cues revisit these two passages. No complete shot list was published.'),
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

  const frames = (prefix, times, credit, url) => reel(times.map((_,i)=>prefix+(i+1)),times.map(time=>time+' s'),credit,url);
  const tokyo = 'https://openai.com/index/sora/';

  page('sora','stage-switcher','2022 – 2024   ·   Imagen Video / Sora',
    t('东京街头，哪一帧切换了镜头？','Where does the Tokyo shot cut?'),
    t('2022 年已有 Imagen Video 等文生视频实验。2024 年 Sora 展示了接近一分钟的东京街景。先跟着人物走，再看墨镜里的反光。','Imagen Video demonstrated text-to-video in 2022. In this nearly minute-long 2024 Sora example, follow the walker, then look at the reflection in her sunglasses.'),
    t('Sora 是长视频生成的重要节点。这段演示有剪辑式的景别变化。跳到第 35 秒，再用六帧对照看清全身景和特写的连接。','Sora was a milestone in longer video generation. This example changes shot scale. Jump to 35 seconds and compare the six consecutive frames across the cut.'),
    {tabs:[
      tab('film',t('街头影片','Tokyo Walk'),{fps:30,frameCount:1799,...film('sora','Tokyo Walk','OpenAI · 01:00',tokyo,[cue(12,'脚步','Footsteps'),cue(30,'倒影','Reflections'),cue(35,'切换景别','Shot change')])}),
      {id:'frames',label:t('逐帧看','Frame by frame'),hint:t('相邻两帧只差 1/30 秒。第几帧从全身切到特写？墨镜里的斑马线能和街上的白线对上吗？','There is just 1/30 second between frames. Which one jumps to a close-up? Can you match the reflected crossing to the street?'),
        ...frames('motion-sora-',['36.500','36.533','36.567','36.600','36.633','36.667'],'OpenAI · 30 fps',tokyo)},
      guided('work',t('我的试验','Studio study'),t('找一处连续动作。换景别后，它的方向和速度还能接上吗？','Follow one action. Does its speed and direction survive the change in framing?'),pending('sora-studio',t('Sora 个人作品视频','Sora studio film')))
    ],sources:[link('Imagen Video','https://imagen.research.google/video/'),link('Sora','https://openai.com/index/video-generation-models-as-world-simulators/')]});

  chapter('space', '06 · 三维重建', '06 · 3D and capture', '三维重建', '3D and capture');

  const survey = 'https://doi.org/10.5194/isprs-archives-XLVIII-2-2024-249-2024';
  const splats = 'https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/';
  page('three-gen-3d','stage-switcher',t('三维重建   ·   点云 / NeRF / 3DGS','3D reconstruction   ·   Point clouds / NeRF / 3DGS'),
    t('换一个视角，三维数据里存了什么？','What information makes a new view possible?'),
    t('同一座罗马教堂，左边用激光量距离，颜色表示回波强度。右边用 4,654 张照片匹配位置，点的颜色来自照片。','The same church in Rome. At left, color shows laser return intensity. At right, 4,654 photographs supplied both matching details and surface colors.'),
    t('对比的是同一座教堂的两种实测点云。再换到工作室案例。NeRF 学习不同位置与方向的颜色和密度，3DGS 则用一群带颜色和透明度的小椭球呈现场景。','The first pair shows measured point clouds of Santa Maria di Loreto. Switch to the studio examples. NeRF learns density and view-dependent color. 3DGS represents the scene with colored, translucent ellipsoids.'),
    {tabs:[
      tab('points',t('01 · 实测点云','01 · Point clouds'),plate('survey-leica',t('Leica 等 · 激光扫描','Leica and other laser scanners'),'Medici et al. · 2024',survey,'light'),plate('survey-agisoft',t('Agisoft · 摄影测量','Agisoft · Photogrammetry'),'Medici et al. · 2024',survey,'light')),
      guided('nerf','02 · NeRF',t('用不同角度的照片训练一个场景。给它一个没拍过的机位，它能沿着视线算出这一帧的颜色。','Learn a scene from photographs. From a new camera, sample the field along each viewing ray to form an image.'),pending('nerf-input',t('NeRF 拍摄照片','NeRF capture photos')),pending('nerf-video',t('NeRF 新视角视频','NeRF novel views'))),
      guided('gs','03 · 3DGS',t('把一群带颜色、大小和透明度的小椭球投向屏幕。移动视点时，它们叠加成新的画面。','Project colored, translucent ellipsoids onto the screen. They overlap to form a new picture as the camera moves.'),pending('gs-study',t('工作室 3DGS 重建画面','Studio 3DGS reconstruction')))
    ],sources:[link('NeRF','https://www.matthewtancik.com/nerf'),link('3DGS',splats)]});

  page('splat','stage-switcher','2023   ·   3D Gaussian Splatting',
    t('怎样拍，才能绕到建筑背后？','How do we capture the far side?'),
    t('拿着手机绕建筑拍一圈，再换一个高度补拍。让相邻画面里都出现同一扇圆窗。','Walk around the building, then repeat at another height. Keep the same round window visible in neighboring views.'),
    t('请同学连续拍两张能看到同一扇窗的照片。图中点云是示意，机位 C 是用原始多视角图像拟合之后推算的新视角。匹配多处细节才能估计相机的位置与朝向。稀疏点云提供起点，再不断调整高斯的形状、颜色和透明度，检查新视角。','Use shared details to recover camera poses. The point cloud is schematic. C is a novel view inferred after fitting the original images. Start with sparse points, fit the Gaussians and inspect a view you did not photograph.'),
    {tabs:[
      {id:'shoot',label:t('01 · 环绕拍摄','01 · Capture'),diagram:'capture-orbit',step:0},
      {id:'match',label:t('02 · 匹配机位','02 · Match views'),diagram:'capture-orbit',step:1,hint:t('找到两张照片中同一扇圆窗。用许多这样的对应点，推算手机站在哪里、朝向哪里。','Find the same round window in both photos. Use many such matches to recover camera positions and directions.')},
      {id:'fit',label:t('03 · 重建','03 · Reconstruct'),diagram:'capture-orbit',step:2,hint:t('先定出一批空间点，再调整每个高斯的大小、形状、颜色与透明度。去没拍过的机位 C 检查屋檐有没有缺口。','Start from sparse 3D points and adjust the size, shape, color and opacity of the splats. Check the eaves from a new viewpoint C.')},
      guided('capture','Scaniverse',t('看录屏里的拍摄路线。哪一面采集得最密？哪里需要回去补拍？','Follow the camera path. Where is there dense coverage? Where would you return for another pass?'),pending('scaniverse',t('Scaniverse 采集与重建录屏','Scaniverse capture and reconstruction')))
    ],sources:[link('3DGS',splats)]});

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
    t('转身再回来，还是同一场时装秀吗？','Turn back. Is it still the same fashion show?'),
    t('我们用 LingBot 模拟了一场时装秀。镜头转开再转回来，空间却变了。先记住秀场边界、观众席和灯光，再逐一对照。','In our LingBot fashion show, the space changed after we looked away and back. Compare the runway, seating and lights before and after the turn.'),
    t('把刷墙时的短时连贯与这次走秀中的空间变化对照。关注这一段具体演示，避免把现象推广到所有场景。官方海湾演示的选帧间隔不等，观察第三帧出现的黄昏指令，以及云层、水面和灯塔的响应。','Contrast this fashion show with the paint roller. This observation applies to our recording, not every scene. The official bay frames have uneven intervals. Look for the sunset command in frame three and follow the clouds, water and lighthouse.'),
    {tabs:[
      tab('studio',t('我的试验','Studio test'),pending('lingbot-studio',t('LingBot 时装秀 · 视频与作品链接','LingBot fashion show · Film and project link'))),
      {id:'sample',label:t('官方演示选帧','Official stills'),hint:t('第三帧出现黄昏指令。对照天空、水面和灯塔，观察光线先变在哪里。','The sunset command appears in frame three. Compare the changing sky, water and lighthouse.'),
        ...frames('motion-lingbot-',['0.50','2.50','4.50','5.52','6.54','8.53'],t('Robbyant / Reactor · 演示录屏选帧','Robbyant / Reactor · Recorded demonstration'),ling)}
    ]});

  page('world-model-tracks','stage-switcher','2026   ·   Genie 4 / HappyOyster / Atlas',
    t('从一句话走进一个世界','Stepping into a world'),
    t('先看摩托车上的对话。提示出现后，前座的人什么时候回头？画面、动作和声音能不能对上？','Watch the motorcycle conversation. When does the passenger in front turn after the prompt? Does the sound line up with the action?'),
    t('用同一个问题比较三段演示。下一步能不能由我决定？Genie 4 看动作与声音。HappyOyster 用我的拼图场景体验游走。Atlas 看一张照片以外的空间怎样补出来。','Ask who controls the next move. Compare sound and action in Genie 4, walking through our HappyOyster puzzle, and the space Atlas infers outside a photograph.'),
    {tabs:[
      tab('genie','Genie 4',film('genie4',t('摩托车上的对话','Motorcycle dialogue'),'Google DeepMind · 2026','https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/',[cue(5,'提示','Prompt'),cue(9,'回头','Turn')])),
      guided('oyster','HappyOyster',t('我用一句话生成了一个可以走进去的拼图世界。挑一块拼图当路标，走远再回来，还能找到它吗？','I used a sentence to create a walkable jigsaw world. Choose a piece as a landmark. Can you find it again after a detour?'),pending('happy-oyster',t('HappyOyster · 拼图世界漫游录屏','HappyOyster · Walkable jigsaw world'))),
      guided('atlas','Atlas',t('从一张苔藓庭院照片开始。漫游到拱廊后面时，哪些细节来自推测？','Begin with one garden image. Which details beyond the arches must be inferred?'),film('atlas','Fantasy Garden','World Labs · 2026','https://worldlabs.ai/blog/atlas#explicit-3d-outputs',[cue(1.5,'输入','Input'),cue(8,'视角','View'),cue(25,'漫游','Explore')]))
    ],sources:[link('HappyOyster','https://docs.modelstudio.console.alibabacloud.com/zh/model-studio/happyoyster-overview')]});

  const astra = 'https://developers.openai.com/blog/architectural-visualization-with-astra';
  page('astra-blender','studio-loop','2026   ·   GPT-6 Astra / Codex / Blender',
    t('房间建好了，为什么还要再看一眼？','Why look again once the room is built?'),
    t('设计师想要一间有人生活的客厅。Astra 在 Codex 里写代码，Blender 执行并渲染。看完第一张，下一轮该改灯光，还是加一本摊开的书？','The designer wants a room that feels lived in. Astra writes code in Codex. Blender runs it and renders a view. Would you change the light or add an open book?'),
    t('这是 2026 年 9 月公开的花园住宅案例。Astra 调用 Blender 的 Python 接口 bpy 建造可编辑场景，查看渲染图并检查门洞、墙体与通路。它据此修改脚本，设计师也可以提新要求。看图的循环可以重复，完成标准由设计任务和人来定。','In this September 2026 Garden House study, Astra used the Blender Python API to build an editable scene. It examined renders, openings, walls and pathways, then revised the script. The designer contributed new requests and decided when the result met the brief.'),
    {exhibits:[
      plate('astra-plan',t('设计师 · 审阅平面','Designer · Review the plan'),t('围着庭院排布房间，保留连通的走道。','Arrange rooms around a courtyard and keep the wings connected.')),
      plate('astra-model',t('Astra 写代码，Blender 建模','Astra scripts, Blender builds'),t('用 Python 搭墙、开门、摆家具，隐藏屋顶检查通路。','Use Python to build walls, doors and furniture. Hide the roof to check circulation.')),
      plate('astra-room',t('Blender 渲染，Astra 看图','Blender renders, Astra reviews'),t('客厅已经成形。光线有些平，桌面还缺少生活痕迹。','The room is furnished. The light feels flat and the table looks unused.')),
      plate('astra-finish',t('根据反馈改代码，重新渲染','Revise the code and render again'),t('移除多余补光，点亮书架，在桌上加日记和杯子。','Remove excess fill, light the shelves and add a journal and mug.'))
    ],sources:[link('OpenAI · Garden House',astra)]});

  page('timeline-appendix','timeline',t('附录   ·   1989 — 2026','Appendix   ·   1989 — 2026'),
    t('图像、时间与空间的技术年表','A timeline of images, time and space'),
    t('按年份、方向或名称查找项目。打开原文，对照课上见到的输入和结果。','Search by date, field or name. Compare the authors’ examples with the ones you saw in class.'),
    t('原讲稿标签表示有关联的技术，包含引用案例。跨年项目按起始年筛选。','Archive tags include referenced examples. A spanning entry is filtered by its starting year.'));
})();
