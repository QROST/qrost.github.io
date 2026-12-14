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
  var state = {
    lang: readStorage(STORAGE_LANG) === 'en' ? 'en' : 'zh',
    view: readStorage(STORAGE_VIEW) === 'scroll' ? 'scroll' : 'deck',
    notes: readStorage(STORAGE_NOTES) === 'true',
    index: parseHashIndex(),
    triptychCase: 'opera',
    tabs: {},
    frames: {},
    srMode: 'detail',
    srCurtain: 50,
    wipes: {},
    sampleSize: 128,
    includeWhiteDuck: false,
    house: 0,
    steps: {},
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

  function hasPending(item) {
    return !!(item.slot || item.exhibit?.slot || item.exhibits?.some(ex=>ex.slot) || item.tabs?.some(hasPending));
  }

  function buildPlaceholder(figure, exhibit) {
    figure.classList.add('temp-card');
    figure.dataset.slot = exhibit.slot;
    var panel = el('div','temp-panel');
    if (exhibit.src) {
      var still = el('img');
      still.alt = '';
      still.src = exhibit.src;
      panel.appendChild(still);
    }
    panel.appendChild(el('strong','','TEMP'));
    figure.append(panel,el('figcaption','placard placard-title',exhibit.title));
    return figure;
  }

  function pauseFilms(root, except) {
    root.querySelectorAll('video').forEach(video=>{ if (video !== except) video.pause(); });
  }

  // Classroom files stay outside Git. On the public site the poster links to the work.
  function buildFilm(figure, exhibit) {
    const en = state.lang === 'en';
    const local = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    const area = el('div','film-stage');
    const caption = el('figcaption','placard');
    const actions = el('div','film-actions');
    const source = sourceLink(en ? 'Original' : '原片',exhibit.sourceUrl);
    const poster = local ? control('',()=>play(), 'film-poster') : sourceLink('',exhibit.sourceUrl);
    const image = el('img');
    const video = el('video');
    const label = en ? 'Play' : '播放';
    const status = el('span','film-message');
    figure.classList.add('film-card');
    figure.dataset.film = exhibit.film;
    poster.className = 'film-poster';
    image.src = exhibit.src;
    image.alt = exhibit.title;
    poster.replaceChildren(image,el('span','film-play',local ? '▶  '+label : (en ? 'Watch original ↗' : '观看原片 ↗')));
    status.setAttribute('role','status');
    status.hidden = true;
    area.append(poster,status);
    caption.append(el('span','placard-title',exhibit.title),el('span','placard-meta',exhibit.meta),actions,source);
    figure.append(area,caption);
    if (!local) return figure;

    video.controls = true;
    video.playsInline = true;
    video.hidden = true;
    video.preload = 'none';
    video.poster = exhibit.src;
    video.setAttribute('aria-label',exhibit.title);
    area.appendChild(video);
    function unavailable() {
      video.hidden = true;
      poster.hidden = false;
      status.textContent = en ? 'Local playback unavailable. Open the original below.' : '本地影片无法播放，请用下方「原片」链接。';
      status.hidden = false;
      actions.hidden = true;
    }
    function prepare() {
      pauseFilms(stage,video);
      if (!video.hasAttribute('src')) {
        video.preload = 'auto';
        video.src = (document.body.dataset.mediaRoot || 'tmp/class-media/') + exhibit.film + '.mp4';
      }
      poster.hidden = true;
      video.hidden = false;
    }
    function play(time) {
      prepare();
      if (time !== undefined) video.currentTime = time;
      video.play().catch(error=>{ if (error.name !== 'AbortError') unavailable(); });
    }
    video.addEventListener('error',unavailable);
    video.addEventListener('play',()=>pauseFilms(stage,video));
    exhibit.cues.forEach(cue=>{
      const time = String(Math.floor(cue.time / 60)).padStart(2,'0') + ':' +
        String(Math.round(cue.time % 60 * 100) / 100).replace(/^(\d)(?=\.|$)/,'0$1');
      const button = control(time+' '+cue.label,()=>play(cue.time));
      if (cue.ai) button.classList.add('ai-cue');
      actions.appendChild(button);
    });
    if (exhibit.fps) {
      // Use the center of each frame so seeks never land on a rounding boundary.
      const fps = exhibit.fps;
      const position = el('output','frame-position');
      const prev = control(en?'‹ Frame':'‹ 上一帧',()=>step(-1));
      const next = control(en?'Frame ›':'下一帧 ›',()=>step(1));
      function frame() { return Math.floor(video.currentTime*fps); }
      function update() {
        const index = Math.min(frame(),exhibit.frameCount-1);
        position.value = String(index+1).padStart(4,'0')+' / '+exhibit.frameCount;
        prev.disabled = index === 0;
        next.disabled = index === exhibit.frameCount-1;
      }
      function step(delta) {
        prepare();
        video.pause();
        const target = Math.min(exhibit.frameCount-1,Math.max(0,frame()+delta));
        video.currentTime = (target+.5)/fps;
        update();
      }
      ['pause','timeupdate','seeked','loadedmetadata'].forEach(type=>video.addEventListener(type,update));
      const rail = el('div','film-stepper');
      rail.append(prev,position,next);
      actions.appendChild(rail);
      update();
    }
    return figure;
  }

  // Keep inspection marks outside the source frames. The SVG and the
  // underlying object-fit:contain image share one source-coordinate system.
  function addDetailMarks(stage,bar,boxes,en) {
    bar.querySelector('.detail-toggle')?.remove();
    if (!boxes) return;
    const targets = stage.querySelectorAll('.exhibit-zoom-btn');
    const marks = boxes.map(([width,height,x,y,w,h],i)=>{
      const mark = svgNode('svg',{viewBox:`0 0 ${width} ${height}`,class:'detail-mark','aria-hidden':true});
      const arm = Math.min(w,h)/4;
      mark.appendChild(svgNode('path',{
        d:`M${x} ${y+arm}v${-arm}h${arm} M${x+w-arm} ${y}h${arm}v${arm}
           M${x} ${y+h-arm}v${arm}h${arm} M${x+w-arm} ${y+h}h${arm}v${-arm}`,
        fill:'none',stroke:'#ffe455','stroke-width':3,'vector-effect':'non-scaling-stroke'
      }));
      targets[i].appendChild(mark);
      return mark;
    });
    const toggle = control(en ? 'Highlight details' : '标出细节',()=>{
      const visible = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed',String(visible));
      marks.forEach(mark=>mark.toggleAttribute('hidden',!visible));
    },'ctrl-btn detail-toggle');
    toggle.setAttribute('aria-pressed','true');
    bar.appendChild(toggle);
  }

  function stereoMarkers() {
    const svg = svgNode('svg',{viewBox:'0 0 720 421',class:'stereo-marks','aria-hidden':true});
    [[116,141],[405,141],[178,86],[466,86]].forEach(([cx,cy],i)=>{
      svg.appendChild(svgNode('circle',{cx,cy,r:20,fill:'none',stroke:i<2?'#ffeb43':'#ff5938','stroke-width':3}));
    });
    return svg;
  }

  function buildExhibitCard(exhibit, extraClass) {
    var ui = deckData.ui[state.lang];
    var classes = 'exhibit-card' + (extraClass ? ' ' + extraClass : '') + (exhibit.mat === 'light' ? ' is-light-mat' : '');
    var fig = el('figure', classes);
    if (exhibit.slot) return buildPlaceholder(fig, exhibit);
    if (exhibit.film) return buildFilm(fig, exhibit);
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
      if (exhibit.stereo) btn.appendChild(stereoMarkers());
      btn.appendChild(el('span', 'zoom-hint', ui.zoomHint));
      btn.addEventListener('click', function () {
        openLightbox(Object.assign({},exhibit,{title:img.alt, meta:placard.querySelector('.placard-meta')?.textContent}), img.src);
      });
      fig.appendChild(btn);
    }

    var placard = el('figcaption', 'placard');
    placard.appendChild(el('span', 'placard-title', exhibit.title || ''));
    if (exhibit.meta) placard.appendChild(el('span', 'placard-meta', exhibit.meta));
    if (exhibit.sourceUrl) {
      var a = el('a','source-link',(exhibit.linkLabel || ui.sourceLinkLabel)+' ↗');
      a.href = exhibit.sourceUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      placard.appendChild(a);
    }
    if (exhibit.original) {
      const en = state.lang==='en';
      let raw = false;
      const swap = control(en?'See original':'看原图',()=>{
        raw = !raw;
        const current = raw ? exhibit.original : exhibit;
        img.src = current.src;
        img.alt = current.title;
        btn.setAttribute('aria-label',current.title+' · '+ui.zoomHint);
        placard.querySelector('.placard-title').textContent = current.title;
        placard.querySelector('.placard-meta').textContent = current.meta;
        swap.textContent = raw ? (en?'See redraw':'看重绘') : (en?'See original':'看原图');
      },'ctrl-btn cloud-toggle');
      placard.appendChild(swap);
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
    var selected = state.frames[slide.id] ?? copy.start;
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
      state.frames[slide.id] = i;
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
    var value = state.wipes[slide.id] ?? 48;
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
      state.wipes[slide.id] = percent;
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
    var pos = state.tabs[slide.id] || (state.tabs[slide.id] = {x:545,y:600,ratio:0});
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
    var sizes = [[324,324],[540,540],[168,168]];
    var labels = ['× 3.3','× 2','× 6.4'];
    var controls = el('div','era-tabs');
    var x = range(en?'Horizontal crop':'水平取景',1078,pos.x, v=>{pos.x=v; draw();});
    var y = range(en?'Vertical crop':'垂直取景',1350,pos.y, v=>{pos.y=v; draw();});
    var modes = labels.map(function (label,i) {
      var btn = control(label, function () { pos.ratio=i; draw(); });
      controls.appendChild(btn);
      return btn;
    });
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
      crop.setAttribute('viewBox',[left,top,w,h].join(' '));
      crop.style.setProperty('--crop-ratio', w/h);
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
    wrap.append(stage,rail);
    body.appendChild(wrap);
    draw();
  }

  function buildResolution(body,copy,en) {
    const study = el('div','size-study');
    const frame = el('div','sample-window');
    const image = new Image();
    const canvas = el('canvas');
    const side = el('div','size-copy');
    const choices = el('div','era-tabs');
    const count = el('output','pixel-count');
    count.setAttribute('aria-live','polite');
    const meter = el('div','memory-scale');
    const blocks = Array.from({length:16},()=>el('span'));
    meter.append(...blocks);
    meter.setAttribute('aria-hidden','true');
    const memory = el('p','memory-number');
    const note = el('p','', en
      ? 'A photo may fit in RAM while the intermediate layers and gradients fill GPU memory. Smaller patches cost less, but hide the wider scene.'
      : '电脑内存能装下原图，显卡还得用显存存放中间特征和梯度。切小块能省空间，代价是看不到远处的关系。');
    const credit = el('p','sample-credit',en
      ? 'BigGAN · One 512 px sample. Smaller views are downsampled.'
      : 'BigGAN · 同一张 512 像素原图，低分辨率由浏览器缩小。');
    const buttons = [128,256,512].map(size=>{
      const button = control(size+' × '+size,()=>draw(size));
      choices.appendChild(button);
      return button;
    });
    function draw(size) {
      state.sampleSize = size;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(size === 128 * 2**i)));
      const factor = (size/128)**2;
      count.value = (size*size).toLocaleString('en-US')+(en?' pixels':' 个像素')+'   ·   ×'+factor;
      blocks.forEach((item,i)=>item.classList.toggle('filled',i<factor));
      memory.textContent = (en?'One layer, 64 channels, 32-bit values · ':'假设一层有 64 个通道，每个数占 4 字节，需 ')+(factor*4)+' MiB';
      canvas.setAttribute('aria-label',(en?'BigGAN mushroom at ':'BigGAN 蘑菇，边长 ')+size+' px');
      canvas.width = canvas.height = size;
      if (image.naturalWidth) {
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image,0,0,size,size);
      }
    }
    image.onload = ()=>draw(state.sampleSize);
    image.onerror = ()=>frame.replaceChildren(el('p','',copy.exhibit.title));
    canvas.setAttribute('role','img');
    frame.appendChild(canvas);
    side.append(choices,count,meter,memory,note,credit);
    study.append(frame,side);
    body.appendChild(study);
    draw(state.sampleSize);
    image.src = copy.exhibit.src;
  }

  function swanStudy(stage,birds,en) {
    const names = en ? {swan:'Swan',duck:'Duck'} : {swan:'天鹅',duck:'鸭子'};
    const rules = [
      {cue:en?'Feather colour':'羽色', label:en?'White feathers → swan':'看羽色，白色算天鹅', predict:b=>b.color==='white'?'swan':'duck'},
      {cue:en?'Neck length':'颈长', label:en?'Long neck → swan':'看颈长，长脖子算天鹅', predict:b=>b.neck==='long'?'swan':'duck'}
    ];
    const study = el('div','swan-study');
    const lesson = el('div','swan-lesson');
    const strip = el('div','bird-strip');
    function birdImage(bird) {
      const img = el('img');
      img.src = bird.src;
      img.alt = en ? bird.color+' feathers, '+bird.neck+' neck' :
        (bird.color==='white'?'白羽':'黑羽')+'、'+(bird.neck==='long'?'长颈':'短颈');
      return img;
    }
    for (const bird of birds.training) {
      const item = el('figure');
      item.append(birdImage(bird),el('figcaption','',names[bird.kind]));
      strip.appendChild(item);
    }
    const toggle = control('',()=>show(!state.includeWhiteDuck),'bird-toggle');
    const extra = birdImage(birds.extra);
    const add = el('span','bird-plus','＋');
    const action = el('span');
    toggle.append(extra,add,action);
    strip.appendChild(toggle);

    const scores = el('table','bird-scores');
    const head = scores.createTHead().insertRow();
    for (const title of (en?['Rule','Correct','New bird']:['两种分法','分对几张','新图判断'])) {
      head.appendChild(el('th','',title));
    }
    const body = scores.createTBody();
    const answer = el('p','bird-answer');
    answer.setAttribute('role','status');
    lesson.append(el('b','',en?'Labelled examples':'标好名字的训练样本'),strip,scores,answer);
    const test = el('figure','bird-test');
    test.append(birdImage(birds.test),el('figcaption','',en?'New bird · Held out of training':'新图 · 这只鸟没参加训练'));
    study.append(lesson,test);
    stage.appendChild(study);

    function show(include) {
      state.includeWhiteDuck = include;
      extra.hidden = !include;
      add.hidden = include;
      action.textContent = include ? names[birds.extra.kind] : (en?'Add duck':'加入白鸭');
      toggle.title = include ? (en?'Remove white duck':'移除白鸭') : (en?'Add white duck':'加入白鸭');
      toggle.setAttribute('aria-label',toggle.title);
      // Only the labelled prints count. A tie leaves both rules possible.
      const training = include ? [...birds.training,birds.extra] : birds.training;
      const hits = rules.map(rule=>training.filter(b=>rule.predict(b)===b.kind).length);
      const tied = hits[0]===hits[1];
      const best = hits.indexOf(Math.max(...hits));
      body.replaceChildren();
      rules.forEach((rule,i)=>{
        const row = body.insertRow();
        row.classList.toggle('selected',!tied && i===best);
        row.append(el('th','',rule.label),el('td','',hits[i]+' / '+training.length),el('td','',names[rule.predict(birds.test)]));
      });
      if (tied) {
        answer.textContent = en?'Both rules fit. Why do they disagree on the new bird?':'两种分法全对。怎么到了新图，答案却相反？';
        return;
      }
      const rule = rules[best];
      const prediction = rule.predict(birds.test);
      answer.textContent = en ? 'The white duck breaks the tie. '+rule.cue+' predicts a '+prediction+'.'
        : '白鸭打破了平局。机器按'+rule.cue+'判断，认出了黑'+names[prediction]+'。';
    }
    show(state.includeWhiteDuck);
  }

  function digitVote(stage,tab,en) {
    const game = el('div','digit-game');
    const row = el('div','digit-row');
    const status = el('p','digit-answer');
    status.setAttribute('role','status');
    const reset = control(en?'Try again':'重新猜',()=>show(-1),'ctrl-btn');
    const choices = tab.quiz.map((ex,i)=>{
      const item = control('',()=>show(i),'digit-choice');
      const pic = el('img');
      pic.alt = '';
      pic.src = ex.src;
      item.append(pic,el('strong','',ex.title));
      row.appendChild(item);
      return item;
    });
    function show(index) {
      const reveal = index>=0;
      choices.forEach((item,i)=>{
        const generated = i===tab.answer;
        const text = generated ? (en?'Generated':'生成') : (en?'Handwritten':'手写');
        item.querySelector('strong').textContent = tab.quiz[i].title+(reveal?' · '+text:'');
        item.classList.toggle('forged',reveal && generated);
        item.setAttribute('aria-pressed',String(i===index));
      });
      status.textContent = !reveal ? (en?'You are the discriminator. Which one would you reject?':'你是判别器。哪张要退稿？') :
        (index===tab.answer ? (en?'You spotted it. ':'猜中了。') : (en?'That one was handwritten. ':'这张是手写的。')) +
        (en?'C came from a DCGAN. Watch its two loops take shape in the next tab.':'C 是生成器写的。点「看它练字」，找找两个圈从哪一步开始合拢。');
      reset.hidden = !reveal;
    }
    const rail = el('div','digit-rail');
    rail.append(status,reset);
    game.append(row,rail);
    stage.appendChild(game);
    show(-1);
  }

  function digitPractice(stage,tab,en) {
    const wrap = el('div','digit-practice');
    const grid = el('div','digit-sheet');
    const sheet = el('img');
    const detail = el('div','digit-crop');
    const focus = el('img');
    focus.alt = '';
    detail.appendChild(focus);
    const mark = el('span','digit-mark');
    grid.append(sheet,mark);
    const desk = el('div','draft-desk');
    const count = el('output','draft-count');
    const slider = range(en?'Training still':'训练记录',tab.drafts.length-1,0,show);
    const copy = el('div','draft-copy');
    copy.append(el('h3','',en?'The generator draws':'生成器交稿'),
      el('p','',en?'A low score changes how it draws next time. It never sees a tracing of the answer.':'它拿到判别器的打分，调整下一次的画法。没人替它描出正确的「8」。'),
      el('h3','',en?'The discriminator learns too':'判别器也在练眼力'),
      el('p','',en?'It checks its guesses against known labels. A convincing fake becomes its next lesson.':'它把判断和已知的真假标签核对。刚才骗过它的那一笔，正好成了下一次的练习。'));
    function show(i) {
      const frame = tab.drafts[i];
      sheet.src = focus.src = frame.src;
      sheet.alt = count.value = frame.title;
      slider.setAttribute('aria-valuetext',frame.title);
    }
    desk.append(detail,count,slider);
    wrap.append(grid,desk,copy);
    stage.appendChild(wrap);
    show(0);
  }

  function pawnStudy(stage,en) {
    const wrap = el('div','pawn-study');
    const frame = el('div','pawn-frame');
    const output = el('output');
    const slider = range(en?'Additional viewpoints':'增加视点',7,4,show);
    function show(i) {
      const count = i+2;
      frame.replaceChildren();
      renderSvgInto(frame,'pawn-arc',count);
      output.value = count+(en?' viewpoints':' 个视点');
      slider.setAttribute('aria-valuetext',output.value);
    }
    const rail = el('div','sequence-rail');
    rail.append(output,slider);
    wrap.append(frame,rail);
    stage.appendChild(wrap);
    show(4);
  }

  function appleStudy(stage,ex,en) {
    const wrap = el('div','apple-study');
    const card = buildExhibitCard(ex);
    const highlights = svgNode('svg',{viewBox:'0 0 801 884',class:'apple-marks','aria-hidden':true});
    const list = el('div','apple-cutouts');
    // Inset views are cut from this exact contact sheet, not interpolated angles.
    [[359,347,'正面','Front'],[513,389,'绕到侧面','Side'],[453,721,'从下往上','From below']].forEach(([x,y,zh,label],i)=>{
      const color = ['#ffcf73','#71e6ef','#fa8fb2'][i];
      highlights.appendChild(svgNode('circle',{cx:x,cy:y,r:43,stroke:color,'stroke-width':6,fill:'none'}));
      const box = el('div','apple-patch');
      const art = svgNode('svg',{viewBox:[x-43,y-43,86,86].join(' '),'aria-hidden':true});
      art.appendChild(svgNode('image',{href:ex.src,width:801,height:884}));
      art.style.borderColor = color;
      box.append(art,el('b','',en?label:zh));
      list.appendChild(box);
    });
    card.querySelector('button').appendChild(highlights);
    wrap.append(card,list);
    stage.appendChild(wrap);
  }

  function paperSamples(stage,tab,en) {
    const wrap = el('div','paper-samples');
    const set = el('div','paper-set');
    const grid = el('div','paper-grid');
    tab.samples.forEach(ex=>{
      const item = control('',()=>openLightbox(ex,ex.src),'paper-thumb');
      const img = el('img');
      img.alt = ex.title;
      img.src = ex.src;
      item.appendChild(img);
      grid.appendChild(item);
    });
    set.append(grid,el('b','',en?'12 examples · One way of making':'12 张训练图 · 不同题材，同一种做法'));
    const arrow = el('div','paper-arrow','LoRA');
    const target = buildExhibitCard({...tab.result,title:en?'New subject · A tiger in grass':'新题材 · 草丛中的老虎',meta:null,sourceUrl:null});
    wrap.append(set,arrow,target);
    stage.appendChild(wrap);
  }

  function applyPaper(stage,tab,en) {
    const wrap = el('div','paper-apply');
    const canvas = el('div','paper-output');
    const panel = el('div','paper-panel');
    const switches = el('div','era-tabs');
    const buttons = tab.toggleImages.map((ex,i)=>{
      const title = i ? (en?'Load paper LoRA':'加载纸艺 LoRA') : (en?'Base only':'只用底模');
      const button = control(title,()=>show(i),'ctrl-btn');
      switches.appendChild(button);
      return button;
    });
    function show(i) {
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      canvas.replaceChildren(buildExhibitCard(tab.toggleImages[i]));
    }
    panel.append(el('b','',en?'Subject and trigger':'题材与触发词'),
      el('p','paper-prompt',en?'A tiger in tall grass · papercraft':'草丛中的老虎 · papercraft'),
      switches,
      el('p','',en?'Select Qwen-Image, load the 600-step LoRA file and add the trigger to a new subject. What would you draw next?':'选择训练时的底模 Qwen-Image，加载保存的 LoRA 文件。输入触发词和新题材。下一张你会把老虎换成什么？'),
      el('small','',en?'On Hugging Face or Civitai, check the base model, license and trigger before you load a LoRA.':'去 Hugging Face 或 Civitai 找现成的 LoRA，先核对底模、许可和触发词。'));
    wrap.append(canvas,panel);
    stage.appendChild(wrap);
    show(0);
  }

  function buildStoryboard(body,copy) {
    const story = el('div','cai-story');
    const ex = copy.exhibit;
    const btn = control('',()=>openLightbox(ex,ex.src),'story-shot');
    const img = el('img');
    img.alt = ex.title;
    img.width = 900;
    img.height = 289;
    img.src = ex.src;
    btn.appendChild(img);
    const labels = el('ol','story-labels');
    // On small screens spread the labels out, keeping the same image anchors.
    const leaders = ['above','below'].map(side=>svgNode('svg',{
      class:'story-leaders '+side,viewBox:'0 0 900 40',preserveAspectRatio:'none','aria-hidden':true
    }));
    copy.steps.forEach(({position,title,caption},i)=>{
      const step = el('li','story-title');
      const column = (Math.floor(i/2)+.5)/4;
      const x = column * 900;
      step.style.setProperty('--anchor',position/900*100+'%');
      step.style.setProperty('--column',column*100+'%');
      leaders[i%2].appendChild(svgNode('path',{d:`M${x} 0 V5 L${position} 35 V40`,'vector-effect':'non-scaling-stroke'}));
      step.append(el('span','',String(i+1).padStart(2,'0')),el('b','',title),el('small','',caption));
      labels.appendChild(step);
    });
    story.append(btn,labels,...leaders);
    body.appendChild(story);
  }

  function buildStudioLoop(body,copy,en) {
    const board = el('div','studio-loop');
    const frame = el('div','studio-preview');
    const path = el('div','studio-path');
    const steps = copy.exhibits.map((ex,i)=>{
      const btn = control('',()=>show(i),'studio-step');
      btn.append(el('span','',String(i+1).padStart(2,'0')),el('b','',ex.title),el('small','',ex.meta));
      path.appendChild(btn);
      return btn;
    });
    // The feedback path returns from the revised view to the editable model.
    const loop = svgNode('svg',{class:'review-arrow',viewBox:'0 0 38 300',preserveAspectRatio:'none','aria-hidden':'true'});
    loop.appendChild(svgNode('path',{d:'M2 262 H12 Q30 262 30 244 V134 Q30 112 12 112 H2 M12 104 L2 112 L12 120',
      stroke:'currentColor','stroke-width':2,fill:'none','vector-effect':'non-scaling-stroke'}));
    path.appendChild(loop);
    const again = control(en?'↺  Revisit the model':'↺  回到模型，继续修改',()=>show(1),'studio-return');
    const panel = el('div','studio-review');
    panel.append(path,again);
    function show(index) {
      state.house = index;
      steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
      const item=copy.exhibits[index];
      const art=buildExhibitCard({...item,mat:index===0?'light':null,meta:'OpenAI · Garden House · 2026'});
      frame.replaceChildren(art);
    }
    board.append(frame,panel);
    body.appendChild(board);
    show(state.house);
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
    if (hasPending(copy)) topRow.appendChild(el('strong','temp-tag','TEMP'));
    header.appendChild(topRow);
    header.appendChild(el(useH1 ? 'h1' : 'h2', 'slide-title', copy.title));
    if (copy.lead) header.appendChild(el('p', 'slide-lead', copy.lead));
    article.appendChild(header);

    var body = el('div', 'slide-body');

    var en = lang === 'en';
    if (slide.layout === 'cover') {
      article.classList.add('bookend');
      article.style.setProperty('--plate','url("' + new URL(copy.background, document.baseURI).href + '")');
      topRow.replaceChildren(el('span','slide-kicker',copy.kicker));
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
    } else if (slide.layout === 'sequence') {
      buildSequence(body, slide, copy, en);
    } else if (slide.layout === 'wipe') {
      buildWipe(body, slide, copy, en);
    } else if (slide.layout === 'lens') {
      buildLens(body, slide, copy, en);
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
        // Share the same displayed width at the sources' own aspect ratios.
        refs.style.setProperty('--first-share',String(c.share));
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
      if (typeof state.steps[slide.id] !== 'number') state.steps[slide.id] = 0;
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
        pauseFilms(swStage);
        swStage.replaceChildren();
        if (!tObj) return;
        swStage.dataset.tab = tObj.id;
        header.querySelector('.slide-title').textContent = tObj.heading || copy.title;
        header.querySelector('.slide-lead').textContent = tObj.hint || copy.lead;
        if (tObj.birds) {
          swanStudy(swStage,tObj.birds,en);
        } else if (tObj.quiz) {
          digitVote(swStage,tObj,en);
        } else if (tObj.drafts) {
          digitPractice(swStage,tObj,en);
        } else if (tObj.samples) {
          paperSamples(swStage,tObj,en);
        } else if (tObj.toggleImages) {
          applyPaper(swStage,tObj,en);
        } else if (tObj.pawn) {
          pawnStudy(swStage,en);
        } else if (tObj.exhibit?.apple) {
          appleStudy(swStage,tObj.exhibit,en);
        } else if (tObj.pooling || tObj.features) {
          var host = el('div');
          swStage.appendChild(host);
          const mount = tObj.features ? window.AI_ART_PRESO_FEATURES : window.AI_ART_PRESO_POOLING;
          mount(host,lang);
        } else if (tObj.before && tObj.after) {
          buildWipe(swStage,slide,tObj,en);
        } else if (tObj.frames) {
          buildSequence(swStage,slide,tObj,en);
        } else if (tObj.exhibit) {
          var card = buildExhibitCard(tObj.exhibit, 'is-hero');
          if (tObj.exhibit.guide) {
            var guided = el('div','guided-study');
            var list = el('ol');
            tObj.exhibit.guide.forEach(item=>list.appendChild(el('li','',item)));
            guided.append(card,list);
            swStage.appendChild(guided);
          } else swStage.appendChild(card);
        } else if (tObj.exhibits && tObj.exhibits.length) {
          var swTwo = el('div', tObj.exhibits.length === 2 ? 'two-up-grid' : 'gallery-grid');
          tObj.exhibits.forEach(function (ex) { swTwo.appendChild(buildExhibitCard(ex)); });
          swStage.appendChild(swTwo);
        } else if (tObj.diagram) {
          var swStack = el('div', 'diagram-essay-stack');
          var swDiag = el('div', 'diagram-frame');
          renderSvgInto(swDiag, tObj.diagram, tObj.step);
          swStack.appendChild(swDiag);
          if (tObj.points && tObj.points.length) {
            var swPts = el('ul', 'bullet-list');
            tObj.points.forEach(function (p) { swPts.appendChild(el('li', '', p)); });
            swStack.appendChild(swPts);
          }
          swStage.appendChild(swStack);
        }
        addDetailMarks(swStage,swBar,tObj.detailBoxes,en);
      }

      swTabsData.forEach(function (tObj) {
        var btn = el('button', 'ctrl-btn', tObj.label);
        if (hasPending(tObj)) btn.appendChild(el('strong','temp-tag','TEMP'));
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(activeTab && tObj.id === activeTab.id));
        btn.addEventListener('click', function () {
          state.tabs[slide.id] = tObj.id;
          swTabs.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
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
      var btnDetail = control(copy.detailLabel, function () { state.srMode = 'detail'; renderSrMode(); });
      var btnTech = control(en ? 'How it works' : '技术解释', function () { state.srMode = 'method'; renderSrMode(); });

      function renderSrMode() {
        header.querySelector('.slide-lead').textContent = state.srMode === 'method' ? copy.explanation :
          state.srMode === 'curtain' ? (en ? 'The two crops align the main structure. Drag across a fine rod to see where its edges still differ.' : '按主体骨架对齐两幅图。拖过一根细杆，看看两侧边缘在哪里仍有偏差。') : copy.lead;
        btnTech.setAttribute('aria-pressed', String(state.srMode === 'method'));
        btnSide.setAttribute('aria-pressed', String(state.srMode === 'side'));
        btnCurtain.setAttribute('aria-pressed', String(state.srMode === 'curtain'));
        btnDetail.setAttribute('aria-pressed', String(state.srMode === 'detail'));
        srContent.replaceChildren();
        if (state.srMode === 'method') {
          srContent.appendChild(buildExhibitCard(copy.benchmark,'is-hero'));
        } else if (state.srMode === 'detail') {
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
          imgAfter.className = 'sr-curtain-after';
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

          var sRow = el('div', 'sr-slider-row');
          var sHead = el('div', 'sr-slider-head');
          var sId = 'sr-curtain-slider-' + idx;
          var sLbl = el('label', 'sr-slider-label', ui.srCurtainLabel);
          sLbl.setAttribute('for', sId);
          var sOut = el('output', 'sr-output', state.srCurtain + '%');
          sOut.setAttribute('for', sId);
          sHead.appendChild(sLbl);
          sHead.appendChild(sOut);

          var sRange = document.createElement('input');
          sRange.type = 'range';
          sRange.id = sId;
          sRange.className = 'sr-slider';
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
      srTabs.append(btnDetail,btnSide,btnCurtain,btnTech);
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
    } else if (slide.layout === 'resolution') {
      buildResolution(body,copy,en);
    } else if (slide.layout === 'storyboard') {
      buildStoryboard(body,copy);
    } else if (slide.layout === 'studio-loop') {
      buildStudioLoop(body,copy,en);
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
    if (!stage) return;
    pauseFilms(stage);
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
        var name = el('span', 'outline-name', entry.slide[state.lang].title);
        if (hasPending(entry.slide[state.lang])) name.appendChild(el('strong','temp-tag','TEMP'));
        btn.appendChild(name);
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
      pauseFilms(stage);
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
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || activeTag === 'video') return;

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
        if (e.target && e.target.closest && e.target.closest('input, button, select, textarea, video, .film-stage, .wipe-frame, .sr-curtain-frame, .lens-stage')) return;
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
