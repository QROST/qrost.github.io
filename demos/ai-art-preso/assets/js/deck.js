(function () {
  'use strict';

  var STORAGE_LANG = 'qrost-ai-art-preso-lang';
  var STORAGE_THEME = 'qrost-ai-art-preso-theme';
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
  const zoomToggle = document.getElementById('lightbox-zoom');
  const zoomFrame = lightboxImg.parentElement;
  const pixelToggle = document.getElementById('lightbox-pixels');
  let detailRequest = null;
  var lightboxMeta = document.getElementById('lightbox-meta');
  var lightboxSource = document.getElementById('lightbox-source');

  var colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var state = {
    lang: readStorage(STORAGE_LANG) === 'en' ? 'en' : 'zh',
    view: 'deck',
    index: parseHashIndex(),
    triptychCase: 'opera',
    tabs: {},
    frames: {},
    pathExamples: false,
    pathLayer: 'all',
    pathFit: true,
    srMode: 'compare',
    wipes: {},
    sampleSize: 128,
    house: 0,
    steps: {},
    tlLane: 'all',
    tlEra: 'all',
    tlStudio: false,
    tlQuery: '',
    activeProblem: null,
    lineageView: {},
    tlProblem: 'all',
    tlOrigins: false,
    tlOpen: false,
    outlineMode: 'chapter',
    outlineQuery: ''
  };
  var problemList = timelineData.problems || [];
  var problemById = function (id) { return problemList.find(function (p) { return p.id === id; }); };
  var slideIndex = function (id) { return deckData.slides.findIndex(function (s) { return s.id === id; }); };
  var problemMapApi = null;
  var lineageApi = null;
  var timelineSync = null;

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
    document.documentElement.dataset.colorScheme = effectiveTheme();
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

  // Keep the selected point in view between fit, 2× and native pixel size.
  function setMagnification(on, x=.5, y=.5, native=false) {
    zoomToggle.setAttribute('aria-pressed', String(on && !native));
    pixelToggle.setAttribute('aria-pressed', String(native));
    lightboxImg.style.width = native ? lightboxImg.naturalWidth+'px' : '';
    zoomFrame.classList.toggle('is-magnified',on);
    zoomFrame.scrollLeft = on ? x * lightboxImg.offsetWidth - zoomFrame.clientWidth/2 : 0;
    zoomFrame.scrollTop = on ? y * lightboxImg.offsetHeight - zoomFrame.clientHeight/2 : 0;
  }

  function openLightbox(exhibit, resolvedSrc) {
    if (!lightboxDialog || !lightboxImg) return;
    var ui = deckData.ui[state.lang];
    lightboxTitle.textContent = exhibit.title || '';
    lightboxImg.classList.toggle('is-light-mat', exhibit.mat === 'light');
    zoomToggle.setAttribute('aria-label',state.lang==='en'?'2× detail':'放大两倍');
    setMagnification(false);
    pixelToggle.hidden = !exhibit.pixelView;
    pixelToggle.disabled = true;
    pixelToggle.title = state.lang==='en'?'Actual pixels':'按原始像素查看';
    pixelToggle.setAttribute('aria-label',pixelToggle.title);
    // Keep the preview visible while the full plate decodes. A later selection wins.
    detailRequest = null;
    lightboxImg.src = resolvedSrc;
    if (exhibit.detailSrc) {
      const detail = new Image();
      detailRequest = detail;
      detail.src = exhibit.detailSrc;
      detail.decode().then(()=>{
        if (detailRequest!==detail || !lightboxDialog.open) return;
        lightboxImg.src = exhibit.detailSrc;
      }).catch(()=>{
        if (detailRequest===detail) pixelToggle.hidden = true;
      });
    }
    lightboxImg.alt = exhibit.title || '';
    lightboxMeta.textContent = exhibit.meta || '';
    if (exhibit.sourceUrl) {
      lightboxSource.href = exhibit.sourceUrl;
      lightboxSource.textContent = (exhibit.linkLabel || ui.sourceLinkLabel) + ' ↗';
      lightboxSource.hidden = false;
    } else {
      lightboxSource.hidden = true;
    }
    lightboxDialog.showModal();
    refreshMotion();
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

  // Only visible studio films play. Long-view and print rendering also build
  // offscreen pages, so assigning every source at construction is too early.
  const activities = new Map();
  let printing = false;
  function motionAllowed() {
    return !document.hidden && !printing && !outlineDialog?.open && !lightboxDialog?.open;
  }
  function refreshMotion() {
    const visible = motionAllowed();
    for (const [host,item] of activities) {
      const active = visible && item.onScreen && host.isConnected && !host.closest('[inert]');
      if (active === item.active) continue;
      item.active = active;
      if (active) item.start();
      else item.stop();
    }
  }
  const motionObserver = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const item = activities.get(entry.target);
      if (item) item.onScreen = entry.isIntersecting && entry.intersectionRatio > .08;
    }
    refreshMotion();
  },{threshold:[0,.08,.12]});
  function watchMotion(host,start,stop) {
    activities.set(host,{start,stop,active:false,onScreen:false});
    motionObserver.observe(host);
  }
  function releaseMotion(root) {
    for (const [host,item] of activities) {
      if (!root.contains(host)) continue;
      motionObserver.unobserve(host);
      item.stop();
      activities.delete(host);
    }
  }
  document.addEventListener('visibilitychange',refreshMotion);
  // Native dialog 'close' fires in a later task. Synchronize before the next user action.
  const dialogState = new MutationObserver(refreshMotion);
  for (const dialog of [lightboxDialog,outlineDialog]) {
    if (dialog) dialogState.observe(dialog,{attributes:true,attributeFilter:['open']});
  }

  function pauseFilms(root, except) {
    window.AI_ART_ONLINE?.stop(root,except);
    const page = except?.closest('article');
    root.querySelectorAll('video').forEach(video=>{
      if (video === except || (page?.contains(video) && video.dataset.url && except.dataset.url)) return;
      video.pause();
    });
  }

  // The follower in a pair needs the same source setup and retry handling as its leader.
  const prepareFilm = new WeakMap();
  // One transport drives both retimed aerial clips, including seeks and replay.
  function linkPair(grid, en) {
    const [master, other] = grid.querySelectorAll('video');
    grid.classList.add('paired-films');
    if (!other) return;
    other.controls = false;
    other.dataset.follower = 'true';
    other.muted = true;
    const posters = grid.querySelectorAll('.film-poster');
    const prompt = en ? 'Play both' : '同步播放';
    posters.forEach(p=>p.querySelector('.film-play').textContent = '▶  '+prompt);
    function align() {
      if (other.readyState && Math.abs(master.currentTime-other.currentTime) > .065)
        other.currentTime = master.currentTime;
    }
    function follow() {
      if (master.closest('.studio-remote')) return;
      if (other.hidden) prepareFilm.get(other)();
      align();
      if (other.paused && !master.paused) other.play().catch(()=>{});
    }
    posters[1].addEventListener('click',event=>{
      if (other.closest('.studio-remote')) return;
      event.stopImmediatePropagation();
      if (!master.paused && other.hidden) follow();
      else posters[0].click();
    },true);
    master.addEventListener('play',follow);
    master.addEventListener('playing',follow);
    master.addEventListener('pause',()=>other.pause());
    master.addEventListener('waiting',()=>other.pause());
    master.addEventListener('ratechange',()=>{other.playbackRate=master.playbackRate;});
    master.addEventListener('seeked',align);
    master.addEventListener('timeupdate',align);
    other.addEventListener('loadedmetadata',align);
    other.addEventListener('click',()=>master.paused ? master.play().catch(()=>{}) : master.pause());
  }

  // Archives carry their own media. Only the published site loads Release assets.
  const releaseRoot = 'https://github.com/QROST/qrost.github.io/releases/download/ai-art-preso-2026.12.26/';
  const onPages = location.origin === 'https://qrost.github.io' && !document.body.dataset.mediaRoot;
  const mediaRoot = document.body.dataset.mediaRoot ||
    (location.protocol === 'file:' ? 'tmp/class-media/' : onPages ? releaseRoot : '');
  const studioFilms = new Set(document.body.dataset.films.split(' '));
  const bundledFilms = new Set(['deep-traffic','energy-model','ganbreeder','ganbreeder-flow','ruy-klein-turn']);
  function buildFilm(figure, exhibit) {
    const en = state.lang === 'en';
    const bundled = bundledFilms.has(exhibit.film);
    const playable = bundled || (!!mediaRoot && studioFilms.has(exhibit.film));
    if (!playable && window.AI_ART_ONLINE?.has(exhibit.film)) {
      window.AI_ART_ONLINE.mount(figure,exhibit,en,()=>pauseFilms(stage,figure));
      // Unload external players when they leave the screen. Restart only on request.
      watchMotion(figure,()=>{},()=>window.AI_ART_ONLINE.stop(figure));
      return figure;
    }
    const area = el('div','film-stage');
    const caption = el('figcaption','placard');
    const actions = el('div','film-actions');
    const filmUrl = (bundled ? 'assets/media/' : mediaRoot) + exhibit.film + '.mp4';
    const source = sourceLink(exhibit.linkLabel || (en ? 'Original' : '原片'),exhibit.sourceUrl || filmUrl);
    const poster = control('',playable ? ()=>play() : ()=>openLightbox(exhibit,exhibit.src),'film-poster');
    const image = el('img');
    const video = el('video');
    const label = en ? 'Play' : '播放';
    const status = el('span','film-message');
    figure.classList.add('film-card');
    figure.dataset.film = exhibit.film;
    if (!playable) poster.classList.add('studio-still');
    image.src = exhibit.src;
    image.alt = exhibit.title;
    poster.append(image);
    if (playable) poster.append(el('span','film-play','▶  '+label));
    else poster.setAttribute('aria-label',exhibit.title+' · '+deckData.ui[state.lang].zoomHint);
    status.setAttribute('role','status');
    status.hidden = true;
    area.append(poster,status);
    caption.append(el('span','placard-title',exhibit.title),el('span','placard-meta',exhibit.meta),actions,source);
    if (exhibit.connection) {
      const text = el('span','model-connection');
      text.append(el('strong','',en?'2026 · World models':'2026 · 世界模型'),exhibit.connection);
      caption.appendChild(text);
    }
    if (exhibit.still) {
      const detail = control(exhibit.detailLabel || (en?'Close-up':'近景'),()=>openLightbox(exhibit.still,exhibit.still.src),'film-detail');
      caption.insertBefore(detail,source);
    }
    if (exhibit.comparisonLabels) {
      // Keep playback and seeking on the same video when focusing on the final panel.
      const comparison = el('div','film-comparison');
      const strip = el('div','comparison-strip');
      const labels = el('div','comparison-labels');
      exhibit.comparisonLabels.forEach(name=>labels.append(el('span','',name)));
      const zoom = control(en ? 'View result' : '单看结果',()=>{
        const on = comparison.classList.toggle('results-only');
        zoom.setAttribute('aria-pressed',String(on));
        zoom.textContent = on ? (en ? 'Show all three' : '显示三张图') : (en ? 'View result' : '单看结果');
      },'ctrl-btn compare-results');
      zoom.setAttribute('aria-pressed','false');
      caption.insertBefore(zoom,source);
      strip.append(labels,area);
      comparison.append(strip);
      figure.append(comparison,caption);
    } else figure.append(area,caption);
    if (playable || new URL(exhibit.sourceUrl).hostname === 'www.youtube.com') {
      exhibit.cues.forEach(cue=>{
        const time = String(Math.floor(cue.time / 60)).padStart(2,'0') + ':' +
          String(Math.round(cue.time % 60 * 100) / 100).replace(/^(\d)(?=\.|$)/,'0$1');
        const button = control(time+' '+cue.label,()=>{
          if (playable) return play(cue.time);
          const youtube = new URL(exhibit.sourceUrl);
          youtube.searchParams.set('t',Math.floor(cue.time)+'s');
          window.open(youtube.href,'_blank','noopener,noreferrer');
        });
        if (!playable) button.title = en ? 'Open on YouTube' : '在 YouTube 查看';
        if (cue.ai) button.classList.add('ai-cue');
        actions.appendChild(button);
      });
    }
    if (!playable) return figure;

    video.controls = true;
    video.muted = video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.hidden = true;
    video.preload = 'none';
    video.poster = exhibit.src;
    video.dataset.url = filmUrl;
    video.setAttribute('aria-label',exhibit.title);
    area.appendChild(video);
    // The bundled studies use precise frame selection or a cropped loop.
    const backup = onPages ? window.AI_ART_ONLINE?.studio(figure,exhibit,en,play,
      ()=>activities.get(area)?.active && motionAllowed() && figure.isConnected,bundled) : null;
    if (onPages) {
      // Keep the poster visible while a Release redirect or a new range loads.
      const loading = el('span','film-loading',en ? 'Loading video…' : '正在加载视频…');
      loading.setAttribute('role','status');
      loading.hidden = true;
      area.appendChild(loading);
      let timer,slow;
      const clear = ()=>{
        clearTimeout(timer);
        clearTimeout(slow);
        loading.hidden = true;
      };
      const wait = ()=>{
        clear();
        timer = setTimeout(()=>{
          if (area.isConnected && !video.paused && !video.error && video.readyState < 3) loading.hidden = false;
        },3000);
        if (backup) slow = setTimeout(()=>{
          if (!video.paused && !video.hidden && video.readyState < 3) backup.fallback();
        },9000);
      };
      for (const event of ['loadstart','waiting']) video.addEventListener(event,wait);
      for (const event of ['canplay','playing','pause','error','emptied']) video.addEventListener(event,clear);
    }
    if ((document.fullscreenEnabled && video.requestFullscreen) || video.webkitEnterFullscreen) {
      const title = en ? 'Play fullscreen' : '全屏播放';
      const expand = control('⛶',()=>{
        play();
        if (document.fullscreenEnabled && video.requestFullscreen) {
          video.requestFullscreen().catch(()=>video.focus());
        } else {
          const enter=()=>{ try {video.webkitEnterFullscreen();} catch {video.focus();} };
          if (video.readyState) enter();
          else video.addEventListener('loadedmetadata',enter,{once:true});
        }
      },'film-expand');
      expand.setAttribute('aria-label',title+' · '+exhibit.title);
      expand.title = title;
      area.appendChild(expand);
    }
    let failed = false;
    function unavailable() {
      if (backup?.fallback()) return;
      failed = true;
      video.pause();
      video.hidden = true;
      poster.hidden = false;
      if (onPages || bundled) {
        poster.querySelector('.film-play').textContent = en ? '↻  Retry' : '↻  重试';
        status.textContent = en ? 'Video unavailable. ' : '暂时无法播放。';
        status.append(sourceLink(en ? 'Download MP4' : '下载 MP4',video.dataset.url));
        status.hidden = false;
        return;
      }
      status.textContent = exhibit.linkLabel
        ? (en ? 'Please open the extracted folder with all media files.' : '请从完整解压后的课件目录播放。')
        : (en ? 'Local playback unavailable. Open the original below.' : '本地影片无法播放，请用下方「原片」链接。');
      status.hidden = false;
      actions.hidden = true;
    }
    function prepare() {
      // A keyframe click needs the native timeline even after switching to Bilibili.
      if (backup?.remote) backup.setSource('mp4',false);
      status.hidden = true;
      if (failed || (!video.hasAttribute('src') && !video.firstElementChild)) {
        failed = false;
        video.preload = 'auto';
        if (onPages) {
          // Releases redirect to extensionless, application/octet-stream assets.
          // WebKit needs the MP4 type on <source> before following the redirect.
          // Keep the native player and its frame controls when Pages cannot
          // serve a bundled clip. Only report the last candidate's failure.
          const urls = [video.dataset.url];
          if (bundled) urls.push(releaseRoot+exhibit.film+'.mp4');
          const sources = urls.map(url=>{
            const source = el('source');
            source.type = 'video/mp4';
            source.src = url;
            return source;
          });
          const last = sources[sources.length-1];
          last.addEventListener('error',()=>{
            if (last.parentNode === video) unavailable();
          });
          video.replaceChildren(...sources);
          video.load();
        } else video.src = video.dataset.url;
      }
      poster.hidden = true;
      video.hidden = false;
    }
    prepareFilm.set(video,prepare);
    function play(time) {
      if (backup?.cue(time)) return;
      prepare();
      if (time !== undefined) video.currentTime = time;
      video.play().catch(error=>{
        if (!figure.isConnected || error.name === 'AbortError' || backup?.remote) return;
        if (error.name === 'NotAllowedError') {
          video.hidden = true;
          poster.hidden = false;
        } else unavailable();
      });
    }
    // Resume only an automatically suspended film. A manual pause holds its frame.
    let resume = true;
    watchMotion(area,()=>{
      if (backup?.activate()) return;
      if (resume && !video.dataset.follower && !video.dataset.cued && !failed) play();
    },()=>{
      backup?.suspend();
      if (video.dataset.follower) return;
      resume = !video.paused && !video.ended;
      video.pause();
    });
    video.addEventListener('error',()=>{
      if (video.hasAttribute('src') || video.firstElementChild) unavailable();
    });
    video.addEventListener('play',()=>{
      if (!figure.isConnected || !motionAllowed() || figure.closest('[inert]')) {
        video.pause();
        return;
      }
      delete video.dataset.cued;
      figure.classList.add('is-running');
    });
    video.addEventListener('pause',()=>figure.classList.remove('is-running'));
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

  // Each scan has a fixed pixel grid. Repaint only its paper and annotation
  // layer, leaving the photographs and numerical depth values untouched.
  // Drawing known regions also works on file://, where pixel reads can fail.
  function addPlateTheme(img) {
    const name=img.src.split('/').pop();
    const dark=name==='cnn-p20-swan.webp'||name==='cnn-p22-pixels.webp';
    const depth=name==='sciarc-depth-p43-pair.webp';
    const kinch=name.startsWith('kinch-');
    if (!dark && !depth && !kinch) return;
    if (!img.parentElement) return;
    img.parentElement.querySelector('.plate-paper')?.remove();
    const paper = el('canvas','plate-paper'+(kinch?' kinch-paper':''));
    paper.dataset.forScheme=dark?'dark':'light';
    paper.setAttribute('aria-hidden','true');
    paper.width = img.naturalWidth;
    paper.height = img.naturalHeight;
    const ctx = paper.getContext('2d');
    if (!ctx) return;
    const print = (...rect) => ctx.drawImage(img,...rect,...rect);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,paper.width,paper.height);
    if (dark || depth) {
      ctx.globalCompositeOperation = 'difference';
      if (dark && 'filter' in ctx) ctx.filter='hue-rotate(180deg)';
      ctx.drawImage(img,0,0);
      if (dark && 'filter' in ctx) ctx.filter='none';
      if (depth) {
        ctx.globalCompositeOperation='color-dodge';
        ctx.fillStyle='#242424';
        ctx.fillRect(0,0,paper.width,paper.height);
      }
      ctx.globalCompositeOperation = 'source-over';
      if (name==='cnn-p20-swan.webp') {
        print(354,143,652,436);
      } else if (dark) {
        print(17,406,428,270);
        print(485,287,252,387);
        // Keep the red, green and blue samples and their values in colour.
        for (const [x,y] of [[865,93],[904,154],[943,217]]) print(x,y,110,109);
        for (const [y,col] of [[100,'#ff7777'],[167,'#57e277'],[234,'#839bff']]) {
          ctx.font='27px sans-serif';
          ctx.fillStyle='#000';
          ctx.fillRect(1100,y-12,150,58);
          ctx.fillStyle=col;
          ctx.fillText('0–255',1109,y+21);
        }
      } else {
        // The label crosses the two photographs. Keep it with the arrow.
        for (const [x,w] of [[2,596],[790,566]]) {
          print(x,2,w,471);
          print(x,511,w,330);
        }
        print(2,473,568,38);
        print(807,473,549,38);
      }
    } else if (name==='kinch-p104-result.webp') {
      print(4,4,paper.width-8,paper.height-8);
    } else if (name==='kinch-p103-patches.webp') {
      // Reverse the tiny captions and two white arrows, then put the
      // unmodified colour tiles back. No pixel reads, even on file://.
      ctx.globalCompositeOperation = 'difference';
      ctx.drawImage(img,0,0);
      ctx.globalCompositeOperation = 'color-dodge';
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0,0,paper.width,paper.height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fff';
      const grid = (left,right,rows) => {
        for (const y of rows) for (let col=0;col<13;col++) {
          const x = Math.round(left + col * (right-left)/12);
          ctx.fillRect(x-2,y-2,47,47);
          print(x,y,43,Math.min(43,paper.height-y));
        }
      };
      grid(3,615,[3,66,130,194,257,321,409,473,536,600,664,727]);
      grid(701,1314,[202,266,329,393,457,520]);
    } else {
      print(3,3,604,386);
      print(3,447,604,364);
      print(766,88,587,637);
    }
    img.after(paper);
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
      if (/\/(?:kinch-|cnn-p|sciarc-depth-p43-)/.test(imgSrc)) img.addEventListener('load',()=>addPlateTheme(img));
      if (exhibit.screenSrc) {
        img.sizes='(max-width:900px) 94vw, min(40vw,65vh)';
        img.srcset=imgSrc+' 664w, '+exhibit.screenSrc+' 1500w';
      }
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

      if (exhibit.centre) {
        // Register both contact sheets to the same 1360 × 717.03 canvas.
        const sheet = el('span','registered-sheet');
        const centre = el('img','fixed-centre');
        centre.alt = '';
        centre.src = exhibit.centre;
        sheet.append(img,centre);
        btn.appendChild(sheet);
      } else btn.appendChild(img);
      btn.appendChild(el('span', 'zoom-hint', ui.zoomHint));
      btn.addEventListener('click', function () {
        openLightbox(Object.assign({},exhibit,{title:img.alt, meta:placard.querySelector('.placard-meta')?.textContent}), img.currentSrc || img.src);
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
    if (exhibit.illustration) {
      const en = state.lang==='en';
      let raw = true;
      const swap = control(en?'See illustration':'看示意图',()=>{
        raw = !raw;
        const current = raw ? exhibit : exhibit.illustration;
        img.src = current.src;
        img.alt = current.title;
        btn.setAttribute('aria-label',current.title+' · '+ui.zoomHint);
        placard.querySelector('.placard-title').textContent = current.title;
        placard.querySelector('.placard-meta').textContent = current.meta;
        swap.textContent = raw ? (en?'See illustration':'看示意图') : (en?'See original':'看原图');
      },'ctrl-btn cloud-toggle');
      placard.appendChild(swap);
    }
    if (exhibit.angles) {
      const choices = el('div','film-actions angle-actions');
      const keys = exhibit.angles.map((view,i)=>{
        const choice = control(view.title,()=>{
          img.src = view.src;
          const name = view.rebuilt ? view.title : exhibit.title;
          placard.querySelector('.placard-title').textContent = name;
          img.alt = view.rebuilt ? name : name + ' · ' + view.title;
          btn.setAttribute('aria-label', img.alt + ' — ' + ui.zoomHint);
          keys.forEach(k=>k.setAttribute('aria-pressed',String(k===choice)));
        });
        choice.setAttribute('aria-pressed',String(i===0));
        choices.appendChild(choice);
        return choice;
      });
      placard.appendChild(choices);
    }
    fig.appendChild(placard);
    return fig;
  }

  function openLineage(view) {
    state.lineageView=view;
    if(state.view==='scroll'&&lineageApi)lineageApi.restore(view);
    goToSlide(slideIndex('tech-lineage'));
  }

  function renderTimelineSection(container) {
    var ui = deckData.ui[state.lang];
    const en = state.lang === 'en';
    var laneMap = {};
    timelineData.lanes.forEach(function (l) { laneMap[l.id] = l; });

    var toolbar = el('div', 'tl-toolbar');
    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.placeholder = ui.tlSearchPlaceholder;
    searchInput.setAttribute('aria-label', ui.tlSearchPlaceholder);
    searchInput.value = state.tlQuery;

    var problemSelect = document.createElement('select');
    problemSelect.setAttribute('aria-label', ui.tlAllProblems);
    var allProblemOpt = el('option', '', ui.tlAllProblems);
    allProblemOpt.value = 'all';
    problemSelect.appendChild(allProblemOpt);
    timelineData.indexTopics.forEach(function (p) {
      var opt = el('option', '', p[state.lang].short);
      opt.value = p.id;
      problemSelect.appendChild(opt);
    });
    problemSelect.value = state.tlProblem;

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

    var originsBtn = el('button', 'ctrl-btn', ui.tlOriginsOnly);
    originsBtn.type = 'button';
    originsBtn.setAttribute('aria-pressed', String(state.tlOrigins));

    const openButton=control(timelineData.openLabel[state.lang],()=>{
      state.tlOpen=!state.tlOpen;
      updateList();
    },'ctrl-btn tl-open');
    openButton.title=en?'Show entries with open code or weights':'只看有开源实现或开放权重的条目';

    var resetBtn = el('button', 'ctrl-btn', ui.tlReset);
    resetBtn.type = 'button';

    var countEl = el('span', 'tl-count');
    toolbar.appendChild(searchInput);
    toolbar.appendChild(problemSelect);
    toolbar.appendChild(laneSelect);
    toolbar.appendChild(eraSelect);
    toolbar.appendChild(studioBtn);
    toolbar.appendChild(originsBtn);
    toolbar.appendChild(openButton);
    toolbar.appendChild(resetBtn);
    toolbar.appendChild(countEl);

    var list = el('ul', 'tl-list');
    var emptyMsg = el('p', 'slide-lead', ui.tlEmpty);
    emptyMsg.hidden = true;

    function pageLink(page, year, record) {
      const target = deckData.slides[page-1];
      const mapTarget=target.id==='multimodal-paths'&&record?.mapTarget;
      if(mapTarget)year=mapTarget.year;
      const link = control('P'+String(page).padStart(2,'0'),()=>{
        if(target.id==='tech-lineage'&&record)return openLineage({point:record.id});
        if (year) {
          state.pathLayer='all';
          state.pathExamples=!!mapTarget?.example;
          state.pathFit=true;
          state.tabs[target.id]=String(year);
          if (state.view==='scroll') {
            const article=document.getElementById('slide-'+target.id);
            article.querySelector('[data-era="'+year+'"]').click();
          }
        }
        goToSlide(page-1);
      },'tl-page');
      link.title = (en?'Related slide · ':'关联页 · ')+target[state.lang].title+(year?' · '+year:'');
      link.setAttribute('aria-label',link.textContent+' · '+link.title);
      return link;
    }

    function appendYear(year, entries) {
      const group = el('li','tl-picks');
      const details = el('details');
      details.open = !!state.tlQuery.trim() || state.tlLane!=='all' || state.tlProblem!=='all' || state.tlEra!=='all';
      const label = en?'Multimodal selections':'多模态选例';
      details.appendChild(el('summary','',year+' · '+label+' ('+entries.length+')'));
      const body = el('ul','tl-picks-body');
      for (const n of entries) {
        const row = el('li','tl-pick');
        const copy = n[state.lang];
        const title = el('div','');
        const localized = !en && /[一-龥]/.test(copy.display) && !n.name.includes(copy.display);
        title.appendChild(sourceLink(localized?copy.display+' · '+n.name:n.name,n.url));
        if (n.related.length) {
          title.append(en?' · Related tools ':' · 相关工具 ');
          for (const item of n.related) title.append(sourceLink(item.name,item.url),' ');
        }
        row.append(el('span','tl-route',copy.route),title,el('span','tl-use',copy.use));
        body.appendChild(row);
      }
      details.appendChild(body);
      group.append(details,pageLink(entries[0].pages[0],year));
      list.appendChild(group);
    }
    function updateList() {
      const search = timelineData.search(state.tlQuery);
      function includes(n) {
        if (state.tlLane !== 'all' && n.lane !== state.tlLane) return false;
        if (state.tlOpen && !timelineData.hasOpenResource(n)) return false;
        if (state.tlStudio && !n.studioWork) return false;
        if (state.tlProblem !== 'all' && n.problem !== state.tlProblem) return false;
        if (state.tlOrigins && n.role !== 'origin') return false;
        if (state.tlEra === 'pre2015' && n.year >= 2015) return false;
        if (state.tlEra === '2015-2019' && (n.year < 2015 || n.year > 2019)) return false;
        if (state.tlEra === '2020-2023' && (n.year < 2020 || n.year > 2023)) return false;
        if (state.tlEra === '2024-2026' && n.year < 2024) return false;
        return search(n);
      }
      const matches = timelineData.nodes.filter(includes);
      const picks = timelineData.selections.filter(includes);
      const years = new Map();
      for (const n of picks) {
        if (!years.has(n.year)) years.set(n.year,[]);
        years.get(n.year).push(n);
      }
      openButton.setAttribute('aria-pressed',String(state.tlOpen));
      countEl.textContent=matches.length+ui.tlCountSuffix+(state.tlOpen?'':' · '+picks.length+(en?' selections':' 个选例'));
      list.replaceChildren();
      list.scrollTop = 0;
      emptyMsg.hidden = matches.length + picks.length > 0;

      // Insert one compact disclosure after the dated entries for each year.
      const groups = Array.from(years,([year,entries])=>({year,entries}));
      matches.concat(groups).sort((a,b)=>a.year-b.year).forEach(function (n) {
        if (n.entries) return appendYear(n.year,n.entries);
        var lane = laneMap[n.lane] || { color: 'var(--accent)', zh: n.lane, en: n.lane };
        var copy = n[state.lang];
        var li = el('li', 'tl-node');
        li.dataset.technology=n.id;
        li.style.setProperty('--node-color', lane.color);

        var metaCol = el('div', 'tl-node-meta');
        metaCol.appendChild(el('span', 'tl-tag', n.date + ' · ' + (state.lang === 'en' ? lane.en : lane.zh)));
        metaCol.appendChild(el('h3', '', copy.name));
        metaCol.appendChild(el('span', 'tl-org', n.org));
        var track = timelineData.indexTopics.find(p=>p.id===n.problem);
        var badges = el('div', 'tl-badges');
        if (track) badges.appendChild(el('span', 'tl-badge is-problem', track[state.lang].short));
        if (n.role === 'origin') badges.appendChild(el('span', 'tl-badge is-origin', ui.tlOriginBadge));
        if (n.consistency) badges.appendChild(el('span', 'tl-badge is-consistency', ui.tlConsistencyBadge));
        if (n.studioWork) badges.appendChild(el('span', 'tl-badge is-studio', ui.tlStudioBadge));
        if (n.key) badges.appendChild(el('span', 'tl-badge', ui.tlKeyBadge));
        n.pages.forEach(page=>badges.appendChild(pageLink(page,null,n)));
        if (badges.children.length) metaCol.appendChild(badges);

        var bodyCol = el('div', 'tl-node-body');
        bodyCol.appendChild(el('p', '', copy.summary));
        bodyCol.appendChild(el('p', 'tl-delta', copy.delta));
        const {release,implementation}=n;
        if(implementation){
          const info=el('div','tl-release tl-implementation');
          info.append(el('span','tl-license','◆ '+implementation[state.lang]),
            sourceLink(implementation.project,implementation.code),
            el('span','tl-terms',(en?'Code license · ':'代码许可 · ')+implementation.license));
          bodyCol.appendChild(info);
        }
        if(release){
          const info=el('div','tl-release');
          const license=release[state.lang];
          info.append(el('span','tl-license',en?'◆ Weights':'◆ 权重许可'),
            release.terms?sourceLink(license,release.terms):el('span','',license));
          if(release.notice)info.appendChild(el('span','tl-terms',release.notice[state.lang]));
          bodyCol.appendChild(info);
        }
        if (n.url && (!release||![release.code,release.weights].includes(n.url))) {
          var a = el('a', 'source-link', ui.sourceLinkLabel + ' ↗');
          a.href = n.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          bodyCol.appendChild(a);
        }
        (n.sources || []).forEach(function (s) { bodyCol.append(' ', sourceLink(s.label,s.url)); });
        if(release){
          bodyCol.append(' ',sourceLink(en?'Inference code':'推理代码',release.code),
            ' ',sourceLink(en?'Model weights':'模型权重',release.weights));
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
    problemSelect.addEventListener('change', function () { state.tlProblem = problemSelect.value; updateList(); });
    originsBtn.addEventListener('click', function () {
      state.tlOrigins = !state.tlOrigins;
      originsBtn.setAttribute('aria-pressed', String(state.tlOrigins));
      updateList();
    });

    resetBtn.addEventListener('click', function () {
      state.tlLane = 'all';
      state.tlEra = 'all';
      state.tlStudio = false;
      state.tlOrigins = false;
      state.tlOpen = false;
      state.tlProblem = 'all';
      state.tlQuery = '';
      timelineSync();
    });
    // Match the stored filters after jumping from the problem tree.
    timelineSync = function () {
      searchInput.value = state.tlQuery;
      problemSelect.value = state.tlProblem;
      laneSelect.value = state.tlLane;
      eraSelect.value = state.tlEra;
      studioBtn.setAttribute('aria-pressed', String(state.tlStudio));
      originsBtn.setAttribute('aria-pressed', String(state.tlOrigins));
      updateList();
    };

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

  // Ping-pong without holding either end for a second tick. watchMotion owns
  // the timer lifetime, including tab changes and the long-view viewport.
  function framePlayback(host, en, count, current, show, buttonClass) {
    let playing = true, active = false, direction = 1, timer;
    const button = control('', ()=>{playing=!playing; sync();}, 'ctrl-btn '+buttonClass);
    function tick() {
      if (lightboxDialog?.open || outlineDialog?.open) return;
      const index = current();
      if (index === 0) direction = 1;
      if (index === count-1) direction = -1;
      show(index+direction);
    }
    function sync() {
      clearInterval(timer);
      button.textContent = playing ? (en?'Pause':'暂停') : (en?'Auto':'自动播放');
      button.setAttribute('aria-pressed',String(playing));
      if (active && playing) timer = setInterval(tick,1800);
    }
    watchMotion(host,()=>{active=true;sync();},()=>{active=false;sync();});
    sync();
    return {button, pause() { if (playing) {playing=false; sync();} }};
  }

  // Source plate 111 contains the training set, two columns of training
  // snapshots and a column of outputs. Reframe them without modifying the plate.
  function knightStudy(host,exhibit,en) {
    const board = el('div','knight-study');
    const t=(zh,english)=>en?english:zh;
    function row(kind,label,rects) {
      const figure=el('figure','knight-'+kind);
      const open=control('',()=>openLightbox(exhibit,exhibit.src),'knight-strip');
      open.setAttribute('aria-label',label+' · '+t('查看原图','View original plate'));
      for (const [x,y,w,h] of rects) {
        const tile=el('span','knight-tile');
        if (kind!=='data') tile.style.aspectRatio=w+'/'+h;
        const image=el('img');
        image.alt='';
        image.src=exhibit.src;
        image.style.width=1058/w*100+'%';
        image.style.left=-x/w*100+'%';
        if (kind!=='data') image.style.top=-y/h*100+'%';
        tile.appendChild(image);
        open.appendChild(tile);
      }
      const caption=el('figcaption','placard');
      caption.appendChild(el('span','placard-title',label));
      if(kind==='data') caption.appendChild(el('span','placard-meta',exhibit.meta));
      figure.append(open,caption);
      board.appendChild(figure);
    }
    row('data',t('棋马训练样本','Training set'),[[0,0,450,797]]);
    row('training',t('训练过程 · 马头和颈部逐渐成形','Training · The head and neck take shape'),
      [[484,56],[484,202],[484,346],[484,492],[484,638],[651,638]].map(([x,y])=>[x,y,158,126]));
    row('results',t('3D GAN 生成的五个棋马模型','Five knights generated by our 3D GAN'),
      [53,196,337,480,621].map(y=>[878,y,124,138]));
    host.appendChild(board);
  }

  // One set of cards preserves video playback and alignment as notes appear.
  function mountClipChain(stage,steps) {
    const chain=el('div','clip-chain');
    const variants=[];
    steps.forEach((step,i)=>{
      const node=el('section','clip-step');
      const heading=el('h3','clip-label');
      heading.append(el('span','',String(i+1).padStart(2,'0')),step.label);
      const card=buildExhibitCard(step.exhibit);
      node.append(heading,card);
      if(step.motion) {
        const turn=buildExhibitCard(step.motion);
        node.append(turn);
        variants.push({card,turn});
      }
      node.append(el('div','clip-credit',step.credit),el('p','clip-note',step.note));
      chain.append(node);
    });
    stage.append(chain);
    const video=chain.querySelector('[data-film="banana"] video');
    let excerpt=false, frame;
    function rewindAtQuarter() {
      if(excerpt && video.duration>0 && video.currentTime>=video.duration/4) video.currentTime=0;
    }
    function follow() {
      frame=null;
      if(!excerpt || video.paused || !video.isConnected) return;
      rewindAtQuarter();
      frame=requestAnimationFrame(follow);
    }
    function startExcerpt() {
      if(excerpt && frame==null) follow();
    }
    // The preview can be poster-only. The classroom and Pages versions reuse
    // one film so toggling the explanation never restarts the excerpt.
    video?.addEventListener('play',startExcerpt);
    video?.addEventListener('seeking',rewindAtQuarter);
    video?.addEventListener('timeupdate',rewindAtQuarter);
    return function showClipView(id) {
      const useExcerpt=id!=='comparison';
      chain.classList.toggle('two-up-grid',!useExcerpt);
      for(const {card,turn} of variants) {
        card.hidden=useExcerpt;
        turn.hidden=!useExcerpt;
      }
      if(!video || excerpt===useExcerpt) return;
      excerpt=useExcerpt;
      video.defaultPlaybackRate=video.playbackRate=excerpt ? .5 : 1;
      if(excerpt && video.readyState) video.currentTime=0;
      startExcerpt();
    };
  }

  function buildSequence(body, slide, copy, en) {
    var frames = copy.frames;
    const frameKey = copy.id ? slide.id + ':' + copy.id : slide.id;
    var selected = state.frames[frameKey] ?? copy.start;
    var sheet = el('div', 'sequence');
    var desk = el('div', 'sequence-desk');
    var contact = el('div', 'contact-print');
    var readout = el('output', 'frame-number');
    const playback = copy.autoReverse && frames.length>1 ?
      framePlayback(sheet,en,frames.length,()=>selected,show,'sequence-play') : null;
    function choose(i) { playback?.pause(); show(i); }
    var slider = range(en ? 'Choose a frame' : '选择画面', frames.length - 1, selected, choose);
    if (playback) slider.addEventListener('pointerdown',playback.pause);
    var buttons = frames.map(function (frame, i) {
      var button = control('', function () { choose(i); }, 'still-btn');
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
      selected = i;
      state.frames[frameKey] = i;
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
    if (playback) rail.appendChild(playback.button);
    desk.append(contact, rail);
    sheet.append(primary, desk);
    body.appendChild(sheet);
    show(selected);
  }

  // Stop pending range requests as well as playback when switching clips.
  function replaceFilm(screen,clip,extraClass) {
    releaseMotion(screen);
    pauseFilms(screen);
    const previous = screen.querySelector('video[data-url]');
    if (previous) {
      previous.replaceChildren();
      previous.removeAttribute('src');
      previous.load();
    }
    screen.replaceChildren(buildExhibitCard(clip,extraClass));
  }

  function buildFilmVersions(stage,slide,copy,lead) {
    const program = el('div','film-program');
    const versions = el('div','film-versions');
    const screen = el('div','stage-hero-wrap');
    versions.setAttribute('role','group');
    versions.setAttribute('aria-label',state.lang==='en'?'Film version':'影片版本');
    const choices = copy.filmLabels.map((label,i)=>{
      const button = control(label,()=>select(i));
      button.dataset.filmId = copy.exhibits[i].film;
      versions.appendChild(button);
      return button;
    });
    function select(i) {
      if (choices[i].getAttribute('aria-pressed')==='true') return;
      state.frames[slide.id] = i;
      choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
      const clip = copy.exhibits[i];
      lead.textContent = clip.hint || copy.lead;
      replaceFilm(screen,clip,'is-hero');
    }
    program.append(versions,screen);
    stage.appendChild(program);
    select(state.frames[slide.id] ?? 0);
  }

  // Advance only after real playback ends. Never time an iframe or move a hidden slide.
  function advanceFilm(stage, next) {
    const video = stage.querySelector('video[data-url]');
    if (!video) return;
    video.loop = false;
    video.addEventListener('ended',()=>{
      if (video.ended && video.isConnected && stage.contains(video) && !video.hidden &&
          motionAllowed() && activities.get(video.closest('.film-stage'))?.active) next();
    });
  }

  function buildFilmShelf(stage, slide, tab) {
    const key = slide.id + ':' + tab.id;
    const shelf = el('div','film-shelf');
    const screen = el('div','shelf-screen');
    const strip = el('div','contact-print shelf-choices');
    const choices = tab.playlist.map((clip,i)=>{
      const button = control('',()=>select(i),'still-btn');
      const img = el('img');
      img.src = clip.src;
      img.alt = '';
      const number = String(i+1).padStart(2,'0');
      button.append(img,el('span','',number+'  '+clip.title));
      strip.appendChild(button);
      return button;
    });
    function select(i) {
      state.frames[key] = i;
      choices.forEach((choice,j)=>choice.setAttribute('aria-pressed',String(j===i)));
      replaceFilm(screen,tab.playlist[i]);
      advanceFilm(screen,()=>select((i+1)%tab.playlist.length));
    }
    shelf.append(screen,strip);
    stage.appendChild(shelf);
    select(state.frames[key] ?? 0);
  }

  function buildPortraitStudy(stage, tab) {
    const card = buildExhibitCard(tab.exhibit);
    const board = el('div','portrait-board');
    const info = el('div','portrait-info');
    const frames = el('div','portrait-stills');
    const buttons = card.querySelectorAll('.film-actions button');
    info.append(el('h3','',tab.exhibit.title),el('div','',tab.exhibit.meta));
    tab.strip.forEach((frame,i)=>{
      const cue = tab.exhibit.cues[i];
      const target = buttons[i];
      const item = control('',target ? ()=>target.click() :
        ()=>openLightbox({...tab.exhibit,title:cue.label},frame.src),'portrait-stop');
      const img = el('img');
      img.src = frame.src;
      img.alt = '';
      item.append(img,el('span','',cue.time.toFixed(2)+' s  ·  '+cue.label));
      frames.append(item);
    });
    info.append(frames);
    const source = card.querySelector('.source-link');
    if (source) info.append(source);
    board.append(card,info);
    stage.append(board);
  }

  function compareOutlines(stage, slide, tab, en, lead) {
    const key = slide.id + ':' + tab.id;
    const wrap = el('div','line-gallery');
    const detail = el('div','line-detail');
    const choices = el('div','line-choices');
    const buttons = tab.comparisons.map((pair,i)=>{
      const btn = control('',()=>show(i),'still-btn');
      const img = el('img');
      img.src = pair.after.src;
      img.alt = '';
      btn.append(img,el('span','',pair.label));
      choices.appendChild(btn);
      return btn;
    });
    function show(i) {
      state.frames[key] = i;
      const pair = tab.comparisons[i];
      lead.textContent = pair.hint;
      buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)));
      detail.replaceChildren();
      buildWipe(detail,slide,pair,en);
    }
    wrap.append(detail,choices);
    stage.appendChild(wrap);
    show(state.frames[key] ?? 0);
  }

  // The early garden view is centred nine image-heights from the left edge.
  function gardenPanorama(stage, tab, en) {
    const wrap = el('div','panorama');
    const view = el('div','garden-window');
    const map = el('div','garden-map');
    const marker = el('div','garden-marker');
    const bar = el('div','garden-bar');
    const count = tab.panorama.length;
    let centre = state.frames.garden ?? 9/count;
    const position = range(en?'Garden panorama':'庭院全景位置',10000,0,n=>{
      set(visible()/2+(1-visible())*n/10000);
    });
    position.className = 'garden-position';
    const strip = el('div','garden-strip');
    for (const src of tab.panorama) {
      const img = el('img');
      img.alt = '';
      img.src = src;
      img.draggable = false;
      strip.appendChild(img);
    }
    view.setAttribute('role','img');
    view.setAttribute('aria-label',en?'Garden with a path, pond and pagoda':'长卷中的树荫步道、水池和塔');
    view.appendChild(strip);
    map.append(strip.cloneNode(true),marker,position);
    bar.append(
      control(en?'← Left end':'← 左端',()=>set(0)),
      control(en?'Tree and path':'树与步道',()=>set(9/count)),
      control(en?'Right end →':'右端 →',()=>set(1)),
      el('span','placard-meta','13,312 × 1,024  ·  IG 2022-09-01')
    );
    wrap.append(view,map,bar);
    stage.appendChild(wrap);
    const width = ()=>view.clientHeight*count;
    const visible = ()=>Math.min(1,view.clientWidth/width());
    function set(next) {
      if (!width()) return;
      const span = visible();
      centre = Math.max(span/2,Math.min(1-span/2,next));
      state.frames.garden = centre;
      const offset = centre-span/2;
      strip.style.width = width()+'px';
      strip.style.transform = 'translateX('+(-Math.round(width()*offset))+'px)';
      marker.style.width = (span*100)+'%';
      marker.style.left = (offset*100)+'%';
      position.value = Math.round(10000*offset/(1-span||1));
      position.setAttribute('aria-valuetext', Math.round(centre*100)+'%');
    }
    let start, origin;
    view.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0) return;
      view.setPointerCapture(e.pointerId);
      start = e.clientX;
      origin = centre;
    });
    view.addEventListener('pointermove',e=>{
      if (view.hasPointerCapture(e.pointerId)) set(origin+(start-e.clientX)/width());
    });
    view.addEventListener('wheel',e=>{
      if (Math.abs(e.deltaX)>Math.abs(e.deltaY)) {
        e.preventDefault();
        set(centre+e.deltaX/width());
      }
    },{passive:false});
    const observer = new ResizeObserver(()=>{
      if (view.isConnected) set(centre);
      else observer.disconnect();
    });
    observer.observe(view);
  }

  function buildWipe(body, slide, copy, en) {
    const wipeKey = copy.id ? slide.id + ':' + copy.id : slide.id;
    var value = state.wipes[wipeKey] ?? copy.start ?? 48;
    var wrap = el('div','wipe');
    var frame = el('div','wipe-frame');
    if (copy.square) frame.classList.add('is-square');
    if (copy.portrait) frame.classList.add('is-portrait');
    var original = el('img');
    var masks = el('img');
    original.src = copy.before.src;
    original.alt = copy.before.title;
    masks.src = copy.after.src;
    masks.alt = copy.after.title;
    const sr = copy.wipeStudy === 'sr';
    const percentLabel = sr ? el('output','wipe-percent') : null;
    var label = sr ? deckData.ui[state.lang].srCurtainLabel : (en ? 'Drag the divider' : '拖动分界线');
    var slider = range(label, 100, value, set);
    function set(percent) {
      state.wipes[wipeKey] = percent;
      frame.style.setProperty('--cut', percent + '%');
      slider.value = percent;
      if (percentLabel) percentLabel.value = percent + '%';
    }
    function move(e) {
      var box = frame.getBoundingClientRect();
      set(Math.round(100 * Math.max(0, Math.min(1, (e.clientX - box.left) / box.width))));
    }
    frame.addEventListener('pointerdown', function(e) { frame.setPointerCapture(e.pointerId); move(e); });
    frame.addEventListener('pointermove', function(e) { if (frame.hasPointerCapture(e.pointerId)) move(e); });
    frame.append(masks,original,el('span','wipe-line','↔'));
    var rail = el('div','sequence-rail');
    if (sr) {
      rail.append(el('span','',en?'Before':'超分前'),slider,el('span','',en?'After':'超分后'),percentLabel);
    } else if (copy.inspect) {
      rail.append(control(original.alt,()=>openLightbox(copy.before,copy.before.src),'inspect-plate'),
        slider,control(masks.alt,()=>openLightbox(copy.after,copy.after.src),'inspect-plate'));
    } else rail.append(el('span','',original.alt),slider,el('span','',masks.alt));
    wrap.append(frame, rail);
    if (copy.wipeStudy) {
      const comparison = el('div','wipe-study '+copy.wipeStudy+'-study');
      comparison.append(buildExhibitCard(copy.before),wrap,buildExhibitCard(copy.after));
      body.appendChild(comparison);
    } else body.appendChild(wrap);
    set(value);
  }

  function svgNode(tag, attributes) {
    var shape = document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attributes).forEach(function ([key, value]) { shape.setAttribute(key, value); });
    return shape;
  }

  // Both views share the same centre in the original 1078 × 1350 image.
  function buildLens(body, slide, copy, en) {
    const wrap = el('div','lens-wrap');
    const stage = el('div','lens-stage');
    const original = svgNode('svg',{viewBox:'0 0 1078 1350',role:'img','aria-label':copy.exhibit.title});
    const art = svgNode('image',{href:copy.exhibit.src,width:1078,height:1350});
    const mark = svgNode('rect',{fill:'none',stroke:'#ff3838','stroke-width':8});
    const shade = svgNode('path',{'fill-rule':'evenodd',fill:'#000','fill-opacity':0.28});
    original.append(art,shade,mark);
    const crop = svgNode('svg',{role:'img','aria-label':en?'Enlarged detail':'局部放大'});
    crop.appendChild(art.cloneNode());
    const preview = el('div','lens-preview');
    preview.appendChild(crop);
    stage.append(original,preview);
    const rail = el('div','lens-rail');
    const label = en?'Zoom':'放大倍数';
    const output = el('output','frame-number');
    const zoom = range(label,8,state.frames[slide.id] ?? 4.2,draw);
    zoom.min = '2';
    zoom.step = '0.1';
    function draw(magnification) {
      state.frames[slide.id] = magnification;
      zoom.value = magnification;
      output.value = magnification.toFixed(1)+'×';
      zoom.setAttribute('aria-valuetext',output.value);
      const side = 1350 / magnification;
      const x = 545-side/2, y = 600-side/2;
      for (const [attr,n] of Object.entries({x,y,width:side,height:side})) mark.setAttribute(attr,n);
      shade.setAttribute('d','M0 0H1078V1350H0Z M'+x+' '+y+'h'+side+'v'+side+'h-'+side+'Z');
      crop.setAttribute('viewBox',[x,y,side,side].join(' '));
    }
    rail.append(el('span','',label),zoom,output);
    wrap.append(stage,rail);
    body.appendChild(wrap);
    draw(state.frames[slide.id] ?? 4.2);
  }

  // A basic HTTP preview server may ignore Range requests. Cache seekable
  // classroom clips as blobs when native seeking is unavailable.
  const studyURLs = new Map();
  function freezeStudy(host,second,fps=10) {
    const video = host.querySelector('video');
    const prepare = prepareFilm.get(video);
    if (!prepare) return;
    prepare();
    video.pause();
    const target = second + .5/fps; // centre of the requested frame
    video.dataset.cued = String(target);
    const selected = ()=>video.isConnected && Number(video.dataset.cued) === target;
    async function seek() {
      if (!selected()) return;
      if (location.protocol === 'file:' || video.src.startsWith('blob:') ||
          (video.seekable.length && video.seekable.end(0) >= target)) {
        video.currentTime = target;
        return;
      }
      const url = video.currentSrc || video.dataset.url;
      if (!studyURLs.has(url)) {
        studyURLs.set(url,fetch(url).then(r=>{
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        }).then(blob=>URL.createObjectURL(blob)));
      }
      try {
        const src = await studyURLs.get(url);
        if (!selected()) return;
        video.addEventListener('loadedmetadata',seek,{once:true});
        video.src = src;
      } catch {
        studyURLs.delete(url);
        if (selected()) video.currentTime = target;
      }
    }
    if (video.readyState) seek();
    else video.addEventListener('loadedmetadata',seek,{once:true});
  }

  function buildResolution(body,copy,en) {
    const study = el('div','thesis-study size-study');
    const frame = el('div','sample-window');
    const image = new Image();
    const canvas = el('canvas');
    const side = el('div','size-copy');
    const question = el('h3','size-question',copy.question);
    const choices = el('div','era-tabs');
    const count = el('output','pixel-count');
    count.setAttribute('aria-live','off');
    const meter = el('div','memory-scale');
    const blocks = Array.from({length:16},()=>el('span'));
    meter.append(...blocks);
    meter.setAttribute('aria-hidden','true');
    const memory = el('p','memory-number');
    const note = el('p','', en
      ? 'VRAM limited our frame size in 2019. Large images still need VRAM for features and RAM for source files.'
      : '2019 年，显存限制了动画的分辨率。今天做大图，显存存放中间特征，内存装素材，两边的成本都要算。');
    const credit = el('div','placard');
    credit.append(el('span','placard-title',copy.exhibit.title),
      el('span','placard-meta',en?'Smaller views downsampled in the browser':'低分辨率图由浏览器缩小'),
      sourceLink(copy.exhibit.meta,copy.exhibit.sourceUrl));
    const sizes = [128,256,512];
    const playback = framePlayback(frame,en,sizes.length,()=>sizes.indexOf(state.sampleSize),
      i=>draw(sizes[i]),'resolution-play');
    const buttons = sizes.map(size=>{
      const button = control(size+' × '+size,()=>{playback.pause();draw(size);});
      choices.appendChild(button);
      return button;
    });
    choices.appendChild(playback.button);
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
    side.append(question,choices,count,meter,memory,note);
    study.append(frame,side,credit);
    body.appendChild(study);
    draw(state.sampleSize);
    image.src = copy.exhibit.src;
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
      status.textContent = !reveal ? (en?'Select the generated digit.':'选择由模型生成的数字。') :
        (index===tab.answer ? (en?'You spotted it. ':'猜中了。') : (en?'That one was handwritten. ':'这张是手写的。')) +
        (en?'C is a DCGAN output. The other samples come from MNIST.':'C 由 DCGAN 生成，另外三个来自 MNIST。');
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
    const controls = el('div','draft-controls');
    const count = el('output','draft-count');
    count.setAttribute('aria-live','off');
    const frames = tab.drafts;
    let index = 0, playing = true, visible = false, timer;
    const play = control('',()=>{ playing=!playing; sync(); },'ctrl-btn digit-play');
    const slider = range(en?'Training still':'训练记录',frames.length-1,0,i=>{
      playing=false;
      show(i);
    });
    const copy = el('div','draft-copy');
    copy.append(el('h3','',en?'The generator draws':'生成器练字'),
      el('p','',en?'Each square starts with its own fixed noise. As the generator learns, two loops take shape in the highlighted square.':'每一格都用各自固定的噪声起笔。生成器练了几轮，框里的两道圈慢慢连成了「8」。'),
      el('h3','',en?'The discriminator checks':'判别器评图'),
      el('p','',en?'It compares real handwriting with generated digits and checks its guesses. Its scores guide the generator’s next attempt.':'它看手写数字和生成的数字，再核对自己有没有猜对。生成器根据它的打分调整下一次的画法。'));
    // Follow training forwards. Hold the last result, then start a new loop.
    // Wait for each sheet to load so a slow connection cannot skip steps.
    function sync() {
      clearTimeout(timer);
      play.textContent=playing ? (en?'Pause':'暂停') : (en?'Play':'播放');
      play.setAttribute('aria-pressed',String(playing));
      if (!visible || !playing || !sheet.complete || !sheet.naturalWidth) return;
      const delay=index===0 ? 1050 : index===frames.length-1 ? 2200 : 480;
      timer=setTimeout(()=>show((index+1)%frames.length),delay);
    }
    function show(i) {
      const frame = frames[i];
      index = i;
      slider.value = i;
      sheet.src = focus.src = frame.src || frame.detailSrc;
      sheet.alt = count.value = frame.title;
      slider.setAttribute('aria-valuetext',frame.title);
      sync();
    }
    sheet.addEventListener('load',sync);
    controls.append(count,play);
    desk.append(detail,controls,slider);
    wrap.append(grid,desk,copy);
    stage.appendChild(wrap);
    show(0);
    watchMotion(wrap,()=>{ visible=true; sync(); },()=>{ visible=false; sync(); });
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

  function buildMultimodal(body,header,slide,copy,en) {
    header.parentElement.setAttribute('aria-label',copy.title);
    const wrap=el('div','stage-switcher-wrap paths-wrap');
    const bar=el('div','era-bar');
    const tabs=el('div','era-tabs');
    const frame=el('div');
    const legend=el('div','path-key');
    const stages={
      mature:en?'Mature':'成熟',
      early:en?'Early / developing':'早期 / 发展中',
      standard:en?'Conventional':'常规转换'
    };
    for (const [cls,label] of Object.entries(stages)) legend.appendChild(el('span',cls,label));
    legend.appendChild(el('span','direct',en?'Direct conversion':'直接转换'));
    legend.appendChild(el('span','via',en?'Extra step or input':'需补充输入或步骤'));
    const toolKey=el('span','tool',en?'AI calls software':'AI 调用软件');
    legend.appendChild(toolKey);
    const toggle=control('',()=>{
      pause();
      state.pathExamples=!state.pathExamples;
      render();
    });
    const counter=el('strong','path-count');
    counter.setAttribute('aria-live','polite');
    const inspector=el('div','path-inspector');
    inspector.setAttribute('aria-live','polite');
    const linkNames=en?{
      paper:'Paper',code:'Code',weights:'Weights',report:'Report',bench:'Results',geometry:'Geometry',api:'API',
      guide:'Guide',product:'Product',try:'Try',demo:'Project',plugin:'Plugin',preprint:'Preprint',
      release:'Release',status:'Status',export:'Export',modules:'Modules',
      genieReport:'Genie report',lingbotPaper:'LingBot paper',qwenReport:'Qwen report',qwenBench:'Qwen results',soundPaper:'Omni2Sound paper',ecoDemo:'EcoSplat demo',
      tripoImage:'Tripo image',atlasExport:'Atlas export',dvdPaper:'DVD paper',omniPaper:'OmniPoint paper',splatPaper:'TripoSplat paper'
    }:{
      paper:'论文',code:'代码',weights:'权重',report:'报告',bench:'评测',geometry:'几何榜',api:'API',
      guide:'用法',product:'产品',try:'试用',demo:'项目',plugin:'插件',preprint:'预印本',
      release:'发布',status:'状态',export:'导出',modules:'部分代码',
      genieReport:'Genie 介绍',lingbotPaper:'LingBot 论文',qwenReport:'千问报告',qwenBench:'千问评测',soundPaper:'Omni2Sound 论文',ecoDemo:'EcoSplat 演示',
      tripoImage:'Tripo 文生图',atlasExport:'Atlas 导出',dvdPaper:'DVD 论文',omniPaper:'OmniPoint 论文',splatPaper:'TripoSplat 论文'
    };
    // Keep a direction selected while switching eras.
    let pinnedRoute;
    function inspectGraph(keepRoute,picks) {
      const options=new Map(picks.map(p=>[p.id,p.choices]));
      const svg=frame.querySelector('svg');
      const nodes=Array.from(svg.querySelectorAll('.path-node'));
      const edges=Array.from(svg.querySelectorAll('.path-edge'));
      counter.textContent=edges.length+(en?' connections':' 条连接');
      const name=id=>nodes.find(n=>n.dataset.node===id).getAttribute('aria-label');
      const items=[...edges,...nodes];
      let locked=keepRoute?items.find(e=>e.hasAttribute('aria-pressed')&&
        (e.dataset.route===keepRoute||e.dataset.node===keepRoute)):null;
      function inspect(item) {
        pinnedRoute=locked?.dataset.route||locked?.dataset.node;
        const key=item?.dataset.node;
        const selected=key?edges.filter(e=>e.dataset.from===key || e.dataset.to===key):item?[item]:[];
        const targets=new Set(selected.flatMap(e=>[e.dataset.from,e.dataset.to]));
        svg.classList.toggle('is-filtered',!!item);
        svg.classList.toggle('is-arrow',!!item&&!key);
        for (const e of items) {
          e.classList.toggle('related',selected.includes(e)||targets.has(e.dataset.node));
          if(e.hasAttribute('aria-pressed')) e.setAttribute('aria-pressed',String(locked===e));
        }
        inspector.replaceChildren();
        inspector.hidden=!item;
        if(!item)return;
        if(key) {
          const inCount=selected.filter(e=>e.dataset.to===key).length;
          const count=en?inCount+' in · '+(selected.length-inCount)+' out':inCount+' 入 · '+(selected.length-inCount)+' 出';
          inspector.append(el('strong','',name(key)),el('span','',count+'　'+item.dataset.note));
        } else {
          const {direction,task,page,level,refs,full,kinds,mode}=item.dataset;
          const products=options.get(item.dataset.route);
          if(products.length) {
            const title=el('strong','path-comparison',direction);
            title.title=stages[level];
            inspector.appendChild(title);
            const list=el('ul','path-products');
            for(const product of products) {
              const row=el('li');
              const name=locked?sourceLink(product.display,product.url):el('b','',product.display);
              name.title=product.name;
              row.append(name,el('span','',product.use));
              list.appendChild(row);
            }
            inspector.appendChild(list);
          } else {
            const method=item.dataset.via==='true'?(en?'Extra steps':'需额外步骤'):(en?'One click':'一键转换');
            const title=svg.dataset.year==='Pre'?direction+' · '+method:full||direction;
            inspector.appendChild(el('strong','',title));
            const edition=item.dataset.edition;
            const carry=edition&&edition!==svg.dataset.year?(en?' · From ':' · 沿用 ')+edition:'';
            if(full)inspector.appendChild(el('span','path-brief',direction+' · '+(mode==='tool'?toolKey.textContent+' · ':'')+stages[level]+carry));
          }
          inspector.appendChild(el('span','path-advice',task));
          if(locked && refs) {
            const types=kinds.split(' ');
            refs.split(' ').forEach((url,i)=>{
              if(types[i]!=='option')inspector.appendChild(sourceLink(linkNames[types[i]]||types[i],url));
            });
          }
          if (page) {
            const index=deckData.slides.findIndex(s=>s.id===page);
            if(index!==-1) inspector.appendChild(control('P'+String(index+1).padStart(2,'0')+' ↗',()=>goToSlide(index),'ctrl-btn path-jump'));
          }
        }
        if(locked) inspector.appendChild(control(en?'Reset':'全部',()=>{locked=null;inspect(null);},'ctrl-btn'));
      }
      function toggleItem(item) {
        pause();
        locked=locked===item?null:item;
        inspect(locked);
      }
      svg.querySelectorAll('[role=button]').forEach(item=>{
        item.addEventListener('pointerenter',event=>{if(!playing&&!locked && event.pointerType==='mouse') inspect(item);});
        item.addEventListener('pointerleave',()=>{if(!locked) inspect(null);});
        item.addEventListener('click',()=>toggleItem(item));
        item.addEventListener('focus',()=>{if(!locked) inspect(item);});
        item.addEventListener('blur',()=>{if(!locked) inspect(null);});
        item.addEventListener('keydown',event=>{
          if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleItem(item);}
          if(event.key==='Escape'){event.stopPropagation();locked=null;inspect(null);}
        });
      });
      svg.addEventListener('click',event=>{
        if(!event.target.closest('[role=button]')) { locked=null;inspect(null); }
      });
      inspect(locked);
    }
    const fit=control('',()=>{
      state.pathFit=!state.pathFit;
      updateFit();
    },'ctrl-btn paths-fit');
    function updateFit() {
      frame.classList.toggle('show-all',state.pathFit);
      fit.textContent=state.pathFit?(en?'Zoom in':'放大'):(en?'Fit map':'全图');
    }
    const yearList=el('div','path-years');
    const years=copy.eras.map(item=>{
      const button=control(item.label||item.year,()=>{
        pause();
        selectYear(item);
      });
      button.dataset.era=item.year;
      return button;
    });
    yearList.append(...years);
    let playing=false,visible=false,timer;
    const play=control('',()=>{
      if(playing){pause();return;}
      playing=true;
      state.pathExamples=false;
      const index=copy.eras.findIndex(item=>item.year===wrap.dataset.year);
      // Starting from the last frame replays the timeline from 2015.
      selectYear(copy.eras[index<1||index===years.length-1?1:index]);
    },'ctrl-btn path-play');
    function selectYear(item){
      state.tabs[slide.id]=item.year;
      if(!item.pair)state.pathExamples=false;
      render(pinnedRoute);
    }
    function pause(){
      playing=false;
      syncPlay();
    }
    function syncPlay(){
      clearTimeout(timer);
      const end=wrap.dataset.year===copy.eras.at(-1).year;
      if(end)playing=false;
      play.setAttribute('aria-pressed',String(playing));
      play.textContent=playing?(en?'Pause':'暂停播放'):(en?'Play years':'逐年播放');
      if(playing&&visible)timer=setTimeout(()=>{
        const next=copy.eras.findIndex(item=>item.year===wrap.dataset.year)+1;
        selectYear(copy.eras[next]);
      },2000);
    }
    yearList.addEventListener('keydown',event=>{
      const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[event.key];
      if(!step)return;
      event.preventDefault();
      event.stopPropagation();
      const next=years[years.indexOf(event.target)+step];
      if(next){next.focus();next.click();}
    });
    const layers=[
      ['all',en?'All':'全部模态'],['media',en?'Media':'声画与交互'],['space',en?'Vector / 3D':'矢量与三维']
    ].map(([id,label])=>control(label,()=>{
      pause();
      state.pathLayer=id;
      state.pathExamples=false;
      render();
    },'ctrl-btn paths-'+id));
    const filters=el('div','path-filters');
    filters.append(...layers,fit);
    tabs.append(yearList,play,filters,toggle);
    bar.append(tabs,legend);
    wrap.append(bar,frame,counter,inspector);
    body.appendChild(wrap);
    function render(keepRoute) {
      const current=copy.eras.find(x=>x.year===state.tabs[slide.id])||copy.eras.at(-1);
      const {year}=current,layer=state.pathLayer;
      const from=wrap.dataset.year;
      wrap.dataset.year=year;
      syncPlay();
      legend.querySelector('.standard').textContent=year==='Pre'?(en?'One click':'一键转换'):stages.standard;
      const examples=state.pathExamples&&!!current.pair;
      toggle.hidden=!current.pair;
      for(const btn of layers) btn.setAttribute('aria-pressed',String(!examples&&btn.classList.contains('paths-'+layer)));
      header.querySelector('.slide-lead').textContent=examples?current.hint:copy.lead;
      counter.hidden=inspector.hidden=examples;
      years.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(copy.eras[i]===current)));
      toggle.textContent=examples?(en?'Show map':'看转换图'):(en?'Show example':'看案例');
      legend.hidden=fit.hidden=examples;
      frame.replaceChildren();
      frame.className=examples?'two-up-grid':'diagram-frame paths-frame';
      if (examples) {
        current.pair.forEach(item=>frame.appendChild(buildExhibitCard(item)));
        frame.removeAttribute('tabindex');
        frame.removeAttribute('aria-label');
      } else {
        frame.tabIndex=0;
        frame.setAttribute('aria-label',en?'Workflow diagram. Scroll sideways on small screens.':'多模态转换图，窄屏可横向滑动');
        updateFit();
        const picks=window.AI_ART_PATH_PICKS(year,layer,en?'en':'zh');
        renderSvgInto(frame,slide.diagram,{year,yearLabel:current.label||year,layer,picks});
        toolKey.hidden=!frame.querySelector('[data-mode="tool"]');
        inspectGraph(keepRoute,picks);
        if((from==='Pre'||+from<+year)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          for(const edge of frame.querySelectorAll('.path-edge[data-since]')){
            if(+edge.dataset.since>(Number(from)||0)){
              edge.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'});
            }
          }
        }
      }
    }
    render();
    watchMotion(wrap,()=>{visible=true;syncPlay();},()=>{visible=false;syncPlay();});
  }

  function buildStoryboard(body,header,slide,copy,en) {
    const wrap=el('div','stage-switcher-wrap cai-wrap');
    const controls=el('div','era-tabs');
    const stage=el('div','cai-stage');
    const story = el('div','cai-story');
    const stack=el('div','cai-collection');
    stack.setAttribute('role','group');
    stack.setAttribute('aria-label',en?'Examples from the artist’s archive':'作品档案示例');
    copy.collection.forEach(work=>{
      const thumb=control('',()=>openLightbox(work,work.src),'cai-thumb');
      const image=el('img');
      image.alt=work.title;
      image.src=work.src;
      thumb.title=work.title+' · '+work.meta;
      thumb.append(image);
      stack.appendChild(thumb);
    });
    const ex = copy.exhibit;
    const btn = control('',()=>openLightbox(ex,ex.src),'story-shot');
    const img = el('img');
    img.alt = ex.title;
    img.width = 900;
    img.height = 289;
    img.src = ex.src;
    btn.appendChild(img);
    // Show the setup/feedback before the ignition. The zoom preserves the source strip.
    for (const [start,end,offset] of [[565,900,403],[403,565,738]]) {
      const pane=el('span','story-crop');
      pane.setAttribute('aria-hidden','true');
      pane.style.left=100*offset/img.width+'%';
      pane.style.width=100*(end-start)/img.width+'%';
      pane.style.backgroundImage='url("'+ex.src+'")';
      pane.style.backgroundSize=100*img.width/(end-start)+'% 100%';
      pane.style.backgroundPositionX=100*start/(img.width-end+start)+'%';
      btn.append(pane);
    }
    const labels = el('ol','story-labels');
    // On small screens spread the labels out, keeping the same image anchors.
    const leaders = ['above','below'].map(side=>svgNode('svg',{
      class:'story-leaders '+side,viewBox:'0 0 1059 40',preserveAspectRatio:'none','aria-hidden':true
    }));
    copy.steps.forEach(({position,title,caption},i)=>{
      const step = el('li','story-title');
      const column = (Math.floor(i/2)+.5)/4;
      const x = column * 1059;
      step.style.setProperty('--anchor',position/1059*100+'%');
      step.style.setProperty('--column',column*100+'%');
      leaders[i%2].appendChild(svgNode('path',{d:`M${x} 0 V5 L${position} 35 V40`,'vector-effect':'non-scaling-stroke'}));
      step.append(el('span','',String(i+1).padStart(2,'0')),el('b','',title),el('small','',caption));
      labels.appendChild(step);
    });
    story.append(stack,btn,labels,...leaders);
    const buttons=copy.tabs.map(tab=>control(tab.label,()=>display(tab)));
    controls.append(...buttons);
    wrap.append(controls,stage);
    body.appendChild(wrap);

    function study(work) {
      const fig=el('figure','cai-study');
      if (work.clip) {
        const video=el('video');
        video.loop=video.muted=video.defaultMuted=video.playsInline=video.controls=true;
        video.poster=work.src;
        video.setAttribute('aria-label',work.title);
        let resume=true;
        watchMotion(fig,()=>{
          if(!video.src) video.src='assets/media/'+work.clip+'.mp4';
          if(resume) video.play().catch(()=>{ /* Keep native controls for manual playback. */ });
        },()=>{resume=!video.paused;video.pause();});
        const scene=el('div','cai-scene');
        scene.append(video);
        for (const n of work.clip==='cai-live'?['06','07']:['08']) {
          const mark=el('span','cai-number',n);
          mark.setAttribute('aria-hidden','true');
          mark.dataset.step=n;
          scene.append(mark);
        }
        fig.append(scene);
      } else {
        const button=control('',()=>openLightbox(work,work.src),'cai-zoom');
        const img=el('img');
        img.alt=work.title;
        img.src=work.src;
        button.appendChild(img);
        fig.appendChild(button);
      }
      const cap=el('figcaption');
      cap.appendChild(el('b','',work.title));
      if(stage.dataset.tab!=='layers') cap.appendChild(sourceLink(work.meta,work.sourceUrl));
      fig.appendChild(cap);
      return fig;
    }
    function display(tab) {
      releaseMotion(stage);
      stage.replaceChildren();
      stage.dataset.tab=state.tabs[slide.id]=tab.id;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(copy.tabs[i]===tab)));
      header.querySelector('.slide-lead').textContent=tab.hint||copy.lead;
      if(tab.id==='process') stage.appendChild(story);
      else if(tab.id==='layers') {
        for(const start of [0,2]) {
          const row=el('div','cai-pair');
          row.append(...tab.exhibits.slice(start,start+2).map(study));
          stage.append(row);
        }
      } else stage.append(...(tab.exhibits||[tab.exhibit]).map(study));
    }
    display(copy.tabs.find(t=>t.id===state.tabs[slide.id])||copy.tabs[0]);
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
    const again = control(en?'↺  Back to the model':'↺  返回模型',()=>show(1),'studio-return');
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

  function goToExample(index, tab) {
    const target = deckData.slides[index];
    if (!target) return;
    if (tab) {
      const i = target[state.lang].tabs.findIndex(item=>item.id===tab);
      if (i < 0) return;
      state.tabs[target.id] = tab;
      if (state.view === 'scroll') {
        const article = document.getElementById('slide-'+target.id);
        const button = article.querySelectorAll('.era-tabs button')[i];
        if (button?.getAttribute('aria-pressed') === 'false') button.click();
      }
    }
    goToSlide(index);
  }

  // Keep a single focusable button. On narrow screens use the navigation bar
  // rather than wrapping the tab strip or covering the artwork.
  const compactDeck = matchMedia('(max-width:900px), (max-height:560px)');
  function placeComparison() {
    const footerLink = progressEl.parentElement.querySelector('.case-jump');
    if (state.view !== 'deck' || printing) {
      footerLink?.remove();
      return;
    }
    const slot = stage.querySelector('.case-slot');
    if (!slot || slot.firstChild) footerLink?.remove();
    if (!slot) return;
    if (compactDeck.matches && slot.firstChild) progressEl.after(slot.firstChild);
    if (!compactDeck.matches && footerLink && !slot.firstChild) slot.appendChild(footerLink);
  }
  compactDeck.addEventListener('change', placeComparison);

  function showComparison(article, row, slide, tab) {
    row.querySelector('.case-slot')?.remove();
    const matches = end => end.id === slide.id && end.tab === tab;
    const pair = deckData.comparisons.find(ends=>ends.some(matches));
    if (!pair) return;
    const target = pair.find(end=>!matches(end));
    const index = slideIndex(target.id);
    const label = target.label[state.lang];
    const number = 'P'+String(index+1).padStart(2,'0');
    const button = control('', event=>{
      goToExample(index,target.tab);
      if (event.detail === 0) {
        const root = state.view==='deck' ? document : document.getElementById('slide-'+target.id);
        root.querySelector('.case-jump')?.focus({preventScroll:true});
      }
    },'case-jump');
    button.title = (state.lang==='en'?'Compare with ':'对照 ')+number+' · '+label;
    button.setAttribute('aria-label',button.title);
    const forward = index > Number(article.dataset.slideIndex);
    const page = el('span','case-page',forward ? number+' →' : '← '+number);
    const name = el('span','case-name',label);
    const short = el('span','case-short',target.short[state.lang]);
    if (forward) button.append(name,short,page);
    else button.append(page,short,name);
    const slot = el('div','case-slot');
    slot.appendChild(button);
    // The six Sora tabs fill their row. Use the gap before the chapter instead.
    row.insertBefore(slot,row.querySelector('.problem-pill, .act-pill'));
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
    var slideProblem = slide.problem && problemById(slide.problem);
    if (slideProblem) {
      var pillText = ui.problemPrefix + slideProblem[lang].short;
      var pill = control(pillText, function () {
        state.activeProblem = slideProblem.id;
        if (problemMapApi) problemMapApi.select(slideProblem.id);
        goToSlide(slideIndex('problem-map'));
      }, 'problem-pill');
      pill.style.setProperty('--problem-color', 'var(--lane-' + slideProblem.lane + ')');
      pill.setAttribute('aria-label', pillText + ' (' + slideProblem.posedYear + ')');
      pill.title = ui.problemPillAria + slideProblem[lang].short;
      topRow.appendChild(pill);
    }
    if (slide.act) {
      var isFramework = slide.id === 'multimodal-paths' || slide.id === 'problem-map' || slide.id === 'tech-lineage' || slide.id === 'timeline-appendix';
      var actLabel = isFramework ? ui.outlineFramework : slide.act[lang];
      topRow.appendChild(el('span', 'act-pill', actLabel + '  /  ' + String(idx + 1).padStart(2,'0')));
    }
    if (hasPending(copy)) topRow.appendChild(el('strong','temp-tag','TEMP'));
    header.appendChild(topRow);
    header.appendChild(el(useH1 ? 'h1' : 'h2', 'slide-title', copy.title));
    if (copy.lead) header.appendChild(el('p', 'slide-lead', copy.lead));
    article.appendChild(header);
    if (slide.layout !== 'stage-switcher') showComparison(article,topRow,slide);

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
        stageWrap.dataset.subject = c.id;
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

      const story = copy.story ? window.AI_ART_GAN.mount(stepFrame,copy,en,state.frames,openLightbox,updateStep) : null;
      function updateStep(nextStep) {
        state.steps[slide.id] = Math.max(0, Math.min(totalSteps - 1, nextStep));
        stepTabs.querySelectorAll('button').forEach(function (b, bIdx) {
          b.setAttribute('aria-pressed', String(bIdx === state.steps[slide.id]));
        });
        stepPrevBtn.disabled = state.steps[slide.id] <= 0;
        stepNextBtn.disabled = state.steps[slide.id] >= totalSteps - 1;
        const step = state.steps[slide.id];
        if (copy.hints) header.querySelector('.slide-lead').textContent = copy.hints[step];
        if (story) story(step);
        else { stepFrame.replaceChildren(); renderSvgInto(stepFrame,slide.diagram,step); }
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

      var fullSteps = el('div', 'stage-switcher-wrap story-wrap');
      fullSteps.append(stepBar, stepFrame);
      body.appendChild(fullSteps);
    } else if (slide.layout === 'bird-study') {
      window.AI_ART_THESIS.birdStudy(body,copy,en,{el,control,zoom:openLightbox,watchMotion});
    } else if (slide.layout === 'stage-switcher') {
      var swTabsData = copy.tabs || [];
      var activeTabId = state.tabs[slide.id] || (swTabsData[0] && swTabsData[0].id);
      var activeTab = swTabsData.find(function (t) { return t.id === activeTabId; }) || swTabsData[0];

      var swWrap = el('div', 'stage-switcher-wrap');
      var swBar = el('div', 'era-bar');
      var swTabs = el('div', 'era-tabs');
      var swStage = el('div', 'stage-hero-wrap');
      const showClipView = copy.clipChain && mountClipChain(swStage,copy.clipChain);

      function renderSwStage(tObj) {
        if (!tObj) return;
        swStage.dataset.tab = tObj.id;
        showComparison(article,slide.id === 'sora' ? topRow : swBar,slide,tObj.id);
        header.querySelector('.slide-title').textContent = tObj.heading || copy.title;
        header.querySelector('.slide-lead').textContent = tObj.hint || copy.lead;
        if (showClipView) return showClipView(tObj.id);
        releaseMotion(swStage);
        pauseFilms(swStage);
        swStage.replaceChildren();
        swBar.querySelector('.key-pages')?.remove();
        if (tObj.study === 'memory') {
          buildResolution(swStage,tObj,en);
        } else if (tObj.study) {
          window.AI_ART_THESIS.mount(swStage,tObj,en,{
            el,control,card:buildExhibitCard,zoom:openLightbox,freeze:freezeStudy,bar:swBar,watchMotion,
            select(id) { swTabs.children[swTabsData.findIndex(item=>item.id===id)].click(); }
          });
        } else if (tObj.exhibit?.stereo) {
          window.AI_ART_STEREO.mount(swStage,tObj.exhibit,en,()=>openLightbox(tObj.exhibit,tObj.exhibit.src));
        } else if (tObj.exhibit?.knights) {
          knightStudy(swStage,tObj.exhibit,en);
        } else if (tObj.guidance) {
          window.AI_ART_GUIDANCE.mount(swStage,tObj,en);
        } else if (tObj.panorama) {
          gardenPanorama(swStage,tObj,en);
        } else if (tObj.comparisons) {
          compareOutlines(swStage,slide,tObj,en,header.querySelector('.slide-lead'));
        } else if (tObj.quiz) {
          digitVote(swStage,tObj,en);
        } else if (tObj.drafts) {
          digitPractice(swStage,tObj,en);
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
        } else if (tObj.playlist) {
          buildFilmShelf(swStage,slide,tObj);
        } else if (tObj.strip) {
          buildPortraitStudy(swStage,tObj);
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
        } else if (tObj.processSteps) {
          const flow=el('ol','studio-process');
          for(const [title,description] of tObj.processSteps) {
            const step=el('li');
            step.append(el('strong','',title),el('p','',description));
            flow.append(step);
          }
          const images=el('div','studio-photos');
          images.append(...tObj.exhibits.map(item=>buildExhibitCard(item)));
          const spread=el('div','studio-spread');
          spread.append(images);
          swStage.append(flow,spread);
        } else if (tObj.exhibits && tObj.exhibits.length) {
          var swTwo = el('div', tObj.exhibits.length === 2 ? 'two-up-grid' : 'gallery-grid');
          tObj.exhibits.forEach(ex=>swTwo.appendChild(buildExhibitCard(ex)));
          if (tObj.process) {
            swTwo.classList.add('image-process');
            const arrow=el('span','process-arrow',tObj.process);
            swTwo.firstChild.after(arrow);
          }
          if(tObj.paired) linkPair(swTwo,en);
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
        const group = copy.autoAdvance;
        if (group?.includes(tObj.id)) {
          const next = group[(group.indexOf(tObj.id)+1)%group.length];
          advanceFilm(swStage,()=>swTabs.children[swTabsData.findIndex(tab=>tab.id===next)].click());
        }
      }

      swTabsData.forEach(function (tObj) {
        var btn = el('button', 'ctrl-btn', tObj.label);
        if (tObj.filmYear && tObj.exhibit?.film) {
          const thumb=el('img');
          thumb.alt='';
          thumb.src=tObj.exhibit.src;
          const label=el('span','work-label',tObj.label);
          label.prepend(el('span','work-year',String(tObj.filmYear)));
          btn.replaceChildren(thumb,label);
          btn.setAttribute('aria-label',(en?'View ':'查看 ')+tObj.filmYear+' · '+tObj.exhibit.title);
        }
        if (hasPending(tObj)) btn.appendChild(el('strong','temp-tag','TEMP'));
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(activeTab && tObj.id === activeTab.id));
        btn.addEventListener('click', function () {
          state.tabs[slide.id] = tObj.id;
          swTabs.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          renderSwStage(tObj);
          if (state.view==='deck') placeComparison();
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
      if (copy.paired) linkPair(twoGrid,en);
      body.appendChild(twoGrid);
    } else if (slide.layout === 'sr-compare') {
      var srStage = el('div', 'sr-compare-stage');
      var srBar = el('div', 'era-bar');
      var srTabs = el('div', 'era-tabs');
      var srContent = el('div', 'stage-hero-wrap');

      var srModes = [
        ['compare', en ? 'Before and after' : '超分对照'],
        ['method', en ? 'How it works' : '原理图解']
      ];
      srModes.forEach(function ([mode, label]) {
        srTabs.appendChild(control(label, function () { state.srMode = mode; renderSrMode(); }));
      });

      function renderSrMode() {
        function setHeading(title,lead) {
          header.querySelector('.slide-title').textContent = title || (en?'Colouring new pixels':'新像素的颜色从哪里来？');
          header.querySelector('.slide-lead').textContent = lead || copy.explanation;
        }
        srStage.dataset.mode = state.srMode;
        srModes.forEach(function ([mode], i) {
          srTabs.children[i].setAttribute('aria-pressed', String(state.srMode === mode));
        });
        var comparison = state.srMode === 'compare';
        header.querySelector('.slide-kicker').textContent = comparison ? 'SCI-Arc   ·   2018   /   ' + copy.kicker : copy.kicker;
        srContent.replaceChildren();
        if (state.srMode === 'method') {
          window.AI_ART_SR.mount(srContent,en,setHeading);
        } else {
          setHeading(copy.title,copy.lead);
          buildWipe(srContent,slide,copy,en);
        }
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
      if (copy.filmLabels) {
        buildFilmVersions(hoStage,slide,copy,header.querySelector('.slide-lead'));
      } else if (exItems.length >= 2) {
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
      if (copy.archiveDiagram) {
        ovHead.appendChild(control(en?'Lecture diagram':'原稿图解',
          ()=>openLightbox(copy.archiveDiagram,copy.archiveDiagram.src),'ctrl-btn archive-diagram'));
      }
      ovClose.classList.add('overlay-close');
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
        refreshMotion();
        if (open) pauseFilms(hoStage);
        if (open) ovClose.focus();
      }
      hoToggle.addEventListener('click', function () { setOverlayOpen(ovPanel.hidden); });
      ovClose.addEventListener('click', function () { setOverlayOpen(false); hoToggle.focus(); });

      hoStage.appendChild(ovPanel);
      body.appendChild(hoStage);
    } else if (slide.layout === 'storyboard') {
      topRow.insertBefore(control(en?'Original diagram':'原稿图解',
        ()=>openLightbox(copy.archiveDiagram,copy.archiveDiagram.src),'ctrl-btn archive-diagram'),
        topRow.querySelector('.problem-pill,.act-pill'));
      buildStoryboard(body,header,slide,copy,en);
    } else if (slide.layout === 'interactive-multimodal') {
      buildMultimodal(body,header,slide,copy,en);
    } else if (slide.layout === 'studio-loop') {
      buildStudioLoop(body,copy,en);
    } else if (slide.layout === 'problem-map') {
      problemMapApi = window.AI_ART_PROBLEMS.mount(body, en, {
        slides: deckData.slides,
        timeline: timelineData,
        activeProblem: state.activeProblem,
        onSelectProblem: function (id) { state.activeProblem = id; },
        onGoSlide: goToExample,
        onOpenLineage: function (id) {
          openLineage({problem:id});
        },
        onOpenTimeline: function (id) {
          state.tlProblem = id;
          state.tlLane = 'all';
          state.tlEra = 'all';
          state.tlStudio = false;
          state.tlOrigins = false;
          state.tlOpen = false;
          state.tlQuery = '';
          if (timelineSync) timelineSync();
          goToSlide(slideIndex('timeline-appendix'));
        }
      });
    } else if (slide.layout === 'lineage') {
      lineageApi = window.AI_ART_LINEAGE.mount(body, en, {
        initialView: state.lineageView,
        onViewChange: function (view) { state.lineageView = view; }
      });
    } else if (slide.layout === 'timeline') {
      renderTimelineSection(body);
    }

    article.appendChild(body);

    return article;
  }

  function renderChromeText() {
    var ui = deckData.ui[state.lang];
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
    document.title = ui.docTitle;

    var map = {
      deckLabel: ui.deckLabel,
      statusBadge: ui.statusBadge + ' · ' + deckData.slides.length + (state.lang === 'en' ? ' slides' : ' 页'),
      outlineBtn: ui.outline,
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
    if (fullscreenBtn) {
      fullscreenBtn.hidden = !document.fullscreenEnabled;
      fullscreenBtn.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    }
    document.body.classList.toggle('is-fullscreen', Boolean(document.fullscreenElement));
    updateThemeButtonLabel();
  }

  function renderStage(announce) {
    if (!stage) return;
    releaseMotion(stage);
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

    placeComparison();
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
      var focusInDots = dotsEl.contains(document.activeElement);
      dotsEl.replaceChildren();
      deckData.slides.forEach(function (slide, idx) {
        var prev = idx > 0 ? deckData.slides[idx - 1] : null;
        var chapterStart = prev && (slide.act?.id !== prev.act?.id || slide.id === 'multimodal-paths');
        var btn = el('button', 'dot-btn' + (chapterStart ? ' is-chapter-start' : ''));
        btn.type = 'button';
        var title = slide[state.lang].title;
        btn.setAttribute('aria-label', (idx + 1) + '. ' + title);
        btn.setAttribute('title', (idx + 1) + '. ' + title);
        // Arrow keys navigate the deck. Tab should leave this control in one step.
        btn.tabIndex = idx === state.index ? 0 : -1;
        if (idx === state.index) btn.setAttribute('aria-current', 'step');
        btn.addEventListener('click', function () { goToSlide(idx); });
        dotsEl.appendChild(btn);
      });
      if (focusInDots) dotsEl.children[state.index]?.focus({ preventScroll: true });
    }
  }

  function renderOutline() {
    if (!outlineBody) return;
    outlineBody.replaceChildren();
    var ui = deckData.ui[state.lang];
    if (outlineTitle) outlineTitle.textContent = state.outlineMode === 'problem' ? ui.outlineProblemTitle : ui.outlineTitle;

    var modes = el('div', 'outline-mode-tabs');
    [['chapter', ui.outlineByChapter], ['problem', ui.outlineByProblem]].forEach(function (mode) {
      var tab = control(mode[1], function () {
        if (state.outlineMode === mode[0]) return;
        // Keep the controls mounted so Tab continues from the activated button.
        state.outlineMode = mode[0];
        modes.querySelectorAll('button').forEach(function (button) {
          button.setAttribute('aria-pressed', String(button === tab));
        });
        if (outlineTitle) outlineTitle.textContent = mode[0] === 'problem' ? ui.outlineProblemTitle : ui.outlineTitle;
        fillGroups();
      }, 'ctrl-btn');
      tab.setAttribute('aria-pressed', String(state.outlineMode === mode[0]));
      modes.appendChild(tab);
    });
    var search = el('input', 'outline-search');
    search.type = 'search';
    search.value = state.outlineQuery;
    search.placeholder = ui.outlineSearchPlaceholder;
    search.setAttribute('aria-label', ui.outlineSearchPlaceholder);
    modes.appendChild(search);
    outlineBody.appendChild(modes);

    var status = el('p', 'visually-hidden');
    status.setAttribute('role', 'status');
    outlineBody.appendChild(status);
    var groupsHost = el('div', 'outline-groups');
    outlineBody.appendChild(groupsHost);
    var firstMatchIdx = null;

    function fillGroups() {
      groupsHost.replaceChildren();
      var raw = state.outlineQuery.trim();
      var q = raw.toLowerCase();
      var numMatch = /^p?0*(\d+)$/i.exec(raw);
      var targetNum = numMatch ? parseInt(numMatch[1], 10) : null;
      var matches = function (slide, idx) {
        if (!q) return true;
        // A valid slide number takes precedence over partial matches in dates.
        if (targetNum >= 1 && targetNum <= deckData.slides.length) return idx + 1 === targetNum;
        var copy = slide[state.lang];
        return (copy.title || '').toLowerCase().includes(q) ||
          (copy.kicker || '').toLowerCase().includes(q) ||
          (slide.act ? slide.act[state.lang] : '').toLowerCase().includes(q) ||
          ('p' + String(idx + 1).padStart(2, '0')).includes(q);
      };
      firstMatchIdx = null;

      var groups = [];
      var groupMap = {};
      if (state.outlineMode === 'problem') {
        problemList.forEach(function (p, order) {
          var copy = p[state.lang];
          groupMap[p.id] = {
            title: String(order + 1).padStart(2, '0') + ' · ' + copy.short + ' (' + p.posedYear + ')',
            note: copy.question,
            items: []
          };
          groups.push(groupMap[p.id]);
        });
        groupMap.other = { title: ui.outlineFramework, items: [] };
        groups.push(groupMap.other);
        deckData.slides.forEach(function (slide, idx) {
          if (matches(slide, idx)) groupMap[slide.problem || 'other'].items.push({ slide: slide, idx: idx });
        });
      } else {
        deckData.slides.forEach(function (slide, idx) {
          var actId = slide.act ? slide.act.id : 'other';
          if (!groupMap[actId]) {
            groupMap[actId] = { title: slide.act ? slide.act[state.lang] : '', items: [] };
            groups.push(groupMap[actId]);
          }
          if (matches(slide, idx)) groupMap[actId].items.push({ slide: slide, idx: idx });
        });
      }

      var matchCount = groups.reduce(function (count, group) { return count + group.items.length; }, 0);
      var en = state.lang === 'en';
      status.className = matchCount ? 'visually-hidden' : 'outline-empty';
      status.textContent = !q ? '' : matchCount
        ? (en ? matchCount + (matchCount === 1 ? ' matching slide' : ' matching slides') : '找到 ' + matchCount + ' 页')
        : (en ? 'No matching slides. Try a title or page number.' : '没有找到相关页面，请换个标题关键词或输入页码。');
      groups.forEach(function (grp) {
        if (q && !grp.items.length) return;
        var sec = el('section', '');
        if (grp.title) sec.appendChild(el('h2', 'outline-act-title', grp.title));
        if (grp.note) sec.appendChild(el('p', 'outline-act-note', grp.note));
        var ul = el('ol', 'outline-list');
        grp.items.forEach(function (entry) {
          if (firstMatchIdx === null) firstMatchIdx = entry.idx;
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
        groupsHost.appendChild(sec);
      });
    }

    search.addEventListener('input', function () {
      state.outlineQuery = search.value;
      fillGroups();
    });
    search.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.isComposing && firstMatchIdx !== null && state.outlineQuery.trim()) {
        ev.preventDefault();
        if (outlineDialog && outlineDialog.open) outlineDialog.close();
        goToSlide(firstMatchIdx);
      }
    });
    fillGroups();
  }

  function goToSlide(nextIdx) {
    var clamped = Math.max(0, Math.min(nextIdx, deckData.slides.length - 1));
    if (clamped === state.index && state.view === 'deck') return;
    state.index = clamped;
    writeSlideHash();
    if (state.view === 'scroll') {
      document.getElementById('slide-' + deckData.slides[clamped].id).scrollIntoView({block:'start'});
      renderOutline();
    } else {
      renderStage(true);
      window.scrollTo(0,0);
    }
  }

  function writeSlideHash() {
    const hash = '#s' + (state.index + 1);
    if (location.hash === hash) return;
    try { window.history.replaceState(null, '', hash); }
    catch (_) { window.location.hash = hash; }
  }

  function syncReadingPosition() {
    if (state.view !== 'scroll' || printing) return;
    const active = Array.from(stage.children).find(node=>node.getBoundingClientRect().bottom > innerHeight/3);
    if (!active) return;
    const idx = Number(active.dataset.slideIndex);
    if (idx !== state.index) {
      state.index = idx;
      writeSlideHash();
    }
    const box = active.getBoundingClientRect();
    return {idx, fraction: (innerHeight/3-box.top)/box.height};
  }

  function restoreReadingPosition(anchor) {
    if (!anchor) return;
    const box = stage.children[anchor.idx].getBoundingClientRect();
    window.scrollBy(0, box.top + box.height*anchor.fraction - innerHeight/3);
  }

  function toggleViewMode() {
    syncReadingPosition();
    state.view = state.view === 'deck' ? 'scroll' : 'deck';
    renderChromeText();
    renderStage(false);
    if (state.view === 'scroll') goToSlide(state.index);
    else { writeSlideHash(); window.scrollTo(0,0); }
  }

  function toggleLanguage() {
    const anchor = syncReadingPosition();
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    writeStorage(STORAGE_LANG, state.lang);
    renderChromeText();
    renderStage(false);
    restoreReadingPosition(anchor);
  }

  function toggleOutline() {
    if (!outlineDialog) return;
    if (outlineDialog.open) outlineDialog.close();
    else {
      syncReadingPosition();
      renderOutline();
      outlineDialog.showModal();
      refreshMotion();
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
    document.querySelector('.skip-link')?.addEventListener('click',event=>{
      event.preventDefault();
      document.getElementById('deck-main').focus({preventScroll:true});
    });
    let readingFrame = 0;
    window.addEventListener('scroll',()=>{
      if (state.view !== 'scroll' || readingFrame) return;
      readingFrame = requestAnimationFrame(()=>{readingFrame=0;syncReadingPosition();});
    },{passive:true});
    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(state.index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(state.index + 1); });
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
      lightboxImg.addEventListener('load',()=>{
        if (lightboxImg.naturalHeight) {
          lightboxDialog.style.setProperty('--picture-ratio',lightboxImg.naturalWidth/lightboxImg.naturalHeight);
          if (detailRequest && lightboxImg.currentSrc===detailRequest.src) pixelToggle.disabled=false;
          addPlateTheme(lightboxImg);
        }
      });
      function toggleDetail(button) {
        const x=(zoomFrame.scrollLeft+zoomFrame.clientWidth/2)/lightboxImg.offsetWidth;
        const y=(zoomFrame.scrollTop+zoomFrame.clientHeight/2)/lightboxImg.offsetHeight;
        const on=button.getAttribute('aria-pressed')!=='true';
        setMagnification(on,x,y,on && button===pixelToggle);
      }
      zoomToggle.addEventListener('click',()=>toggleDetail(zoomToggle));
      pixelToggle.addEventListener('click',()=>toggleDetail(pixelToggle));
      // Native touch scrolling handles phones. A mouse drag pans the enlarged image.
      let drag=null, moved=false;
      lightboxImg.addEventListener('pointerdown',event=>{
        moved=false;
        if(event.pointerType!=='mouse' || event.button!==0 || !zoomFrame.classList.contains('is-magnified')) return;
        drag={x:event.clientX,y:event.clientY,left:zoomFrame.scrollLeft,top:zoomFrame.scrollTop};
        lightboxImg.setPointerCapture(event.pointerId);
      });
      lightboxImg.addEventListener('pointermove',event=>{
        if(!drag || !lightboxImg.hasPointerCapture(event.pointerId)) return;
        const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
        if(Math.abs(dx)+Math.abs(dy)>4) moved=true;
        if(moved) zoomFrame.scrollTo(drag.left-dx,drag.top-dy);
      });
      lightboxImg.addEventListener('lostpointercapture',()=>{drag=null;});
      lightboxImg.addEventListener('click',event=>{
        if(moved) return;
        const bounds=lightboxImg.getBoundingClientRect();
        setMagnification(!zoomFrame.classList.contains('is-magnified'),
          (event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height);
      });
      lightboxDialog.addEventListener('close', function () {
        if (lightboxImg) {
          detailRequest = null;
          zoomFrame.querySelector('.plate-paper')?.remove();
          lightboxImg.classList.remove('is-light-mat');
          lightboxImg.src = EMPTY_IMG;
        }
      });
    }

    var restoredDeckAfterPrint = false;
    window.addEventListener('beforeprint', function () {
      printing = true;
      refreshMotion();
      pauseFilms(stage);
      if (state.view === 'deck') {
        restoredDeckAfterPrint = true;
        document.body.dataset.view = 'scroll';
        if (stage) {
          releaseMotion(stage);
          stage.replaceChildren();
          deckData.slides.forEach(function (slide, idx) {
            stage.appendChild(buildSlideElement(slide, idx, idx === 0));
          });
        }
      }
      stage.querySelectorAll('img').forEach(img=>{img.loading='eager';});
    });
    window.addEventListener('afterprint', function () {
      printing = false;
      if (!restoredDeckAfterPrint) refreshMotion();
      if (restoredDeckAfterPrint) {
        restoredDeckAfterPrint = false;
        renderStage(false);
      }
    });

    document.addEventListener('fullscreenchange', renderChromeText);

    window.addEventListener('hashchange', function () {
      if (!/^#s\d+$/i.test(location.hash)) return;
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
          openOv.querySelector('.overlay-close').click();
          return;
        }
      }
      if (e.key === 'o' || e.key === 'O') { e.preventDefault(); toggleOutline(); return; }
      if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleViewMode(); return; }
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
        if (e.target && e.target.closest && e.target.closest('input, button, select, textarea, video, .film-stage, .lineage-view, .pm-view, .paths-frame, .panorama, .wipe-frame')) return;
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
    if (outlineDialog) {
      outlineDialog.addEventListener('close', function () { state.outlineQuery = ''; });
    }
  }

  applyTheme();
  renderChromeText();
  renderStage(false);
  bindEvents();
})();
