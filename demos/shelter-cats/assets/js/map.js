/* World map of shelters (ECharts geo + scatter, vendored WORLD_GEO, no API key).
   Shelters sized by cached cat count. window.SHELTERCATS_MAP */
(function () {
  'use strict';
  var I18N = window.SHELTERCATS_I18N;
  var chart = null, gate = null, registered = false, onClickCb = null;

  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

  function ensure() {
    if (!window.echarts || !window.WORLD_GEO) return null;
    if (!registered) { window.echarts.registerMap('world', window.WORLD_GEO); registered = true; }
    var el = document.getElementById('world-map');
    if (!el) return null;
    if (!chart) {
      chart = window.echarts.init(el, null, { renderer: 'canvas' });
      chart.on('click', function (p) {
        if (p.data && p.data._sid && onClickCb) onClickCb(p.data._sid);
      });
    }
    return chart;
  }

  function mapRoam() {
    if (gate) return gate.isInteractive();
    return !window.QrostTouchGate || !window.QrostTouchGate.coarsePointer();
  }

  // Square-root scale with a visible minimum; the full snapshot sets its domain.
  var startCenter = [-61, 39], startZoom = 2.24, lastOptions = null;
  function symSize(n, max) {
    // Preserve space between the two West Coast cities on a phone.
    var width = document.getElementById('world-map').clientWidth || 720;
    var diameter = Math.max(16, Math.min(36, width * 0.063));
    return Math.sqrt(6 * 6 + (diameter * diameter - 6 * 6) * n / max);
  }

  function render(opts) {
    var c = ensure();
    if (!c) return;
    lastOptions = opts;
    var shelters = opts.shelters || [];
    var countFor = opts.countFor || function () { return 0; };
    var snapshotMax = typeof opts.sizeMax === 'number' && isFinite(opts.sizeMax) && opts.sizeMax >= 0
      ? opts.sizeMax : Math.max.apply(null, [0].concat(shelters.map(function (s) { return countFor(s.id); })));
    var sizeMax = Math.max(1, snapshotMax);
    onClickCb = opts.onClick || onClickCb;
    var accent = cssVar('--accent');

    var points = shelters.filter(function (s) {
      return typeof s.lat === 'number' && typeof s.lng === 'number';
    }).map(function (s) {
      var n = countFor(s.id);
      return {
        name: s.name, value: [s.lng, s.lat],
        symbolSize: symSize(n, sizeMax),
        itemStyle: { color: accent, borderColor: 'rgba(255,255,255,.6)', borderWidth: 1, opacity: 0.92 },
        _sid: s.id, _shelter: s, _n: n
      };
    });

    // "you are here" marker (near-me)
    var meSeries = [];
    if (opts.me && typeof opts.me.lat === 'number') {
      meSeries.push({
        type: 'scatter', coordinateSystem: 'geo', z: 6,
        symbolSize: 10, data: [{ name: 'me', value: [opts.me.lng, opts.me.lat],
          itemStyle: { color: cssVar('--chart-2') } }]
      });
    }

    c.setOption({
      animation: false, backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item', confine: true, renderMode: 'richText',
        backgroundColor: cssVar('--bg-surface'), borderColor: cssVar('--border'),
        textStyle: { color: cssVar('--text') },
        formatter: function (p) {
          if (!p.data || !p.data._shelter) return '';
          var s = p.data._shelter;
          return s.name + '\n' + I18N.pick(s.city_zh, s.city) + ', ' + (s.state || s.country || '') +
            '\n' + p.data._n + (I18N.isEn() ? ' archived records' : ' 份档案');
        }
      },
      geo: {
        map: 'world', roam: mapRoam(), scaleLimit: { min: 1, max: 8 },
        left: 0, right: 0,
        center: opts.me ? [opts.me.lng, opts.me.lat] : startCenter,
        zoom: opts.me ? 3 : startZoom,
        itemStyle: { areaColor: cssVar('--map-land'), borderColor: cssVar('--map-border'), borderWidth: 0.5 },
        emphasis: { itemStyle: { areaColor: cssVar('--accent-soft') }, label: { show: false } },
        label: { show: false }, silent: true
      },
      series: [{
        type: 'scatter', coordinateSystem: 'geo', data: points,
        emphasis: { scale: 1.3 }, z: 5
      }].concat(meSeries)
    }, true);
    // attach/refresh emits onChange synchronously; geo must already exist.
    if (!gate && window.QrostTouchGate) {
      gate = window.QrostTouchGate.attach(document.getElementById('world-map'), {
        labels: function () {
          return {
            enable: I18N.t('mapTouchEnable'),
            disable: I18N.t('mapTouchDisable'),
          };
        },
        onChange: function (interactive) {
          if (chart) chart.setOption({ geo: { roam: interactive } });
        },
      });
    }
    if (gate) { gate.refresh(); gate.syncSurface(); }
    var legend = document.getElementById('map-legend');
    if (legend) {
      var samples = snapshotMax > 0 ? [Math.max(1, Math.round(sizeMax / 4)), Math.max(1, Math.round(sizeMax / 2)), sizeMax] : [0];
      samples = samples.filter(function (n, i) { return samples.indexOf(n) === i; });
      legend.innerHTML = '<span class="size-legend-title">' + I18N.t('mapSizeLegend') + '</span>' + samples.map(function (n) {
        var size = symSize(n, sizeMax);
        return '<span class="size-legend-item" data-legend-value="' + n + '"><span aria-hidden="true" class="size-legend-dot" style="width:' + size + 'px;height:' + size + 'px"></span>' + n + '</span>';
      }).join('') + '<span class="size-legend-note">' + I18N.t(opts.includeAdopted ? 'mapCountAll' : 'mapCountActive') + ' ' + I18N.t('mapSizeNote') + '</span>';
    }
  }

  function reset() {
    if (chart) chart.setOption({ geo: { center: startCenter, zoom: startZoom } });
  }
  function resize() {
    if (!chart) return;
    var options = chart.getOption().geo;
    var geo = Array.isArray(options) ? options[0] : options;
    chart.resize();
    if (lastOptions) render(lastOptions);
    chart.setOption({ geo: { center: geo.center, zoom: geo.zoom } });
  }
  window.addEventListener('resize', resize);

  window.SHELTERCATS_MAP = { render: render, resize: resize, reset: reset, focus: function (lng, lat, zoom) {
    if (chart) chart.setOption({ geo: { center: [lng, lat], zoom: zoom || 4 } });
  } };
})();
