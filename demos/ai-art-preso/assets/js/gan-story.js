(function(){
  'use strict';

  // Keep the drawings and the two seats registered. A critique changes ink layers only.
  function artist(teacher,secondPair=false) {
    const shirt=secondPair?(teacher?'#394f78':'#ad4547'):(teacher?'#20665e':'#da652d');
    return `<g stroke="#202e38" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-24 400Q-12 269 59 251L117 244Q161 250 174 304L204 400" fill="${shirt}"/>
      <path d="M56 187L54 253Q78 290 116 250L110 197" fill="#e7a078"/>
      <path d="M46 121Q54 65 115 86Q166 97 151 156L164 177Q167 182 150 185Q145 226 124 229Q71 233 49 184Z" fill="#ffc49a"/>
      <ellipse cx="65" cy="166" rx="16" ry="20" fill="#f7b084"/>
      <path d="M59 163q6-10 13 3M131 137l12 2M132 202q7 4 13-2" fill="none"/>
      <circle cx="137" cy="157" r="4" fill="#202e38" stroke="none"/>
      <ellipse cx="115" cy="181" rx="12" ry="6" fill="#e88666" opacity=".6" stroke="none"/>
      ${secondPair?(teacher?`
        <path d="M47 191Q25 180 28 143Q12 130 30 112Q18 90 43 85Q45 61 72 65Q93 41 113 64Q145 50 151 79Q184 87 161 113Q147 126 122 112Q94 132 79 113L76 154Q54 135 50 158Q46 175 59 183Z" fill="#463836"/>
        <path d="M86 82q15-14 29-1m-68 32q3-15 18-14" fill="none" stroke="#9d7965"/>
        <path d="M113 144h43v22q0 10-21 10t-22-10zM113 151l-40-3M157 154h5" fill="none" stroke-width="4"/>
        <path d="M39 249Q73 277 122 244L142 256Q80 306 34 260Z" fill="#91b9d0"/>`:`
        <circle cx="43" cy="91" r="35" fill="#dbd7cd"/>
        <path d="M55 193Q19 181 26 127Q34 70 96 68Q145 68 160 115Q121 113 103 93Q103 125 75 149Q55 137 49 159Q44 179 66 184Z" fill="#fff6dc"/>
        <path d="M90 81q-38 10-46 52m66-53 24 19" stroke="#b0afa0" fill="none"/>
        <circle cx="135" cy="160" r="21" fill="none" stroke="#a13e34" stroke-width="5"/>
        <path d="M114 157l-39-9m80 8h8" stroke="#a13e34" stroke-width="4"/>
        <circle cx="64" cy="183" r="6" fill="#e3a936"/>
        <path d="M30 264L47 242Q91 267 120 241L132 257L92 288Z" fill="#ffcf64"/>`):teacher?`
        <path d="M55 194Q27 180 23 144Q15 97 54 82Q84 43 155 80L175 71Q166 104 131 111L102 112L79 155L63 143Z" fill="#fff6dc"/>
        <path d="M38 122Q44 89 94 81M63 104L95 91M50 135l9-16" fill="none" stroke="#b0afa0"/>
        <circle cx="133" cy="156" r="20" fill="none" stroke-width="4"/>
        <path d="M114 153l-40-5M153 151h10M99 204l-5 5M91 198l-5 4" fill="none"/>
        <path d="M53 239l30 25-17 22-26-34zm59-1-29 26 25 18 18-29z" fill="#fff8e8"/>
        <path d="M83 265v122M27 316h47v39q-22 15-47 0Z" fill="none"/>
        <path d="M37 316l-3-14m14 14 1-18" stroke="#ffbb5b" stroke-width="6"/>`:`
        <path d="M-7 251Q20 199 16 134Q17 65 77 66Q124 56 154 101L160 120H119L99 99L101 126L74 153Q53 134 48 161Q48 178 67 182L63 244Q33 256-7 251Z" fill="#172a37"/>
        <path d="M36 127Q49 77 92 85M31 153q-1 52-11 70" stroke="#455160" fill="none"/>
        <path d="M34 262L48 248Q72 294 122 248L134 258Q89 321 34 262Z" fill="#ffcf64"/>
        <path d="M24 297L14 389M138 285l24 56" stroke="#ac4928" fill="none"/>
        <path d="M44 308l-11 24m22-18-8 15m25-19-7 27" stroke="#f5a24b" stroke-width="6"/>`}
      <path d="M53 388Q81 388 150 338L188 283L215 298Q203 353 146 391L98 405" fill="${shirt}"/>
      <path d="M179 296l9-30 5-33q5-7 9 1l-2 21 22-17q10 1 2 14q13-2 10 10l-6 13q0 10-17 26Z" fill="#ffc49a"/>
      <path d="M216 254l-11 10m20-3-11 10m14-1-8 8" fill="none" stroke-width="2"/>
      ${teacher?'':'<path d="M173 279L251 202L263 198L259 209L181 288Z" fill="#ffcf64"/><path d="M253 201l7 7" />'}
      <path d="M174 285L219 301L213 318L164 301Z" fill="${teacher?'#fff5e2':'#ffcf64'}"/>
    </g>`;
  }

  function cat(stage) {
    const head='M145 117L151 51L187 86Q206 78 231 88L263 59L258 128C263 163 229 184 205 182Q140 179 145 117Z';
    const body='M173 164Q103 176 98 272Q88 316 122 315L251 315Q256 304 237 299L232 242Q236 196 223 169Z';
    const tail='M119 300C59 331 39 296 50 256C55 223 31 204 20 220';
    const negative=stage===3||stage===4||stage===5;
    const ink=negative?'#fff7e6':'#192c38',eyes=negative?'#162e38':'#ffecc2';
    if(stage===1||stage===2) return `<g fill="#182e39">
      <path d="M62 227C38 137 86 76 156 96Q231 62 256 169C301 210 263 314 187 301Q83 332 62 227Z"/>
      <path d="M72 275q-24-55-5-101m43-62q39-27 82-16m46 185q43-43 23-92" stroke="#182e39" fill="none" stroke-width="9"/>
      <circle cx="47" cy="159" r="5"/><circle cx="246" cy="118" r="4"/><circle cx="57" cy="290" r="8"/>
      ${stage===2?`<path d="M90 127L85 49L158 116L237 47L230 152Z"/>
        <path d="M117 160q12-14 27-2m36 2q15-14 27-1" fill="none" stroke="#fff6df" stroke-width="6"/>`:''}</g>`;
    return `${negative?`<path fill="#18415a" d="M17 51L95 40L72 47L290 33L281 73L297 68L284 313L206 324L236 317L21 331L31 304L14 313L26 126L18 150Z"/>
      <path stroke="#18415a" stroke-width="4" fill="none" d="M28 43L214 35M10 190L21 79M59 336L245 323M296 272L301 99"/>`:''}
      <g fill="${ink}">
        ${stage===0||stage===5?`<path d="${tail}" stroke="${ink}" stroke-width="19" stroke-linecap="round" fill="none" transform="${negative?'translate(20,-2)':''}"/>`:''}
        <path d="${body}"/><path d="${head}"/>
      </g>
      <g stroke="${eyes}" fill="none" stroke-linecap="round">
        <path d="M159 124q11-9 24 1M217 123q14-10 25 0M194 139l7 4 5-4Z" stroke-width="5"/>
        <path d="M173 142l-34-6m36 14-39 4m86-14 37-7m-38 15 45 5M198 250l2 53m-14 0h15" stroke-width="3"/>
      </g>
      ${stage===4?`<path d="${head}" fill="none" stroke="#ed6e38" stroke-width="5" stroke-dasharray="9 6"/>`:''}`;
  }


  // Two sample sheets. Numbers identify real examples, letters identify new drawings.
  function catSheet(heldOut,en) {
    const start=heldOut?4:1;
    const ink=heldOut?'#21655b':'#9c4328';
    const tones=heldOut?['#84422e','#445969','#c67839']:['#192c38','#c67839','#7c6d5c'];
    const badge=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="17" fill="${ink}"/>
      <text x="${x}" y="${y+8}" text-anchor="middle" font-family="sans-serif" font-size="23" font-weight="bold" fill="white">${n}</text>`;
    const title=heldOut?(en?'Validation set':'验证集'):(en?'Training set':'训练集');
    const kitten=(n,x,flip)=>`<g transform="translate(${x} 158) scale(${flip?'-':''}.38 .38) translate(-156 -156)">
      ${cat(0).replaceAll('#192c38',tones[n])}
      ${n===1?'<path d="M167 183Q200 208 230 185Q214 222 186 259Z" fill="#fff7e6"/>':''}
      ${heldOut?'<path d="M173 91l12 16M202 87l1 17M228 90l-7 14" stroke="#ffe0b0" stroke-width="9" stroke-linecap="round"/>':''}
      </g>`;
    return `<text x="155" y="62" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="29" fill="${ink}">${title}</text>
      <path d="M24 80H287M24 220H287" stroke="#e6d3af" stroke-width="2"/>
      ${kitten(0,80,heldOut)}${kitten(1,228,!heldOut)}
      <g transform="${heldOut?'translate(317 0) scale(-1 1)':''}">
        <path d="M82 286Q122 227 191 271L211 273L214 244L231 260L253 244L251 275Q267 309 233 314H94Q76 315 82 286Z" fill="${tones[2]}"/>
        <path d="M103 303Q60 326 59 292T46 269" stroke="${tones[2]}" stroke-linecap="round" stroke-width="10" fill="none"/>
        <path d="M208 280l10 2m13 0 11-3m-21 10h7m-103-31 9 11m9-11 7 11" stroke="#fff7e6" stroke-linecap="round" stroke-width="4" fill="none"/>
      </g>
      ${badge(32,108,start)}${badge(180,108,start+1)}${badge(32,247,start+2)}`;
  }

  function classroom(host,en) {
    const t=(cn,us)=>en?us:cn;
    const train=catSheet(false,en),check=catSheet(true,en);
    const title=t('训练集','Training set'),reserved=t('验证集','Validation set');
    const steps=[
      [[train,title,t('我负责画新猫。1、2、3 号是我们练习用的画。','I draw new cats. We’ll practise with pictures 1–3.')],
       [check,reserved,t('我负责辨别出处。先把 4、5、6 号收好。','I judge where each picture came from. I’ll set 4–6 aside.')]],
      [[cat(2),'A',t('我从一团随机的墨迹开始，给它添上尖耳朵。','I start with a random ink blot and add pointed ears.')],
       [train,title,t('我把 A 和 1、2、3 号放在一起，猜哪张是你画的。','I’ll mix A in with pictures 1–3 and try to spot yours.')]],
      [[cat(2),'A',t('评分有点低。我再试试别的画法。','That score was low. I’ll try a different approach.')],
       [cat(2)+'<path d="M43 222C47 164 275 157 285 227S225 322 162 323 40 292 43 222Z" fill="none" stroke="#ed6e38" stroke-width="6" stroke-dasharray="12 6"/>',t('猜对了','Correct'),t('我猜 A 是你画的！耳朵像猫，身体还像一团墨。','I picked A! Those are cat ears, but the body is still a blot.')]],
      [[cat(3),'B',t('这次我用白纸留出猫的轮廓。','This time I’ll leave the shape of a cat in white.')],
       [cat(3),t('猜出处','Guess'),t('这只白猫的轮廓真清楚。我猜 B 来自训练集。','What a clear outline! I think B is from the training set.')]],
      [[cat(3),'B',t('猜错了，白猫也是我画的！','Surprise! I drew the white cat, too.')],
       [cat(4),t('看走眼了','Fooled!'),t('原来留白也能画猫。下次我会仔细看轮廓。','The blank space makes the cat! I’ll study the outline next time.')]],
      [[cat(5),'C',t('我又画了一只猫，给它留了一条弯尾巴。','I drew another cat with a curl for a tail.')],
       [check,reserved,t('把 C 混进 4、5、6 号里，我还能认出你的画吗？','If we mix C in with 4–6, can I still spot your drawing?')]]
    ];
    const rooms=[false,true].map(teacher=>{
      const figure=document.createElement('figure');
      figure.className='critique-side';
      figure.innerHTML=`<h3><b>${teacher?'D':'G'}</b>${teacher?t('辨别来源','Judge the source'):t('画一只猫','Draw a cat')} <span>${teacher?t('老师 · 判别器','Teacher · Discriminator'):t('学生 · 生成器','Student · Generator')}</span></h3>
        <div class="critique-picture"><svg viewBox="0 0 600 390" aria-hidden="true">
          <rect width="600" height="390" fill="${teacher?'#d9e4db':'#f0d6ba'}"/>
          <path fill="${teacher?'#b1c9bc':'#e5b991'}" d="M0 0h210L0 270ZM600 390H369L600 110Z"/>
          <path d="M0 351H600V390H0Z" fill="#966248"/>
          <g transform="translate(${teacher?24:262} 10)">
            <path d="M-4 14H318V356H-4Z" fill="#684435" opacity=".22"/>
            <path d="M0 9H311V349H0Z" fill="#fff7e6"/>
            <path d="M105 1L209 3L203 23L102 20Z" fill="#d8b67e" opacity=".82"/>
            <g class="ink-drawing"></g>
          </g>
          <g transform="${teacher?'translate(600 0) scale(-1 1)':'translate(0 0)'}">${artist(teacher)}</g>
        </svg><span class="critique-tag"></span></div><figcaption></figcaption>`;
      host.appendChild(figure);
      return figure;
    });
    return step=>{
      rooms.forEach((figure,i)=>{
        const [picture,tag,line]=steps[step][i];
        figure.querySelector('.ink-drawing').innerHTML=picture;
        figure.querySelector('figcaption').textContent=line;
        figure.querySelector('.critique-tag').textContent=picture===train||picture===check?'':tag;
        figure.querySelector('.critique-picture').setAttribute('aria-label',tag);
      });
    };
  }

  // The left and right columns stay fixed. Middle pictures explain changing duties.
  function cycle(host,copy,en,state,zoom) {
    const t=(cn,us)=>en?us:cn;
    const roles=[t('马 → 斑马','Horse → zebra'),t('辨斑马','Judge zebras'),t('斑马 → 马','Zebra → horse'),t('辨马','Judge horses')];
    const animals=[t('马','Horse'),t('斑马','Zebra')];
    const art=['A','B'],authors=['G','F'];
    const lines=[
      t('谁负责画，谁就是学生。负责辨别真假的是老师。','Drawing makes you the student. Judging makes you the teacher.'),
      t('马的照片进去，G 画的斑马 A 出来。','A horse goes in. G draws zebra A.'),
      t('老师认得出哪张斑马是 G 画的吗？','Can the teacher spot G’s zebra?'),
      t('G 把斑马 A 交给 F。比较两张马图。','G hands A to F. Compare the two horses.'),
      t('斑马的照片进去，F 画的马 B 出来。','A zebra goes in. F draws horse B.'),
      t('换一位老师，能认出 F 画的马吗？','Can the other teacher spot F’s horse?'),
      t('F 把马 B 交给 G。比较两张斑马图。','F hands B to G. Compare the zebras.'),
      t('两个人都用对方的画接着画，一起改进。','Each student starts from the other’s work.'),
      t('4、5、6 号只做检查，这一轮不再训练。','Check 4–6 with all four networks fixed.')
    ];
    function actor(i) {
      const judge=i%2;
      const badge=judge?'D<sub>'+(i===1?'Z':'H')+'</sub>':i===0?'G':'F';
      return `<div class="cycle-role ${judge?'cycle-judge':'cycle-gen'}">
        <svg viewBox="0 0 210 238" aria-hidden="true">
          <rect width="210" height="238" fill="${judge?'#d9e4db':'#f0d6ba'}"/>
          <g transform="${judge?'translate(210 -41) scale(-1 1)':'translate(0 -41)'}">${artist(judge,i>1)}</g>
        </svg>
        <h3><b>${badge}</b>${roles[i]}</h3>
        <span>${judge?t('老师 · 判别器','Discriminator'):t('学生 · 生成器','Generator')}</span></div>`;
    }
    function photo() {
      const button=document.createElement('button');
      button.type='button';
      button.className='cycle-print';
      button.innerHTML='<img alt=""><span></span>';
      button.onclick=()=>zoom({title:button.getAttribute('aria-label'),meta:'Zhu, Park, Isola & Efros · CycleGAN · 2017',sourceUrl:copy.sources[1].url},button.firstChild.src);
      return button;
    }
    function setPhoto(button,src,title,compare=false) {
      if(button.firstChild.getAttribute('src')!==src) button.firstChild.src=src;
      button.lastChild.textContent=title;
      button.setAttribute('aria-label',title);
      button.classList.toggle('is-compared',compare);
    }
    function album(domain,reserved) {
      const stack=document.createElement('div');
      const species=animals[domain];
      const label=species+' · '+(reserved?t('验证集','Validation'):t('训练集','Training'));
      stack.className='cycle-album';
      const title=document.createElement('strong');
      title.textContent=label;
      copy.cycle[domain][reserved?1:0].forEach((src,index)=>{
        const button=photo();
        const number=index+(reserved?4:1);
        setPhoto(button,src,String(number));
        button.setAttribute('aria-label',label+' '+number);
        stack.appendChild(button);
      });
      stack.appendChild(title);
      return stack;
    }
    const rows=[0,1].map(i=>{
      const row=document.createElement('section');
      row.className='cycle-lane';
      row.innerHTML=`${actor(i*2)}
        <div class="cycle-translation"><span class="cycle-move" aria-hidden="true">→</span></div>
        <div class="cycle-critique"><span></span><i></i><i></i><span></span></div>
        <div class="cycle-source"></div>${actor(i*2+1)}`;
      const input=photo(),output=photo(),source=photo();
      const flow=row.querySelector('.cycle-translation');
      flow.prepend(input);
      flow.append(output);
      row.querySelector('.cycle-source').append(source);
      const photos=document.createElement('div');
      photos.className='cycle-collections';
      photos.append(album(i,false),album(1-i,true));
      row.appendChild(photos);
      host.appendChild(row);
      return {row,input,output,source,caption:row.querySelector('.cycle-critique')};
    });
    const bridge=document.createElement('div');
    bridge.className='cycle-bridge';
    bridge.innerHTML=`<div class="cycle-exchange" aria-hidden="true"><i>↓</i><i>↑</i></div><p role="status"></p><div class="cycle-picks" role="group" aria-label="${t('换一组照片','Photo set')}"></div>`;
    host.insertBefore(bridge,rows[1].row);
    const picks=bridge.lastElementChild;
    let step=0;
    for(let n=0;n<3;n++){
      const button=document.createElement('button');
      button.type='button';button.className='ctrl-btn';
      button.onclick=()=>{state.cycleSample=n;update(step);};
      picks.appendChild(button);
    }
    function update(n) {
      step=n;
      const index=state.cycleSample??1;
      const side=step>=4?1:0, validation=step===8, both=step===0||step>=7;
      const critique=step===2||step===5, back=step===3||step===6;
      const roundTrip=step===7;
      const number=validation?4:1;
      picks.querySelectorAll('button').forEach((el,k)=>{
        el.setAttribute('aria-pressed',String(k===index));
        el.textContent='0'+(number+k);
      });
      bridge.querySelector('p').textContent=lines[step];
      bridge.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('is-lit',roundTrip||back&&side===i));
      rows.forEach(({row,input,output,source,caption},i)=>{
        const carried=back&&side!==i;
        const start=carried?side:i;
        const [training,heldOut,testOut,testReturn,trainOut,trainReturn]=copy.cycle[start];
        const [real,fake,rec]=validation||!trainOut?[heldOut,testOut,testReturn]:[training,trainOut,trainReturn];
        const original=animals[start]+' '+(number+index);
        const translated=art[start]+' · '+t(authors[start]+' 画的'+animals[1-start],animals[1-start]+' by '+authors[start]);
        const restored=t('画回的'+animals[start],animals[start]+' restored');
        setPhoto(input,carried?fake[index]:real[index],carried?translated:original,roundTrip||back&&!carried);
        setPhoto(output,carried?rec[index]:fake[index],carried?restored:translated,carried);
        // A classifier sees a real target-domain sample, not a paired answer key.
        const other=(index+1)%3;
        const reference=t('真','Real ')+(en?animals[1-i].toLowerCase():animals[1-i])+' '+(number+other);
        if(roundTrip) setPhoto(source,rec[index],restored,true);
        else setPhoto(source,copy.cycle[1-i][validation?1:0][other],reference);
        caption.firstElementChild.textContent=roundTrip?t('交给 '+authors[1-i],'To '+authors[1-i]):validation?t('对照','Compare'):t('交画','Show');
        caption.lastElementChild.textContent=roundTrip||validation?'':t('反馈','Feedback');
        row.classList.toggle('drawing',both||side===i||back);
        row.classList.toggle('judging',both||side===i&&critique);
        row.classList.toggle('receiving',carried);
      });
    }
    return update;
  }

  function mount(host,copy,en,state,zoom) {
    host.className='gan-lesson '+(copy.cycle?'cycle-stage':'critique-stage');
    const scene=document.createElement('div');
    scene.className=copy.cycle?'cycle-study':'critique-study';
    host.appendChild(scene);
    const update=copy.cycle?cycle(scene,copy,en,state,zoom):classroom(scene,en);
    return step=>{scene.dataset.step=String(step);update(step);};
  }
  window.AI_ART_GAN=Object.freeze({mount});
})();
