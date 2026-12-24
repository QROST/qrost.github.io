// No third-party requests until someone chooses a film, a cue or a source.
(function () {
  'use strict';

  const deepMind = 'https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/';
  const films = new Map([
    ['coke', {
      youtube: 'VGa1imApfdg',
      mux: 'LHLML9dhI00uDL02BVVpqL1c4dtyBp8Q02Wz17LPMSt4f8',
      bili: 'BV1dk4y187k5'
    }],
    ['sora', {direct:'https://cdn.openai.com/sora/videos/tokyo-walk.mp4', bili:'BV1vZ42127sb'}],
    ['genie3', {direct:deepMind+'media/genie_environmental_consistency_1_iNVUBuv.mp4'}],
    ['genie4', {direct:deepMind+'MiidpBWn_XH7Tf66/wm_genie4_demo_motorcycle_hero_UI_with_disclaimer_16x9_final.webm'}],
    ['atlas', {direct:'https://wlt-ai-cdn.art/atlas/assets-0831/3d-outputs/optimized/ba33.webm'}],
    ['refik-2017', {vimeo:true}],
    ['refik-2019', {vimeo:true}],
    ['fashion-maze', {youtube:'bJLEk9lvp_w'}]
  ]);
  const stops = new WeakMap();

  function preference(sources) {
    const order = Object.keys(sources);
    // YouTube requires an HTTP referrer. A file URL cannot supply one.
    if (location.protocol === 'file:' && sources.mux) order.splice(order.indexOf('youtube'),1);
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (sources.bili && /^(Asia\/(Shanghai|Chongqing|Harbin|Kashgar|Urumqi)|PRC)$/.test(zone)) {
      order.splice(order.indexOf('bili'),1);
      order.unshift('bili');
    }
    return order;
  }

  function embedURL(kind,id,original,time) {
    switch (kind) {
      case 'youtube': return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&start='+Math.floor(time);
      case 'mux': return 'https://player.mux.com/'+id+'?disable-mux-data=1&autoplay=1&start-time='+time;
      case 'bili': return 'https://player.bilibili.com/player.html?bvid='+id+'&danmaku=0&autoplay=1&t='+time;
      case 'vimeo': return original+'?autoplay=1&dnt=1';
    }
  }

  function el(tag,cls,text) {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (text) item.textContent = text;
    return item;
  }

  function mount(figure,exhibit,en,pauseOther) {
    const sources = films.get(exhibit.film);
    const order = preference(sources);
    const fullFilm = exhibit.film === 'fashion-maze';
    const original = fullFilm ? 'https://www.youtube.com/watch?v='+sources.youtube : exhibit.sourceUrl;
    const meta = fullFilm ? (en ? 'YouTube · Full film' : 'YouTube · 全片') : exhibit.meta;
    const labels = {auto:en?'Auto':'自动',direct:en?'Original video':'官方直连',bili:en?'Bilibili':'B 站',youtube:'YouTube',mux:'Mux',vimeo:'Vimeo'};
    const area = el('div','film-stage');
    const poster = el('button','film-poster');
    const image = el('img');
    const status = el('span','film-message');
    const caption = el('figcaption','placard');
    const picker = el('select','online-picker');
    const actions = el('div','film-actions');
    const link = el('a','source-link',((!fullFilm && exhibit.linkLabel) || (en?'Original':'原片'))+' ↗');
    figure.classList.add('film-card','online-film');
    figure.dataset.film = exhibit.film;
    image.src = exhibit.src;
    image.alt = exhibit.title;
    poster.type = 'button';
    poster.append(image,el('span','film-play',en?'▶  Play':'▶  播放'));
    status.setAttribute('role','status');
    status.hidden = true;
    area.append(poster,status);
    caption.append(el('span','placard-title',exhibit.title),el('span','placard-meta',meta));
    if (order.length > 1) {
      picker.setAttribute('aria-label',en?'Video source':'播放源');
      for (const name of ['auto',...order]) picker.add(new Option(labels[name],name));
      caption.append(picker);
    }
    link.href = original;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    caption.append(actions,link);
    figure.append(area,caption);

    let player, request, timer, position = 0;
    function reset() {
      clearTimeout(timer);
      request?.abort();
      request = null;
      if (player instanceof HTMLVideoElement) {
        player.pause();
        player.removeAttribute('src');
        player.load();
      }
      player?.remove();
      player = null;
      poster.hidden = false;
      status.hidden = true;
      if (picker.options.length) picker.options[0].textContent = labels.auto;
    }

    async function start(choices) {
      reset();
      const [kind,...rest] = choices;
      status.hidden = false;
      if (!kind) {
        status.textContent = order.length > 1
          ? (en?'Try another source or open the original.':'请切换播放源，或打开原片。')
          : (en?'Open the original to watch.':'请点击下方链接观看原片。');
        return;
      }
      const pending = request = new AbortController();
      const {signal} = pending;
      const fail = () => { if (!signal.aborted) start(rest); };
      const ready = () => {
        if (signal.aborted) return;
        clearTimeout(timer);
        status.hidden = true;
      };
      status.textContent = (en?'Loading · ':'加载中 · ')+labels[kind];
      if (picker.value === 'auto') picker.options[0].textContent = labels.auto+' · '+labels[kind];
      if (kind === 'direct') {
        const video = player = el('video');
        video.controls = video.playsInline = true;
        video.poster = exhibit.src;
        video.setAttribute('aria-label',exhibit.title);
        video.addEventListener('error',fail,{signal});
        video.addEventListener('canplay',ready,{signal});
        video.addEventListener('loadedmetadata',()=>{
          if (position) video.currentTime = position;
        },{signal,once:true});
        area.append(video);
        poster.hidden = true;
        timer = setTimeout(fail,12000);
        video.src = sources.direct;
        video.play().catch(error=>{
          if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') fail();
        });
        return;
      }

      // An iframe can fire "load" even for a DNS failure. Probe its host
      // in auto mode only. Cross-origin playback remains user-switchable.
      const url = embedURL(kind,sources[kind],original,position);
      if (picker.value === 'auto') {
        timer = setTimeout(fail,4000);
        try {
          await fetch(url,{method:'HEAD',mode:'no-cors',credentials:'omit',signal});
        } catch { return fail(); }
        if (signal.aborted) return;
        clearTimeout(timer);
      }
      const frame = player = el('iframe','online-frame');
      frame.title = exhibit.title+' · '+labels[kind];
      frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.addEventListener('error',fail,{signal});
      frame.addEventListener('load',ready,{signal});
      timer = setTimeout(fail,12000);
      frame.src = url;
      poster.hidden = true;
      area.append(frame);
    }

    function play(time) {
      pauseOther();
      position = time;
      const manual = picker.value && picker.value !== 'auto';
      start(manual ? [picker.value] : order);
    }
    poster.addEventListener('click',()=>{
      if (fullFilm && location.protocol === 'file:') link.click();
      else play(0);
    });
    picker.addEventListener('change',()=>play(player?.currentTime ?? position));
    for (const cue of fullFilm ? [] : (exhibit.cues || [])) {
      const time = String(Math.floor(cue.time/60)).padStart(2,'0')+':'+
        String(Math.round(cue.time%60*100)/100).replace(/^(\d)(?=\.|$)/,'0$1');
      const button = el('button',cue.ai?'ctrl-btn ai-cue':'ctrl-btn',time+' '+cue.label);
      button.type = 'button';
      button.addEventListener('click',()=>{
        if (player instanceof HTMLVideoElement && player.readyState) {
          position = player.currentTime = cue.time;
          player.play().catch(()=>{});
        } else play(cue.time);
      });
      actions.append(button);
    }
    stops.set(figure,reset);
    return figure;
  }

  function stop(root,except) {
    const close = figure => {
      if (!except || !figure.contains(except)) stops.get(figure)?.();
    };
    if (root.matches?.('.online-film')) close(root);
    root.querySelectorAll('.online-film').forEach(close);
  }

  window.AI_ART_ONLINE = Object.freeze({has:id=>films.has(id),mount,stop});
})();
