/**
 * ECharts wrappers for industrial software survey.
 * Chart colors read from :root CSS variables (industrial-software.css).
 */
(function () {
  'use strict';

  const I18N = () => window.INDUSTRIAL_I18N || {};
  const isEn = () => I18N().isEn && I18N().isEn();
  const charts = {};
  let echartsReady = false;

  function cssVar(name, fallback) {
    if (typeof document === 'undefined') return fallback || '';
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback || '';
  }

  function chartPalette() {
    return [
      cssVar('--color-chart-1'),
      cssVar('--color-chart-2'),
      cssVar('--color-chart-3'),
      cssVar('--color-chart-4'),
      cssVar('--color-chart-5'),
      cssVar('--color-chart-6'),
      cssVar('--color-chart-7'),
      cssVar('--color-chart-8'),
    ];
  }

  function loadEcharts() {
    if (window.echarts) { echartsReady = true; return Promise.resolve(); }
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/echarts@6.1.0/dist/echarts.min.js';
      s.crossOrigin = 'anonymous';
      s.integrity = 'sha384-C2iskrW/uPW46KzOjrvJIQo4YkV8lkD+QS0CrDN18IIPIpT/g2USu8bTP3nvmIAD';
      s.onload = () => { echartsReady = true; resolve(); };
      s.onerror = (e) => {
        const cdnErr = new Error('ECharts library failed to load from CDN (https://cdn.jsdelivr.net). This may be due to network connectivity or CDN availability.');
        reject(cdnErr);
      };
      document.head.appendChild(s);
    });
  }

  function destroy(id) {
    if (charts[id]) {
      if (charts[id].dispose) charts[id].dispose();
      else if (charts[id].destroy) charts[id].destroy();
      delete charts[id];
    }
  }

  /** L2 labels excluded from sunburst — kernel/meta/deprecated slices, not software categories. */
  const SUNBURST_EXCLUDE_L2 = new Set(['数字孪生', 'CAD内核', '三维建模']);

  /** Keep the domain selected in the index, chart and catalog identical. */
  const SUNBURST_L1_ORDER = ['研发设计', '生产制造', '经营管理', '基础平台'];

  function sunburstChartL1(raw) {
    return raw;
  }

  const TAXONOMY_L1_TOKENS = {
    '研发设计': '--color-taxonomy-rd',
    '生产制造': '--color-taxonomy-mfg',
    '经营管理': '--color-taxonomy-biz',
    '基础平台': '--color-taxonomy-ops',
  };

  function categoryL1Color(l1) {
    const mapped = sunburstChartL1(l1);
    const token = TAXONOMY_L1_TOKENS[mapped] || '--color-taxonomy-ops';
    return cssVar(token, cssVar('--color-taxonomy-ops'));
  }

  /** L2 slices inherit parent L1 soft taxonomy hue (not per-L2 hues). */
  function categoryColorForNode(name, parentL1) {
    if (TAXONOMY_L1_TOKENS[name]) return categoryL1Color(name);
    if (parentL1) return categoryL1Color(parentL1);
    const prods = window.INDUSTRIAL_CATALOG?.allProducts || [];
    const hit = prods.find((p) => p.category_l2 === name);
    if (hit) return categoryL1Color(hit.category_l1);
    return cssVar('--color-taxonomy-ops');
  }

  function buildSunburstTree() {
    const prods = window.INDUSTRIAL_CATALOG.allProducts || [];
    const l1L2 = {};
    prods.forEach((p) => {
      const l1 = sunburstChartL1(p.category_l1);
      const l2 = p.category_l2;
      if (!l1 || !l2 || SUNBURST_EXCLUDE_L2.has(l2)) return;
      if (!l1L2[l1]) l1L2[l1] = {};
      l1L2[l1][l2] = (l1L2[l1][l2] || 0) + 1;
    });
    const present = new Set(Object.keys(l1L2));
    const l1Order = SUNBURST_L1_ORDER.filter((l1) => present.has(l1))
      .concat([...present].filter((l1) => !SUNBURST_L1_ORDER.includes(l1)).sort());
    return l1Order
      .map((l1) => {
        const baseColor = categoryL1Color(l1);
        const children = Object.entries(l1L2[l1] || {})
          .map(([l2, value]) => ({
            name: l2, domain: l1, id: `${l1}:${l2}`,
            value,
            itemStyle: { color: baseColor },
          }))
          .sort((a, b) => b.value - a.value);
        const value = children.reduce((sum, c) => sum + c.value, 0);
        if (!value) return null;
        return {
          name: l1,
          value,
          itemStyle: { color: baseColor },
          children,
        };
      })
      .filter(Boolean);
  }

  function setSunburstHighlight(name) {
    const inst = charts.sunburst;
    if (!inst) return;
    inst.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    if (name) {
      inst.dispatchAction({ type: 'highlight', seriesIndex: 0, name });
    }
  }

  function isSunburstAtRoot() {
    const inst = charts.sunburst;
    if (!inst) return true;
    try {
      const series = inst.getModel().getSeriesByIndex(0);
      const viewRoot = series?.getViewRoot?.();
      const root = series?.getData()?.tree?.root;
      return !viewRoot || !root || viewRoot === root;
    } catch (_) {
      return true;
    }
  }

  /** ECharts sunburst drill-down does not reset via containPixel; use tree root id. */
  function resetSunburstView() {
    const inst = charts.sunburst;
    if (!inst) return false;
    inst.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    try {
      const series = inst.getModel().getSeriesByIndex(0);
      const root = series?.getData()?.tree?.root;
      const rootId = root?.getId?.();
      if (rootId != null) {
        inst.dispatchAction({ type: 'sunburstRootToNode', seriesIndex: 0, targetNodeId: rootId });
      } else if (typeof series?.resetViewRoot === 'function') {
        series.resetViewRoot();
        inst.render();
      }
      if (!isSunburstAtRoot() && typeof series?.resetViewRoot === 'function') {
        series.resetViewRoot();
        inst.render();
      }
      return isSunburstAtRoot();
    } catch (_) {
      return false;
    }
  }

  function clearSunburstVisual() {
    const inst = charts.sunburst;
    if (!inst) return;
    inst.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    if (!resetSunburstView()) {
      const opt = inst.getOption();
      const seriesOpt = opt?.series?.[0];
      if (seriesOpt?.data) {
        inst.setOption({ series: [{ type: 'sunburst', data: seriesOpt.data }] }, { notMerge: false, replaceMerge: ['series'] });
      }
    }
  }

  function renderSunburst(el, manifest, opts) {
    if (!echartsReady || !el || !manifest) return;
    destroy('sunburst');
    const inst = window.echarts.init(el);
    charts.sunburst = inst;

    const onSectorClick = typeof opts === 'function' ? opts : opts?.onSectorClick;
    const onReset = typeof opts === 'function' ? null : opts?.onReset;
    const activeFilter = typeof opts === 'function' ? '' : (opts?.activeFilter || '');

    const l1Children = buildSunburstTree();
    const countLabel = isEn() ? 'products' : '款产品';
    const borderColor = cssVar('--color-bg-elevated', '#ffffff');

    inst.setOption({
      color: chartPalette(),
      animation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      animationDuration: 360,
      tooltip: {
        trigger: 'item',
        formatter(params) {
          const path = (params.treePathInfo || [])
            .map((n) => I18N().categoryLabel(n.name))
            .filter((n) => n && n !== 'root')
            .join(' › ');
          return `${path}<br/><strong>${params.value}</strong> ${countLabel}`;
        },
      },
      series: [{
        type: 'sunburst',
        nodeClick: false,
        radius: ['15%', '90%'],
        data: l1Children,
        sort: 'desc',
        emphasis: { focus: 'ancestor' },
        label: {
          formatter: ({ name }) => {
            const compact = { '研发设计': 'R&D', '生产制造': 'Mfg', '经营管理': 'Mgmt', '基础平台': 'Platform', '工业互联网': 'IIoT', 'CAD 自动化': 'CAD API', '切片软件': 'Slicers' };
            return isEn() ? compact[name] || I18N().categoryLabel(name) : name;
          },
          color: '#101a1a',
          fontSize: 11,
          minAngle: 6,
          rotate: 'radial',
          overflow: 'truncate',
          width: 72,
        },
        labelLayout: { hideOverlap: true },
        levels: [
          {},
          {
            r0: '15%',
            r: '48%',
            label: { fontSize: 12, minAngle: 4, width: 62 },
          },
          {
            r0: '48%',
            r: '90%',
            label: { fontSize: 11, minAngle: 10, width: 62 },
          },
        ],
        itemStyle: { borderRadius: 4, borderWidth: 1, borderColor },
      }],
    });

    let clickedSeries = false;

    inst.on('click', (params) => {
      if (params.componentType !== 'series' || !params.name) return;
      clickedSeries = true;
      if (!onSectorClick) return;
      if (activeFilter && params.name === activeFilter && onReset) {
        onReset();
        return;
      }
      onSectorClick(params.name, params.data.domain);
      setTimeout(() => { clickedSeries = false; }, 50);
    });

    if (onReset) {
      inst.getZr().on('click', () => {
        setTimeout(() => {
          if (!clickedSeries) onReset();
          clickedSeries = false;
        }, 10);
      });

      inst.getZr().on('dblclick', (e) => {
        const w = inst.getWidth();
        const h = inst.getHeight();
        const cx = w / 2;
        const cy = h / 2;
        const dx = e.offsetX - cx;
        const dy = e.offsetY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxR = Math.min(w, h) / 2;
        if (dist <= maxR * 0.15) onReset();
      });
    }

    if (activeFilter) setSunburstHighlight(activeFilter);
  }

  function resizeAll() {
    Object.values(charts).forEach((c) => {
      if (c.resize) c.resize();
    });
  }

  window.INDUSTRIAL_CHARTS = {
    loadEcharts,
    renderSunburst,
    setSunburstHighlight,
    resetSunburstView,
    clearSunburstVisual,
    isSunburstAtRoot,
    resizeAll,
    destroy,
    chartPalette,
    categoryL1Color,
    categoryColorForNode,
    TAXONOMY_L1_TOKENS,
    cssVar,
    SUNBURST_EXCLUDE_L2,
    sunburstChartL1,
    buildSunburstTree,
  };

  window.addEventListener('resize', () => {
    setTimeout(resizeAll, 100);
  });
})();
