/** Neon Abyss · 霓虹渊 — start in the language selected before the FX bundle loads. */

let lang = document.documentElement?.lang?.startsWith('zh') ? 'zh' : 'en';

const UI = {
  pageTitle: {
    en: 'Neon Abyss · 霓虹渊',
    zh: '霓虹渊 · Neon Abyss',
  },
  sub: {
    en: 'kick · build · drop · rise · trance',
    zh: '鼓 · 升 · 泻 · 起 · 恍',
  },
  tip: {
    en: '',
    zh: '',
  },
  tipSoundLocked: { en: 'tap anywhere to enable sound', zh: '点按屏幕任意处开启声音' },
  loading: { en: 'Igniting the dance floor…', zh: '正在点亮舞池…' },
  enable: { en: 'Motion & sound', zh: '光影与声响' },
  modeMusic: { en: 'Sound on · tap to mute', zh: '声音播放 · 点按静音' },
  modeClub: { en: 'Muted · tap to resume', zh: '已静音 · 点按恢复' },
  panelLayers: { en: 'Layers', zh: '数据层' },
  panelEffects: { en: 'Effects', zh: '效果' },
  panelCities: { en: 'Listings', zh: '房源' },
  panelProducts: { en: 'Software', zh: '软件' },
  panelKernels: { en: 'Kernels', zh: '内核' },
  panelBreakthroughs: { en: 'Milestones', zh: '里程碑' },
  panelPolicies: { en: 'Policies', zh: '政策' },
  panelVendors: { en: 'Vendors', zh: '厂商' },
  panelPharma: { en: 'Pharma', zh: '医药记录' },
  panelCats: { en: 'Cats & orgs', zh: '猫咪与机构' },
  panelBeams: { en: 'Beams', zh: '连线' },
  panelTrails: { en: 'Trails', zh: '拖尾' },
  panelLattice: { en: 'Lattice', zh: '晶格' },
  panelStill: { en: 'Pause motion', zh: '暂停动态' },
  panelSound: { en: 'Sound', zh: '声音' },
};

const KIND = {
  CITY: { en: 'LISTING', zh: '房源' },
  PRODUCT: { en: 'PRODUCT', zh: '产品' },
  KERNEL: { en: 'KERNEL', zh: '内核' },
  BREAKTHROUGH: { en: 'BREAKTHROUGH', zh: '突破' },
  POLICY: { en: 'POLICY', zh: '政策' },
  VENDOR: { en: 'VENDOR', zh: '厂商' },
  PHARMA: { en: 'PHARMA', zh: '医药' },
  CAT: { en: 'CAT', zh: '猫' },
  SHELTER: { en: 'ORGANISATION', zh: '机构' },
};

const ORIGIN = {
  domestic: { en: 'Domestic', zh: '国产' },
  open_source: { en: 'Open source', zh: '开源' },
  foreign: { en: 'International', zh: '国外' },
};

export function getLang() { return lang; }
export function isZh() { return lang === 'zh'; }

export function toggleLang() {
  lang = lang === 'en' ? 'zh' : 'en';
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  applyUi();
  return lang;
}

export function setLang(l) {                          // 直接设定语言（不自动 applyUi，由调用方统一重渲染）
  if ((l === 'en' || l === 'zh') && lang !== l) {
    lang = l;
    document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en';
  }
}

function t(key) { return UI[key][lang]; }

export function pickName(zh, en) {
  return lang === 'zh' ? (zh || en || '') : (en || zh || '');
}

export function originLabel(o) {
  const k = o === 'domestic' ? 'domestic' : o === 'open_source' ? 'open_source' : 'foreign';
  return ORIGIN[k][lang];
}

export function pricePerSqm(unit) {
  if (!Number.isFinite(unit) || unit <= 0) return lang === 'zh' ? '单价未知' : 'Price unavailable';
  if (lang === 'zh') return `${Math.round(unit).toLocaleString('zh-CN')} 人民币/㎡`;
  return `${Math.round(unit).toLocaleString('en-US')} CNY/m²`;
}

export function housingPriceNote(raw) {
  const r = raw || {};
  const price = pricePerSqm(r.unit);
  if (!Number.isFinite(r.unit) || r.unit <= 0) {
    return price + (lang === 'zh' ? ' · 尺寸采用中性值' : ' · neutral size');
  }
  if (!r.fx || r.fx.currency === 'CNY') return price;
  return `${price} · ${lang === 'zh' ? 'Housing 内置汇率' : 'Housing bundled FX'} ${r.fx.date || '—'} · ${lang === 'zh' ? '非实时' : 'not live'}`;
}

export function kindLabel(kind) {
  return (KIND[kind] || { en: kind, zh: kind })[lang];
}

export function formatSub(m) {
  const r = m.raw;
  if (!r) return m.sub || '';
  switch (m.kind) {
    case 'CITY': {
      const haz = r.hazard ? ` · ${r.hazard}` : '';
      const elevation = Number.isFinite(r.elev) ? Math.round(r.elev) : '—';
      const days = Number.isFinite(r.comfort) ? r.comfort : '—';
      if (lang === 'zh') {
        return `${r.prov} · ${r.city} · ${pricePerSqm(r.unit)} · 宜居 ${days} 天 · 海拔 ${elevation} m${haz}`;
      }
      return `${r.city}, ${r.prov} · ${pricePerSqm(r.unit)} · ${days} livable days · ${elevation} m${haz}`;
    }
    case 'KERNEL': {
      const used = r.used;
      if (lang === 'zh') return `${originLabel(r.origin)} · ${r.owner || ''} · ${used} 款产品使用`;
      return `${originLabel(r.origin)} · ${r.owner || ''} · used by ${used} product${used === 1 ? '' : 's'}`;
    }
    case 'PRODUCT':
      if (lang === 'zh') {
        return `${r.category || ''} · ${originLabel(r.origin)} · 成熟度 ${r.maturity || '—'} · 本地化 ${r.localization || '—'}`;
      }
      return `${r.category || ''} · ${originLabel(r.origin)} · maturity ${r.maturity || '—'} · localization ${r.localization || '—'}`;
    case 'BREAKTHROUGH': {
      const inc = r.inc;
      if (lang === 'zh') {
        return `${r.y4} · ${r.capability || '能力'}${inc ? ` · 替代 ${inc} 款在位产品` : ''}`;
      }
      return `${r.y4} · ${r.capability || 'capability'}${inc ? ` · displaced ${inc} incumbent${inc === 1 ? '' : 's'}` : ''}`;
    }
    case 'POLICY': {
      const unit = lang === 'zh' ? (r.targetUnitZh || r.targetUnitEn || '') : (r.targetUnitEn || r.targetUnitZh || '');
      const val = r.targetValue ? ` · ${r.targetValue} ${unit}`.trimEnd() : '';
      return `${r.y4} · ${r.policyType || ''}${val}`;
    }
    case 'VENDOR': {
      const hq = [r.hqCity, r.hqCountry].filter(Boolean).join(lang === 'zh' ? ' ' : ', ');
      return `${originLabel(r.origin)}${hq ? ` · ${hq}` : ''}`;
    }
    default:
      return '';
  }
}

export function metaName(m) {
  const n = pickName(m.nameZh, m.nameEn);
  if (n) return n;
  if (m.kind === 'BREAKTHROUGH') return lang === 'zh' ? '突破' : 'Breakthrough';
  return '';
}

// 弹卡关键词：刻意去标签、去类型（不显示 城市/产品/小区），只留几枚裸关键词 → 艺术化、不那么易读
export function formatKeywords(m) {
  if (m.kwZh || m.kwEn) return lang === 'zh' ? (m.kwZh || m.kwEn) : (m.kwEn || m.kwZh);   // 预置关键词（医药层等）
  const r = m.raw;
  if (!r) return (m.sub || '').split(' · ').slice(1).join('  ·  ');
  const zh = lang === 'zh';
  let kw = [];
  switch (m.kind) {
    case 'CITY': kw = [r.hazard, r.comfort != null ? `${r.comfort}${zh ? '' : 'd'}` : '', r.elev != null ? `${Math.round(r.elev)}m` : '']; break;
    case 'KERNEL': kw = [originLabel(r.origin), r.used != null ? `${r.used}` : '']; break;
    case 'PRODUCT': kw = [originLabel(r.origin), r.maturity || '', r.localization || '']; break;
    case 'BREAKTHROUGH': kw = [r.y4, r.capability || '']; break;
    case 'POLICY': { const unit = zh ? (r.targetUnitZh || r.targetUnitEn || '') : (r.targetUnitEn || r.targetUnitZh || ''); kw = [r.y4, r.policyType || '', r.targetValue ? `${r.targetValue}${unit}` : '']; break; }
    case 'VENDOR': kw = [originLabel(r.origin), r.hqCity || r.hqCountry || '']; break;
    default: kw = [];
  }
  return kw.filter(Boolean).join('  ·  ');
}

export function renderCardHtml(m) {
  const name = metaName(m);
  const kw = formatKeywords(m);
  return `<h3>${name}</h3><p class="kw">${kw}</p>`;   // 仅名称 + 关键词，不显类型
}

export function sensorBtnLabel(clubMode) {
  return clubMode ? t('modeClub') : t('modeMusic');
}

/** Panel label nodes — filled by buildPanel */
const panelNodes = { heads: [], rows: [] };

export function registerPanelNode(type, key, el) {
  panelNodes[type].push({ key, el });
}

export function applyUi(opts = {}) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  const { cardMeta, cardEl } = opts;
  document.title = t('pageTitle');
  const sub = document.getElementById('sub');
  if (sub) sub.innerHTML = t('sub');
  const tipText = document.getElementById('tip-text');
  if (tipText) tipText.textContent = t('tip');
  const ld = document.getElementById('loading');
  if (ld && !ld.classList.contains('gone')) ld.textContent = t('loading');
  const btn = document.getElementById('enable');
  if (btn && !opts.skipEnable) {
    btn.textContent = sensorBtnLabel(!!opts.clubMode);
  }
  for (const { key, el } of panelNodes.heads) {
    if (el && UI[key]) el.textContent = t(key);
  }
  for (const { key, el } of panelNodes.rows) {
    if (el && UI[key]) el.textContent = t(key);
  }
  if (cardMeta && cardEl && !cardEl.classList.contains('hidden')) {
    cardEl.innerHTML = renderCardHtml(cardMeta);
  }
}
