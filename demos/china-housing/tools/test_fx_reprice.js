#!/usr/bin/env node
'use strict';
// Offline regression for a currency change while the listing dialog is open.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '../assets/js', file), 'utf8');
const element = () => ({
  classList: { add() {}, remove() {}, contains: () => false },
  setAttribute() {}, addEventListener(type, listener) { this[type] = listener; },
});
const nodes = {
  'lang-toggle': element(), 'lm-offers': element(), 'lm-provenance': element(), 'lm-sub': element(),
  'lm-title': element(), 'lm-share': element(),
};
const sample = (id, prov, priceWan, area, rent) => ({
  id, prov, priceWan, area, rent, loc: 'Example', dist: '', city: 'City', updated: '2026-06',
});
const rows = [
  sample(1, '北京', 20, 40, 1200),
  sample(284, 'California', 84.5, 67, 3170),
  sample(285, 'California', 50, 68, 2900),
  sample(347, '台湾', 1000, 80, 0),
  sample(348, '台湾', 1000, 80, 20000),
  sample(357, '香港', 800, 50, 15000),
  sample(403, '澳洲', 82, 90, 3424),
];
let response, calls = 0, csv;
const cache = new Map();
const context = vm.createContext({
  window: {
    HOUSING_LISTINGS: rows,
    HOUSING_ENRICHED: { 1: { builtYear: 2010 }, 285: { builtYear: 2005 } },
    HOUSING_OFFERS: { 285: [{ area: 68, priceWan: 50, unitPrice: 7353 }] },
  },
  document: {
    readyState: 'loading', addEventListener() {}, documentElement: element(),
    getElementById: id => nodes[id] || null, querySelectorAll: () => [], querySelector: () => null,
    createElement: () => ({ click() {} }),
  },
  localStorage: { getItem: () => null, setItem() {} },
  sessionStorage: { getItem: key => cache.get(key), setItem: (key, val) => cache.set(key, val) },
  fetch: async () => {
    calls++;
    if (!response) throw new Error('offline');
    return { ok: true, json: async () => response };
  },
  Blob: class { constructor(parts) { csv = parts.join(''); } },
  URL: class extends URL { static createObjectURL() { return ''; } static revokeObjectURL() {} },
});
vm.runInContext(read('i18n.js'), context);
// Expose only the handlers under test inside this isolated VM.
vm.runInContext(read('app.js').replace('  // smoke-test hooks', [
  '  window.test = { DATA, exportCSV, lmFactsHtml, refreshExchangeRate, wireLangToggle,',
  '    show: d => { tier1On = true; lmCurrent = d; } };',
].join('\n')), context);
const { DATA, exportCSV, lmFactsHtml, refreshExchangeRate, wireLangToggle, show } = context.window.test;
const row = id => DATA.find(d => d.id === id);
const fx = context.window.HOUSING_I18N;

function checkExport() {
  exportCSV();
  const [header, ...lines] = csv.replace(/^\ufeff/, '').split('\n');
  const fields = header.split(',');
  assert.equal(lines.length, DATA.length);
  for (const line of lines) {
    // These synthetic samples have no quoted commas in their identity or price fields.
    const values = line.split(',');
    const get = key => values[fields.indexOf(key)];
    const d = row(+get('序号'));
    const rate = fx.getFxInfo(d.prov).rate;
    const total = d.priceWan * 10000 * rate;
    assert.equal(+get('原币兑CNY汇率'), rate);
    assert.equal(+get('总价(万元人民币 CNY)'), total / 10000);
    assert.equal(+get('单价(人民币 CNY/㎡)'), Math.round(total / d.area));
    assert.equal(get('月租(人民币 CNY/月)'), d.rent == null ? '' : String(d.rent * rate));
  }
}

(async () => {
  wireLangToggle();
  show(row(285));
  await refreshExchangeRate();
  assert.match(nodes['lm-offers'].innerHTML, /49,044元\/㎡/);
  assert.match(nodes['lm-title'].textContent, /Example/);
  assert.equal(nodes['lm-share'].textContent, fx.t('lmShare'));
  const initialShareLabel = nodes['lm-share'].textContent;
  assert.match(lmFactsHtml(row(1)), /房龄 \d+年/);
  assert.doesNotMatch(lmFactsHtml(row(285)) + lmFactsHtml(row(1)), /70年土地/);
  assert.equal(row(284).yieldPct, null);
  assert.equal(row(347).yieldPct, null);
  checkExport();

  response = { date: '2026-12-23', rates: { CNY: 7.15, HKD: 7.8, AUD: 1.46, TWD: 32 } };
  nodes['lang-toggle'].click();
  assert.equal(calls, 2);
  await refreshExchangeRate(); // shares the request already triggered by the toggle
  assert.equal(calls, 2);
  assert.equal(nodes['lm-share'].textContent, fx.t('lmShare'));
  assert.notEqual(nodes['lm-share'].textContent, initialShareLabel);
  assert.equal(row(285).priceYuan, 3575000);
  assert.equal(row(285).rentCny, 20735);
  assert.equal(row(285).yieldPct.toFixed(2), '6.96');
  assert.match(nodes['lm-offers'].innerHTML, /\$683\/sqft/);
  assert.doesNotMatch(lmFactsHtml(row(285)), /70-yr land/);
  checkExport();

  response = null;
  nodes['lang-toggle'].click();
  await refreshExchangeRate();
  assert.equal(fx.getFxInfo('California').status, 'cached');
  assert.match(nodes['lm-offers'].innerHTML, /52,574元\/㎡/);
  checkExport();
  console.log('PASS · CNY, USD, HKD, TWD, AUD · open offers, language, FX refresh, CSV');
})().catch(error => { console.error(error); process.exitCode = 1; });
