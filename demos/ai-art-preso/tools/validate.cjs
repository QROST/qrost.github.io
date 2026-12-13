// Offline checks for bilingual data and assets. No raw lecture files are needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname,'..'));
global.window = {};
require('../assets/js/slides.js');
require('../assets/js/timeline.js');
require('../assets/js/diagrams.js');
const {slides} = window.AI_ART_PRESO_DECK;
const {lanes,nodes} = window.AI_ART_PRESO_TIMELINE;
const diagrams = window.AI_ART_PRESO_DIAGRAMS;
const works = 'assets/img/works/';
const files = new Set(fs.readdirSync(works).filter(n=>n.endsWith('.webp')).map(n=>works+n));
const used = new Set();
const ids = new Set(slides.map(slide=>slide.id));
assert.equal(ids.size,slides.length);
assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length);
assert.equal(new Set(slides.map(s=>s.act.id)).size,7);
function mediaManifest(lang) {
  const films = [], slots = [];
  function visit(item) {
    if (!item || typeof item !== 'object') return;
    if (item.slot) {
      assert.ok(item.title && !item.film);
      slots.push(item.slot);
    }
    if (item.film) {
      assert.equal(item.src, works+'film-'+item.film+'.webp');
      assert.ok(item.title && item.sourceUrl && item.cues.every(c=>c.time>=0 && c.label));
      films.push(item.film);
    }
    if (item.frames) assert.ok(item.frames[item.start]?.src);
    if (item.tabs) assert.equal(new Set(item.tabs.map(t=>t.id)).size,item.tabs.length);
    Object.values(item).forEach(visit);
  }
  slides.forEach(slide=>visit(slide[lang]));
  assert.equal(new Set(slots).size,slots.length);
  return {films:films.sort(),slots};
}
const manifest = mediaManifest('zh');
assert.deepEqual(manifest,mediaManifest('en'),'Mismatched media in translation');
assert.deepEqual(manifest.films,['atlas','coke','genie3','genie4','sora','wan']);
assert.equal(manifest.slots.length,12);
const html = fs.readFileSync('index.html','utf8');
assert.ok(html.includes('01 / '+slides.length+'<') && html.includes('max="'+slides.length+'"'), 'Update the HTML fallback count');

function check(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const [key,value] of Object.entries(obj)) {
    if (['src','demoImage','background'].includes(key)) {
      assert.ok(files.has(value), 'Missing or non-local image '+value);
      used.add(value);
    }
    if (key==='diagram') assert.equal(typeof diagrams[value],'function', 'Missing diagram '+value);
    if (value && (key==='sourceUrl'||key==='url')) assert.equal(new URL(value).protocol,'https:');
    if (key==='internal') assert.ok(ids.has(obj.id),'Broken internal link '+obj.id);
    check(value);
  }
}
for (const slide of slides) {
  check(slide);
  for (const lang of ['zh','en']) {
    const c = slide[lang];
    for (const key of ['title','lead','notes','kicker']) assert.ok(c[key]?.trim(),slide.id+' '+lang+' '+key);
    if (slide.layout==='sequence') assert.ok(c.frames.length>=2 && c.frames[c.start]?.src);
    if (slide.stepCount) assert.equal(c.stepLabels.length,slide.stepCount);
  }
  for (const key of ['tabs','cases','frames','exhibits']) assert.equal(slide.zh[key]?.length,slide.en[key]?.length);
}
for (const file of files) {
  assert.ok(used.has(file),'Unreferenced plate '+file);
  const buffer = fs.readFileSync(file);
  assert.equal(buffer.toString('ascii',0,4),'RIFF');
  assert.equal(buffer.toString('ascii',8,12),'WEBP');
  assert.equal(buffer.readUInt32LE(4)+8,buffer.length,'Truncated image '+file);
}
for (const [i,n] of nodes.entries()) {
  assert.ok(lanes.some(l=>l.id===n.lane) && n.year>=1989 && n.year<=2026 && (!i||nodes[i-1].year<=n.year),n.id);
  assert.equal(new URL(n.url).protocol,'https:');
  for (const lang of ['zh','en']) for (const k of ['name','summary','delta']) assert.ok(n[lang][k]?.trim(),n.id);
}
const summary = [slides.length+' 页',files.size+' 张',nodes.length+' 个节点'];
const readme = fs.readFileSync('README.md','utf8');
for (const value of summary) assert.ok(readme.includes(value),'Update README for '+value);
console.log(summary.join(' · '));
