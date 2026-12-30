/* App orchestration: load → KPIs → map → filters → grid → modal. window.SHELTERCATS_APP */
(function () {
  'use strict';
  var D = window.SHELTERCATS_DATA, I18N = window.SHELTERCATS_I18N,
      MAP = window.SHELTERCATS_MAP, PX = window.SHELTERCATS_PIXELCAT,
      PERSONA = window.SHELTERCATS_PERSONA;
  var PAGE_SIZE = 48;

  var state = {
    f: { search: '', region: '', source: '', photos: false, color: '', pattern: '', coat: '', age: '', sex: '', includeAdopted: false, shelter: '' },
    me: null, sort: 'newest', page: 0, pixels: false
  };
  var modalStop = null, modalReturnFocus = null, ready = false, loading = false;

  function $(id) { return document.getElementById(id); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function haversine(a, b, c, d) {
    var R = 6371, dLat = (c - a) * Math.PI / 180, dLon = (d - b) * Math.PI / 180;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function shelterOf(cat) { return D.getShelter(cat.shelter_id); }
  function distOf(cat) {
    if (!state.me) return null;
    var s = shelterOf(cat); if (!s || typeof s.lat !== 'number') return null;
    return haversine(state.me.lat, state.me.lng, s.lat, s.lng);
  }

  function city(s) {
    return s && (I18N.pick(s.city_zh, s.city) || s.name);
  }
  function fold(text) {
    return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  function archiveLabel(cat) {
    if (cat.status === 'adoptable') return I18N.t('archivedListed');
    if (cat.status === 'adopted') return I18N.t('archivedAdopted');
    if (cat.status === 'removed') return I18N.t('archivedRemoved');
    var s = shelterOf(cat);
    return (s && s.scope) ? I18N.t(s.scope) : I18N.t('unknown');
  }
  function badge(cat) {
    return '<span class="badge badge-status-' + escapeHtml(cat.status) + '">' + escapeHtml(archiveLabel(cat)) + '</span>';
  }
  function external(url, label, context) {
    if (!/^https:\/\//.test(url)) return '';
    return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' +
      escapeHtml([label, context].filter(Boolean).join(' · ')) + '">' + escapeHtml(label) + '&nbsp;<span aria-hidden="true">↗</span></a>';
  }
  function localPhoto(cat) {
    return /^assets\/img\/cats\/[\w.-]+\.(?:png|webp|jpe?g)$/i.test(cat.thumb_path || '') ? cat.thumb_path : '';
  }
  function pixels(box, cat) {
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    box.replaceChildren(cv, el('<span class="px-badge">' + I18N.t('pixel') + '</span>'));
    requestAnimationFrame(function () { if (cv.isConnected) PX.draw(cv, cat); });
  }
  function portrait(box, cat, featured) {
    var photo = localPhoto(cat);
    if (!photo || (!featured && state.pixels)) return pixels(box, cat);
    var img = new Image();
    img.alt = '';
    img.loading = featured ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.onerror = function () { pixels(box, cat); };
    img.src = photo;
    box.appendChild(img);
  }
  function renderPortraits() {
    // A small fixed selection. Never promote a removed entry or an unavailable shard.
    var picks = ['generic-zaragoza_es-10827', 'socrata-king_county_wa-A747025', 'socrata-montgomery_md-A542099'];
    var wrap = $('portraits');
    wrap.replaceChildren();
    picks.map(D.getCat).forEach(function (cat) {
      if (!cat || !localPhoto(cat) || cat.status === 'removed' || cat.status === 'adopted') return;
      var button = el('<button type="button"><span class="portrait"></span><span class="caption"><b>' +
        escapeHtml(cat.name) + '</b><span>' + escapeHtml(city(shelterOf(cat))) + '</span></span></button>');
      portrait(button.querySelector('.portrait'), cat, true);
      button.addEventListener('click', function () { openModal(cat); });
      wrap.appendChild(button);
    });
  }
  function counted(cat) {
    return state.f.includeAdopted || (cat.status !== 'adopted' && cat.status !== 'removed');
  }

  // ---------- filters ----------
  function pass(cat) {
    var f = state.f;
    if (f.photos && !localPhoto(cat)) return false;
    if (!counted(cat)) return false;
    if (f.source && shelterOf(cat).scope !== f.source) return false;
    if (f.shelter && cat.shelter_id !== f.shelter) return false;
    if (f.region) { var s = shelterOf(cat); if (!s || s.region !== f.region) return false; }
    if (f.color && (cat.colors || []).indexOf(f.color) === -1) return false;
    if (f.pattern && cat.pattern !== f.pattern) return false;
    if (f.coat && cat.coat_length !== f.coat) return false;
    if (f.age && cat.age_bucket !== f.age) return false;
    if (f.sex && cat.sex !== f.sex) return false;
    if (f.search) {
      var s2 = shelterOf(cat);
      var hay = [cat.name, cat.source_id, cat.id, cat.breed_primary, cat.breed_secondary, I18N.breed(cat.breed_primary, 'zh'),
        s2 && s2.name, s2 && s2.city, s2 && s2.city_zh, s2 && s2.state].filter(Boolean);
      if (!fold(hay.join(' ')).includes(fold(f.search))) return false;
    }
    return true;
  }

  function filtered() {
    var list = D.cats.filter(pass);
    var sort = state.sort;
    list.sort(function (a, b) {
      if (sort === 'distance' && state.me) { var da = distOf(a), db = distOf(b); return (da == null ? 1e9 : da) - (db == null ? 1e9 : db); }
      if (sort === 'name') return (a.name || '').localeCompare(b.name || '');
      if (sort === 'age') return ageRank(a) - ageRank(b);
      // The date is the unit shown on the page. Keep view switching stable
      // and lead with original photos among records collected on the same day.
      var byDate = (b.first_seen || '').slice(0, 10).localeCompare((a.first_seen || '').slice(0, 10));
      return byDate || Number(!!localPhoto(b)) - Number(!!localPhoto(a));
    });
    return list;
  }
  function ageRank(c) { return { kitten: 0, young: 1, adult: 2, senior: 3 }[c.age_bucket] != null ? { kitten: 0, young: 1, adult: 2, senior: 3 }[c.age_bucket] : 9; }

  // ---------- render ----------
  function swatch(tok) { return '<span class="swatch" style="background:' + I18N.enumHex(tok) + '"></span>'; }

  function renderGrid(keepPage) {
    if (!keepPage) state.page = 0;
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    state.page = Math.max(0, Math.min(state.page, pages - 1));
    var start = state.page * PAGE_SIZE, end = Math.min(start + PAGE_SIZE, list.length);
    var countText = list.length + (I18N.isEn() ? ' records' : ' 份');
    if (list.length) {
      countText += ' · ' + I18N.t('resultsRange').replace('{start}', start + 1).replace('{end}', end);
    }
    if (D.failedShards.length) countText += ' · ' + I18N.t('partialResults');
    $('result-count').textContent = countText;
    $('cat-pagination').classList.toggle('hidden', pages === 1);
    $('cat-prev').disabled = state.page === 0;
    $('cat-next').disabled = state.page === pages - 1;
    $('cat-page').textContent = I18N.t('pageRange').replace('{page}', state.page + 1).replace('{pages}', pages);
    var shown = list.slice(start, end);
    $('nickname-note').hidden = !shown.some(function (c) { return c.name_unverified; });
    var grid = $('cat-grid'), empty = $('cat-empty');
    grid.innerHTML = '';
    empty.textContent = I18N.t(D.failedShards.length ? 'partialEmpty' : 'noResults');
    if (!list.length) { empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    var frag = document.createDocumentFragment();
    shown.forEach(function (cat) {
      var s = shelterOf(cat), dist = distOf(cat);
      var stage = I18N.enumLabel('age_bucket', cat.age_bucket).split(' (')[0];
      var meta = [stage || I18N.age(cat), I18N.enumLabel('sex', cat.sex)].filter(Boolean).join(' · ');
      var loc = s ? city(s) + ', ' + (s.state || s.country) : '';
      if (dist != null) loc += ' · ' + Math.round(dist) + (I18N.isEn() ? ' km' : ' 公里');
      var colors = (cat.colors || []).map(function (token) { return I18N.enumLabel('colors', token); });
      var marks = colors.concat([I18N.enumLabel('patterns', cat.pattern), I18N.enumLabel('coat', cat.coat_length)]).filter(Boolean).join(' · ');
      var dots = (cat.colors || []).map(swatch).join('');
      var card = el(
        '<button type="button" class="cat-card" data-id="' + escapeHtml(cat.id) + '" aria-label="' +
        escapeHtml([cat.name, cat.name_unverified && I18N.t('nickname'), loc, archiveLabel(cat), I18N.breed(cat.breed_primary), meta, marks].filter(Boolean).join(' · ')) + '">' +
        '<span class="cat-media"></span>' +
        '<span class="cat-body">' +
          '<span class="cat-name"><strong>' + escapeHtml(cat.name) + (cat.name_unverified ? '*' : '') + '</strong><span aria-hidden="true">' + dots + '</span></span>' +
          '<span class="cat-meta">' + escapeHtml([I18N.breed(cat.breed_primary), meta].filter(Boolean).join(' · ')) + '</span>' +
          '<span class="cat-meta">' + escapeHtml(loc) + '</span>' + badge(cat) +
        '</span></button>');
      portrait(card.querySelector('.cat-media'), cat, false);
      card.addEventListener('click', function () { openModal(cat); });
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]; }); }

  // ---------- modal ----------
  function openModal(cat) {
    var s = shelterOf(cat);
    var body = $('cat-modal-body');
    var photo = localPhoto(cat);
    var per = PERSONA.forCat(cat);
    var rows = [
      ['detID', cat.source_id],
      ['detBreed', [I18N.breed(cat.breed_primary), I18N.breed(cat.breed_secondary)].filter(Boolean).join(' / ')],
      ['detAge', [I18N.age(cat), I18N.enumLabel('age_bucket', cat.age_bucket)].filter(Boolean).join(' · ')],
      ['detBirth', cat.birth_estimate || '—'],
      ['detSex', I18N.enumLabel('sex', cat.sex) + (cat.spayed_neutered ? (I18N.isEn() ? ' · fixed' : ' · 已绝育') : '')],
      ['detColor', (cat.colors || []).map(function (c) { return swatch(c) + escapeHtml(I18N.enumLabel('colors', c)); }).join('  '), true],
      ['detPattern', I18N.enumLabel('patterns', cat.pattern)],
      ['detCoat', I18N.enumLabel('coat', cat.coat_length)],
      ['detSize', I18N.enumLabel('size', cat.size)],
      ['detStatus', archiveLabel(cat)],
      ['detShelter', s ? (s.name + (s.city ? ' — ' + s.city + ', ' + (s.state || s.country) : '')) : '—'],
      ['detSeen', (cat.first_seen || '').slice(0, 10)]
    ];
    var kv = rows.map(function (r) { return '<dt>' + I18N.t(r[0]) + '</dt><dd>' + (r[2] ? r[1] : escapeHtml(r[1] || '—')) + '</dd>'; }).join('');
    var goodLis = per.good.map(function (x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') || '<li class="text-faint">—</li>';
    var quirkLis = per.quirk.map(function (x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') || '<li class="text-faint">—</li>';

    body.innerHTML =
      '<h3 id="cat-modal-title">' + escapeHtml(cat.name) + (cat.name_unverified ? ' <small>* ' + I18N.t('nickname') + '</small>' : '') + ' ' + badge(cat) + '</h3>' +
      '<div class="modal-summary"><span>' + escapeHtml(city(s)) + ' · ' + escapeHtml((cat.first_seen || '').slice(0, 10)) + '</span>' +
        (s ? external(s.adoption_url, I18N.t('mAdopt'), city(s)) : '') + '</div>' +
      '<p class="modal-note">' + I18N.t('modalNote') + '</p>' +
      '<div class="cat-hero">' + (photo ? '<figure><div class="frame" id="modal-photo"></div><figcaption>' + I18N.t('mPhoto') + '</figcaption></figure>' : '') +
        '<figure><div class="frame"><canvas id="modal-cat"></canvas></div><figcaption>' + I18N.t('mGen') + '</figcaption></figure>' +
      '</div>' +
      '<p class="modal-note">' + (photo ? '' : I18N.t('noPhoto') + ' · ') + I18N.t('mGenNote') + '</p>' +
      '<div class="modal-summary"><h4>' + I18N.t('mDetails') + '</h4>' +
        (s ? external(s.source_url, I18N.t('mSource'), s.dataset) : '') + '</div>' +
      '<dl class="kv">' + kv + '</dl>' +
      '<details><summary>' + I18N.t('mPersona') + '</summary><p class="modal-note">' + I18N.t('mPersonaNote') + '</p>' +
        '<div class="persona">' +
          '<div class="persona-col"><h5>' + I18N.t('mGood') + '</h5><ul>' + goodLis + '</ul></div>' +
          '<div class="persona-col"><h5>' + I18N.t('mQuirk') + '</h5><ul>' + quirkLis + '</ul></div>' +
        '</div>' +
      '</details>';

    if (photo) {
      var photoBox = $('modal-photo');
      var image = new Image();
      image.alt = cat.name;
      image.onerror = function () { photoBox.textContent = I18N.t('noPhoto'); };
      image.src = photo;
      photoBox.appendChild(image);
    }
    modalReturnFocus = document.activeElement;
    $('cat-modal').classList.remove('hidden');
    $('cat-modal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('cat-modal').querySelector('.modal-panel').scrollTop = 0;
    var close = $('cat-modal').querySelector('[data-close-modal]');
    if (close) close.focus({ preventScroll: true });
    if (modalStop) { modalStop(); modalStop = null; }
    var cv = $('modal-cat');
    var id = requestAnimationFrame(function () {
      if (!cv.isConnected || $('cat-modal').classList.contains('hidden')) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) PX.draw(cv, cat);
      else modalStop = PX.animate(cv, cat);
    });
    modalStop = function () { cancelAnimationFrame(id); };
  }
  function closeModal() {
    var modal = $('cat-modal');
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden'); modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (modalStop) { modalStop(); modalStop = null; }
    if (modalReturnFocus && typeof modalReturnFocus.focus === 'function') modalReturnFocus.focus({ preventScroll: true });
    modalReturnFocus = null;
  }
  function trapModalFocus(e) {
    var modal = $('cat-modal');
    if (e.key !== 'Tab' || modal.classList.contains('hidden')) return;
    var nodes = modal.querySelectorAll('summary,a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  // City buttons work even when one of the optional map scripts is unavailable.
  function countFor(id) { return D.catsForShelter(id).filter(counted).length; }
  function includedShelters() {
    var missing = D.failedShards.map(function (shard) { return shard.region; });
    return D.shelters.filter(function (s) { return missing.indexOf(s.region) < 0; });
  }
  function selectShelter(id) {
    var s = D.getShelter(id);
    if (!s) return;
    state.f.shelter = state.f.shelter === id ? '' : id;
    if (state.f.photos && !D.catsForShelter(id).some(localPhoto)) {
      state.f.photos = false;
      $('f-photos').checked = false;
    }
    if (state.f.source && state.f.source !== s.scope) {
      state.f.source = '';
      $('f-source').value = '';
    }
    if (state.f.region && state.f.region !== s.region) {
      state.f.region = '';
      $('f-region').value = '';
    }
    renderShelterPill(); renderGrid();
    $('result-count').focus({ preventScroll: true });
    $('browse').scrollIntoView({ block: 'start' });
  }
  function renderDirectory() {
    var rows = $('shelter-list');
    var loaded = includedShelters();
    rows.replaceChildren();
    var ordered = D.shelters.slice().sort(function (a, b) { return a.lng - b.lng; });
    ordered.forEach(function (s) {
      var missing = loaded.indexOf(s) < 0;
      var row = el('<div class="directory-row"><button type="button" data-city="' + escapeHtml(s.id) + '"' +
        (missing ? ' disabled' : '') + ' aria-pressed="' + (state.f.shelter === s.id) + '">' +
        '<span><strong>' + escapeHtml(city(s)) + '</strong> <small>' + escapeHtml(s.country === 'US' ? s.state : s.country) + '</small></span>' +
        '<span>' + (missing ? '—' : countFor(s.id)) + '</span></button>' +
        external(s.adoption_url, I18N.t('mAdopt'), city(s)) + '</div>');
      row.querySelector('button').addEventListener('click', function () { selectShelter(s.id); });
      rows.appendChild(row);
    });
    var checks = ordered.map(function (s) { return s.links_checked; }).filter(Boolean).sort();
    $('link-review').textContent = checks.length ? I18N.t('checked') + ' · ' + checks[0] : '';
  }
  function renderMap() {
    if (!ready) return;
    renderDirectory();
    if (!window.SHELTERCATS_MAP_FAILED && (!window.echarts || !window.WORLD_GEO)) return;
    try {
      if (!window.echarts || !window.WORLD_GEO || !MAP) throw new Error('Map library or geography unavailable');
      var shelters = includedShelters();
      MAP.render({
        shelters: shelters,
        sizeMax: Math.max.apply(null, [0].concat(shelters.map(function (s) { return D.catsForShelter(s.id).length; }))),
        includeAdopted: state.f.includeAdopted,
        me: state.me,
        countFor: countFor,
        onClick: selectShelter
      });
      $('library-warning').classList.add('hidden');
      $('map-reset').hidden = false;
    } catch (error) {
      $('library-warning').classList.remove('hidden');
      $('map-reset').hidden = true;
      console.warn('Shelter map unavailable', error);
    }
  }
  function renderShelterPill() {
    document.querySelectorAll('[data-city]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.city === state.f.shelter));
    });
    var wrap = $('shelter-filter');
    if (!state.f.shelter) { wrap.classList.add('hidden'); wrap.innerHTML = ''; return; }
    var s = D.getShelter(state.f.shelter);
    wrap.classList.remove('hidden');
    wrap.innerHTML = '<button type="button" class="chip-toggle active">' + escapeHtml(s ? s.name : state.f.shelter) + ' ×</button>';
    wrap.querySelector('button').addEventListener('click', function () {
      state.f.shelter = ''; renderShelterPill(); renderGrid();
    });
  }

  // ---------- filter UI population ----------
  function opt(v, label) { return '<option value="' + escapeHtml(v) + '">' + escapeHtml(label) + '</option>'; }
  function fillSelect(id, anyKey, group, tokens) {
    var sel = $(id);
    var html = opt('', I18N.t(anyKey));
    tokens.forEach(function (t) { html += opt(t, I18N.enumLabel(group, t)); });
    sel.innerHTML = html;
    var field = { 'f-region': 'region', 'f-color': 'color', 'f-pattern': 'pattern', 'f-coat': 'coat', 'f-age': 'age', 'f-sex': 'sex' }[id];
    sel.value = state.f[field] || '';
  }
  function presentTokens(group, accessor) {
    var counts = (D.manifest && D.manifest[group]) || null;
    if (counts) return Object.keys(counts);
    var set = {}; D.cats.forEach(function (c) { var v = accessor(c); (Array.isArray(v) ? v : [v]).forEach(function (x) { if (x) set[x] = 1; }); });
    return Object.keys(set);
  }
  function buildFilters() {
    fillSelect('f-region', 'anyRegion', 'regions', (D.enums && D.enums.regions_live) || []);
    fillSelect('f-color', 'anyColor', 'colors', presentTokens('color_counts', function (c) { return c.colors; }));
    fillSelect('f-pattern', 'anyPattern', 'patterns', presentTokens('pattern_counts', function (c) { return c.pattern; }));
    fillSelect('f-coat', 'anyCoat', 'coat', presentTokens('coat_counts', function (c) { return c.coat_length; }));
    fillSelect('f-age', 'anyAge', 'age_bucket', presentTokens('age_counts', function (c) { return c.age_bucket; }));
    fillSelect('f-sex', 'anySex', 'sex', presentTokens('sex_counts', function (c) { return c.sex; }));
    var scopes = Array.from(new Set(D.shelters.map(function (s) { return s.scope; }).filter(Boolean)));
    $('f-source').innerHTML = opt('', I18N.t('anySource')) + scopes.map(function (k) { return opt(k, I18N.t(k)); }).join('');
    $('f-source').value = state.f.source;
    var sortSel = $('f-sort');
    var sortHtml = opt('newest', I18N.t('sortNewest')) + opt('name', I18N.t('sortName')) + opt('age', I18N.t('sortAge'));
    if (state.me) sortHtml = opt('distance', I18N.t('nearMeOn')) + sortHtml;
    sortSel.innerHTML = sortHtml;
    sortSel.value = state.sort;
  }

  // ---------- KPIs / about / footer ----------
  function renderMeta() {
    var m = D.manifest || {};
    $('kpi-cats').textContent = D.cats.length;
    $('kpi-adoptable').textContent = D.cats.filter(function (cat) { return cat.status === 'adoptable'; }).length;
    var loaded = includedShelters();
    $('kpi-shelters').textContent = loaded.length;
    $('kpi-regions').textContent = new Set(loaded.map(function (s) { return s.region; })).size;
    $('kpi-photos').textContent = D.cats.filter(function (cat) { return cat.thumb_path; }).length;
    $('data-warning').classList.toggle('hidden', D.failedShards.length === 0);
    $('data-warning-text').textContent = I18N.t('partialData').replace('{loaded}', D.cats.length).replace('{total}', m.total_cats) +
      ' · ' + D.failedShards.map(function (s) { return I18N.enumLabel('regions', s.region); }).join(' · ');
    var dates = [m.snapshot_start, m.snapshot_end].filter(Boolean);
    $('snapshot-dates').textContent = Array.from(new Set(dates)).join(' – ');
    $('foot-updated').textContent = m.snapshot_end || (m.build_time || '').slice(0, 10);
    renderPortraits();
    $('about-body').innerHTML = D.shelters.map(function (s) {
      var detail = s.dataset ? I18N.t('detail_' + s.id) : '';
      return '<div class="source-row"><strong>' + escapeHtml(city(s)) + '</strong><span>' +
        external(s.source_url, s.dataset || s.name, city(s)) + '</span><span>' + escapeHtml(detail) + '</span></div>';
    }).join('');
  }

  // ---------- near me ----------
  var nearMeRequest = null;
  function renderNearMeButton() {
    var btn = $('btn-near');
    btn.textContent = nearMeRequest ? '…' : (state.me ? '📍 ' : '') + I18N.t('nearMe');
    btn.classList.toggle('active', !!state.me);
    btn.setAttribute('aria-label', I18N.t(nearMeRequest ? 'locationPending' : 'nearMe'));
    btn.setAttribute('aria-busy', String(!!nearMeRequest));
  }
  function nearMe() {
    if (!navigator.geolocation) { alert(I18N.t('locationUnavailable')); return; }
    // getCurrentPosition 无法取消；只有当前请求的回调可以生效。
    var request = {};
    nearMeRequest = request;
    renderNearMeButton();
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (nearMeRequest !== request) return;
      nearMeRequest = null;
      state.me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      state.sort = 'distance';
      renderNearMeButton();
      buildFilters(); renderMap(); renderGrid();
      try { if (MAP) MAP.focus(state.me.lng, state.me.lat, 3); } catch (_) {}
    }, function (error) {
      if (nearMeRequest !== request) return;
      nearMeRequest = null;
      renderNearMeButton();
      var code = error && error.code;
      alert(I18N.t(code === 1 ? 'locationDenied' : code === 3 ? 'locationTimeout' : 'locationUnavailable'));
    }, { timeout: 10000 });
  }

  // ---------- bind ----------
  function bind() {
    function changePage(delta) {
      state.page += delta; renderGrid(true);
      $('result-count').focus({ preventScroll: true });
      $('browse').scrollIntoView({ block: 'start' });
    }
    window.addEventListener('shelter-map-load', renderMap);
    $('map-reset').addEventListener('click', function () { if (MAP) MAP.reset(); });
    ['view-photos', 'view-pixels'].forEach(function (id) {
      $(id).addEventListener('click', function () {
        state.pixels = id === 'view-pixels';
        $('view-photos').setAttribute('aria-pressed', String(!state.pixels));
        $('view-pixels').setAttribute('aria-pressed', String(state.pixels));
        renderGrid(true);
      });
    });
    $('cat-prev').addEventListener('click', function () { changePage(-1); });
    $('cat-next').addEventListener('click', function () { changePage(1); });
    $('data-retry').addEventListener('click', boot);
    $('init-retry').addEventListener('click', boot);
    $('f-search').addEventListener('input', function (e) { state.f.search = e.target.value; renderGrid(); });
    [['f-region', 'region'], ['f-source','source'], ['f-color', 'color'], ['f-pattern', 'pattern'], ['f-coat', 'coat'], ['f-age', 'age'], ['f-sex', 'sex']].forEach(function (p) {
      $(p[0]).addEventListener('change', function (e) {
        state.f[p[1]] = e.target.value;
        var selected = D.getShelter(state.f.shelter);
        if (selected && e.target.value && ((p[1] === 'region' && selected.region !== state.f.region) ||
            (p[1] === 'source' && selected.scope !== state.f.source))) {
          state.f.shelter = '';
          renderShelterPill();
        }
        renderGrid();
      });
    });
    $('f-sort').addEventListener('change', function (e) {
      nearMeRequest = null;
      state.sort = e.target.value;
      renderNearMeButton(); renderGrid();
    });
    $('f-photos').addEventListener('change', function (e) { state.f.photos = e.target.checked; renderGrid(); });
    $('f-adopted').addEventListener('change', function (e) { state.f.includeAdopted = e.target.checked; renderGrid(); renderMap(); });
    $('btn-near').addEventListener('click', nearMe);
    renderNearMeButton();
    $('btn-reset').addEventListener('click', function () {
      nearMeRequest = null;
      state.f = { search: '', region: '', source: '', photos: false, color: '', pattern: '', coat: '', age: '', sex: '', includeAdopted: false, shelter: '' };
      state.me = null; state.sort = 'newest';
      renderNearMeButton();
      $('f-search').value = ''; $('f-adopted').checked = false; $('f-photos').checked = false;
      buildFilters(); renderShelterPill(); renderMap(); renderGrid();
    });
    document.querySelectorAll('[data-close-modal]').forEach(function (b) { b.addEventListener('click', closeModal); });
    $('cat-modal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); else trapModalFocus(e); });

    $('theme-toggle').addEventListener('click', function () {
      var dark = !document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark', dark);
      try { localStorage.setItem('shelter-cats-theme', dark ? 'dark' : 'light'); } catch (e) {}
      if (ready) renderMap();
    });
    $('lang-toggle').addEventListener('click', function () { I18N.toggleLang(); });
    I18N.onChange(function () {
      renderNearMeButton();
      if (ready) { buildFilters(); renderMeta(); renderShelterPill(); renderMap(); renderGrid(true); }
    });
  }

  // ---------- boot ----------
  async function boot() {
    if (loading) return;
    loading = true;
    $('data-retry').disabled = $('init-retry').disabled = true;
    $('browse').setAttribute('aria-busy', 'true');
    I18N.apply();
    try {
      await D.init();
    } catch (e) {
      $('init-error').classList.remove('hidden');
      console.warn('Shelter data load failed', e);
      return;
    } finally {
      loading = false;
      $('data-retry').disabled = $('init-retry').disabled = false;
      $('browse').setAttribute('aria-busy', 'false');
    }
    if (state.f.shelter && !includedShelters().some(function (s) { return s.id === state.f.shelter; })) state.f.shelter = '';
    ready = true;
    $('init-error').classList.add('hidden');
    buildFilters();
    renderMeta(); renderShelterPill(); renderGrid(); renderMap();
    I18N.apply();
  }

  function start() { bind(); boot(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.SHELTERCATS_APP = { state: state, renderGrid: renderGrid };
})();
