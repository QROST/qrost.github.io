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

  // A matching crop in each archive plate, normalized to a 1156 × 652 frame.
  // The two landmarks are annotated by hand, not computed motion vectors.
  function opticalFlowBridge(lang) {
    const t=(zh,en)=>lang==='en'?en:zh;
    const tile=(file,x,dx,dy,label)=>`
      <g transform="translate(${x} 0)">
        <text y="25" fill="var(--ink)" font-weight="600" font-size="21">${label}</text>
        <svg y="42" width="310" height="310" viewBox="598 47 110 110" overflow="hidden">
          <image width="1156" height="652" preserveAspectRatio="none" href="assets/img/works/${file}.webp"/>
          <path d="M598 107H708" stroke="#231611" stroke-width="1.6" stroke-dasharray="3 2"/>
          <path d="M598 107H708" stroke="white" stroke-width=".65" stroke-dasharray="3 2"/>
          <circle cx="${dx}" cy="${dy}" r="5.8" fill="none" stroke="#27170e" stroke-width="2.1"/>
          <circle cx="${dx}" cy="${dy}" r="5.8" fill="none" stroke="#ffdc47" stroke-width="1.3"/>
        </svg>
      </g>`;
    const title=t('走廊的两张选帧，门框上沿在第二张里略高。','The top of the door frame is higher in the later still.');
    return `<svg class="diagram-svg" role="img" viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
      <title>${title}</title>
      ${tile('deep-hallucination-flow',0,651,107,t('走廊 01','Hallway 01'))}
      ${tile('hall-last',330,654,95,t('走廊 03','Hallway 03'))}
      <path d="M581 211V178m-8 8 8-9 8 9" stroke="#221408" stroke-width="9" fill="none"/>
      <path d="M581 211V178m-8 8 8-9 8 9" stroke="#ffdc47" stroke-width="4" fill="none"/>
      <text x="0" y="385" font-size="19" fill="var(--muted)">${t('手工标注 · 虚线是第一张图中门框上沿的位置。','Manual marks · The dashed line shows the original height.')}</text>
    </svg>`;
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
    const views = [project(634,274,A,6,1.21), project(907,274,B,6,1.21)];

    function house(p) {
      const plane = (a,b,c,art) =>
        `<g transform="matrix(${b[0]-a[0]} ${b[1]-a[1]} ${c[0]-a[0]} ${c[1]-a[1]} ${a})">${art}</g>`;
      const poly = (color,...points) => `<polygon points="${points.map(v=>p(...v)).join(' ')}" fill="${color}"/>`;
      // At positive elevation the nearer end projects lower on the page.
      // Draw the visible walls, the far roof slope, then the near slope.
      const rear = p(0,0,100)[1] > p(0,0,0)[1], right = p(160,0,0)[1] > p(0,0,0)[1];
      const end = (x,y) => p(x,y,rear?100:0), side = (z,y) => p(right?160:0,y,z);
      const arch = (x,w) => `<g transform="translate(${x} 0) scale(${w/36} 1)">
        <path fill="${slate}" d="M-18 94V41a18 18 0 0 1 36 0V94Z"/>
        <path fill="#396469" d="M-15 42H0V94H-15ZM2 47H15V69L2 79Z"/>
        <path d="M-21 94V41a21 21 0 0 1 42 0V94M-23 41H-16M16 41H23" stroke="#fcedd3" stroke-width="4" fill="none"/>
        <path d="M0 24V94M-18 42H18" stroke="#db9964" stroke-width="2"/></g>`;
      const slope = x => poly(x>80?brick:'#913f2e',[80,-51,-6],[x,4,-6],[x,4,106],[80,-51,106]) +
        repeat(15,i=>line('M'+p(80,-51,i*7.5-4)+'L'+p(x,4,i*7.5-4),x>80?'#dc7851':'#b95a41',2.2));
      const eave = rear ? 106 : -6;
      return poly('#30403c30',[-9,95,-10],[170,95,-10],[192,95,124],[26,95,143]) +
        poly('#c2b5a4',[-7,94,-8],[168,94,-8],[168,94,105],[-7,94,105]) +
        plane(side(0,0),side(1,0),side(0,1),`<path fill="#b78062" d="M0 0H100V94H0Z"/>
          ${right?arch(26,28)+arch(74,28):arch(50,36)}<path fill="#672a1c55" d="M0 0H100V15H0Z"/>`) +
        plane(end(0,0),end(1,0),end(0,1),`<path fill="#fae6c5" d="M0 94V0L80-49L160 0V94Z"/>
          <path fill="${tan}" d="M0 94V9H160V94Z"/><path fill="#ad6948" d="M0 9H160V14H0Z"/>
          ${rear?arch(47,36)+arch(113,36):`
          ${[30,80,130].map(x=>arch(x,36)).join('')}
          <circle cx="80" cy="-14" r="13" fill="${tan}"/>${dot(80,-14,10,slate)}
          <path d="M70 -14H90M80 -24V-4" stroke="#d89868" stroke-width="1.7"/>`}`) +
        slope(right?-7:167) + slope(right?167:-7) +
        poly('#813821',[-7,4,eave],[80,-51,eave],[167,4,eave],[167,9,eave],[80,-46,eave],[-7,9,eave]) +
        line('M'+p(-7,4,eave)+'L'+p(80,-51,eave)+'L'+p(167,4,eave),'#e38d66',3) +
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
    if (phase===2) {
      const title=t('环绕一周的视角','Views around the house');
      const heading=t('在 A 和 B 之间补出 C','Render C between A and B');
      const note=t('换个角度，圆窗和拱门也要对得上。','The window and arches must agree across views.');
      const trio = [[A,'A',copper],[C,'C',blue],[B,'B',copper]];
      const photo = (angle,mark) => {
        const p = project(98,157,angle,6,.87);
        return '<path fill="#c5dcd9" d="M0 0H196V182H0Z"/><path fill="#e8ddc7" d="M0 139H196V182H0Z"/>' +
          house(p) + (mark?ring(...windowAt(p),13):'');
      };
      // The three nearest stations share their azimuths with the large frames.
      const angles = [-166,-146,-117,-92,-67,-42,A-C,0,B-C,42,67,92,117,146,166];
      const orbitPhotos = angles.map(offset=>{
        const angle = (C+offset+360)%360;
        const x = Math.round(209+178*Math.sin(rad(offset)));
        const y = Math.round(218+137*Math.cos(rad(offset)));
        const focus = trio.find(([a])=>a===angle);
        return `<g data-angle="${angle}" transform="translate(${x} ${y})">
          <svg x="-22" y="-20" width="44" height="40" viewBox="0 0 196 182" overflow="hidden">${photo(angle,false)}</svg>
          <rect x="-22" y="-20" width="44" height="40" fill="none" stroke="${focus?focus[2]:'var(--line)'}" stroke-width="${focus?3:1}"/>
          ${focus?text(0,45,focus[1],21,focus[2]):''}</g>`;
      }).join('');
      const frames = trio.map(([angle,name,color],i)=>{
        const label = i===1 ? t('合成 C','Rendered C') : t('实拍 '+name,'Photo '+name);
        return `<g data-view="${name}" data-angle="${angle}" transform="translate(${i*207+5} 0)">
          ${text(98,87,label,21,color)}
          <svg y="107" width="196" height="182" viewBox="0 0 196 182" overflow="hidden">${photo(angle,true)}</svg>
          <rect y="107" width="196" height="182" fill="none" stroke="${color}" stroke-width="${i===1?4:1.5}"/>
          ${text(98,324,angle+'°',20,color)}</g>`;
      }).join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" class="diagram-svg capture-fit" role="img" viewBox="0 0 1060 424" preserveAspectRatio="xMidYMin meet">
        <title>${esc(title+' · '+heading)}</title><desc>${esc(note)}</desc>
        <g class="capture-ring">
          ${text(209,32,title,23)}
          <ellipse cx="209" cy="218" rx="178" ry="137" stroke="var(--muted)" stroke-width="1.5" fill="none"/>
          <rect class="cloud-ground" x="109" y="128" width="200" height="165" fill="var(--surface)"/>
          <g class="cloud-samples">${cloud(project(209,267,C,15,.9))}</g>
          ${text(209,314,t('稀疏点云','Sparse point cloud'),18)}
          ${orbitPhotos}
        </g>
        <g class="capture-triptych" transform="translate(440 0)">
          ${text(310,32,heading,23)}
          ${frames}
          ${text(310,388,note,20)}
        </g>
      </svg>`;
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
    const card = (i,p) => {
      const x=508+i*273;
      return `<svg x="${x}" y="62" width="252" height="255" viewBox="${x} 62 252 255" overflow="hidden"><rect x="${x}" y="62" width="252" height="255" fill="#c5dcd9"/>` +
        `<path fill="#e8ddc7" d="M${x} 245h252v72h-252Z"/>`+house(p) +
        (phase===1 ? ring(...windowAt(p),17) : '')+'</svg>';
    };
    const left = [
      t('绕一圈，再换高度补拍','Circle the subject at two heights'),
      t('从两处看同一扇圆窗','One window, two viewpoints')
    ];
    const right = [
      t('相邻照片要拍到同一片立面','Keep part of the façade in both shots'),
      t('找出两张照片里的同一点','Match a detail across the two views')
    ];
    const note = [
      t('正面的三道拱门在两个视角下都可见。','The three arches on the façade appear in both views.'),
      t('匹配许多这样的细节，估计相机的位置和朝向。','Many matches help locate and orient the cameras.')
    ];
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
      line('M74 394h26',copper,3),text(110,400,t('低机位','Lower'),17,ink,'start'),
      line('M259 394h26',teal,3),text(295,400,t('高机位','Higher'),17,ink,'start'),
      card(0,views[0]),card(1,views[1]),
      text(634,350,t('机位 A','Camera A'),20,copper),
      text(907,350,t('机位 B','Camera B'),20,copper),
      text(770,400,note[phase],17),
      '</svg>'
    ].join('');
  }


  // One fixed ring of deliverables. A layer selects routes, never a second
  // ontology. Controls, intermediate estimates and model weights stay off it.
  function multimodalWeb(lang,view) {
    const en=lang==='en', t=(zh,us)=>en?us:zh;
    const {year,layer}=view;
    const ring={cx:608,cy:348,rx:504,ry:293};
    const ports={
      code:[-112,'代码','Code','可以阅读、运行和修改的程序。运行后产生的几何或图像另算。','A program can be read, run and revised. Executing it can produce geometry or pictures.'],
      audio:[-74,'声音','Audio','录音能转写成文字。同样一句话，也可以读成旁白，或者配上旋律唱出来。','Transcribe a recording, read a sentence aloud, or set the same words to music.'],
      text:[-34,'文字','Text','类别标签、字幕、描述和提示词都是文字。','Labels, subtitles, descriptions and prompts are all text.'],
      image:[-6,'二维图像','2D image','这里指用像素记录的图像，包括照片、扫描的线稿、深度图和蒙版。','Pixel images include photos, scanned line drawings, depth maps and masks.'],
      video:[34,'视频 / 多视图','Video / views','短片按时间播放。交互视频根据动作实时生成下一帧。重建形体时要找有视差的多视图。','A clip plays in order. Interactive video responds to actions in real time. Reconstruction needs views with parallax.'],
      dynamic:[62,'4DGS','4DGS','让时间停在舞者腾空的一刻，绕到她身后，再继续播放。4DGS 记录随时间变化的三维高斯。','Pause a dancer mid-leap, move behind her, then resume. A dynamic Gaussian scene lets you choose both time and viewpoint.'],
      field:[98,'NeRF / 3DGS','NeRF / 3DGS','NeRF 用辐射场，3DGS 用有颜色和透明度的三维高斯。两者都能从新机位渲染画面。','NeRF represents a radiance field. 3DGS uses coloured 3D Gaussians with opacity. Both render novel views.'],
      cloud:[130,'点云 / 体素','Points / voxels','点云记录采样点的位置。体素把空间划成小格，记录每格是否被占据。','A point cloud records sample positions. A voxel grid can mark occupied cells in space.'],
      mesh:[155,'多边形网格','Polygon mesh','顶点通过边和面连接，常见的是三角网格。','Vertices are connected by edges and faces, often triangles.'],
      nurbs:[-171,'NURBS 几何','NURBS geometry','NURBS 是非均匀有理 B 样条。控制点、权重和节点向量共同定义曲线或曲面。','NURBS are non-uniform rational B-splines. Control points, weights and knots define curves and surfaces.'],
      vector:[-146,'二维矢量','2D vectors','用点、线和曲线路径描述形状。SVG 插画和建筑平面图里的线条都能单独编辑。','Points, lines and curves describe shapes. Paths can be edited individually in an SVG illustration or a floor plan.']
    };
    if(+year<2023)ports.field=[98,'NeRF','NeRF',
      '从不同角度拍下同一场景。NeRF 学习光线上的颜色和密度，渲染出新的视角。',
      'NeRF learns color and density from photos of a scene to render unseen views.'];
    const nodes={};
    for(const [id,[degrees]] of Object.entries(ports)) {
      const angle=degrees*Math.PI/180;
      nodes[id]=[ring.cx+ring.rx*Math.sin(angle),ring.cy-ring.ry*Math.cos(angle)];
    }
    const name=id=>ports[id][en?2:1];
    const M='mature',E='early',C='standard';
    const edges=view.picks||window.AI_ART_PATH_PICKS(year,layer,lang);

    // Arrowheads use diagram units so line weight never obscures the other
    // arrows that share a destination.
    const defs=[M,E,C].map(level=>{
      const size=level===C?8:level===E?10:12;
      return '<marker id="mp-'+level+'" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" '+
        'markerWidth="'+size+'" markerHeight="'+size+'" refX="11" refY="6" orient="auto">'+
        '<path d="M0 1.8L12 6L0 10.2Z" fill="var(--mp-'+level+')"/></marker>';
    }).join('');
    // Keep one centreline for each pair. The visible ring defines neighbours
    // even when a layer filters their edges. Never draw a background ellipse.
    const ringOrder=Object.keys(nodes)
      .sort((a,b)=>ports[a][0]-ports[b][0]);
    const lane=8;
    // Signed rise as a fraction of the chord, measured clockwise. A single
    // value controls both directions. Neighbours always use zero rise.
    const bend={
      'code-text':.075, 'code-image':.102, 'audio-video':.214,
      'text-video':.12, 'text-field':.115, 'text-cloud':.077, 'mesh-text':-.047,
      'image-field':.106, 'image-cloud':.028, 'image-mesh':.022,
      'video-field':.065, 'text-dynamic':.148, 'image-dynamic':-.018, 'dynamic-cloud':.055,
      'video-cloud':.044, 'cloud-nurbs':year==='Pre' ? .18 : .073, 'mesh-code':year==='Pre' ? .083 : .048,
      'vector-text':.069, 'vector-image':.059, 'nurbs-text':.016, 'video-mesh':.027
    };
    // Lettering is independent of the lanes. Insets are percentages from
    // each arrowhead. Only single arrows may switch the side of their label.
    const inset={
      'code-audio':12,'audio-code':18,'audio-text':6,'text-audio':6,
      'code-text':20,'text-code':3,'text-image':5,'image-text':22,
      'text-video':18.5,'video-text':17,'image-video':16,'video-image':9,
      'audio-video':10,'video-audio':year==='Pre' ? 3.5 : 14,'text-field':4,'text-cloud':11,
      'text-mesh':18,'image-mesh':11,'image-cloud':14,'image-field':4,
      'video-dynamic':29,'image-dynamic':2.5,'text-dynamic':18,'field-dynamic':10,
      'video-field':18,'cloud-nurbs':year==='Pre' ? 6 : 12,'text-vector':year==='Pre'?2:4.5,
      'image-vector':5,'text-nurbs':6,'code-image':15,
      'mesh-video':12,'vector-image':16,'nurbs-vector':18, 'nurbs-mesh':16,
      'mesh-cloud':12,'cloud-mesh':8
    };
    // Long names need a different gap at a few crossings. The lanes stay fixed.
    if(year==='2021'||year==='2022')inset['text-field']=19;
    if(year==='2021'||year==='2025')inset['audio-video']=6;
    if(year==='2024'){
      inset['image-dynamic']=1;
      // Keep the end of Copilot Edits clear of MMAudio across platform fonts.
      inset['text-code']=1;
      inset['video-audio']=17;
    }
    if(year==='2025')inset['video-audio']=10;
    const rightSide=new Set(['text-audio','code-audio','text-vector','mesh-video']);
    if(year!=='Pre')rightSide.add('cloud-nurbs');
    const axes=new Map();
    // Reserve both lanes from the outset. A later reverse path should
    // never move a direction already visible on an earlier year's map.
    const lanes=year==='Pre'||year==='2026'?edges:window.AI_ART_PATH_PICKS('2026',layer,lang);
    for(const {a,b} of lanes){
      const delta=(ports[b][0]-ports[a][0]+360)%360;
      const cw=delta<180||(delta===180&&a<b);
      const [from,to]=cw?[a,b]:[b,a],key=from+'-'+to;
      if(axes.has(key)){
        axes.get(key).paired=true;
        continue;
      }
      const separation=Math.abs(ringOrder.indexOf(from)-ringOrder.indexOf(to));
      const outer=separation===1||separation===ringOrder.length-1;
      const trim=outer?16:26;
      const [x,y]=nodes[from],[u,v]=nodes[to],length=Math.hypot(u-x,v-y);
      const angle=Math.atan2(v-y,u-x);
      const turn=outer?0:2*Math.atan(2*(bend[key]??.07));
      const radius=turn?length/(2*Math.sin(turn)):0;
      const half=turn?turn-trim/radius:0;
      const axis={from,angle,half,paired:false,flip:key==='dynamic-field'||key==='image-dynamic'};
      // An offset circle keeps its centre and subtended angle. Both ends
      // are trimmed once on the axis, before applying the normal offset.
      axis.laneAt=offset=>{
        const r=radius+offset;
        const along=turn?r*Math.sin(half):length/2-trim;
        const normal=turn?r*Math.cos(half)-radius*Math.cos(turn):offset;
        const point=sign=>[
          (x+u)/2+sign*along*Math.cos(angle)-normal*Math.sin(angle),
          (y+v)/2+sign*along*Math.sin(angle)+normal*Math.cos(angle)
        ].map(n=>n.toFixed(3)).join(' ');
        const first=point(-1),last=point(1),size=Math.abs(r).toFixed(3);
        return backwards=>'M'+(backwards?last:first)+
          (turn?'A'+size+' '+size+' 0 0 '+Number((turn<0)!==backwards)+' ':'L')+(backwards?first:last);
      };
      axes.set(key,axis);
    }
    function geometry({a,b,id}){
      const axis=axes.get(id)||axes.get(b+'-'+a),backwards=axis.from!==a;
      const path=axis.laneAt(axis.paired?(backwards!==axis.flip?lane:-lane):0);
      const gap=inset[id]??10;
      const tangent=axis.angle+(backwards?1:-1)*axis.half*(1-2*(gap/100+.1));
      const reverse=(Math.cos(tangent)<0)!==backwards;
      const right=axis.paired?axis.flip:rightSide.has(id);
      const baseline=reverse!==right?19:-7;
      return {d:path(backwards),guide:path(backwards!==reverse),reverse,gap,baseline};
    }
    const links=[...edges].sort((a,b)=>Number(b.level===C)-Number(a.level===C)).map(edge=>{
      const {id,a,b,mode,level,label,full,task,page,refs,kinds,via:indirect}=edge;
      const {d,guide,reverse,gap,baseline}=geometry(edge);
      const tool=mode==='tool';
      const output=b==='video'?t('视频','Video'):name(b);
      const note=tool?t(' · AI 调用软件',' · AI calls software'):indirect?t(' · 需补充输入或步骤',' · Extra input or step'):'';
      const direction=id==='video-dynamic'?t('视频 → 4DGS','Video → 4DGS'):id==='dynamic-field'?'4DGS → 3DGS':id==='field-dynamic'?'3DGS → 4DGS':name(a)+' → '+output;
      const title=direction+' · '+(full||task)+note;
      const more=edge.more?'<tspan class="path-more"> +'+edge.more+'</tspan>':'';
      const guideId='mp-label-'+id;
      return '<g class="path-edge '+level+'" data-route="'+id+'" data-edition="'+edge.edition+'" data-since="'+edge.since+'" data-direction="'+esc(direction)+'" data-mode="'+mode+'" data-from="'+a+'" data-to="'+b+'" data-level="'+level+'" data-via="'+indirect+'" data-full="'+esc(full)+'" data-kinds="'+kinds.join(' ')+'" data-refs="'+esc(refs.join(' '))+'" data-task="'+esc(task)+'" data-page="'+(page||'')+'" role="button" tabindex="0" aria-pressed="false" aria-label="'+esc(title)+'">'+
        (level===C&&year!=='Pre'?'':'<path class="path-clearance" d="'+d+'" pathLength="100" stroke-dasharray="0 6 88 7"/>')+
        '<path class="path-stroke" d="'+d+'" marker-end="url(#mp-'+level+')"/>'+
        '<path class="path-hit" d="'+d+'"/>'+
        (label?'<defs><path id="'+guideId+'" d="'+guide+'"/></defs>'+
        '<text dy="'+baseline+'" text-anchor="'+(reverse?'start':'end')+'"><textPath href="#'+guideId+'" startOffset="'+(reverse?gap:100-gap)+'%">'+esc(label)+more+'</textPath></text>':'')+'</g>';
    }).join('');
    const conventionalNotes={
      audio:t('可以从视频分离音轨，也可以把声音的波形画成动画。','Extract a soundtrack from video or animate the waveform of a recording.'),
      video:t('从视频里提取一帧，或用多个角度的画面做摄影测量。','Extract a still frame or use overlapping views for photogrammetry.'),
      text:t('文字可以按发音规则读出来，也可以按字体轮廓转成矢量线条。','Read text using pronunciation rules or convert type into vector outlines.')
    };
    const blocks=Object.entries(nodes).map(([id,[x,y]])=>{
      if((id==='field'&&!(+year>=2020))||(id==='dynamic'&&!(+year>=2023))){
        return '<g class="path-node" data-node="'+id+'" transform="translate('+x+' '+y+')" aria-disabled="true" aria-hidden="true"><circle class="path-port" r="6"/></g>';
      }
      const note=(year==='Pre'&&conventionalNotes[id])||ports[id][en?4:3];
      const live=edges.some(e=>e.a===id||e.b===id);
      const degrees=ports[id][0],side=Math.abs(degrees);
      const flank=side>=57 && side<=124;
      const anchor=flank?(degrees>0?'start':'end'):'middle';
      const ox=flank?(degrees>0?18:-13):(x-ring.cx)*.065;
      const oy=flank?6:id==='video'?-35:side<90?-32:44;
      const hitX=flank?(degrees>0?0:-59):Math.min(-18,ox/2-8);
      const stacked=id==='field'&&+year>=2023;
      const nodeLabel=stacked?'<tspan x="'+ox+'" dy="-11">NeRF</tspan><tspan x="'+ox+'" dy="23">3DGS</tspan>':esc(name(id));
      const hitY=stacked?-23:flank?-12:side<90?oy-10:0;
      return '<g class="path-node" data-node="'+id+'" data-note="'+esc(note)+'" aria-label="'+esc(name(id))+'" transform="translate('+x+' '+y+')" '+
        (live?'role="button" tabindex="0" aria-pressed="false"':'aria-disabled="true"')+'>'+
        '<rect x="'+hitX+'" y="'+hitY+'" width="'+(flank?59:36)+'" height="'+(stacked?46:flank?24:side<90?10-oy:36)+'" fill="transparent"/>'+
        '<circle class="path-port" r="7"/><text x="'+ox+'" y="'+oy+'" text-anchor="'+anchor+'">'+nodeLabel+'</text></g>';
    }).join('');
    return '<svg class="diagram-svg" data-layer="'+layer+'" data-year="'+year+'" viewBox="0 0 1260 696" role="group" aria-label="'+esc(view.yearLabel||year)+' · '+t('多模态转换图','Multimodal workflows')+'" xmlns="http://www.w3.org/2000/svg">'+
      '<defs>'+defs+'</defs>'+
      '<g class="path-edges">'+links+'</g><g>'+blocks+'</g></svg>';
  }
  window.AI_ART_PRESO_DIAGRAMS = {
    'multimodal-web': multimodalWeb,
    'pawn-arc': pawnArc,
    'optical-flow-bridge': opticalFlowBridge,
    'capture-orbit': captureOrbit,
  };
})();
