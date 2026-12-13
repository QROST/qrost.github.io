(function () {
  'use strict';

  var STORAGE_LANG = 'qrost-ai-art-preso-lang';
  var STORAGE_THEME = 'qrost-ai-art-preso-theme';
  var STORAGE_VIEW = 'qrost-ai-art-preso-view';
  var STORAGE_NOTES = 'qrost-ai-art-preso-notes';
  var EMPTY_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  var deckData = window.AI_ART_PRESO_DECK;
  var diagrams = window.AI_ART_PRESO_DIAGRAMS || {};
  var timelineData = window.AI_ART_PRESO_TIMELINE || { lanes: [], nodes: [] };
  if (!deckData || !Array.isArray(deckData.slides) || !deckData.slides.length) {
    return;
  }

  var stage = document.getElementById('deck-stage');
  var announcer = document.getElementById('deck-announcer');
  var prevBtn = document.getElementById('prev-slide');
  var nextBtn = document.getElementById('next-slide');
  var counterEl = document.getElementById('slide-counter');
  var progressEl = document.getElementById('deck-progress');
  var dotsEl = document.getElementById('slide-dots');
  var modeBtn = document.getElementById('mode-toggle');
  var notesBtn = document.getElementById('notes-toggle');
  var outlineBtn = document.getElementById('outline-toggle');
  var fullscreenBtn = document.getElementById('fullscreen-toggle');
  var printBtn = document.getElementById('print-btn');
  var langBtn = document.getElementById('lang-toggle');
  var themeBtn = document.getElementById('theme-toggle');

  var outlineDialog = document.getElementById('outline-dialog');
  var outlineBody = document.getElementById('outline-body');
  var outlineTitle = document.getElementById('outline-title');
  var outlineCloseBtn = document.getElementById('outline-close');

  var lightboxDialog = document.getElementById('lightbox-dialog');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxCloseBtn = document.getElementById('lightbox-close');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxMeta = document.getElementById('lightbox-meta');
  var lightboxSource = document.getElementById('lightbox-source');

  var colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var activeDiffusionTimer = 0;

  function cancelDiffusionAnimation() {
    if (activeDiffusionTimer) {
      clearInterval(activeDiffusionTimer);
      activeDiffusionTimer = 0;
    }
  }

  var state = {
    lang: readStorage(STORAGE_LANG) === 'en' ? 'en' : 'zh',
    view: readStorage(STORAGE_VIEW) === 'scroll' ? 'scroll' : 'deck',
    notes: readStorage(STORAGE_NOTES) === 'true',
    index: parseHashIndex(),
    era: '2026',
    triptychCase: 'opera',
    tabs: {},
    srMode: 'curtain',
    srCurtain: 50,
    diffusionNoise: 40,
    steps: { 'gan-critique': 1, 'cyclegan-studios': 1 },
    tlLane: 'all',
    tlEra: 'all',
    tlStudio: false,
    tlQuery: ''
  };

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }

  function writeStorage(key, value) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function parseHashIndex() {
    var match = /^#s(\d+)$/i.exec(window.location.hash || '');
    if (!match) return 0;
    var num = parseInt(match[1], 10) - 1;
    if (Number.isNaN(num) || num < 0) return 0;
    return Math.min(num, deckData.slides.length - 1);
  }

  function systemTheme() {
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function storedTheme() {
    var val = readStorage(STORAGE_THEME);
    return val === 'light' || val === 'dark' ? val : null;
  }

  function effectiveTheme() {
    return storedTheme() || systemTheme();
  }

  function applyTheme() {
    var override = storedTheme();
    if (colorSchemeMeta) colorSchemeMeta.setAttribute('content', override || 'light dark');
    if (override) document.documentElement.dataset.theme = override;
    else delete document.documentElement.dataset.theme;
    updateThemeButtonLabel();
  }

  function updateThemeButtonLabel() {
    if (!themeBtn) return;
    var isDark = effectiveTheme() === 'dark';
    var label = state.lang === 'en'
      ? (isDark ? 'Switch to light mode' : 'Switch to dark mode')
      : (isDark ? '切换浅色模式' : '切换深色模式');
    themeBtn.setAttribute('aria-label', label);
    themeBtn.setAttribute('title', label);
    themeBtn.setAttribute('aria-pressed', String(isDark));
  }

  function toggleTheme() {
    var target = effectiveTheme() === 'dark' ? 'light' : 'dark';
    writeStorage(STORAGE_THEME, target === systemTheme() ? null : target);
    applyTheme();
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function renderSvgInto(container, diagramId, arg) {
    var builder = diagrams[diagramId];
    if (typeof builder !== 'function') return;
    var doc = new DOMParser().parseFromString(builder(state.lang, arg), 'image/svg+xml');
    var parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      if (window.console && typeof console.error === 'function') {
        console.error('SVG parse error for', diagramId, parseErr.textContent);
      }
      return;
    }
    var svg = doc.documentElement;
    if (svg && svg.nodeName.toLowerCase() === 'svg') {
      container.appendChild(document.importNode(svg, true));
    }
  }

  function openLightbox(exhibit, resolvedSrc) {
    if (!lightboxDialog || !lightboxImg) return;
    var ui = deckData.ui[state.lang];
    lightboxTitle.textContent = exhibit.title || '';
    lightboxImg.classList.toggle('is-light-mat', exhibit.mat === 'light');
    lightboxImg.src = resolvedSrc;
    lightboxImg.alt = exhibit.title || '';
    lightboxMeta.textContent = exhibit.meta || '';
    if (exhibit.sourceUrl) {
      lightboxSource.href = exhibit.sourceUrl;
      lightboxSource.textContent = ui.sourceLinkLabel + ' ↗';
      lightboxSource.hidden = false;
    } else {
      lightboxSource.hidden = true;
    }
    lightboxDialog.showModal();
  }

  function buildExhibitCard(exhibit, extraClass) {
    var ui = deckData.ui[state.lang];
    var classes = 'exhibit-card' + (extraClass ? ' ' + extraClass : '') + (exhibit.mat === 'light' ? ' is-light-mat' : '');
    var fig = el('figure', classes);
    var imgSrc = exhibit.src;

    if (imgSrc) {
      var btn = el('button', 'exhibit-zoom-btn');
      btn.type = 'button';
      btn.setAttribute('aria-label', (exhibit.title || '') + ' — ' + ui.zoomHint);

      var img = document.createElement('img');
      img.src = imgSrc;
      img.alt = exhibit.title || '';
      img.decoding = 'async';
      if (state.view === 'scroll') img.loading = 'lazy';

      img.addEventListener('error', function () {
        var fallback = el('div', 'media-fallback-card');
        fallback.appendChild(el('span', 'media-fallback-title', exhibit.meta || 'EXTERNAL MEDIA'));
        fallback.appendChild(el('p', 'media-fallback-desc', exhibit.title || ''));
        btn.replaceWith(fallback);
      });

      btn.appendChild(img);
      btn.appendChild(el('span', 'zoom-hint', ui.zoomHint));
      btn.addEventListener('click', function () {
        openLightbox(Object.assign({},exhibit,{title:img.alt}), img.src);
      });
      fig.appendChild(btn);
    }

    var placard = el('figcaption', 'placard');
    placard.appendChild(el('span', 'placard-title', exhibit.title || ''));
    if (exhibit.meta) placard.appendChild(el('span', 'placard-meta', exhibit.meta));
    if (exhibit.sourceUrl) {
      var a = el('a', 'source-link', ui.sourceLinkLabel + ' ↗');
      a.href = exhibit.sourceUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      placard.appendChild(a);
    }
    fig.appendChild(placard);
    return fig;
  }

  function renderTimelineSection(container) {
    var ui = deckData.ui[state.lang];
    var laneMap = {};
    timelineData.lanes.forEach(function (l) { laneMap[l.id] = l; });

    var toolbar = el('div', 'tl-toolbar');
    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.placeholder = ui.tlSearchPlaceholder;
    searchInput.setAttribute('aria-label', ui.tlSearchPlaceholder);
    searchInput.value = state.tlQuery;

    var laneSelect = document.createElement('select');
    laneSelect.setAttribute('aria-label', ui.tlAllLanes);
    var allLaneOpt = el('option', '', ui.tlAllLanes);
    allLaneOpt.value = 'all';
    laneSelect.appendChild(allLaneOpt);
    timelineData.lanes.forEach(function (l) {
      var opt = el('option', '', state.lang === 'en' ? l.en : l.zh);
      opt.value = l.id;
      laneSelect.appendChild(opt);
    });
    laneSelect.value = state.tlLane;

    var eraSelect = document.createElement('select');
    eraSelect.setAttribute('aria-label', ui.tlAllEras);
    [
      { v: 'all', l: ui.tlAllEras },
      { v: 'pre2015', l: '1989–2014' },
      { v: '2015-2019', l: '2015–2019' },
      { v: '2020-2023', l: '2020–2023' },
      { v: '2024-2026', l: '2024–2026' }
    ].forEach(function (item) {
      var opt = el('option', '', item.l);
      opt.value = item.v;
      eraSelect.appendChild(opt);
    });
    eraSelect.value = state.tlEra;

    var studioBtn = el('button', 'ctrl-btn', ui.tlStudioOnly);
    studioBtn.type = 'button';
    studioBtn.setAttribute('aria-pressed', String(state.tlStudio));

    var resetBtn = el('button', 'ctrl-btn', ui.tlReset);
    resetBtn.type = 'button';

    var countEl = el('span', 'tl-count');
    toolbar.appendChild(searchInput);
    toolbar.appendChild(laneSelect);
    toolbar.appendChild(eraSelect);
    toolbar.appendChild(studioBtn);
    toolbar.appendChild(resetBtn);
    toolbar.appendChild(countEl);

    var list = el('ul', 'tl-list');
    var emptyMsg = el('p', 'slide-lead', ui.tlEmpty);
    emptyMsg.hidden = true;

    function updateList() {
      var q = state.tlQuery.trim().toLowerCase();
      var matches = timelineData.nodes.filter(function (n) {
        if (state.tlLane !== 'all' && n.lane !== state.tlLane) return false;
        if (state.tlStudio && !n.studioWork) return false;
        if (state.tlEra === 'pre2015' && n.year >= 2015) return false;
        if (state.tlEra === '2015-2019' && (n.year < 2015 || n.year > 2019)) return false;
        if (state.tlEra === '2020-2023' && (n.year < 2020 || n.year > 2023)) return false;
        if (state.tlEra === '2024-2026' && n.year < 2024) return false;
        if (q) {
          var c = n[state.lang];
          var hay = (c.name + ' ' + c.summary + ' ' + c.delta + ' ' + n.org + ' ' + n.date).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      countEl.textContent = ui.tlCountPrefix + matches.length + ui.tlCountMid + timelineData.nodes.length + ui.tlCountSuffix;
      list.replaceChildren();
      emptyMsg.hidden = matches.length > 0;

      matches.forEach(function (n) {
        var lane = laneMap[n.lane] || { color: 'var(--accent)', zh: n.lane, en: n.lane };
        var copy = n[state.lang];
        var li = el('li', 'tl-node');
        li.style.setProperty('--node-color', lane.color);

        var metaCol = el('div', 'tl-node-meta');
        metaCol.appendChild(el('span', 'tl-tag', n.date + ' · ' + (state.lang === 'en' ? lane.en : lane.zh)));
        metaCol.appendChild(el('h3', '', copy.name));
        metaCol.appendChild(el('span', 'tl-org', n.org));
        if (n.studioWork || n.key) {
          var badges = el('div', 'tl-badges');
          if (n.studioWork) badges.appendChild(el('span', 'tl-badge is-studio', ui.tlStudioBadge));
          if (n.key) badges.appendChild(el('span', 'tl-badge', ui.tlKeyBadge));
          metaCol.appendChild(badges);
        }

        var bodyCol = el('div', 'tl-node-body');
        bodyCol.appendChild(el('p', '', copy.summary));
        bodyCol.appendChild(el('p', 'tl-delta', copy.delta));
        if (n.url) {
          var a = el('a', 'source-link', ui.sourceLinkLabel + ' ↗');
          a.href = n.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          bodyCol.appendChild(a);
          (n.sources || []).forEach(function (s) { bodyCol.append(' ', sourceLink(s.label,s.url)); });
        }

        li.appendChild(metaCol);
        li.appendChild(bodyCol);
        list.appendChild(li);
      });
    }

    searchInput.addEventListener('input', function () { state.tlQuery = searchInput.value; updateList(); });
    laneSelect.addEventListener('change', function () { state.tlLane = laneSelect.value; updateList(); });
    eraSelect.addEventListener('change', function () { state.tlEra = eraSelect.value; updateList(); });
    studioBtn.addEventListener('click', function () {
      state.tlStudio = !state.tlStudio;
      studioBtn.setAttribute('aria-pressed', String(state.tlStudio));
      updateList();
    });
    resetBtn.addEventListener('click', function () {
      state.tlLane = 'all';
      state.tlEra = 'all';
      state.tlStudio = false;
      state.tlQuery = '';
      searchInput.value = '';
      laneSelect.value = 'all';
      eraSelect.value = 'all';
      studioBtn.setAttribute('aria-pressed', 'false');
      updateList();
    });

    container.appendChild(toolbar);
    container.appendChild(list);
    container.appendChild(emptyMsg);
    updateList();
  }

  // All inspectors work from local stills and preserve their settings across language changes.
  function control(label, action, className) {
    var btn = el('button', className || 'ctrl-btn', label);
    btn.type = 'button';
    btn.addEventListener('click', action);
    return btn;
  }

  function sourceLink(label, href) {
    var anchor = el('a', 'source-link', label + ' ↗');
    anchor.href = href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function range(label, max, initial, change) {
    var input = el('input', 'studio-range');
    input.type = 'range';
    input.min = 0;
    input.max = max;
    input.value = initial;
    input.setAttribute('aria-label', label);
    input.addEventListener('input', function () { change(Number(input.value)); });
    return input;
  }

  function buildSequence(body, slide, copy, en) {
    var frames = copy.frames;
    var selected = state.tabs[slide.id] ?? copy.start;
    var sheet = el('div', 'sequence');
    var desk = el('div', 'sequence-desk');
    var contact = el('div', 'contact-print');
    var readout = el('output', 'frame-number');
    var slider = range(en ? 'Choose a frame' : '选择画面', frames.length - 1, selected, show);
    var buttons = frames.map(function (frame, i) {
      var button = control('', function () { show(i); }, 'still-btn');
      button.setAttribute('aria-label', (i + 1) + ' · ' + frame.title);
      var thumbnail = el('img');
      thumbnail.src = frame.src;
      thumbnail.alt = '';
      if (state.view === 'scroll') thumbnail.loading = 'lazy';
      button.append(thumbnail, el('span', '', frame.title));
      contact.appendChild(button);
      return button;
    });
    var primary = buildExhibitCard(frames[selected], 'sequence-image');
    var zoom = primary.querySelector('button');
    var img = zoom.querySelector('img');
    // One mutable exhibit keeps the zoom target in sync with the selected still.
    function show(i) {
      state.tabs[slide.id] = i;
      var frame = frames[i];
      img.src = frame.src;
      img.alt = frame.title;
      zoom.setAttribute('aria-label', frame.title + ' · ' + deckData.ui[state.lang].zoomHint);
      primary.querySelector('.placard-title').textContent = frame.title;
      slider.value = i;
      slider.setAttribute('aria-valuetext', frame.title);
      readout.value = formatCounter(i,frames.length);
      buttons.forEach(function (btn, index) { btn.setAttribute('aria-pressed', String(i === index)); });
    }
    var rail = el('div','sequence-rail');
    rail.append(readout, slider);
    desk.append(contact, rail);
    sheet.append(primary, desk);
    body.appendChild(sheet);
    show(selected);
  }

  function buildWipe(body, slide, copy, en) {
    var value = state.tabs[slide.id] ?? 48;
    var wrap = el('div','wipe');
    var frame = el('div','wipe-frame');
    var original = el('img');
    var masks = el('img');
    original.src = copy.before.src;
    original.alt = copy.before.title;
    masks.src = copy.after.src;
    masks.alt = copy.after.title;
    var label = en ? 'Drag the divider' : '拖动分界线';
    var slider = range(label, 100, value, set);
    function set(percent) {
      state.tabs[slide.id] = percent;
      frame.style.setProperty('--cut', percent + '%');
      slider.value = percent;
    }
    function move(e) {
      var box = frame.getBoundingClientRect();
      set(Math.round(100 * Math.max(0, Math.min(1, (e.clientX - box.left) / box.width))));
    }
    frame.addEventListener('pointerdown', function(e) { frame.setPointerCapture(e.pointerId); move(e); });
    frame.addEventListener('pointermove', function(e) { if (frame.hasPointerCapture(e.pointerId)) move(e); });
    frame.append(masks,original,el('span','wipe-line','↔'));
    var rail = el('div','sequence-rail');
    rail.append(el('span','',original.alt),slider,el('span','',masks.alt));
    wrap.append(frame, rail);
    body.appendChild(wrap);
    set(value);
  }

  function svgNode(tag, attributes) {
    var shape = document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attributes).forEach(function ([key, value]) { shape.setAttribute(key, value); });
    return shape;
  }

  // The source is 1078 x 1350. The red rectangle and enlargement share one image coordinate system.
  function buildLens(body, slide, copy, en) {
    var workshop = slide.layout === 'workshop';
    var draft = state.tabs[slide.id] || (state.tabs[slide.id] = {
      active: 0, compare: false, versions: [{x:545,y:600,ratio:0,bottom:false},{x:595,y:930,ratio:2,bottom:true}]
    });
    var pos = draft.versions[draft.active];
    var wrap = el('div','lens-wrap');
    var stage = el('div','lens-stage');
    var original = svgNode('svg',{viewBox:'0 0 1078 1350',role:'img','aria-label':copy.exhibit.title});
    var art = svgNode('image',{href:copy.exhibit.src,width:1078,height:1350});
    var mark = svgNode('rect',{fill:'none',stroke:'#ff3838','stroke-width':10});
    var shade = svgNode('path',{'fill-rule':'evenodd',fill:'#000','fill-opacity':0.28});
    original.append(art,shade,mark);
    var crop = svgNode('svg',{role:'img','aria-label':en?'Crop preview':'取景预览'});
    crop.appendChild(art.cloneNode());
    var preview = el('div', 'lens-preview');
    preview.appendChild(crop);
    stage.append(original,preview);
    var rail = el('div','lens-rail');
    var sizes = workshop ? [[610,840],[720,720],[940,529]] : [[324,324],[540,540],[168,168]];
    var labels = workshop ? (en ? ['Vertical','Square','Wide'] : ['竖版','方版','横版']) : ['× 3.3','× 2','× 6.4'];
    var controls = el('div','era-tabs');
    var x = range(en?'Horizontal crop':'水平取景',1078,pos.x, v=>{pos.x=v; draw();});
    var y = range(en?'Vertical crop':'垂直取景',1350,pos.y, v=>{pos.y=v; draw();});
    var modes = labels.map(function (label,i) {
      var btn = control(label, function () { pos.ratio=i; draw(); });
      controls.appendChild(btn);
      return btn;
    });
    var actions = el('div','era-tabs');
    var compare = control(en?'Compare':'并排看',function () { draft.compare=!draft.compare; draw(); });
    var relocate = control('',function () { pos.bottom=!pos.bottom; draw(); });
    var picks = ['A','B'].map(function (label,index) {
      var btn = control(label,function () {
        draft.active=index;
        draft.compare=false;
        pos=draft.versions[index];
        draw();
      });
      actions.appendChild(btn);
      return btn;
    });
    actions.append(compare,relocate);
    function poster(target, version) {
      var [w,h]=sizes[version.ratio];
      var left=version.x-w/2, top=version.y-h/2;
      target.replaceChildren(art.cloneNode());
      target.setAttribute('viewBox',[left,top,w,h].join(' '));
      target.style.setProperty('--crop-ratio', w/h);
      if (!workshop) return;
      var font = w * .133;
      var y = top + (version.bottom ? h-font*1.35 : 0);
      var band = svgNode('rect',{x:left,y,width:w,height:font*1.35,fill:'#f8efe0'});
      var heading = svgNode('text',{x:left+w*.035,y:y+font*.99,fill:'#342315','font-size':font,'font-family':'Georgia,serif'});
      heading.textContent='Relief';
      var year = svgNode('text',{x:left+w*.96,y:y+font*.99,fill:'#342315','font-size':font*.32,'text-anchor':'end'});
      year.textContent='SCI-Arc   /   2018';
      target.append(band,heading,year);
    }
    var second = svgNode('svg',{role:'img','aria-label':en?'Poster B':'海报 B'});
    var other = el('div','lens-preview');
    other.appendChild(second);
    if (workshop) stage.appendChild(other);
    function draw() {
      var [w,h] = sizes[pos.ratio];
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(pos.ratio===i)));
      x.min = Math.ceil(w/2);
      x.max = 1078 - Number(x.min);
      y.min = Math.ceil(h/2);
      y.max = 1350 - Number(y.min);
      x.value = pos.x;
      y.value = pos.y;
      pos.x = Number(x.value);
      pos.y = Number(y.value);
      var left = pos.x - w/2;
      var top = pos.y - h/2;
      mark.setAttribute('x',left);
      mark.setAttribute('y',top);
      mark.setAttribute('width',w);
      mark.setAttribute('height',h);
      shade.setAttribute('d','M0 0H1078V1350H0Z M'+left+' '+top+'h'+w+'v'+h+'h-'+w+'Z');
      poster(crop,draft.compare?draft.versions[0]:pos);
      if (workshop) {
        wrap.classList.toggle('comparing', draft.compare);
        poster(second,draft.versions[1]);
        picks.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(!draft.compare && draft.active===i)));
        compare.setAttribute('aria-pressed', String(draft.compare));
        relocate.textContent=pos.bottom?(en?'Title to top':'标题移到上方'):(en?'Title to bottom':'标题移到下方');
        relocate.hidden=draft.compare;
      }
    }
    function move(e) {
      var pt = new DOMPoint(e.clientX,e.clientY).matrixTransform(original.getScreenCTM().inverse());
      pos.x = Math.round(pt.x);
      pos.y = Math.round(pt.y);
      draw();
    }
    original.addEventListener('pointerdown', e=>{original.setPointerCapture(e.pointerId); move(e);});
    original.addEventListener('pointermove', e=>{if(original.hasPointerCapture(e.pointerId)) move(e);});
    rail.append(controls, el('span','','↔'),x,el('span','','↕'),y);
    if (workshop) wrap.append(actions);
    wrap.append(stage,rail);
    body.appendChild(wrap);
    draw();
  }

  function buildRoom(body, slide, copy, en) {
    var room = state.tabs[slide.id] || (state.tabs[slide.id]={away:false, remember:true, art:0});
    var wrap = el('div','room');
    var gallery = svgNode('svg',{viewBox:'0 0 980 402',role:'img'});
    var wall = svgNode('rect',{width:980,height:402,fill:'#e6e2d7'});
    var left = svgNode('path',{d:'M0 0H150V316L0 402Z',fill:'#c3c0b9'});
    var right = svgNode('path',{d:'M980 0H830V316L980 402Z',fill:'#d1cdc4'});
    var floor = svgNode('path',{d:'M0 402L150 316H830L980 402Z',fill:'#aaa597'});
    var mount = svgNode('rect',{x:261,y:36,width:458,height:244,fill:'#fff'});
    var art = svgNode('image',{x:271,y:46,width:438,height:224,preserveAspectRatio:'xMidYMid meet'});
    var bench = svgNode('path',{d:'M350 376V345H630V376H624V353H356V376Z',fill:'#463b33'});
    var letter = svgNode('text',{x:760,y:94,fill:'#46403c','font-family':'Georgia', 'font-size':54});
    gallery.append(wall,left,right,floor,mount,art,bench,letter);
    var bar = el('div','era-bar');
    var actions = el('div','era-tabs');
    var change = control(en?'Change artwork':'换一幅画',()=>{room.art=1-room.art; draw();});
    var visit = control('',()=>{room.away=!room.away; if(room.away && !room.remember) room.art=0; draw();});
    var toggle = control('',()=>{room.remember=!room.remember; room.art=0; room.away=false; draw();});
    var output = el('output','era-summary');
    actions.append(change,visit,toggle);
    bar.append(actions,output);
    function draw() {
      var work = copy.works[room.away ? 2 : room.art];
      art.setAttribute('href',work.src);
      wall.setAttribute('fill',room.away?'#a2b2b0':'#e6e2d7');
      letter.textContent = room.away?'B':'A';
      change.disabled=room.away;
      visit.textContent=room.away?(en?'Return to A':'回到 A 厅'):(en?'Visit B':'去 B 厅');
      toggle.textContent = room.remember?(en?'Remember changes':'记住换画'):(en?'Reset on exit':'离开即重置');
      toggle.setAttribute('aria-pressed',String(room.remember));
      output.textContent = letter.textContent+' · '+work.title;
      gallery.setAttribute('aria-label',output.textContent);
    }
    wrap.append(gallery,bar);
    body.appendChild(wrap);
    draw();
  }

  function buildDiffusion(body, slide, copy) {
    var lab = el('div','diffusion-lab');
    var controls = el('div','diffusion-controls');
    var stage = el('div','diffusion-stage-frame');
    var img = el('img');
    img.src = slide.demoImage;
    img.alt = copy.canvasTitle;
    var canvas = el('canvas','diffusion-canvas');
    canvas.width = 800;
    canvas.height = 500;
    canvas.setAttribute('aria-hidden','true');
    // Generate the grain separately. No pixel readback from a file:// image is required.
    var ctx = canvas.getContext('2d');
    var noise = ctx.createImageData(canvas.width,canvas.height);
    var seed = 127;
    for (var i=0; i<noise.data.length; i+=4) {
      seed = (seed*1664525+1013904223)>>>0;
      noise.data[i]=seed&255;
      noise.data[i+1]=(seed>>>8)&255;
      noise.data[i+2]=(seed>>>16)&255;
      noise.data[i+3]=255;
    }
    ctx.putImageData(noise,0,0);
    var presets = [100,70,40,15,0];
    var slider = range(copy.sliderLabel,100,state.diffusionNoise,v=>{stop(); draw(v);});
    var value = el('output','diffusion-output');
    var buttons = copy.steps.map(function (label,i) {
      var button = control(label,()=>{stop();draw(presets[i]);});
      controls.appendChild(button);
      return button;
    });
    var play = control(copy.playLabel,function () {
      if (activeDiffusionTimer) {stop(); return;}
      if (state.diffusionNoise === 0) draw(100);
      play.textContent = copy.pauseLabel;
      play.setAttribute('aria-pressed','true');
      var reduced = reducedMotionQuery && reducedMotionQuery.matches;
      activeDiffusionTimer = setInterval(function () {
        var next = reduced ? presets.find(v=>v<state.diffusionNoise) : state.diffusionNoise-1;
        draw(next);
        if (next===0) stop();
      },reduced?900:60);
    },'ctrl-btn diffusion-play-btn');
    function stop() {
      cancelDiffusionAnimation();
      play.textContent=copy.playLabel;
      play.setAttribute('aria-pressed','false');
    }
    function draw(pct) {
      state.diffusionNoise=pct;
      img.style.filter='blur('+(pct*pct/400)+'px)';
      canvas.style.opacity=pct/100;
      slider.value=pct;
      value.value=pct+'%';
      var idx=presets.findIndex((v,i)=>i===4 || pct>=(v+presets[i+1])/2);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
    }
    controls.appendChild(play);
    var rail = el('div','sequence-rail');
    rail.append(el('span','',copy.rangeLow),slider,el('span','',copy.rangeHigh),value);
    var caption = el('div','placard');
    caption.append(el('span','placard-title',copy.canvasTitle),el('span','placard-meta',copy.canvasMeta));
    stage.append(img,canvas);
    lab.append(controls,stage,rail,caption);
    body.appendChild(lab);
    draw(state.diffusionNoise);
  }

  function buildSlideElement(slide, idx, useH1) {
    var lang = state.lang;
    var ui = deckData.ui[lang];
    var copy = slide[lang];
    var article = el('article', 'slide-card' + (slide.layout === 'timeline' ? ' is-timeline' : ''));
    article.dataset.layout = slide.layout;
    article.id = 'slide-' + slide.id;
    article.setAttribute('data-slide-index', String(idx));

    var header = el('header', 'slide-header');
    var topRow = el('div', 'slide-top-row');
    topRow.appendChild(el('span', 'slide-kicker', copy.kicker));
    (copy.sources || []).forEach(function (s) { topRow.appendChild(sourceLink(s.label, s.url)); });
    if (slide.act) topRow.appendChild(el('span', 'act-pill', slide.act[lang] + '  /  ' + String(idx + 1).padStart(2,'0')));
    header.appendChild(topRow);
    header.appendChild(el(useH1 ? 'h1' : 'h2', 'slide-title', copy.title));
    if (copy.lead) header.appendChild(el('p', 'slide-lead', copy.lead));
    article.appendChild(header);

    var body = el('div', 'slide-body');

    var en = lang === 'en';
    if (slide.layout === 'cover' || slide.layout === 'closing') {
      article.classList.add('bookend');
      article.style.setProperty('--plate','url("' + new URL(copy.background, document.baseURI).href + '")');
      topRow.replaceChildren(el('span','slide-kicker',copy.kicker));
      if (slide.layout === 'cover') {
        var chapters = el('div','cover-acts');
        var prior;
        deckData.slides.forEach(function (s, index) {
          if (s.act.id === prior) return;
          prior = s.act.id;
          var target = index || 1;
          var button = control(s.act.short[lang], function () { goToSlide(target); },'cover-act-btn');
          button.prepend(el('span','',String(target+1).padStart(2,'0')));
          chapters.appendChild(button);
        });
        body.appendChild(chapters);
      } else {
        body.appendChild(control(en ? 'Explore the timeline →' : '查阅年表 →', function () {goToSlide(idx+1);},'cover-act-btn'));
      }
    } else if (slide.layout === 'sequence') {
      buildSequence(body, slide, copy, en);
    } else if (slide.layout === 'wipe') {
      buildWipe(body, slide, copy, en);
    } else if (slide.layout === 'lens' || slide.layout === 'workshop') {
      buildLens(body, slide, copy, en);
    } else if (slide.layout === 'room') {
      buildRoom(body, slide, copy, en);
    } else if (slide.layout === 'gallery-wall') {
      var items = copy.exhibits || [];
      var gridClass = 'gallery-grid' + (items.length >= 5 ? ' is-six' : (items.length === 4 ? ' is-four' : ''));
      var grid = el('div', gridClass);
      items.forEach(function (ex) { grid.appendChild(buildExhibitCard(ex)); });
      body.appendChild(grid);
    } else if (slide.layout === 'triptych-switcher') {
      var cases = copy.cases || [];
      var activeCase = cases.find(function (c) { return c.id === state.triptychCase; }) || cases[0];
      var tabBar = el('div', 'era-bar');
      var tabs = el('div', 'era-tabs');
      var stageWrap = el('div', 'triptych-stage');

      function renderTriptych(c) {
        stageWrap.replaceChildren();
        stageWrap.appendChild(buildExhibitCard(c.main, 'triptych-main'));
        var refs = el('div', 'triptych-refs');
        refs.appendChild(buildExhibitCard(c.content));
        refs.appendChild(buildExhibitCard(c.style));
        stageWrap.appendChild(refs);
      }

      cases.forEach(function (c) {
        var btn = el('button', 'ctrl-btn', c.label);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(c.id === activeCase.id));
        btn.addEventListener('click', function () {
          state.triptychCase = c.id;
          tabs.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.textContent === c.label));
          });
          renderTriptych(c);
        });
        tabs.appendChild(btn);
      });
      tabBar.appendChild(tabs);
      renderTriptych(activeCase);
      var triptych = el('div', 'stage-switcher-wrap');
      triptych.append(tabBar, stageWrap);
      body.appendChild(triptych);
    } else if (slide.layout === 'interactive-steps') {
      var totalSteps = slide.stepCount || 4;
      if (typeof state.steps[slide.id] !== 'number') state.steps[slide.id] = totalSteps - 1;
      var stepBar = el('div', 'era-bar');
      var stepTabs = el('div', 'era-tabs');
      var stepNav = el('div', 'era-tabs');
      var stepFrame = el('div', 'diagram-frame');
      var stepPrevBtn = el('button', 'ctrl-btn', ui.stepPrev);
      stepPrevBtn.type = 'button';
      var stepNextBtn = el('button', 'ctrl-btn', ui.stepNext);
      stepNextBtn.type = 'button';

      function updateStep(nextStep) {
        state.steps[slide.id] = Math.max(0, Math.min(totalSteps - 1, nextStep));
        stepTabs.querySelectorAll('button').forEach(function (b, bIdx) {
          b.setAttribute('aria-pressed', String(bIdx === state.steps[slide.id]));
        });
        stepPrevBtn.disabled = state.steps[slide.id] <= 0;
        stepNextBtn.disabled = state.steps[slide.id] >= totalSteps - 1;
        stepFrame.replaceChildren();
        renderSvgInto(stepFrame, slide.diagram, state.steps[slide.id]);
      }

      for (var si = 0; si < totalSteps; si++) {
        (function (stepIdx) {
          var lbl = (copy.stepLabels && copy.stepLabels[stepIdx]) ? copy.stepLabels[stepIdx] : String(stepIdx + 1);
          var btn = el('button', 'ctrl-btn', lbl);
          btn.type = 'button';
          btn.setAttribute('aria-pressed', String(stepIdx === state.steps[slide.id]));
          btn.addEventListener('click', function () { updateStep(stepIdx); });
          stepTabs.appendChild(btn);
        })(si);
      }
      stepPrevBtn.addEventListener('click', function () { updateStep(state.steps[slide.id] - 1); });
      stepNextBtn.addEventListener('click', function () { updateStep(state.steps[slide.id] + 1); });
      stepNav.appendChild(stepPrevBtn);
      stepNav.appendChild(stepNextBtn);
      stepBar.appendChild(stepTabs);
      stepBar.appendChild(stepNav);
      updateStep(state.steps[slide.id]);

      var fullSteps = el('div', 'stage-switcher-wrap');
      fullSteps.append(stepBar, stepFrame);
      body.appendChild(fullSteps);
    } else if (slide.layout === 'stage-switcher') {
      var swTabsData = copy.tabs || [];
      var activeTabId = state.tabs[slide.id] || (swTabsData[0] && swTabsData[0].id);
      var activeTab = swTabsData.find(function (t) { return t.id === activeTabId; }) || swTabsData[0];

      var swWrap = el('div', 'stage-switcher-wrap');
      var swBar = el('div', 'era-bar');
      var swTabs = el('div', 'era-tabs');
      var swStage = el('div', 'stage-hero-wrap');

      function renderSwStage(tObj) {
        swStage.replaceChildren();
        if (!tObj) return;
        if (tObj.exhibit) {
          var exData = Object.assign({}, tObj.exhibit);
          swStage.appendChild(buildExhibitCard(exData, 'is-hero'));
        } else if (tObj.exhibits && tObj.exhibits.length) {
          var swTwo = el('div', tObj.exhibits.length === 2 ? 'two-up-grid' : 'gallery-grid');
          tObj.exhibits.forEach(function (ex) { swTwo.appendChild(buildExhibitCard(ex)); });
          swStage.appendChild(swTwo);
        } else if (tObj.diagram) {
          var swStack = el('div', 'diagram-essay-stack');
          var swDiag = el('div', 'diagram-frame');
          renderSvgInto(swDiag, tObj.diagram);
          swStack.appendChild(swDiag);
          if (tObj.points && tObj.points.length) {
            var swPts = el('ul', 'bullet-list');
            tObj.points.forEach(function (p) { swPts.appendChild(el('li', '', p)); });
            swStack.appendChild(swPts);
          }
          swStage.appendChild(swStack);
        }
      }

      swTabsData.forEach(function (tObj) {
        var btn = el('button', 'ctrl-btn', tObj.label);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(activeTab && tObj.id === activeTab.id));
        btn.addEventListener('click', function () {
          state.tabs[slide.id] = tObj.id;
          swTabs.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.textContent === tObj.label));
          });
          renderSwStage(tObj);
        });
        swTabs.appendChild(btn);
      });
      swBar.appendChild(swTabs);
      swWrap.appendChild(swBar);
      renderSwStage(activeTab);
      swWrap.appendChild(swStage);
      body.appendChild(swWrap);
    } else if (slide.layout === 'stage-hero') {
      var shWrap = el('div', 'stage-hero-wrap');
      if (copy.exhibit) shWrap.appendChild(buildExhibitCard(copy.exhibit, 'is-hero'));
      body.appendChild(shWrap);
    } else if (slide.layout === 'two-up') {
      var twoGrid = el('div', 'two-up-grid');
      (copy.exhibits || []).forEach(function (ex) { twoGrid.appendChild(buildExhibitCard(ex)); });
      body.appendChild(twoGrid);
    } else if (slide.layout === 'sr-compare') {
      var srStage = el('div', 'sr-compare-stage');
      var srBar = el('div', 'era-bar');
      var srTabs = el('div', 'era-tabs');
      var srContent = el('div', 'stage-hero-wrap');

      var btnSide = el('button', 'ctrl-btn', ui.srSideBySide);
      btnSide.type = 'button';
      var btnCurtain = el('button', 'ctrl-btn', ui.srCurtain);
      btnCurtain.type = 'button';
      var btnDetail = copy.detailExhibit
        ? el('button', 'ctrl-btn', copy.detailLabel || ui.srDetail || 'P038')
        : null;
      if (btnDetail) btnDetail.type = 'button';

      function renderSrMode() {
        btnSide.setAttribute('aria-pressed', String(state.srMode === 'side'));
        btnCurtain.setAttribute('aria-pressed', String(state.srMode === 'curtain'));
        if (btnDetail) btnDetail.setAttribute('aria-pressed', String(state.srMode === 'detail'));
        srContent.replaceChildren();
        if (state.srMode === 'detail' && copy.detailExhibit) {
          srContent.appendChild(buildExhibitCard(copy.detailExhibit, 'is-hero'));
        } else if (state.srMode === 'side') {
          var sideGrid = el('div', 'sr-side-grid');
          sideGrid.appendChild(buildExhibitCard(copy.before));
          sideGrid.appendChild(el('div', 'sr-arrow-col', '→'));
          sideGrid.appendChild(buildExhibitCard(copy.after));
          srContent.appendChild(sideGrid);
        } else {
          var shell = el('div', 'sr-curtain-shell');
          var frame = el('div', 'sr-curtain-frame');
          frame.style.setProperty('--curtain', state.srCurtain + '%');

          var imgAfter = document.createElement('img');
          imgAfter.src = copy.after.src;
          imgAfter.alt = copy.after.title || '';

          var imgBefore = document.createElement('img');
          imgBefore.src = copy.before.src;
          imgBefore.alt = copy.before.title || '';
          imgBefore.className = 'sr-curtain-before';

          var divider = el('div', 'sr-curtain-line');
          var tagL = el('span', 'sr-curtain-tag is-left', ui.srBeforeTag);
          var tagR = el('span', 'sr-curtain-tag is-right', ui.srAfterTag);

          frame.appendChild(imgAfter);
          frame.appendChild(imgBefore);
          frame.appendChild(divider);
          frame.appendChild(tagL);
          frame.appendChild(tagR);
          shell.appendChild(frame);

          var sRow = el('div', 'diffusion-slider-row');
          var sHead = el('div', 'diffusion-slider-head');
          var sId = 'sr-curtain-slider-' + idx;
          var sLbl = el('label', 'diffusion-slider-label', ui.srCurtainLabel);
          sLbl.setAttribute('for', sId);
          var sOut = el('output', 'diffusion-output', state.srCurtain + '%');
          sOut.setAttribute('for', sId);
          sHead.appendChild(sLbl);
          sHead.appendChild(sOut);

          var sRange = document.createElement('input');
          sRange.type = 'range';
          sRange.id = sId;
          sRange.className = 'diffusion-slider';
          sRange.min = '0';
          sRange.max = '100';
          sRange.step = '1';
          sRange.value = String(state.srCurtain);
          sRange.addEventListener('input', function () {
            state.srCurtain = Number(sRange.value);
            frame.style.setProperty('--curtain', state.srCurtain + '%');
            sOut.textContent = state.srCurtain + '%';
          });
          function dragCurtain(e) {
            var box = frame.getBoundingClientRect();
            sRange.value = Math.round(100 * (e.clientX - box.left) / box.width);
            sRange.dispatchEvent(new Event('input'));
          }
          frame.addEventListener('pointerdown', e=>{frame.setPointerCapture(e.pointerId); dragCurtain(e);});
          frame.addEventListener('pointermove', e=>{if(frame.hasPointerCapture(e.pointerId)) dragCurtain(e);});
          sRow.appendChild(sHead);
          sRow.appendChild(sRange);
          shell.appendChild(sRow);
          srContent.appendChild(shell);
        }
      }

      btnSide.addEventListener('click', function () { state.srMode = 'side'; renderSrMode(); });
      btnCurtain.addEventListener('click', function () { state.srMode = 'curtain'; renderSrMode(); });
      srTabs.appendChild(btnSide);
      srTabs.appendChild(btnCurtain);
      if (btnDetail) {
        btnDetail.addEventListener('click', function () { state.srMode = 'detail'; renderSrMode(); });
        srTabs.appendChild(btnDetail);
      }
      srBar.appendChild(srTabs);
      srStage.appendChild(srBar);
      renderSrMode();
      srStage.appendChild(srContent);
      body.appendChild(srStage);
    } else if (slide.layout === 'hero-overlay') {
      var hoStage = el('div', 'hero-overlay-stage');
      var hoBar = el('div', 'era-bar');
      var hoSummary = el('p', 'era-summary', copy.overlayTitle || '');
      var hoToggle = el('button', 'ctrl-btn', ui.overlayOpen);
      hoToggle.type = 'button';
      hoToggle.setAttribute('aria-pressed', 'false');
      hoBar.appendChild(hoSummary);
      hoBar.appendChild(hoToggle);
      hoStage.appendChild(hoBar);

      var exItems = copy.exhibits || [];
      if (exItems.length >= 2) {
        var hoTwo = el('div', 'two-up-grid');
        exItems.forEach(function (ex) { hoTwo.appendChild(buildExhibitCard(ex)); });
        hoStage.appendChild(hoTwo);
      } else if (exItems.length === 1) {
        var hoOne = el('div', 'stage-hero-wrap');
        hoOne.appendChild(buildExhibitCard(exItems[0], 'is-hero'));
        hoStage.appendChild(hoOne);
      }

      var ovPanel = el('div', 'overlay-panel');
      ovPanel.hidden = true;
      var ovHead = el('div', 'overlay-panel-head');
      ovHead.appendChild(el('h3', 'overlay-panel-title', copy.overlayTitle || ui.overlayOpen));
      var ovClose = el('button', 'ctrl-btn', ui.overlayClose);
      ovClose.type = 'button';
      ovHead.appendChild(ovClose);
      ovPanel.appendChild(ovHead);

      if (copy.overlayExhibit && slide.diagram) {
        var ovSplit = el('div', 'overlay-split');
        ovSplit.appendChild(buildExhibitCard(copy.overlayExhibit));
        var ovDiagSplit = el('div', 'diagram-frame');
        renderSvgInto(ovDiagSplit, slide.diagram);
        ovSplit.appendChild(ovDiagSplit);
        ovPanel.appendChild(ovSplit);
      } else if (slide.diagram) {
        var ovDiag = el('div', 'diagram-frame');
        renderSvgInto(ovDiag, slide.diagram);
        ovPanel.appendChild(ovDiag);
      }
      if (copy.bullets && copy.bullets.length) {
        var ovList = el('ul', 'bullet-list');
        copy.bullets.forEach(function (b) { ovList.appendChild(el('li', '', b)); });
        ovPanel.appendChild(ovList);
      }

      function setOverlayOpen(open) {
        ovPanel.hidden = !open;
        hoToggle.setAttribute('aria-pressed', String(open));
        hoStage.children[1].inert = open;
        if (open) ovClose.focus();
      }
      hoToggle.addEventListener('click', function () { setOverlayOpen(ovPanel.hidden); });
      ovClose.addEventListener('click', function () { setOverlayOpen(false); hoToggle.focus(); });

      hoStage.appendChild(ovPanel);
      body.appendChild(hoStage);
    } else if (slide.layout === 'tabbed-views') {
      var tvTabsData = copy.tabs || [];
      var activeTvId = state.tabs[slide.id] || (tvTabsData[0] && tvTabsData[0].id);
      var activeTv = tvTabsData.find(function (t) { return t.id === activeTvId; }) || tvTabsData[0];
      var tvWrap = el('div', 'tabbed-stage');
      var tvBar = el('div', 'era-bar');
      var tvTabs = el('div', 'era-tabs');
      var tvContent = el('div', 'stage-hero-wrap');

      function renderTv(tObj) {
        tvContent.replaceChildren();
        if (!tObj) return;
        if (tObj.type === 'tracks') {
          var tGrid = el('div', 'tracks-grid');
          (tObj.tracks || []).forEach(function (tr) {
            var card = el('section', 'thesis-card');
            card.appendChild(el('span', 'thesis-tag', tr.tag));
            card.appendChild(el('h3', '', tr.title));
            card.appendChild(el('p', '', tr.body));
            if (tr.url) {
              var a = el('a', 'source-link', ui.sourceLinkLabel + ' ↗');
              a.href = tr.url;
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
              card.appendChild(a);
            }
            tGrid.appendChild(card);
          });
          tvContent.appendChild(tGrid);
        } else if (tObj.type === 'exhibits') {
          var twoEx = el('div', 'two-up-grid');
          (tObj.exhibits || []).forEach(function (ex) { twoEx.appendChild(buildExhibitCard(ex)); });
          tvContent.appendChild(twoEx);
        }
      }

      tvTabsData.forEach(function (tObj) {
        var btn = el('button', 'ctrl-btn', tObj.label);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(activeTv && tObj.id === activeTv.id));
        btn.addEventListener('click', function () {
          state.tabs[slide.id] = tObj.id;
          tvTabs.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.textContent === tObj.label));
          });
          renderTv(tObj);
        });
        tvTabs.appendChild(btn);
      });
      tvBar.appendChild(tvTabs);
      tvWrap.appendChild(tvBar);
      renderTv(activeTv);
      tvWrap.appendChild(tvContent);
      body.appendChild(tvWrap);
    } else if (slide.layout === 'interactive-diffusion') {
      buildDiffusion(body, slide, copy);
    } else if (slide.layout === 'interactive-multimodal') {
      var eraBar = el('div', 'era-bar');
      var eraTabs = el('div', 'era-tabs');
      var eraSummary = el('p', 'era-summary', (copy.eras || {})[state.era] || '');
      var webFrame = el('div');
      var map = control(en?'Process map':'查看路径图',function () {
        state.showMap = !state.showMap;
        renderEra();
      });
      function renderEra() {
        webFrame.replaceChildren();
        map.setAttribute('aria-pressed', String(Boolean(state.showMap)));
        webFrame.className = state.showMap ? 'diagram-frame' : 'two-up-grid';
        if (state.showMap) renderSvgInto(webFrame, slide.diagram, state.era);
        else copy.pairs[state.era].forEach(function (item) { webFrame.appendChild(buildExhibitCard(item)); });
      }
      renderEra();

      ['2018', '2023', '2026'].forEach(function (yr) {
        var btn = el('button', 'ctrl-btn', yr);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(state.era === yr));
        btn.addEventListener('click', function () {
          state.era = yr;
          eraTabs.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.textContent === yr));
          });
          eraSummary.textContent = (copy.eras || {})[yr] || '';
          renderEra();
        });
        eraTabs.appendChild(btn);
      });

      eraTabs.appendChild(map);
      eraBar.appendChild(eraTabs);
      eraBar.appendChild(eraSummary);
      var eraStage = el('div','stage-switcher-wrap');
      eraStage.append(eraBar, webFrame);
      body.appendChild(eraStage);
    } else if (slide.layout === 'thesis-cards') {
      var tStage = el('div', 'thesis-stage');
      if (copy.ribbon) tStage.appendChild(el('div', 'mini-ribbon', copy.ribbon));
      if (copy.statement) tStage.appendChild(el('blockquote', 'statement-box', copy.statement));
      var cGrid = el('div', 'cards-grid');
      var cardAccents = ['var(--lane-perception)', 'var(--lane-time)', 'var(--lane-world)'];
      (copy.cards || []).forEach(function (c, cIdx) {
        var card = el('section', 'thesis-card');
        card.style.setProperty('--card-accent', cardAccents[cIdx % cardAccents.length]);
        card.appendChild(el('span', 'thesis-tag', c.tag));
        card.appendChild(el('h3', '', c.title));
        card.appendChild(el('p', '', c.body));
        if (c.links && c.links.length) {
          var lRow = el('div', 'thesis-links');
          c.links.forEach(function (lnk) {
            var a = el('a', 'source-link', lnk.internal ? lnk.label : (lnk.label + ' ↗'));
            if (lnk.internal) {
              var target = deckData.slides.findIndex(s=>s.id===lnk.id);
              a.href = '#s' + (target+1);
              a.addEventListener('click',function(e){ e.preventDefault();goToSlide(target); });
            } else a.href = lnk.url;
            if (!lnk.internal) {
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
            }
            lRow.appendChild(a);
          });
          card.appendChild(lRow);
        }
        cGrid.appendChild(card);
      });
      tStage.appendChild(cGrid);
      body.appendChild(tStage);
    } else if (slide.layout === 'timeline') {
      renderTimelineSection(body);
    }

    article.appendChild(body);

    if (copy.notes) {
      var notes = el('aside', 'slide-notes');
      notes.hidden = !state.notes;
      notes.appendChild(el('span', 'slide-notes-label', ui.notesHeading));
      notes.appendChild(document.createTextNode(copy.notes));
      article.appendChild(notes);
    }

    return article;
  }

  function renderChromeText() {
    var ui = deckData.ui[state.lang];
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
    document.title = ui.docTitle;

    var map = {
      deckLabel: ui.deckLabel,
      statusBadge: ui.statusBadge + ' · ' + deckData.slides.length + (state.lang === 'en' ? ' slides' : ' 页'),
      modeBtn: state.view === 'scroll' ? ui.modeDeck : ui.modeScroll,
      outlineBtn: ui.outline,
      notesBtn: ui.notes,
      fullscreenBtn: ui.fullscreen,
      printBtn: ui.print,
      prevBtn: ui.prev,
      nextBtn: ui.next
    };

    Object.keys(map).forEach(function (key) {
      var node = document.querySelector('[data-i18n="' + key + '"]');
      if (node) node.textContent = map[key];
    });

    if (langBtn) {
      langBtn.textContent = ui.langLabel;
      langBtn.setAttribute('aria-label', ui.langAria);
      langBtn.setAttribute('title', ui.langAria);
    }
    var skipEl = document.querySelector('.skip-link');
    if (skipEl && ui.skipLink) skipEl.textContent = ui.skipLink;
    var ctrlNav = document.querySelector('.chrome-controls');
    if (ctrlNav && ui.controlsAria) ctrlNav.setAttribute('aria-label', ui.controlsAria);
    if (progressEl && ui.progressAria) progressEl.setAttribute('aria-label', ui.progressAria);
    if (dotsEl && ui.dotsAria) dotsEl.setAttribute('aria-label', ui.dotsAria);
    if (outlineTitle) outlineTitle.textContent = ui.outlineTitle;
    if (outlineCloseBtn) outlineCloseBtn.textContent = ui.outlineClose;
    if (lightboxCloseBtn) lightboxCloseBtn.textContent = ui.lightboxClose;
    if (modeBtn) modeBtn.setAttribute('aria-pressed', String(state.view === 'scroll'));
    if (notesBtn) notesBtn.setAttribute('aria-pressed', String(state.notes));
    if (fullscreenBtn) {
      fullscreenBtn.hidden = !document.fullscreenEnabled;
      fullscreenBtn.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    }
    updateThemeButtonLabel();
  }

  function renderStage(announce) {
    cancelDiffusionAnimation();
    if (!stage) return;
    document.body.dataset.view = state.view;
    stage.replaceChildren();

    if (state.view === 'scroll') {
      deckData.slides.forEach(function (slide, idx) {
        stage.appendChild(buildSlideElement(slide, idx, idx === 0));
      });
    } else {
      stage.appendChild(buildSlideElement(deckData.slides[state.index], state.index, true));
    }

    renderFooter();
    renderOutline();

    if (announce && announcer) {
      var ui = deckData.ui[state.lang];
      var active = deckData.slides[state.index][state.lang];
      announcer.textContent = ui.slideAnnouncePrefix + ' ' + (state.index + 1) + ' ' + ui.slideAnnounceMid + ' ' + deckData.slides.length + ' ' + ui.slideAnnounceSuffix + ' ' + active.title;
    }
  }

  function formatCounter(idx, total) {
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return pad(idx + 1) + ' / ' + pad(total);
  }

  function renderFooter() {
    var total = deckData.slides.length;
    if (counterEl) counterEl.textContent = formatCounter(state.index, total);
    if (progressEl) {
      progressEl.max = total;
      progressEl.value = state.index + 1;
    }
    if (prevBtn) prevBtn.disabled = state.index <= 0;
    if (nextBtn) nextBtn.disabled = state.index >= total - 1;
    if (dotsEl) {
      dotsEl.replaceChildren();
      deckData.slides.forEach(function (slide, idx) {
        var btn = el('button', 'dot-btn');
        btn.type = 'button';
        var title = slide[state.lang].title;
        btn.setAttribute('aria-label', (idx + 1) + '. ' + title);
        btn.setAttribute('title', (idx + 1) + '. ' + title);
        if (idx === state.index) btn.setAttribute('aria-current', 'step');
        btn.addEventListener('click', function () { goToSlide(idx); });
        dotsEl.appendChild(btn);
      });
    }
  }

  function renderOutline() {
    if (!outlineBody) return;
    outlineBody.replaceChildren();

    var groups = [];
    var groupMap = {};
    deckData.slides.forEach(function (slide, idx) {
      var actId = slide.act ? slide.act.id : 'other';
      if (!groupMap[actId]) {
        groupMap[actId] = { title: slide.act ? slide.act[state.lang] : '', items: [] };
        groups.push(groupMap[actId]);
      }
      groupMap[actId].items.push({ slide: slide, idx: idx });
    });

    groups.forEach(function (grp) {
      var sec = el('section', '');
      if (grp.title) sec.appendChild(el('h2', 'outline-act-title', grp.title));
      var ul = el('ol', 'outline-list');
      grp.items.forEach(function (entry) {
        var li = document.createElement('li');
        var btn = el('button', 'outline-item-btn');
        btn.type = 'button';
        if (entry.idx === state.index) btn.setAttribute('aria-current', 'step');
        var num = entry.idx + 1 < 10 ? '0' + (entry.idx + 1) : String(entry.idx + 1);
        btn.appendChild(el('span', 'outline-index', num));
        btn.appendChild(el('span', 'outline-name', entry.slide[state.lang].title));
        btn.addEventListener('click', function () {
          if (outlineDialog && outlineDialog.open) outlineDialog.close();
          goToSlide(entry.idx);
        });
        li.appendChild(btn);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      outlineBody.appendChild(sec);
    });
  }

  function goToSlide(nextIdx) {
    var clamped = Math.max(0, Math.min(nextIdx, deckData.slides.length - 1));
    if (clamped === state.index && state.view === 'deck') return;
    state.index = clamped;
    try {
      window.history.replaceState(null, '', '#s' + (state.index + 1));
    } catch (_) {
      window.location.hash = 's' + (state.index + 1);
    }
    if (state.view === 'scroll') {
      document.getElementById('slide-' + deckData.slides[clamped].id).scrollIntoView({block:'start'});
      renderOutline();
    } else {
      renderStage(true);
      window.scrollTo(0,0);
    }
  }

  function toggleViewMode() {
    if (state.view === 'scroll') {
      var active = Array.from(stage.children).find(node=>node.getBoundingClientRect().bottom > innerHeight/3);
      if (active) state.index = Number(active.dataset.slideIndex);
    }
    state.view = state.view === 'deck' ? 'scroll' : 'deck';
    writeStorage(STORAGE_VIEW, state.view);
    renderChromeText();
    renderStage(false);
    if (state.view === 'scroll') goToSlide(state.index);
    else window.history.replaceState(null,'','#s'+(state.index+1));
  }

  function toggleNotes() {
    state.notes = !state.notes;
    writeStorage(STORAGE_NOTES, String(state.notes));
    renderChromeText();
    document.querySelectorAll('.slide-notes').forEach(function (node) {
      node.hidden = !state.notes;
    });
  }

  function toggleLanguage() {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    writeStorage(STORAGE_LANG, state.lang);
    renderChromeText();
    renderStage(false);
  }

  function toggleOutline() {
    if (!outlineDialog) return;
    if (outlineDialog.open) outlineDialog.close();
    else {
      renderOutline();
      outlineDialog.showModal();
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else document.documentElement.requestFullscreen().catch(function () {});
  }

  function installClosedByFallback(dialog) {
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    var pressedOutside = false;
    var isOutside = function (e) {
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener('pointerdown', function (e) { pressedOutside = isOutside(e); });
    dialog.addEventListener('pointerup', function (e) {
      if (pressedOutside && isOutside(e)) dialog.close();
    });
  }

  function bindEvents() {
    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(state.index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(state.index + 1); });
    if (modeBtn) modeBtn.addEventListener('click', toggleViewMode);
    if (notesBtn) notesBtn.addEventListener('click', toggleNotes);
    if (outlineBtn) outlineBtn.addEventListener('click', toggleOutline);
    if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
    if (printBtn) printBtn.addEventListener('click', async function () {
      // Give local images time to decode before the browser snapshots every page.
      printBtn.disabled = true;
      try {
        var sources = new Set(JSON.stringify(deckData.slides).match(/assets\/img\/works\/[a-z0-9-]+\.webp/g));
        await Promise.all(Array.from(sources, function (src) {
          var img = new Image();
          img.src = src;
          return img.decode().catch(function () {});
        }));
        window.print();
      } finally { printBtn.disabled = false; }
    });
    if (langBtn) langBtn.addEventListener('click', toggleLanguage);
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    if (lightboxDialog) {
      lightboxDialog.addEventListener('close', function () {
        if (lightboxImg) {
          lightboxImg.classList.remove('is-light-mat');
          lightboxImg.src = EMPTY_IMG;
        }
      });
    }

    var restoredDeckAfterPrint = false;
    window.addEventListener('beforeprint', function () {
      cancelDiffusionAnimation();
      if (state.view === 'deck') {
        restoredDeckAfterPrint = true;
        document.body.dataset.view = 'scroll';
        if (stage) {
          stage.replaceChildren();
          deckData.slides.forEach(function (slide, idx) {
            stage.appendChild(buildSlideElement(slide, idx, idx === 0));
          });
        }
      }
      stage.querySelectorAll('img').forEach(img=>{img.loading='eager';});
    });
    window.addEventListener('afterprint', function () {
      if (restoredDeckAfterPrint) {
        restoredDeckAfterPrint = false;
        renderStage(false);
      }
    });

    document.addEventListener('fullscreenchange', renderChromeText);

    window.addEventListener('hashchange', function () {
      var idx = parseHashIndex();
      if (idx !== state.index) {
        goToSlide(idx);
      }
    });

    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_THEME) applyTheme();
    });

    if (darkQuery && typeof darkQuery.addEventListener === 'function') {
      darkQuery.addEventListener('change', applyTheme);
    }

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((outlineDialog && outlineDialog.open) || (lightboxDialog && lightboxDialog.open)) return;
      var activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      if (e.key === 'Escape') {
        var openOv = document.querySelector('.overlay-panel:not([hidden])');
        if (openOv) {
          e.preventDefault();
          openOv.querySelector('button').click();
          return;
        }
      }
      if (e.key === 'o' || e.key === 'O') { e.preventDefault(); toggleOutline(); return; }
      if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleViewMode(); return; }
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); toggleNotes(); return; }
      if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFullscreen(); return; }
      if (state.view !== 'deck') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goToSlide(state.index + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goToSlide(state.index - 1); }
      else if (e.key === 'Home') { e.preventDefault(); goToSlide(0); }
      else if (e.key === 'End') { e.preventDefault(); goToSlide(deckData.slides.length - 1); }
    });

    if (stage) {
      var touchStartX = null;
      var touchStartY = 0;
      stage.addEventListener('touchstart', function (e) {
        touchStartX = null;
        if (state.view !== 'deck' || e.touches.length !== 1) return;
        if (e.target && e.target.closest && e.target.closest('input, button, select, textarea, .wipe-frame, .sr-curtain-frame, .lens-stage')) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        if (touchStartX === null || state.view !== 'deck' || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          goToSlide(state.index + (dx < 0 ? 1 : -1));
        }
      }, { passive: true });
    }

    installClosedByFallback(outlineDialog);
    installClosedByFallback(lightboxDialog);
  }

  applyTheme();
  renderChromeText();
  renderStage(false);
  bindEvents();
  if (state.view === 'scroll' && state.index) goToSlide(state.index);
})();
