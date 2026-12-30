/* Join the reading indexes at view time. The revision-pinned catalog, its counts and
 * its claim arrays stay intact. A reading never promotes a source record. */
window.ARCH_INDEX = (function () {
  'use strict';
  const symmetric = new Set(['founders', 'project', 'teaching', 'professional_collaborator']);
  const instruction = new Set(['formal_teacher', 'master_of_apprentice']);
  const excludedRelation = 'relation-res-master-of-apprentice-q243240-q1866958';

  function add(map, key, row) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(row);
  }

  function normalize(value) {
    return String(value == null ? '' : value)
      .normalize('NFKD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase()
      .replace(/[·・•’'.-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Reuse the same token list for an entire pass over the catalogue.
  // Each term may match a different field, e.g. a city and a contributor.
  let lastQuery, terms;
  function matchesQuery(text, query) {
    if (lastQuery !== query || !terms) {
      lastQuery = query;
      terms = normalize(query).split(' ');
    }
    return terms.every(term => text.includes(term));
  }

  function period(year) {
    if (!Number.isInteger(year)) return 'unknown';
    if (year < 1000) return 'before_1000';
    if (year < 1500) return '1000_1499';
    if (year < 1800) return '1500_1799';
    if (year < 1919) return '1800_1918';
    if (year < 1946) return '1919_1945';
    if (year < 1980) return '1946_1979';
    return year < 2000 ? '1980_1999' : '2000_present';
  }

  function create(data, reading, candidates) {
    const entities = Object.fromEntries([].concat(data.works, data.people, data.practices, data.places)
      .map(entity => [entity.id, entity]));
    const aliases = new Map(), references = new Map(), byPerson = new Map();
    const worksByPerson = new Map(), shared = new Map(), profiles = new Map();
    const relations = [], knownPairs = new Set();
    const featured = new Set(), donated = new Set();
    const related = new Map();
    // The pinned sources also contain a father/son name mix-up and a
    // contributor attached to another building of the same library.
    const disputed = new Map([
      ['work-wd-q115154947', { author: 'person-wd-q42394957', label: 'guideMacba' }],
      ['work-wd-q62408', { author: 'person-wd-q5075445', label: 'guideBarry' }],
      ['work-wd-q4948040', { author: 'person-wd-q183528', label: 'guideBoston' }],
    ]);

    function extra(id, entityType, zh, en, region, year) {
      return {
        id, entity_type: entityType, name_zh: zh || null, name_en: en || null, region: region || 'unknown',
        verification_status: 'candidate', claim_ids: [], supplement: true,
        ...(entityType === 'work' ? { credits: [], period: period(year), unresolved_credits: [] } : {}),
      };
    }

    // Treat editorial names and transliterations as search aids, not as
    // corrections to the pinned name fields or as verified Chinese labels.
    Object.values(reading.people).forEach(person => {
      if (!entities[person.id]) {
        entities[person.id] = extra(person.id, 'person', person.zh, person.en);
      }
      entities[person.id] = { ...entities[person.id], readingProfile: person };
      profiles.set(person.id, person);
      aliases.set(person.id, [person.zh, person.en, person.aliases]);
      featured.add(person.id);
    });

    // A single role in a phase can have multiple claim IDs. Keep every claim
    // in the evidence section, but show each person's role just once.
    for (const work of data.works) {
      if (work.credits.length < 2 && !disputed.has(work.id)) continue;
      const seen = new Set();
      let correction;
      const credits = work.credits.filter(row => {
        if (disputed.get(work.id)?.author === row.entity_id) {
          correction = disputed.get(work.id).label;
          return false;
        }
        const key = [row.entity_id, row.role, row.phase].join('|');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (credits.length !== work.credits.length) entities[work.id] = { ...work, credits, correction };
    }

    function indexWork(id, item, authors, source, kind) {
      const prev = entities[id] || extra(id, 'work', item.zh, item.en, item.region, item.year);
      const credits = [...prev.credits];
      for (const entity_id of new Set(authors)) {
        if (entities[entity_id]?.entity_type !== 'person') continue;
        if (disputed.get(id)?.author === entity_id) continue;
        const creditSource = reading.sources[item.phases?.[entity_id]?.ref] || source;
        if (creditSource !== source) add(references, id, creditSource);
        if (!credits.some(credit => credit.entity_id === entity_id)) {
          credits.push({ entity_id, entity_type: 'person', credit_status: 'candidate', source: creditSource });
        }
        add(references, entity_id, creditSource);
        if (kind === 'wikidata') donated.add(entity_id);
      }
      if (!credits.length) return;
      const work = { ...prev, credits };
      if (kind === 'reading') {
        work.reading = item;
        const dates = [item.year, ...Object.values(item.phases || {}).flatMap(phase =>
          [phase.year, ...(phase.otherYears || [])])];
        work.readingYears = [...new Set(dates.filter(Number.isInteger))].sort((a, b) => a - b);
        if (item.institution && entities[item.institution]) {
          add(related, item.institution, id);
          add(related, id, item.institution);
        }
        aliases.set(id, [item.zh, item.en, item.cityZh, item.cityEn]);
        featured.add(id);
      } else {
        if (item.opened) {
          work.opened = item.opened;
          // A building may have reopened, or acquired a new wing or facade.
          // Never assign its opening year to a person as their design date.
          for (const id of authors) {
            if (work.reading?.authors.includes(id)) continue;
            const author = entities[id];
            const born = author?.birth?.earliest, died = author?.death?.latest;
            const flag = born && item.opened < born ? 'guideOpenedBeforeBirth' :
              born && item.opened < born + 16 ? 'guideOpenedEarly' :
                died && item.opened > died ? 'guideOpenedAfterDeath' : '';
            if (flag) (work.phaseNotes ||= {})[id] = flag;
          }
        }
        if (work.supplement) work.external_ids = { wikidata: id.slice(8).toUpperCase() };
        donated.add(id);
      }
      // Search by the source period OR a documented later phase / opening.
      // Neither changes the period used for the pinned coverage grid.
      const periods = new Set([work.period, period(work.opened)]);
      for (const year of work.readingYears || []) periods.add(period(year));
      if (periods.size > 1) periods.delete('unknown');
      work.catalogPeriods = [...periods];
      if (work.reading?.phases) {
        const dateOf = credit => {
          const role = work.reading.phases[credit.entity_id];
          return role?.year ?? (role ? work.reading.year : null) ?? Infinity;
        };
        credits.sort((a, b) => dateOf(a) - dateOf(b));
      }
      add(references, id, source);
      entities[id] = work;
    }

    for (const item of reading.works) {
      indexWork(item.id, item, item.authors, reading.sources[item.ref], 'reading');
    }
    for (const item of candidates.works) {
      indexWork(item.id, { zh: item.name_zh, en: item.name_en, opened: item.opened, region: item.region },
        item.credits.map(c => c.entity_id), { url: item.url, zh: item.opened ? 'Wikidata · P84 / P1619' : 'Wikidata · P84',
          en: item.opened ? 'Wikidata · P84 / P1619' : 'Wikidata · P84' }, 'wikidata');
    }

    const all = Object.values(entities);
    const works = all.filter(entity => entity.entity_type === 'work');
    const people = all.filter(entity => entity.entity_type === 'person');
    // Co-credits are undirected views over the work data, not assertions
    // of personal acquaintance or mentorship. Keep the work IDs as evidence.
    const sharedPairs = new Set();
    for (const work of works) {
      const authors = Array.from(new Set(work.credits.map(c => c.entity_id)));
      const individuals = authors.filter(id => entities[id]?.entity_type === 'person');
      for (const author of authors) add(worksByPerson, author, work);
      for (const author of individuals) {
        for (const other of individuals) {
          if (author === other) continue;
          if (!shared.has(author)) shared.set(author, new Map());
          add(shared.get(author), other, work);
          if (author < other) sharedPairs.add(author + '|' + other);
        }
      }
    }
    for (const [personId, list] of worksByPerson) {
      // A recent renovation belongs with this contributor’s recent work.
      const priority = work => work.reading?.authors.includes(personId) ? 2 : (work.reading ? 1 : 0);
      const year = work => work.reading?.phases?.[personId]?.year ?? work.reading?.year ?? 0;
      list.sort((a, b) => priority(b) - priority(a) || year(b) - year(a));
    }

    function relation(row) {
      if (!entities[row.from_id] || !entities[row.to_id] || row.from_id === row.to_id) return;
      relations.push(row);
      add(byPerson, row.from_id, row);
      add(byPerson, row.to_id, row);
      if (row.relation_type === 'student_of_recorded' || row.relation_type === 'doctoral_advisor' || instruction.has(row.relation_type)) {
        knownPairs.add([row.from_id, row.to_id].sort().join('|'));
      }
    }
    for (const item of reading.relations) {
      const source = reading.sources[item.ref];
      relation({
        id: ['reading', item.type, item.from_id, item.to_id].join('-'), ...item,
        group: 'reading', relation_type: item.type, undirected: symmetric.has(item.type),
        source, verification_status: 'candidate',
      });
      add(references, item.from_id, source);
      add(references, item.to_id, source);
      for (const ref of item.moreRefs || []) {
        add(references, item.from_id, reading.sources[ref]);
        add(references, item.to_id, reading.sources[ref]);
      }
    }
    for (const item of data.relations) {
      // This claim describes the father (Q5604) but targets his son (Q1866958).
      // The original claim is still accessible from the review note.
      if (item.id === excludedRelation) continue;
      relation(instruction.has(item.relation_type) ? { ...item, group: 'instruction' } : item);
    }
    for (const item of candidates.relations) {
      const key = [item.from_id, item.to_id].sort().join('|');
      const type = item.relation_type || 'student_of_recorded';
      if ((type === 'student_of_recorded' || type === 'doctoral_advisor') && knownPairs.has(key)) continue;
      const label = 'Wikidata · ' + item.property;
      const source = { url: item.url, zh: label, en: label };
      relation({
        ...item, id: 'reading-wd-' + type + '-' + item.from_id + '-' + item.to_id,
        group: 'fresh', relation_type: type, verification_status: 'candidate',
        undirected: type === 'professional_collaborator',
        source,
      });
      add(references, item.from_id, source);
      add(references, item.to_id, source);
    }

    function isSourced(link) {
      return link.group === 'reading' || link.verification_status === 'verified';
    }

    function sharedReading(work, from, to) {
      const authors = work.reading?.authors;
      return Boolean(authors?.includes(from) && authors.includes(to));
    }

    // Preserve each record, including different links between the same people.
    // A shortest path intentionally contains just one edge per step.
    function linksFor(id, includeCandidates = true) {
      const rows = byPerson.get(id) || [];
      return includeCandidates ? rows : rows.filter(isSourced);
    }

    function sharedWorks(from, to, includeCandidates = true) {
      const rows = shared.get(from)?.get(to) || [];
      return includeCandidates ? rows : rows.filter(work => sharedReading(work, from, to));
    }

    // Breadth-first search over people. Work credits are a distinct, optional
    // edge type and can never silently turn into a teacher or partner claim.
    function connect(from, to, { includeShared = false, includeCandidates = true } = {}) {
      if (entities[from]?.entity_type !== 'person' || entities[to]?.entity_type !== 'person') return null;
      if (from === to) return [];
      const queue = [from], seen = new Map([[from, null]]);
      for (let head = 0; head < queue.length && !seen.has(to); head++) {
        const id = queue[head];
        const visit = (peer, source) => {
          if (seen.has(peer) || entities[peer]?.entity_type !== 'person') return;
          seen.set(peer, { from: id, to: peer, ...source });
          queue.push(peer);
        };
        for (const link of linksFor(id, includeCandidates)) {
          visit(link.from_id === id ? link.to_id : link.from_id, { link });
        }
        if (includeShared) {
          for (const [peer, works] of shared.get(id) || []) {
            const work = includeCandidates ? works[0] : works.find(row => sharedReading(row, id, peer));
            if (work) visit(peer, { work });
          }
        }
      }
      if (!seen.has(to)) return null;
      const steps = [];
      for (let edge = seen.get(to); edge; edge = seen.get(edge.from)) steps.push(edge);
      return steps.reverse();
    }

    return {
      connect, linksFor, sharedWorks, sharedReading, isSourced,
      entities, all, works, people, relations, aliases, references, profiles, byPerson, shared, related,
      worksByPerson, sharedPairs: sharedPairs.size, featured, donated, excludedRelation,
    };
  }

  return { create, normalize, matchesQuery };
})();
