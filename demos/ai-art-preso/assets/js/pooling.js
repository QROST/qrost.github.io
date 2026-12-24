(function () {
  'use strict';

  // A nine-step grey scale keeps the examples small enough to read by eye.
  const grey = level => 'rgb(' + Array(3).fill(23+(level-1)*27).join(',') + ')';
  const ink = level => level < 5 ? 'white' : '#181818';
  const positions = ['左上','右上','左下','右下'];
  const directions = ['top left','top right','bottom left','bottom right'];

  function square(x,y,size,fill,stroke='none',width=0) {
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  }
  function digit(x,y,value,size,color) {
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${value}</text>`;
  }
  function tile(x,y,size,value,labels=true) {
    return square(x,y,size,grey(value),'#faf8f4',1.2) +
      (labels ? digit(x+size/2,y+size/2,value,size*.4,ink(value)) : '');
  }
  function frame(x,y,w,h=w) {
    const box = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none"`;
    return box+' stroke="white" stroke-width="6"/>'+box+' stroke="#c44b21" stroke-width="3.5"/>';
  }

  // A 1 × 2 filter [-1, 1]. The right neighbour in this sample is never darker.
  window.AI_ART_PRESO_FEATURES = function (host,lang) {
    const t = (zh,en) => lang === 'en' ? en : zh;
    const sample = [[1,1,5],[1,3,6]];
    const colors = ['#f4e7dc','#eabca2','#d38862','#b04c26','#823013'];
    host.className = 'pooling-host feature-lab';
    const row = id => `<div class="feature-pair" data-sample="${id}">
      <strong>${id}</strong>
      <svg viewBox="0 0 226 154" role="img"></svg>
      <div class="feature-rule"><span></span><b></b></div>
      <svg viewBox="0 0 226 226" role="img"></svg>
    </div>`;
    host.innerHTML = `<div class="feature-columns">
      <div class="feature-heading"><b>${t('亮度 · 1 到 9 级','Brightness · 1 to 9')}</b><b>${t('左右亮度差','Brightness gap')}</b></div>
      ${row('A')}${row('B')}
    </div>
    <div class="feature-controls">
      <label>${t('调亮 B','Brighten B')} <output></output>
        <input type="range" min="0" max="3" step="1" value="2" aria-label="${t('调亮整幅 B','Brighten all of B')}">
      </label>
      <button type="button" data-scan>${t('移动小框','Move window')}</button>
      <button type="button" data-change aria-pressed="false">${t('只改右下角','Change bottom right')}</button>
      <p role="status"></p>
    </div>`;
    const slider = host.querySelector('input');
    const change = host.querySelector('[data-change]');
    let position = 1, changed = false;

    function render(id,grid) {
      const pair = host.querySelector('[data-sample="'+id+'"]');
      const [pixels,result] = pair.querySelectorAll('svg');
      const x = position%2, y = Math.floor(position/2);
      const gaps = grid.flatMap(([a,b,c])=>[b-a,c-b]);
      pixels.innerHTML = grid.flat().map((v,i)=>tile(5+i%3*72,5+Math.floor(i/3)*72,72,v)).join('') +
        frame(5+x*72,5+y*72,144,72);
      pixels.setAttribute('aria-label',id+' · '+grid.flat().join(', '));
      result.innerHTML = gaps.map((v,i)=>{
        const left = 5+i%2*108, top = 5+Math.floor(i/2)*108;
        const color = v>=3 ? 'white' : '#402014';
        return square(left,top,106,colors[v]) +
          (i===position ? square(left+5,top+5,96,'none',color,2.5) : '') +
          digit(left+53,top+53,v,38,color);
      }).join('');
      result.setAttribute('aria-label',id+' · '+gaps.join(', '));
      const gap = gaps[position];
      pair.querySelector('span').textContent = grid[y][x]+' → '+grid[y][x+1];
      pair.querySelector('b').textContent = gap
        ? t('右边亮 '+gap+' 级',gap+(gap===1?' step brighter':' steps brighter'))
        : t('一样亮','Same brightness');
    }
    function draw() {
      const offset = Number(slider.value);
      const other = sample.map(row=>row.map(v=>v+offset));
      if (changed) other[1][2] = other[1][1];
      render('A',sample);
      render('B',other);
      host.querySelector('output').value = '+'+offset;
      change.setAttribute('aria-pressed',String(changed));
      host.querySelector('[role=status]').textContent = changed
        ? t('B 右下角的两格现在一样亮，所以最后一个数从 3 变成了 0。','The last two squares in B now match. The last gap drops from 3 to 0.')
        : offset ? t('B 的每格都亮了 '+offset+' 级。两两比较，亮度差还是一样。',
                     'Every square in B is '+offset+(offset===1?' step':' steps')+' brighter. The four gaps stay the same.')
                 : t('两张图一样亮。把 B 调亮，看看右边哪几个数会变。','Both images match. Brighten B. Which gaps change?');
    }
    slider.addEventListener('input',draw);
    host.querySelector('[data-scan]').onclick = ()=>{position=(position+1)%4;draw();};
    change.onclick = ()=>{changed=!changed;position=3;draw();};
    draw();
  };

  window.AI_ART_PRESO_POOLING = function (container,lang) {
    const t = (zh,en) => lang === 'en' ? en : zh;
    const locations = t(positions,directions);
    const sample = [[1,3,4,2],[2,6,9,5],[1,4,5,7],[3,2,1,3]];
    const button = (key,label) => `<button type="button" data-pool="${key}">${label}</button>`;
    const heading = [t('原图 · 16 格','Start with 16'),t('选最亮的一格','Pick the brightest'),t('缩小到 4 格','Shrink to 4')];
    const svg = (key,content='') => `<svg data-pool="${key}" viewBox="0 0 240 240" role="img">${content}</svg>`;
    container.classList.add('pooling-host');
    container.innerHTML = `<div class="pool-board">
      <div class="pool-columns">
        <section>
          <h3><small>01</small>${heading[0]}</h3>
          ${svg('pixels','<g data-pool="grid"></g><g data-pool="frame">'+frame(6,6,112)+'</g>')}
          <p data-pool="input"></p>
          <div class="pool-actions">${button('numbers','')}${button('flip',t('上下翻转','Flip vertically'))}</div>
        </section>
        <section>
          <h3><small>02</small>${heading[1]}</h3>
          <div class="pool-zoom"><div role="group" data-pool="response" aria-label="${heading[1]}">${locations.map((_,i)=>'<button type="button" data-pick="'+i+'"></button>').join('')}</div></div>
          <p data-pool="feedback"></p>
          <div class="pool-actions">${button('step','')}${button('play','')}</div>
        </section>
        <section>
          <h3><small>03</small>${heading[2]}</h3>
          ${svg('answer')}
          <p data-pool="explain"></p>
          <div class="pool-actions">${button('max',t('看全部答案','Show all'))}</div>
        </section>
      </div>
      <div class="pool-note">
        <p data-pool="prompt"></p>
        ${button('reset',t('重来','Reset'))}
      </div>
      <div class="visually-hidden" role="status" aria-atomic="true" data-pool="status"></div>
    </div>`;

    const board = container.firstElementChild;
    const get = key => board.querySelector('[data-pool="'+key+'"]');
    const tiles = board.querySelectorAll('[data-pick]');
    let grid = sample, solved = [false,false,false,false];
    let position = 0, guess = null, numbers = true;
    let timer = null, observer = null;

    function group(index) {
      const x = index%2*2, y = Math.floor(index/2)*2;
      return [grid[y][x],grid[y][x+1],grid[y+1][x],grid[y+1][x+1]];
    }
    const maxAt = index => Math.max(...group(index));
    function inputGrid() {
      const cell = i => 8+i*54+Math.floor(i/2)*6;
      return grid.flat().map((v,i)=>tile(cell(i%4),cell(Math.floor(i/4)),54,v,numbers)).join('');
    }
    function resultGrid(values,current) {
      return values.map((v,i)=>{
        const x = 8+i%2*114, y = 8+Math.floor(i/2)*114;
        const content = v==='?' ? square(x,y,108,'none','var(--muted)',1) +
          digit(x+54,y+54,'?',38,'var(--muted)') : tile(x,y,108,v);
        return content + (i===current ? frame(x-2,y-2,112) : '');
      }).join('');
    }

    // Printing always shows a full example, even during a game.
    const printPanel = (title,image,caption) =>
      `<section><h3>${title}</h3><svg viewBox="0 0 240 240">${image}</svg><p>${caption}</p></section>`;
    container.insertAdjacentHTML('beforeend',`<div class="pool-print" aria-hidden="true">
      <div class="pool-columns">
        ${printPanel(heading[0],inputGrid()+frame(6,6,112),t('数字越大，格子越亮。','Bigger numbers are brighter.'))}
        ${printPanel(heading[1],resultGrid(group(0),group(0).indexOf(maxAt(0))),t('1、3、2、6 里，6 最大。','Of 1, 3, 2 and 6, the largest is 6.'))}
        ${printPanel(heading[2],resultGrid(locations.map((_,i)=>maxAt(i)),0),t('把 6 放进左上格。','Put 6 at the top left.'))}
      </div>
      <p>${t('最大池化把每组四格中最大的数留下来。','Max pooling keeps the largest number in each group of four.')}</p>
    </div>`);

    function draw() {
      const values = group(position), max = maxAt(position);
      const done = solved[position], count = solved.filter(Boolean).length;
      const answers = solved.map((yes,i)=>yes ? maxAt(i) : '?');
      get('grid').innerHTML = inputGrid();
      get('frame').style.transform = 'translate('+position%2*114+'px, '+Math.floor(position/2)*114+'px)';
      get('pixels').setAttribute('aria-label',t('原图亮度 ','Brightness ') + grid.map(row=>row.join(', ')).join(' / '));
      tiles.forEach((item,i)=>{
        const selected = done && values[i]===max;
        item.style.setProperty('--tile',grey(values[i]));
        item.style.setProperty('--number',ink(values[i]));
        item.textContent = numbers ? values[i] : '';
        item.setAttribute('aria-label',locations[i]+' '+values[i]);
        item.setAttribute('aria-pressed',String(selected));
        item.classList.toggle('try-again',guess===i);
      });
      get('answer').innerHTML = resultGrid(answers,position);
      get('answer').setAttribute('aria-label',answers.map((v,i)=>locations[i]+' '+v).join(', '));
      const current = t('橙框在','Window at ')+locations[position];
      get('input').innerHTML = '<b>'+current+'</b><br>'+t('数字越大，格子越亮。','Bigger numbers are brighter.');
      get('feedback').textContent = done
        ? t('最亮的是 '+max+'，填到'+locations[position]+'。','Put '+max+' in the '+locations[position]+' square.')
        : guess===null ? t('点一下这四格里最亮的那格。','Tap the brightest of these four squares.')
                       : t('还有一格更亮，再找找看。','Can you spot a brighter square?');
      get('explain').innerHTML = '<b>'+count+' / 4</b><br>'+t('每组只留最大的数。','Keep the largest in each group.');
      get('prompt').textContent = count===4
        ? (grid===sample ? t('把图上下翻转，猜猜 9 会到哪一格？','Flip the picture. Where will 9 go?')
                         : t('9 从右上移到了右下。','The 9 moved from the top right to the bottom right.'))
        : done ? t('点「下一组」，再找一格。','Choose “Next group” to try another four.')
               : numbers ? t('试试隐藏数字，只看颜色能选出来吗？','Hide the numbers. Can you choose by colour alone?')
                         : t('看看哪一格最接近白色。','Which square is closest to white?');
      get('status').textContent = [current,get('feedback').textContent,get('answer').getAttribute('aria-label')].join('. ');
      get('play').textContent = timer ? t('暂停','Pause') : t('自动演示','Play');
      get('step').textContent = t('下一组','Next group');
      get('flip').setAttribute('aria-pressed',String(grid!==sample));
      get('numbers').textContent = numbers ? t('隐藏数字','Hide numbers') : t('显示数字','Show numbers');
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      observer?.disconnect();
      observer = null;
      document.removeEventListener('visibilitychange',stop);
      window.removeEventListener('beforeprint',stop);
      get('play').textContent = t('自动演示','Play');
    }
    function next() {
      // Prefer an unfinished group, including when the learner skipped one.
      do {position = (position+1)%4;} while (solved[position] && !solved.every(Boolean));
      guess = null;
    }
    tiles.forEach((item,i)=>item.onclick = ()=>{
      stop();
      if (solved[position]) return;
      solved[position] = group(position)[i]===maxAt(position);
      guess = solved[position] ? null : i;
      draw();
    });
    get('step').onclick = ()=>{stop();next();draw();};
    get('play').onclick = ()=>{
      if (timer) return stop();
      if (solved.every(Boolean)) {solved.fill(false);position=0;}
      if (solved[position]) next();
      guess = null;
      timer = setInterval(()=>{
        if (!board.isConnected || document.hidden) return stop();
        if (solved[position]) next();
        else solved[position] = true;
        if (solved.every(Boolean)) stop();
        draw();
      },1050);
      document.addEventListener('visibilitychange',stop);
      window.addEventListener('beforeprint',stop);
      if (window.IntersectionObserver) {
        observer = new IntersectionObserver(entries=>{
          if (!entries[entries.length-1].isIntersecting) stop();
        });
        observer.observe(board);
      }
      draw();
    };
    get('max').onclick = ()=>{stop();solved.fill(true);guess=null;draw();};
    get('flip').onclick = ()=>{
      stop();
      grid = grid===sample ? sample.slice().reverse() : sample;
      solved = solved.slice(2).concat(solved.slice(0,2));
      position ^= 2;
      guess = null;
      draw();
    };
    get('numbers').onclick = ()=>{numbers=!numbers;draw();};
    get('reset').onclick = ()=>{
      stop();
      grid = sample;
      solved.fill(false);
      position = 0;
      guess = null;
      numbers = true;
      draw();
    };
    draw();
    return stop;
  };
})();
