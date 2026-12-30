/* The two reference series are independent of both the main company catalog
   and the ECharts CDN. Rendering them here keeps year and coverage controls
   usable even on a slow connection. */
(function () {
  'use strict';
  var D = window.PHARM_DATA, I = window.PHARM_I18N;
  var byId = function (id) { return document.getElementById(id); };
  function element(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function cite(label, href) {
    var a = element('a', 'atlas-link', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  function chosen(button, yes) {
    button.setAttribute('aria-pressed', String(yes));
    button.classList.toggle('active', yes);
  }

  var activeYear = null;
  function renderApprovals() {
    var data = D.approvals;
    if (!data.length) { byId('cder-volume').textContent = I.t('noData'); return; }
    var record = data.find(function (r) { return r.year === activeYear; }) || data[data.length - 1];
    var controls = byId('cder-years');
    if (!controls.childElementCount) {
      data.forEach(function (row) {
        var button = element('button', '', row.year);
        button.type = 'button';
        button.dataset.year = row.year;
        button.addEventListener('click', function () { activeYear = row.year; renderApprovals(); });
        controls.appendChild(button);
      });
    }
    Array.from(controls.children).forEach(function (button) {
      chosen(button, Number(button.dataset.year) === record.year);
    });
    var readout = byId('cder-volume');
    var status = record.complete_year ? I.t('newComplete') : I.t('newDate').replace('{date}', record.latest_entry);
    readout.replaceChildren(element('strong', '', record.total), element('span', '', I.t('newCount')),
      element('span', 'cder-asof', status));
    var max = Math.max.apply(null, data.map(function (r) { return Math.max.apply(null, r.monthly); }));
    var bars = byId('cder-bars');
    bars.replaceChildren();
    record.monthly.forEach(function (count, i) {
      var col = element('div', 'cder-month');
      var date = new Date(record.year, i, 1);
      var label = date.toLocaleDateString(I.isEn() ? 'en-US' : 'zh-CN', { year: 'numeric', month: 'long' });
      col.setAttribute('role', 'img');
      col.setAttribute('aria-label', label + ' · ' + count + ' ' + I.t('newCount'));
      var track = element('div', 'cder-track');
      var bar = element('i');
      bar.style.height = (count / (max || 1) * 100) + '%';
      bar.appendChild(element('b', '', count));
      track.appendChild(bar);
      col.append(track, element('span', '', I.isEn() ? date.toLocaleDateString('en-US', { month: 'short' }) : (i + 1) + '月'));
      bars.appendChild(col);
    });
    byId('cder-source').href = record.source;
  }

  var selected, metric = 'companies';
  function renderCountryProfile() {
    var root = byId('country-profile');
    var list = D.countries.filter(function (c) { return selected.has(c.country); });
    byId('country-all').textContent = I.t(list.length === D.countries.length ? 'coReset' : 'coAll');
    byId('country-unit').querySelectorAll('[data-unit]').forEach(function (b) {
      chosen(b, metric === b.dataset.unit);
    });
    root.replaceChildren();
    if (!list.length) { root.textContent = I.t('coEmpty'); return; }
    if (metric === 'products' && !D.productsLoaded) { root.textContent = I.t('loading'); return; }
    var counts = {};
    D[metric].forEach(function (row) {
      var ref = metric === 'products' ? D.getCompany(row.company_id) : row;
      if (ref) counts[ref.country] = (counts[ref.country] || 0) + 1;
    });
    var value = function (c) { return counts[c.country] || 0; };
    list.sort(function (a, b) { return value(b) - value(a); });
    var max = value(list[0]) || 1;
    list.forEach(function (c) {
      var row = element('div', 'market-row');
      var bar = element('i');
      bar.style.width = value(c) / max * 100 + '%';
      var track = element('span', 'market-track');
      track.appendChild(bar);
      row.append(element('span', '', I.name(c)), track, element('b', '', value(c)));
      root.appendChild(row);
    });
  }

  function renderCountries() {
    var list = D.countries.slice().sort(function (a, b) {
      function val(c) { return c.market_size ? c.market_size.value : -1; }
      return val(b) - val(a);
    });
    if (!selected) selected = new Set(list.slice(0, 6).map(function (c) { return c.country; }));
    var head = byId('country-head'), body = byId('country-body');
    head.replaceChildren();
    body.replaceChildren();
    var years = [2024, 2025];
    var citations = {};
    [I.t('thCountry'), years[0], years[1], I.t('colRegulator')].forEach(function (name) {
      var th = element('th', '', name);
      th.scope = 'col';
      head.appendChild(th);
    });
    list.forEach(function (c) {
      var tr = element('tr'), td = element('td');
      tr.dataset.country = c.country;
      var label = element('label');
      var checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.dataset.cty = c.country;
      checkbox.checked = selected.has(c.country);
      label.append(checkbox, element('span', '', I.name(c)));
      if (c.market_size && c.market_size.scope !== 'mid') {
        label.appendChild(element('small', '', I.t(c.market_size.scope === 'hospital' ? 'coHosp' : 'coRetail')));
      }
      td.appendChild(label);
      tr.appendChild(td);
      years.forEach(function (yr) {
        var series = (c.time_series || []).find(function (v) { return v.year === yr; });
        if (series) citations[yr] = series.source_url;
        tr.appendChild(element('td', 'num', series ? (series.market_size_value / 1e9).toFixed(1) : '—'));
      });
      var reg = element('td');
      reg.appendChild(cite(c.regulator_label || c.regulator, c.regulator_url));
      tr.appendChild(reg);
      body.appendChild(tr);
    });
    var sources = byId('country-sources');
    sources.replaceChildren(element('span', '', I.t('coSources')));
    years.forEach(function (y) {
      if (citations[y]) sources.appendChild(cite('IQVIA ' + y + ' ↗', citations[y]));
    });
    renderCountryProfile();
  }
  function bind(loadProducts) {
    byId('country-body').addEventListener('change', function (e) {
      var cb = e.target.closest('input[data-cty]');
      if (!cb || !selected) return;
      if (cb.checked) selected.add(cb.dataset.cty); else selected.delete(cb.dataset.cty);
      renderCountryProfile();
    });
    byId('country-all').addEventListener('click', function () {
      if (!selected) return;
      selected = selected.size === D.countries.length ? new Set() : new Set(D.countries.map(function (c) { return c.country; }));
      renderCountries();
    });
    byId('country-unit').addEventListener('click', function (e) {
      var control = e.target.closest('button[data-unit]');
      if (!control || !selected) return;
      metric = control.dataset.unit;
      renderCountryProfile();
      if (metric === 'products' && !D.productsLoaded) {
        loadProducts().catch(function () { byId('country-profile').textContent = I.t('productLoadError'); });
      }
    });
  }
  window.PHARM_COVERAGE = { renderApprovals: renderApprovals, renderCountries: renderCountries,
    renderCountryProfile: function () { if (selected) renderCountryProfile(); }, bind: bind };
})();
