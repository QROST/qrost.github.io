(function () {
  'use strict';

  // A hand-picked edge filter on a teaching sample. The original is never mutated.
  const sample = [[20, 20, 220], [20, 20, 220], [20, 100, 220]];
  const rules = ['max', 'min', 'avg'];

  function calculate(flipped) {
    const pixels = flipped ? sample.slice().reverse() : sample;
    const cells = [0, 1, 2, 3].map(i => {
      const row = Math.floor(i / 2), col = i % 2;
      const mean = x => (pixels[row][x] + pixels[row + 1][x]) / 2;
      const left = mean(col), right = mean(col + 1);
      return { left, right, value: right - left };
    });
    const values = cells.map(cell => cell.value);
    return {
      pixels, cells, values,
      max: Math.max(...values), min: Math.min(...values),
      avg: values.reduce((sum, v) => sum + v, 0) / values.length
    };
  }

  function square(x, y, size, fill, stroke = 'none', width = 0) {
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  }

  function digit(x, y, value, size, ink) {
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${ink}">${value}</text>`;
  }

  function copper(v) {
    const f = v / 200;
    return 'rgb(' + [244 - 106*f, 231 - 177*f, 220 - 193*f].map(Math.round).join(',') + ')';
  }

  function responseCell(x, y, width, v, selected) {
    const ink = v > 135 ? 'white' : '#402014';
    return square(x, y, width, copper(v)) +
      (selected ? square(x+4, y+4, width-8, 'none', ink, 2.5) : '') +
      digit(x + width/2, y + width/2, v, width * .28, ink);
  }

  window.AI_ART_PRESO_POOLING = function (container, lang) {
    const t = (zh, en) => lang === 'en' ? en : zh;
    const location = t(['左上', '右上', '左下', '右下'], ['top left', 'top right', 'bottom left', 'bottom right']);
    const names = { max: t('最大', 'Max'), min: t('最小', 'Min'), avg: t('平均', 'Mean') };
    const explanations = {
      max: t('只要一处亮度差很大，最大值就能把这条亮边留下来。', 'One strong edge is enough for a high maximum.'),
      min: t('有一处左右一样亮，最小值就是零。它能找到最平坦的一处。', 'One flat patch brings the minimum down to zero.'),
      avg: t('四个差值加起来再除以四。强亮边被摊薄，留下整体强弱。', 'Add all four values and divide by four. The peak softens.')
    };
    const button = (key, label) => `<button type="button" data-pool="${key}">${label}</button>`;
    const svg = (key, contents = '') => `<svg data-pool="${key}" viewBox="0 0 240 240" role="img">${contents}</svg>`;

    container.classList.add('pooling-host');
    container.innerHTML = `
      <div class="pool-board">
        <div class="pool-columns">
          <section>
            <h3><small>01</small>${t('像素 · 看明暗', 'Pixels · Light and dark')}</h3>
            ${svg('pixels', '<g data-pool="grid"></g><g data-pool="frame">' +
              square(8, 8, 150, 'none', 'white', 6) + square(8, 8, 150, 'none', '#b44320', 3.5) + '</g>')}
            <p data-pool="input"></p>
            <div class="pool-actions">${button('play', '')}${button('step', '')}</div>
          </section>
          <section>
            <h3><small>02</small>${t('卷积 · 找亮边', 'Convolution · Find edges')}</h3>
            ${svg('response')}
            <p data-pool="difference"></p>
            <div class="pool-actions">
              ${button('numbers', t('全部灰度值', 'All values'))}
              ${button('flip', t('上下翻转', 'Flip vertically'))}
            </div>
          </section>
          <section>
            <h3><small>03</small>${t('池化 · 只留一格', 'Pooling · Keep one value')}</h3>
            ${svg('answer')}
            <p data-pool="explain"></p>
            <div class="pool-actions" role="group" aria-label="${t('选择汇总方法', 'Choose a pooling rule')}">
              ${rules.map(key => button(key, names[key])).join('')}
            </div>
          </section>
        </div>
        <div class="pool-note">
          <p data-pool="prompt"></p>
          ${button('reset', t('重来', 'Reset'))}
        </div>
        <div class="visually-hidden" role="status" aria-atomic="true" data-pool="status"></div>
      </div>`;

    const board = container.firstElementChild;
    const get = key => board.querySelector('[data-pool="' + key + '"]');
    let data = calculate(false);
    let flipped = false, showAll = false, position = 0, rule = '';
    let timer = null, observer = null;

    // A complete print view stays available even if printing starts mid-scan.
    function drawGrids(i, chosen, all) {
      const c = i % 2, r = Math.floor(i / 2);
      let grid = '';
      data.pixels.forEach((row, y) => row.forEach((v, x) => {
        const ox = 9 + x * 74, oy = 9 + y * 74;
        grid += square(ox, oy, 74, `rgb(${v},${v},${v})`, '#fbfaf6', 1.2);
        if (all || (x >= c && x <= c+1 && y >= r && y <= r+1))
          grid += digit(ox+37, oy+37, v, 21, v > 135 ? '#181b1d' : 'white');
      }));
      const responses = data.values.map((v, index) => {
        const x = 10 + (index % 2) * 111, y = 10 + Math.floor(index / 2) * 111;
        if (!chosen && index > i) return square(x, y, 109, 'none', 'var(--muted)', 1);
        const selected = chosen ? (chosen === 'avg' || v === data[chosen]) : index === i;
        return responseCell(x, y, 109, v, selected);
      }).join('');
      const answer = chosen ? responseCell(41, 41, 158, data[chosen], false) :
        '<rect x="41" y="41" width="158" height="158" fill="none" stroke="var(--muted)" stroke-dasharray="5 5" stroke-width="1.5"/>' +
        digit(120, 120, '?', 46, 'var(--accent)');
      return { grid, responses, answer };
    }

    const print = drawGrids(1, 'max', true);
    const printValue = rules.map(k => names[k] + ' ' + data[k]).join('　');
    const printPanel = (title, image, caption) => `<section><h3>${title}</h3><svg viewBox="0 0 240 240">${image}</svg><p>${caption}</p></section>`;
    container.insertAdjacentHTML('beforeend', `<div class="pool-print" aria-hidden="true">
      <div class="pool-columns">
        ${printPanel(t('像素 · 教学示例', 'Pixels · Sample'), print.grid, t('灰度值越高，颜色越亮。', 'Higher values are lighter.'))}
        ${printPanel(t('卷积 · 找亮边', 'Convolution · Find edges'), print.responses, t('右列均值 − 左列均值', 'Right mean − left mean'))}
        ${printPanel(t('最大池化', 'Max pooling'), print.answer, printValue)}
      </div>
      <p>${t('上下翻转原图，最强亮边从右上移到右下。三种汇总值都不变，位置丢失了。',
        'Flip the sample vertically. The strongest edge moves to the bottom right. All three summaries stay the same and lose its location.')}</p>
    </div>`);

    function prompt() {
      if (rule && flipped) return t(
        `最强亮边从右上移到右下，${names[rule]}值仍是 ${data[rule]}。只看这个数，找不到亮边的位置。`,
        `The edge moved to the bottom right. ${names[rule]} stays at ${data[rule]}. The value cannot tell us where the edge is.`);
      if (rule) return t('最强亮边在右上。把原图上下翻转，猜猜这个数会不会变。',
        'The strongest edge is at the top right. Flip vertically. Will the pooled value change?');
      if (position === 3) return t('四格都算好了。选最大、最小或平均，看看什么会消失。',
        'All four responses are ready. Choose Max, Min or Mean to see what disappears.');
      if (position) return t('铜红色越深，右边比左边亮得越多。', 'Deeper copper means a stronger increase in brightness to the right.');
      return t('把羽毛的边缘简化成九格。小框往右挪一格，亮度差会变大还是变小？',
        'Imagine a feather’s edge in nine pixels. Will the difference grow or shrink one cell to the right?');
    }

    function refresh() {
      const hit = data.cells[position];
      const images = drawGrids(position, rule, showAll);
      get('grid').innerHTML = images.grid;
      get('frame').style.transform = `translate(${position % 2 * 74}px, ${Math.floor(position / 2) * 74}px)`;
      get('response').innerHTML = images.responses;
      get('answer').innerHTML = images.answer;
      get('pixels').setAttribute('aria-label', t('三行灰度值 ', 'Pixel rows ') + data.pixels.map(row => row.join(', ')).join(' / '));
      get('response').setAttribute('aria-label', t('卷积响应 ', 'Responses ') +
        data.values.slice(0, rule ? 4 : position + 1).map((v, i) => location[i] + ' ' + v).join(', '));
      const summary = rule ? names[rule] + ' ' + data[rule] : t('请选择池化方法', 'Choose a pooling rule');
      get('answer').setAttribute('aria-label', summary);
      const current = t('小框在', 'Window at ') + location[position] + (rule ? '' : ' · ' + (position + 1) + '/4');
      const formula = `${hit.right} − ${hit.left} = ${hit.value}`;
      get('input').innerHTML = `<b>${current}</b><br>${t('灰度值越高，颜色越亮。', 'Higher values are lighter.')}`;
      get('difference').innerHTML = t('右列均值 − 左列均值', 'Right mean − left mean') + '<br><b>' + formula + '</b>';
      get('explain').textContent = explanations[rule] || t('池化只汇总这四格。只留一个数，你会选哪一个？', 'Pooling sums up the four responses. Which value would you keep?');
      get('prompt').textContent = prompt();
      get('status').textContent = [current, formula, summary, get('prompt').textContent].join('. ');
      get('play').textContent = timer ? t('暂停', 'Pause') : t('播放扫描', 'Play scan');
      get('step').textContent = position === 3 || rule ? t('回第一格', 'First cell') : t('下一格', 'Next cell');
      get('flip').setAttribute('aria-pressed', String(flipped));
      get('numbers').setAttribute('aria-pressed', String(showAll));
      rules.forEach(key => get(key).setAttribute('aria-pressed', String(key === rule)));
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      if (observer) observer.disconnect();
      observer = null;
      document.removeEventListener('visibilitychange', stop);
      window.removeEventListener('beforeprint', stop);
      get('play').textContent = t('播放扫描', 'Play scan');
    }

    function advance() {
      if (!board.isConnected || document.hidden) return stop();
      position = rule ? 0 : (position + 1) % 4;
      rule = '';
      if (position === 3) stop();
      refresh();
    }

    get('step').onclick = () => { stop(); advance(); };
    get('play').onclick = () => {
      if (timer) return stop();
      if (position === 3 || rule) { position = 0; rule = ''; }
      timer = setInterval(advance, 1250);
      document.addEventListener('visibilitychange', stop);
      window.addEventListener('beforeprint', stop);
      if (window.IntersectionObserver) {
        observer = new IntersectionObserver(entries => {
          if (!entries[entries.length-1].isIntersecting) stop();
        });
        observer.observe(board);
      }
      refresh();
    };
    rules.forEach(key => {
      get(key).onclick = () => {
        stop();
        rule = key;
        position = rule === 'avg' ? 3 : data.values.indexOf(data[rule]);
        refresh();
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && get('answer').animate) {
          get('answer').animate([{ opacity: .4 }, { opacity: 1 }], { duration: 260 });
        }
      };
    });
    get('flip').onclick = () => {
      stop();
      flipped = !flipped;
      data = calculate(flipped);
      rule = rule || 'max';
      position = rule === 'avg' ? (position ^ 2) : data.values.indexOf(data[rule]);
      refresh();
    };
    get('numbers').onclick = () => { showAll = !showAll; refresh(); };
    get('reset').onclick = () => {
      stop();
      flipped = showAll = false;
      data = calculate(false);
      position = 0;
      rule = '';
      refresh();
    };
    refresh();
    return stop;
  };
})();
