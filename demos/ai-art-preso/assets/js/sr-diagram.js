(function () {
  'use strict';

  // A drawn arcade, shared by the three diagrams. Only the first runs a resize filter.
  const W = 30, H = 18;
  function arcade(ctx) {
    const rect = (x,y,w,h,c) => { ctx.fillStyle=c; ctx.fillRect(x,y,w,h); };
    rect(0,0,W,H,'#cf6741');
    rect(0,0,W,1.4,'#71a7b0');
    rect(0,1.4,W,1.5,'#ffe3ad');
    rect(0,2.35,W,.55,'#84352c');
    rect(0,3.3,W,.22,'#faad6a');
    rect(0,16.6,W,1.4,'#f2bf88');
    rect(0,17.3,W,.7,'#813733');
    for (const x of [5,15,25]) {
      ctx.save();
      ctx.translate(x,10);
      function arch(r,c) {
        ctx.fillStyle=c;
        ctx.beginPath();
        ctx.arc(0,0,r,Math.PI,2*Math.PI);
        ctx.lineTo(r,6.6); ctx.lineTo(-r,6.6);
        ctx.fill();
      }
      arch(4.45,'#8e3727');
      arch(4.14,'#ffdb9c');
      arch(3.06,'#142f3d');
      ctx.save();
      ctx.beginPath(); ctx.arc(0,0,3.04,Math.PI,2*Math.PI);
      ctx.lineTo(3.04,6.6); ctx.lineTo(-3.04,6.6); ctx.clip();
      rect(-2.42,-2.13,5.6,9,x===15?'#2c7981':'#31717b');
      rect(-2.42,2.6,5.6,4,'#235767');
      rect(-.06,-2.15,.34,9,'#193946');
      rect(-2.45,1.85,5.6,.32,'#183d4b');
      ctx.restore();
      for (const left of [-4.58,2.82]) {
        rect(left,-.18,1.76,.62,'#fff0bc');
        rect(left,5.82,1.76,.78,'#ffe2ac');
      }
      ctx.restore();
    }
  }

  function original() {
    const image=document.createElement('canvas');
    image.width=W; image.height=H;
    const ctx=image.getContext('2d');
    arcade(ctx);
    const rgba=ctx.getImageData(0,0,W,H).data;
    const colors=Array.from({length:W*H},(_,i)=>Array.from(rgba.slice(i*4,i*4+3)));
    return {image,colors};
  }

  const clamp=(v,max,min=0)=>Math.min(max,Math.max(min,v));
  const positions=[0,1,2,3];
  // Keys' cubic convolution with a = -1/2. Keep fractional and negative contributions
  // through both passes; clamp only when writing display colors.
  function weights(t) {
    const u=1-t;
    return [-.5*t*u*u, 1-2.5*t*t+1.5*t*t*t, 1-2.5*u*u+1.5*u*u*u, -.5*t*t*u];
  }
  const mix=(pixels,w)=>[0,1,2].map(c=>w.reduce((s,k,i)=>s+k*pixels[i][c],0));
  const pixel=(colors,x,y)=>colors[clamp(y,H-1)*W+clamp(x,W-1)];
  const hex=value=>'#'+value.map(c=>clamp(Math.round(c),255).toString(16).padStart(2,'0')).join('').toUpperCase();

  function sample(colors,x,y) {
    const i=Math.floor(x), j=Math.floor(y);
    const wx=weights(x-i), wy=weights(y-j);
    const grid=positions.map(b=>positions.map(a=>pixel(colors,i+a-1,j+b-1)));
    const rows=grid.map(row=>mix(row,wx));
    return {wx,wy,grid,rows,rgb:mix(rows,wy)};
  }

  function enlarge(colors) {
    const canvas=document.createElement('canvas'), scale=12;
    canvas.width=W*scale; canvas.height=H*scale;
    const ctx=canvas.getContext('2d'), frame=ctx.createImageData(canvas.width,canvas.height);
    // Cache the horizontal pass for all output scan lines.
    const columns=Array.from({length:canvas.width},(_,i)=>{
      const x=(i+.5)/scale-.5, l=Math.floor(x), wx=weights(x-l);
      return Array.from({length:H},(_,y)=>mix(positions.map(k=>pixel(colors,l+k-1,y)),wx));
    });
    for (let j=0;j<canvas.height;j++) {
      const y=(j+.5)/scale-.5, top=Math.floor(y), wy=weights(y-top);
      columns.forEach((col,i)=>{
        const rgb=mix(positions.map(k=>col[clamp(top+k-1,H-1)]),wy);
        frame.data.set([...rgb,255],4*(j*canvas.width+i));
      });
    }
    ctx.putImageData(frame,0,0);
    return canvas;
  }

  function calculation(colors,x,y,t) {
    const {wx,wy,grid,rows,rgb}=sample(colors,x,y);
    const text=(u,v,s)=>`<text x="${u}" y="${v}">${s}</text>`;
    const tile=(u,v,size,color)=>`<rect x="${u}" y="${v}" width="${size}" height="${size}" fill="${hex(color)}" stroke="var(--surface)" stroke-width="1.4"/>`;
    const pct=k=>Math.round(k*100)+'%';
    const px=2+52*(1.5+x%1), py=44+52*(1.5+y%1);
    let drawing=text(106,11,t('横向权重','Across'))+text(307,11,t('纵向权重','Down'));
    for (let a=0;a<4;a++) {
      const top=44+a*52;
      drawing+=text(28+a*52,32,pct(wx[a]))+text(340,top+26,pct(wy[a]));
      for (let b=0;b<4;b++) drawing+=tile(2+b*52,top,52,grid[a][b]);
      drawing+=tile(248,top,52,rows[a])+
        `<path d="M216 ${top+26}h24m-6 -5l6 5 -6 5" fill="none" stroke="var(--muted)" stroke-width="1.6"/>`;
    }
    const color=hex(rgb);
    drawing+=`<path d="M368 70v156m0-78h18m-6 -5l6 5 -6 5" stroke="var(--muted)" stroke-width="1.6" fill="none"/>`+
      tile(393,110,76,rgb)+text(430,93,t('新像素','Pixel'))+text(427,207,color)+
      `<path d="M2 ${py}h208 M${px} 44v208" stroke="white" stroke-width="2" stroke-dasharray="3 3"/>
       <circle cx="${px}" cy="${py}" r="7" fill="${color}" stroke="#141719" stroke-width="4"/>
       <circle cx="${px}" cy="${py}" r="7" fill="none" stroke="white" stroke-width="2.4"/>`;
    return {drawing,color};
  }

  // A wide arch in the same palette as the sampling exercise, drawn at lecture scale.
  // Both methods use illustrations. No pretrained model or network request is needed.
  function windowArt(count, {heavy=false, numbered=false, detail=''}={}) {
    const point=(r,f)=>[150-r*Math.cos(f*Math.PI),156-r*Math.sin(f*Math.PI)];
    const stones=Array.from({length:count},(_,i)=>{
      const f=i/count,g=(i+1)/count;
      const [x,y]=point(107,(f+g)/2);
      const face=['#f3b868','#ffe6aa','#f5cd86','#ffde95','#ffd586'][i%5];
      return `<g class="sr-stone" style="--i:${i}">
        <path d="M${point(126,f)} A126 126 0 0 1 ${point(126,g)} L${point(88,g)}
            A88 88 0 0 0 ${point(88,f)}Z" stroke="#813f2c" stroke-width="${heavy?10:2}" fill="${face}"/>
        ${numbered?`<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="21" font-weight="700" fill="#4b241b">${i+1}</text>`:''}
      </g>`;
    }).join('');
    const frame=detail==='top'?'75 0 150 150':detail==='cross'?'75 141 150 150':'0 0 300 240';
    return `<svg viewBox="${frame}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path fill="#cf6741" d="M0 0h300v300H0z"/>
      <path fill="#8e3727" d="M16 300V156a134 134 0 0 1 268 0V300"/>
      <path fill="#ffdb9c" d="M24 300V156a126 126 0 0 1 252 0V300"/>
      <path fill="#142f3d" d="M59 300V156a91 91 0 0 1 182 0V300"/>
      <path fill="#2c7981" d="M77 300V161c0-44 29-76 73-76h64a89 89 0 0 1 24 71v144"/>
      <path fill="#235767" d="M77 220H238V300H77z"/>
      <path fill="#72b8b2" opacity=".4" d="M85 171l81-81h21L85 192zM85 199L194 90h7L85 206z"/>
      <path stroke="#142f3d" stroke-width="10" d="M150 78V300M74 216h166"/>
      ${stones}
      <path fill="#a85933" d="M24 175h35v6H24zm217 0h35v6h-35z"/>
      <path fill="#fff0bc" d="M13 154h54v21H13zm220 0h54v21h-54z"/>
      <path stroke="#b16d43" stroke-width="2" d="M24 209h35m182 0h35"/>
      ${detail?trace(detail==='top'?'M85 96A88.5 88.5 0 0 1 215 96':'M150 158v116M92 216h116',4):''}
    </svg>`;
  }

  // The pencil and magnifier identify who draws and who gives feedback during training.
  function character(judge) {
    return `<svg class="sr-character" aria-hidden="true" viewBox="0 0 84 84">
      <g stroke="#152f3d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        ${judge?`<path d="M55 55l18 18" stroke-width="16"/><path d="M55 55l18 18" stroke-width="9" stroke="#ffa350"/>
          <circle cx="35" cy="35" r="30" fill="#65b7b4"/><circle cx="35" cy="35" r="23" fill="#f4fffd" stroke-width="2"/>
          <path d="M26 20l-6 6" stroke="#91d3ce" stroke-width="4"/>`:
          `<g transform="rotate(27 40 42)"><path fill="#ffc659" d="M21 11q0-7 7-7h24q7 0 7 7v42L40 79 21 53Z"/>
           <path fill="#fff0bc" d="M21 53l9-4 10 4 10-4 9 4-19 26Z"/>
           <path fill="#f88869" d="M21 20v-9q0-7 7-7h24q7 0 7 7v9Z"/>
           <path fill="#152f3d" d="M34 70h12l-6 9Z"/></g>`}
        <g transform="translate(${judge?'35 35':'42 35'})">
          <path d="M-9 -2v4M9 -2v4M-4 7q4 5 8 0" fill="none"/>
        </g>
      </g>
    </svg>`;
  }

  function paintPixels(canvas,image,x,y,w,h) {
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
  }

  function ganDemo(panel,t,image,cite) {
    const prompts=[
      [t('一整圈都光溜溜的。砖缝去哪儿了？','One smooth arch. Where are the gaps between the bricks?'),t('让学生再练练','Try again')],
      [t('有砖缝了！可这些缝是不是太粗了？','Now there are gaps! Do they look too wide?'),t('再练一次','One more try')],
      [t('两边都很像真的。砖块一样多吗？','Both look real. Do the arches have the same number of bricks?'),t('数一数','Count the bricks')],
      [t('学生画了 7 块，原图有 9 块。看着很像，也可能猜错。','The student drew 7 bricks. The original has 9. A guess can look real.'),t('从头再看','Start over')]
    ];
    panel.innerHTML=`<div class="sr-lesson sr-training">
      <div class="sr-triptych">
        <figure><div class="sr-picture sr-crop"><canvas width="300" height="240" role="img" aria-label="${t('看不清砖缝的拱窗','A small arch with no visible brick joints')}"></canvas></div>
          <figcaption>${t('模糊的小图','Small image')}</figcaption></figure>
        <figure><div class="sr-picture sr-attempt" role="img"></div>
          <figcaption>${character(false)}<span>${t('学生补的细节','Student’s version')}</span></figcaption></figure>
        <figure><div class="sr-picture sr-example" role="img" aria-label="${t('拱形砖块之间有细细的缝','A brick arch with narrow gaps')}"></div>
          <figcaption>${t('清晰的原图','Clear original')}</figcaption></figure>
      </div>
      <div class="sr-line">${character(true)}<p role="status"></p>
        <button type="button" class="sr-action"></button>${cite}</div>
    </div>`;
    paintPixels(panel.querySelector('canvas'),image,10,4.8,10,8);
    const attempt=panel.querySelector('.sr-attempt'), example=panel.querySelector('.sr-example');
    const next=panel.querySelector('.sr-action'), message=panel.querySelector('[role="status"]');
    let round=0;
    function draw() {
      const numbered=round===3;
      attempt.setAttribute('aria-label',[t('没画出砖缝','No gaps'),t('砖缝太粗','Wide gaps'),t('砖缝细了','Thin gaps'),t('画了七块砖','Seven bricks')][round]);
      attempt.innerHTML=windowArt([0,5,7,7][round],{heavy:round===1,numbered});
      if(round===0 || numbered) example.innerHTML=windowArt(9,{numbered});
      message.textContent=(numbered?'':t('老师说「','The teacher asks, “'))+prompts[round][0]+(numbered?'':t('」','”'));
      next.textContent=prompts[round][1]+(numbered?' ↺':' →');
    }
    next.onclick=()=>{round=(round+1)%prompts.length;draw();};
    draw();
  }

  function trace(path,width) {
    return `<path class="sr-trace" fill="none" d="${path}" stroke="#ffdf64" stroke-linecap="round" stroke-width="${width}" pathLength="100"/>`;
  }

  function attentionDemo(panel,t,cite,centre) {
    // The middle window is softer, so it is easier to see what the others contribute.
    const image=document.createElement('canvas');
    image.width=2*W; image.height=2*H;
    const ctx=image.getContext('2d');
    ctx.scale(2,2); arcade(ctx);
    ctx.globalAlpha=.74;
    ctx.drawImage(centre,10,4,10,12,10,4,10,12);
    const clues=[
      {id:'top',y:13,name:t('窗顶','arch'),note:t('AI 多看左边的窗顶，顺着弯弯的边补出一道弧。','The curve on the left helps the AI round out the arch.')},
      {id:'cross',y:24,name:t('窗格','bars'),note:t('AI 多看右边的窗格，把一横一竖补成清楚的十字。','The bars on the right help the AI draw a clear cross.')}
    ];
    panel.innerHTML=`<div class="sr-lesson sr-search">
      <div class="sr-evidence">
        <div class="sr-map sr-crop">
          <canvas width="900" height="540" role="img" aria-label="${t('同一排的三扇拱窗','Three arched windows in a row')}"></canvas>
          <svg viewBox="0 0 900 540" aria-hidden="true"></svg>
          ${clues.map(({name,y})=>`<button type="button" class="sr-hotspot" style="top:${y/36*100}%" aria-label="${t('放大','Enlarge ')}${name}"></button>`).join('')}
        </div>
        <div class="sr-patches">
          <figure><div class="sr-picture"><canvas width="300" height="300"></canvas></div>
            <figcaption>${t('放大前','Before')}</figcaption></figure>
          <span aria-hidden="true">→</span>
          <figure><div class="sr-picture sr-output"></div>
            <figcaption>${t('补出的细节','Added detail')}</figcaption></figure>
        </div>
      </div>
      <div class="sr-line"><p role="status"></p><button type="button" class="sr-action"></button>${cite}</div>
    </div>`;
    paintPixels(panel.querySelector('canvas'),image,0,0,60,36);
    const spots=panel.querySelectorAll('.sr-hotspot');
    const overlay=panel.querySelector('.sr-map svg'), next=panel.querySelector('.sr-action');
    const patch=panel.querySelector('.sr-patches canvas');
    // Teaching proxy: cosine similarity of centred RGB patches instead of learned features.
    function features(x,y) {
      const values=Array.from(ctx.getImageData(x-5,y-5,10,10).data)
        .filter((_,i)=>i%4!==3).map(v=>v-128);
      const norm=Math.hypot(...values)||1;
      return values.map(v=>v/norm);
    }
    const keys=[features(10,13),features(50,24)];
    const paths=[
      ['M219 152Q300 65 384 156','M674 329Q550 310 511 241'],
      ['M225 226Q350 239 385 319','M680 402Q600 479 515 399']
    ];
    let selected=0;
    function choose(i) {
      selected=i;
      const target=clues[i], query=features(30,target.y);
      const scores=keys.map(key=>Math.exp(3*key.reduce((sum,k,j)=>sum+k*query[j],0)));
      spots.forEach((spot,j)=>spot.setAttribute('aria-pressed',String(i===j)));
      overlay.innerHTML=clues.map(({y},j)=>{
        const share=scores[j]/(scores[0]+scores[1]), strong=share>=.5;
        const stroke=strong?'#ffdf64':'white', width=3+share*10;
        const strokePath=`<path d="${paths[i][j]}" stroke-width="${width}" stroke="${stroke}"/>`;
        return `<g fill="none" stroke-linecap="round" opacity="${strong?1:.62}">
          <circle cx="${j?750:150}" cy="${15*y}" r="82" stroke="#142f3d" stroke-width="${width+4}"/>
          <circle cx="${j?750:150}" cy="${15*y}" r="82" stroke="${stroke}" stroke-width="${width}"/>
          <path d="${paths[i][j]}" stroke-width="${width+5}" stroke="#142f3d"/>
          ${strokePath}
          ${strong?`<path class="sr-flow" d="${paths[i][j]}" stroke-width="7" stroke="white" stroke-dasharray="19 190" pathLength="210"/>`:''}
        </g>`;
      }).join('')+trace(i?'M753 305v110M698 360h110':'M93 228a92 92 0 0 1 114 0',8);
      paintPixels(patch,image,25,target.y-5,10,10);
      panel.querySelector('.sr-output').innerHTML=windowArt(9,{detail:target.id});
      panel.querySelector('[role="status"]').textContent=target.note;
      next.textContent=t('换到','Show the ')+clues[1-i].name+(i?' ↑':' ↓');
    }
    next.onclick=()=>choose(1-selected);
    spots.forEach((spot,i)=>{spot.onclick=()=>choose(i);});
    choose(0);
  }

  function mount(host,en,onHeading) {
    const t=(zh,english)=>en?english:zh;
    const methods=[
      [t('双三次插值','Bicubic'), t('按距离加权，先逐行算出 4 个颜色，再合成 1 个。','Weight by distance. Blend across each row, then down the column.'),'Getreuer · 2011','https://www.ipol.im/pub/art/2011/g_lmii/'],
      ['GAN',t('生成器当学生，判别器当老师。','The generator draws. The discriminator grades.'),'SRGAN · 2017','https://arxiv.org/abs/1609.04802'],
      ['Transformer',t('AI 会多看几眼有用的地方，这叫「注意力」。','Attention helps the AI focus on useful clues.'),'ART · 2022','https://arxiv.org/abs/2210.01427']
    ];
    const root=document.createElement('div');
    root.className='sr-lab';
    root.innerHTML=`<div class="sr-lab-body"></div>
      <div class="sr-choices" role="group" aria-label="${t('超分方法','Methods')}">
        ${methods.map(([name,desc],i)=>`<button type="button"><b><small>0${i+1}</small>${name}</b><span>${desc}</span></button>`).join('')}
      </div>`;
    host.replaceChildren(root);
    const panel=root.firstElementChild, buttons=[...root.querySelectorAll('button')];
    const {image,colors}=original();
    let x=13.31,y=6.61,smooth=false,highRes;
    const drag=t('拖动取样框','Drag the sample box');

    function render(mode) {
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===mode)));
      const [,description,title,url]=methods[mode];
      const cite=`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
      if (mode===1) {
        onHeading(t('GAN 怎么学画砖缝？','How does a GAN learn to draw?'),
          t('练习时，学生给小图补细节，老师猜哪张是真的。','A student adds detail. A teacher tries to spot the fake.'));
        return ganDemo(panel,t,image,cite);
      }
      if (mode===2) {
        onHeading(t('放大这扇窗，可以参考哪里？','Which window can help?'),
          t('点窗顶或窗格。用相似度模拟注意力，越像的地方连线越粗。','Tap the arch or bars. Thicker lines link similar patches in this demo.'));
        return attentionDemo(panel,t,cite,image);
      }
      onHeading();
      const label=t('4 × 4 邻近像素','4 × 4 neighbors');
      panel.innerHTML=`<div class="sr-lesson sr-interpolation">
      <div class="sr-sampling">
      <div class="sr-source">
        <div class="sr-viewport">
          <button type="button" class="sr-crop is-sampling" aria-label="${drag}">
            <canvas width="900" height="540"></canvas>
          </button>
        </div>
        <div class="sr-note">${drag}</div>
      </div>
      <div class="sr-readout">
        <div class="sr-viewport"><svg viewBox="0 0 472 256" role="img"></svg></div>
        <div class="sr-note">${label}</div>
      </div>
      </div>
      <div class="sr-line"><p>${description}</p><button type="button" class="sr-action"></button>${cite}</div>
      </div>`;

      const crop=panel.querySelector('.sr-crop'), ctx=crop.firstElementChild.getContext('2d');
      const result=panel.querySelector('.sr-readout .sr-viewport').firstElementChild;
      const toggle=panel.querySelector('.sr-action');
      ctx.setTransform(30,0,0,30,0,0);
      function paint() {
        ctx.imageSmoothingEnabled=smooth;
        if (ctx.imageSmoothingEnabled && !highRes) highRes=enlarge(colors);
        ctx.drawImage(ctx.imageSmoothingEnabled?highRes:image,0,0,W,H);
        const {drawing,color}=calculation(colors,x,y,t);
        result.innerHTML=drawing;
        result.setAttribute('aria-label',label+' → '+color);
        const left=Math.floor(x)-1,top=Math.floor(y)-1;
        ctx.lineWidth=.32; ctx.strokeStyle='#192a32'; ctx.strokeRect(left,top,4,4);
        ctx.lineWidth=.18; ctx.strokeStyle='white'; ctx.strokeRect(left,top,4,4);
        ctx.beginPath(); ctx.arc(x+.5,y+.5,.34,0,2*Math.PI);
        ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=.12; ctx.strokeStyle='#15252a'; ctx.stroke();
        toggle.textContent=smooth?t('查看原像素','Show pixels'):t('查看插值放大','Show bicubic');
      }
      const move=(a,b)=>{
        x=clamp(a,W-2.001,1); y=clamp(b,H-2.001,1);
        paint();
      };
      const point=e=>{
        const rect=crop.getBoundingClientRect();
        move((e.clientX-rect.left)*W/rect.width-.5,(e.clientY-rect.top)*H/rect.height-.5);
      };
      crop.onpointerdown=e=>{
        if (!e.isPrimary || e.button!==0) return;
        crop.setPointerCapture(e.pointerId);
        point(e);
      };
      crop.onpointermove=e=>{ if (crop.hasPointerCapture(e.pointerId)) point(e); };
      crop.onkeydown=e=>{
        const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        const step=e.shiftKey?1:.1;
        move(x+d[0]*step,y+d[1]*step);
      };
      crop.onclick=e=>{ if (e.detail===0) move(x<15?23.48:3.36,6.43); };
      toggle.onclick=()=>{ smooth=!smooth; paint(); };
      paint();
    }
    buttons.forEach((btn,i)=>{ btn.onclick=()=>render(i); });
    render(0);
  }

  window.AI_ART_SR={mount};
})();
