(function () {
  'use strict';

  function mount(host,tab,en) {
    const t=(zh,english)=>en?english:zh;
    const control=tab.guidance==='controlnet';
    const board=document.createElement('div');
    board.className='guidance';
    board.dataset.guidance=tab.guidance;
    const img=plate=>`<img src="${plate.src}" alt="${plate.title}">`;
    const step = (n,title,visual,note) => `<figure class="guidance-step">
      <h3><span>0${n}</span>${title}</h3>
      <div class="guidance-square"><div class="guidance-visual">${visual}</div></div>
      <figcaption>${note}</figcaption>
    </figure>`;
    const arrow = '<svg class="guidance-arrow" aria-hidden="true" viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12H37M27 2L37 12 27 22"/></svg>';

    function library() {
      const overlay=`<img src="${tab.drawing.src}" class="guidance-overlay" alt="" aria-hidden="true">`;
      const toggle=`<button type="button" class="ctrl-btn" data-guidance-overlay aria-pressed="false">${t('叠加轮廓','Overlay outlines')}</button>`;
      return [
        step(1,t('拍摄模型','Photograph the model'),img(tab.subject)+overlay,
          t('2016 年，镜头放在图书馆模型里。','Inside our library model, photographed in 2016.')),
        step(2,t('提取线稿','Extract the lines'),img(tab.drawing),
          t('LineArt 描出折面、门洞和地面网格。','LineArt traces the folds, doorway and floor grid.')),
        step(3,t('引导生成','Guide the image'),img(tab.result)+overlay,
          t('门洞还在，穿孔板变成了透光的顶棚。','The opening remains under a translucent roof.')),
        `<div class="guidance-note"><p>${t('ControlNet 把线条的位置传给扩散模型。换一种材质，门洞会挪动吗？','ControlNet passes line positions to the diffusion model. Does the doorway move when the material changes?')}</p>${toggle}</div>`
      ];
    }
    function interiors() {
      const tiles=tab.references.map((ref,i)=>`<button type="button" data-guidance-example="${i}" aria-label="${ref.meta} · ${ref.title}">${img(ref)}</button>`).join('');
      const renders=tab.outputs.map(out=>'<div>'+img(out)+'</div>').join('');
      return [
        step(1,t('训练参考图','Training photos')+'<small>'+t('点图看图注','Select for caption')+'</small>',
          `<div class="guidance-mosaic">${tiles}</div>`,
          '<span class="guidance-credit"></span><span class="guidance-caption" role="status"></span>'),
        step(2,t('训练室内 LoRA','Train the LoRA'),
          `<div class="guidance-model">
            <strong>LoRA</strong>
            <span>${t('我们在本地训练的室内 LoRA','Our locally trained interior LoRA')}</span>
            <div aria-hidden="true">+</div>
            <b>Stable Diffusion</b>
            <span>${t('原有的基础模型','Original base model')}</span>
          </div>`,
          t('基础模型不动，单独训练一小组附加参数。','Keep the base model fixed and train a small set of extra weights.')),
        step(3,t('换个空间试试','Try another space'),
          `<div class="guidance-mosaic">${renders}</div>`,
          t('换成音乐厅，看看顶棚怎么处理光线。','Compare how the ceilings catch the light in four concert halls.')),
        `<div class="guidance-note"><p>${t('图注写下材料、形状和采光。训练时，LoRA 学习这些词和画面的联系。','The captions describe materials, shapes and light. The LoRA learns how those words relate to the pictures.')}</p>
          <button type="button" class="ctrl-btn" data-guidance-detail aria-pressed="false">${t('对比天花','Compare ceilings')}</button></div>`
      ];
    }

    const [first,middle,last,note] = control ? library() : interiors();
    board.innerHTML = `<div class="guidance-flow">${first}${arrow}${middle}${arrow}${last}${note}</div>`;
    if (control) {
      const toggle = board.querySelector('[data-guidance-overlay]');
      toggle.addEventListener('click',()=>{
        const on = board.classList.toggle('guidance-tracing');
        toggle.setAttribute('aria-pressed',String(on));
        toggle.textContent = on ? t('隐藏轮廓','Hide outlines') : t('叠加轮廓','Overlay outlines');
      });
    } else {
      const refs = board.querySelectorAll('[data-guidance-example]');
      function select(i) {
        refs.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===i)));
        const ref=tab.references[i];
        const credit=document.createElement('a');
        credit.href=ref.sourceUrl;
        credit.textContent=ref.meta;
        credit.target='_blank';
        credit.rel='noopener noreferrer';
        board.querySelector('.guidance-credit').replaceChildren(credit);
        board.querySelector('.guidance-caption').textContent=ref.title;
      }
      refs.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
      select(0);
      const compare = board.querySelector('[data-guidance-detail]');
      compare.addEventListener('click',()=>{
        const on = board.classList.toggle('guidance-closeup');
        compare.setAttribute('aria-pressed',String(on));
        compare.textContent = on ? t('看全图','Full views') : t('对比天花','Compare ceilings');
      });
    }
    host.replaceChildren(board);
  }

  window.AI_ART_GUIDANCE = Object.freeze({mount});
})();
