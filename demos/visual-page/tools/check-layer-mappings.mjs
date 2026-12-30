#!/usr/bin/env node
// Run both production builders on the local catalog without rendering, audio or network requests.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const file = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const catalog = (folder, name) => JSON.parse(file('../../' + folder + '/assets/data/' + name + '.json'));
const pharma = catalog('pharm-companies', 'manifest');
const cats = catalog('shelter-cats', 'manifest');
const industrial = catalog('china-industrial-software', 'manifest');
const dataFolders = ['china-industrial-software', 'pharm-companies', 'shelter-cats'];
const [IND, PHARM, CATS_DATA] = dataFolders.map(dir => '../' + dir + '/assets/data/');
function functionText(source, name) {
  const start = source.indexOf('function ' + name + '(');
  const end = source.indexOf('\n}', start);
  assert.ok(start > 0 && end > start, 'missing function ' + name);
  return (source.slice(start - 6, start) === 'async ' ? 'async ' : '') + source.slice(start, end + 2);
}
const entry = (value, currency = 'CNY', year = 2025) => ({ value, currency, year });
const specimen = [
  { id: 'a', revenue: entry(10) }, { id: 'b', revenue: entry(10) }, { id: 'c', revenue: entry(25) },
  { id: 'd', revenue: entry(1000000, 'JPY') }, { id: 'e', revenue: entry(500000, 'JPY') },
  { id: 'f', revenue: entry(100, 'EUR') }, { id: 'g', revenue: entry(null) },
  { id: 'h', revenue: entry(75, null) },
];

for (const [page, filename] of [['visual-page', 'app.js'], ['neon-abyss', 'app-club.js']]) {
  const source = file('../../' + page + '/' + filename);
  const stars = [], D = { shape: [], feat: [], op: [] };
  let missing = null;
  const context = vm.createContext({
    D, IND, PHARM, CATS_DATA, TRAIL: 72, FEAT_DIM: 28, CENTER: [0, 42, 0], DEBUG: false,
    BEAM: { a: [], b: [], col: [], w: [] },
    THREE: { Color: class {
      set() {}
      getHSL(hsl) { Object.assign(hsl, { h: 0.5, s: 0.5, l: 0.5 }); }
    } },
    setOrigin(v, o) { v[10] = o === 'domestic' ? 1 : 0; },
    makeFeat: () => new Float32Array(28),
    clamp: (n, lo, hi) => Math.min(Math.max(n, lo), hi),
    hash01: () => 0.5,
    addStar(sys, center, scale, step, param, speed, seed, h, s, l, size, pulse, haze, meta, rot, tail) {
      assert.ok([scale, step, param, speed, ...seed, h, s, l, size, pulse, haze, tail].every(Number.isFinite),
        page + ': non-numeric value ' + meta.kind + ' / ' + meta.id);
      return stars.push({ sys, meta, size, pulse, speed, haze, tail }) - 1;
    },
    readLayer: async (...parts) => {
      const path = parts.join('');
      const folder = [IND, PHARM, CATS_DATA].find(p => path.startsWith(p));
      assert.ok(folder && path.endsWith('.json') && !path.slice(folder.length).includes('..'), path);
      return path === missing ? null : JSON.parse(file('../' + path));
    },
  });
  for (const name of ['industrySignals', 'currencyRanks', 'researchSignal', 'localRevenue',
    'buildIndustrial', 'buildPharma', 'buildShelterCats']) {
    vm.runInContext(functionText(source, name), context);
  }

  const ranks = context.currencyRanks(specimen, 'revenue');
  assert.deepEqual(specimen.map(row => ranks.get(row.id)), [0.25, 0.25, 1, 1, 0, undefined, undefined, undefined]);
  assert.match(context.localRevenue(entry(300, 'JPY'), false), /2025 JPY 300/);
  const research = rnd_spend => context.researchSignal({ revenue: entry(100), rnd_spend });
  assert.equal(research(entry(10)), 0.4);
  assert.equal(research(entry(10, 'JPY')), 0);
  assert.equal(research(entry(10, 'CNY', 2024)), 0);
  const ind = await context.buildIndustrial(), ph = await context.buildPharma(), cat = await context.buildShelterCats();
  const counts = (kind, sys) => stars.filter(s => s.meta.kind === kind && (sys === undefined || s.sys === sys)).length;
  assert.equal(counts('PRODUCT'), industrial.total_products);
  assert.equal(counts('KERNEL'), industrial.total_kernels);
  for (const [kind, field] of [['VENDOR', 'vendors'], ['POLICY', 'policies'], ['BREAKTHROUGH', 'milestones']]) {
    assert.ok(ind[field] > 0);
    assert.equal(counts(kind), ind[field]);
  }
  const maturity = ['experimental', 'mid', 'high', 'mission_critical'];
  const localization = ['none', 'pilot', 'partial', 'core'];
  for (const { size, speed, pulse, tail, meta } of stars.filter(s => s.meta.kind === 'PRODUCT')) {
    const m = maturity.indexOf(meta.raw.maturity), d = localization.indexOf(meta.raw.localization);
    assert.ok(m >= 0 && d >= 0, 'unknown industry level for ' + meta.id);
    assert.equal(size, 1.5 + m * 0.5);
    assert.equal(speed, 0.5 + (1 - m / 3) * 0.8);
    assert.equal(tail, 5 + (m / 3) * 66);
    assert.equal(pulse, 0.45 - d / 3 * 0.2);
  }
  const sites = catalog('pharm-companies', 'sites').sites.filter(s => s.lat != null && s.lng != null);
  assert.equal(counts('PHARMA', 0), sites.length);
  for (const [sys, field] of [[3, 'companies'], [9, 'products'], [1, 'modalities'], [6, 'milestones']]) {
    assert.equal(ph[field], pharma['total_' + field]);
    assert.equal(counts('PHARMA', sys), ph[field]);
  }
  assert.equal(counts('CAT'), cats.total_cats);
  assert.equal(counts('SHELTER'), cats.total_shelters);
  assert.ok(D.feat.length === stars.length && D.feat.every(f => f.every(Number.isFinite)));
  console.log('PASS', page, stars.length, 'non-housing stars', ind.products, 'products',
    counts('PHARMA'), 'pharma records', cat.cats + cat.shelters, 'cat records + organizations');
  missing = CATS_DATA + 'manifest.json';
  const initial = stars.length;
  await context.buildShelterCats();
  assert.equal(stars.length, initial, page + ': missing manifest should skip this layer');
}
