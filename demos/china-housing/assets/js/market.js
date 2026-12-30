// Each side retains its own date, area and source. These are different ads.
(function () {
  'use strict';
  const data = window.HOUSING_MARKET;
  if (!data) return;

  const day = r => r.published || r.observed;
  function after(n) {
    const d = new Date(data.asOf + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - n + 1);
    return d.toISOString().slice(0, 10);
  }
  const rents = d => data.rents[d.id] || [];
  const rate = r => r.rent / r.area;
  const unit = o => o.priceWan * 10000 / o.area;
  const money = (v, digits = 2) => v.toLocaleString('en-US', {maximumFractionDigits: digits});
  const dates = {30: after(30), 90: after(90), 180: after(180), all: ''};

  const sites = new Map();
  for (const site of data.sites || []) {
    sites.set(site.anchor, site);
    sites.set(site.other, site);
  }
  const anchorId = d => sites.get(d.id)?.anchor || d.id;

  // Budget first, then one dot per reviewed site. Never copy prices to a peer.
  function mappedAds(samples, ask) {
    const chosen = new Map();
    for (const d of samples) {
      const ad = ask(d);
      if (!ad) continue;
      const k = anchorId(d);
      const prior = chosen.get(k);
      const prev = prior && ask(prior);
      if (!prev || day(ad) > day(prev) ||
          (day(ad) === day(prev) && ad.evidence === 'page' && prev.evidence !== 'page')) {
        chosen.set(k, d);
      }
    }
    return [...chosen.values()];
  }

  function mount({ viewData, isEn, escapeText: esc, trCity, communityName, matchesSearch,
    policyKeyFor, datedOffers, openListing, quoteSource, estimatedArea }) {
    const host = document.getElementById('market');
    const shortcut = document.getElementById('market-shortcut');
    if (!host) return;
    const $ = s => host.querySelector(s);
    const tier = document.getElementById('tier1-toggle');
    const t = (zh, en) => isEn() ? en : zh;
    const sqm = v => money(v, 3) + t('㎡', ' m²');
    const saleTotal = v => isEn() ? '¥' + money(v * 10000) : money(v, 4) + '万';
    const cityName = k => isEn() ? data.cities[k].en : k;
    const cityKey = d => (policyKeyFor(d) || '').split('|')[1]?.replace(/市$/, '');
    const anchor = (url, title) => '<a target="_blank" rel="noopener noreferrer" href="' +
      esc(url) + '">' + esc(title) + '<span aria-hidden="true"> ↗</span></a>';
    const size = 6;
    const state = {
      mode: 'projects', period: '90', kind: 'any', order: 'newest', direct: false, similar: false,
      budget: false, query: '', cityQuery: '', cityOrder: 'sale', page: 0, cityPage: 0
    };
    const field = (key, title, options) => '<select id="market-' + key + '" data-option="' +
      key + '" aria-label="' + title + '">' +
      options.map(([id, txt]) => '<option value="' + id + '"' +
        (state[key] === id ? ' selected' : '') + '>' + txt + '</option>').join('') + '</select>';
    const check = (key, label) => '<label><input type="checkbox" data-option="' + key + '" id="market-' +
      key + '"' + (state[key] ? ' checked' : '') + '>' + label + '</label>';
    const isCities = () => state.mode === 'cities';
    const pageKey = () => isCities() ? 'cityPage' : 'page';
    const searchKey = () => isCities() ? 'cityQuery' : 'query';

    function tools() {
      const hint = isCities() ? t('查城市', 'Find a city') : t('搜索城市、小区或编号', 'City, community or ID');
      const input = '<input type="search" id="market-query" aria-label="' + hint + '" placeholder="' +
        hint + '" value="' + esc(state[searchKey()]) + '" autocomplete="off">';
      if (isCities()) return '<div class="market-tools city-tools">' + input +
        field('cityOrder', t('城市排序', 'City order'), [
          ['sale', t('二手房中位数从低到高', 'Lowest median price')],
          ['rent', t('月租中位数从低到高', 'Lowest median rent')],
          ['saleYoy', t('二手房同比从高到低', 'Highest resale YoY')],
          ['rentYoy', t('租金同比从高到低', 'Highest rent YoY')],
          ['name', t('城市名称', 'City name')]]) +
        '<span>' + data.month + t(' · 中指研究院 · 人民币', ' · China Index Academy · CNY') + '</span></div>';

      return '<div class="market-tools">' + input +
        field('period', t('报价日期', 'Date window'), [['30', t('近 30 天', 'Last 30 days')],
          ['90', t('近 90 天', 'Last 90 days')], ['180', t('近 180 天', 'Last 180 days')],
          ['all', t('全部有日期记录', 'All dated ads')]]) +
        field('kind', t('挂牌类型', 'Available offers'), [['any', t('全部挂牌', 'Any ad')],
          ['sale', t('有售价', 'For sale')], ['rent', t('有整租', 'For rent')],
          ['both', t('租售都有', 'Both')]]) +
        field('order', t('小区挂牌排序', 'Sort community listings'), [
          ['newest', t('最近日期优先', 'Newest first')], ['price', t('售价从低到高', 'Lowest sale price')],
          ['unit', t('售房单价从低到高', 'Lowest price/m²')], ['rent', t('月租从低到高', 'Lowest rent')],
          ['rate', t('每平米月租从低到高', 'Lowest rent/m²')]]) +
        '</div><div class="market-options">' +
        '<label><input type="checkbox" id="market-tier"' + (tier.checked ? ' checked' : '') + '>' +
        t('全部价位（同步页首）', 'All budgets (site-wide)') + '</label>' +
        check('direct', t('只看核过原页的报价', 'Original pages only')) +
        check('similar', t('面积与原样本相差不超过 20%', 'Within 20% of recorded size')) +
        check('budget', t('售价 ≤ 20 万且单价 ≤ 5,000 元/㎡', 'Sale ≤ ¥200,000 and ≤ ¥5,000/m²')) +
        '</div>';
    }

    // Filter the individual ads before choosing the latest on each side.
    function projectRows() {
      const query = state.query.trim();
      const cutoff = dates[state.period];
      const rows = [];
      for (const d of viewData()) {
        if (query && !matchesSearch(d, query)) continue;
        if (state.similar && (estimatedArea.has(d.id) || [326, 332].includes(d.id) ||
            d.enr?.priceReview?.category === 'area')) continue;
        const eligible = o => day(o) >= cutoff && day(o) <= data.asOf &&
          (!state.direct || o.evidence === 'page') &&
          (!state.similar || Math.abs(o.area - d.area) <= d.area * .2 + 1e-8);
        const sales = datedOffers(d).filter(o => eligible(o) && (!state.budget ||
          (o.priceWan <= 20 && o.priceWan * 10000 <= 5000 * o.area)));
        const lets = rents(d).filter(eligible);
        const sale = sales[0], rent = lets[0];
        if (!sale && !rent) continue;
        if (!sale && (state.budget || ['sale', 'both'].includes(state.kind))) continue;
        if (!rent && ['rent', 'both'].includes(state.kind)) continue;
        rows.push({d, sale, rent, sales, lets});
      }
      const value = r => {
        if (state.order === 'price') return r.sale?.priceWan ?? Infinity;
        if (state.order === 'unit') return r.sale ? unit(r.sale) : Infinity;
        if (state.order === 'rent') return r.rent?.rent ?? Infinity;
        if (state.order === 'rate') return r.rent ? rate(r.rent) : Infinity;
        if (state.kind === 'sale') return -Date.parse(day(r.sale));
        if (state.kind === 'rent') return -Date.parse(day(r.rent));
        return -Math.max(r.sale ? Date.parse(day(r.sale)) : 0, r.rent ? Date.parse(day(r.rent)) : 0);
      };
      return rows.sort((a, b) => value(a) - value(b) || a.d.id - b.d.id);
    }

    function cities() {
      const q = state.cityQuery.trim().toLowerCase().replace(/[市’']/g, '');
      const list = Object.keys(data.cities).filter(k => (k + data.cities[k].en).toLowerCase()
        .replace(/’/g, '').includes(q));
      return list.sort((a, b) => {
        const key = {rent: 'rentMedian', sale: 'saleMedian'}[state.cityOrder] || state.cityOrder;
        const order = k => {
          const n = data.cities[k][key];
          return n == null ? Infinity : key.endsWith('Yoy') ? -n : n;
        };
        const delta = key === 'name' ? 0 : order(a) - order(b);
        return delta || cityName(a).localeCompare(cityName(b), t('zh-CN', 'en'));
      });
    }

    const when = o => o.dateType === 'updated' ? t('更新', 'Updated') : t('发布', 'Posted');
    const dateLink = o => anchor(o.sourceUrl, day(o) + ' ' + when(o) + ' · ' + quoteSource(o));
    function quote(ads, sale, originalName) {
      const o = ads[0];
      if (!o) return '<div class="market-quote blank">' + t('暂无匹配', 'No match') + '</div>';
      const total = r => sale ? saleTotal(r.priceWan) : '¥' + money(r.rent) + t('/月', '/mo');
      const price = sale ? unit : rate;
      const per = n => '¥' + money(n, sale ? 0 : 2) +
        (sale ? t('/㎡', '/m²') : t('/㎡·月', '/m²/mo'));
      const line = r => '<b>' + total(r) + '</b> <span>' +
        sqm(r.area) + ' · ' + per(price(r)) + '</span>';
      let more = '';
      if (ads.length > 1) {
        let hint = ads.length + t(' 条挂牌', ' ads');
        if (ads.length >= 3) {
          const prices = ads.map(price).sort((a, b) => a - b);
          const mid = Math.floor(prices.length / 2);
          const median = (prices[mid] + prices[prices.length - 1 - mid]) / 2;
          hint += '<span>' + t(' · 中位 ', ' · Median ') + per(median) + '</span>';
        }
        more = '<details class="market-more"><summary>' + hint + '</summary><ol>' +
          ads.map(r => '<li>' + (r.project ? '<div>' + esc(r.project) + '</div>' : '') +
            line(r) + '<small>' + dateLink(r) + '</small></li>').join('') + '</ol></details>';
      }
      const name = ads.length === 1 && o.project && o.project !== originalName
        ? '<small class="market-ad-name">' + esc(o.project) + '</small>' : '';
      return '<div class="market-quote" data-date="' + day(o) + '" data-area="' + o.area +
        '" data-evidence="' + o.evidence + '"><div>' + line(o) + '</div><small>' +
        dateLink(o) + '</small>' + name + more + '</div>';
    }
    function projectRow({d, sales, lets}) {
      return '<div class="market-row" data-sample="' + d.id + '"><div class="market-project">' +
        '<button type="button" data-market-open="' + d.id + '">' + esc(communityName(d)) +
        '</button><small>' + esc(trCity(d.city)) + ' · #' + d.id + '</small></div>' +
        quote(sales, true, d.loc) + quote(lets, false, d.loc) + '</div>';
    }
    const maxPrice = Math.max(...Object.values(data.cities).map(c => c.saleMedian));
    const maxRent = Math.max(...Object.values(data.cities).map(c => c.rentMedian || 0));
    function stat(median, mean, max, mom, yoy) {
      if (median == null) return '<div class="market-quote blank">' +
        t('未纳入租金统计', 'No rent series') + '</div>';
      return '<div class="market-stat"><b>' + money(median) + '</b><span>' +
        t('均值 ', 'Mean ') + money(mean) +
        '</span><i aria-hidden="true"><i style="width:' + (100 * median / max).toFixed(2) + '%"></i></i>' +
        '<small><span>' + t('环比 ', 'MoM ') + pct(mom) + '</span><span>' +
        t('同比 ', 'YoY ') + pct(yoy) + '</span></small></div>';
    }
    function cityRow(k) {
      const c = data.cities[k];
      return '<div class="market-row" data-market-city="' + k + '"><strong>' + cityName(k) +
        '</strong>' + stat(c.saleMedian, c.saleMean, maxPrice, c.saleMom, c.saleYoy) +
        stat(c.rentMedian, c.rentMean, maxRent, c.rentMom, c.rentYoy) + '</div>';
    }
    function pageResults() {
      const city = isCities(), key = pageKey();
      const list = city ? cities() : projectRows();
      const count = list.length;
      const pages = Math.max(1, Math.ceil(count / size));
      state[key] = Math.max(0, Math.min(pages - 1, state[key]));
      const start = state[key] * size;
      const rows = list.slice(start, start + size);
      const nSales = city ? 0 : list.reduce((n, r) => n + r.sales.length, 0);
      const nRents = city ? 0 : list.reduce((n, r) => n + r.lets.length, 0);
      const range = dates[state.period] ? dates[state.period] + ' – ' + data.asOf : t('截至 ', 'Through ') + data.asOf;
      const status = $('#market-status');
      if (city) {
        status.textContent = count + t(' 城 · 二手房与租金分别统计', ' cities · prices and rents use separate samples');
      } else {
        const totals = count + t(' 条样本 · 售 ', ' samples · Sale ') + nSales +
          t(' 条 · 租 ', ' · Rent ') + nRents + t(' 条', '');
        status.innerHTML = '<span>' + range + '</span><span>' + totals + '</span>';
      }
      const head = city
        ? [t('城市', 'City'), t('二手房中位数 · 元/㎡', 'Median resale · ¥/m²'), t('租金中位数 · 元/㎡·月', 'Median rent · ¥/m²/mo')]
        : [t('小区 · 查看全部记录', 'Community · All ads'), t('出售 · 最近挂牌', 'Latest sale ask'), t('整租 · 最近挂牌', 'Latest rent ask')];
      $('#market-list').innerHTML = count
        ? '<div class="market-row market-head"><span>' + head.join('</span><span>') + '</span></div>' +
          rows.map(city ? cityRow : projectRow).join('')
        : '<div class="market-empty">' + t('没有符合条件的记录。', 'No matching records.') +
          ' <button type="button" data-clear>' + t('清空筛选', 'Clear filters') + '</button></div>';
      $('#market-pages').textContent = count ? (start + 1) + '–' + (start + rows.length) + ' / ' + count : '0';
      $('#market-prev').disabled = state[key] === 0;
      $('#market-next').disabled = state[key] + 1 >= pages;
    }

    const pct = n => (n > 0 ? '+' : '') + n.toFixed(2) + '%';
    const history = data.history;
    let cursor = history.length - 1;
    const position = i => 48 + 415 * i / (history.length - 1);
    function timeline(key) {
      const sale = key === 'sale';
      const series = history.map(row => row[key].mean);
      const step = sale ? 100 : .1;
      const min = Math.floor(Math.min(...series) / step) * step;
      const max = Math.max(min + step, Math.ceil(Math.max(...series) / step) * step);
      const y = n => 18 + 120 * (max - n) / (max - min);
      const amount = n => sale ? money(n, 0) : n.toFixed(2);
      const current = history[cursor][key];
      const name = sale ? t('100 城二手住宅', 'Resale · 100 cities') : t('50 城住宅租金', 'Rent · 50 cities');
      const suffix = sale ? t('元/㎡', 'CNY/m²') : t('元/㎡·月', 'CNY/m²/mo');
      const grid = [min, (min + max) / 2, max].map(n =>
        '<line x1="48" x2="463" y1="' + y(n) + '" y2="' + y(n) + '" />' +
        '<text text-anchor="end" x="41" y="' + (y(n) + 4) + '">' + money(n) + '</text>').join('');
      const points = series.map((n, i) => position(i) + ',' + y(n)).join(' ');
      const labels = [0, 3, 6, 9, 11].map(i =>
        '<text text-anchor="middle" x="' + position(i) + '" y="159">' + history[i].month + '</text>').join('');
      return '<section class="market-trace" data-trace="' + key + '"><div><h3>' + name +
        '</h3><div><b>' + amount(current.mean) + '</b> ' + suffix + '</div></div><p>' +
        history[cursor].month + t(' · 环比 ', ' · MoM ') + pct(current.mom) +
        t(' · 同比 ', ' · YoY ') + pct(current.yoy) + '</p>' +
        '<svg viewBox="0 0 496 171" aria-hidden="true">' + grid + labels +
        '<polyline points="' + points + '"/>' + series.map((value, i) =>
          '<circle class="' + (i === cursor ? 'at' : '') + '" cx="' + position(i) +
          '" cy="' + y(value) + '" r="' + (i === cursor ? 6 : 3.5) + '"/>').join('') + '</svg></section>';
    }

    function monthResults() {
      $('#market-traces').innerHTML = timeline('sale') + timeline('rent');
      const slider = $('#market-month');
      slider.value = String(cursor);
      slider.setAttribute('aria-valuetext', history[cursor].month);
      const record = history[cursor];
      $('#market-month-label').textContent = record.month;
      const source = $('#market-report');
      source.href = record.report;
      source.textContent = record.month + t(' 月报 ↗', ' report ↗');
    }

    function monthPanel() {
      return '<p class="market-intro">' +
        t('中指研究院近 12 个月的样本均价。两图各用一套纵轴，拖动滑杆可同步查月份。',
          '12 monthly means from China Index Academy. Each chart has its own scale. Choose a month to inspect both.') +
        '</p><div class="market-panel"><div id="market-traces" aria-live="polite"></div>' +
        '<label class="market-time"><output id="market-month-label" for="market-month"></output>' +
        '<input id="market-month" type="range" min="0" max="' + (history.length - 1) +
        '" step="1" value="' + cursor + '" aria-label="' + t('行情月份', 'Market month') + '"></label>' +
        '<div class="market-bottom"><span class="market-file">' +
        anchor(data.sources.sale, t('百城二手房', 'Resale index')) +
        anchor(data.sources.rent, t('50 城租金', 'Rent index')) +
        '<a id="market-report" target="_blank" rel="noopener noreferrer"></a>' +
        '</span><a href="data/market-monthly.csv" download>' + t('月度 CSV', 'Monthly CSV') + ' ↓</a></div></div>' +
        '<p class="market-note">' +
        t('环比与上月比，同比与上年同月比。涨跌幅沿用机构公布值，房价取到元、租金取到分，按显示值计算会有舍入差。',
          'MoM compares the prior month and YoY compares a year earlier. Published changes use more precision than the displayed means.') +
        '</p>';
    }

    function render() {
      const focused = host.contains(document.activeElement) ? document.activeElement : null;
      const focusId = focused?.id;
      const caret = focusId === 'market-query' ? [focused.selectionStart, focused.selectionEnd] : null;
      const city = isCities();
      const scope = viewData();
      const sales = scope.reduce((n, d) => n + datedOffers(d).filter(o => day(o) >= dates[90]).length, 0);
      const lets = scope.reduce((n, d) => n + rents(d).filter(o => day(o) >= dates[90]).length, 0);
      shortcut.hidden = false;
      shortcut.textContent = t('截至 ' + data.asOf + ' · 近 90 天 · 售 ' + sales + ' 条 · 租 ' + lets + ' 条 ↘',
        'Through ' + data.asOf + ' · 90 days · ' + sales + ' sale ads · ' + lets + ' rentals ↘');
      document.getElementById('nav-market').textContent = t('租售挂牌', 'Asking prices');
      host.hidden = false;
      const sources = data.sources;
      const trends = state.mode === 'history';
      const title = trends ? t('房价与租金走势', 'Price and rent trends') :
        city ? t('城市房价与租金', 'Prices and rents by city') : t('小区租售挂牌', 'Asking prices by community');
      const modes = [t('同盘挂牌', 'Communities'), t('城市行情', 'Cities'), t('月度走势', 'Trend')];
      const header = '<div class="market-title"><h2 id="market-title">' +
        title +
        '</h2><div class="market-modes">' +
        ['projects', 'cities', 'history'].map((mode, i) => '<button type="button" data-mkt-mode="' + mode +
          '" aria-pressed="' + (state.mode === mode) + '">' +
          modes[i] + '</button>').join('') + '</div></div>';
      if (trends) {
        host.innerHTML = header + monthPanel();
        monthResults();
        if (focusId === 'market-month') $('#market-month').focus({preventScroll: true});
        return;
      }
      host.innerHTML = header + '<p class="market-intro">' +
        (city ? t('100 城二手住宅、50 城住宅租金。条形比较各列中位数，环比和同比是样本均价的变化。',
          '100 resale markets and 50 rental markets. Bars compare medians within each column. Changes refer to means.') :
          (tier.checked ? t('内地样本，全部价位。', 'Mainland samples, all budgets. ') :
            t('按原预算选内地小区，新挂牌可能超出预算。', 'Mainland communities match the archive budget. New asks can be higher. ')) +
          t('出售按发布日期，整租按更新或发布日期。各取最近一条，房号和面积可能不同。',
            'Latest sale by posting date, latest rent by update or posting date. Homes and sizes may differ.')) +
        '</p><div class="market-panel">' + tools() +
        '<div id="market-status" role="status"></div><div id="market-list"></div>' +
        '<div class="market-bottom"><span class="market-file">' +
        (city ? anchor(sources.sale, t('二手住宅数据', 'Resales')) + anchor(sources.rent, t('租金数据', 'Rents')) +
          '<a href="data/city-market.csv" download>' + t('城市 CSV', 'City CSV') + ' ↓</a>' :
          '<a href="data/dated-offers.csv" download>' + t('全部出售 CSV', 'All sales CSV') + ' ↓</a>' +
          '<a href="data/dated-rents.csv" download>' + t('全部整租 CSV', 'All rentals CSV') + ' ↓</a>') +
        '</span><div class="market-pager"><button type="button" id="market-prev" data-step="-1">' +
        t('上一页', 'Previous') + '</button><span id="market-pages" aria-live="polite"></span>' +
        '<button type="button" id="market-next" data-step="1">' + t('下一页', 'Next') +
        '</button></div></div></div><p class="market-note">' +
        (city ? t('中指研究院按样本小区统计。城市中位数只作全市参照。', 'City figures refer to the market as a whole. ') +
          '<a href="#nbs-index">' + t('统计局 70 城房价指数 ↓', 'NBS 70-city index ↓') + '</a> · ' +
          anchor(sources.report, t('二手房月报', 'Monthly report')) + ' · ' + anchor(sources.reportRent, t('租金月报', 'Rent report')) :
          t('同盘可有多个历史样本。人民币计价。原页表示核过详情，公开索引表示核过检索摘要。每侧满 3 条时，取筛选后各条单位面积报价的中位数。挂牌可能已撤下，成交价和签约月租未知。',
            'A community may have multiple samples. CNY. Original pages were checked directly. Public index means indexed details only. Medians use the filtered rates per m² when at least 3 ads qualify on that side. Availability and signed prices are unknown.') +
          ' <a href="data/held-offers.csv" download>' + t('已排除的出售记录', 'Excluded sales') + ' ↓</a> · ' +
          anchor('https://github.com/QROST/qrost.github.io/blob/master/demos/china-housing/docs/specs/MARKET-2026-12.md',
            t('核查记录', 'Review notes'))) +
        '</p>';
      pageResults();
      const next = focusId && document.getElementById(focusId);
      if (next) {
        next.focus({preventScroll: true});
        if (caret) next.setSelectionRange(...caret);
      }
    }

    function detail(d) {
      const box = document.getElementById('lm-rents');
      if (!box) return;
      const list = rents(d);
      const key = cityKey(d), city = data.cities[key];
      const line = list.length ? '<details><summary>' +
        t('同项目整租', 'Rentals') + ' · ' + list.length + ' <span>' +
        list[0].observed + ' · ' + sqm(list[0].area) + ' · ¥' + money(list[0].rent) + t('/月', '/mo') +
        '</span></summary><div class="market-let-body"><ol>' +
        list.map(o => '<li><div><b>¥' + money(o.rent) + t('/月', '/mo') + '</b> · ' + sqm(o.area) +
          ' · ¥' + money(rate(o)) + t('/㎡·月', '/m²/mo') +
          '<small>' + esc(o.project) + ' · ' + t('核查 ', 'Checked ') + o.checked + '</small></div>' +
          dateLink(o) + '</li>').join('') + '</ol><p>' +
        t('按整租广告记录。月租未与出售房号配对，不计入原样本的租售比。',
          'Asking rents for entire homes. Not matched to the sale unit or used in its rent-to-price ratio.') +
        '</p></div></details>' : '';
      const local = city ? '<p class="market-local">' + cityName(key) + ' · ' + data.month + ' · ' +
        t('城市中位数', 'City medians') + ' · ' +
        anchor(data.sources.sale, t('二手房 ', 'Resale ') + '¥' + money(city.saleMedian) + t('/㎡', '/m²')) +
        (city.rentMedian == null ? '' : ' · ' + anchor(data.sources.rent, t('月租 ', 'Rent ') +
          '¥' + money(city.rentMedian) + t('/㎡', '/m²'))) + '</p>' : '';
      const site = sites.get(d.id);
      const shared = site ? '<p class="market-local">' +
        anchor(site.url, site.label) + ' · ' + t('近期挂牌地图上，', 'Recent ad maps group ') +
        '#' + site.anchor + t(' 与 ', ' and ') + '#' + site.other +
        t(' 共用一个参考点。各样本的报价分列。', ' at one reference point. Ads remain separate.') + '</p>' : '';
      box.innerHTML = line + shared + local;
      box.hidden = !box.innerHTML;
    }

    const reset = () => {
      Object.assign(state, {period: '90', kind: 'any', order: 'newest', direct: false,
        similar: false, budget: false, query: '', cityQuery: '', page: 0, cityPage: 0});
    };
    shortcut.addEventListener('click', () => {
      reset();
      state.mode = 'projects';
      render();
    });
    host.addEventListener('input', e => {
      if (e.target.id === 'market-month') {
        cursor = Number(e.target.value);
        monthResults();
        return;
      }
      if (e.target.id !== 'market-query') return;
      state[searchKey()] = e.target.value;
      state[pageKey()] = 0;
      pageResults();
    });
    host.addEventListener('change', e => {
      if (e.target.id === 'market-tier') {
        state.page = 0;
        tier.checked = e.target.checked;
        tier.dispatchEvent(new Event('change'));
        return;
      }
      const key = e.target.dataset.option;
      if (!key) return;
      state[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      state[pageKey()] = 0;
      pageResults();
    });
    host.addEventListener('click', e => {
      const button = e.target.closest('button');
      const chart = e.target.closest('svg');
      if (chart) {
        const rect = chart.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width * 496;
        cursor = Math.min(history.length - 1, Math.max(0, Math.round((x - 48) / (position(1) - 48))));
        monthResults();
        return;
      }
      if (!button) return;
      const {mktMode, step, marketOpen, clear} = button.dataset;
      if (marketOpen) return openListing(+marketOpen, button);
      if (mktMode) {
        state.mode = mktMode;
        render();
        $('[data-mkt-mode="' + mktMode + '"]').focus({preventScroll: true});
      } else if (step) {
        state[pageKey()] += Number(step);
        pageResults();
        const first = $('#market-list button') || $('#market-status');
        if (!first.hasAttribute('tabindex') && first.tagName !== 'BUTTON') first.tabIndex = -1;
        if (e.detail === 0 || button.disabled) first.focus({preventScroll: true});
        $('#market-status').scrollIntoView({block: 'nearest', behavior: 'instant'});
      } else if (clear !== undefined) {
        reset();
        render();
        $('#market-query').focus();
      }
    });
    return {render, detail};
  }

  window.HousingMarket = {mount, rents, mappedAds, anchorId, cutoff: dates[90]};
})();
