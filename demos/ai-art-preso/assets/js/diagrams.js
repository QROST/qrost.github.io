(function () {
  'use strict';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function arrowMarker(id, color, orient) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="' + (orient || 'auto') + '"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="' + color + '"/></marker>';
  }

  // Isometric construction. Cameras occupy an arc above the checkerboard.
  function pawnArc(lang,count) {
    const label = lang==='en' ? 'Multiple viewpoints on a chess pawn' : '沿弧线从多个视点观察一枚棋子';
    const cam = i=>{
      const a = (i/(count-1)-.5)*2.28;
      return [500+444*Math.sin(a),251-193*Math.cos(a)];
    };
    let board = '', rays = '', eyes = '';
    for(let u=-4;u<4;u++) for(let v=-4;v<4;v++) {
      board+='<rect x="'+u+'" y="'+v+'" width="1.01" height="1.01" fill="'+((u+v)%2?'#bec8bd':'#f5eedb')+'"/>';
    }
    for(let i=0;i<count;i++) {
      const [x,y]=cam(i);
      rays+='<path d="M'+x+' '+y+'L500 244" stroke="var(--accent)" fill="none" stroke-width="2" stroke-dasharray="5 5"/>';
      eyes+='<g transform="translate('+x+','+y+')"><path d="M-26 0 Q0 -31 26 0Q0 31 -26 0Z" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><circle r="9" fill="var(--accent)"/><circle cx="-3" cy="-3" r="2.5" fill="white"/></g>';
    }
    return '<svg role="img" viewBox="0 0 1000 500" xmlns="http://www.w3.org/2000/svg"><title>'+esc(label)+'</title>'+
      '<defs><linearGradient id="glaze"><stop stop-color="#7f3321"/><stop offset=".2" stop-color="#d46536"/><stop offset=".4" stop-color="#f09051"/><stop offset=".82" stop-color="#ad4225"/><stop offset="1" stop-color="#732917"/></linearGradient><radialGradient id="globe" cx=".35" cy=".22" r=".77"><stop stop-color="#ffd295"/><stop offset=".38" stop-color="#ed8546"/><stop offset="1" stop-color="#883421"/></radialGradient></defs>'+
      '<g transform="matrix(52,18,-52,18,500,342)">'+board+'</g>'+
      '<ellipse cx="568" cy="349" rx="112" ry="18" fill="#573b21" opacity=".2"/>'+rays+
      '<g fill="url(#glaze)"><path d="M446 346Q446 324 464 317Q488 300 484 272H516Q512 300 536 317Q554 324 554 346C554 368 446 368 446 346Z"/>'+
      '<ellipse cx="500" cy="272" rx="33" ry="10"/><ellipse cx="500" cy="267" rx="32" ry="8" fill="#ed9356"/>'+
      '<path d="M451 332C462 350 538 350 549 332" fill="none" stroke="#652a1b" stroke-width="3"/>'+
      '<circle cx="500" cy="235" r="35" fill="url(#globe)"/></g>'+eyes+'</svg>';
  }

  function opticalFlowBridge(lang) {
    var title = lang === 'en'
      ? 'Style Transfer (Virtual) anchored by Optical Flow (Reality)'
      : 'Deep Hallucination：风格迁移（虚）与光流估计（实）的时间锚定';
    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('flow-arr', 'var(--lane-time)') + '</defs>',
      '  <rect x="28" y="34" width="150" height="96" rx="6" fill="var(--surface-elevated)" stroke="var(--lane-generation)" stroke-width="1.8"/>',
      '  <text x="103" y="86" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(lang === 'en' ? 'Frame t (Stylized)' : '第 t 帧（风格化）') + '</text>',
      '  <rect x="462" y="34" width="150" height="96" rx="6" fill="var(--surface-elevated)" stroke="var(--lane-time)" stroke-width="1.8"/>',
      '  <text x="537" y="86" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(lang === 'en' ? 'Frame t+1 (Warped)' : '第 t+1 帧（光流对齐）') + '</text>',
      '  <line x1="192" y1="62" x2="446" y2="62" stroke="var(--lane-time)" stroke-width="2" marker-end="url(#flow-arr)"/>',
      '  <line x1="192" y1="84" x2="446" y2="80" stroke="var(--lane-time)" stroke-width="2" marker-end="url(#flow-arr)"/>',
      '  <line x1="192" y1="106" x2="446" y2="98" stroke="var(--lane-time)" stroke-width="2" marker-end="url(#flow-arr)"/>',
      '  <text x="320" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">' + esc(lang === 'en' ? 'Optical Flow Field (FlowNet)' : '像素运动矢量场 (FlowNet)') + '</text>',
      '  <text x="320" y="176" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--muted)">' + esc('Style Transfer → Virtual   |   Optical Flow → Reality') + '</text>',
      '</svg>'
    ].join('\n');
  }

  // Keep all four roles anchored while progressively revealing the two routes.
  function cycleganStudios(lang, step) {
    const t = (zh,en)=>lang==='en'?en:zh;
    const color = ['var(--lane-spatial)','var(--accent)'];
    const both = step === 3;
    const cue = [
      t('两组照片各自成集，无需找到同一姿势的马和斑马。','Collect two sets of photos. They need no matching poses.'),
      t('输入一匹马。下排画出斑马，评图者只判断像不像斑马。','Start with a horse. The lower row paints and judges a zebra.'),
      t('把刚才的斑马交给上排画回马。对照原图，姿势还在吗？','Translate that zebra back to a horse. Did the pose survive?'),
      t('两边都能出发。评图看真伪，绕一圈再比原图看保留了什么。','Start on either side. Critics check realism. A round trip checks what survived.')
    ][step];
    function section(i) {
      const y = i ? 208 : 24;
      const active = both || step === (i ? 1 : 2);
      const line = active ? color[i] : 'var(--line)';
      const name = i ? t('斑马','Zebra') : t('马','Horse');
      const task = i ? t('把马画成斑马','Horse to zebra') : t('把斑马画成马','Zebra to horse');
      const judge = i ? t('像真斑马吗？','A realistic zebra?') : t('像真马吗？','A realistic horse?');
      function card(x,title,sub) {
        return `<g class="cycle-role" transform="translate(${x} ${y})">
          <rect width="256" height="98" fill="var(--surface-elevated)" stroke="${line}" stroke-width="2" rx="5"/>
          <text x="128" y="39" font-size="23" font-weight="650">${title}</text>
          <text x="128" y="72" font-size="19" fill="var(--muted)">${sub}</text></g>`;
      }
      return `<text x="91" y="${y+55}" font-weight="700" font-size="23" fill="${color[i]}">${name} GAN</text>` +
        card(206,name+' · '+t('生成器','Generator'),task) +
        card(671,name+' · '+t('判别器','Critic'),judge) +
        (active ? `<path d="M471 ${y+52}h188" stroke="${color[i]}" stroke-width="3" marker-end="url(#cycle-${i})"/>
        <text x="564" y="${y+38}" fill="${color[i]}" font-size="19">${t('交给它判断','Check realism')}</text>` : '');
    }
    const arc = (d,i)=>`<path d="${d}" fill="none" stroke="${color[i]}" stroke-width="3" marker-end="url(#cycle-${i})"/>`;
    return `<svg class="diagram-svg" role="img" viewBox="0 0 980 373" xmlns="http://www.w3.org/2000/svg" fill="var(--ink)" text-anchor="middle">
      <title>${esc(cue)}</title><defs>${color.map((v,i)=>arrowMarker('cycle-'+i,v)).join('')}</defs>
      ${section(0)}${section(1)}
      ${step===2||both?arc('M283 204V128',1):''}
      ${both?arc('M384 127V202',0):''}
      ${step>1?`<text x="426" y="171" text-anchor="start" font-size="19" fill="var(--accent)">${both?t('循环一致性 · 两次转换后和原图对照','Cycle consistency · Compare with the original'):t('把斑马送回上排','Send the zebra back up')}</text>`:''}
      <text x="490" y="356" font-size="21" font-weight="550">${esc(cue)}</text>
    </svg>`;
  }

  function clipEmbedding(lang) {
    var en = lang === 'en';
    var title = en ? 'How CLIP compares a prompt with an image' : 'CLIP 怎样判断描述和画面是否相配？';
    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('clip-text', 'var(--lane-language)') + arrowMarker('clip-image', 'var(--lane-perception)') + '</defs>',
      '  <g font-size="18" font-weight="600" fill="var(--ink)">',
      '    <text x="28" y="60">' + (en ? '“A pop art banana sculpture”' : '“一座波普风格的香蕉雕塑”') + '</text>',
      '    <text x="28" y="128">' + (en ? 'A study made with VQGAN' : 'VQGAN 生成的方案图') + '</text>',
      '    <path d="M 320 145 L 492 38" stroke="var(--lane-language)" stroke-width="3" marker-end="url(#clip-text)"/>',
      '    <path d="M 320 145 L 521 102" stroke="var(--lane-perception)" stroke-width="3" marker-end="url(#clip-image)"/>',
      '    <circle cx="320" cy="145" r="5" fill="var(--ink)"/>',
      '    <text x="510" y="44" fill="var(--lane-language)">' + (en ? 'Text' : '文字') + '</text>',
      '    <text x="540" y="108" fill="var(--lane-perception)">' + (en ? 'Image' : '图像') + '</text>',
      '  </g>',
      '  <text x="320" y="194" text-anchor="middle" font-size="17" fill="var(--accent)">' +
        (en ? 'CLIP gives a closer match when the arrows point in similar directions.' : '两个箭头的方向越接近，CLIP 给出的图文匹配分数越高。') + '</text>',
      '</svg>'
    ].join('\n');
  }

  // The orbit and the three views share a small architectural model.
  function captureOrbit(lang, step) {
    const phase = [1,2].includes(step) ? step : 0;
    const t = (zh,en) => lang === 'en' ? en : zh;
    const ink = 'var(--ink)', copper = 'var(--accent)', teal = 'var(--lane-spatial)', blue = 'var(--lane-perception)';
    const tan = '#edb68a', brick = '#b55335', slate = '#1a4348';
    const rad = angle => angle * Math.PI / 180;
    const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
    const text = (x,y,value,size=18,color=ink,align='middle') =>
      `<text x="${x}" y="${y}" text-anchor="${align}" font-weight="${size>19?650:500}" font-size="${size}" fill="${color}">${esc(value)}</text>`;
    const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const line = (d,c,w=1,attrs='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${attrs}/>`;
    const ring = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#28312f" stroke-width="6"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffe65e" stroke-width="3"/>`;
    const project = (cx,cy,angle,elevation,scale) => {
      const s=Math.sin(rad(angle)), c=Math.cos(rad(angle));
      const h=Math.sin(rad(elevation)), v=Math.cos(rad(elevation));
      return (x,y,z) => [cx + scale*(c*(x-80)+s*(z-50)), cy + scale*(v*(y-94) + h*(s*(x-80)-c*(z-50)))].map(u=>+u.toFixed(4));
    };
    const windowAt = p => p(80,-14,0);
    const A = 11, B = 45, C = 28;
    const main = project(231,245,35,24,1.2);
    const views = [project(634,274,A,6,1.21), project(907,274,B,6,1.21),project(907,274,C,6,1.17),project(634,274,C,6,1.17)];

    function house(p) {
      const plane = (a,b,c,art) =>
        `<g transform="matrix(${b[0]-a[0]} ${b[1]-a[1]} ${c[0]-a[0]} ${c[1]-a[1]} ${a})">${art}</g>`;
      const poly = (color,...points) => `<polygon points="${points.map(v=>p(...v)).join(' ')}" fill="${color}"/>`;
      const front = (x,y) => p(x,y,0), side = (z,y) => p(160,y,z);
      const arch = (x,w) => `<g transform="translate(${x} 0) scale(${w/36} 1)">
        <path fill="${slate}" d="M-18 94V41a18 18 0 0 1 36 0V94Z"/>
        <path fill="#396469" d="M-15 42H0V94H-15ZM2 47H15V69L2 79Z"/>
        <path d="M-21 94V41a21 21 0 0 1 42 0V94M-23 41H-16M16 41H23" stroke="#fcedd3" stroke-width="4" fill="none"/>
        <path d="M0 24V94M-18 42H18" stroke="#db9964" stroke-width="2"/></g>`;
      return poly('#30403c30',[-9,95,-10],[170,95,-10],[192,95,124],[26,95,143]) +
        poly('#c2b5a4',[-7,94,-8],[168,94,-8],[168,94,105],[-7,94,105]) +
        plane(side(0,0),side(1,0),side(0,1),`<path fill="#b78062" d="M0 0H100V94H0Z"/>
          ${arch(26,28)}${arch(74,28)}<path fill="#672a1c55" d="M0 0H100V15H0Z"/>`) +
        plane(front(0,0),front(1,0),front(0,1),`<path fill="#fae6c5" d="M0 94V0L80-49L160 0V94Z"/>
          <path fill="${tan}" d="M0 94V9H160V94Z"/><path fill="#ad6948" d="M0 9H160V14H0Z"/>
          ${[30,80,130].map(x=>arch(x,36)).join('')}
          <circle cx="80" cy="-14" r="13" fill="${tan}"/>${dot(80,-14,10,slate)}
          <path d="M70 -14H90M80 -24V-4" stroke="#d89868" stroke-width="1.7"/>`) +
        poly('#813821',[-7,4,-6],[80,-51,-6],[167,4,-6],[167,9,-6],[80,-46,-6],[-7,9,-6]) +
        poly(brick,[80,-51,-6],[167,4,-6],[167,4,106],[80,-51,106]) +
        repeat(15,i=>line('M'+p(80,-51,i*7.5-4)+'L'+p(167,4,i*7.5-4),'#dc7851',2.2)) +
        line('M'+p(-7,4,-6)+'L'+p(80,-51,-6)+'L'+p(167,4,-6),'#e38d66',3) +
        line('M'+p(80,-51,-6)+'L'+p(80,-51,106),'#eb976c',4);
    }
    function cloud(p) {
      // Sample architectural edges rather than drawing an unrelated random cloud.
      const span = (a,b,n,color) => repeat(n,i=>dot(...p(...a.map((u,j)=>u+(b[j]-u)*i/n)),1.6,color));
      return [0,160].map(x=>span([x,0,0],[x,94,0],16,tan)+span([x,0,0],[80,-49,0],18,'#f28c61')).join('') +
        [0,9,94].map(y=>span([0,y,0],[160,y,0],28,tan)+span([160,y,0],[160,y,100],16,tan)).join('') +
        span([160,0,100],[160,94,100],16,tan) +
        [26,74].map(z=>repeat(8,i=>dot(...p(160,41-18*Math.sin(i*Math.PI/7),z+14*Math.cos(i*Math.PI/7)),1.4,tan))+
          [-14,14].map(dz=>span([160,41,z+dz],[160,94,z+dz],9,tan)).join('')).join('') +
        repeat(6,i=>span([80,-49,i*20],[160,0,i*20],18,'#ea7c57')) +
        [30,80,130].map(x=>repeat(11,i=>dot(...p(x+18*Math.cos(i*Math.PI/10),41-18*Math.sin(i*Math.PI/10),0),1.7,'#fcedd3'))+
          [-18,18].map(dx=>span([x+dx,41,0],[x+dx,94,0],10,'#fcedd3')).join('')).join('') +
        repeat(10,i=>dot(...p(80+10*Math.cos(i*.628),-14+10*Math.sin(i*.628),0),1.8,'#ffdf65'));
    }
    // Camera azimuths agree with the viewing directions in the two frames.
    const station = (angle,lift=0) => [231+205*Math.sin(rad(angle-35)),245-lift+83*Math.cos(rad(angle-35))].map(Math.round);
    const orbit = (lift,front) => {
      const color = lift ? teal : copper;
      const start=front?125:-55;
      const arc=(from,to)=>'M'+station(from,lift)+'A205 83 0 0 1 '+station(to,lift);
      return line(arc(start,start-180),color,1.8,'opacity=".7" stroke-dasharray="5 5"') +
        line(arc(start-29,start-57),color,2.8,`marker-end="url(#orbit-${lift})"`) +
        repeat(8,i=>dot(...station(start-i*22.5,lift),3.7,color));
    };
    const tag = (x,y,label,c) =>
      `<g transform="translate(${x} ${y})">
        <path d="M-15 -10H-6L-4 -14H5L7 -10H15V11H-15Z" fill="${c}" stroke="var(--surface)" stroke-width="2"/>
        <circle r="6" fill="var(--surface)"/>${dot(0,0,3.6,c)}</g>` + text(x,y+33,label,19,c);
    const ray = from => {
      const d = 'M'+station(from)+'L'+windowAt(main);
      return line(d,'#2b3433',4)+line(d,'#ffe455',2);
    };
    const card = (i,p,points) => {
      const x=508+i*273;
      return `<svg x="${x}" y="62" width="252" height="255" viewBox="${x} 62 252 255" overflow="hidden"><rect x="${x}" y="62" width="252" height="255" fill="${points?'#182b2f':'#c5dcd9'}"/>` +
        (points ? cloud(p) : `<path fill="#e8ddc7" d="M${x} 245h252v72h-252Z"/>`+house(p)) +
        (phase===1 ? ring(...windowAt(p),17) : '')+'</svg>';
    };
    const left = [
      t('绕一圈，再换高度补拍','Circle the subject at two heights'),
      t('从两处看同一扇圆窗','One window, two viewpoints'),
      t('走到两次拍摄之间','Move between the two shots')
    ];
    const right = [
      t('相邻照片要拍到同一片立面','Keep part of the façade in both shots'),
      t('找出两张照片里的同一点','Match a detail across the two views'),
      t('从稀疏的点到新的视角','From sparse points to a new view')
    ];
    const note = [
      t('两张照片里，都看得见正面的三道拱门吗？','Can you see all three arches in both shots?'),
      t('匹配许多这样的细节，估计相机的位置和朝向。','Many matches help locate and orient the cameras.'),
      t('调整每个高斯的形状、颜色和透明度，再从 C 看。','Fit colored 3D Gaussians. Now look from C.')
    ];
    const render = phase===2;
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" class="diagram-svg" role="img" viewBox="0 0 1060 424">',
      '<title>'+esc(left[phase]+' · '+right[phase])+'</title>',
      '<desc>'+esc(note[phase])+'</desc>',
      '<defs>'+arrowMarker('orbit-0',copper)+arrowMarker('orbit-56',teal)+'</defs>',
      line('M479 10V414','var(--line)'),
      text(231,32,left[phase],23),text(770,32,right[phase],23),
      orbit(0,false),orbit(56,false),house(main),orbit(56,true),orbit(0,true),
      phase===1 ? ray(A)+ray(B)+ring(...windowAt(main),17) : '',
      tag(...station(A),'A',copper),tag(...station(B),'B',copper),
      render ? tag(...station(C),'C',blue) : '',
      line('M74 394h26',copper,3),text(110,400,t('低机位','Lower'),17,ink,'start'),
      line('M259 394h26',teal,3),text(295,400,t('高机位','Higher'),17,ink,'start'),
      card(0,render?views[3]:views[0],render),card(1,render?views[2]:views[1],false),
      text(634,350,render?t('稀疏点云','Sparse point cloud'):t('机位 A','Camera A'),20,render?ink:copper),
      text(907,350,render?t('新视角 C','New view C'):t('机位 B','Camera B'),20,render?blue:copper),
      text(770,400,note[phase],17),
      '</svg>'
    ].join('');
  }


  window.AI_ART_PRESO_DIAGRAMS = {
    'pawn-arc': pawnArc,
    'optical-flow-bridge': opticalFlowBridge,
    'cyclegan-studios': cycleganStudios,
    'clip-embedding': clipEmbedding,
    'capture-orbit': captureOrbit,
  };
})();
