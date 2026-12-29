(function () {
  'use strict';

  const ns = 'http://www.w3.org/2000/svg';
  const W = 1720;

  // Short origin → optimization spines drawn in Column 3 beside each problem.
  const evolution = {
    recognition: 'CNN 1989 → AlexNet → VGG → ViT',
    segmentation: 'YOLO 2015 → Mask R-CNN → SAM → SAM 2',
    'image-gen': 'GAN → BigGAN  ·  DDPM → LDM → DiT',
    'image-to-text': 'DeViSE 2013 → CLIP → GPT-4V → GPT-4o',
    'text-to-image': 'VQGAN+CLIP 2021 → DALL·E 2 → SD → 4o Edit',
    control: 'pix2pix/CycleGAN → LoRA → ControlNet',
    'depth-3d': 'SfM/3D-GAN/Depth → NeRF → 3DGS → TripoSR',
    video: 'FlowNet 2015 → Video Style → Sora → Veo',
    world: 'World Models 2018 → Dreamer → Genie → Astra'
  };

  // Use the same slide IDs for the printed page ranges and the interactive jump.
  const pageById = new Map(window.AI_ART_PRESO_DECK.slides.map((s, i) => [s.id, i + 1]));
  const pad = n => String(n).padStart(2, '0');
  function pageLabel(ids) {
    const numbers = ids.map(id => pageById.get(id)).sort((a, b) => a - b);
    if (numbers.some(n => !n)) return '';
    const ranges = [];
    for (let i = 0; i < numbers.length; i++) {
      const start = numbers[i];
      while (numbers[i + 1] === numbers[i] + 1) i++;
      ranges.push(start === numbers[i] ? pad(start) : pad(start) + '–' + pad(numbers[i]));
    }
    return 'P' + ranges.join(',');
  }

  // Give every page in a range a working destination, with the main case first.
  const leaves = [
    { id: 'l-rules', problem: 'recognition', kind: 'obs', slide: 'bricks-vs-seed',
      zh: '手写规则与机器学习', en: 'Rules vs machine learning' },
    { id: 'l-cnn', problem: 'recognition', kind: 'obs', slide: 'cnn-anatomy',
      zh: '卷积明暗差与最大池化', en: 'Conv filters & max pooling' },

    { id: 'l-sam', problem: 'segmentation', kind: 'obs', slide: 'sam',
      zh: 'YOLO 误认飞人 · Mask R-CNN · SAM', en: 'YOLO error · Mask R-CNN · SAM' },

    { id: 'l-xinchang', problem: 'image-gen', kind: 'work', slide: 'huizao-comparison', tab: 'full',
      zh: '绘造社新场古镇 · 卫星迁移', en: 'DAS Xinchang · satellite transfer' },
    { id: 'l-syracuse', problem: 'image-gen', kind: 'obs', slide: 'huizao-comparison', tab: 'syracuse',
      zh: '雪城大学 · 从迁移图到《喵王寺》', en: 'Syracuse · From an image to Meow Temple' },
    { id: 'l-rnn', problem: 'image-gen', kind: 'work', slide: 'sketch-rnn',
      zh: 'Sketch-RNN · 同一起笔画九只鸟', en: 'Sketch-RNN · One line, nine birds' },
    { id: 'l-nst', problem: 'image-gen', kind: 'work', slide: 'sciarc-nst-overview', related: ['facade-study', 'sciarc-nst-triptych'],
      zh: '神经风格迁移 · 立面浮雕', en: 'Neural style transfer · Façade relief' },
    { id: 'l-sr', problem: 'image-gen', kind: 'work', slide: 'super-resolution-studio', related: ['relief-lens'],
      zh: '立面放大 · 超分三法对照', en: 'Façade zoom & 3 SR methods' },
    { id: 'l-gan', problem: 'image-gen', kind: 'obs', slide: 'gan-studio', related: ['deepdream-2015', 'gan-critique', 'unsupervised'],
      zh: 'DeepDream · GAN 评图与数字 · Refik Anadol', en: 'DeepDream · GAN critique & digits · Refik Anadol' },
    { id: 'l-breeder', problem: 'image-gen', kind: 'work', slide: 'biggan-morph',
      zh: 'BigGAN 显存与 GANbreeder 像素流动', en: 'BigGAN memory & GANbreeder pixel flow' },
    { id: 'l-ebm', problem: 'image-gen', kind: 'obs', slide: 'energy-model',
      zh: 'EBM 采样 · 扩散去噪 · 木构十图', en: 'EBM · Diffusion · Timber studies' },

    { id: 'l-cai', problem: 'image-gen', kind: 'obs', slide: 'cai-guo-qiang',
      zh: '蔡国强与 cAI · 八步创作过程', en: 'Cai Guo-Qiang · cAI in eight steps' },

    { id: 'l-clip', problem: 'image-to-text', kind: 'obs', slide: 'vqgan-clip-venice',
      zh: 'CLIP 怎样给图文匹配打分', en: 'CLIP image–text scoring' },
    { id: 'l-vlm', problem: 'image-to-text', kind: 'obs', slide: 'astra-blender',
      zh: 'VLM 看渲染图审阅反馈', en: 'VLM render review feedback' },

    { id: 'l-banana', problem: 'text-to-image', kind: 'work', slide: 'vqgan-clip-venice',
      zh: '香蕉与博物馆 (VQGAN + CLIP)', en: 'Banana & museum (VQGAN + CLIP)' },
    { id: 'l-timber', problem: 'text-to-image', kind: 'work', slide: 'latent-diffusion', related: ['carved-rooms'],
      zh: '香蕉与博物馆 · 枇杷树 · 木雕卧室', en: 'Banana · Loquat · Carved rooms' },
    { id: 'l-garden', problem: 'text-to-image', kind: 'work', slide: 'blocks',
      zh: 'DALL·E 2 庭院扩图 · 木块', en: 'DALL·E 2 garden outpaint & blocks' },

    { id: 'l-cycle', problem: 'control', kind: 'obs', slide: 'cyclegan-studios', related: ['cyclegan-kinch'],
      zh: 'CycleGAN 往返 · 博斯荒漠', en: 'CycleGAN loop · Bosch desert' },
    { id: 'l-ctrl', problem: 'control', kind: 'work', slide: 'controlnet', related: ['stable-diffusion'],
      zh: '木盒图生图 · 图书馆 ControlNet', en: 'Cube img2img · Library ControlNet' },
    { id: 'l-lora', problem: 'control', kind: 'work', slide: 'lora-studio', related: ['multimodal-web'],
      zh: '绘造社 LoRA · 四种引导演变', en: 'DAS LoRA · 4 guidance modes' },

    { id: 'l-paths', problem: 'control', kind: 'obs', slide: 'multimodal-paths',
      zh: '多模态转换 · 文字、图像与模型', en: 'Multimodal workflows · Text to 3D' },

    { id: 'l-tower', problem: 'depth-3d', kind: 'work', slide: '3dgan-tower', related: ['3dgan-fabrication'],
      zh: '3D GAN 棋马 · 骑士木块雕塑', en: '3D GAN knight · Wood sculpture' },
    { id: 'l-depth', problem: 'depth-3d', kind: 'work', slide: 'depth-human-vs-ai', related: ['cave-views', 'depth-cave-and-print'],
      zh: '汉堡/洞窟深度 · ZBrush · UE4', en: 'Burger/cave depth · ZBrush · UE4' },
    { id: 'l-3dgs', problem: 'depth-3d', kind: 'work', slide: 'splat', related: ['photogrammetry-limit', 'capture-views', 'three-gen-3d'],
      zh: '视差/NeRF · 移动的猫 3DGS 失败', en: 'Parallax/NeRF · Moving cat 3DGS' },
    { id: 'l-tripo', problem: 'depth-3d', kind: 'work', slide: 'feedforward-3d',
      zh: '绘造社插画 → Tripo 单图三维', en: 'DAS drawing → Tripo 3D' },

    { id: 'l-hall', problem: 'video', kind: 'work', slide: 'deep-hallucination-video', related: ['aerial', 'hall-frames'],
      zh: '航拍迁移 · Deep Hallucination 光流', en: 'Aerial · Deep Hallucination flow' },
    { id: 'l-veo', problem: 'video', kind: 'work', slide: 'sora', tab: 'work',
      zh: 'Sora 木雕 · 海螺 · Veo 建筑', en: 'Sora · Hailuo · Veo architecture' },
    { id: 'l-tokyo', problem: 'video', kind: 'obs', slide: 'sora', tab: 'film', related: ['masterpiece'],
      zh: '《Masterpiece》转场 · 东京街景遮挡与切镜', en: 'Masterpiece transitions · Tokyo Walk occlusions & cuts' },

    { id: 'l-traffic', problem: 'world', kind: 'work', slide: 'deep-traffic',
      zh: 'DeepTraffic · 学习在车流中变道', en: 'DeepTraffic · Learning to change lanes' },
    { id: 'l-genie', problem: 'world', kind: 'obs', slide: 'world-model-def',
      zh: 'Genie 3 刷墙：转身回看记忆', en: 'Genie 3 paint: turn-back memory' },
    { id: 'l-maze', problem: 'world', kind: 'work', slide: 'lingbot', related: ['world-model-tracks'],
      zh: 'Fashion Maze · HappyOyster · Genie 4', en: 'Fashion Maze · HappyOyster · Genie 4' },
    { id: 'l-astra', problem: 'world', kind: 'obs', slide: 'astra-blender',
      zh: 'GPT-6 Astra + Blender 代码闭环', en: 'Astra + Blender code loop' }
  ].map(({ related = [], ...leaf }) => ({
    ...leaf, related,
    pages: pageLabel([leaf.slide, ...related])
  }));

  const domainMeta = {
    '2d': { zh: ['二维像素', '看懂·切分·生成'], en: ['2D Pixels', 'See · Seg · Make'] },
    language: { zh: ['语言与控制', '图文互通·定制'], en: ['Language & Ctrl', 'Text · Layout'] },
    spatiotemporal: { zh: ['三维·时间·世界', '依赖多图一致性'], en: ['3D · Time · World', 'Consistency'] }
  };

  function compactYear(raw) {
    return raw.replace(/\s*\/\s*/g, '/').replace('/2016/', '/16/').replace('/2018', '/18').replace('/2012', '/12').replace('/2021', '/21');
  }

  // Language and reading-mode changes rebuild the map. Keep its filter for this deck session.
  let selectedKind = null;
  function mount(body, en, opts) {
    const lang = en ? 'en' : 'zh';
    const t = (zh, eng) => en ? eng : zh;
    const { slides, timeline } = opts;
    const problems = timeline.problems;
    const groups = timeline.problemGroups;
    const domainOf = new Map(problems.map(p => [p.id, p.group]));
    const kindLabels = {work:t('工作室作品', 'Studio work'),obs:t('课堂观察', 'Observation')};
    const slideById = new Map(slides.map((s, idx) => [s.id, { s, idx }]));
    const html = (tag, cls, text, parent) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      if (parent) parent.append(e);
      return e;
    };
    const draw = (tag, attrs, parent, text) => {
      const e = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (text) e.textContent = text;
      parent.append(e);
      return e;
    };

    // Assign Y positions left-to-right from the ordered leaves.
    const leafY = new Map();
    const step = 24;
    let y = 42;
    let bandY;
    for (const g of groups) {
      if (g.consistency) {
        bandY = y;
        y += 42;
      }
      const gProblems = problems.filter(p => p.group === g.id);
      for (const p of gProblems) {
        for (const leaf of leaves.filter(l => l.problem === p.id)) {
          leafY.set(leaf.id, y);
          y += step;
        }
      }
      y += 8;
    }
    const H = y;
    const problemY = new Map();
    for (const p of problems) {
      const ys = leaves.filter(l => l.problem === p.id).map(l => leafY.get(l.id));
      problemY.set(p.id, (ys[0] + ys[ys.length - 1]) / 2);
    }
    const domainY = new Map();
    for (const g of groups) {
      const ys = problems.filter(p => p.group === g.id).map(p => problemY.get(p.id));
      domainY.set(g.id, (ys[0] + ys[ys.length - 1]) / 2);
    }

    const wrap = html('div', 'pm-tree', '', body);
    const bar = html('div', 'pm-bar', '', wrap);
    const reset = html('button', 'pm-reset', t('全部路线', 'All paths'), bar);
    reset.type = 'button';
    const legend = html('div', 'pm-key', '', bar);
    legend.setAttribute('role', 'group');
    legend.setAttribute('aria-label', t('按案例类型高亮', 'Highlight by case type'));
    for (const [kind, label] of Object.entries(kindLabels)) {
      const button = html('button', 'pm-key-' + kind, label, legend);
      button.type = 'button';
      button.dataset.kind = kind;
      button.addEventListener('click', () => toggleKind(kind));
    }
    const detail = html('div', 'pm-detail', '', bar);
    detail.setAttribute('aria-live', 'polite');
    const actions = html('div', 'pm-actions', '', bar);
    actions.hidden = true;

    const hintText = window.AI_ART_PRESO_DECK?.ui?.[lang]?.swipeHint || t('← 左右滑动查看完整图谱 →', '← Swipe sideways to view full chart →');
    const swipeHint = html('p', 'chart-swipe-hint', hintText, wrap);
    swipeHint.setAttribute('aria-hidden', 'true');
    const view = html('div', 'pm-view', '', wrap);
    const svg = draw('svg', {
      viewBox: `0 0 ${W} ${H}`,
      role: 'group',
      'aria-label': t('从左向右展开的问题与作品树图', 'Left-to-right tree diagram of problems, studio works and observations')
    }, view);

    // Consistency band behind Group 3 (3D, Video, World).
    const band = draw('g', { class: 'pm-band', 'aria-hidden': true }, svg);
    draw('rect', { x: 8, y: bandY, width: 1704, height: H - bandY - 8, rx: 4, class: 'pm-band-bg' }, band);
    draw('rect', { x: 8, y: bandY, width: 5, height: H - bandY - 8, class: 'pm-band-bar' }, band);
    draw('text', { x: 278, y: bandY + 21, class: 'pm-band-title' }, band,
      t('共同瓶颈：多图与时空一致性（不变性与等变性）', 'Shared bottleneck: Multi-view & spatio-temporal invariance & equivariance'));

    // Column headers (top baseline y = 18).
    const headers = draw('g', { 'aria-hidden': true }, svg);
    draw('text', { x: 48, y: 18, class: 'pm-col-head' }, headers, t('问题域', 'DOMAINS'));
    draw('text', { x: 278, y: 18, class: 'pm-col-head' }, headers, t('九大核心问题（提出年份）', 'NINE PROBLEMS (POSED)'));
    draw('text', { x: 610, y: 18, class: 'pm-col-head' }, headers, t('破题 → 优化演进', 'ORIGIN → OPTIMIZATION'));
    draw('text', { x: 1044, y: 18, class: 'pm-col-head' }, headers, t('工作室作品 ■ 与课堂观察 ○', 'WORKS ■ & OBSERVATIONS ○'));

    // Vertical root spine connecting the three domain groups.
    const edgesLayer = draw('g', { 'aria-hidden': true }, svg);
    const yTop = domainY.get('2d');
    const yBot = domainY.get('spatiotemporal');
    draw('path', { d: `M16 ${yTop}V${yBot}`, class: 'pm-trunk' }, edgesLayer);

    const domEdges = new Map();
    const probEdges = new Map();
    const leafEdges = new Map();

    for (const g of groups) {
      const gy = domainY.get(g.id);
      const stub = draw('path', { d: `M16 ${gy}H27`, class: 'pm-edge pm-dom-edge', 'data-domain': g.id }, edgesLayer);
      domEdges.set(g.id, stub);
      for (const p of problems.filter(item => item.group === g.id)) {
        const py = problemY.get(p.id);
        const tone = `var(--lane-${p.lane})`;
        const dp = draw('path', {
          d: `M212 ${gy} C238 ${gy} 234 ${py} 254 ${py}`,
          class: 'pm-edge pm-prob-edge',
          'data-domain': g.id,
          'data-problem': p.id
        }, edgesLayer);
        dp.style.color = tone;
        // Horizontal spine across Column 2 → Column 3.
        const bridge = draw('line', {
          x1: 566, y1: py, x2: 600, y2: py,
          class: 'pm-edge pm-spine-edge',
          'data-domain': g.id,
          'data-problem': p.id
        }, edgesLayer);
        bridge.style.color = tone;
        probEdges.set(p.id, [dp, bridge]);

        for (const leaf of leaves.filter(l => l.problem === p.id)) {
          const ly = leafY.get(leaf.id);
          const le = draw('path', {
            d: `M974 ${py} C998 ${py} 996 ${ly} 1020 ${ly}`,
            class: 'pm-edge pm-leaf-edge',
            'data-domain': g.id,
            'data-problem': p.id,
            'data-leaf': leaf.id
          }, edgesLayer);
          le.style.color = tone;
          leafEdges.set(leaf.id, le);
        }
      }
    }

    // Column 3 evolution spine labels.
    const evoLayer = draw('g', { 'aria-hidden': true }, svg);
    const evoEls = new Map();
    for (const p of problems) {
      const py = problemY.get(p.id);
      const txt = draw('text', { x: 610, y: py + 5, class: 'pm-evo', 'data-problem': p.id }, evoLayer, evolution[p.id]);
      evoEls.set(p.id, txt);
    }

    // Interactive nodes.
    const nodeLayer = draw('g', {}, svg);
    const domainEls = new Map();
    const problemEls = new Map();
    const leafEls = new Map();

    const makeInteractive = (g, onPick) => {
      g.addEventListener('click', onPick);
      g.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onPick();
        }
      });
    };

    for (const gObj of groups) {
      const gy = domainY.get(gObj.id);
      const [l1, l2] = domainMeta[gObj.id][lang];
      const g = draw('g', {
        class: 'pm-node pm-domain' + (gObj.consistency ? ' is-consistency' : ''),
        role: 'button',
        tabindex: 0,
        'data-domain': gObj.id,
        'aria-pressed': 'false',
        'aria-label': gObj[lang]
      }, nodeLayer);
      draw('circle', { cx: 34, cy: gy, r: 7, class: 'pm-dom-dot' }, g);
      draw('text', { x: 48, y: gy - 3, class: 'pm-dom-title' }, g, l1);
      draw('text', { x: 48, y: gy + 15, class: 'pm-dom-sub' }, g, l2);
      draw('rect', { x: 22, y: gy - 24, width: 186, height: 48, rx: 4, class: 'pm-hit' }, g);
      makeInteractive(g, () => selectDomain(selectedDomain === gObj.id ? null : gObj.id));
      domainEls.set(gObj.id, g);
    }

    for (const p of problems) {
      const py = problemY.get(p.id);
      const idx = problems.indexOf(p) + 1;
      const tone = `var(--lane-${p.lane})`;
      const label = `${pad(idx)} ${p[lang].short} (${compactYear(p.posedYear)})`;
      const g = draw('g', {
        class: 'pm-node pm-problem',
        role: 'button',
        tabindex: 0,
        'data-problem': p.id,
        'aria-pressed': 'false',
        'aria-label': `${pad(idx)} ${p[lang].short} · ${p.posedYear}。${p[lang].question}`
      }, nodeLayer);
      g.style.setProperty('--tone', tone);
      draw('circle', { cx: 262, cy: py, r: 8, class: 'pm-ring' }, g);
      draw('circle', { cx: 262, cy: py, r: 3.4, class: 'pm-core' }, g);
      draw('text', { x: 278, y: py + 5.5, class: 'pm-prob-label' }, g, label);
      draw('rect', { x: 250, y: py - 14, width: 316, height: 28, rx: 4, class: 'pm-hit' }, g);
      makeInteractive(g, () => selectProblem(selectedProblem === p.id ? null : p.id));
      problemEls.set(p.id, g);
    }

    for (const leaf of leaves) {
      const ly = leafY.get(leaf.id);
      const p = problems.find(item => item.id === leaf.problem);
      const tone = `var(--lane-${p.lane})`;
      const kindLabel = kindLabels[leaf.kind];
      const g = draw('g', {
        class: 'pm-node pm-leaf pm-leaf-' + leaf.kind,
        role: 'button',
        tabindex: 0,
        'data-leaf': leaf.id,
        'data-kind': leaf.kind,
        'data-slide': leaf.slide,
        'data-problem': leaf.problem,
        'aria-pressed': 'false',
        'aria-label': `${leaf.pages} ${leaf[lang]} · ${kindLabel}`
      }, nodeLayer);
      g.style.setProperty('--tone', tone);
      if (leaf.kind === 'work') {
        draw('polygon', {
          points: `${1028 - 5.2},${ly - 5.2} ${1028 + 5.2},${ly - 5.2} ${1028 + 5.2},${ly + 5.2} ${1028 - 5.2},${ly + 5.2}`,
          class: 'pm-diamond pm-square'
        }, g);
      } else {
        draw('circle', { cx: 1028, cy: ly, r: 5.5, class: 'pm-obs-dot' }, g);
      }
      const text = draw('text', { x: 1044, y: ly + 5, class: 'pm-leaf-label' }, g);
      draw('tspan', { class: 'pm-leaf-page' }, text, leaf.pages + ' ');
      text.append(document.createTextNode(leaf[lang]));
      draw('rect', { x: 1018, y: ly - step / 2, width: 690, height: step, rx: 4, class: 'pm-hit' }, g);
      makeInteractive(g, () => selectLeaf(selectedLeaf === leaf.id ? null : leaf.id));
      leafEls.set(leaf.id, g);
    }

    let selectedDomain = null;
    let selectedProblem = null;
    let selectedLeaf = null;

    function matchesBranch(leaf) {
      return (!selectedDomain || domainOf.get(leaf.problem) === selectedDomain) &&
        (!selectedProblem || leaf.problem === selectedProblem) &&
        (!selectedLeaf || leaf.id === selectedLeaf);
    }

    function applyHighlight() {
      const branch = leaves.filter(matchesBranch);
      // A dimmed node remains selectable. Never leave an empty tree if the
      // requested branch has no examples of the previous kind.
      if (selectedKind && !branch.some(l => l.kind === selectedKind)) selectedKind = null;
      const kept = selectedKind ? branch.filter(l => l.kind === selectedKind) : branch;
      const keepLeaves = new Set(kept.map(l => l.id));
      const keepProblems = new Set(kept.map(l => l.problem));
      const keepDomains = new Set(kept.map(l => domainOf.get(l.problem)));
      const picked = !!(selectedDomain || selectedProblem || selectedLeaf || selectedKind);
      wrap.classList.toggle('picked', picked);
      wrap.classList.toggle('filtered', !!selectedKind);
      for (const button of legend.children) {
        button.setAttribute('aria-pressed', String(button.dataset.kind === selectedKind));
      }
      actions.hidden = !selectedLeaf && !selectedProblem;
      reset.setAttribute('aria-pressed', String(!picked));
      domainEls.forEach((el, id) => {
        el.setAttribute('aria-pressed', String(id === selectedDomain));
        el.classList.toggle('faint', picked && !keepDomains.has(id));
      });
      problemEls.forEach((el, id) => {
        el.setAttribute('aria-pressed', String(id === selectedProblem));
        el.classList.toggle('faint', picked && !keepProblems.has(id));
      });
      evoEls.forEach((el, id) => el.classList.toggle('faint', picked && !keepProblems.has(id)));
      leafEls.forEach((el, id) => {
        el.setAttribute('aria-pressed', String(id === selectedLeaf));
        el.classList.toggle('faint', picked && !keepLeaves.has(id));
      });
      domEdges.forEach((el, id) => {
        el.classList.toggle('faint', picked && !keepDomains.has(id));
        el.classList.toggle('active', picked && keepDomains.has(id));
      });
      probEdges.forEach((pair, id) => pair.forEach(el => {
        el.classList.toggle('faint', picked && !keepProblems.has(id));
        el.classList.toggle('active', picked && keepProblems.has(id));
      }));
      leafEdges.forEach((el, id) => {
        el.classList.toggle('faint', picked && !keepLeaves.has(id));
        el.classList.toggle('active', picked && keepLeaves.has(id));
      });
      band.classList.toggle('faint', picked && !keepDomains.has('spatiotemporal'));
      return {count: keepLeaves.size, problems: keepProblems.size};
    }

    function actionBtn(label, onClick) {
      const b = html('button', 'ctrl-btn pm-action', label, actions);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    }

    function toggleKind(kind) {
      selectedKind = selectedKind === kind ? null : kind;
      // Narrow a selected branch if possible. From an individual case or
      // an incompatible branch, the button opens the whole category.
      if (!selectedKind || leaves.some(l => l.kind === selectedKind && matchesBranch(l))) {
        if (selectedDomain) return selectDomain(selectedDomain);
        if (selectedProblem) return selectProblem(selectedProblem);
      }
      showOverview();
    }

    function selectAll() {
      selectedKind = null;
      showOverview();
    }

    function showOverview() {
      selectedDomain = null;
      selectedProblem = null;
      selectedLeaf = null;
      if (opts.onSelectProblem) opts.onSelectProblem(null);
      const shown = applyHighlight();
      detail.replaceChildren();
      if (selectedKind) {
        html('strong', '', kindLabels[selectedKind], detail);
        detail.append(document.createTextNode(t(
          `${shown.count} 个案例，涉及 ${shown.problems} 个问题`,
          `${shown.count} cases across ${shown.problems} problems`
        )));
      } else {
        detail.textContent = t('点选问题查看分支，点选案例打开对应页', 'Select a problem to trace its branch or a case to open its slide');
      }
      actions.replaceChildren();
    }

    function selectDomain(id) {
      if (!id) return showOverview();
      selectedDomain = id;
      selectedProblem = null;
      selectedLeaf = null;
      if (opts.onSelectProblem) opts.onSelectProblem(null);
      const shown = applyHighlight();
      const gObj = groups.find(g => g.id === id);
      detail.replaceChildren();
      html('strong', '', gObj[lang], detail);
      detail.append(document.createTextNode(t(
        `${shown.problems} 个核心问题，${shown.count} 个案例`,
        `${shown.problems} core problems, ${shown.count} cases`
      )));
      actions.replaceChildren();
    }

    function selectProblem(id) {
      if (!id) return showOverview();
      const p = problems.find(item => item.id === id);
      if (!p) return selectAll();
      selectedDomain = null;
      selectedProblem = id;
      selectedLeaf = null;
      if (opts.onSelectProblem) opts.onSelectProblem(id);
      applyHighlight();
      detail.replaceChildren();
      html('strong', '', `${p.posedYear} · ${p[lang].short}`, detail);
      detail.append(document.createTextNode(
        p[lang].question + (p.consistency ? ' · ' + p[lang].consistencyNote : ' · ' + p[lang].evolution)
      ));
      const total = timeline.nodes.filter(n => n.problem === id).length;
      actions.replaceChildren();
      actionBtn(t('在技术谱系查看 →', 'Highlight in lineage →'), () => opts.onOpenLineage(id));
      actionBtn(t(`在年表筛选 (${total}) →`, `Filter timeline (${total}) →`), () => opts.onOpenTimeline(id));
    }

    function selectLeaf(id) {
      if (!id) return showOverview();
      const leaf = leaves.find(l => l.id === id);
      if (!leaf) return selectAll();
      const p = problems.find(item => item.id === leaf.problem);
      const target = slideById.get(leaf.slide);
      selectedDomain = null;
      selectedProblem = null;
      selectedLeaf = id;
      if (opts.onSelectProblem) opts.onSelectProblem(p.id);
      applyHighlight();
      detail.replaceChildren();
      html('strong', '', `${leaf.pages} · ${leaf[lang]}`, detail);
      html('span', 'pm-kind-tag', kindLabels[leaf.kind], detail);
      const tab = leaf.tab && target?.s[lang].tabs?.find(item => item.id === leaf.tab);
      const note = tab?.processSteps?.map(([title]) => title).join(' → ') || target?.s[lang].problemNote || p[lang].question;
      detail.append(document.createTextNode(note));
      actions.replaceChildren();
      if (target) {
        const pCode = 'P' + pad(target.idx + 1);
        actionBtn(t(`打开 ${pCode} →`, `Open ${pCode} →`), () => opts.onGoSlide(target.idx,leaf.tab)).title = tab?.label || target.s[lang].title;
        for (const id of leaf.related) {
          const other = slideById.get(id);
          const code = 'P' + pad(other.idx + 1);
          const btn = actionBtn(code, () => opts.onGoSlide(other.idx));
          btn.title = other.s[lang].title;
          btn.setAttribute('aria-label', code + ' · ' + btn.title);
          btn.dataset.page = String(other.idx + 1);
        }
      }
      actionBtn(t('在技术谱系查看 →', 'Highlight in lineage →'), () => opts.onOpenLineage(p.id));
    }

    reset.onclick = selectAll;
    wrap.addEventListener('keydown', e => {
      if (e.key === 'Escape' && (selectedDomain || selectedProblem || selectedLeaf || selectedKind)) {
        e.stopPropagation();
        selectAll();
      }
    });

    if (opts.activeProblem && problems.some(p => p.id === opts.activeProblem)) {
      selectProblem(opts.activeProblem);
    } else {
      showOverview();
    }

    return { select(id) { selectedKind = null; selectProblem(id); }, selectAll, selectLeaf };
  }

  window.AI_ART_PROBLEMS = { mount, leaves };
})();
