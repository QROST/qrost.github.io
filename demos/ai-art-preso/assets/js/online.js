// Third-party examples load on demand. Studio mirrors activate on visible Pages cards.
(function () {
  'use strict';

  const deepMind = 'https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/';
  const films = new Map([
    ['coke', {
      youtube: 'VGa1imApfdg',
      mux: 'LHLML9dhI00uDL02BVVpqL1c4dtyBp8Q02Wz17LPMSt4f8',
      bili: {id:'BV1dk4y187k5'}
    }],
    ['sora', {direct:'https://cdn.openai.com/sora/videos/tokyo-walk.mp4', bili:{id:'BV1vZ42127sb'}}],
    ['genie3', {direct:deepMind+'media/genie_environmental_consistency_1_iNVUBuv.mp4'}],
    ['genie4', {direct:deepMind+'MiidpBWn_XH7Tf66/wm_genie4_demo_motorcycle_hero_UI_with_disclaimer_16x9_final.webm'}],
    ['atlas', {direct:'https://wlt-ai-cdn.art/atlas/assets-0831/3d-outputs/optimized/ba33.webm'}],
    // These are recordings of the same works, sometimes with different edits.
    ['refik-2017', {vimeo:true, bili:{id:'BV1LK4y1e7Ad', page:24, cid:231220905}}],
    ['refik-2018', {vimeo:true, bili:{id:'BV1Zt4y1i76Q', start:584, edition:'TED · 09:44'}}],
    ['refik-2019', {vimeo:true, bili:{id:'BV1US4y127HA'}}],
    ['refik-2020', {vimeo:true, bili:{id:'BV1xX4y1G7Ur'}}],
    ['refik-2022', {vimeo:true, bili:{id:'BV1Rz421k7mM'}}],
    ['refik-2024', {vimeo:true, bili:{id:'BV1Kw4m1i7dx'}}],
    ['fashion-maze', {youtube:'bJLEk9lvp_w'}]
  ]);
  const stops = new WeakMap();
  const routes = new WeakMap();
  const studioParts = new Map([
    ['ganbreeder',{id:'BV1MR25zRENu',page:1,cid:44821250839}],
    ['ganbreeder-flow',{id:'BV1MR25zRENu',page:2,cid:44821251314}],
    ['tower-assembly',{id:'BV12e2VzJEAv',page:1,cid:44813323139}],
    ['tower-model',{id:'BV12e2VzJEAv',page:2,cid:44813323719}],
    ['unreal-light',{id:'BV12e2VzJEyL',page:1,cid:44813386191}],
    ['aerial-original',{id:'BV12e2VzJExm',page:2,cid:44813386739}],
    ['aerial-treated',{id:'BV12e2VzJExm',page:1,cid:44813387034}],
    ['hallucination',{id:'BV12e2VzJEjR',page:1,cid:44813386609}],
    ['banana',{id:'BV1me2VzJEXU',page:1,cid:44813386933}],
    ['ruy-klein-turn',{id:'BV1T925zxEXB',page:1,cid:44821381691}],
    ['energy-model',{id:'BV1MR25zRE2Q',page:1,cid:44821381695}],
    ['deep-traffic',{id:'BV1MR25zREjE',page:1,cid:44821319629}],
    ['block-img2img',{id:'BV1me2VzJETi',page:1,cid:44813387039}],
    ['sora-wood',{id:'BV1me2VzJEaF',page:3,cid:44813453807}],
    ['library-lineart',{id:'BV1Ke2VznEBx',page:1,cid:44813386983}],
    ['library-lora',{id:'BV1Ke2VznEBx',page:2,cid:44813453947}],
    ['hailuo-scale',{id:'BV1me2VzJEau',page:1,cid:44813453820}],
    ['veo-1',{id:'BV1Ke2VznEoV',page:1,cid:44813453826}],
    ['veo-2',{id:'BV1Ke2VznEoV',page:2,cid:44813454003}],
    ['veo-3',{id:'BV1Ke2VznEoV',page:3,cid:44813454133}],
    ['veo-4',{id:'BV1Ke2VznEoV',page:4,cid:44813455274}],
    ['veo-5',{id:'BV1Ke2VznEoV',page:5,cid:44813455031}],
    ['veo-6',{id:'BV1Ke2VznEoV',page:6,cid:44813455034}],
    ['veo-7',{id:'BV1Ke2VznEoV',page:7,cid:44813455233}],
    ['veo-8',{id:'BV1Ke2VznEoV',page:8,cid:44813455041}],
    ['nerf-view',{id:'BV1Ue2VzJEP3',page:1,cid:44813453832}],
    ['capture',{id:'BV1Ue2VzJEP3',page:2,cid:44813455046}],
    ['gaussian',{id:'BV1Ue2VzJEP3',page:3,cid:44813455332}],
    ['das-turn',{id:'BV12e2VzJE53',page:1,cid:44813453990}],
    ['fashion-maze',{id:'BV1Ke2VznEk5',page:1,cid:44813454113}],
    ['happy-oyster',{id:'BV1Ke2VznEk5',page:2,cid:44813455060}],
    ['hallucination-bts',{id:'BV1zm2Vz6EeZ',page:1,cid:44813781917}],
  ]);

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

  function embedURL(kind,id,original,time,muted) {
    switch (kind) {
      case 'youtube': return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&start='+Math.floor(time);
      case 'mux': return 'https://player.mux.com/'+id+'?disable-mux-data=1&autoplay=1&start-time='+time;
      case 'bili': {
        const params = new URLSearchParams({bvid:id.id,danmaku:0,autoplay:1,t:id.start || time});
        if (id.page) {
          params.set('page',id.page);
          params.set('cid',id.cid);
        }
        if (muted) params.set('muted','1');
        return 'https://player.bilibili.com/player.html?'+params;
      }
      case 'vimeo': return original+'?autoplay=1&dnt=1&muted=1';
    }
  }

  function el(tag,cls,text) {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (text) item.textContent = text;
    return item;
  }

  function embeddedPlayer(url,title) {
    const frame = el('iframe','online-frame');
    frame.title = title;
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = url;
    return frame;
  }

  // Keep the native player mounted. Its frame controls and paired transport
  // are available again as soon as the viewer selects MP4.
  function studio(figure,exhibit,en,play,visible,preferNative) {
    const part = studioParts.get(exhibit.film);
    if (!part) return;
    const area = figure.querySelector('.film-stage'), video = area.querySelector('video');
    const poster = area.querySelector('.film-poster'), label = poster.querySelector('.film-play');
    const bar = el('div','studio-sources'), picker = el('select','online-picker');
    const name = en?'Bilibili':'B 站', auto = en?'Auto':'自动';
    const original = 'https://www.bilibili.com/video/'+part.id+'/?p='+part.page;
    const link = el('a','',name+' ↗');
    link.href = original;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    picker.setAttribute('aria-label',(en?'Video source':'播放源')+' · '+exhibit.title);
    for (const [id,text] of [['auto',auto],['mp4','MP4'],['bili',name]]) picker.add(new Option(text,id));
    bar.append(picker,link);
    area.append(bar);
    let frame, request, timer, position = 0, remote = false, started = false, triedBili = false;
    const preferBili = ()=>!preferNative && !figure.closest('.paired-films') && !exhibit.fps && !exhibit.comparisonLabels &&
      !/^(banana$|veo-|library-)/.test(exhibit.film) && preference({mp4:true,bili:part})[0]==='bili';

    function suspend() {
      clearTimeout(timer);
      request?.abort();
      frame?.remove();
      frame = null;
      if (remote) poster.hidden = false;
    }
    async function open(time = position) {
      suspend();
      position = time;
      link.href = original+(time?'&t='+Math.floor(time):'');
      if (!visible()) return;
      const url = embedURL('bili',part,null,Math.floor(time),true);
      const {signal} = request = new AbortController();
      const fail = ()=>{
        if (signal.aborted) return;
        suspend();
        if (picker.value==='auto' && preferBili()) switchGroup('auto',false);
      };
      // Probe only when Bilibili is first. A failed MP4 must never cause
      // an endless cross-origin retry cycle.
      if (picker.value==='auto' && preferBili()) {
        timer = setTimeout(fail,4000);
        try { await fetch(url,{method:'HEAD',mode:'no-cors',credentials:'omit',signal}); }
        catch { return fail(); }
        if (signal.aborted) return;
        clearTimeout(timer);
      }
      frame = embeddedPlayer(url,exhibit.title+' · '+name+' P'+part.page);
      frame.addEventListener('error',fail,{signal});
      frame.addEventListener('load',()=>clearTimeout(timer),{signal});
      timer = setTimeout(fail,12000);
      poster.hidden = true;
      area.append(frame);
    }
    function setSource(mode,useBili,time) {
      suspend();
      started = true;
      remote = useBili;
      picker.value = mode;
      picker.options[0].textContent = mode==='auto' && remote ? auto+' · '+name : auto;
      figure.classList.toggle('studio-remote',remote);
      const paired = !!figure.closest('.paired-films');
      label.textContent = '▶  '+(remote ? name : paired ? (en?'Play both':'同步播放') : (en?'Play':'播放'));
      if (!remote) {
        link.href = original;
        return;
      }
      triedBili = true;
      figure.querySelector('.compare-results[aria-pressed="true"]')?.click();
      area.querySelector('.film-message').hidden = true;
      video.pause();
      video.hidden = true;
      // Cancel outstanding keyframe seeks, including a cached blob URL.
      delete video.dataset.cued;
      video.removeAttribute('src');
      video.replaceChildren();
      video.load();
      open(time);
    }
    function switchGroup(mode,useBili) {
      const pair = figure.closest('.paired-films');
      const group = pair ? Array.from(pair.querySelectorAll('.film-card'),el=>routes.get(el)) : [api];
      if (group.some(card=>!card)) return;
      const time = group[0].time();
      for (const card of group) card.setSource(mode,useBili,time);
      if (!useBili) group[0].play(time);
    }
    const api = {
      play,setSource,suspend,
      time:()=>remote ? position : video.currentTime,
      get remote() { return remote; },
      activate() {
        if (!started && preferBili()) setSource('auto',true,0);
        else if (remote) open();
        started = true;
        return remote;
      },
      cue(time) {
        if (remote) open(time);
        return remote;
      },
      fallback() {
        if (!remote && !triedBili && picker.value==='auto' && visible()) switchGroup('auto',true);
        return remote;
      }
    };
    routes.set(figure,api);
    stops.set(figure,suspend);
    picker.addEventListener('change',()=>{
      triedBili = false;
      switchGroup(picker.value,picker.value==='auto' ? preferBili() : picker.value==='bili');
    });
    return api;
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
    if (sources.vimeo && sources.bili) {
      const {id,page,start,edition} = sources.bili;
      const alternate = el('a','source-link',labels.bili+(edition?' · '+edition:'')+' ↗');
      const url = new URL('https://www.bilibili.com/video/'+id+'/');
      if (page) url.searchParams.set('p',page);
      if (start) url.searchParams.set('t',start);
      alternate.href = url.href;
      alternate.target = '_blank';
      alternate.rel = 'noopener noreferrer';
      caption.append(alternate);
    }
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
      const url = embedURL(kind,sources[kind],original,position,sources.vimeo);
      if (picker.value === 'auto') {
        timer = setTimeout(fail,4000);
        try {
          await fetch(url,{method:'HEAD',mode:'no-cors',credentials:'omit',signal});
        } catch { return fail(); }
        if (signal.aborted) return;
        clearTimeout(timer);
      }
      const frame = player = embeddedPlayer(url,exhibit.title+' · '+labels[kind]);
      frame.addEventListener('error',fail,{signal});
      frame.addEventListener('load',ready,{signal});
      timer = setTimeout(fail,12000);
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
    picker.addEventListener('change',()=>{
      // A selection on the poster is just a preference. A pending request
      // or active player means the viewer already pressed Play or a cue.
      if (request) play(player?.currentTime ?? position);
      else status.hidden = true;
    });
    for (const cue of fullFilm ? [] : (exhibit.cues || [])) {
      const time = String(Math.floor(cue.time/60)).padStart(2,'0')+':'+
        String(Math.round(cue.time%60*100)/100).replace(/^(\d)(?=\.|$)/,'0$1');
      const artwork = exhibit.film === 'coke';
      const button = el('button',cue.ai?'ctrl-btn ai-cue':'ctrl-btn',artwork ? cue.label : time+' '+cue.label);
      if (artwork) {
        button.title = cue.label+' · '+time+(cue.ai?' · AI':'');
        button.setAttribute('aria-label',button.title);
      }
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
    if (root.matches?.('.online-film,.studio-remote')) close(root);
    root.querySelectorAll('.online-film,.studio-remote').forEach(close);
  }

  window.AI_ART_ONLINE = Object.freeze({has:id=>films.has(id),mount,stop,studio});
})();
