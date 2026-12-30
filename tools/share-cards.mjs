#!/usr/bin/env node
// Render the lab's HTML share templates with the same SVG plates as the home page.
// --check verifies the published files offline, without launching a browser.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import * as zlib from 'node:zlib';

const options = { check: { type: 'boolean' } };
for (const key of ['only', 'cjk', 'serif', 'sans', 'sans-bold']) options[key] = { type: 'string' };
const { values: args } = parseArgs({ options });
const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(resolve(root, file));
const json = file => JSON.parse(read(file));
const digest = value => createHash('sha256').update(value).digest('hex');
const mark = read('favicon.svg');
const home = read('index.html').toString();
const figures = read('assets/js/home-figures.js').toString();
const css = read('tools/share-card.css').toString();
const plates = [...home.matchAll(/data-plate="([-a-z0-9]+)"/g)].map(m => m[1]);
const architecture = 'demos/architecture-history/';
const manifest = json(architecture + 'assets/data/manifest.json');
const grid = json(architecture + 'assets/data/methodology/wikidata-coverage-config.json').coverage_grid;
const summary = json(architecture + 'tools/reading-summary.json');
assert.equal(summary.baseWorks, manifest.counts.works);
assert.equal(summary.basePeople, manifest.counts.people);
const fmt = n => n.toLocaleString('en-US');
const totals = fmt(summary.works) + ' 件作品    /    ' + fmt(summary.people) + ' 位人物    /    '
  + fmt(summary.personLinks) + ' 条关系    ·    含待核线索';

// The title, subtitle, footer, colour, plate and section each have one position.
// Omit the plate to follow the topic's entry in the index.
const cards = {
  home: ['研究与创作', 'CuriousArc Lab', '交互图谱    /    生成艺术    /    产品原型', '#a34426', 'index', 'Project index'],
  'architecture-history': ['建筑谱系', 'Architecture Lineages', totals, '#a44326'],
  'china-housing': ['房价与宜居度', 'Housing in China', '房价与租金    /    气候    /    交通与配套', '#006a5c'],
  'china-auto': ['中国汽车城市', 'China Auto City Atlas', '企业总部    /    生产基地    /    城市产量', '#235493'],
  'pebble-beach-2027': ['Pebble Beach', '2027', '8 月 15 日主展    /    圆石滩汽车周观展指南', '#a83c1c'],
  'pebble-beach-2026': ['Pebble Beach', '2026', '往届存档    /    圆石滩汽车周', '#34614d', 'china-auto', 'Archive   /   2026'],
  'china-industrial-software': ['中国工业软件', 'Industrial Software in China', '芯片设计    /    工程建模    /    生产制造', '#12685e'],
  'pharm-companies': ['全球医药产业', 'Global Pharma Atlas', '企业与药物    /    审批    /    市场与并购', '#3258a2'],
  'wfoe-china': ['在中国设立公司', 'Starting a Company in China', '内地、香港与澳门    /    设立流程与用工成本', '#645034'],
  'visual-page': ['数渊', 'Data Abyss', '数据星群    /    生成式音乐    /    Lo-fi', '#68e2ec'],
  'neon-abyss': ['霓虹渊', 'Neon Abyss', '数据星群    /    生成式音乐    /    Trance', '#fd8dd1'],
  'shelter-cats': ['收容所里的猫', 'Shelter Cats', '2026 年 6 月档案    /    照片与像素肖像', '#a34928'],
  'cat-and-mouse': ['猫鼠之间', 'Cat & Mouse', '猫的步态    /    鼠标与触屏交互', '#b14b17'],
  support: ['PBCPlanner', 'Support', '使用帮助    /    地图与定位    /    反馈', '#285d57', 'support', 'App support'],
  privacy: ['PBCPlanner', 'Privacy Policy', '隐私政策    /    本地偏好与位置权限', '#315366', 'privacy', 'Privacy'],
};

function topic(key) {
  const [title, subtitle, footer, colour, plate = key, tag] = cards[key];
  const doc = key === 'support' || key === 'privacy';
  const page = key === 'home' ? 'index.html' : doc ? 'pbcplanner/' + key + '.html' : 'demos/' + key + '/index.html';
  const html = read(page).toString();
  const target = type => html.match(new RegExp('(?:name|property)="' + type + ':image" content="([^"]+)"'))?.[1];
  const url = new URL(target('og'));
  assert.equal(target('og'), target('twitter'), page);
  assert.equal(url.origin, 'https://qrost.github.io');
  const file = url.pathname.slice(1);
  assert.match(file, /^[a-z0-9/-]+\.png$/);
  const number = plates.indexOf(plate) + 1;
  const dark = ['visual-page', 'neon-abyss'].includes(key);
  const section = number < 8 ? 'Research' : dark ? 'Generative art' : 'Interactive';
  const heading = tag || section + '   /   ' + String(number).padStart(2, '0');
  const style = doc ? 'doc latin' : key.startsWith('pebble-') ? 'latin' : dark ? 'dark' : key === 'home' ? 'index' : '';
  const data = { key, file, title, subtitle, footer, colour, style, heading, plate };
  const meta = {
    site: 'CuriousArc',
    topic: key,
    source: digest(JSON.stringify(data) + digest(mark) + figures + css + read('tools/share-cards.mjs')),
  };
  if (key === 'architecture-history') {
    // Preserve the base catalogue checks separately from the larger reading index.
    meta.counts = JSON.stringify(Object.fromEntries(['works', 'people', 'verified_entities_and_relations']
      .map(k => [k, manifest.counts[k]])));
    meta.cells = JSON.stringify({ run: manifest.coverage.cells.length, total: grid.cell_count });
    meta.data_version = manifest.data_version;
    meta.reading = JSON.stringify(summary);
  }
  return { data, meta };
}

const items = Object.keys(cards).map(topic);
assert.equal(new Set(items.map(item => item.data.file)).size, items.length, 'Use a distinct card per topic');
const batch = items.filter(item => !args.only || item.data.key === args.only);
assert(batch.length, 'Unknown share card');

// Chromium provides the pixels. Save source metadata before the final IEND chunk,
// so an offline check can detect stale renders without comparing system fonts.
function tagged(png, fields) {
  const blocks = Object.entries(fields).map(([k, v]) => {
    const body = Buffer.from('tEXt' + k + '\0' + v, 'latin1');
    const block = Buffer.alloc(body.length + 8);
    block.writeUInt32BE(body.length - 4);
    body.copy(block, 4);
    block.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return block;
  });
  return Buffer.concat([png.subarray(0, -12), ...blocks, png.subarray(-12)]);
}
function check({ data, meta }) {
  const png = read(data.file);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const tags = {};
  for (let start = 8; start + 12 <= png.length;) {
    const size = png.readUInt32BE(start);
    if (png.toString('ascii', start + 4, start + 8) === 'tEXt') {
      const [key, value] = png.toString('latin1', start + 8, start + 8 + size).split('\0');
      tags[key] = value;
    }
    start += size + 12;
  }
  for (const [k, v] of Object.entries(meta)) {
    assert.equal(tags[k], String(v), 'Stale ' + k + ' for ' + data.file + '. Run npm run build:cards');
  }
}

async function drawPlates(page) {
  const links = plates.map(key => '<a data-plate="' + key + '"><h3></h3></a>').join('');
  await page.setContent('<section>' + links + '</section><span id="plate-id"></span><span id="plate-label"></span>' +
    '<svg><g id="drawing"></g></svg>');
  await page.addScriptTag({ content: figures });
  return page.evaluate(() => {
    const art = {};
    for (const a of document.querySelectorAll('[data-plate]')) {
      a.dispatchEvent(new FocusEvent('focus'));
      const group = document.getElementById('drawing');
      if (!group.querySelector('defs')) throw Error('Missing plate ' + a.dataset.plate);
      art[a.dataset.plate] = group.innerHTML;
    }
    return art;
  });
}

function customFonts() {
  return [['serif', 'CardSerif'], ['sans', 'CardSans'], ['cjk', 'CardCJK'], ['sans-bold', 'CardSans']]
    .filter(([key]) => args[key])
    .map(([key, family]) => '@font-face {font-family:' + family + ';font-weight:'
      + (key === 'sans-bold' ? '700' : '400') + ';src:url(data:font/ttf;base64,'
      + readFileSync(args[key]).toString('base64') + ')}').join('\n');
}
async function render() {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.route('**/*', route => route.abort());
    const art = await drawPlates(page);
    // App documents use a folded route map and a set of concentric locks.
    const etch = art['china-housing'].match(/<defs>[\s\S]+?<\/defs>/)[0];
    art.support = etch
      + '<path d="M53 94 157 47 262 94 367 47V236L262 283 157 236 53 283Z"/>'
      + '<path d="M157 47 262 94V283L157 236Z" fill="url(#etch)"/>'
      + '<path d="m53 146 104-47 105 47 105-47M53 236l104-47 105 47 105-47" stroke-dasharray="3 4"/>'
      + '<path d="M83 221C108 209 114 137 157 148S190 227 262 199Q311 180 316 137" stroke="var(--accent)" stroke-width="4"/>'
      + '<circle cx="83" cy="221" r="7" fill="var(--accent)" stroke="none"/>'
      + '<path d="M316 142C298 114 280 103 280 79A36 36 0 0 1 352 79C352 103 334 114 316 142Z" fill="var(--accent)" stroke="none"/>'
      + '<circle cx="316" cy="78" r="13" fill="var(--sheet)" stroke="none"/>';
    art.privacy = etch + '<path d="M210 9V321M54 165H366" stroke-dasharray="6 3 1 3" stroke="var(--sub)"/>'
      + Array.from({ length: 18 }, (_, i) => '<ellipse cx="210" cy="165" rx="80" ry="130" transform="rotate('
        + (i * 10) + ' 210 165)" stroke-width=".95"/>').join('')
      + '<circle cx="210" cy="165" r="80" fill="var(--sheet)"/>'
      + '<circle cx="210" cy="165" r="70" fill="url(#etch)"/>'
      + '<path d="M200 165A25 25 0 1 1 220 165L231 207H189Z" fill="var(--accent)" stroke="var(--accent)"/>';
    const drawings = ['architecture-history', 'china-auto', 'shelter-cats', 'pebble-beach-2027',
      'neon-abyss', 'wfoe-china', 'china-housing', 'pharm-companies', 'china-industrial-software'];
    art.index = drawings.map((key, i) =>
      '<g transform="translate(' + (i % 3 * 142) + ' ' + (Math.floor(i / 3) * 111) + ') scale(.329)" stroke-width="2.6">'
      + art[key].replaceAll('etch', 'etch-' + i) + '</g>').join('');
    art['cat-and-mouse'] = '<g transform="translate(-40 -33) scale(1.19)">' + art['cat-and-mouse']
      .replace('opacity=".55"', 'opacity=".9"').replace('stroke-width=".7"', 'stroke-width="1.7"') + '</g>';
    const template = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>' + css + customFonts()
      + '</style></head><body><header><div class="brand"><img alt="" src="data:image/svg+xml;base64,'
      + mark.toString('base64') + '">CuriousArc</div><small></small></header><main><div><h1></h1><h2></h2></div>'
      + '<figure><svg viewBox="0 0 420 330" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" '
      + 'stroke="currentColor" fill="none"></svg></figure></main><footer><div></div><small>qrost.github.io</small></footer></body></html>';
    // Use a fresh document so the index's event handlers stay out of export.
    await page.goto('about:blank');
    await page.setContent(template);
    const renders = [];
    for (const item of batch) {
      const { data, meta } = item;
      assert(art[data.plate], data.plate);
      await page.evaluate(async ({ data, drawing }) => {
        document.body.className = data.style;
        document.body.style.setProperty('--accent', data.colour);
        const select = s => document.querySelector(s);
        select('header small').textContent = data.heading;
        select('footer div').textContent = data.footer;
        select('svg').innerHTML = drawing;
        for (const [tag, value] of [['h1', data.title], ['h2', data.subtitle]]) {
          const heading = select(tag);
          heading.style.fontSize = '';
          heading.textContent = value;
        }
        await document.fonts.ready;
        await select('img').decode();
        for (const tag of ['h1', 'h2']) {
          const heading = select(tag);
          const max = select('figure').getBoundingClientRect().left - heading.getBoundingClientRect().left - 24;
          const px = parseFloat(getComputedStyle(heading).fontSize);
          if (heading.offsetWidth > max) heading.style.fontSize = Math.floor(px * max / heading.offsetWidth) + 'px';
          if (heading.offsetWidth > max + 2) throw Error(data.key + ' heading overflow');
        }
        if (select('footer div').getBoundingClientRect().right + 12 > select('footer small').getBoundingClientRect().left
          || document.documentElement.scrollWidth > innerWidth || document.body.scrollHeight > innerHeight) {
          throw Error(data.key + ' share layout overflow');
        }
      }, { data, drawing: art[data.plate] });
      renders.push([data.file, tagged(await page.screenshot(), meta)]);
    }
    for (const [file, payload] of renders) {
      mkdirSync(dirname(resolve(root, file)), { recursive: true });
      writeFileSync(resolve(root, file), payload);
    }
  } finally {
    await browser.close();
  }
}
if (!args.check) await render();
batch.forEach(check);
console.log('CuriousArc · ' + batch.length + ' share cards ' + (args.check ? 'verified' : 'rendered and verified'));
