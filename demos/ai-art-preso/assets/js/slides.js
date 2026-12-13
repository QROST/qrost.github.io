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
        outlineTitle: '演讲目录与六幕结构',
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
        outlineTitle: 'Lecture Outline & Six Acts',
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

  chapter('prologue', '序幕 · 画面里的选择', 'Prologue · Looking closely', '开始看图', 'Looking closely');
  page('cover', 'cover', '2015 — 2026',
    t('从 DeepDream 到世界模型', 'From DeepDream to World Models'),
    t('当机器参与创作，你想保留画面里的什么？', 'When a machine changes an image, what do you want to keep?'),
    t('先让大家选一个细节，猜猜它来自照片、雕塑，还是模型的联想。封面沿用原讲稿的黑白底图。', 'Ask everyone to choose a detail and guess its origin. The opening image comes from the original lecture.'),
    {background: image('studio-cover')});

  page('huizao-comparison', 'stage-switcher', '2015 / 2019   ·   Drawing Architecture Studio',
    t('一座古镇，手绘几个月，生成几分钟', 'An old town drawn in months and generated in minutes'),
    t('沿着新场古镇的一条街看过去。手绘图里哪些生活细节，在生成的街区里找不到了？', 'Follow a street through Xinchang. Which signs of daily life disappear in the generated version?'),
    t('原稿用月和分钟标记这两次工作。绘造社的手绘和后来的街区纹理测试，尺度、任务和完成度不同。请学生挑一栋房子讲故事。', 'The original talk compares two different tasks. The times are personal recollections, not a speed benchmark. Ask for the story of one building.'),
    {tabs: [
      tab('months', t('手绘', 'Drawing'), plate('huizao-p05-months', t('手绘全景与卫星图', 'Drawing and satellite view'), '绘造社 · Drawing Architecture Studio · 2015')),
      tab('minutes', t('生成试验', 'Test'), plate('huizao-p07-minutes', t('局部参照和生成的街区', 'A reference patch and the generated neighborhood'), 'Quick test for DAS · 2019')),
      tab('full', t('街区全幅', 'Full image'), plate('huizao-p08-full', t('观察街道的走向和重复的屋顶', 'Trace the streets and repeating rooftops'), 'Quick test for DAS · 2019')),
      tab('studio', t('绘造社的展览', 'Exhibition'), plate('huizao-p04-studio', t('漫画中的建筑与展厅', 'Architecture in comics and on display'), '绘造社 · Drawing Architecture Studio'))
    ]});

  page('bricks-vs-seed', 'stage-switcher', t('创作方法', 'Studio methods'),
    t('砌砖和育苗，哪一步由你决定？', 'Laying bricks or growing a plant?'),
    t('砌墙时能指定每块砖的位置。育苗时可以调节水和光，却很难指定下一片叶子的形状。', 'You can place each brick. You can adjust light and water for a seedling, but the next leaf may surprise you.'),
    t('把这个比喻换成设计动作。写一条让窗格等距排列的规则，再挑一组想用来训练的窗户照片。样本的选择会排除哪些可能？', 'Write a rule for evenly spaced windows. Then curate a set of window photos for training. What did the selection leave out?'),
    {tabs: [
      tab('pictures', t('两种做法', 'Two approaches'), plate('brick', t('写规则，指定排列方式', 'Specify a pattern through rules'), archive), plate('sprout', t('选择样本，让模型学习规律', 'Choose examples for a model to learn from'), archive)),
      {id:'rule', label:t('规则与学习', 'Rules and learning'), diagram:'bricks-vs-seed'},
      {id:'example', label:t('换个例子', 'Another example'), diagram:'thermostat-vs-ml'}
    ]});

  chapter('act1', '第一幕 · 看见与做梦', 'Act I · Seeing and dreaming', '图像与肌理', 'Image and texture');
  page('cnn-anatomy', 'stage-switcher', t('视觉识别', 'Recognition'),
    t('你从哪里认出了天鹅？', 'Which detail gives away the swan?'),
    t('先看翅膀的轮廓，再看放大的色块。卷积网络把局部明暗和颜色的变化组合成识别线索。', 'Look at the wing outline, then the enlarged color patches. A convolutional network combines local changes in light and color into clues.'),
    t('用手遮住鸟身，只露一截颈部。请学生描述还能认出来的理由。想看计算过程时，再打开卷积与池化。', 'Cover most of the bird. How little of the neck do you need to recognize it? Open the optional computation view after the guesses.'),
    {tabs: [
      tab('intuition', t('轮廓与像素', 'Outline and pixels'), plate('cnn-p20-swan', t('翅膀、长颈和喙', 'Wings, neck and beak'), archive, null, 'light'), plate('cnn-p22-pixels', t('另一张照片放大后的像素', 'Pixels in a second photograph'), 'RGB', null, 'light')),
      {id:'mechanism', label:t('卷积与池化', 'Convolution and pooling'), diagram:'cnn-anatomy', points:[t('同一个卷积核在不同位置寻找相似的图案。池化可以缩小特征图。', 'A shared filter looks for similar motifs across the image. Pooling can reduce the size of a feature map.')]}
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
    t('找出九宫格里的原照。让你认出同一座建筑的，是窗洞、天际线，还是底部那条红线？', 'Find the original in the grid. Which cue holds the building together across eight different surfaces?'),
    t('2015 年 Gatys 等人提出用网络特征分别描述内容和风格。这里用 2018 年的同一立面，比较雕刻材料和明暗如何改变建筑的重量感。', 'Gatys and colleagues described content and style with different feature statistics in 2015. Compare the apparent weight of the façade across the 2018 studies.'),
    {tabs:[
      tab('grid', t('九宫格', 'Contact sheet'), plate('sciarc-nst-grid', t('原照与八幅试验', 'Photograph and eight studies'), studio, paper('1508.06576'))),
      tab('map', t('八张参考', 'References'), plate('sciarc-nst-map', t('建筑摄影和雕刻参照', 'Architecture and carved surfaces'), studio)),
      tab('gold', t('金色', 'Gold'), plate('sciarc-nst-gold', t('细密的金色浮雕', 'Gilded relief'), studio)),
      tab('copper', t('古铜', 'Bronze'), plate('sciarc-nst-copper', t('窗间的深色沟壑', 'Dark grooves between windows'), studio))
    ]});

  page('facade-study', 'sequence', '2018   ·   SCI-Arc',
    t('街道没动，墙面变厚了', 'The street stays still as the wall thickens'),
    t('切换底片，盯住左上角的窗洞。哪一版让你觉得墙体最重？', 'Switch between studies. Watch the upper-left windows and decide which wall feels heaviest.'),
    t('这几张来自原讲稿第 11、15、16 页。请学生选一版，指出支撑判断的一处明暗或边缘。', 'Choose one study and point to a particular edge or shadow that supports the choice.'),
    reel(['facade-original','facade-stone','facade-carving'], [t('原始摄影','Photograph'),t('浅色切面','Pale facets'),t('密集雕纹','Carved surface')], studio, null, 1));

  page('sciarc-nst-triptych', 'triptych-switcher', '2018   ·   SCI-Arc',
    t('建筑留下了哪些线，雕塑带来了哪些纹理？', 'Which lines belong to the building?'),
    t('先读左边的合成图，再看两张参考。试着在成品里分别找出空间骨架和表面肌理。', 'Read the synthesis first. Then locate a structural line and a surface detail in the two references.'),
    t('先遮住参考图，请学生猜材料。切换到第三组，注意孔雀羽毛遇到水平楼板后如何变形。', 'Hide the references and guess the material. In the third study, look at what happens to the feathers along each floor.'),
    {cases: [
      ['opera',t('玻璃帆','Glass sails'),'sciarc-p30-out','sciarc-p30-content','sciarc-p30-style',t('玻璃帆与大理石','Glass sails and marble'),t('大理石雕塑','Marble sculpture')],
      ['temple',t('殿宇','Temple'),'sciarc-p31-out','sciarc-p31-content','sciarc-p31-style',t('殿宇与金属浮雕','Temple and metallic relief'),t('金属浮雕','Metallic relief')],
      ['tower',t('楼层','Floors'),'tower-transfer','tower-source','tower-relief',t('层叠立面与孔雀','Layered façade and peacock'),t('孔雀木雕','Carved peacock')]
    ].map(([id,label,out,photo,ref,title,material]) => ({id,label,main:plate(out,title,studio),content:plate(photo,t('建筑摄影','Architectural photograph')),style:plate(ref,material)}))});

  page('relief-lens', 'lens', '2018   ·   SCI-Arc',
    t('一幢楼里藏着多少幅小画？', 'How many pictures fit inside a façade?'),
    t('在整幅图上移动红框，或选中滑杆后用方向键取景。找一处像房间的局部，再找一处像森林的局部。', 'Move the red frame with a pointer or arrow keys. Find a room in the texture, then a forest.'),
    t('原稿用固定红框放大一个细部。请两位同学各取一次景，比较构图如何改变同一张图的主题。', 'The archive used a fixed red crop. Have two students frame the same picture and compare what their choices imply.'),
    {exhibit:plate('tower-transfer', t('立面合成全图','Façade synthesis'), studio)});

  page('super-resolution-studio', 'sr-compare', '2018   ·   Super Resolution',
    t('放大之后，多出来的细节从哪里来？', 'Where did the extra detail come from?'),
    t('拖动分界线，对照细杆和阴影。哪个细节更清楚了？哪个细节你不敢当作测量依据？', 'Slide across the rods and shadows. Which detail is clearer? Which would you hesitate to measure?'),
    t('请先判断好不好看，再判断有什么证据。旧作记录了放大前后的差异，没有保存每一道处理的参数。', 'Separate the visual preference from the evidence. The archive shows the result without a complete record of the settings.'),
    {before:plate('sciarc-sr-before',t('低分辨率局部','Low-resolution detail'),studio),after:plate('sciarc-sr-after',t('超分结果','Super-resolution result'),studio),
      detailLabel:t('原稿放大图','Archive detail'), detailExhibit:plate('sciarc-p38-detail-zoom', t('固定取景框与局部','Fixed crop and enlargement'),studio)});

  page('super-resolution-benchmark','stage-hero','2016   ·   SRGAN',
    t('牌楼上的瓦片，哪一格看起来最真？','Which roof tiles look most convincing?'),
    t('比较放大框里的檐口。追求像素误差更小和追求纹理更逼真，会得到不同的画面。','Compare the enlarged eaves. Minimizing pixel error and aiming for plausible texture can lead to different images.'),
    t('插值、按像素误差训练和加入感知损失的结果并排展示。讨论修复家族照片与记录古建筑时，你能接受多大的推测。','Discuss how much invented detail you would accept in a family portrait or an architectural survey.'),
    {exhibit:plate('sr-idealo-archway',t('牌楼细节对照','Archway detail study'),'idealo / image-super-resolution', 'https://github.com/idealo/image-super-resolution')});

  page('depth-human-vs-ai','stage-switcher',t('2018   ·   浮雕试验','2018   ·   Relief study'),
    t('把一张画做成浮雕，需要几种深浅？','How deep should a relief be?'),
    t('工匠用线条交代转折，模型用灰度估计远近。两种图里，哪些地方仍要由人决定厚度？','An artisan draws the turns. A model estimates relative depth in gray. Where do you still need to choose a thickness?'),
    t('原稿中的三个月是工匠报价时的估算。第二幅的相对深度没有毫米单位，不能直接当加工尺寸。','Three months was the artisan’s estimate. Relative depth has no millimeter scale for fabrication.'),
    {tabs:[
      tab('p40',t('工匠的线稿','Line drawing'),plate('craftsman-p40-pair',t('原画与工匠画的雕刻线稿','Image and carving plan'),t('原讲稿 · 工匠未署名','Archive · Artisan uncredited'))),
      tab('p43',t('模型的灰阶','Depth estimate'),plate('sciarc-depth-p43-pair',t('单张图像与相对深度','Single image and relative depth'),studio,'https://www.cs.cornell.edu/projects/megadepth/'))
    ]});

  page('cave-views','sequence','2018   ·   SCI-Arc',
    t('换个角度，洞窟变成一张薄壳','A cave seen edge-on'),
    t('从正面转到侧面。哪一刻你第一次看出，远处的门洞没有通向另一间房？','Turn from the front to the side. When do you first notice that the distant door leads nowhere?'),
    t('这是三个独立的工作截图。比较遮挡与轮廓，弄清楚哪些深度来自图像，哪些来自表面起伏。','These are three separate studio views. Which depth cues come from the picture, and which come from surface relief?'),
    reel(['cave-front','cave-shell','cave-side'],[t('正面','Front'),t('外缘','Outer edge'),t('侧面','Oblique view')],studio));

  page('depth-cave-and-print','stage-switcher','2018   ·   Unreal Engine 4',
    t('同一块浮雕，在头显里和手里','A relief in a headset and in the hand'),
    t('把灰度转成表面的高低，再换灯光和观看距离。屏幕上有力的阴影，打印出来还在吗？','Depth changes the surface. Move the light and the viewpoint. Which shadows survive a physical print?'),
    t('先看洞窟，然后展示全景贴图与深度场。最后对比白色实体和虚拟场景，区分材料本身与照明。','Compare the panorama and the depth field. Finish with the white object and the virtual scene, separating material from lighting.'),
    {tabs:[
      tab('space',t('洞窟','Cave'),plate('sciarc-depth-cave',t('洞窟内部','Cave interior'),studio)),
      tab('maps',t('全景与深度','Maps'),plate('sciarc-p51-panorama',t('全景展开','Panorama'),studio),plate('sciarc-p52-depth-color',t('深度色带','Depth field'),studio)),
      tab('light',t('灯光','Lighting'),plate('sciarc-p53-ue4-fire',t('火光下的表面','Surface in firelight'),studio)),
      tab('print',t('实体与虚拟','Print and scene'),plate('sciarc-vr-print-pair',t('打印样件与虚拟场景','Printed study and virtual scene'),studio))
    ]});

  page('photogrammetry-limit','stage-switcher',t('摄影测量','Photogrammetry'),
    t('绕到背后，房子还在吗？','Does the house survive a change of viewpoint?'),
    t('从正面看屋顶，再看侧面的空缺。摄影测量依赖不同照片里能相互对应的细节。','Compare the roof with the gaps in the wider view. Photogrammetry needs matching details across photographs.'),
    t('请学生标出值得补拍的位置。遮挡、反光和单色墙面都可能造成困难，无法单凭这幅截图确定原因。','Mark where you would take more photos. Occlusion and featureless surfaces are possible causes. The image alone cannot identify the cause.'),
    {tabs:[
      tab('views',t('重建结果','Reconstruction'),plate('scan-front',t('正面仍有屋顶轮廓','The roof still has a silhouette'),archive),plate('photogram-fail',t('拉远后暴露的边缘','Missing edges at a distance'),archive)),
      tab('capture',t('视点如何分布','Viewpoints'),plate('photogram-sphere',t('围绕场景的视点','Views around a scene'),archive),plate('stereo-p67-continuous',t('增加观察角度','Adding more viewpoints'),archive,null,'light')),
      tab('vr',t('双目观看','Stereo'),plate('stereo-p64-vr',t('左眼和右眼看到的差异','Compare the left and right eyes'),archive))
    ]});

  page('aerial','two-up',t('2018   ·   航拍试验','2018   ·   Aerial study'),
    t('树冠变成木纹以后，还认得出那条街吗？','Can you still find the street?'),
    t('从蓝色泳池出发，沿道路找下一个转角。颜色还在，原来的物体还在吗？','Start at the turquoise pool and trace the road to the bend. What remains when the material changes?'),
    t('原稿第 60 页的两个画面比例不同。请同学找对应物，讨论色彩、方向和轮廓哪一种更可靠。','The two frames have different proportions. Compare the value of color, direction and outline when matching details.'),
    {exhibits:[plate('aerial-source',t('航拍画面','Aerial view'),archive),plate('aerial-paint',t('风格化画面','Stylized view'),archive)]});

  page('deep-hallucination-video','hero-overlay','2018   ·   Addin Cui',
    'Deep Hallucination',
    t('把这幅画想成一段移动镜头。镜头往前走时，墙上的纹理应该贴在哪里？','Imagine moving forward. Which marks need to stay attached to the wall?'),
    t('这件作品结合了风格迁移、光流估计和超分辨率。只看一帧，分不出笔触是否在抖。下一页逐帧比较。','The work combines style transfer, optical flow and super-resolution. A still cannot establish temporal stability. Compare frames next.'),
    {exhibits:[plate('hall-room',t('室内镜头','Interior still'),studio,'https://www.youtube.com/watch?v=rNTKPqRTXDs')],
      overlayTitle:t('光流如何帮笔触跟上镜头？','How can a brushstroke follow the camera?'),
      overlayExhibit:plate('photogram-p75-entanglement',t('原稿中的视点示意','Viewpoints in the lecture'),archive),
      bullets:[t('光流估计相邻画面中像素的位移。把上一帧的颜色沿着位移带过来，有助于减少闪烁。','Optical flow estimates how pixels move. Carrying color along that motion can reduce flicker.')]},
    {diagram:'optical-flow-bridge'});

  page('hall-frames','sequence','2018   ·   Deep Hallucination',
    t('走廊里，哪一道线最稳？','Which line holds still in the corridor?'),
    t('来回拖动三张静帧。先追踪门框，再观察右侧墙上的细纹。两者的移动方式一样吗？','Scrub the three stills. Track the doorframe, then the fine lines on the right wall. Do they move together?'),
    t('原稿第 76 至 78 页的三幅选帧。选帧间隔未知，只讨论位置变化。请学生用手指示出可能闪烁的位置。','These three archive stills have no timing information. Discuss displacement and where flicker might occur.'),
    reel(['deep-hallucination-flow','hall-middle','hall-last'],['P076','P077','P078'],studio,paper('1604.08610')));

  page('gan-critique','interactive-steps',t('2014   ·   生成对抗网络','2014   ·   GAN'),
    t('如果画室里有一位只判断真假的老师','A critic with just one question'),
    t('生成器不断交稿，判别器学习分辨样本与生成图。老师能分辨真假，就能判断一幅画的价值吗？','One network makes images. The other learns to distinguish them from the data. Can that tell us what a painting is worth?'),
    t('评图只是比喻。两个网络都在更新，判别器的反馈是训练信号，没有审美标准。','Both networks update. The critic supplies a training signal, and the artist still decides what matters.'),
    {stepLabels:t(['角色','初稿','改稿','再评','训练循环'],['Roles','First draft','Revision','Review','Training loop']),sources:[link('GAN',paper('1406.2661'))]},
    {diagram:'gan-critique',stepCount:5});

  page('biggan-morph','stage-switcher','2018   ·   BigGAN',
    t('从哪一格开始，你看见了一只鸡？','At which frame do you see a chicken?'),
    t('从左向右找出你改口的那一格。是喙、羽毛，还是站姿让你改变了答案？','Read left to right. Is it the beak, the feathers or the stance that changes your answer?'),
    t('图中逐步混合两种类别条件。两排的转折点相同吗？观察者给出的类别往往比画面变化更突然。','These studies interpolate between class conditions. Compare where the class seems to change in each row.'),
    {tabs:[
      tab('p92',t('连续变化','Interpolation'),plate('biggan-p92-morph',t('两排类别插值','Two class interpolations'),'Brock et al. · BigGAN',paper('1809.11096'))),
      tab('p91',t('样本与判断','Examples'),plate('biggan-p91',t('生成与判断','Generation and discrimination'),archive))
    ]});

  page('cyclegan-studios','interactive-steps','2017   ·   CycleGAN',
    t('把马画成斑马，再画回来','A horse, a zebra and a round trip'),
    t('两组照片没有一一配对。往返一次，画面能回到多接近原来的姿势？','The two photo collections have no matching pairs. How close does a round trip get to the original pose?'),
    t('循环一致性鼓励重建原图，仍可能改变局部。下一页看看两组完全不同的素材会发生什么。','Cycle consistency encourages reconstruction. It can still change details. Next, try two very different image collections.'),
    {stepLabels:t(['两组素材','画成斑马','画回马','比较差异'],['Two sets','Translate','Translate back','Compare']),sources:[link('CycleGAN',paper('1703.10593'))]},
    {diagram:'cyclegan-studios',stepCount:4});

  page('cyclegan-kinch','stage-switcher','Kinch   ·   CycleGAN',
    t('博斯的《人间乐园》落在了哪片荒漠？','Where does Bosch meet the desert?'),
    t('先看成品，再看两组切片。一条地形褶皱，在画里变成了什么？','Inspect the result before the patches. What becomes of a ridge in the landscape?'),
    t('原图由 Kinch 提供。比较两组切片各自保留的空间尺度，再讨论交换它们的纹理会怎样。','Images courtesy of Kinch. Compare the spatial scales in the two sample sets and how they affect the translation.'),
    {tabs:[
      tab('p104',t('结果','Result'),plate('kinch-p104-result',t('地貌的画面转译','Landscape translation'),'Courtesy of Kinch',paper('1703.10593'))),
      tab('p102',t('素材','References'),plate('kinch-p102-domains',t('卫星图像与绘画','Satellite images and painting'),'Courtesy of Kinch')),
      tab('p103',t('切片','Patches'),plate('kinch-p103-patches',t('两组独立的切片','Two independent sets of patches'),'Courtesy of Kinch'))
    ]});

  chapter('act2','第二幕 · 材料、语言与扩散','Act II · Materials, language and diffusion','材料与控制','Material and control');
  page('3dgan-tower','two-up','2019   ·   3D GAN',
    t('把体素堆成一座木塔','A timber tower built from voxels'),
    t('左图里每一格都可以占满或留空。对照右边的实体，你会保留哪一个孔洞？','Each cell can be filled or left empty. Which opening would you keep in the physical model?'),
    t('团队用 64³ 体素试验塔形。请区分生成的形态、团队选中的方案和最后加工的构件。','The team worked with a 64³ voxel grid. Separate the generated form, the selected design and the parts actually made.'),
    {exhibits:[plate('sciarc-3dgan-voxels',t('体素试验与选形','Voxel studies and selection'),team,paper('1610.07584'),'light'),plate('sciarc-3dgan-tower',t('木塔模型','Timber model'),team)]});

  page('3dgan-fabrication','stage-switcher',t('2019   ·   实体制作','2019   ·   Fabrication'),
    t('木条应该从哪一根开始放？','Which strip of wood goes down first?'),
    t('先看木塔背面的悬挑，再切到四个立面和机械臂。挑一处生成图没有回答的接合问题。','Look under the overhang, then compare the elevations and the robotic arm. Find a joint the generated image leaves unresolved.'),
    t('把原稿第 115 页的背面和第 114 页的立面放在一起。讨论顺序、支撑和工具能否到达。','Compare the open face with the elevations. Ask about sequence, support and whether the tool can reach.'),
    {tabs:[
      tab('faces',t('换个角度','Other side'),plate('timber-open',t('开口与悬挑','Opening and overhang'),team),plate('sciarc-3dgan-elev',t('四向立面','Elevations'),team,null,'light')),
      tab('assembly',t('制作过程','Assembly'),plate('sciarc-3dgan-robot-arm',t('机械臂与木构件','Robotic arm and timber strips'),team))
    ]});

  page('vqgan-clip-venice','hero-overlay','2021   ·   VQGAN + CLIP',
    t('一个词能把香蕉变成雕塑吗？','Can a word turn a banana into a sculpture?'),
    t('从沃霍尔的平面轮廓到 Ruy Klein 的立体构想，哪些线索让你仍然读出“香蕉”？','Compare Warhol’s graphic silhouette with Ruy Klein’s sculptural study. What still reads as a banana?'),
    t('图版来自原讲稿的威尼斯双年展项目案例。图文匹配可以引导二维探索，这张效果图不能证明算法直接生成了可制造的模型。','The archive credits Ruy Klein’s Venice Biennale study. A rendering alone does not show how the geometry was made.'),
    {exhibits:[plate('warhol-banana',t('波普图像','Pop image'),'Andy Warhol',null,'light'),plate('venice-vqgan-banana',t('雕塑构想','Sculptural study'),'Ruy Klein · 2021',paper('2103.00020'))],
      overlayTitle:t('文字如何影响画面？','How can words steer an image?'),
      bullets:[t('CLIP 可以比较图像与描述的匹配程度。创作者借这个分数反复调整 VQGAN 生成的画面。','CLIP scores the match between images and descriptions. That score can guide successive changes to a VQGAN image.')]},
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

  page('blocks','stage-switcher','2023   ·   DreamStudio',
    t('四张木块图，你能找出差异吗？','Can you spot a change in the blocks?'),
    t('这是一次工作室快速试验。先看几乎相同的四张图，再看曲面变化。哪些调整值得再做一次实体模型？','A studio test produced four remarkably similar images. Compare them with the curved studies. Which change merits a physical model?'),
    t('只凭这几张截图，无法确定是哪一个设置造成变化。重新试验时，固定输入和随机种子，每次只调整一个条件。','The screenshots do not isolate a setting. Repeat with the same input and seed, changing one condition at a time.'),
    {tabs:[
      tab('batch',t('四联输出','Four outputs'),plate('blocks-study',t('同一批小样','One batch of studies'),t('工作室截屏局部 · 2023','Studio screenshot detail · 2023'))),
      tab('forms',t('曲面试验','Curved forms'),...['blocks-proposal','blocks-variation','blocks-curve'].map((name,i)=>plate(name,[t('体块','Blocks'),t('变化一','Study A'),t('变化二','Study B')][i],archive,null,'light')))
    ]});

  const control = 'https://github.com/lllyasviel/ControlNet#controlnet-with-user-scribbles';
  page('controlnet','stage-switcher','2023   ·   ControlNet',
    t('同一张线稿，能飞出几只热气球？','How many balloons fit one sketch?'),
    t('提示词只有 “hot air balloon”。看吊篮和外轮廓，再数一数远处的气球。','The prompt is “hot air balloon”. Check the basket and the outline, then count the balloons in the distance.'),
    t('ControlNet 用线稿等空间条件引导生成，仍允许构图变化。LoRA 则通过少量可训练参数适配模型，可以学习某种画风。两者解决的问题不同。','ControlNet adds spatial guidance. LoRA adapts a model through a small set of trainable parameters, which can help it learn a visual style.'),
    {tabs:[
      tab('compare',t('线稿和三个结果','Sketch and three outputs'),...['sketch','a','b','c'].map((name,i)=>plate('case-control-'+name,[t('输入线稿','Scribble'),t('农田','Fields'),t('云海','Clouds'),t('逆光','Backlight')][i],i===0?'Zhang et al.':null,i===0?control:null))),
      tab('screen',t('原始操作界面','Original interface'),plate('case-control-screen',t('手绘输入、提示词与整批结果','Drawing, prompt and full batch'),'Zhang, Rao & Agrawala · ControlNet',control))
    ], sources:[link('LoRA',paper('2106.09685'))]});

  page('sam','wipe','2023   ·   Segment Anything',
    t('抠出一只碗，要选几个区域？','How many masks make a bowl?'),
    t('在照片上拖动分界线，检查碗沿和碗底。再看裤脚。哪些选区可以合并？','Drag across the bowl and inspect the rim. Now look at the trousers. Which masks would you combine?'),
    t('这是 Meta 官方笔记本的自动分割示例。颜色区分区域，不代表语义类别。若要换地面，讨论阴影该不该保留。','The colors separate regions without naming them. If you replace the floor, what should happen to the shadows?'),
    {before:plate('case-sam-photo',t('照片','Photograph')),after:plate('case-sam-masks',t('自动蒙版','Automatic masks')),
      sources:[link('Kirillov et al. · Meta AI','https://github.com/facebookresearch/segment-anything/blob/main/notebooks/automatic_mask_generator_example.ipynb')]});

  page('multimodal-web','interactive-multimodal',t('回看工具','Toolbox'),
    t('什么时候决定画面长什么样？','When do you decide how the picture looks?'),
    t('切换年份，看看你能把哪些决定留到最后。试着分别改变表面、构图和时间。','Switch years. Which decisions can you leave until later as you change surface, composition or time?'),
    t('这张图列举不同时期的可选做法。它不表示技术首发年份，也没有假定一个工具可以完成每一步。','These are selected workflows. The years are snapshots, not dates of invention. Different steps may use different tools.'),
    {pairs:{
      '2018':[plate('facade-original',t('建筑摄影','Photograph'),studio),plate('facade-carving',t('风格迁移','Style transfer'),studio)],
      '2023':[plate('case-control-sketch',t('手绘轮廓','Outline'),'Zhang et al.'),plate('case-control-c',t('构图引导','Guided composition'),'ControlNet',control)],
      '2026':[plate('motion-lingbot-2',t('指令之前','Before the command'),'Robbyant / Reactor'),plate('motion-lingbot-6',t('黄昏','Sunset'),'LingBot-World','https://github.com/Robbyant/lingbot-world#direct-feed-showcase')]
    },eras:{
      '2018':t('给照片换一种材质。','Change the material in a photograph.'),
      '2023':t('用草图约束构图，再比较多张结果。','Guide composition with a sketch and compare variations.'),
      '2026':t('在漫游中改变时间和光线。','Change the light during a walkthrough.')
    }}, {diagram:'multimodal-web'});

  chapter('act3','第三幕 · 画幅之外','Act III · Beyond the frame','展场与镜头','Exhibitions and film');
  const moma = 'https://www.moma.org/calendar/exhibitions/5535';
  page('unsupervised','stage-hero','2022 — 2023   ·   MoMA, New York',
    t('Refik Anadol《Unsupervised》','Refik Anadol, Unsupervised'),
    t('遮住屏幕前的观众，再松开手。你对作品尺度的判断改变了吗？','Cover the visitor in front of the screen, then uncover them. Does the scale of the work change?'),
    t('Anadol 用纽约现代艺术博物馆的公开馆藏数据训练模型。展厅里有实时变化的影像与声音。照片只截取了其中一瞬。请设想在手机上观看会失去什么。','Anadol trained a model using public MoMA collection data. This photograph isolates one instant of a changing installation with sound. What would a phone screen leave out?'),
    {exhibit:plate('motion-gallery-unsupervised',t('纽约现代艺术博物馆大厅','MoMA lobby'),t('图 © Refik Anadol · Wikimedia Commons · 缩放转 WebP','© Refik Anadol · Wikimedia Commons · Resized to WebP'),'https://commons.wikimedia.org/wiki/File:Unsupervised_by_Refik_Anadol.jpg'),
      sources:[link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),link('MoMA',moma)]});

  page('masterpiece','stage-hero','2023   ·   Coca-Cola',
    t('《Masterpiece》里的一次接力','A relay in Masterpiece'),
    t('一只瓶子穿过画框，辗转于不同画风之间。下一镜该接在手的动作上，还是接在瓶子的轮廓上？','A bottle passes between works of art. Would you match the next cut on a hand gesture or on the silhouette of the bottle?'),
    t('这是原稿保存的广告静帧。请分组画出下一格分镜。成片结合了多种制作方式，单帧无法说明哪个像素来自生成模型。','Sketch the next shot in pairs. This campaign used several production techniques. A still cannot identify which pixels came from a model.'),
    {exhibit:plate('masterpiece',t('美术馆中的学生','Students in the gallery'),'Masterpiece · Coca-Cola · 2023','https://www.coca-colacompany.com/media-center/coca-cola-launches-masterpiece-campaign')});

  const qwen = 'https://github.com/QwenLM/Qwen-Image/blob/main/Qwen-Image-Edit.md';
  page('poster','gallery-wall','2025   ·   Qwen-Image-Edit',
    t('只改一处，海报还读得清吗？','Can you read the poster after one edit?'),
    t('右边三张都从原稿出发。比较竖排大字、左下角的优惠信息，再看换人后右下角的小字。','Each edit starts from the original. Compare the vertical title and the offer, then check the type against the new figure’s belt.'),
    t('逐字核对“通义实验室”和“只给学生打折”。换人物后，腰带压低了小字对比度。讨论哪些部分应回到排版软件里重新做。','The edits change the name to Tongyi Lab, replace free admission with a student discount, or swap the figure. Check letterforms, meaning and contrast before resetting type.'),
    {exhibits:['original','title','offer','figure'].map((name,i)=>plate('case-edit-'+name,
      [t('原稿','Original'),t('改社团名称','Rename the group'),t('改优惠信息','Change the offer'),t('换人物','Replace the figure')][i],i===0?'Qwen Team · Canva 可画':null)),
      sources:[link('Qwen Team',qwen)]});

  const wan = 'https://github.com/Wan-Video/Wan2.1#video-demos';
  const frames = (prefix, times, credit, url) => reel(times.map((_,i)=>prefix+(i+1)),times.map(time=>time+' s'),credit,url);
  page('wan','sequence','2025   ·   Wan2.1',
    t('《Broken Sculpture》里的六个瞬间','Six moments in Broken Sculpture'),
    t('生成视频要让相邻画面连得起来。先追着翅尖看，再追一片碎石。哪处像是镜头推进，哪处像是物体在动？','Follow a wingtip and then one fragment. Where do you see a camera move, and where do you see the object move?'),
    t('这是通义万相官方样片的六个选帧，跨度 0.60 秒。视频扩散模型同时处理跨越时间和空间的图块。讨论高光、遮挡、碎片轨迹。不要把这段镜头当作物理模拟的验证。','The six stills span 0.60 seconds of the Wan demo. Discuss highlights, occlusion and trajectories. The shot does not validate a physical simulation.'),
    frames('motion-wan-',['32.36','32.48','32.60','32.72','32.84','32.96'],t('通义万相 · 官方样片选帧','Wan-Video · Selected demo frames'),wan));

  page('three-gen-3d','stage-switcher','2022   ·   Instant-NGP',
    t('用一圈照片，拍一个没拍过的角度','A camera angle you never photographed'),
    t('在工作室小样上找一块镂空。转动视点时，透过它看到的背景应该怎么变？','Find a gap in the studio model. As you move around it, how should the background through that gap change?'),
    t('用多个角度的照片学习场景如何随视点显现。Instant-NGP 加快了 NeRF 等表示的训练。能合成新视图，并不保证有可以直接加工的实体。','Multi-view images teach a field how the scene looks from different directions. Instant-NGP accelerates fitting. A novel view alone gives no fabrication guarantee.'),
    {tabs:[tab('work',t('工作室实测','Studio test'),plate('instant-ngp-2022',t('桌上的建筑模型','Architectural model on a table'),'Addin Cui · Instant-NGP · 2022',paper('2201.05989'))),
      {id:'method',label:t('三种空间表示','Three representations'),diagram:'three-gen-3d'}]});

  const bike = 'https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/';
  page('splat','sequence','2023   ·   3D Gaussian Splatting',
    t('车轮移开后，长椅露出了多少？','How much of the bench comes into view?'),
    t('拖动视角，盯住白色车轮与黑色扶手交叠的地方。近处和远处，哪一层移动得更快？','Scrub the views and watch the overlap of the wheel and the armrest. Which layer appears to move faster?'),
    t('这是作者的渲染录屏选帧。3DGS 用许多带颜色和透明度的三维高斯表示场景，根据相机位置投影成图。观察辐条边缘。','These stills come from the authors’ rendering. The scene uses many colored 3D Gaussians with opacity, projected from each viewpoint. Inspect the spokes.'),
    frames('space-bike-',['0.45','1.35','2.10','2.72'],t('Kerbl 等 · Bicycle 录屏选帧','Kerbl et al. · Bicycle recording'),bike));

  page('feedforward-3d','sequence','2024   ·   TripoSR',
    t('椅背的另一面也有拉扣吗？','Are there buttons on the back?'),
    t('先只看输入照片，画出你想象的背面。再切到网格渲染，看后腿的弧度和椅背的缝线。','Sketch the back from the single input image. Then turn to the rendered mesh and check the rear legs and seams.'),
    t('TripoSR 从单图推测三维形状。后面几个角度都来自同一个生成网格。要验证实物背面，需要另一张真实照片。','TripoSR infers shape from one image. All three later views come from the same generated mesh. Another photograph would test the prediction.'),
    {...reel(['input','1','2','3'].map(key=>'space-alt-chair-'+key),[t('输入照片','Input'),t('网格 · 斜前','Mesh · Front'),t('网格 · 侧后','Mesh · Side'),t('网格 · 背面','Mesh · Back')],
       'D. Tochilkin et al. · TripoSR · Fig. 1 (cropped)','https://arxiv.org/pdf/2403.02151#page=1',0,'light'),
      sources:[link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')]});

  chapter('act4','第四幕 · 交互世界','Act IV · Interactive worlds','交互世界','Interactive worlds');
  const ling = 'https://github.com/Robbyant/lingbot-world#direct-feed-showcase';
  page('lingbot','sequence','2026   ·   LingBot-World',
    t('把海湾的时间拨到黄昏','Turning the bay to sunset'),
    t('交互式世界模型会响应操作。第三帧的指令亮起后，云层、水面和灯塔，谁先发生变化？','Spot the highlighted command in frame three. Scrub forward. Which changes first, the clouds, the water or the lighthouse?'),
    t('选帧来自第一版项目的演示录屏，时间间隔并不相等。它展示一次响应。若要判断世界是否记得灯塔，下一步应转身再回来。','These unevenly spaced stills record a single response in the original LingBot-World demo. Turn away and return to test whether the lighthouse persists.'),
    frames('motion-lingbot-',['0.50','2.50','4.50','5.52','6.54','8.53'],t('Robbyant / Reactor · 演示录屏选帧','Robbyant / Reactor · Recorded demonstration'),ling));

  page('world-model-def','room',t('课堂模拟   ·   JS / SVG','Class simulation   ·   JS / SVG'),
    t('离开展厅再回来，画还在原处吗？','Will the gallery remember your choice?'),
    t('换一幅画，走到隔壁，再回来。切换记忆规则后重试。哪一个动作能暴露两种规则的差别？','Change the artwork. Visit the next room and come back. Switch the memory rule and repeat. What reveals the difference?'),
    t('这里用本地代码保存或清空选择。交互世界可以根据动作预测下一步。重访测试只检查一项行为，不能证明几何或物理准确。','Local code either keeps or discards your choice. A world model can predict outcomes of actions. A revisit checks one behavior, not geometric or physical accuracy.'),
    {works:[plate('facade-stone',t('浅色立面','Pale façade')),plate('hall-room',t('金色洞窟','Gilded cave')),plate('aerial-paint',t('航拍变体','Aerial study'))],
      sources:[link('World Models',paper('1803.10122')),link('Programmable World Model',paper('2609.10540'))]});

  page('world-model-tracks','tabbed-views','2025 — 2026',
    t('什么算是一个能用的世界？','What makes a world useful?'),
    t('左边要检验指令有没有被执行，右边要检验尺寸、承重和装配。为你自己的作品指定一个检验动作。','One image raises a question about following directions, the other about joints and scale. Choose a test for your own work.'),
    t('设计展厅时，试走可以帮助选机位。落地前还要核对尺寸和遮挡。切换到延伸阅读，按想验证的问题查项目。','For a gallery, a walkthrough helps choose viewpoints. Verify clearances and dimensions separately. Choose a project by the question it lets you investigate.'),
    {tabs:[
      {id:'images',label:t('两个检验','Two tests'),type:'exhibits',exhibits:[
        plate('motion-lingbot-5',t('水面回应了黄昏指令吗？','Does the water respond to sunset?'),'Robbyant / Reactor',ling),
        plate('sciarc-3dgan-voxels',t('哪些部分需要实体试做？','Which parts need a physical test?'),team,null,'light')]},
      {id:'tracks',label:t('五条延伸阅读','Five further readings'),type:'tracks',tracks:[
        ['Genie 4','能否随动作改变视听体验？','How does sound respond to action?','https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/'],
        ['Atlas','能否回到同一处空间？','Can you revisit a location?','https://worldlabs.ai/blog/atlas'],
        ['V-JEPA 2','能否预测动作的后果？','Can you predict the effects of a move?','https://ai.meta.com/blog/v-jepa-2-world-model-benchmarks/'],
        ['Cosmos 3','如何用模拟画面训练机器人？','How can simulated scenes help robots learn?','https://nvidianews.nvidia.com/news/nvidia-launches-cosmos-3-the-open-frontier-foundation-model-for-physical-ai'],
        ['Programmable World Model','哪条规则必须写入程序？','Which rules must persist in code?',paper('2609.10540')]
      ].map(([title,zh,en,url],i)=>({tag:'0'+(i+1),title,body:t(zh,en),url}))}
    ]});

  chapter('act5','终幕 · 回到画室','Finale · Back in the studio','画室与讲评','Studio critique');
  page('cai-guo-qiang','gallery-wall','2023 — 2024   ·   cAI™',
    t('蔡国强把自己的档案带回工作台','Cai Guo-Qiang brings his archive back to the studio'),
    t('看同一颗蓝色星球在图像、模型和材料痕迹之间的变化。哪一次改变最难撤销？','Follow the blue planet through an image, a model and a material trace. Which change is hardest to undo?'),
    t('图为 2023 年原稿中的工作过程。蔡工作室用作品与档案构建 cAI。另一个项目是 2024 年 Getty 委约的《WE ARE》，可从项目页继续看现场尺度。','The process images come from the 2023 lecture. The studio drew on Cai’s archive to build cAI. Compare this work with the separate Getty commission WE ARE from 2024.'),
    {exhibits:['sky','model','trace'].map((name,i)=>plate('cai-'+name,[t('图像设想','Image study'),t('实体模型','Model'),t('材料痕迹','Material trace')][i],'Cai Studio · 2023')),
      sources:[link('Cai Studio','https://caiguoqiang.com/archive/'),link('Getty · WE ARE','https://archive.pst.art/en/events/cai')]});

  page('artist-sovereignty','workshop',t('课堂练习   ·   12 分钟','Studio exercise   ·   12 minutes'),
    t('用同一张底图，交两版完全不同的海报','Two posters from one image'),
    t('切换 A、B 两版，拖动红框，改变画幅和文字的位置。并排看，第一眼看到的东西变了吗？','Switch between A and B. Move the red frame, change the format and place the title. Compare what you notice first.'),
    t('2 分钟选一张自己的图或获准使用的图。6 分钟完成两个版式，每次只改一个条件。4 分钟互评，指出一处取舍并交代图源、工具、手工修改和弃稿理由。','Take two minutes to choose your own or a permitted image, six for two layouts and four for critique. Change one variable. Credit sources, tools and hand edits, and explain one rejection.'),
    {exhibit:plate('tower-transfer',t('立面合成','Façade study'),studio)});

  page('staying-active','thesis-cards',t('课后练习','Further practice'),
    t('下次带一张失败的试样来','Bring a failed study to the next critique'),
    t('交一页过程稿，放上原图、保留稿和弃稿。让同学看得出你改变了哪个条件。','Place the source, a selection and a rejection on one sheet. Make the changed variable visible.'),
    t('互评标准是看得见的差异、说得清的取舍和可追溯的材料。涉及肖像或未公开的稿件时，先征得许可再上传。','Evaluate visible differences, reasons for selection and traceable sources. Get permission before uploading portraits or unpublished work.'),
    {cards:[
      {tag:'01',title:t('找一件作品','Start with a work'),body:t('先看全景和观众的位置，再读艺术家的材料说明。','Look at the installation and its audience before reading the material notes.'),links:[link('MoMA',moma),link('Cai Studio','https://caiguoqiang.com/projects/')]},
      {tag:'02',title:t('重做一次试验','Repeat a study'),body:t('固定草图，只改一句描述。把最好和最意外的两张并排。','Keep the sketch and vary one phrase. Pair your favorite result with the surprise.'),links:[link('CompVis',sd),link('ControlNet',control)]},
      {tag:'03',title:t('追到原始出处','Trace the source'),body:t('找出作者的输入、输出和失败样例，标明哪些图是自己做的。','Find the authors’ inputs, outputs and failures. Identify your own contributions.'),links:[link('CVPR','https://cvpr.thecvf.com/'),link('SIGGRAPH','https://www.siggraph.org/'),{label:t('年表','Timeline'),internal:true,id:'timeline-appendix'}]}
    ]});
  page('questions','closing','Q & A',t('你会留下哪一张？','Which image would you keep?'),
    t('选一幅今天的作品，说出一处你宁愿亲手改的细节。','Choose a work from today and name one detail you would revise by hand.'),
    t('回到开头的问题。请每位同学用画面里能指出的一处证据回答。','Return to the opening question. Ask for one piece of visible evidence.'),{background:image('studio-cover')});
  page('timeline-appendix','timeline',t('附录   ·   1989 — 2026','Appendix   ·   1989 — 2026'),
    t('图像、时间与空间的技术年表','A timeline of images, time and space'),
    t('按年份、方向或名称查找项目。打开原文，对照课上见到的输入和结果。','Search by date, field or name. Compare the authors’ examples with the ones you saw in class.'),
    t('原讲稿标签表示有关联的技术，包含引用案例。跨年项目按起始年筛选。','Archive tags include referenced examples. A spanning entry is filtered by its starting year.'));
})();
