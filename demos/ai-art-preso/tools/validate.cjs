// Offline checks for bilingual data and assets. No raw lecture files are needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname,'..'));
global.window = {};
require('../assets/js/slides.js');
require('../assets/js/timeline.js');
require('../assets/js/lineage.js');
require('../assets/js/problems.js');
require('../assets/js/diagrams.js');
const {slides} = window.AI_ART_PRESO_DECK;
const {lanes,nodes} = window.AI_ART_PRESO_TIMELINE;
const diagrams = window.AI_ART_PRESO_DIAGRAMS;
assert.deepEqual(slides.slice(-4).map(s=>s.id),['astra-blender','problem-map','tech-lineage','timeline-appendix']);
const {problems,problemGroups} = window.AI_ART_PRESO_TIMELINE;
assert.equal(typeof window.AI_ART_PROBLEMS.mount,'function');
const {leaves} = window.AI_ART_PROBLEMS;
assert.equal(leaves.length,25);
assert.equal(new Set(leaves.map(l=>l.id)).size,leaves.length);
for(const l of leaves){
  assert.ok(problems.some(p=>p.id===l.problem),'Leaf problem missing '+l.id);
  assert.ok(slides.some(s=>s.id===l.slide),'Leaf slide missing '+l.id);
  assert.ok(['work','obs'].includes(l.kind) && l.pages && l.zh && l.en,'Invalid leaf '+l.id);
}
for(const p of problems) assert.ok(leaves.some(l=>l.problem===p.id),'No tree leaf for '+p.id);
assert.equal(problems.length,9);
assert.equal(new Set(problems.map(p=>p.id)).size,9);
assert.ok(problemGroups.length===3 && problemGroups.every(g=>g.zh && g.en));
for(const p of problems){
  assert.ok(lanes.some(l=>l.id===p.lane) && problemGroups.some(g=>g.id===p.group) && p.posedYear,p.id);
  for(const lang of ['zh','en']) for(const key of ['short','question','posed','evolution',p.consistency?'consistencyNote':'bridge']) assert.ok(p[lang][key]?.trim(),p.id+' '+lang+' '+key);
}
assert.equal(problemGroups.find(g=>g.consistency).id,'spatiotemporal');
assert.ok(problems.filter(p=>p.consistency).every(p=>p.group==='spatiotemporal'));
for(const n of nodes){
  assert.ok(problems.some(p=>p.id===n.problem) && ['origin','evolve'].includes(n.role),'Problem missing on '+n.id);
}
for(const p of problems) assert.ok(nodes.some(n=>n.problem===p.id && n.role==='origin'),'No origin for '+p.id);
const framework = ['cover','problem-map','tech-lineage','timeline-appendix'];
for(const s of slides){
  if(framework.includes(s.id)) assert.ok(!s.problem,s.id);
  else {
    assert.ok(problems.some(p=>p.id===s.problem),'Problem missing on slide '+s.id);
    assert.ok(s.zh.problemNote?.trim() && s.en.problemNote?.trim(),'Problem note missing on '+s.id);
  }
}
const tree=window.AI_ART_LINEAGE;
const milestones=new Map(tree.points.map(p=>[p.id,p]));
assert.equal(milestones.size,tree.points.length);
for(const p of tree.points){
  assert.ok(nodes.some(n=>n.id===p.id&&n.year===p.year&&n.url===p.url),'Timeline missing source for '+p.id);
  assert.ok(p.zh && p.en && p.label && new URL(p.url).protocol==='https:',p.id);
  assert.ok(lanes.some(l=>l.id===p.lane),p.id);
  assert.ok(tree.edges.some(e=>e.from===p.id||e.to===p.id),'Isolated point '+p.id);
}
for(const e of tree.edges){
  const a=milestones.get(e.from), b=milestones.get(e.to);
  assert.ok(a && b && a.x<b.x && a.year<b.year,'Invalid chronological connection '+e.from+' to '+e.to);
}
const studioFilms = ["aerial-original","aerial-treated","banana","block-img2img","capture","das-turn","fashion-maze","gaussian","library-lora","hailuo-scale","hallucination","hallucination-bts","happy-oyster","nerf-view","room-take-1","room-take-2","sora-wood","library-lineart","tower-assembly","tower-model","unreal-light","veo-1","veo-2","veo-3","veo-4","veo-5","veo-6","veo-7","veo-8"];
const legacyPosters = {
  'unreal-light':'sciarc-p53-ue4-fire','aerial-original':'aerial-source',
  'aerial-treated':'aerial-paint',hallucination:'hall-room',
  'refik-2017':'refik-2017','refik-2019':'refik-2019'
};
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
      assert.equal(item.src, works+(legacyPosters[item.film] || 'film-'+item.film)+'.webp');
      if (studioFilms.includes(item.film)) {
        assert.equal(item.sourceUrl,'https://www.instagram.com/deephallucination/');
        assert.equal(item.linkLabel,'@deephallucination');
      }
      assert.ok(item.title && item.sourceUrl && item.cues.every(c=>c.time>=0 && c.label));
      films.push(item.film);
    }
    if (item.frames) assert.ok(item.frames[item.start]?.src);
    if (item.filmLabels) {
      assert.equal(item.filmLabels.length,item.exhibits.length,'Each film version needs a label');
      assert.ok(item.filmLabels.every(label=>label.trim()) && item.exhibits.every(ex=>ex.film));
    }
    if (item.tabs) assert.equal(new Set(item.tabs.map(t=>t.id)).size,item.tabs.length);
    Object.values(item).forEach(visit);
  }
  slides.forEach(slide=>visit(slide[lang]));
  assert.equal(new Set(slots).size,slots.length);
  return {films:films.sort(),slots};
}
const manifest = mediaManifest('zh');
assert.deepEqual(manifest,mediaManifest('en'),'Mismatched media in translation');
assert.deepEqual(manifest.films,[...studioFilms,'atlas','coke','genie3','genie4','sora','refik-2017','refik-2019'].sort());
assert.deepEqual(manifest.slots,[]);
const html = fs.readFileSync('index.html','utf8');
assert.deepEqual(html.match(/data-films="([^"]+)"/)[1].split(" "),studioFilms);
assert.ok(html.includes('01 / '+slides.length+'<') && html.includes('max="'+slides.length+'"'), 'Update the HTML fallback count');

function check(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const [key,value] of Object.entries(obj)) {
    if (['src','demoImage','background','centre'].includes(key)) {
      assert.ok(files.has(value), 'Missing or non-local image '+value);
      used.add(value);
    }
    if (key==='cycle') {
      assert.equal(value.length,2);
      for(const side of value) {
        assert.equal(side.length,6);
        for(const set of side) {
          assert.equal(set.length,3);
          for(const src of set) {
            assert.ok(files.has(src),'Missing CycleGAN example '+src);
            used.add(src);
          }
        }
      }
    }
    if (key==='panorama') {
      assert.equal(value.length,13);
      value.forEach((src,i)=>{
        assert.equal(src,works+'courtyard-'+String(i+1).padStart(2,'0')+'.webp');
        assert.ok(files.has(src),'Missing panorama panel '+src);
        used.add(src);
      });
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
