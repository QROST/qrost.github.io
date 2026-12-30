// NBS indices describe city districts. They never change a sample price or its currency.
(() => {
  const host = document.getElementById('nbs-index');
  const releaseData = window.HOUSING_NBS;
  if (!host || !releaseData?.releases.length) return;

  const { cities, releases } = releaseData;
  const state = { kind: 1, period: 0, size: 0, month: releases.length - 1, city: 0, order: 'desc' };
  const en = () => document.documentElement.lang.startsWith('en');
  const t = (zh, english) => en() ? english : zh;
  const name = i => cities[i][en() ? 1 : 0];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const label = i => {
    const [year, m] = releases[i].month.split('-');
    return t(year + ' 年 ' + Number(m) + ' 月', months[Number(m) - 1] + ' ' + year);
  };
  const fmt = n => (n > 0 ? '+' : n < 0 ? '−' : '') + (Math.abs(n) / 10).toFixed(1) + '%';
  const index = () => state.kind * 8 + state.size * 2 + state.period;
  const at = (city, mo = state.month) => releases[mo].values[city][index()];
  const sign = n => n > 0 ? 'up' : n < 0 ? 'down' : 'flat';

  function select(id, caption, options) {
    return '<label><span>' + caption + '</span><select id="nbs-' + id + '" data-nbs="' + id + '">' +
      options.map(([value, text]) => '<option value="' + value + '"' + (state[id] === value ? ' selected' : '') +
        '>' + text + '</option>').join('') + '</select></label>';
  }

  function controls() {
    const kinds = [t('新房', 'New homes'), t('二手房', 'Resales')];
    const periods = [t('环比', 'MoM'), t('同比', 'YoY')];
    const sizes = [t('全部面积', 'All sizes'), '≤ 90 m²', '90 – 144 m²', '> 144 m²'];
    const opts = labels => labels.map((title, i) => [i, title]);
    host.innerHTML =
      '<div class="nbs-heading"><h2>' + t('70 城住宅价格走势', 'Home prices in 70 cities') + '</h2>' +
      '<p>' + t('国家统计局 · 市辖区，不含县', 'National Bureau of Statistics of China · urban districts only, excluding counties') + '</p></div>' +
      '<div class="nbs-tools">' +
      select('kind', t('住宅类型', 'Market'), opts(kinds)) +
      select('period', t('变化', 'Change'), opts(periods)) +
      select('size', t('建筑面积', 'Floor area'), opts(sizes)) +
      select('month', t('统计月份', 'Month'), opts(releases.map((_, i) => label(i))).reverse()) +
      select('city', t('查看城市', 'Explore a city'), opts(cities.map((_, i) => name(i))).sort((a, b) =>
        a[1].localeCompare(b[1], en() ? 'en' : 'zh-CN'))) + '</div>' +
      '<div class="nbs-content"><div class="nbs-feature"><div class="nbs-current" aria-live="polite"></div>' +
      '<div class="nbs-series"></div><div class="nbs-foot"></div></div>' +
      '<div class="nbs-compare"><div class="nbs-ranking"><div class="nbs-total" role="status"></div>' +
      select('order', t('排序', 'Sort'), [['desc', t('从高到低', 'High to low')], ['asc', t('从低到高', 'Low to high')],
        ['source', t('原表顺序', 'Source order')]]) + '</div>' +
      '<div class="nbs-scroll" tabindex="0" role="region" aria-label="' + t('城市涨跌幅', 'Price changes by city') +
      '"><ol></ol></div></div></div>' +
      '<p class="nbs-scope">' +
      t('涨跌幅按原表指数减 100 计算。环比与上月比，同比与上年同月比。新房取网签数据，二手房结合机构上报和实地采价。上方样本的报价与估算单独保留，未用指数换算。',
        'Change equals the published index minus 100. MoM compares with the previous month and YoY with the same month last year. New homes use registered contracts, resales use agency and field surveys. The sample prices above are independent of these indices.') + '</p>';
    update();
  }

  function series(values) {
    const lo = Math.min(0, ...values), hi = Math.max(0, ...values);
    const scale = 104 / (hi - lo || 1);
    const x = i => 20 + i * 394 / Math.max(1, values.length - 1);
    const y = v => 20 + (hi - v) * scale;
    const path = values.map((v, i) => x(i) + ',' + y(v)).join(' ');
    const points = values.map((v, i) => {
      const month = Number(releases[i].month.slice(-2));
      const current = i === state.month;
      return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (current ? 5.6 : 2.8) +
        '" fill="currentColor" stroke="var(--surface)" stroke-width="1.5" />' +
        '<text x="' + x(i) + '" y="152" text-anchor="middle" fill="currentColor" font-size="13"' +
        (current ? ' font-weight="750"' : '') + '>' + (en() ? months[month - 1] : month + '月') + '</text>' +
        '<text class="nbs-point-value" x="' + x(i) + '" y="' + (y(v) - 9) + '" text-anchor="middle" fill="currentColor" font-size="12">' + fmt(v) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 434 162" aria-hidden="true" focusable="false">' +
      '<path d="M20 ' + y(0) + ' H414" stroke="var(--text-muted)" stroke-dasharray="3 4" opacity=".65"/>' +
      '<line x1="' + x(state.month) + '" x2="' + x(state.month) + '" y1="6" y2="135" stroke="var(--border)"/>' +
      '<polyline points="' + path + '" fill="none" stroke="var(--accent)" stroke-width="2.3" stroke-linejoin="round"/>' +
      points + '</svg><div class="nbs-values">' + values.map((v, i) =>
        '<button type="button" data-month="' + i + '" aria-label="' + label(i) + ' ' + fmt(v) +
        '" aria-pressed="' + (i === state.month) + '">' + fmt(v) + '</button>').join('') + '</div>';
  }

  function updateFeature() {
    const row = releases[state.month];
    const current = at(state.city);
    const title = ['kind', 'period', 'size'].map(id => host.querySelector('#nbs-' + id).selectedOptions[0].text).join(' · ');
    host.querySelector('.nbs-current').innerHTML = '<p>' + label(state.month) + ' · ' + title + '</p>' +
      '<h3>' + name(state.city) + ' <span class="nbs-' + sign(current) + '">' + fmt(current) + '</span></h3>';
    host.querySelector('.nbs-series').innerHTML = series(releases.map((_, i) => at(state.city, i)));
    host.querySelector('.nbs-foot').innerHTML = '<a href="' + row.source + '" target="_blank" rel="noopener noreferrer">' +
      t('国家统计局原表', 'NBS tables') + ' ↗</a><span>' + t('发布于 ', 'Published ') + row.published +
      '</span><a download href="data/nbs-index.csv">' + t('下载原始指数 CSV', 'Index data CSV') + ' ↓</a>';
  }

  function update() {
    const rows = cities.map((_, i) => ({ city: i, v: at(i) }));
    const high = Math.max(1, ...rows.map(r => Math.abs(r.v)));
    if (state.order !== 'source') rows.sort((a, b) => state.order === 'asc' ? a.v - b.v : b.v - a.v);
    const counts = [0, 0, 0];
    rows.forEach(({ v }) => counts[Math.sign(v) + 1]++);
    host.querySelector('.nbs-total').innerHTML = ['up', 'flat', 'down'].map((key, i) =>
      '<span class="nbs-' + key + '">' + t(['上涨', '持平', '下跌'][i], ['Up', 'Flat', 'Down'][i]) +
      ' <b>' + counts[2 - i] + '</b></span>').join('');
    const scroller = host.querySelector('.nbs-scroll');
    scroller.querySelector('ol').innerHTML = rows.map(({ city, v }) => '<li><button type="button" data-city="' + city +
      '" aria-pressed="' + (state.city === city) + '"><span>' + name(city) +
      '</span><i aria-hidden="true" class="nbs-track"><i class="nbs-' + sign(v) +
      '" style="width:' + 49 * Math.abs(v) / high + '%"></i></i><span class="nbs-' + sign(v) +
      '">' + fmt(v) + '</span></button></li>').join('');
    scroller.scrollTop = 0;
    updateFeature();
  }

  function focusCity(city) {
    state.city = city;
    host.querySelector('#nbs-city').value = String(city);
    host.querySelectorAll('button[data-city]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.city) === city)));
    updateFeature();
  }

  host.addEventListener('change', e => {
    const id = e.target.dataset.nbs;
    if (!id) return;
    if (id === 'city') {
      focusCity(Number(e.target.value));
      const list = host.querySelector('.nbs-scroll');
      const active = list.querySelector('[aria-pressed="true"]');
      list.scrollTop += active.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 2;
    } else {
      state[id] = id === 'order' ? e.target.value : Number(e.target.value);
      update();
    }
  });
  host.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.city !== undefined) focusCity(Number(button.dataset.city));
    if (button.dataset.month !== undefined) {
      state.month = Number(button.dataset.month);
      host.querySelector('#nbs-month').value = String(state.month);
      update();
      host.querySelector('[data-month="' + state.month + '"]').focus({ preventScroll: true });
    }
  });
  controls();
  new MutationObserver(controls).observe(document.documentElement, { attributeFilter: ['lang'] });
})();
