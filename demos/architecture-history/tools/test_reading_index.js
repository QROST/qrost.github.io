#!/usr/bin/env node
/* Offline contract for the view-time join. Run from any working directory. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
for (const file of ['reading', 'reading-candidates', 'reading-index']) require('../assets/js/' + file + '.js');
const reading = window.ARCH_READING;
const candidates = window.ARCH_READING_CANDIDATES;
const { create } = window.ARCH_INDEX;
const dir = path.resolve(__dirname, '../assets/data');
const read = key => require(path.join(dir, key + '.json'))[key];
const data = {
  people: read('people'), places: read('places'), practices: read('practices'), relations: read('relations'),
  works: fs.readdirSync(path.join(dir, 'works')).filter(name => /^shard-\d+\.json$/.test(name))
    .flatMap(file => require(path.join(dir, 'works', file)).works),
};
const baseCredits = data.works.map(work => work.credits.length);
const index = create(data, reading, candidates);
const person = key => reading.people[key].id;
const work = id => index.entities[id];
const people = Object.values(reading.people);
const checkLanguage = row => assert.ok(row.zh && row.en, JSON.stringify(row));
assert.equal(index.all.length, data.works.length + data.people.length + data.practices.length + data.places.length +
  index.all.filter(e => e.supplement).length, 'new items must not replace catalog entities');
assert.deepEqual(data.works.map(work => work.credits.length), baseCredits, 'original credits mutated');
assert.equal(people.length, new Set(people.map(row => row.id)).size);
assert.equal(reading.works.length, new Set(reading.works.map(row => row.id)).size);
for (const source of Object.values(reading.sources)) {
  checkLanguage(source);
  assert.equal(new URL(source.url).protocol, 'https:');
}
const candidateWorkIds = new Set(candidates.works.map(work => work.id));
const selectedAuthors = new Set(reading.works.flatMap(work => work.authors));
for (const row of people.concat(reading.works)) {
  checkLanguage(row);
  const entity = index.entities[row.id];
  if (row.id.includes('-wd-')) {
    assert.ok(!entity.supplement || (row.authors && candidateWorkIds.has(row.id)), 'unknown catalog ID ' + row.id);
  }
  assert.ok(index.references.get(row.id)?.length, 'missing source ' + row.id);
  if (!row.authors) {
    assert.ok(selectedAuthors.has(row.id), 'profile needs a directly cited project ' + row.id);
    assert.ok(index.worksByPerson.has(row.id), 'orphan profile ' + row.id);
    continue;
  }
  assert.ok(reading.sources[row.ref]);
  assert.ok(row.cityZh && row.cityEn && row.authors.length && row.region);
  if (row.institution) {
    assert.ok(index.related.get(row.id).includes(row.institution));
    assert.ok(index.related.get(row.institution).includes(row.id));
  }
  assert.equal(row.authors.length, new Set(row.authors).size);
  for (const [id, phase] of Object.entries(row.phases || {})) {
    checkLanguage(phase);
    if (phase.ref) assert.ok(index.references.get(row.id).includes(reading.sources[phase.ref]));
    assert.ok(row.authors.includes(id));
  }
  for (const id of row.authors) assert.ok(index.worksByPerson.get(id).includes(entity));
}
const ids = new Set();
for (const row of index.relations) {
  assert.ok(!ids.has(row.id), row.id);
  ids.add(row.id);
  assert.notEqual(row.from_id, row.to_id);
  for (const id of [row.from_id, row.to_id]) {
    assert.ok(index.entities[id] && index.byPerson.get(id).includes(row), 'missing endpoint ' + id);
    if (row.source) assert.equal(index.entities[id].entity_type, 'person');
  }
  if (row.group === 'reading') {
    checkLanguage(row);
    assert.ok(reading.sources[row.ref]);
    const refIds = [row.ref, ...row.moreRefs];
    assert.equal(new Set(refIds).size, refIds.length);
    for (const key of refIds) {
      assert.ok(reading.sources[key], key);
      for (const id of [row.from_id, row.to_id]) {
        assert.ok(index.references.get(id).includes(reading.sources[key]), key);
      }
    }
    assert.equal(row.undirected, ['project', 'founders', 'teaching', 'professional_collaborator'].includes(row.relation_type));
  }
  if (row.group === 'fresh') {
    const kinds = { P1066: 'student_of_recorded', P802: 'student_of_recorded',
      P184: 'doctoral_advisor', P185: 'doctoral_advisor', P737: 'documented_influence', P1327: 'professional_collaborator' };
    assert.equal(row.relation_type, kinds[row.property]);
    assert.equal(row.undirected, row.property === 'P1327');
    assert.match(row.source.url, /&oldid=\d+$/);
  }
}
// A change of name must not create a second project or lose its map point.
for (const [old, id] of [['barcelona', 807915], ['cctv', 754321], ['jumex', 5142722]]) {
  assert.equal(work('work-reading-' + old), undefined);
  const row = work('work-wd-q' + id);
  assert.ok(row.coordinates && row.reading);
}
const pavilion = work('work-wd-q807915');
assert.ok(pavilion.catalogPeriods.includes('1919_1945') && pavilion.catalogPeriods.includes('1980_1999'));
assert.equal(pavilion.reading.phases[person('reich')].year, 1929);
assert.equal(pavilion.reading.phases[person('ramos-galino')].year, 1986);
const macba = work('work-wd-q115154947');
assert.ok(macba.credits.some(c => c.entity_id === person('ramos-galino')));
assert.ok(!macba.credits.some(c => c.entity_id === 'person-wd-q42394957'));
assert.ok(data.works.find(w => w.id === macba.id).credits.some(c => c.entity_id === 'person-wd-q42394957'));
assert.ok(index.worksByPerson.get(person('ramos-galino')).includes(pavilion));
assert.ok(index.worksByPerson.get(person('ramos-galino')).includes(macba));

assert.equal(index.relations.filter(row => row.group === 'reading').length, reading.relations.length);
assert.equal(index.relations.filter(row => row.group === 'fresh').length, candidates.relations.length);
for (const row of index.works) {
  const credits = new Set();
  for (const credit of row.credits) {
    const key = [credit.entity_id, credit.role, credit.phase].join('|');
    assert.ok(!credits.has(key), 'duplicate contributor ' + row.id);
    credits.add(key);
    assert.ok(index.entities[credit.entity_id] && (credit.claim_id || credit.source?.url));
  }
}
for (const row of candidates.works) {
  assert.ok(index.references.get(row.id).some(source => source.url === row.url), row.id);
  for (const { entity_id: id } of row.credits) {
    assert.ok(index.worksByPerson.get(id).some(w => w.id === row.id), row.id);
  }
}
// Same work across generations must not imply that the architects met.
const shared = index.shared.get(person('murphy')).get(person('guan'));
assert.ok(shared.some(w => w.id === 'work-reading-tsinghua-library'));
assert.ok(!index.byPerson.get(person('guan')).some(r => [r.from_id, r.to_id].includes(person('murphy'))));
assert.ok(index.byPerson.get(person('guan')).some(r =>
  r.from_id === person('lin') && r.to_id === person('guan') && r.relation_type === 'mentor' && !r.undirected));
assert.ok(index.shared.get(person('wang')).has(person('lu')));
assert.ok(work('work-wd-q54854431').credits.some(c => c.entity_id === person('liu')));
assert.ok(work('work-wd-q62408').credits.some(c => c.entity_id === person('barry')));
assert.ok(!work('work-wd-q62408').credits.some(c => c.entity_id === 'person-wd-q5075445'));
assert.ok(!work('work-wd-q4948040').credits.some(c => c.entity_id === person('johnson')));
assert.ok(work('work-reading-boylston').credits.some(c => c.entity_id === person('johnson')));
assert.equal(index.related.get('work-wd-q894583').length, 2);
assert.ok(data.relations.some(r => r.id === index.excludedRelation));
assert.ok(!ids.has(index.excludedRelation));
// Exercise both an incoming study record and a repeated source with reversed
// endpoints on a tiny fixture, including when the optional dataset is empty.
const sample = { people: data.people.slice(0, 3), works: [], practices: [], places: [], relations: [] };
const [a, b, c] = sample.people.map(row => row.id);
sample.relations.push({ id: 'old', relation_type: 'student_of_recorded', from_id: a, to_id: b });
const emptyReading = { people: {}, works: [], relations: [] };
const example = create(sample, emptyReading, {
  works: [],
  relations: [
    { from_id: b, to_id: a, property: 'P1066' },
    { from_id: a, to_id: c, property: 'P802', url: 'https://www.wikidata.org/w/index.php?oldid=1' },
    { from_id: a, to_id: c, property: 'P1066' },
  ],
});
assert.equal(example.relations.length, 2);
assert.equal(example.byPerson.get(c)[0].group, 'fresh');
assert.equal(example.byPerson.get(c)[0].source.en, 'Wikidata · P802');
assert.equal(example.byPerson.get(c)[0].from_id, a);
const approved = { includeCandidates: false };
// An imported candidate and its later editorial source describe the same work.
// Both references must survive without multiplying the credit.
const zedek = work('work-wd-q5160670');
assert.equal(zedek.reading.ref, 'zedekYear');
assert.ok(zedek.supplement && index.donated.has(zedek.id) && index.featured.has(zedek.id));
assert.equal(index.worksByPerson.get(person('goodman')).filter(w => w.id === zedek.id).length, 1);
assert.equal(zedek.credits.filter(c => c.entity_id === person('goodman')).length, 1);
assert.ok(index.references.get(zedek.id).some(r => r.url.includes('michiganmodern.org')));
const opera = work('work-wd-q312576');
assert.deepEqual(opera.readingYears, [1742, 1787, 1844, 1928, 1942, 1955, 2017]);
assert.deepEqual(work('work-wd-q2027162').readingYears, [1948, 1965]);
// Work histories stay searchable without borrowing a different person's date or role.
assert.deepEqual(work('work-reading-tsinghua-library').readingYears, [1919, 1931, 1991, 2016]);
assert.deepEqual(work('work-wd-q244877').readingYears, [2003, 2008, 2022]);
assert.deepEqual(work('work-wd-q188740').readingYears, [1939, 1964, 1984, 2004, 2019]);
assert.deepEqual(work('work-wd-q1156823').readingYears, [2007, 2026]);
assert.equal(index.entities['person-reading-zhangM'], undefined);
assert.equal(person('zhangM'), 'person-wd-q108117558');
const osaka = work('work-wd-q10938355');
assert.equal(osaka.credits.length, 3);
assert.match(osaka.reading.phases[person('okadaS')].en, /competition/);
assert.match(osaka.reading.phases[person('kataoka')].en, /detailed design/);
assert.equal(work('work-wd-q14708175').phaseNotes['person-wd-q8016129'], 'guideOpenedBeforeBirth');
assert.equal(work('work-wd-q107640860').phaseNotes['person-wd-q12023838'], 'guideOpenedEarly');
assert.equal(work('work-wd-q102155962').phaseNotes['person-wd-q3629653'], 'guideOpenedAfterDeath');
assert.equal(work('work-wd-q102155962').phaseNotes['person-wd-q50354315'], undefined);
const types = fs.readFileSync(path.join(__dirname, 'reading-building-types.tsv'), 'utf8');
assert.doesNotMatch(types, /^Q(?:27686|3914|43229|811979)\t/m, 'an organization or broad structure is not a building type');
assert.deepEqual(index.connect(person('pei'), person('yip'), approved).map(step => step.to),
  [person('thaiKer'), person('yip')]);
assert.equal(index.connect(person('bawa'), person('guna'), approved)[0].link.undirected, true);
assert.equal(index.connect(person('mangun'), person('matin'), approved)[0].link.relation_type, 'influence');
assert.equal(index.connect(person('voNghia'), person('naito'), approved)[0].link.from_id, person('naito'));
assert.equal(work('work-wd-q14874437').credits.length, 5);
assert.equal(work('work-wd-q3272625').credits.filter(c => c.entity_id === person('nostvik')).length, 1);
assert.match(work('work-wd-q3272625').reading.phases[person('mutiso')].en, /early design/);
assert.ok(!work('work-wd-q558496').credits.some(c => c.entity_id === person('razaDada')));
assert.ok(!work('work-reading-tangalle-bay').credits.some(c => c.entity_id === person('bawa')));
assert.ok(!work('work-reading-granite-jo').credits.some(c => c.entity_id === person('mpahlwa')));

assert.equal(index.connect(person('kaiji'), person('chang'), approved)[0].link.moreRefs[0], 'kaijiInfluence');
assert.equal(index.connect(person('diller'), person('renfro'), approved)[0].link.relation_type, 'office');
assert.equal(index.sharedWorks(person('diller'), person('renfro'), false).length, 8);
assert.equal(work('work-wd-q697314').reading.phases[person('jinShi')].ref, 'panSYS');
assert.deepEqual(work('work-wd-q151897').readingYears, [1889, 1894, 1973, 1999]);
for (const profile of people) {
  const selected = index.worksByPerson.get(profile.id).filter(row => row.reading?.authors.includes(profile.id));
  const dates = selected.map(row => row.reading.phases?.[profile.id]?.year ?? row.reading.year ?? 0);
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a), profile.en);
}
assert.equal(opera.reading.phases[person('knobelsdorff')].year, 1742);
assert.equal(opera.reading.phases[person('paulick')].year, 1955);
assert.ok(['1500_1799', '1800_1918', '1919_1945', '1946_1979', '2000_present']
  .every(period => opera.catalogPeriods.includes(period)));
assert.equal(index.connect(person('knobelsdorff'), person('paulick'), approved), null);
assert.equal(index.sharedWorks(person('knobelsdorff'), person('paulick'), false)[0], opera);
assert.equal(index.entities[person('baumgarten')].birth.earliest, 1900);
assert.ok(!work('work-wd-q151897').credits.some(c => c.entity_id === 'person-wd-q2058838'));
assert.equal(work('work-reading-ntu-chemical-engineering').reading.phases[person('jinShi')].ref, 'ntuChemPaper');
assert.ok(work('work-wd-q536955').reading.authors.includes(person('zongjiang')));
assert.deepEqual(index.connect(person('liang'), person('zheng'), approved).map(s => s.to),
  ['daoZeng', 'zhuang', 'zheng'].map(person));
for (const [a, b] of [['zhuang', 'zheng'], ['elia', 'veneris']]) {
  const records = index.linksFor(person(a), false).filter(r => r.to_id === person(b));
  assert.deepEqual(records.map(r => r.relation_type).sort(), ['project', 'teacher']);
}
assert.equal(index.connect(person('lin'), person('guan'), approved)[0].link.relation_type, 'mentor');
assert.equal(index.connect(person('guan'), person('lin'), approved)[0].link.from_id, person('lin'));
const shareOnly = index.connect(person('guan'), person('murphy'), { ...approved, includeShared: true });
assert.equal(shareOnly.length, 1);
assert.equal(shareOnly[0].work.id, 'work-reading-tsinghua-library');
assert.ok(!index.connect(person('guan'), person('murphy'), approved)?.some(step => step.work));
assert.deepEqual(example.connect(a, a), []);
assert.equal(example.connect(a, 'missing'), null);
assert.equal(example.connect(a, b, approved), null);
const journey = example.connect(b, c);
assert.equal(journey.length, 2);
assert.equal(journey[0].link.from_id, a);
assert.equal(journey[0].from, b);
assert.equal(journey[1].from, a);
assert.equal(journey[1].to, c);
assert.equal(journey[1].link.property, 'P802');
const unlinked = index.people.filter(p => !index.worksByPerson.has(p.id) && !index.byPerson.has(p.id));
const contact = index.relations.filter(row =>
  [row.from_id, row.to_id].every(id => index.entities[id].entity_type === 'person'));
const report = {
  baseWorks: data.works.length,
  basePeople: data.people.length,
  works: index.works.length,
  people: index.people.length,
  credits: index.works.reduce((sum, work) => sum + work.credits.length, 0),
  personLinks: contact.length,
  practiceLinks: index.relations.length - contact.length,
  uniquePairs: new Set(contact.map(row => [row.from_id, row.to_id].sort().join('|'))).size,
  coCredits: index.sharedPairs,
  isolatedPeople: unlinked.length,
  peopleWithWorks: index.people.filter(p => index.worksByPerson.has(p.id)).length,
  selectedProjects: reading.works.length,
  selectedPeople: people.length,
  selectedCredits: reading.works.reduce((sum, row) => sum + row.authors.length, 0),
  selectedLinks: reading.relations.length,
  selectedSources: Object.keys(reading.sources).length,
  candidateWorks: candidates.works.length,
  candidateCredits: candidates.works.reduce((sum, row) => sum + row.credits.length, 0),
  candidateLinks: index.relations.filter(row => row.group === 'fresh').length,
  openingYears: candidates.works.filter(work => work.opened).length,
};
const file = path.join(__dirname, 'reading-summary.json');
if (process.argv.includes('--write')) fs.writeFileSync(file, JSON.stringify(report, null, 2) + '\n');
assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), report, 'Regenerate with node tools/test_reading_index.js --write');
console.log('Reading index OK', report);
