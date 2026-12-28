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
    if(stage===1||stage===2) return `<g fill="#182e39">
      <path d="M62 227C38 137 86 76 156 96Q231 62 256 169C301 210 263 314 187 301Q83 332 62 227Z"/>
      <path d="M72 275q-24-55-5-101m43-62q39-27 82-16m46 185q43-43 23-92" stroke="#182e39" fill="none" stroke-width="9"/>
      <circle cx="47" cy="159" r="5"/><circle cx="246" cy="118" r="4"/><circle cx="57" cy="290" r="8"/>
      ${stage===2?`<path d="M90 127L85 49L158 116L237 47L230 152Z"/>
        <path d="M117 160q12-14 27-2m36 2q15-14 27-1" fill="none" stroke="#fff6df" stroke-width="6"/>`:''}</g>`;
    return `<g fill="#192c38">
      ${stage===0?`<path d="${tail}" stroke="#192c38" stroke-width="19" stroke-linecap="round" fill="none"/>`:''}
      <path d="${body}"/><path d="${head}"/>
      </g>
      <g stroke="#ffecc2" fill="none" stroke-linecap="round">
        <path d="M159 124q11-9 24 1M217 123q14-10 25 0M194 139l7 4 5-4Z" stroke-width="5"/>
        <path d="M173 142l-34-6m36 14-39 4m86-14 37-7m-38 15 45 5M198 250l2 53m-14 0h15" stroke-width="3"/>
      </g>`;
  }

  function catPrint(id) {
    // Reuse each drawing exactly as it appears in the student's or teacher's album.
    const tones={
      '1':'#192c38','2':'#c67839','3':'#7c6d5c','4':'#84422e','5':'#445969','6':'#c67839',
      '7':'#624448','8':'#a25c35','9':'#324553','10':'#405561','11':'#805342','12':'#a57041',
      B:'#775247',C:'#364c59'
    };
    if (id==='A') return cat(2);
    const flip=['2','4','6','8','11','12','C'].includes(id);
    const sitting=cat(id==='B'?3:0).replaceAll('#192c38',tones[id]);
    const stripes='<path d="M173 91l12 16M202 87l1 17M228 90l-7 14" stroke="#ffe0b0" stroke-width="9" stroke-linecap="round"/>';
    const bib='<path d="M167 183Q200 208 230 185Q214 222 186 259Z" fill="#fff7e6"/>';
    const sleeping=`<g transform="translate(-36 -179) scale(1.25)">
      <path d="M82 286Q122 227 191 271L211 273L214 244L231 260L253 244L251 275Q267 309 233 314H94Q76 315 82 286Z" fill="${tones[id]}"/>
      <path d="M103 303Q60 326 59 292T46 269" stroke="${tones[id]}" stroke-linecap="round" stroke-width="10" fill="none"/>
      <path d="M208 280l10 2m13 0 11-3m-21 10h7m-103-31 9 11m9-11 7 11" stroke="#fff7e6" stroke-linecap="round" stroke-width="4" fill="none"/>
    </g>`;
    return `<g transform="${flip?'translate(310 0) scale(-1 1)':''}">
      ${['3','6','9','12'].includes(id)?sleeping:sitting}
      ${['4','5','7','8','10','11','B','C'].includes(id)?stripes:''}
      ${['2','5','8','10','11','C'].includes(id)?bib:''}
    </g>`;
  }

  function catSheet(test,en) {
    const ink=test?'#21655b':'#9c4328';
    const title=test?(en?'Test set':'测试集'):(en?'Training set':'训练集');
    const ids=test?['4','5','6']:['1','2','3'];
    return `<text x="155" y="62" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="29" fill="${ink}">${title}</text>
      <path d="M24 80H287M24 220H287" stroke="#e6d3af" stroke-width="2"/>
      ${ids.map((id,i)=>{
        const x=[80,228,155][i],y=i===2?280:150,scale=i===2 ? .74 : .42;
        return `<g data-example="${id}">
          <g transform="translate(${x} ${y}) scale(${scale}) translate(-156 -178)">${catPrint(id)}</g>
          <circle cx="${i===1?180:32}" cy="${i===2?247:108}" r="16" fill="${ink}"/>
          <text x="${i===1?180:32}" y="${i===2?255:116}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="white">${id}</text>
        </g>`;
      }).join('')}`;
  }

  function classroom(host,en,next) {
    const t=(cn,us)=>en?us:cn;
    const train=catSheet(false,en),check=catSheet(true,en);
    const outline='<path d="M43 222C47 164 275 157 285 227S225 322 162 323 40 292 43 222Z" fill="none" stroke="#ed6e38" stroke-width="6" stroke-dasharray="12 6"/>';
    const drafts=`<g transform="translate(8 90) scale(.43)">${cat(2)}</g><g transform="translate(168 90) scale(.43)">${catPrint('B')}</g>
      <path d="M134 169h37l-10-9m10 9-10 9" stroke="#a44b2c" stroke-width="4" fill="none"/>`;
    const steps=[
      [train,'',t('我看 1、2、3 号，学学猫坐着和趴着的样子。','I study cats 1, 2 and 3. How do they sit or lie down?'),
       t('我每次换三张没看过的猫。先用 4、5、6 号。','I’ll use three fresh cats each round, starting with 4, 5 and 6.')],
      [cat(1),t('起笔','First mark'),t('我从一团墨开始画。画完的 A 已经交给老师了。','I started with an ink blot. I’ve handed in drawing A.'),
       t('四张画的编号都遮住了。哪张和另外三张差得最远？','All four labels are hidden. Which cat looks the least like the others?')],
      [cat(2)+outline,'A',t('我的猫怎么像个毛球？我得回去看看猫的腿。','My cat looks like a ball of fur. I’ll look at the legs again.'),
       t('我一眼就认出了 A。耳朵像猫，背和前腿却连成了一团。','I spotted A. The ears look right, but the back and legs form one big blob.')],
      [train,'',t('再看 1、2 号。背是弯的，前腿是直的。我照着画了 B。','Back to 1 and 2. Curved backs, straight front legs. I tried that in B.'),
       t('上次的猫我都记得了。这次换 7、8、9 号，哪张是 B？','I remember the last three. Let’s mix B in with cats 7, 8 and 9.')],
      [catPrint('B'),'B',t('我画的是 B。这回能看出它坐着了！','I drew B. Now you can tell it’s sitting down!'),
       t('我挑中了 B。它的背和前腿都有了，可尾巴去哪儿了？','I spotted B. The back and legs look right, but where’s the tail?')],
      [drafts,t('前两稿　A → B','Earlier drawings · A → B'),t('这是我前两次画的猫。我又画了一张 C。','Here are my first two tries. I’ve drawn a third cat, C.'),
       t('我没挑出 C，这位同学可以毕业了！换你找找看。','I missed C. My student can graduate! Can you find it?')]
    ];
    const rounds=[['4','A','5','6'],['8','9','7','B'],['C','10','12','11']];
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
    const desk=rooms[1].querySelector('.critique-picture');
    const group=document.createElement('div');
    group.className='cat-board';
    group.setAttribute('role','group');
    desk.appendChild(group);
    const cards=Array.from({length:4},()=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='cat-choice';
      group.appendChild(button);
      return button;
    });
    const report=rooms[1].querySelector('figcaption');
    report.setAttribute('aria-live','polite');
    let pick;
    function show(step) {
      const round=Math.floor((step-1)/2),letter='ABC'[round];
      const revealed=step===2||step===4||step===5&&pick?.step===5;
      const [drawing,tag,words,feedback]=steps[step];
      const final=step===5&&revealed;
      const label=final?'C':tag;
      rooms[0].querySelector('.ink-drawing').innerHTML=final?catPrint('C'):drawing;
      rooms[0].querySelector('.critique-tag').textContent=label;
      rooms[0].querySelector('.critique-picture').setAttribute('aria-label',label||t('训练集 1、2、3','Training set 1, 2, 3'));
      rooms[0].querySelector('figcaption').textContent=final?t('这次我把尾巴绕到身边，还给它留了一块白胸脯。','I curled the tail around the cat and left a white patch on its chest.'):words;
      report.textContent=feedback;
      group.hidden=!step;
      if (!step) {
        desk.querySelector('.ink-drawing').innerHTML=check;
        desk.setAttribute('aria-label',t('测试集 4、5、6','Test set 4, 5, 6'));
        pick=null;
        return;
      }
      desk.removeAttribute('aria-label');
      const refs=rounds[round].filter(id=>id!==letter).sort((a,b)=>Number(a)-Number(b));
      const caption=t('测试集 '+refs.join('、'),'Test set '+refs.join(', '))+' + '+letter;
      group.setAttribute('aria-label',caption);
      desk.querySelector('.ink-drawing').innerHTML=`<text x="155" y="56" text-anchor="middle" font-family="sans-serif" font-size="23" font-weight="600" fill="#21655b">${caption}</text>`;
      const chosen=pick?.step===step?pick.id:null;
      pick=null;
      if (final) {
        const verdict=chosen==='C'?t('你找到了 C！','You found C! '):t(`你选了 ${chosen} 号。`,`You chose ${chosen}. `);
        report.textContent=verdict+t('我选了 11 号，没认出 C。学生毕业啦！','I chose 11 and missed C. My student graduates!');
      }
      cards.forEach((button,i)=>{
        const id=rounds[round][i];
        button.dataset.example=id;
        button.innerHTML=`<svg viewBox="0 0 310 355" aria-hidden="true">${catPrint(id)}</svg><span>${revealed?id:'?'}</span>`;
        button.classList.toggle('is-answer',revealed&&id===letter);
        button.classList.toggle('is-picked',id===chosen);
        button.setAttribute('aria-label',revealed?t(`猫 ${id}，重新猜`,`Cat ${id}. Guess again`):t(`选第 ${i+1} 张`,`Choose picture ${i+1}`));
        button.onclick=()=>{
          if(revealed) return next(final?5:step-1);
          pick={step:Math.min(5,step+1),id};
          next(pick.step);
        };
      });
    }
    return show;
  }

  // The left and right columns stay fixed. Middle pictures explain changing duties.
  function cycle(host,copy,en,state,zoom,next) {
    const t=(cn,us)=>en?us:cn;
    const roles=[t('猫 → 老虎','Cat → tiger'),t('辨老虎','Judge tigers'),t('老虎 → 猫','Tiger → cat'),t('辨猫','Judge cats')];
    const animals=[t('猫','Cat'),t('老虎','Tiger')];
    const art=['A','B'],authors=['G','F'];
    const lines=[
      t('学生每轮换一张训练图。老师拿着 4、5、6 号做对照。','New drawing each round. Teachers compare it with 4–6.'),
      t('哪只老虎是 G 画的？点一张，揭晓答案。','Which tiger did G draw? Pick one to find out.'),
      '',
      t('比较起点和终点，两只猫的姿势一样吗？','Does the cat come back in the same pose?'),
      t('哪只猫是 F 画的？点一张，揭晓答案。','Which cat did F draw? Pick one to find out.'),
      '',
      t('看画回来的老虎，尾巴和头的角度变了吗？','Did the tail or head tilt change on the return trip?'),
      t('左右是起点和终点，中间是两位学生互相传递的画。','The students swap the middle drawings. Compare the ends.'),
      t('这次从两位老师手里的图出发，学生练习时没见过它们。','Try a drawing the students never saw during practice.')
    ];
    const clues=[
      [t('A 只换了两只圆耳朵，还是一只小灰猫。','A has round ears but still looks like a small grey cat.'),
       t('A 长大了，背上有虎纹，脸和尾巴还是灰猫的。','A grew stripes on its back but kept a grey cat’s face and tail.'),
       t('A 有了老虎的个头，脸和尾巴上也长出了虎纹。','A now has a tiger’s size, striped face and ringed tail.')],
      [t('B 只换了两只尖耳朵，橙色的虎纹还在。','B has pointed ears but still wears a tiger’s orange coat.'),
       t('B 变小了，背也变灰了，脸和尾巴上还有虎纹。','B is smaller and grey, but the face and tail still have stripes.'),
       t('B 变成了黑白小猫，脸和尾巴上的虎纹也消失了。','B looks like a little black and white cat. The stripes are gone.')]
    ];
    function actor(i) {
      const judge=i%2;
      const badge=judge?'D<sub>'+(i===1?'T':'C')+'</sub>':i===0?'G':'F';
      const references=judge?copy.cycle[i===1?1:0][1]:null;
      return `<div class="cycle-role ${judge?'cycle-judge':'cycle-gen'}">
        <div class="cycle-portrait" aria-hidden="true"><svg viewBox="0 0 210 238">
          <rect width="210" height="238" fill="${judge?'#d9e4db':'#f0d6ba'}"/>
          <g transform="${judge?'translate(204 -44) scale(-.90 .90)':'translate(0 -41)'}">${artist(judge,i>1)}</g>
        </svg>
        ${judge?`<div class="cycle-deck">${references.map(src=>`<img alt="" src="${src}">`).join('')}</div>`:''}
        </div>
        <h3><b>${badge}</b>${roles[i]}</h3>
        <span>${judge?t('老师 · 判别器','Discriminator'):t('学生 · 生成器','Generator')}</span></div>`;
    }
    function enlarge(button) {
      zoom({title:button.getAttribute('aria-label'),meta:t('CycleGAN · 课堂示意图','CycleGAN · Teaching illustration')},button.firstChild.src);
    }
    function photo() {
      const button=document.createElement('button');
      button.type='button';
      button.className='cycle-print';
      button.innerHTML='<img alt=""><span></span>';
      button.onclick=()=>enlarge(button);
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
      stack.classList.add('cycle-album',reserved?'test-set':'training-set');
      const label=species+' · '+(reserved?t('测试集','Test'):t('训练集','Training'));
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
      const albums=[album(i,false),album(1-i,true)];
      row.querySelectorAll('.cycle-role').forEach((seat,index)=>{
        // The same four assignments remain visible when the albums give way to a critique.
        const tag=document.createElement('small');
        tag.className='cycle-assignment';
        tag.textContent=albums[index].querySelector('strong').textContent;
        seat.append(tag);
        seat.setAttribute('role','group');
        seat.setAttribute('aria-label',seat.querySelector('h3').textContent+' · '+tag.textContent);
      });
      photos.append(...albums);
      const board=document.createElement('div');
      board.className='cycle-board';
      board.setAttribute('role','group');
      const cards=Array.from({length:4},photo);
      row.append(photos,board);
      host.appendChild(row);
      return {row,input,output,source,cards,board,caption:row.querySelector('.cycle-critique')};
    });
    const bridge=document.createElement('div');
    bridge.className='cycle-bridge';
    bridge.innerHTML=`<div class="cycle-exchange" aria-hidden="true"><i>↓</i><i>↑</i></div><p role="status"></p><div class="cycle-picks" role="group"></div>`;
    host.insertBefore(bridge,rows[1].row);
    const picks=bridge.lastElementChild;
    let step=0;
    for(let n=0;n<3;n++){
      const button=document.createElement('button');
      button.type='button';button.className='ctrl-btn';
      button.onclick=()=>{
        if (step===8) state.cycleTest=n;
        else state.cycleSample=n;
        update(step);
      };
      picks.appendChild(button);
    }
    let picked;
    function update(n) {
      step=n;
      const side=step>=4?1:0, validation=step===8;
      const index=(validation?state.cycleTest:state.cycleSample)??0;
      const critique=[1,2,4,5].includes(step),reveal=step===2||step===5;
      const back=step===3||step===6,roundTrip=step>=7;
      const number=validation?4:1;
      bridge.classList.toggle('is-guess',critique);
      picks.setAttribute('aria-label',validation?t('测试图','Test drawing'):t('训练轮次','Training round'));
      picks.querySelectorAll('button').forEach((el,k)=>{
        el.setAttribute('aria-pressed',String(k===index));
        el.textContent='0'+(number+k);
        el.title=validation?t('测试图 '+(4+k),'Test drawing '+(4+k)):t('第 '+(1+k)+' 轮','Training round '+(1+k));
        el.setAttribute('aria-label',el.title);
      });
      const round=step&&!validation?t(`第 ${index+1} 轮 · `,`Round ${index+1} · `):'';
      bridge.querySelector('p').textContent=round+(reveal?clues[side][index]:lines[step]);
      bridge.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('is-lit',roundTrip||back&&side===i));
      rows.forEach(({row,input,output,source,caption,cards,board},i)=>{
        const active=critique&&side===i;
        row.classList.toggle('has-albums',step===0||critique&&!active);
        row.classList.toggle('waiting',critique&&!active);
        row.classList.toggle('has-board',active);
        row.classList.toggle('drawing',!critique||active);
        row.classList.toggle('judging',step===0||active||roundTrip);
        const carried=back&&side!==i;
        row.classList.toggle('receiving',carried);
        if (active) {
          const refs=copy.cycle[1-i][1];
          const letter=art[i], animal=animals[1-i];
          const items=refs.map((src,k)=>({src,id:String(k+4)}));
          // Each pair of tabs shares one fixed order. Changing the input moves the answer.
          items.splice([1,3,0,2][(index+2*i)%4],0,{src:copy.cycle[i][4][index],id:letter});
          board.setAttribute('aria-label',animal+t('测试集 4、5、6',' test set 4, 5, 6')+' + '+letter);
          cards.forEach((button,k)=>{
            const {src,id}=items[k];
            const answer=id===letter;
            button.dataset.example=id;
            setPhoto(button,src,reveal?id:'?',reveal&&answer);
            button.classList.toggle('is-picked',reveal&&picked===id);
            button.setAttribute('aria-label',reveal?animal+' '+id:t('选第 '+(k+1)+' 张','Choose picture '+(k+1)));
            button.onclick=reveal?()=>enlarge(button):()=>{picked=id;next(step+1);};
          });
          if (!board.childElementCount) board.append(...cards);
        }
        // Keep the workbench under the overlay at full height throughout the story.
        const start=carried?side:i;
        const [training,heldOut,testOut,testReturn,trainOut,trainReturn]=copy.cycle[start];
        const [real,fake,rec]=validation?[heldOut,testOut,testReturn]:[training,trainOut,trainReturn];
        const original=animals[start]+' '+(number+index);
        const translated=art[start]+' · '+t(authors[start]+' 画的'+animals[1-start],animals[1-start]+' by '+authors[start]);
        const restored=t('画回的'+animals[start],animals[start]+' restored');
        setPhoto(input,carried?fake[index]:real[index],carried?translated:original,roundTrip||back&&!carried);
        setPhoto(output,carried?rec[index]:fake[index],carried?restored:translated,carried);
        if(roundTrip) setPhoto(source,rec[index],restored,true);
        else setPhoto(source,copy.cycle[1-i][1][index],animals[1-i]+t(' · 测试 ',' · Test ')+(4+index));
        caption.firstElementChild.textContent=roundTrip?t('交给 '+authors[1-i],'To '+authors[1-i]):t('交画','Show');
        caption.lastElementChild.textContent=roundTrip?'':t('反馈','Feedback');
      });
      picked=null;
    }
    return update;
  }

  function mount(host,copy,en,state,zoom,next) {
    host.className='gan-lesson '+(copy.cycle?'cycle-stage':'critique-stage');
    const scene=document.createElement('div');
    scene.className=copy.cycle?'cycle-study':'critique-study';
    host.appendChild(scene);
    const update=copy.cycle?cycle(scene,copy,en,state,zoom,next):classroom(scene,en,next);
    return step=>{scene.dataset.step=String(step);update(step);};
  }
  window.AI_ART_GAN=Object.freeze({mount});
})();
