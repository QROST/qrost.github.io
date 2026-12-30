/**
 * China Industrial Software Survey — main app.
 */
(function () {
  'use strict';

  const I18N = () => window.INDUSTRIAL_I18N || {};
  const CAT = () => window.INDUSTRIAL_CATALOG || {};
  const CHARTS = () => window.INDUSTRIAL_CHARTS || {};
  const CMP = () => window.INDUSTRIAL_COMPARE || {};

  /** L2 buckets with a single canonical product_type (1:1 for category filter aliasing). */
  const L2_CANONICAL_PRODUCT_TYPE = {
    CAE: 'cae_solver',
    CAM: 'cam',
    CAD互操作: 'cad_interop',
    'CAD 自动化': 'cad_automation',
    EDA: 'eda',
    PLM: 'plm',
    BIM: 'bim',
    GIS: 'gis',
    MES: 'mes',
    DCS: 'dcs',
    SCADA: 'scada',
    ERP: 'erp',
    切片软件: 'slicer',
    工业互联网: 'iiot_platform',
    半导体CIM: 'cim',
    MBSE: 'mbse',
    EAM: 'eam',
  };

  const state = {
    filterOrigin: '',
    filterDomain: '',
    filterL2: '',
    filterVendor: '',
    filterKernel: '',
    search: '',
    sortKey: 'name',
    sortDir: 1,
    kernelSortKey: 'name',
    kernelSortDir: 1,
  };

  let filtered = [];
  let modalProductId = null;
  let modalKernelId = null;
  let modalPolicyId = null;
  let timelineCategoryFilter = '';
  let policyTypeFilter = '';
  const dialogStack = [];
  const dialogReturnFocus = new Map();

  const POLICY_TYPE_LABELS = {
    zh: { fyp: '五年规划', 'two-sessions': '两会', ministry: '部委文件', program: '国家专项', standard: '标准规范', fund: '产业基金', statistic: '统计与研究' },
    en: { fyp: 'Five-Year Plan', 'two-sessions': 'Two Sessions', ministry: 'Ministry doc', program: 'National program', standard: 'Standard', fund: 'Industry fund', statistic: 'Statistics & research' },
  };
  function policyTypeLabel(tp) {
    if (!tp) return '';
    const m = POLICY_TYPE_LABELS[I18N().isEn() ? 'en' : 'zh'];
    return (m && m[tp]) || tp;
  }

  function t(k) { return I18N().t ? I18N().t(k) : k; }

  function tFmt(k, vars) {
    let s = t(k);
    if (vars) Object.keys(vars).forEach((key) => { s = s.replace(`{${key}}`, vars[key]); });
    return s;
  }

  function lockBodyScroll() { document.body.style.overflow = 'hidden'; }
  function unlockBodyScroll() {
    const productOpen = !document.getElementById('product-modal')?.classList.contains('hidden');
    const compareOpen = !document.getElementById('compare-modal')?.classList.contains('hidden');
    const kernelOpen = !document.getElementById('kernel-modal')?.classList.contains('hidden');
    const policyOpen = !document.getElementById('policy-modal')?.classList.contains('hidden');
    if (!productOpen && !compareOpen && !kernelOpen && !policyOpen) document.body.style.overflow = '';
  }

  function showDialog(backdrop, closeButtonId) {
    if (!backdrop) return;
    const opening = backdrop.classList.contains('hidden');
    if (opening) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body && !backdrop.contains(active)) {
        dialogReturnFocus.set(backdrop.id, active);
      }
      const oldIndex = dialogStack.indexOf(backdrop.id);
      if (oldIndex >= 0) dialogStack.splice(oldIndex, 1);
      dialogStack.push(backdrop.id);
    }
    backdrop.classList.remove('hidden');
    backdrop.setAttribute('aria-hidden', 'false');
    lockBodyScroll();
    document.getElementById(closeButtonId)?.focus();
  }

  function hideDialog(backdrop) {
    if (!backdrop || backdrop.classList.contains('hidden')) return false;
    backdrop.classList.add('hidden');
    backdrop.setAttribute('aria-hidden', 'true');
    const stackIndex = dialogStack.lastIndexOf(backdrop.id);
    if (stackIndex >= 0) dialogStack.splice(stackIndex, 1);
    unlockBodyScroll();
    const trigger = dialogReturnFocus.get(backdrop.id);
    dialogReturnFocus.delete(backdrop.id);
    if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    return true;
  }

  function topDialog() {
    while (dialogStack.length) {
      const dialog = document.getElementById(dialogStack[dialogStack.length - 1]);
      if (dialog && !dialog.classList.contains('hidden')) return dialog;
      dialogStack.pop();
    }
    return null;
  }

  function trapDialogFocus(event, dialog) {
    const focusable = [...dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((el) => !el.closest('.hidden') && el.getAttribute('aria-hidden') !== 'true');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!dialog.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function kernelOriginBadgeClass(o) {
    if (o === 'domestic') return 'badge-domestic';
    if (o === 'open_source') return 'badge-oss';
    return 'badge-international';
  }

  function kernelOriginLabel(o) {
    return I18N().labelForKernelField('origin', o);
  }

  function kernelLicenseLabel(m) {
    return I18N().labelForKernelField('license_model', m);
  }

  function chartL1(raw) {
    if (CHARTS().sunburstChartL1) return CHARTS().sunburstChartL1(raw);
    return raw;
  }

  function computeLiveL1Counts(products) {
    const counts = {};
    (products || []).forEach((p) => {
      const l1 = chartL1(p.category_l1);
      if (!l1) return;
      counts[l1] = (counts[l1] || 0) + 1;
    });
    return counts;
  }

  function l1BadgeClass(l1) {
    const mapped = chartL1(l1);
    if (mapped === '研发设计') return 'badge-rd';
    if (mapped === '生产制造') return 'badge-mfg';
    if (mapped === '经营管理') return 'badge-biz';
    if (mapped === '运维服务') return 'badge-plat';
    return 'badge-plat';
  }

  function originBadgeClass(o) {
    if (o === 'domestic') return 'badge-domestic';
    if (o === 'joint_venture') return 'badge-jv';
    if (o === 'open_source') return 'badge-oss';
    return 'badge-international';
  }

  function matchesProductTypeFilter(p, productType) {
    if (!productType) return true;
    if (p.product_type === productType) return true;
    const l2 = p.category_l2;
    return !!(l2 && L2_CANONICAL_PRODUCT_TYPE[l2] === productType);
  }

  function matchesCategoryFilter(p, filterL2) {
    return !filterL2 || p.category_l2 === filterL2 || p.category_l1 === filterL2;
  }

  function applyFilters() {
    let list = CAT().allProducts || [];
    if (state.filterOrigin) list = list.filter((p) => p.origin === state.filterOrigin);
    if (state.filterDomain) list = list.filter(p => p.category_l1 === state.filterDomain);
    if (state.filterL2) list = list.filter((p) => matchesCategoryFilter(p, state.filterL2));
    if (state.filterVendor) list = list.filter((p) => p.vendor_id === state.filterVendor);
    if (state.filterKernel) list = list.filter((p) => p.kernel_id === state.filterKernel);
    if (state.search) {
      const q = state.search.trim().toLowerCase();
      list = list.filter((p) => {
        const v = CAT().getVendor(p.vendor_id);
        return [p.name_zh, p.name_en, p.id, v?.name_zh, v?.name_en, p.category_l2,
          I18N().categoryLabel(p.category_l2), CAT().productKernelLabel(p)].join(' ').toLowerCase().includes(q);
      });
    }
    const key = state.sortKey;
    // Order the two level columns by their published scale, not by enum spelling.
    const scale = {
      maturity: ['experimental', 'mid', 'high', 'mission_critical'],
      localization_depth: ['none', 'pilot', 'partial', 'core'],
    }[key];
    const labels = {
      vendor_id: (p) => I18N().vendorName(CAT().getVendor(p.vendor_id)) || p.vendor_id,
      category_l2: (p) => I18N().categoryLabel(p.category_l2),
      origin: (p) => I18N().originLabel(p.origin),
      name: I18N().productName,
    };
    const collator = new Intl.Collator(I18N().isEn() ? 'en' : 'zh', { numeric: true });
    list = list.slice().sort((a, b) => {
      const delta = scale ? scale.indexOf(a[key]) - scale.indexOf(b[key])
        : collator.compare(labels[key](a), labels[key](b));
      return delta * state.sortDir;
    });
    filtered = list;
    return list;
  }

  function renderKpis(manifest) {
    const prods = CAT().allProducts || [];
    const liveL1 = computeLiveL1Counts(prods);
    if (manifest) manifest.live_l1_counts = liveL1;

    window.INDUSTRIAL_OVERVIEW.render();
    const built = document.getElementById('footer-built-at');
    if (built && manifest?.data_version) built.textContent = manifest.data_version;
  }

  function toggleCompare(id) {
    if (CMP().getSlots().includes(id)) {
      CMP().removeProduct(id);
    } else {
      CMP().addProduct(id);
    }
    refreshCompare();
  }

  function markSortHeaders(selector, attr, activeKey, dir) {
    document.querySelectorAll(selector).forEach((th) => {
      if (th.dataset[attr] === activeKey) th.setAttribute('aria-sort', dir < 0 ? 'descending' : 'ascending');
      else th.removeAttribute('aria-sort');
    });
  }

  // Whether any catalog filter (beyond default) is active — drives the clear button.
  function catalogFiltersActive() {
    return !!(state.filterOrigin || state.filterDomain || state.filterL2 || state.filterKernel || state.search);
  }

  function updateCatalogClearBtn() {
    const btn = document.getElementById('catalog-clear-filters');
    if (btn) btn.hidden = !catalogFiltersActive();
  }

  function clearCatalogFilters() {
    state.filterOrigin = '';
    state.filterDomain = '';
    state.filterL2 = '';
    state.filterVendor = '';
    state.filterKernel = '';
    state.search = '';
    syncFilterUI();
    renderCatalogTable();
    renderSunburstChart();
  }

  function renderCatalogTable() {
    const tbody = document.getElementById('catalog-tbody');
    if (!tbody) return;
    const list = applyFilters();
    markSortHeaders('.catalog-table th[data-sort]', 'sort', state.sortKey, state.sortDir);
    updateCatalogClearBtn();
    tbody.innerHTML = '';
    const currentCompareSlots = CMP().getSlots();
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-slate-400">${t('noFilterMatch')}</td></tr>`;
      const ce = document.getElementById('catalog-count');
      if (ce) ce.textContent = 0;
      return;
    }
    list.forEach((p) => {
      const v = CAT().getVendor(p.vendor_id);
      const tr = document.createElement('tr');
      tr.dataset.productId = p.id;
      const inCompare = currentCompareSlots.includes(p.id);
      const compareBtnText = inCompare ? t('removeCompare') : t('addCompare');
      const compareBtnClass = inCompare ? 'compare-add-btn added' : 'compare-add-btn';

      tr.innerHTML = `
        <td class="px-3 py-2.5 border-b border-slate-100 col-sticky">
          <button type="button" class="catalog-open-detail font-medium text-slate-900">${I18N().productName(p)}</button>
        </td>
        <td class="px-3 py-2.5 border-b border-slate-100 text-slate-600">${I18N().vendorName(v) || p.vendor_id}</td>
        <td class="px-3 py-2.5 border-b border-slate-100">
          <span class="text-xs px-2 py-0.5 rounded ${l1BadgeClass(p.category_l1)}">${I18N().categoryLabel(p.category_l2)}</span>
        </td>
        <td class="px-3 py-2.5 border-b border-slate-100">
          <span class="badge-origin ${originBadgeClass(p.origin)}">${I18N().originLabel(p.origin)}</span>
        </td>
        <td class="px-3 py-2.5 border-b border-slate-100 text-slate-600">${I18N().maturityLabel(p.maturity)}</td>
        <td class="px-3 py-2.5 border-b border-slate-100 text-slate-600">${I18N().locLabel(p.localization_depth)}</td>
        <td class="px-3 py-2.5 border-b border-slate-100 no-print">
          <button type="button" class="text-xs ${compareBtnClass}" data-id="${p.id}">${compareBtnText}</button>
        </td>`;
      tr.addEventListener('click', (e) => {
        if (e.target.closest('.compare-add-btn')) return;
        openModal(p.id);
      });
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.compare-add-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCompare(btn.dataset.id);
      });
    });
    const countEl = document.getElementById('catalog-count');
    if (countEl) countEl.textContent = list.length;
  }

  function evidenceBadge(level) {
    const map = {
      audited: { zh: '审计/年报', en: 'Audited', cls: 'badge-evidence-audited' },
      case_study: { zh: '案例研究', en: 'Case study', cls: 'badge-evidence-case' },
      vendor_claim: { zh: '厂商披露', en: 'Vendor claim', cls: 'badge-evidence-vendor' },
      media: { zh: '媒体报道', en: 'Media', cls: 'badge-evidence-media' },
      candidate: { zh: '候选线索', en: 'Candidate lead', cls: 'badge-evidence-candidate' },
    };
    const e = map[level] || map.media;
    return `<span class="text-xs px-2 py-0.5 rounded ${e.cls}">${I18N().isEn() ? e.en : e.zh}</span>`;
  }

  function sourceScopeLabel(scope) {
    const labels = {
      entity_identity: { zh: '实体识别', en: 'Entity identity' },
      claim_evidence: { zh: '主张证据', en: 'Claim evidence' },
      candidate_lead: { zh: '候选线索', en: 'Candidate lead' },
    };
    const item = labels[scope] || labels.candidate_lead;
    return I18N().isEn() ? item.en : item.zh;
  }

  function sourceLink(s, fallback) {
    const detail = s.capability_keys?.length && (I18N().isEn() ? s.label_en : s.label_zh);
    const label = detail || s.title || fallback || s.url;
    const publisher = s.publisher || s.publisher_domain || '';
    return `<a href="${s.url}" class="text-link underline" target="_blank" rel="noopener">${label}</a>`
      + `<span class="source-authority">${publisher} · ${sourceScopeLabel(s.support_scope)}</span>`;
  }

  function sourceUrlLink(record, fallback) {
    return sourceLink({
      url: record.source_url,
      title: fallback,
      publisher: record.source_publisher,
      publisher_domain: record.source_publisher_domain,
      support_scope: record.source_support_scope,
    }, fallback);
  }

  function getMilestonesForProduct(productId) {
    const data = window.__breakthroughs;
    if (!data || !productId) return [];
    return (data.milestones || []).filter((m) => (m.product_ids || []).includes(productId));
  }

  // Reverse view: milestones where THIS (international) product was the incumbent
  // whose capability monopoly a domestic product broke.
  function getReverseMilestonesForProduct(productId) {
    const data = window.__breakthroughs;
    if (!data || !productId) return [];
    return (data.milestones || []).filter((m) => (m.incumbent_product_ids || []).includes(productId));
  }

  function scrollToMilestone(milestoneId) {
    const item = window.__breakthroughs.milestones.find(m => m.id === milestoneId);
    if (!item) return;
    if (timelineCategoryFilter && timelineCategoryFilter !== item.category_l2) {
      timelineCategoryFilter = '';
      document.getElementById('timeline-filter-category').value = '';
    }
    if (item.evidence_level === 'candidate') document.getElementById('timeline-candidates').checked = true;
    renderMilestoneCards(window.__breakthroughs);
    const node = document.getElementById('milestone-' + milestoneId);
    node.querySelector('details').open = true;
    node.querySelector('summary').focus({ preventScroll: true });
    node.scrollIntoView({ block: 'center' });
  }

  function evidenceSubset(items, key, pending) {
    document.getElementById(key + '-pending').textContent = '(' + items.filter(pending).length + ')';
    return document.getElementById(key + '-candidates').checked ? items : items.filter(r => !pending(r));
  }

  function renderMilestoneCards(breakthroughData) {
    const el = document.getElementById('milestone-list');
    if (!el || !breakthroughData) return;
    let items = (breakthroughData.milestones || []).slice();
    if (timelineCategoryFilter) {
      items = items.filter((m) => m.category_l2 === timelineCategoryFilter);
    }
    items = evidenceSubset(items, 'timeline', m => m.evidence_level === 'candidate');
    items.sort((a, b) => b.date.localeCompare(a.date));
    const countEl = document.getElementById('milestone-count');
    if (countEl) countEl.textContent = String(items.length);
    if (!items.length) {
      el.innerHTML = `<p class="atlas-note">${t('nothingFound')}</p>`;
      return;
    }
    el.innerHTML = items.map((m) => {
      const v = CAT().getVendor(m.vendor_id);
      const vendorLabel = I18N().vendorName(v) || m.vendor_id;
      const products = (m.product_ids || []).map((pid) => {
        const p = CAT().getProductById(pid);
        const name = p ? I18N().productName(p) : pid;
        return p
          ? `<button type="button" class="text-xs text-link underline milestone-product-link" data-product-id="${pid}">${name}</button>`
          : `<span class="text-xs text-slate-500">${pid}</span>`;
      }).join(' · ');
      const headline = I18N().isEn() ? m.headline_en : m.headline_zh;
      const beforeGap = I18N().isEn() ? m.before_gap_en : m.before_gap_zh;
      const achievement = I18N().isEn() ? m.achievement_en : m.achievement_zh;
      const stillMissing = I18N().isEn() ? m.still_missing_en : m.still_missing_zh;
      const metrics = (m.metrics || []).map((mt) => {
        const label = I18N().isEn() ? (mt.label_en || mt.label_zh) : mt.label_zh;
        return `<span class="metric-chip">${label}: <strong>${mt.value}</strong></span>`;
      }).join('');
      const sources = (m.sources || []).map((s, i) =>
        `<span class="milestone-source-item">${sourceLink(s, `source ${i + 1}`)}</span>`).join('');
      const displayDate = m.date_precision === 'year' ? m.date.slice(0, 4) : m.date;
      const capChip = m.capability_key
        ? `<span class="ms-cap-chip">${capLabel(m.capability_key)}</span>` : '';
      const incumbents = (m.incumbent_product_ids || []).map((pid) => {
        const p = CAT().getProductById(pid);
        const name = p ? I18N().productName(p) : pid;
        return p
          ? `<button type="button" class="text-xs text-link underline milestone-product-link" data-product-id="${pid}">${name}</button>`
          : `<span class="text-xs text-slate-500">${pid}</span>`;
      }).join(' · ');
      return `
      <article class="timeline-node" role="listitem" data-milestone-id="${m.id}" data-candidate="${m.evidence_level === 'candidate'}" id="milestone-${m.id}">
        <div class="timeline-marker" aria-hidden="true">
          <span class="timeline-dot"></span>
        </div>
        <div class="timeline-node-body">
          <details class="timeline-node-details">
            <summary class="timeline-row">
              <time class="timeline-row-date" datetime="${m.date}">${displayDate}</time>
              <span class="timeline-category-badge">${I18N().categoryLabel(m.category_l2)}</span>
              ${capChip}
              <span class="ms-row-headline">${m.evidence_level === 'candidate' ? evidenceBadge('candidate') + ' ' : ''}${headline}</span>
              <span class="ms-row-caret" aria-hidden="true">▸</span>
            </summary>
            <div class="timeline-node-detailbody">
              <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                <span>${vendorLabel}</span>
                ${products ? `<span>· ${t('milestoneProducts')}: ${products}</span>` : ''}
                ${incumbents ? `<span>· ${t('milestoneIncumbent')}: ${incumbents}</span>` : ''}
              </div>
              <div class="milestone-panels grid gap-2">
                <div class="milestone-panel milestone-panel-gap">
                  <div class="milestone-panel-label">${t('milestoneBefore')}</div>
                  <p class="text-sm text-slate-700">${beforeGap || '—'}</p>
                </div>
                <div class="milestone-panel milestone-panel-achieve">
                  <div class="milestone-panel-label">${t('milestoneAchieve')}</div>
                  <p class="text-sm text-slate-800">${achievement || '—'}</p>
                  ${metrics ? `<div class="flex flex-wrap gap-2 mt-2">${metrics}</div>` : ''}
                </div>
                ${stillMissing ? `<div class="milestone-panel milestone-panel-still">
                  <div class="milestone-panel-label">${t('milestoneStill')}</div>
                  <p class="text-sm text-slate-700">${stillMissing}</p>
                </div>` : ''}
              </div>
              <div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-2">
                ${evidenceBadge(m.evidence_level)}
                <span class="milestone-sources">${sources}</span>
              </div>
            </div>
          </details>
        </div>
      </article>`;
    }).join('');

    el.querySelectorAll('.milestone-product-link').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(btn.dataset.productId);
      });
    });
  }

  function parsePolicyYm(ym, deadline = false) {
    if (!ym) return null;
    const [y, m] = ym.split('-').map(Number);
    return y * 12 + (m || (deadline ? 12 : 1)) - 1;
  }

  function policyBarState(targetDeadline, nowMonths) {
    if (!targetDeadline) return 'ongoing';
    const end = parsePolicyYm(targetDeadline, true);
    if (end == null) return 'ongoing';
    if (end < nowMonths) return 'past';
    if (end - nowMonths <= 12) return 'nearing';
    return 'active';
  }

  function getPolicyById(id) {
    return (window.__policies?.policies || []).find((p) => p.id === id);
  }

  function renderPolicyModalBody(p) {
    const metric = I18N().isEn() ? p.metric_en : p.metric_zh;
    const unit = I18N().isEn() ? p.target_unit_en : p.target_unit_zh;
    const note = I18N().isEn() ? p.actual_note_en : p.actual_note_zh;
    const summary = I18N().isEn() ? p.summary_en : p.summary_zh;
    // Values are stored in the Chinese unit. 亿元 and 亿美元 are tenths of a billion.
    const scaled = (p.target_unit_zh === '亿元' && unit === 'CNY bn') ||
                   (p.target_unit_zh === '亿美元' && unit === 'USD bn');
    function metricText(value) {
      if (value == null) return '—';
      return (scaled ? value / 10 : value).toLocaleString(I18N().isEn() ? 'en-US' : 'zh-CN',
        { maximumFractionDigits: 5 }) + ' ' + (unit || '');
    }
    const targetStr = metricText(p.target_value);
    const actualStr = metricText(p.actual_value);
    const deadlineLabel = p.target_deadline
      ? `${t('policyGanttDeadline')}: ${p.target_deadline}`
      : t('policyGanttOngoing');
    const issuer = I18N().isEn() ? (p.issuer_en || p.issuer_zh) : (p.issuer_zh || p.issuer_en);
    const tagBits = [
      p.verification_status === 'candidate' ? evidenceBadge('candidate') : '',
      p.policy_type ? `<span class="policy-type-chip">${policyTypeLabel(p.policy_type)}</span>` : '',
      issuer ? `<span>${issuer}</span>` : '',
      p.doc_number ? `<span class="font-mono text-slate-600">${p.doc_number}</span>` : '',
    ].filter(Boolean).join(' · ');
    return `
      <div class="policy-modal-meta text-xs text-slate-500">
        <span>${t('policyGanttStart')}: <time>${p.date}</time></span>
        <span>${deadlineLabel}</span>
      </div>
      ${tagBits ? `<div class="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">${tagBits}</div>` : ''}
      ${summary ? `<p class="text-sm text-slate-600 mt-3">${summary}</p>` : ''}
      <dl class="policy-modal-metrics text-sm grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
        <div><dt class="text-slate-500 text-xs">${t('policyMetric')}</dt><dd class="text-slate-800">${metric}</dd></div>
        <div><dt class="text-slate-500 text-xs">${t('policyTarget')}</dt><dd class="text-slate-800 font-medium">${targetStr}</dd></div>
        <div><dt class="text-slate-500 text-xs">${t('policyActual')}${p.actual_as_of ? ' (' + p.actual_as_of + ')' : ''}</dt><dd class="text-slate-800">${actualStr}</dd></div>
      </dl>
      ${note ? `<p class="text-xs text-slate-500 mt-3">${note}</p>` : ''}
      ${renderPolicyDetail(p)}
      ${(p.sources || []).map(s => `<div class="text-xs mt-3">${sourceLink(s, t('policySource'))}</div>`).join('')}
      ${p.source_url && !(p.detail?.sources || []).some(s => s.url === p.source_url) ? `<div class="text-xs mt-3">${sourceUrlLink(p, `${t('policySource')} ↗`)}</div>` : ''}`;
  }

  // Rich directional block (additive): only renders when a node carries `detail`.
  function renderPolicyDetail(p) {
    const d = p.detail;
    if (!d) return '';
    const en = I18N().isEn();
    const pick = (zh, ena) => (en ? (ena || zh) : (zh || ena)) || '';
    const direction = pick(d.direction_zh, d.direction_en);
    const focus = pick(d.focus_zh, d.focus_en);
    const implications = pick(d.implications_zh, d.implications_en);
    const inits = (d.initiatives || []).map((it) => `<li>${pick(it.zh, it.en)}</li>`).join('');
    const related = (d.related || []).map((rid) => {
      const rp = getPolicyById(rid);
      if (!rp) return '';
      const label = en ? (rp.title_en || rp.title_zh) : (rp.title_zh || rp.title_en);
      return `<button type="button" class="policy-related-chip" data-policy-link="${rid}">${label}</button>`;
    }).filter(Boolean).join('');
    const sources = (d.sources || []).map((s) => {
      const label = pick(s.label_zh, s.label_en) || s.url;
      return `<li>${sourceLink(Object.assign({}, s, { title: `${label} ↗` }), label)}</li>`;
    }).join('');
    const confCls = d.confidence ? `policy-conf policy-conf--${d.confidence}` : '';
    return `
      <div class="policy-detail mt-4">
        ${direction ? `<div class="policy-detail-block">
          <h4 class="policy-detail-h">${t('policyDirection')}</h4>
          <p class="text-sm text-slate-700">${direction}</p>
        </div>` : ''}
        ${inits ? `<div class="policy-detail-block">
          <h4 class="policy-detail-h">${t('policyInitiatives')}</h4>
          <ul class="policy-init-list text-sm text-slate-700">${inits}</ul>
        </div>` : ''}
        ${focus ? `<div class="policy-detail-block">
          <h4 class="policy-detail-h">${t('policyFocus')}</h4>
          <p class="text-sm text-slate-700">${focus}</p>
        </div>` : ''}
        ${implications ? `<div class="policy-detail-block policy-impl">
          <h4 class="policy-detail-h">${t('policyImplications')}</h4>
          <p class="text-sm text-slate-800">${implications}</p>
        </div>` : ''}
        ${related ? `<div class="policy-detail-block">
          <h4 class="policy-detail-h">${t('policyRelated')}</h4>
          <div class="policy-related-wrap">${related}</div>
        </div>` : ''}
        ${sources ? `<div class="policy-detail-block">
          <h4 class="policy-detail-h">${t('policySources')} ${d.confidence ? `<span class="${confCls}">${t('policyConf')}: ${t('policyConf_' + d.confidence)}</span>` : ''}</h4>
          <ul class="policy-source-list text-xs">${sources}</ul>
        </div>` : ''}
      </div>`;
  }

  function openPolicyModal(id) {
    const p = getPolicyById(id);
    if (!p) return;
    const backdrop = document.getElementById('policy-modal');
    const titleEl = document.getElementById('policy-modal-title');
    const bodyEl = document.getElementById('policy-modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;
    modalPolicyId = id;
    titleEl.textContent = I18N().isEn() ? p.title_en : p.title_zh;
    bodyEl.innerHTML = renderPolicyModalBody(p);
    bodyEl.querySelectorAll('[data-policy-link]').forEach((btn) => {
      btn.addEventListener('click', () => openPolicyModal(btn.dataset.policyLink));
    });
    showDialog(backdrop, 'policy-modal-close');
  }

  function closePolicyModal() {
    const backdrop = document.getElementById('policy-modal');
    if (!hideDialog(backdrop)) return;
    modalPolicyId = null;
  }

  function renderPolicyNodes(policies) {
    const el = document.getElementById('policy-list');
    if (!el || !policies) return;
    let items = (policies.policies || []).slice().sort((a, b) => a.date.localeCompare(b.date));
    if (policyTypeFilter) items = items.filter((p) => (p.policy_type || '') === policyTypeFilter);
    items = evidenceSubset(items, 'policy', p => p.verification_status === 'candidate');
    const countEl = document.getElementById('policy-count');
    if (countEl) countEl.textContent = String(items.length);
    if (!items.length) {
      el.innerHTML = `<p class="atlas-note">${t('nothingFound')}</p>`;
      return;
    }

    const now = new Date();
    const nowMonths = now.getFullYear() * 12 + now.getMonth();

    const monthValues = [];
    items.forEach((p) => {
      const start = parsePolicyYm(p.date);
      if (start != null) monthValues.push(start);
      const end = p.target_deadline ? parsePolicyYm(p.target_deadline, true) : start;
      if (end != null) monthValues.push(end);
    });
    const rangeMin = Math.min(...monthValues) - 3;
    const rangeMax = Math.max(...monthValues) + 3;
    const rangeSpan = Math.max(rangeMax - rangeMin, 1);
    const toPct = (months) => ((months - rangeMin) / rangeSpan) * 100;

    const startYear = Math.floor(rangeMin / 12);
    const endYear = Math.ceil(rangeMax / 12);
    const yearSpan = endYear - startYear;
    const tickStep = yearSpan > 30 ? 5 : yearSpan > 15 ? 3 : 2;
    const axisTicks = [];
    for (let y = startYear; y <= endYear; y += 1) {
      if (y === startYear || y === endYear || (y - startYear) % tickStep === 0) {
        axisTicks.push({ year: y, left: toPct(y * 12) });
      }
    }

    const axisHtml = axisTicks.map((tick) =>
      `<span class="policy-gantt-axis-tick" style="left:${tick.left.toFixed(2)}%">${tick.year}</span>`
    ).join('');

    const rowsHtml = items.map((p) => {
      const title = I18N().isEn() ? p.title_en : p.title_zh;
      const candidate = p.verification_status === 'candidate';
      const candidateBadge = candidate ? evidenceBadge('candidate') : '';
      const startMonths = parsePolicyYm(p.date);
      const endMonths = p.target_deadline ? parsePolicyYm(p.target_deadline, true) : null;
      const state = policyBarState(p.target_deadline, nowMonths);
      const leftPct = toPct(startMonths);
      let barHtml;
      if (endMonths != null && endMonths >= startMonths) {
        const widthPct = Math.max(toPct(endMonths) - leftPct, 0.6);
        const rangeLabel = `${p.date} → ${p.target_deadline}`;
        barHtml = `<button type="button" class="policy-gantt-bar policy-gantt-bar--${state} policy-gantt-trigger" data-policy-id="${p.id}" style="left:${leftPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%" aria-label="${rangeLabel}"></button>`;
      } else {
        const rangeLabel = `${p.date} · ${t('policyGanttOngoing')}`;
        barHtml = `<button type="button" class="policy-gantt-marker policy-gantt-marker--ongoing policy-gantt-trigger" data-policy-id="${p.id}" style="left:${leftPct.toFixed(2)}%" aria-label="${rangeLabel}"><span class="policy-gantt-marker-stub" aria-hidden="true"></span></button>`;
      }
      return `
      <div class="policy-gantt-entry" role="listitem" data-candidate="${candidate}">
        <div class="policy-gantt-row">
          <button type="button" class="policy-gantt-label policy-gantt-trigger" data-policy-id="${p.id}" title="${title}">
            <span class="policy-gantt-label-text">${candidateBadge}${p.policy_type ? `<span class="policy-type-chip">${policyTypeLabel(p.policy_type)}</span>` : ''}${title}</span>
            <span class="policy-gantt-label-dates">${p.date}${p.target_deadline ? ` → ${p.target_deadline}` : ''}</span>
          </button>
          <div class="policy-gantt-track">
            <div class="policy-gantt-track-grid" aria-hidden="true"></div>
            ${barHtml}
          </div>
        </div>
      </div>`;
    }).join('');

    el.innerHTML = `
      <div class="policy-gantt-header">
        <div class="policy-gantt-label-col" aria-hidden="true"></div>
        <div class="policy-gantt-axis-col">
          <div class="policy-gantt-axis">${axisHtml}</div>
        </div>
      </div>
      <div class="policy-gantt-body">${rowsHtml}</div>`;
    el.dataset.rangeMin = `${Math.floor(rangeMin / 12)}-${String((rangeMin % 12) + 1).padStart(2, '0')}`;
    el.dataset.rangeMax = `${Math.floor(rangeMax / 12)}-${String((rangeMax % 12) + 1).padStart(2, '0')}`;

    const footEl = document.getElementById('policy-footnotes');
    if (footEl && policies.footnotes?.length) {
      footEl.innerHTML = policies.footnotes.map((f) => {
        const text = I18N().isEn() ? f.text_en : f.text_zh;
        return `<li class="text-xs text-slate-500">${f.date}: ${text} ${f.source_url ? sourceUrlLink(f, '↗') : ''}</li>`;
      }).join('');
      footEl.closest('details')?.classList.remove('hidden');
    }
  }

  function populateTimelineCategoryFilter(breakthroughData) {
    const sel = document.getElementById('timeline-filter-category');
    if (!sel || !breakthroughData) return;
    const cats = [...new Set((breakthroughData.milestones || []).map((m) => m.category_l2))].sort();
    const prev = timelineCategoryFilter;
    sel.innerHTML = `<option value="">${t('filterAll')}</option>`;
    cats.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = I18N().categoryLabel(c);
      sel.appendChild(opt);
    });
    sel.value = prev;
  }

  function populatePolicyTypeFilter(policies) {
    const sel = document.getElementById('policy-filter-type');
    if (!sel || !policies) return;
    const order = ['fyp', 'two-sessions', 'program', 'ministry', 'fund', 'standard', 'statistic'];
    const present = new Set((policies.policies || []).map((p) => p.policy_type).filter(Boolean));
    const types = order.filter((t) => present.has(t)).concat([...present].filter((t) => !order.includes(t)));
    const prev = policyTypeFilter;
    sel.innerHTML = `<option value="">${t('filterAll')}</option>`;
    types.forEach((tp) => {
      const opt = document.createElement('option');
      opt.value = tp;
      opt.textContent = policyTypeLabel(tp);
      sel.appendChild(opt);
    });
    sel.value = prev;
  }

  function renderTimeline() {
    renderMilestoneCards(window.__breakthroughs);
    renderPolicyNodes(window.__policies);
  }

  function renderModalMilestones(productId) {
    const linked = getMilestonesForProduct(productId);
    if (!linked.length) return '';
    const items = linked.map((m) => {
      const headline = I18N().isEn() ? m.headline_en : m.headline_zh;
      return `<li><button type="button" class="text-link underline text-left milestone-modal-link" data-milestone-id="${m.id}">${m.date} · ${headline}</button></li>`;
    }).join('');
    return `<h4 class="font-medium mt-3 text-slate-800">${t('milestoneLinked')}</h4>
      <ul class="list-disc pl-5 text-sm text-slate-600">${items}</ul>`;
  }

  function updateProductModalCompareBtn() {
    const btn = document.getElementById('modal-compare-add');
    if (!btn || !modalProductId) return;
    const inCompare = CMP().getSlots().includes(modalProductId);
    btn.textContent = inCompare ? t('removeCompare') : t('addCompare');
    btn.classList.toggle('text-accent', inCompare);
    btn.classList.remove('hidden');
  }

  function updateCompareFab() {
    const fab = document.getElementById('compare-fab');
    if (!fab) return;
    const n = CMP().getSlots().length;
    fab.textContent = tFmt('compareFab', { n });
    fab.title = n < 2 ? t('compareNeedTwo') : '';
    fab.classList.toggle('hidden', n === 0);
  }

  function addToCompare(id, openModalAfter) {
    if (!CMP().addProduct(id)) return false;
    refreshCompare();
    if (modalProductId === id) updateProductModalCompareBtn();
    if (openModalAfter) openCompareModal();
    return true;
  }

  /* ── Capability domain grouping for tabs (single source of truth in matrix.js) ── */
  function capDomains() {
    const M = window.INDUSTRIAL_MATRIX;
    return (M && M.CAP_DOMAINS) || [];
  }

  function capLabel(key) {
    if (!key) return '';
    const M = window.INDUSTRIAL_MATRIX;
    const c = M && M.CAPABILITIES && M.CAPABILITIES.find((x) => x.key === key);
    if (!c) return key;
    return I18N().isEn() ? c.en : c.zh;
  }

  function buildOverviewTab(p, v) {
    const strengths = I18N().listField(p, 'strengths_zh', 'strengths_en');
    const limits = I18N().listField(p, 'limitations_zh', 'limitations_en');
    const srcs = (p.sources || []).map((s, i) =>
      `<li>${sourceLink(s, `source ${i + 1}`)}</li>`).join('');
    return `
      <div class="mt-2 grid grid-cols-2 gap-3 text-sm">
        <div><span class="text-slate-500">${t('colMaturity')}</span>: ${I18N().maturityLabel(p.maturity)}</div>
        <div><span class="text-slate-500">${t('colLocDepth')}</span>: ${I18N().locLabel(p.localization_depth)}</div>
        <div><span class="text-slate-500">${t('kernelLabel')}</span>: ${p.kernel_id
    ? `<button type="button" class="text-link underline kernel-link-btn" data-kernel-id="${p.kernel_id}">${CAT().productKernelLabel(p)}</button>`
    : (p.kernel || '—')}</div>
      </div>
      <h4 class="font-medium mt-4 text-emerald-800">${t('strengths')}</h4>
      <ul class="list-disc pl-5 text-sm text-slate-600">${strengths.map((s) => `<li>${s}</li>`).join('')}</ul>
      <h4 class="font-medium mt-4 text-amber-800">${t('limitations')}</h4>
      <ul class="list-disc pl-5 text-sm text-slate-600">${limits.map((s) => `<li>${s}</li>`).join('')}</ul>
      <h4 class="font-medium mt-4 text-slate-800">${t('industries')}</h4>
      <p class="text-sm text-slate-600">${(p.industries || []).join(', ') || '—'}</p>
      <h4 class="font-medium mt-4 text-slate-800">${t('sources')}${p.last_verified ? ' · ' + t('catalogAsOf') + ' ' + p.last_verified : ''}</h4>
      <ul class="list-disc pl-5 text-sm">${srcs || '<li class="text-slate-400">—</li>'}</ul>`;
  }

  function buildCapabilitiesTab(p) {
    const MATRIX = window.INDUSTRIAL_MATRIX;
    if (!MATRIX) return '<p class="text-sm text-slate-400">Capability matrix not loaded.</p>';
    const isEn = I18N().isEn && I18N().isEn();
    const caps = MATRIX.CAPABILITIES;
    let fullCount = 0;
    let partialCount = 0;
    caps.forEach((c) => { const s = MATRIX.evaluateCapability(p, c.key); if (s === 'full') fullCount++; else if (s === 'partial') partialCount++; });
    const references = (p.sources || []).filter(s => s.capability_keys?.length);
    const note = references.length ? 'capDocumented' : p.capabilities ? 'capRecorded' : 'capInference';
    let html = `<p class="atlas-note">${t(note)}</p>
      <div class="flex flex-wrap items-center gap-4 mb-4 text-xs">
      <span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span> ${t('capStatusFull')}: <strong>${fullCount}</strong></span>
      <span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-full bg-amber-400"></span> ${t('capStatusPartial')}: <strong>${partialCount}</strong></span>
      <span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-full bg-slate-200"></span> ${t('capStatusNone')}: <strong>${caps.length - fullCount - partialCount}</strong></span>
    </div>`;
    if (references.length) {
      const links = references.map(s =>
        `<li>${sourceLink(s, s.title)} · ${s.accessed}</li>`).join('');
      html += `<ul class="list-disc pl-5 text-sm mb-4" data-capability-sources>${links}</ul>`;
    }
    capDomains().forEach((dom) => {
      const domLabel = isEn ? dom.en : dom.zh;
      const pills = dom.keys.map((key) => {
        const cap = caps.find((c) => c.key === key);
        if (!cap) return '';
        const score = MATRIX.evaluateCapability(p, key);
        const label = isEn ? cap.en : cap.zh;
        if (score === 'full') {
          return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border border-emerald-300 bg-emerald-50 text-emerald-700" title="${t('capStatusFull')}">✔ ${label}</span>`;
        } else if (score === 'partial') {
          return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border border-amber-300 bg-amber-50 text-amber-700" title="${t('capStatusPartial')}">◌ ${label}</span>`;
        } else {
          return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-slate-50 text-slate-400">— ${label}</span>`;
        }
      }).join(' ');
      html += `<div class="mb-3"><p class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">${domLabel}</p><div class="flex flex-wrap gap-1.5">${pills}</div></div>`;
    });
    return html;
  }

  function buildCompetitorsTab(p) {
    const allProds = CAT().allProducts || [];
    const isEn = I18N().isEn && I18N().isEn();
    const nameOf = (prod) => isEn ? (prod.name_en || prod.name_zh) : (prod.name_zh || prod.name_en);
    const originBadge = (prod) => {
      const label = I18N().originLabel(prod.origin);
      const cls = prod.origin === 'domestic' ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
        : prod.origin === 'international' ? 'text-blue-700 bg-blue-50 border-blue-200'
        : prod.origin === 'joint_venture' ? 'text-violet-700 bg-violet-50 border-violet-200'
        : 'text-slate-600 bg-slate-50 border-slate-200';
      return `<span class="text-[10px] ml-1.5 px-1.5 py-0.5 rounded border ${cls}">${label}</span>`;
    };
    const renderList = (items) => {
      if (!items.length) return `<p class="text-sm text-slate-400 italic">${t('compNone')}</p>`;
      return `<div class="flex flex-wrap gap-1">${items.map((prod) =>
        `<button type="button" class="modal-product-link" data-product-id="${prod.id}">${nameOf(prod)}${originBadge(prod)}</button>`
      ).join('')}</div>`;
    };

    // 1. Direct international benchmarks
    const benchmarkIds = p.international_benchmarks || [];
    const directBenchmarks = benchmarkIds.map((bid) => CAT().getProductById(bid)).filter(Boolean);

    // 2. Domestic peers (same L2 category, domestic or joint_venture, excluding self)
    const domesticPeers = allProds.filter((x) =>
      x.id !== p.id && x.category_l2 === p.category_l2 && (x.origin === 'domestic' || x.origin === 'joint_venture')
    );

    // 3. International peers (same L2 category, international, excluding self and already-listed benchmarks)
    const benchmarkIdSet = new Set(benchmarkIds);
    const intlPeers = allProds.filter((x) =>
      x.id !== p.id && x.category_l2 === p.category_l2 && x.origin === 'international' && !benchmarkIdSet.has(x.id)
    );

    return `
      <h4 class="font-medium text-slate-800 mb-2">${t('compDirect')}</h4>
      ${renderList(directBenchmarks)}
      <h4 class="font-medium text-slate-800 mt-5 mb-2">${t('compDomestic')}</h4>
      ${renderList(domesticPeers)}
      <h4 class="font-medium text-slate-800 mt-5 mb-2">${t('compIntl')}</h4>
      ${renderList(intlPeers)}`;
  }

  /* ── Gap analysis: where this product trails / leads its category peers ── */
  function buildGapAnalysisTab(p) {
    const MATRIX = window.INDUSTRIAL_MATRIX;
    if (!MATRIX) return '<p class="text-sm text-slate-400">Capability matrix not loaded.</p>';
    const isEn = I18N().isEn && I18N().isEn();
    const allProds = CAT().allProducts || [];
    const caps = MATRIX.CAPABILITIES;
    const capByKey = {};
    caps.forEach((c) => { capByKey[c.key] = c; });
    const capLabel = (key) => { const c = capByKey[key]; return c ? (isEn ? c.en : c.zh) : key; };
    const nameOf = (prod) => (isEn ? (prod.name_en || prod.name_zh) : (prod.name_zh || prod.name_en));

    // Peer set = same L2 category (excl. self) ∪ declared international benchmarks.
    const benchIds = new Set(p.international_benchmarks || []);
    const peerMap = new Map();
    allProds.forEach((x) => {
      if (x.id === p.id) return;
      if (x.category_l2 === p.category_l2 || benchIds.has(x.id)) peerMap.set(x.id, x);
    });
    const peers = [...peerMap.values()];

    const gaps = [];
    const leads = [];
    caps.forEach((c) => {
      const pScore = MATRIX.evaluateCapability(p, c.key);
      const peerFull = peers.filter((x) => MATRIX.evaluateCapability(x, c.key) === 'full');
      if (pScore !== 'full' && peerFull.length > 0) {
        gaps.push({ key: c.key, pScore, peerFull });
      } else if (pScore === 'full' && peers.length > 0 && peerFull.length / peers.length <= 0.34) {
        leads.push({ key: c.key, peerFullCount: peerFull.length, peerTotal: peers.length });
      }
    });
    gaps.sort((a, b) => b.peerFull.length - a.peerFull.length);
    leads.sort((a, b) => a.peerFullCount - b.peerFullCount);

    const cov = MATRIX.coverage(p);
    const total = caps.length;
    const catProds = allProds.filter((x) => x.category_l2 === p.category_l2);
    const avgFull = catProds.length ? Math.round(catProds.reduce((s, x) => s + MATRIX.coverage(x).full, 0) / catProds.length) : 0;
    const fullPct = (cov.full / total * 100).toFixed(1);
    const partPct = (cov.partial / total * 100).toFixed(1);

    let html = `<p class="atlas-note">${t('capCompareNote')}</p>
      <div class="gap-section">
      <div class="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span>${isEn ? 'Capability coverage' : '能力覆盖'}: <strong class="text-emerald-600">${cov.full}</strong>✔ / <strong class="text-amber-500">${cov.partial}</strong>◌ / ${total}</span>
        <span>${isEn ? 'Category avg' : '同品类均值'}: ${avgFull}✔ · ${peers.length} ${isEn ? 'peers' : '家竞品'}</span>
      </div>
      <div class="gap-coverage-bar">
        <span style="width:${fullPct}%;background:#10b981"></span>
        <span style="width:${partPct}%;background:#f59e0b"></span>
      </div>
    </div>`;

    if (gaps.length) {
      const rows = gaps.map((g) => {
        const chips = g.peerFull.slice(0, 8).map((x) =>
          `<button type="button" class="gap-peer-chip modal-product-link" data-product-id="${x.id}">${nameOf(x)}</button>`).join('');
        const more = g.peerFull.length > 8 ? `<span class="text-slate-400 text-[11px]">+${g.peerFull.length - 8}</span>` : '';
        const stateTag = g.pScore === 'partial' ? '<span class="text-amber-500" title="' + t('capStatusPartial') + '">◌</span>' : '<span class="text-slate-300">—</span>';
        return `<div class="gap-row">
          <span class="gap-cap-label">${stateTag} ${capLabel(g.key)}</span>
          <span class="gap-cap-peers"><span class="text-slate-400 text-[11px] mr-1">${g.peerFull.length} ${isEn ? 'matches' : '项匹配'}:</span>${chips}${more}</span>
        </div>`;
      }).join('');
      html += `<div class="gap-section">
        <h4 class="font-medium text-amber-800 mb-1">${t('gapShortfall')} <span class="text-xs font-normal text-slate-400">(${gaps.length})</span></h4>
        <p class="text-xs text-slate-400 mb-2">${t('gapShortfallHint')}</p>${rows}</div>`;
    } else {
      html += `<div class="gap-section"><h4 class="font-medium text-amber-800 mb-1">${t('gapShortfall')}</h4><p class="text-sm text-slate-400 italic">${isEn ? 'No differences identified in this dataset.' : '现有记录没有显示这类差异。'}</p></div>`;
    }

    if (leads.length) {
      const rows = leads.map((l) =>
        `<div class="gap-row"><span class="gap-cap-label"><span class="text-emerald-600">✔</span> ${capLabel(l.key)}</span><span class="gap-cap-peers text-xs text-slate-400">${isEn ? 'only' : '同品类仅'} ${l.peerFullCount}/${l.peerTotal} ${isEn ? 'peers match' : '家具备'}</span></div>`).join('');
      html += `<div class="gap-section">
        <h4 class="font-medium text-emerald-800 mb-1">${t('gapLead')} <span class="text-xs font-normal text-slate-400">(${leads.length})</span></h4>
        <p class="text-xs text-slate-400 mb-2">${t('gapLeadHint')}</p>${rows}</div>`;
    }
    return html;
  }

  function buildMilestonesTab(id) {
    const isEn = I18N().isEn && I18N().isEn();
    const forward = getMilestonesForProduct(id);
    const reverse = getReverseMilestonesForProduct(id);
    if (!forward.length && !reverse.length) {
      return `<p class="text-sm text-slate-400 italic">${isEn ? 'No linked milestones for this product.' : '该产品暂无关联突破里程碑。'}</p>`;
    }
    const card = (m, kind) => {
      const headline = isEn ? m.headline_en : m.headline_zh;
      const displayDate = m.date_precision === 'year' ? m.date.slice(0, 4) : m.date;
      const cap = m.capability_key ? capLabel(m.capability_key) : '';
      // reverse: show which domestic product broke this incumbent
      const breakers = (m.product_ids || []).map((pid) => {
        const p = CAT().getProductById(pid);
        return p ? I18N().productName(p) : pid;
      }).join(' / ');
      const border = kind === 'reverse' ? 'border-amber-300' : 'border-emerald-300';
      const lead = kind === 'reverse'
        ? `<span class="text-xs text-amber-700">${isEn ? 'Reference product' : '对照产品'}${breakers ? ` · ${breakers}` : ''}</span>`
        : '';
      return `<div class="border-l-4 ${border} pl-4 py-2 mb-3" data-candidate="${m.evidence_level === 'candidate'}">
        <p class="text-sm font-medium text-slate-800">${displayDate}${cap ? ` · <span class="ms-cap-chip">${cap}</span>` : ''} · ${headline}</p>
        <div class="mt-1">${evidenceBadge(m.evidence_level)}</div>
        ${lead}
        <button type="button" class="block text-xs text-link underline mt-1 milestone-modal-link" data-milestone-id="${m.id}">${isEn ? 'View on timeline →' : '查看时间线 →'}</button>
      </div>`;
    };
    let html = '';
    if (forward.length) {
      html += `<h4 class="font-medium text-emerald-800 mb-2">${isEn ? 'Product developments and leads' : '产品进展与线索'}</h4>`;
      html += forward.map((m) => card(m, 'forward')).join('');
    }
    if (reverse.length) {
      html += `<h4 class="font-medium text-amber-800 mb-2 ${forward.length ? 'mt-4' : ''}">${isEn ? 'Related comparisons and leads' : '相关比较与线索'}</h4>`;
      html += reverse.map((m) => card(m, 'reverse')).join('');
    }
    return html;
  }

  function openModal(id) {
    const p = CAT().getProductById(id);
    if (!p || !(CAT().allProducts || []).length) return;
    const backdrop = document.getElementById('product-modal');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;
    modalProductId = id;
    const v = CAT().getVendor(p.vendor_id);
    const title = I18N().productName(p);
    if (!title) return;
    titleEl.textContent = title;

    // Subtitle
    const subtitle = `<p class="text-sm text-slate-500">${I18N().vendorName(v)} · ${I18N().categoryLabel(p.category_l2)} · ${I18N().originLabel(p.origin)}</p>`;

    // Tab definitions
    const tabs = [
      { id: 'tab-overview', label: t('tabOverview'), content: buildOverviewTab(p, v) },
      { id: 'tab-capabilities', label: t('tabCapabilities'), content: buildCapabilitiesTab(p) },
      { id: 'tab-gaps', label: t('tabGaps'), content: buildGapAnalysisTab(p) },
      { id: 'tab-competitors', label: t('tabCompetitors'), content: buildCompetitorsTab(p) },
      { id: 'tab-milestones', label: t('tabMilestones'), content: buildMilestonesTab(id) },
    ];

    const tabBar = `<div class="modal-tabs" role="tablist">${tabs.map((tb, i) =>
      `<button type="button" role="tab" id="open-${tb.id}" aria-controls="${tb.id}" tabindex="${i === 0 ? 0 : -1}" class="modal-tab-btn${i === 0 ? ' active' : ''}" data-tab="${tb.id}" aria-selected="${i === 0}">${tb.label}</button>`
    ).join('')}</div>`;

    const tabPanels = tabs.map((tb, i) =>
      `<div id="${tb.id}" aria-labelledby="open-${tb.id}" class="modal-tab-panel${i === 0 ? '' : ' hidden'}" role="tabpanel">${tb.content}</div>`
    ).join('');

    bodyEl.innerHTML = subtitle + tabBar + tabPanels;

    // Tab switching
    const tabButtons = [...bodyEl.querySelectorAll('.modal-tab-btn')];
    tabButtons.forEach((btn, index) => {
      btn.addEventListener('keydown', e => {
        const n = tabButtons.length;
        const target = ({ ArrowLeft: (index - 1 + n) % n, ArrowRight: (index + 1) % n, Home: 0, End: n - 1 })[e.key];
        if (target == null) return;
        e.preventDefault();
        tabButtons[target].click();
        tabButtons[target].focus();
      });
      btn.addEventListener('click', () => {
        bodyEl.querySelectorAll('.modal-tab-btn').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1; });
        bodyEl.querySelectorAll('.modal-tab-panel').forEach((panel) => panel.classList.add('hidden'));
        btn.tabIndex = 0;
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const target = document.getElementById(btn.dataset.tab);
        if (target) target.classList.remove('hidden');
      });
    });

    // Kernel link handlers
    bodyEl.querySelectorAll('.kernel-link-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openKernelModal(btn.dataset.kernelId);
      });
    });

    // Competitor product link handlers
    bodyEl.querySelectorAll('.modal-product-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal(btn.dataset.productId);
      });
    });

    updateProductModalCompareBtn();
    showDialog(backdrop, 'modal-close');
    history.replaceState(null, '', `#product=${id}`);
  }

  function closeModal() {
    const backdrop = document.getElementById('product-modal');
    hideDialog(backdrop);
    modalProductId = null;
    if (location.hash.startsWith('#product=')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function openCompareModal() {
    const backdrop = document.getElementById('compare-modal');
    if (!backdrop) return;
    if (!document.getElementById('product-modal')?.classList.contains('hidden')) closeModal();
    refreshCompare();
    showDialog(backdrop, 'compare-modal-close');
  }

  function closeCompareModal() {
    const backdrop = document.getElementById('compare-modal');
    hideDialog(backdrop);
  }

  function applyKernelFilters() {
    let list = CAT().allKernels || [];
    const key = state.kernelSortKey;
    list = list.slice().sort((a, b) => {
      let va; let vb;
      if (key === 'name') {
        va = CAT().kernelDisplayName(a);
        vb = CAT().kernelDisplayName(b);
      } else if (key === 'domestic_count') {
        va = CAT().countDomesticProductsForKernel(a.id);
        vb = CAT().countDomesticProductsForKernel(b.id);
      } else {
        va = a[key] || '';
        vb = b[key] || '';
      }
      if (va < vb) return -1 * state.kernelSortDir;
      if (va > vb) return 1 * state.kernelSortDir;
      return 0;
    });
    return list;
  }

  function renderKernelsTable() {
    const tbody = document.getElementById('kernels-tbody');
    if (!tbody) return;
    const list = applyKernelFilters();
    markSortHeaders('.kernels-table th[data-kernel-sort]', 'kernelSort', state.kernelSortKey, state.kernelSortDir);
    tbody.innerHTML = '';
    list.forEach((k) => {
      const domCount = CAT().countDomesticProductsForKernel(k.id);
      const sub = I18N().isEn() ? k.substitution_status_en : k.substitution_status_zh;
      const tr = document.createElement('tr');
      tr.dataset.kernelId = k.id;
      tr.innerHTML = `
        <td class="px-3 py-2.5 border-b border-slate-100 font-medium text-slate-900 col-sticky"><button type="button" class="catalog-open-detail">${CAT().kernelDisplayName(k)}</button></td>
        <td class="px-3 py-2.5 border-b border-slate-100 text-slate-600">${k.owner}</td>
        <td class="px-3 py-2.5 border-b border-slate-100">
          <span class="badge-origin ${kernelOriginBadgeClass(k.origin)}">${kernelOriginLabel(k.origin)}</span>
        </td>
        <td class="px-3 py-2.5 border-b border-slate-100 text-slate-600 text-center">${domCount}</td>
        <td class="px-3 py-2.5 border-b border-slate-100 text-slate-600 text-sm">${sub}</td>
        <td class="px-3 py-2.5 border-b border-slate-100 no-print">
          <button type="button" class="text-xs text-link catalog-filter-kernel-btn" data-id="${k.id}">${t('filterByKernel')}</button>
        </td>`;
      tr.addEventListener('click', (e) => {
        if (e.target.closest('.catalog-filter-kernel-btn')) return;
        openKernelModal(k.id);
      });
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.catalog-filter-kernel-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        browseCatalog('', '', '', btn.dataset.id);
      });
    });
    const countEl = document.getElementById('kernels-count');
    if (countEl) countEl.textContent = list.length;
  }

  function openKernelModal(id) {
    const k = CAT().getKernel(id);
    if (!k) return;
    const backdrop = document.getElementById('kernel-modal');
    const titleEl = document.getElementById('kernel-modal-title');
    const bodyEl = document.getElementById('kernel-modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;
    modalKernelId = id;
    const caps = I18N().listField(k, 'capabilities_zh', 'capabilities_en');
    const strengths = I18N().listField(k, 'strengths_zh', 'strengths_en');
    const limits = I18N().listField(k, 'limitations_zh', 'limitations_en');
    const srcs = (k.sources || []).map((s, i) =>
      `<li>${sourceLink(s, `source ${i + 1}`)}</li>`).join('');
    const catalogProds = CAT().getProductsByKernel(id);
    const prodLinks = catalogProds.map((p) =>
      `<button type="button" class="text-link underline product-link-btn mr-2" data-product-id="${p.id}">${I18N().productName(p)}</button>`).join('') || '—';
    const intl = (k.used_by_international || []).join(', ') || '—';
    const cn = (k.chinese_products_using || []).join(', ') || '—';
    const alts = (k.domestic_alternatives || []).map((aid) => {
      const ak = CAT().getKernel(aid);
      return ak ? CAT().kernelDisplayName(ak) : aid;
    }).join(', ') || '—';
    titleEl.textContent = CAT().kernelDisplayName(k);
    bodyEl.innerHTML = `
      <p class="text-sm text-slate-500">${k.owner} · ${kernelOriginLabel(k.origin)} · ${kernelLicenseLabel(k.license_model)}${k.first_release_year ? ` · ${k.first_release_year}` : ''}</p>
      <p class="mt-3 text-sm text-slate-700"><span class="text-slate-500">${t('kernelSubstitution')}</span>: ${I18N().isEn() ? k.substitution_status_en : k.substitution_status_zh}</p>
      <h4 class="font-medium mt-4 text-slate-800">${t('kernelCapabilities')}</h4>
      <ul class="list-disc pl-5 text-sm text-slate-600">${caps.map((s) => `<li>${s}</li>`).join('')}</ul>
      <h4 class="font-medium mt-3 text-slate-800">${t('strengths')}</h4>
      <ul class="list-disc pl-5 text-sm text-slate-600">${strengths.map((s) => `<li>${s}</li>`).join('')}</ul>
      <h4 class="font-medium mt-3 text-slate-800">${t('limitations')}</h4>
      <ul class="list-disc pl-5 text-sm text-slate-600">${limits.map((s) => `<li>${s}</li>`).join('')}</ul>
      <h4 class="font-medium mt-3 text-slate-800">${t('kernelCatalogProducts')}</h4>
      <p class="text-sm">${prodLinks}</p>
      <h4 class="font-medium mt-3 text-slate-800">${t('kernelIntlProducts')}</h4>
      <p class="text-sm text-slate-600">${intl}</p>
      <h4 class="font-medium mt-3 text-slate-800">${t('kernelChineseAdoption')}</h4>
      <p class="text-sm text-slate-600">${cn}</p>
      <h4 class="font-medium mt-3 text-slate-800">${t('kernelDomesticAlts')}</h4>
      <p class="text-sm text-slate-600">${alts}</p>
      <h4 class="font-medium mt-3 text-slate-800">${t('sources')}</h4>
      <ul class="list-disc pl-5 text-sm">${srcs}</ul>`;
    bodyEl.querySelectorAll('.product-link-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeKernelModal();
        openModal(btn.dataset.productId);
      });
    });
    showDialog(backdrop, 'kernel-modal-close');
    history.replaceState(null, '', `#kernel=${id}`);
  }

  function closeKernelModal() {
    const backdrop = document.getElementById('kernel-modal');
    hideDialog(backdrop);
    modalKernelId = null;
    if (location.hash.startsWith('#kernel=')) {
      const productHash = modalProductId && topDialog()?.id === 'product-modal' ? `#product=${modalProductId}` : '';
      history.replaceState(null, '', location.pathname + location.search + productHash);
    }
  }

  function syncFilterUI() {
    const oSel = document.getElementById('filter-origin');
    document.getElementById('filter-domain').value = state.filterDomain;
    const cSel = document.getElementById('filter-category');
    const kSel = document.getElementById('filter-kernel');
    if (oSel) oSel.value = state.filterOrigin;
    if (cSel) cSel.value = state.filterL2;
    if (kSel) kSel.value = state.filterKernel;
    const search = document.getElementById('catalog-search');
    if (search) search.value = state.search;
  }

  function populateKernelFilter() {
    const sel = document.getElementById('filter-kernel');
    if (!sel) return;
    const prods = CAT().allProducts || [];
    const counts = {};
    prods.forEach((p) => { if (p.kernel_id) counts[p.kernel_id] = (counts[p.kernel_id] || 0) + 1; });
    sel.innerHTML = `<option value="">${t('filterAllKernel')}</option>`;
    (CAT().allKernels || []).slice().sort((a, b) =>
      CAT().kernelDisplayName(a).localeCompare(CAT().kernelDisplayName(b))).forEach((k) => {
      const opt = document.createElement('option');
      opt.value = k.id;
      const n = counts[k.id] || 0;
      opt.textContent = n ? `${CAT().kernelDisplayName(k)} (${n})` : CAT().kernelDisplayName(k);
      sel.appendChild(opt);
    });
  }

  // Annotate the static origin <option>s (catalog + matrix) with live counts.
  // Sets textContent directly (and drops data-i18n) so counts survive language switches,
  // since this is re-invoked from the i18n onChange handler.
  function populateOriginFilterCounts() {
    const prods = CAT().allProducts || [];
    const counts = { '': prods.length };
    prods.forEach((p) => { counts[p.origin] = (counts[p.origin] || 0) + 1; });
    const keyFor = {
      '': 'filterAllOrigin', domestic: 'originDomestic', international: 'originInternational',
      joint_venture: 'originJV', open_source: 'originOSS',
    };
    ['filter-origin', 'matrix-filter-origin'].forEach((id) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      [...sel.options].forEach((opt) => {
        const base = t(keyFor[opt.value] || 'filterAllOrigin');
        opt.removeAttribute('data-i18n');
        const n = counts[opt.value] || 0;
        opt.textContent = `${base} (${n})`;
        // Hide origin buckets with no products (e.g. 合资 when none catalogued).
        if (opt.value) opt.hidden = n === 0;
      });
    });
  }

  function populateCategoryFilter() {
    const sel = document.getElementById('filter-category');
    if (!sel) return;
    const prods = CAT().allProducts || [];
    const counts = {};
    prods.forEach((p) => { counts[p.category_l2] = (counts[p.category_l2] || 0) + 1; });
    const domains = document.getElementById('filter-domain');
    domains.replaceChildren(new Option(I18N().isEn() ? 'All workflows' : '全部业务域', ''));
    Object.entries(computeLiveL1Counts(prods)).forEach(([name, count]) => {
      domains.add(new Option(`${I18N().categoryLabel(name)} (${count})`, name));
    });
    sel.innerHTML = `<option value="">${t('filterAllCategory')} (${prods.length})</option>`;
    Object.keys(counts).sort().forEach((l2) => {
      const opt = document.createElement('option');
      opt.value = l2;
      opt.textContent = `${I18N().categoryLabel(l2)} (${counts[l2]})`;
      sel.appendChild(opt);
    });
  }

  function sunburstChartOpts() {
    return {
      activeFilter: state.filterL2 || state.filterDomain,
      onSectorClick: (name, domain) => browseCatalog(domain || name, domain ? name : ''),
      onReset: () => clearSunburstCategoryFilter(),
    };
  }

  function renderSunburstChart() {
    const el = document.getElementById('taxonomy-sunburst');
    const manifest = CAT().manifest;
    if (!el || !manifest) return;
    CHARTS().renderSunburst(el, manifest, sunburstChartOpts());
  }

  function clearSunburstCategoryFilter() {
    state.filterDomain = '';
    state.filterL2 = '';
    syncFilterUI();
    renderCatalogTable();
    renderSunburstChart();
  }

  function browseCatalog(domain = '', category = '', origin = '', kernel = '') {
    Object.assign(state, { filterDomain: domain, filterL2: category, filterOrigin: origin,
      filterVendor: '', filterKernel: kernel, search: '' });
    syncFilterUI();
    renderCatalogTable();
    CHARTS().setSunburstHighlight(category || domain);
    const section = document.getElementById('catalog');
    section.querySelector('.sticky-scroll').scrollTop = 0;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  }

  function refreshCompare() {
    CMP().renderSlots(document.getElementById('compare-slots'));
    const prods = CMP().getSelectedProducts();
    CMP().renderTable(document.getElementById('compare-table'), prods);
    updateCompareFab();
    if (modalProductId) updateProductModalCompareBtn();
    // Preserve the row that opened a dialog and the current keyboard focus.
    const selected = CMP().getSlots();
    document.querySelectorAll('#catalog-tbody .compare-add-btn').forEach((button) => {
      const active = selected.includes(button.dataset.id);
      button.classList.toggle('added', active);
      button.textContent = t(active ? 'removeCompare' : 'addCompare');
    });
  }

  function updateVisuals() {
    const manifest = CAT().manifest;
    renderKpis(manifest);
    if (window.__breakthroughs) {
      populateTimelineCategoryFilter(window.__breakthroughs);
      renderTimeline();
    }
    if (window.__policies) populatePolicyTypeFilter(window.__policies);
    renderSunburstChart();
    renderKernelsTable();
    renderCatalogTable();
    refreshCompare();

    if (window.INDUSTRIAL_MATRIX && window.INDUSTRIAL_MATRIX.render) {
      if (window.INDUSTRIAL_MATRIX.populateFilters) window.INDUSTRIAL_MATRIX.populateFilters();
      window.INDUSTRIAL_MATRIX.render();
    }
    if (modalPolicyId) openPolicyModal(modalPolicyId);
  }

  function handleHash() {
    const pm = location.hash.match(/^#product=([a-z0-9-]+)$/);
    if (pm) { openModal(pm[1]); return; }
    const km = location.hash.match(/^#kernel=([a-z0-9-]+)$/);
    if (km) openKernelModal(km[1]);
  }

  function bindEvents() {
    document.getElementById('modal-close')?.addEventListener('click', closeModal);
    document.getElementById('kernel-modal-close')?.addEventListener('click', closeKernelModal);
    document.getElementById('policy-modal-close')?.addEventListener('click', closePolicyModal);
    document.getElementById('product-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'product-modal') closeModal();
    });
    document.getElementById('kernel-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'kernel-modal') closeKernelModal();
    });
    document.getElementById('policy-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'policy-modal') closePolicyModal();
    });
    document.getElementById('policy-list')?.addEventListener('click', (e) => {
      const trigger = e.target.closest('.policy-gantt-trigger');
      if (!trigger?.dataset.policyId) return;
      openPolicyModal(trigger.dataset.policyId);
    });
    document.getElementById('modal-compare-add')?.addEventListener('click', () => {
      if (!modalProductId) return;
      const slots = CMP().getSlots();
      if (slots.includes(modalProductId)) {
        CMP().removeProduct(modalProductId);
        refreshCompare();
      } else {
        addToCompare(modalProductId);
      }
    });
    document.getElementById('compare-modal-close')?.addEventListener('click', closeCompareModal);
    document.getElementById('compare-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'compare-modal') closeCompareModal();
    });
    ['nav-compare-btn', 'catalog-compare-btn', 'compare-fab'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => openCompareModal());
    });
    document.addEventListener('keydown', (e) => {
      const dialog = topDialog();
      if (!dialog) return;
      if (e.key === 'Tab') {
        trapDialogFocus(e, dialog);
        return;
      }
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (dialog.id === 'compare-modal') closeCompareModal();
      else if (dialog.id === 'policy-modal') closePolicyModal();
      else if (dialog.id === 'kernel-modal') closeKernelModal();
      else if (dialog.id === 'product-modal') closeModal();
    });
    ['overview', 'taxonomy-index'].forEach(id => {
      document.getElementById(id).addEventListener('click', e => {
        const button = e.target.closest('button[data-origin],button[data-domain],button[data-category]');
        if (button) browseCatalog(button.dataset.domain, button.dataset.category, button.dataset.origin);
      });
    });
    document.getElementById('release-index').addEventListener('click', e => {
      const id = e.target.closest('[data-release]')?.dataset.release;
      if (id) scrollToMilestone(id);
    });
    document.getElementById('filter-domain').addEventListener('change', e => {
      state.filterDomain = e.target.value;
      renderCatalogTable();
      CHARTS().setSunburstHighlight(state.filterL2 || state.filterDomain);
    });
    document.getElementById('filter-origin')?.addEventListener('change', (e) => {
      state.filterOrigin = e.target.value;
      renderCatalogTable();
    });
    document.getElementById('filter-category')?.addEventListener('change', (e) => {
      state.filterL2 = e.target.value;
      syncFilterUI();
      renderCatalogTable();
      if (state.filterL2) {
        CHARTS().setSunburstHighlight(state.filterL2);
      } else {
        renderSunburstChart();
      }
    });
    document.getElementById('taxonomy')?.addEventListener('click', (e) => {
      if (e.target.closest('#sunburst-reset')) {
        e.preventDefault();
        clearSunburstCategoryFilter();
      }
    });
    document.getElementById('filter-kernel')?.addEventListener('change', (e) => {
      state.filterKernel = e.target.value;
      renderCatalogTable();
    });
    document.querySelectorAll('.kernels-table th[data-kernel-sort] > button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.parentElement.dataset.kernelSort;
        if (state.kernelSortKey === key) state.kernelSortDir *= -1;
        else { state.kernelSortKey = key; state.kernelSortDir = 1; }
        renderKernelsTable();
      });
    });
    document.getElementById('catalog-search')?.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCatalogTable();
    });
    document.getElementById('catalog-clear-filters')?.addEventListener('click', clearCatalogFilters);
    document.querySelectorAll('.catalog-table th[data-sort] > button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.parentElement.dataset.sort;
        if (state.sortKey === key) state.sortDir *= -1;
        else { state.sortKey = key; state.sortDir = 1; }
        renderCatalogTable();
      });
    });
    document.getElementById('timeline-candidates').addEventListener('change', () => renderMilestoneCards(window.__breakthroughs));
    document.getElementById('policy-candidates').addEventListener('change', () => renderPolicyNodes(window.__policies));
    document.getElementById('timeline-filter-category')?.addEventListener('change', (e) => {
      timelineCategoryFilter = e.target.value;
      renderMilestoneCards(window.__breakthroughs);
    });
    document.getElementById('policy-filter-type')?.addEventListener('change', (e) => {
      policyTypeFilter = e.target.value;
      renderPolicyNodes(window.__policies);
    });
    document.getElementById('product-modal')?.addEventListener('click', (e) => {
      const link = e.target.closest('.milestone-modal-link');
      if (!link) return;
      e.preventDefault();
      closeModal();
      scrollToMilestone(link.dataset.milestoneId);
    });
    document.getElementById('compare-clear')?.addEventListener('click', () => {
      CMP().clear();
      refreshCompare();
    });
    document.getElementById('compare-search')?.addEventListener('change', (e) => {
      if (e.target.value) {
        CMP().addProduct(e.target.value);
        e.target.value = '';
        refreshCompare();
      }
    });
    window.addEventListener('hashchange', handleHash);
    const menuToggle = document.getElementById('nav-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu) {
      const isOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';
      function setMenuOpen(open, restore = false) {
        mobileMenu.classList.toggle('hidden', !open);
        menuToggle.setAttribute('aria-expanded', String(open));
        if (open) mobileMenu.querySelector('[data-mobile-nav-link]')?.focus({ preventScroll: true });
        else if (restore) menuToggle.focus({ preventScroll: true });
      }
      menuToggle.addEventListener('click', () => setMenuOpen(!isOpen(), true));
      mobileMenu.addEventListener('click', (event) => {
        const link = event.target.closest('[data-mobile-nav-link]');
        if (!link) return;
        if (link.id === 'nav-compare-btn-mobile') {
          setMenuOpen(false, true);
          openCompareModal();
          return;
        }
        setMenuOpen(false);
        const section = document.getElementById(link.hash.slice(1));
        if (section) {
          section.tabIndex = -1;
          section.focus({ preventScroll: true });
        }
      });
      document.addEventListener('keydown', (event) => {
        if (isOpen() && event.key === 'Escape') {
          event.preventDefault();
          setMenuOpen(false, true);
        }
      });
      const closeOutside = (event) => {
        if (isOpen() && !menuToggle.contains(event.target) && !mobileMenu.contains(event.target)) setMenuOpen(false);
      };
      document.addEventListener('click', closeOutside);
      document.addEventListener('focusin', closeOutside);
      // The compact navigation remains visible through 920px, including tablets.
      window.matchMedia?.('(min-width: 921px)')?.addEventListener?.('change', (event) => {
        if (event.matches && isOpen()) setMenuOpen(false);
      });
    }
    // Theme toggle: persist the preference and refresh the sunburst
    // because its CSS-var colors are read at render time.
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  }

  const THEME_STORAGE_KEY = 'industrial-software-theme';
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function applyTheme() {
    // Re-render the sunburst that reads CSS-var colors at render time.
    renderSunburstChart();
    window.INDUSTRIAL_OVERVIEW.render();
    refreshCompare();
  }
  function setTheme(dark) {
    delete document.documentElement.dataset.systemTheme;
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
    applyTheme();
  }
  function toggleTheme() { setTheme(!isDark()); }

  function populateCompareSelect() {
    const sel = document.getElementById('compare-search');
    if (!sel) return;
    sel.innerHTML = `<option value="">${t('compareSelect')}</option>`;
    (CAT().allProducts || []).forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = I18N().productName(p);
      sel.appendChild(opt);
    });
  }

  async function init() {
    await CAT().initCore();
    window.__policies = await CAT().loadPolicies();
    window.__breakthroughs = await CAT().loadBreakthroughs();
    populateOriginFilterCounts();
    populateCategoryFilter();
    populateKernelFilter();
    populateCompareSelect();
    bindEvents();
    if (window.INDUSTRIAL_MATRIX && window.INDUSTRIAL_MATRIX.init) {
      window.INDUSTRIAL_MATRIX.init();
    }
    I18N().onChange(() => {
      populateCompareSelect();
      populateOriginFilterCounts();
      populateCategoryFilter();
      populateKernelFilter();
      syncFilterUI();
      updateVisuals();
    });
    updateVisuals();
    handleHash();

    // Follow OS theme changes when the user hasn't set an explicit preference.
    try {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', (e) => {
        if (document.documentElement.dataset.systemTheme) {
          document.documentElement.classList.toggle('dark', e.matches);
          applyTheme();
        }
      });
    } catch (e) { /* older browsers */ }

    window.__industrialSoftwareTest = {
      getProductCount: () => (CAT().allProducts || []).length,
      getFilteredCount: () => filtered.length,
      countByCategoryL2: (l2) => (CAT().allProducts || []).filter((p) => matchesCategoryFilter(p, l2)).length,
      countByProductType: (pt) => (CAT().allProducts || []).filter((p) => matchesProductTypeFilter(p, pt)).length,
      getManifest: () => CAT().manifest,
      getCompareSlots: () => CMP().getSlots(),
      addCompare: (id) => { addToCompare(id); },
      openCompareModal,
      closeCompareModal,
      isCompareModalOpen: () => !document.getElementById('compare-modal')?.classList.contains('hidden'),
      getState: () => Object.assign({}, state),
      matchesCategoryFilter,
      matchesProductTypeFilter,
      setFilters: (patch) => {
        Object.assign(state, patch);
        syncFilterUI();
        renderCatalogTable();
        return filtered.length;
      },
    };

    // The catalog and deep links are ready before the optional CDN request.
    void CAT().loadMarketStats().then(stats => {
      if (stats) window.INDUSTRIAL_OVERVIEW.renderRevenue(stats);
      else document.getElementById('revenue-view').textContent = t('marketOffline');
    });
    void initTaxonomyChart();
  }

  async function initTaxonomyChart() {
    try {
      await CHARTS().loadEcharts();
      renderSunburstChart();
    } catch (err) {
      console.warn('Taxonomy chart unavailable:', err);
      document.getElementById('taxonomy-chart-panel')?.classList.add('hidden');
      document.getElementById('taxonomy-chart-unavailable')?.classList.remove('hidden');
    }
  }

  window.INDUSTRIAL_APP = {
    init, refreshCompare, updateVisuals, openModal, closeModal, openKernelModal, closeKernelModal,
    openPolicyModal, closePolicyModal, openCompareModal, closeCompareModal, addToCompare,
  };

  document.addEventListener('DOMContentLoaded', () => {
    init().catch((err) => {
      console.error('Industrial software app init failed:', err);
      const note = document.getElementById('init-error');
      if (note) {
        note.textContent = I18N().isEn() ? 'Could not load the catalog. Open the online page or refresh.' : '目录载入失败，请使用网站链接打开或刷新重试。';
        note.classList.remove('hidden');
      }
    });
  });
})();
