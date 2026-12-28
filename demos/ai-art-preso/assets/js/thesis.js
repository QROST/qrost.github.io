(function () {
  'use strict';

  function birdStudy(body, {seed, birds}, en, {el, control, zoom, watchMotion}) {
    const wrap = el('div','stage-switcher-wrap');
    const bar = el('div','era-bar');
    const buttons = el('div','era-tabs');
    const position = el('span','bird-position');
    const stage = el('div','stage-hero-wrap');
    const view = el('div','thesis-study thesis-birds');
    const grid = el('div','bird-grid');
    const frames = [seed,...birds];
    let index = 0, active = false, playing = true, timer;
    const board = control('',()=>zoom(frames[index],frames[index].src),'thesis-tile bird-board');
    const first = control(en?'First stroke':'起笔',()=>choose(0));
    const toggle = control('',()=>{ playing = !playing; schedule(); },'ctrl-btn bird-play');

    // The ten source plates share a 750 px canvas. Keep the seed mounted
    // and show only one continuation over it, without resizing either layer.
    const layers = frames.map((frame,i)=>{
      const image = el('img',i ? 'bird-layer' : 'bird-seed');
      image.alt = '';
      image.src = frame.src;
      board.append(image);
      return image;
    });
    const choices = birds.map((bird,i)=>{
      const button = control('',()=>choose(i+1),'thesis-tile');
      const thumb = el('img');
      thumb.src = bird.src;
      thumb.alt = bird.title;
      button.append(thumb);
      grid.append(button);
      return button;
    });

    function show(next) {
      index = next;
      layers.forEach((image,i)=>image.hidden = i !== 0 && i !== index);
      board.setAttribute('aria-label',frames[index].title + (en?' · Enlarge':' · 放大'));
      first.setAttribute('aria-pressed',String(index===0));
      choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===index)));
      position.textContent = (en?'Drawing ':'续画 ')+String(index).padStart(2,'0')+' / '+String(birds.length).padStart(2,'0');
    }
    function choose(next) {
      playing = false;
      show(next);
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      toggle.textContent = playing ? (en?'Pause':'暂停') : (en?'Play':'继续播放');
      toggle.setAttribute('aria-pressed',String(playing));
      if (active && playing) {
        timer = setTimeout(()=>{
          show((index+1)%frames.length);
          schedule();
        },1800 + (index===0 ? 1000 : 0));
      }
    }
    buttons.append(first,toggle);
    bar.append(buttons,position);
    view.append(board,grid);
    stage.append(view);
    wrap.append(bar,stage);
    body.append(wrap);
    show(0);
    schedule();
    watchMotion(board,()=>{active=true; schedule();},()=>{active=false; schedule();});
  }

  function mount(host, tab, en, {el, control, card, zoom, select, freeze, bar, watchMotion}) {
    const text = (zh, english) => en ? english : zh;
    const view = el('div','thesis-study thesis-'+tab.study);
    host.append(view);

    function tile(item, action, name) {
      const btn = control('', action || (()=>zoom(item,item.src)), 'thesis-tile');
      const img = el('img');
      img.src = item.src;
      img.alt = item.title;
      btn.setAttribute('aria-label',name || item.title);
      btn.append(img);
      return btn;
    }

    if (tab.study === 'breeder') {
      const sheet = el('div','breeder-grid');
      const film = card(tab.exhibit);
      flowIndex(sheet,film,tab,{tile,freeze,text,el,bar,control});
      view.append(film,sheet);
    } else if (tab.study === 'energy') {
      const film = card(tab.exhibit);
      const rail = el('div','energy-samples');
      const steps = el('div','energy-stills');
      for (const sample of tab.samples) {
        const stop = tile(sample,()=>freeze(film,sample.second),
          text('暂停在第 '+sample.second+' 秒','Pause at '+sample.second+' seconds'));
        stop.append(el('span','',sample.title));
        steps.append(stop);
      }
      rail.append(steps,el('p','energy-caption',text(
        '图像越像训练样本，模型给的「能量」通常越低。每一步都朝能量更低的方向改一点，再加一点随机变化。',
        'Images like the training examples tend to have lower energy. Each step nudges the pixels toward lower energy and adds a little randomness.')));
      view.append(film,rail);
    } else if (tab.study === 'diffusion' || tab.study === 'img2img') {
      timberStudy(view,tab,{text,el,control,watchMotion,select});
    } else if (tab.study === 'traffic') {
      view.append(card(tab.exhibit));
    } else if (tab.study === 'driving') {
      const media=el('div','drive-media');
      for(const item of tab.pictures){
        const fig=el('figure');
        const label=el('figcaption');
        const source=el('a','source-link',item.meta);
        source.href=item.sourceUrl;
        source.target='_blank';
        source.rel='noopener noreferrer';
        label.append(el('strong','',item.title),source);
        fig.append(tile(item),label);
        media.append(fig);
      }
      const steps=el('ol','drive-steps');
      for(const [title,body] of tab.steps) {
        const step=el('li');
        step.append(el('b','',title),el('p','',body));
        steps.append(step);
      }
      view.append(media,steps);
    }
  }

  function flowIndex(sheet,film,tab,{tile,freeze,text,el,bar,control}) {
    const {pictures,interval,frameRate,sheets} = tab;
    const frames = tab.keyframes || pictures.map((_,i)=>i*interval*frameRate);
    const perPage = tab.perSheet || frames.length;
    const video = film.querySelector('video');
    const counter = el('span','breeder-credit');
    const range = el('span','key-range');
    const number = i=>String(i+1).padStart(sheets?3:2,'0');
    let page = -1, selected = -1;
    sheet.classList.add('flow-grid');

    function jump(i) {
      if (video.seeking && video.paused && selected===i) return;
      freeze(film,frames[i]/frameRate,frameRate);
      highlight(i);
    }
    if (sheets) {
      const pages = el('div','key-pages');
      const turn = d=>jump(((page+d+sheets.length)%sheets.length)*perPage);
      const back = control('‹',()=>turn(-1));
      const next = control('›',()=>turn(1));
      back.setAttribute('aria-label',text('上一组关键帧','Previous keyframes'));
      next.setAttribute('aria-label',text('下一组关键帧','Next keyframes'));
      pages.append(back,range,next);
      bar.append(pages);
      // Decode the six contact sheets ahead of the first page boundary.
      for (const item of sheets) {
        const image = new Image();
        image.src = item.src;
      }
    }
    function draw(group) {
      page = group;
      const start = page*perPage;
      const end = Math.min(start+perPage,frames.length);
      range.textContent = number(start)+'–'+number(end-1)+' / '+frames.length;
      const fragment = document.createDocumentFragment();
      for (let i=start;i<end;i++) {
        const label = text('暂停在第 '+(i+1)+' 张','Pause at image '+(i+1));
        let btn;
        if (sheets) {
          btn = control('',()=>jump(i),'thesis-tile key-tile');
          const slot = i-start;
          btn.style.backgroundImage = 'url("'+sheets[page].src+'")';
          btn.style.backgroundPosition = (slot%5)*25+'% '+Math.floor(slot/5)*25+'%';
          btn.setAttribute('aria-label',label);
        } else {
          btn = tile(pictures[i],()=>jump(i),label);
        }
        btn.setAttribute('aria-pressed','false');
        btn.dataset.frame = frames[i];
        fragment.append(btn);
      }
      counter.style.gridColumn = 'span '+(25-(end-start));
      sheet.replaceChildren(fragment,counter);
    }
    function highlight(i) {
      if (i===selected) return;
      const group = Math.floor(i/perPage);
      if (group!==page) draw(group);
      else sheet.children[selected%perPage].setAttribute('aria-pressed','false');
      selected = i;
      sheet.children[i%perPage].setAttribute('aria-pressed','true');
      counter.textContent = sheets ? number(i)+' / '+frames.length :
        number(i)+' → '+number((i+1)%frames.length);
    }
    function sync(time) {
      if (video.seeking || !video.readyState) return;
      const frame = Math.floor(time*frameRate+1e-5);
      let i = 0;
      while (i+1<frames.length && frames[i+1]<=frame) i++;
      highlight(i);
    }
    const update = ()=>sync(video.currentTime);
    video.addEventListener('seeked',update);
    video.addEventListener('pause',update);
    if (video.requestVideoFrameCallback) {
      function displayed(_,metadata) {
        if (!video.isConnected) return;
        // A decoded frame from a previous seek can arrive after a manual pause.
        if (!video.paused) sync(metadata.mediaTime);
        video.requestVideoFrameCallback(displayed);
      }
      video.requestVideoFrameCallback(displayed);
    } else video.addEventListener('timeupdate',update);
    highlight(0);
  }

  // The finished images are the artist's. These intermediate states illustrate
  // denoising in image space and can run offline without a model or pixel reads.
  function timberStudy(view, tab, {text,el,control,watchMotion,select}) {
    const size=512;
    const block=el('canvas');
    const grain=el('canvas');
    const stage=el('canvas');
    const ctx=stage.getContext('2d');
    const start=el('img');
    const result=el('img');
    const row=el('div','noise-pair');
    const rail=el('div','noise-rail');
    const level=el('output');
    const chain=tab.study==='img2img';
    const images=tab.pictures;
    const slider=el('input','studio-range');
    slider.type='range';
    slider.min=0;
    slider.max=chain ? images.length-2 : 100;
    slider.value=0;
    slider.setAttribute('aria-label',text(chain?'选择轮次':'去噪进度',chain?'Choose a round':'Denoising progress'));
    for(const canvas of [grain,stage]){
      canvas.width=canvas.height=size;
      canvas.setAttribute('role','img');
    }
    grain.setAttribute('aria-label',text('随机噪声','Random noise'));
    stage.setAttribute('aria-label',text(chain?'木构加噪示意':'逐步去噪示意',chain?'Timber with added noise':'Denoising illustration'));

    function panel(image,label) {
      const figure=el('figure');
      const caption=el('figcaption');
      caption.append(label);
      figure.append(image,caption);
      if(row.childElementCount) {
        const arrow=el('span','noise-arrow','→');
        arrow.setAttribute('aria-hidden','true');
        row.append(arrow);
      }
      row.append(figure);
      return caption;
    }
    const firstLabel=panel(chain?start:grain,chain?'':text('随机噪声','Random noise'));
    panel(stage,level);
    const lastLabel=panel(result,chain?'':text('第一张木构图','First timber image'));
    view.append(row,rail);
    const texture=grain.getContext('2d');
    const pixels=texture.createImageData(size,size);
    function noise(seed){
      function random(){
        seed=(1664525*seed+1013904223)>>>0;
        return (seed+1)/4294967297;
      }
      for(let i=0;i<pixels.data.length;i+=4){
        const v=128+72*Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random());
        pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;
        pixels.data[i+3]=255;
      }
      texture.putImageData(pixels,0,0);
    }
    function mix(image,weight) {
      ctx.drawImage(image,0,0,size,size);
      ctx.globalAlpha=weight;
      ctx.drawImage(grain,0,0);
      ctx.globalAlpha=1;
    }
    if(chain) {
      const counter=el('span','timber-count');
      const prev=control(text('上一轮','Previous'),()=>show(Number(slider.value)-1));
      const next=control('',()=>{
        const current=Number(slider.value);
        if(current===images.length-2) select('wood');
        else show(current+1);
      },'ctrl-btn timber-next');
      rail.append(prev,slider,counter,next);
      const noiseLabel=percent=>text('加噪 '+percent+'%（示意）',percent+'% noise (example)');
      // Commit the caption and the pixels together, including when a cached
      // image decodes before its load event is delivered.
      start.onload=()=>{
        if(!start.complete || !start.naturalWidth) return;
        const i=Number(slider.value);
        const percent=tab.noisePercent[i];
        noise(220908+i);
        mix(start,percent/100);
        level.value=noiseLabel(percent);
      };
      function show(i){
        const left=images[i],right=images[i+1];
        const percent=tab.noisePercent[i];
        slider.value=i;
        slider.setAttribute('aria-valuetext',left.title+' → '+right.title+' · '+noiseLabel(percent));
        prev.disabled=i===0;
        next.textContent=i===images.length-2 ? text('看木构十图 →','See all ten →') : text('用这张继续 →','Use this result →');
        counter.textContent=String(i+1).padStart(2,'0')+' → '+String(i+2).padStart(2,'0');
        firstLabel.textContent=text('上一张 · ','Input · ')+left.title;
        lastLabel.textContent=text('下一张 · ','Output · ')+right.title;
        start.alt=left.title;
        result.alt=right.title;
        start.src=left.src;
        result.src=right.src;
      }
      slider.oninput=()=>show(Number(slider.value));
      show(0);
      return;
    }

    noise(220908);
    ctx.drawImage(grain,0,0);
    // Resolve broad forms before fine details. Keep the noise sample fixed
    // when scrubbing to avoid flashing and to make each step reproducible.
    block.width=block.height=size;
    const coarse=block.getContext('2d');
    function draw(){
      const progress=Number(slider.value)/100;
      level.value=text('去噪示意 ','Denoising ')+slider.value+'%';
      slider.setAttribute('aria-valuetext',level.value);
      if(!result.naturalWidth)return;
      if(progress===1) return ctx.drawImage(result,0,0,size,size);
      const n=Math.round(6*Math.pow(size/6,progress));
      coarse.drawImage(result,0,0,n,n);
      ctx.drawImage(block,0,0,n,n,0,0,size,size);
      ctx.globalAlpha=1-progress;
      ctx.drawImage(grain,0,0);
      ctx.globalAlpha=1;
    }
    let active=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,timer;
    const toggle=control('',()=>{playing=!playing;schedule();},'ctrl-btn noise-toggle');
    function schedule(){
      clearTimeout(timer);
      toggle.setAttribute('aria-pressed',String(playing));
      toggle.textContent=playing?text('暂停','Pause'):text('播放','Play');
      if(!active || !playing || !result.naturalWidth)return;
      const current=Number(slider.value);
      timer=setTimeout(()=>{
        slider.value=current===100?0:current+1;
        draw();
        schedule();
      },current===100?1900:current===0?650:55);
    }
    slider.onpointerdown=()=>{playing=false;schedule();};
    slider.oninput=()=>{playing=false;draw();schedule();};
    rail.append(el('span','',text('噪声','Noise')),slider,el('span','',text('木构','Timber')),toggle);
    result.onload=()=>{draw();schedule();};
    result.src=tab.exhibit.src;
    result.alt=tab.exhibit.title;
    draw();
    schedule();
    watchMotion(view,()=>{active=true;schedule();},()=>{active=false;schedule();});
  }
  window.AI_ART_THESIS = {mount,birdStudy};
})();
