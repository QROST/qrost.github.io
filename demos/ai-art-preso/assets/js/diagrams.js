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
      t('根据机位合成新视角','Render a view between A and B')
    ];
    const note = [
      t('正面的三道拱门在两个视角下都可见。','The three arches on the façade appear in both views.'),
      t('匹配许多这样的细节，估计相机的位置和朝向。','Many matches help locate and orient the cameras.'),
      t('相机没在 C 拍过。两种方法都能从这里合成画面。','Both methods can render C, where no photo was taken.')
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


  // One fixed ring of deliverables. A layer selects routes, never a second
  // ontology. Controls, intermediate estimates and model weights stay off it.
  function multimodalWeb(lang,view) {
    const en=lang==='en', t=(zh,us)=>en?us:zh;
    const {year,layer}=view;
    const ring={cx:608,cy:348,rx:504,ry:293};
    const ports={
      code:[-67,'代码','Code','可以阅读、运行和修改的程序。运行后产生的几何或图像另算。','A program can be read, run and revised. Executing it can produce geometry or pictures.'],
      text:[-36,'文字','Text','类别标签、字幕、描述和提示词都是文字。','Labels, subtitles, descriptions and prompts are all text.'],
      image:[-6,'二维图像','2D image','照片、线稿、深度图和蒙版都用像素表示。图像编辑、超分和风格迁移的结果仍是图像。','Photos, outlines, depth maps and masks all use pixels. Editing or upscaling still produces an image.'],
      video:[25,'视频 / 多视图','Video / views','视频按时间排列，多视图按机位区分。重建时要选有视差、主体基本不动的画面。','Video orders images in time. For reconstruction, choose views of a mostly still subject from distinct positions.'],
      world:[57,'交互世界','Interactive world','观众可以随时转身、前进，系统根据操作继续生成画面。录下其中一条路线就得到视频。','The viewer can change course as the system responds. Recording one trip produces a video.'],
      field:[102,'NeRF / 3DGS','NeRF / 3DGS','NeRF 用辐射场，3DGS 用有颜色和透明度的三维高斯。两者都能从新机位渲染画面。','NeRF represents a radiance field. 3DGS uses coloured 3D Gaussians with opacity. Both render novel views.'],
      cloud:[137,'点云 / 体素','Points / voxels','点云记录采样点的位置。体素把空间划成小格，记录每格是否被占据。','A point cloud records sample positions. A voxel grid can mark occupied cells in space.'],
      mesh:[162,'多边形网格','Polygon mesh','顶点通过边和面连接，常见的是三角网格。','Vertices are connected by edges and faces, often triangles.'],
      nurbs:[-173,'NURBS 曲面','NURBS surfaces','控制点、权重和节点向量共同定义连续曲面。','Control points, weights and knot vectors define a continuous parametric surface.'],
      bim:[-150,'BIM 模型','BIM model','墙、门窗等构件除了几何，还有类别、尺寸和连接关系。','Walls, doors and windows carry types, dimensions and relationships as well as geometry.'],
      cad:[-130,'CAD 图纸','CAD plans','这里指平面、立面或剖面的二维矢量图纸，可单独编辑线和标注。','Editable 2D vector plans, elevations or sections, with linework and annotations.'],
      audio:[-100,'声音','Audio','口语、环境声和音效同属声音。语音转写只处理其中说出来的话。','Speech, ambience and effects share the audio node. Transcription targets spoken words.']
    };
    const nodes={};
    for(const [id,[degrees]] of Object.entries(ports)) {
      const angle=degrees*Math.PI/180;
      nodes[id]=[ring.cx+ring.rx*Math.sin(angle),ring.cy-ring.ry*Math.cos(angle)];
    }
    const name=id=>ports[id][en?2:1];
    const M='mature',R='developing',E='early',C='standard';
    const edges=window.AI_ART_PATH_PICKS(year,layer,lang);

    // Arrowheads use diagram units so line weight never obscures the other
    // arrows that share a destination.
    const defs=[M,R,E,C].map(level=>{
      const size=level===C?8:level===E?10:12;
      return '<marker id="mp-'+level+'" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" '+
        'markerWidth="'+size+'" markerHeight="'+size+'" refX="11" refY="6" orient="auto">'+
        '<path d="M0 1.8L12 6L0 10.2Z" fill="var(--mp-'+level+')"/></marker>';
    }).join('');
    // Each route sets the label inset and baseline, the two port offsets,
    // and (for an arc) the outgoing and incoming Bézier handles.
    const routes={
      'world-video':[0,0,0,0,[987,117],[936,78]],
      'field-video':[0,0,-2,-3,[868,281],[833,202]],
      'field-image':[0,0,6,9,[804,312],[676,148]],
      'bim-cad':[0,0,-7],
      'code-cad':[0,0,-1,-2,[136,312],[110,445]],
      'code-mesh':[0,0,4,6,[451,455],[625,577]],
      'code-bim':[0,0,-6,-1,[184,254],[341,420]],
      'mesh-image':[0,0,6,9,[450,398],[546,163]],
      'audio-text':[46,19,6,2,[188,310],[242,224]],
      'text-audio':[20,-8,0,2,[320,389],[265,361]],
      'text-code':[24,18],
      'code-text':[12,-7],
      'text-image':[24,-7],
      'image-text':[36,18],
      'text-video':[52,18,6,5,[428,179],[598,127]],
      'video-text':[86,19,0,2,[559,245],[475,197]],
      'image-video':[48,-6],
      'audio-video':[36,21,-9,-8,[416,648],[675,287]],
      'video-audio':[48,17,0,2,[426,512],[284,468]],
      'image-world':[11,-7,0,4,[567,281],[767,209]],
      'text-world':[37,20,0,0,[473,403],[773,301]],
      'text-field':[17,20,0,-5,[467,562],[808,488]],
      'text-cloud':[98,20,-2,4,[508,300],[743,440]],
      'image-mesh':[32,-9,-1,9,[559,360],[624,443]],
      'image-cloud':[136,-6,-3,7,[682,301],[829,426]],
      'image-field':[48,19,1,3,[829,369],[924,366]],
      'video-cloud':[128,18,0,9,[812,240],[902,435]],
      'video-field':[23,-7,9,9,[877,265],[944,286]],
      'cloud-nurbs':[19,-9,3,1,[800,563],[680,607]],
      'cad-bim':[12,17,-7],
      'cloud-bim':[14,21,-1,-2,[522,413],[472,498]],
      'text-mesh':[110,20,2,5,[320,302],[569,479]]
    };
    const links=edges.sort((a,b)=>Number(b.level===C)-Number(a.level===C)).map(({a,b,level,label,full,task,page,refs,kinds,via:indirect})=>{
      const [ax,ay]=nodes[a],[bx,by]=nodes[b];
      const pair=edges.some(e=>e.a===b&&e.b===a);
      const [gap=16,offset,out=pair?7:0,into=out,c1,c2]=routes[a+'-'+b]||[];
      const [sx,sy]=c1||nodes[b],[ex,ey]=c2||nodes[a];
      const origin=Math.atan2(sy-ay,sx-ax),arrival=Math.atan2(by-ey,bx-ex);
      const start=[ax+Math.cos(origin)*12+Math.sin(origin)*out,ay+Math.sin(origin)*12-Math.cos(origin)*out];
      const end=[bx-Math.cos(arrival)*13+Math.sin(arrival)*into,by-Math.sin(arrival)*13-Math.cos(arrival)*into];
      const segment=c1?'C'+c1.join(' ')+' '+c2.join(' ')+' ':'L';
      const path='M'+start.join(' ')+segment+end.join(' ');
      // A cubic's last handle gives the tangent at the arrowhead.
      const prev=c2||start;
      const angle=Math.atan2(end[1]-prev[1],end[0]-prev[0]);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const reverse=Math.abs(angle)>Math.PI/2;
      const deg=angle*180/Math.PI-(reverse?Math.sign(angle)*180:0);
      const ty=end[1]-gap*dy,tx=end[0]-gap*dx;
      const baseline=offset??(into&&reverse?17:-6);
      const title=name(a)+' → '+name(b)+' · '+(full||task)+(indirect?t(' · 需补充输入或步骤',' · Extra input or step'):'');
      return '<g class="path-edge '+level+'" data-from="'+a+'" data-to="'+b+'" data-level="'+level+'" data-via="'+indirect+'" data-full="'+esc(full)+'" data-kinds="'+kinds.join(' ')+'" data-refs="'+esc(refs.join(' '))+'" data-task="'+esc(task)+'" data-page="'+(page||'')+'" role="button" tabindex="0" aria-pressed="false" aria-label="'+esc(title)+'">'+
        '<path class="path-stroke" d="'+path+'" marker-end="url(#mp-'+level+')"/>'+
        '<path class="path-hit" d="'+path+'"/>'+
        (label?'<text transform="translate('+tx+' '+ty+') rotate('+deg+')" y="'+baseline+'" text-anchor="'+(reverse?'start':'end')+'">'+esc(label)+'</text>':'')+'</g>';
    }).join('');
    const blocks=Object.entries(nodes).map(([id,[x,y]])=>{
      const live=edges.some(e=>e.a===id||e.b===id);
      const degrees=ports[id][0],side=Math.abs(degrees);
      const flank=side>=57 && side<=124;
      const anchor=flank?(degrees>0?'start':'end'):'middle';
      const ox=flank?Math.sign(degrees)*18:id==='cad'?-59:(x-ring.cx)*.065;
      const oy=flank?6:side<90?-32:44;
      const hitX=flank?(degrees>0?0:-59):Math.min(-18,ox/2-8);
      const hitY=flank?-12:side<90?-36:0;
      return '<g class="path-node" data-node="'+id+'" data-note="'+esc(ports[id][en?4:3])+'" transform="translate('+x+' '+y+')" '+
        (live?'role="button" tabindex="0" aria-pressed="false"':'aria-disabled="true"')+'>'+
        '<rect x="'+hitX+'" y="'+hitY+'" width="'+(flank?59:36)+'" height="'+(flank?24:36)+'" fill="transparent"/>'+
        '<circle class="path-port" r="7"/><text x="'+ox+'" y="'+oy+'" text-anchor="'+anchor+'">'+esc(name(id))+'</text></g>';
    }).join('');
    return '<svg class="diagram-svg" data-layer="'+layer+'" data-year="'+year+'" viewBox="0 0 1260 696" role="group" aria-label="'+year+' · '+t('多模态转换图','Multimodal workflows')+'" xmlns="http://www.w3.org/2000/svg">'+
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
