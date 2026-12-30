'use strict';

const assert = require('node:assert/strict');

global.window = globalThis;
require('../assets/js/data.js');
const { render } = require('../assets/js/app.js');
const data = window.PEBBLE_2027_DATA;
const sources = new Map(data.sources.map(entry => [entry.id, entry]));
const checkBilingual = entry => {
  assert(entry && ['zh', 'en'].every(lang => typeof entry[lang] === 'string' && entry[lang].trim()),
    'Missing bilingual copy ' + JSON.stringify(entry));
};
const evidence = ids => {
  assert(ids.length, 'Missing evidence');
  for (const id of ids) assert.equal(sources.get(id)?.role, 'evidence', 'Missing evidence for ' + id);
};
const dated = entry => assert.equal(entry.checkedOn, data.factsCheckedOn);

assert.equal(data.schemaVersion, 3);
assert.equal(data.status, 'partial');
assert.equal(data.year, 2027);
assert.equal(data.initializedOn, '2026-08-21');
assert.match(data.factsCheckedOn, /^\d{4}-\d{2}-\d{2}$/);
assert(data.factsCheckedOn >= '2026-11-24', 'This edition describes tickets on sale');
assert.equal(data.archive.year, 2026);
assert.equal(data.archive.href, '../pebble-beach-2026/');
checkBilingual(data.archive.label);
assert.equal(data.provenance.scope, 'official-current-year-only');
dated(data.provenance);
checkBilingual(data.provenance.note);
for (const label of [...Object.values(data.labels), ...Object.values(data.meta)]) checkBilingual(label);

const site = 'https://www.pebblebeachconcours.net/';
const canonical = {
  'official-calendar': 'event-calendar/',
  'official-tour': 'event/pebble-beach-tour-delegance/',
  'official-tickets': 'plan-your-visit/tickets/',
  'official-directions': 'plan-your-visit/directions-parking-event-maps/',
  'official-village': 'event/concours-village/',
  'official-classes': 'cars/2027-featured-classes/',
  'official-entrants': 'participants/entrants/',
  'official-accommodations': 'plan-your-visit/accommodations/',
  'official-forum-tickets': 'events/pebble-beach-classic-car-forum/',
  'ticket-support': 'https://tickets.pebblebeachconcours.net/support',
  'ticket-terms': 'https://tickets.pebblebeachconcours.net/agb',
  'ticket-refunds': 'https://tickets.pebblebeachconcours.net/p/refund-policy',
  'youth-quota': 'chairmans-message/from-the-drivers-seat/',
  'ticket-youth': 'events/pebble-beach-concours-delegance-announces-new-youth-tickets/',
  'ticket-general': 'plan-your-visit/tickets/general-admission-tickets/',
  'ticket-club': 'plan-your-visit/tickets/club-delegance-tickets/',
  'ticket-venue': 'plan-your-visit/tickets/venue-above-the-concept-lawn-tickets/',
  'ticket-gallery': 'plan-your-visit/tickets/concours-gallery-at-the-gallery-cafe-tickets/',
  'ticket-patio': 'plan-your-visit/tickets/patrons-patio-tickets/',
  'ticket-chairman': 'plan-your-visit/tickets/chairmans-hospitality-at-the-lodge-tickets/',
  'gooding-auctions': 'https://www.goodingco.com/auction/pebble-beach-auctions-2027',
  'pebble-resort': 'https://www.pebblebeach.com/events/concours-delegance/'
};
assert.equal(sources.size, data.sources.length);
assert.equal(data.sources.filter(source => source.watchlist).length, 7);
assert.equal(sources.get('official-updates').role, 'watchpoint');
for (const [id, path] of Object.entries(canonical)) {
  evidence([id]);
  assert.equal(sources.get(id).url, new URL(path, site).href);
}
for (const source of data.sources) {
  dated(source);
  checkBilingual(source.label);
  assert(source.url.startsWith(site) || source.url === canonical[source.id]);
  assert.doesNotMatch(source.url, /\/uploads\/2026\/|auctions-2026/);
  assert(['evidence', 'watchpoint'].includes(source.role));
}

const events = [...data.confirmedEvents, data.pavilion];
assert.equal(data.confirmedEventCount, 7);
assert.equal(data.confirmedEvents.length, data.confirmedEventCount);
assert.deepEqual(events.map(entry => [entry.id, entry.startDate, entry.endDate]), [
  ['motoring-classic', '2027-08-02', '2027-08-11'],
  ['pebble-beach-auctions', '2027-08-11', '2027-08-14'],
  ['tour-delegance', '2027-08-12', '2027-08-12'],
  ['retroauto', '2027-08-12', '2027-08-15'],
  ['classic-car-forum', '2027-08-12', '2027-08-14'],
  ['concours-village', '2027-08-12', '2027-08-15'],
  ['concours-delegance', '2027-08-15', '2027-08-15'],
  ['merchandise-pavilion', '2027-08-12', '2027-08-15']
]);
for (const event of events) {
  dated(event);
  evidence(event.sourceIds);
  [event.title, event.details, event.location, event.access].forEach(checkBilingual);
  const visibleDates = ['11', '12', '13', '14', '15'].filter(day =>
    event.startDate <= '2027-08-' + day && '2027-08-' + day <= event.endDate);
  assert.deepEqual(Object.keys(event.slots), visibleDates, event.id);
  for (const slot of Object.values(event.slots)) {
    if (event.id === 'classic-car-forum') {
      assert.equal(slot, null, 'Forum session times are still unknown');
      continue;
    }
    assert.match(slot.time, /^(?:[01]\d|2[0-3]):[0-5]\d(?:–| \/ )(?:[01]\d|2[0-3]):[0-5]\d$/);
    checkBilingual(slot.caption);
  }
}
assert.equal(events[0].slots[11].time, '16:00 / 16:30');
assert.equal(events[3].slots[12].time, '08:00 / 09:00');
for (const lang of ['zh', 'en']) {
  for (const token of ['Seattle', 'Kirkland', '16:00', '16:30']) assert(events[0].details[lang].includes(token));
  for (const token of ['08:00', '09:00']) assert(events[3].details[lang].includes(token));
}
assert.deepEqual(events[0].sourceIds, ['official-motoring-event', 'official-motoring-info']);
assert.deepEqual(events[3].sourceIds, ['official-retroauto', 'official-faq']);

const rates = [...data.tickets, ...data.auctionTickets];
assert.deepEqual(rates.map(entry => [entry.id, entry.usd, entry.sourceId]), [
  ['general', 595, 'ticket-general'], ['youth', 200, 'ticket-youth'], ['club', 1400, 'ticket-club'],
  ['venue', 2250, 'ticket-venue'], ['gallery', 2750, 'ticket-gallery'], ['patio', 3850, 'ticket-patio'],
  ['chairman', 5300, 'ticket-chairman'], ['auction', 50, 'gooding-auctions'], ['bidder', 200, 'gooding-auctions']
]);
assert.deepEqual(data.tickets[0].increase, { date: '2027-08-01', usd: 695 });
for (const rate of rates) {
  dated(rate);
  evidence([rate.sourceId]);
  checkBilingual(rate.title);
  checkBilingual(rate.note);
}
const classIds = data.classes.map(([code]) => code);
assert.deepEqual(classIds, 'A B-1 B-2 C D E G H I J K-1 K-2 K-3 L-1 L-2 M-1 M-2 M-3 N O-1 O-2 O-3 S'.split(' '));
evidence(data.classSourceIds);
data.classes.forEach(([, title]) => checkBilingual(title));
assert.equal(data.featured.length, 7);
for (const feature of data.featured) {
  checkBilingual(feature.title);
  checkBilingual(feature.note);
  assert(feature.codes.every(code => classIds.includes(code)));
}
assert.deepEqual(data.modules.map(entry => entry.id), ['calendar', 'tickets', 'tour', 'brands', 'parking', 'commute', 'stay']);
for (const section of data.modules) {
  assert.equal(section.status, 'partial');
  assert.match(section.icon, /^\d{2}$/);
  [section.title, section.summary, ...section.needs].forEach(checkBilingual);
  assert(section.needs.length && section.facts.length && section.sourceIds.length);
  assert(section.sourceIds.every(id => sources.has(id)));
  for (const fact of section.facts) {
    dated(fact);
    checkBilingual(fact.text);
    evidence(fact.sourceIds);
  }
}

const serialized = JSON.stringify(data);
assert.doesNotMatch(serialized, /chatgpt\.com\/c\/|parking-traffic-map-2026|\/assets\/img\/events\/|pebble-beach-2026-og|Big Sur Timber Fire|Hwy 68/i);
assert.doesNotMatch(serialized, /"(?:(?:lat|lng|mapX|mapY|accuracyM|geojson|routeGeometry|coordinates))":/);
assert.doesNotMatch(serialized, /\$\s*\d/, 'Store amounts as source-checked USD values, not unsourced prose');
for (const lang of ['zh', 'en']) {
  const output = render(lang);
  assert.doesNotMatch(output, /undefined|\[object Object\]|prices remain unpublished|具体票价尚未发布/);
  for (const source of data.sources) assert(output.includes(source.url), source.id + ' is not linked');
  const notes = id => data.tickets.find(t => t.id === id).note[lang];
  assert.match(output, lang === 'zh' ? /补发门票/ : /Resend tickets/);
  assert.match(output, lang === 'zh' ? /服务动物/ : /service animals/);
  assert.match(notes('youth'), /500/);
  assert.match(notes('club'), /12/);
  const conditions = data.modules.find(m => m.id === 'tickets').facts;
  const special = conditions.find(f => f.sourceIds.includes('ticket-refunds') && f.text.en.includes('Patio'));
  assert.match(special.text[lang], lang === 'zh' ? /同场.*活动日前/ : /same event.*before the event day/i);
  assert.doesNotMatch(special.text[lang], /Gallery/);
  assert.match(output, lang === 'zh' ? /轮椅.*租赁/ : /wheelchair.*rentals/);
  assert.match(output, lang === 'zh' ? /6 英寸/ : /6 inches/);
  for (const amount of [595, 695, 200, 1400, 2250, 2750, 3850, 5300, 50]) {
    assert(output.includes('$' + amount.toLocaleString('en-US')), 'Missing list price ' + amount);
  }
}
console.log('Pebble Beach 2027: 7 signature events + pavilion, 9 ticket rows, 23 classes, ' + sources.size + ' official sources.');
