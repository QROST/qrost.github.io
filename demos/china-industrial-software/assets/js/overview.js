/** Revenue series and local, keyboard-accessible catalog navigation. */
(function () {
  'use strict';
  const el = (id) => document.getElementById(id);
  const i18n = () => window.INDUSTRIAL_I18N;
  const local = (zh, en) => i18n().isEn() ? en : zh;
  const label = (name) => i18n().categoryLabel(name);
  const groupColor = (name) => window.INDUSTRIAL_CHARTS.categoryL1Color(name);
  const pct = n => n.toFixed(1) + '%';
  const amount = value => local(value.toLocaleString('zh-CN') + ' 亿元',
    'CNY ' + (value / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' bn');
  const external = (url, description) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${description} ↗</a>`;
  let selected = '';

  function catalog(products) {
    const byOrigin = new Map();
    const categories = new Map();
    const groups = new Map();
    for (const p of products) {
      byOrigin.set(p.origin, (byOrigin.get(p.origin) || 0) + 1);
      categories.set(p.category_l2, (categories.get(p.category_l2) || 0) + 1);
      if (!groups.has(p.category_l1)) groups.set(p.category_l1, []);
      groups.get(p.category_l1).push(p);
    }
    const origins = ['', 'domestic', 'international', 'open_source', 'joint_venture']
      .filter(origin => !origin || byOrigin.get(origin));
    el('atlas-origins').innerHTML = origins.map(origin => {
      const text = origin ? i18n().originLabel(origin) : i18n().t('kpiProducts');
      const value = origin ? byOrigin.get(origin) : products.length;
      return `<button type="button" data-origin="${origin}"><strong id="kpi-${origin || 'products'}">${value}</strong>
        <span>${text}</span></button>`;
    }).join('');
    const sorted = [...categories].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    el('atlas-bars').style.setProperty('--rows', Math.ceil(sorted.length / 2));
    el('atlas-bars').innerHTML = sorted.map(([name, count]) =>
      `<button type="button" data-category="${name}"><span>${label(name)}</span>
      <i style="--ratio:${100 * count / sorted[0][1]}%" aria-hidden="true"></i><b>${count}</b></button>`).join('');
    const domainOrder = ['研发设计', '生产制造', '经营管理', '基础平台'];
    el('taxonomy-index').innerHTML = domainOrder.filter(name => groups.has(name)).map(name => {
      const entries = groups.get(name);
      const subset = new Map();
      entries.forEach(p => subset.set(p.category_l2, (subset.get(p.category_l2) || 0) + 1));
      // A category can occur under several business domains. Link each slice to
      // the corresponding intersection rather than displaying another count.
      const options = [...subset].sort((a, b) => b[1] - a[1]).map(([category, count]) =>
        `<button type="button" data-domain="${name}" data-category="${category}">${label(category)} <small>${count}</small></button>`).join('');
      return `<div class="domain" style="--domain:${groupColor(name)}"><button type="button" data-domain="${name}">
      <b>${label(name)}</b><strong>${entries.length}</strong></button><div>${options}</div></div>`;
    }).join('');
  }

  function releases(milestones) {
    const items = milestones.filter(m => m.evidence_level !== 'candidate')
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
    el('release-index').innerHTML = items.map(m =>
      `<button type="button" data-release="${m.id}"><time datetime="${m.date}">${m.date.replaceAll('-', '.')}</time>
      <span>${local(m.headline_zh, m.headline_en)}</span><b aria-hidden="true">↘</b></button>`).join('');
  }

  function renderRevenue(stats) {
    if (!stats?.reports?.length) return;
    const year = stats.data_as_of.slice(0, 4);
    const series = stats.reports.filter(r => r.period_end.startsWith(year));
    const prior = stats.reports.find(r => r.period_end === (Number(year) - 1) + '-12');
    const months = series.map(r => Number(r.period_end.slice(-2)));
    const period = i => local(`${year} 年 1–${months[i]} 月`, 'Jan–' + new Date(+year, months[i]-1, 1).toLocaleString('en-US', {month:'short'}) + ' ' + year);
    const full = local('工业软件产品', 'Industrial software');
    const all = local('全部软件产品', 'All software products');
    const graph = el('revenue-chart');
    const x = i => 100 * (i + .5) / series.length;
    const values = series.flatMap(d => [d.yoy_pct, d.software_products_yoy_pct]);
    const low = Math.floor(Math.min(...values) / 2) * 2;
    const high = Math.max(low + 2, Math.ceil(Math.max(...values) / 2) * 2);
    const y = value => 100 - 100 * (value - low) / (high - low);
    const grid = [];
    for (let tick = low; tick <= high; tick += 2) {
      grid.push(`<span class="revenue-tick" style="top:${y(tick)}%">${tick}%</span>`);
    }
    const line = (field, style) => {
      const points = series.map((r, i) => x(i) + ',' + y(r[field])).join(' ');
      return `<polyline class="${style}" vector-effect="non-scaling-stroke" points="${points}" fill="none"/>`;
    };
    graph.innerHTML = grid.join('') +
      `<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        ${line('software_products_yoy_pct', 'series-total')}${line('yoy_pct', 'series-industrial')}
      </svg>` + series.map((r, i) =>
        `<button type="button" style="left:${100*i/series.length}%;width:${100/series.length}%;--a:${y(r.yoy_pct)}%;--b:${y(r.software_products_yoy_pct)}%;"
            aria-label="${period(i)} · ${full} ${pct(r.yoy_pct)} · ${all} ${pct(r.software_products_yoy_pct)}">
          <span>${String(months[i]).padStart(2, '0')}</span></button>`).join('');
    const buttons = [...graph.querySelectorAll('button')];
    function show(i) {
      const row = series[i];
      selected = row.period_end;
      buttons.forEach((btn, j) => {
        btn.setAttribute('aria-pressed', i === j ? 'true' : 'false');
        btn.tabIndex = i === j ? 0 : -1;
      });
      el('revenue-view').innerHTML =
        `<span><strong>${pct(row.yoy_pct)}</strong> ${full}</span>
         <span><strong>${pct(row.software_products_yoy_pct)}</strong> ${all}</span>`;
      el('revenue-report').innerHTML =
        `<div><b>${period(i)}</b><span>${row.revenue == null ? local('仅公布增速','Growth rates only') : full + ' · ' + amount(row.revenue)}</span></div>
         ${external(row.source_url, local('工信部原文','MIIT report'))}`;
    }
    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => show(i));
      btn.addEventListener('keydown', e => {
        const next = ({ ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: series.length - 1 })[e.key];
        if (next == null) return;
        e.preventDefault();
        const target = Math.max(0, Math.min(next, series.length - 1));
        show(target);
        buttons[target].focus();
      });
    });
    const active = series.findIndex(r => r.period_end === selected);
    show(active < 0 ? series.length - 1 : active);
    el('revenue-period-label').textContent = year + local(' · 累计同比',' · YTD growth, YoY');
    el('revenue-baseline').innerHTML = prior ?
      `<span>${local('上年全年工业软件产品收入','Prior full-year industrial revenue')}</span>
       ${external(prior.source_url, prior.period_end.slice(0, 4) + ' · ' + amount(prior.revenue))}` : '';
  }

  function render() {
    catalog(window.INDUSTRIAL_CATALOG.allProducts);
    releases(window.__breakthroughs?.milestones || []);
    renderRevenue(window.INDUSTRIAL_CATALOG.marketStats);
    if (window.INDUSTRIAL_CATALOG.marketUnavailable) {
      el('revenue-view').textContent = i18n().t('marketOffline');
    }
  }

  window.INDUSTRIAL_OVERVIEW = { render, renderRevenue };
})();
