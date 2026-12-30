/* Architecture Lineages browser: one filter state, semantic fallbacks, evidence-first details. */
(function () {
  'use strict';

  const i18n = window.ARCH_I18N;
  const loader = window.ARCH_DATA;
  const maps = window.ARCH_MAPS;

  const state = {
    data: null,
    index: null,
    focus: null,
    entities: [],
    entitiesById: {},
    claimsById: {},
    // Claims are loaded per detail subject. A pending request for subject A must
    // never block or leak into a later-opened subject B; track each subject's
    // load state separately so late responses/rejections only affect their own
    // detail and only repaint while that subject is still the active one.
    claimsBySubject: {},
    relationsById: {},
    worksByContributor: {},
    worksByPlace: {},
    filters: {
      query: '',
      entityType: 'all',
      region: 'all',
      period: 'all',
      verification: 'all',
      workTypeMapping: 'all',
      hasChinese: false,
      hasCoordinates: false,
      hasCredits: false,
      selectedReadings: false,
      addedCredits: false,
    },
    sort: { key: 'name', direction: 'ascending' },
    catalogPage: 1,
    detailEntityId: null,
    detailRelationId: null,
    lastFocused: null,
    lineageFilters: {
      query: '',
      relationTypes: new Set([
        'student_of_recorded',
        'documented_influence',
      ]),
    },
  };

  const LINEAGE_RELATION_TYPES = [
    'student_of_recorded',
    'documented_influence',
  ];

  const ALL_RELATION_TYPES = LINEAGE_RELATION_TYPES.concat([
    'instruction', 'reading', 'fresh',
    'worked_at_practice',
    'worked_for',
    'cofounded_with',
  ]);

  const CATALOG_PAGE_SIZE = 100;

  const PRACTICE_AFFILIATION_TYPES = new Set([
    'worked_at_practice',
    'worked_for',
    'cofounded_with',
  ]);

  const SECTION_IDS = new Set(['atlas', 'catalog', 'lineage', 'coverage', 'methodology']);

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function safeUrl(value) {
    try {
      const url = new URL(String(value));
      return url.protocol === 'https:' ? url.href : '';
    } catch (_) {
      return '';
    }
  }

  function jsonText(value) {
    try {
      return JSON.stringify(value, null, 2);
    } catch (_) {
      return String(value);
    }
  }

  const { normalize, matchesQuery } = window.ARCH_INDEX;

  function unique(values) {
    return Array.from(new Set(values.filter(Boolean)));
  }

  function putText(selector, value) {
    const element = $(selector);
    if (element) element.textContent = value;
  }

  function hasCoordinates(entity) {
    return entity.entity_type === 'work' &&
      entity.coordinates &&
      typeof entity.coordinates.lat === 'number' &&
      typeof entity.coordinates.lng === 'number';
  }

  function contributorWorks(entityId) {
    return state.worksByContributor[entityId] || [];
  }

  function placeWorks(entityId) {
    return state.worksByPlace[entityId] || [];
  }

  const searchCache = new WeakMap();

  function entitySearchText(entity) {
    if (searchCache.has(entity)) return searchCache.get(entity);
    const parts = [
      entity.id,
      entity.name_zh,
      entity.name_en,
      entity.name_native,
      ...(state.index.aliases.get(entity.id) || []),
      ...(entity.aliases_zh || []),
      ...(entity.aliases_en || []),
      ...Object.values(entity.external_ids || {}),
    ];
    if (entity.entity_type === 'person' && entity.birth?.earliest === entity.birth?.latest) {
      parts.push(entity.birth?.earliest);
    }
    if (entity.entity_type === 'work') {
      parts.push(...(entity.readingYears || []), entity.opened, entity.dates?.completion?.earliest);
      const place = state.entitiesById[entity.place_id];
      if (place) parts.push(place.name_zh, place.name_en, place.country_code);
      (entity.credits || []).forEach(function (credit) {
        const contributor = state.entitiesById[credit.entity_id];
        if (contributor) parts.push(contributor.name_zh, contributor.name_en, contributor.name_native,
          ...(contributor.aliases_zh || []), ...(contributor.aliases_en || []),
          ...(state.index.aliases.get(credit.entity_id) || []));
      });
      (entity.unresolved_credits || []).forEach(function (credit) {
        parts.push(credit.source_label_zh, credit.source_label_en, credit.source_entity_qid);
      });
    }
    const text = normalize(parts.join(' '));
    searchCache.set(entity, text);
    return text;
  }

  function passesCommonFilters(entity, ignoreEntityType, ignoreCoordinates = false) {
    const filters = state.filters;
    if (!ignoreEntityType && filters.entityType !== 'all' && entity.entity_type !== filters.entityType) {
      return false;
    }
    if (filters.region !== 'all' && entity.region !== filters.region) return false;
    if (filters.period !== 'all') {
      if (entity.entity_type !== 'work') return false;
      const periods = entity.catalogPeriods;
      if (periods ? !periods.includes(filters.period) : entity.period !== filters.period) return false;
    }
    if (filters.verification !== 'all' && entity.verification_status !== filters.verification) return false;
    if (filters.workTypeMapping !== 'all') {
      if (entity.entity_type !== 'work' || entity.work_type_mapping_status !== filters.workTypeMapping) return false;
    }
    if (filters.selectedReadings && !state.index.featured.has(entity.id)) return false;
    if (filters.addedCredits && !state.index.donated.has(entity.id)) return false;
    if (filters.hasChinese && !entity.name_zh && !entity.readingProfile?.zh && !entity.reading?.zh) return false;
    if (!ignoreCoordinates && filters.hasCoordinates && !hasCoordinates(entity)) return false;
    if (filters.hasCredits) {
      if (entity.entity_type !== 'work' || !(entity.credits || []).length) return false;
    }
    if (filters.query && !matchesQuery(entitySearchText(entity), filters.query)) return false;
    return true;
  }

  function filteredEntities() {
    const rows = state.entities.filter(function (entity) {
      return passesCommonFilters(entity, false);
    });
    const direction = state.sort.direction === 'descending' ? -1 : 1;
    const key = state.sort.key;
    const collator = new Intl.Collator(i18n.getLanguage() === 'zh' ? 'zh-CN' : 'en');
    rows.sort(function (a, b) {
      let left;
      let right;
      if (key === 'name') {
        left = i18n.name(a);
        right = i18n.name(b);
      } else {
        left = a[key] || '';
        right = b[key] || '';
      }
      const compared = collator.compare(left, right);
      if (compared) return compared * direction;
      return a.id.localeCompare(b.id) * direction;
    });
    return rows;
  }

  function matchingMapWorks() {
    // The denominator includes works without coordinates, even when the
    // coordinates-only filter is on in the catalogue.
    return state.index.works.filter(work => passesCommonFilters(work, true, true));
  }

  function filteredMapWorks(matching = matchingMapWorks()) {
    return matching.filter(hasCoordinates);
  }

  function buildIndexes(data) {
    state.index = window.ARCH_INDEX.create(data, window.ARCH_READING,
      window.ARCH_READING_CANDIDATES || { works: [], relations: [] });
    state.entities = state.index.all;
    state.entitiesById = state.index.entities;
    state.claimsById = {};
    state.relationsById = Object.fromEntries(data.relations.concat(state.index.relations)
      .map(relation => [relation.id, relation]));
    state.worksByContributor = Object.fromEntries(state.index.worksByPerson);
    state.worksByPlace = {};
    state.index.works.forEach(function (work) {
      if (work.place_id) {
        if (!state.worksByPlace[work.place_id]) state.worksByPlace[work.place_id] = [];
        state.worksByPlace[work.place_id].push(work);
      }
    });
  }

  function renderMetrics() {
    const manifest = state.data.manifest;
    putText('#hero-verified', manifest.counts.verified_entities_and_relations);
    putText('#data-as-of', manifest.data_as_of);
    putText('#coverage-run', manifest.coverage.cells_run);
    putText('#coverage-total', manifest.coverage.cells_total);
    putText('#data-version', manifest.data_version.slice(0, 12));
    putText('#metric-works', manifest.counts.works);
    putText('#metric-people', manifest.counts.people);
    putText('#metric-practices', manifest.counts.practices);
    putText('#metric-claims', manifest.counts.claims);
    putText('#source-count', i18n.t('sourceCount', { count: manifest.counts.sources }));
    putText('#tab-count-all', state.entities.length);
    putText('#tab-count-work', state.index.works.length);
    putText('#guide-counts', i18n.t('guideCounts', {
      works: state.index.works.length - state.data.works.length,
      people: state.index.people.length - state.data.people.length,
      links: state.index.relations.filter(row => row.group === 'reading' || row.group === 'fresh').length,
      shared: state.index.sharedPairs,
    }));
    $('[data-lineage-type="fresh"]').hidden = !state.index.relations.some(row => row.group === 'fresh');
    putText('#tab-count-person', state.index.people.length);
    putText('#tab-count-practice', state.data.practices.length);
    putText('#tab-count-place', state.data.places.length);
    const coordinateCount = state.data.works.filter(hasCoordinates).length;
    putText('#map-note', i18n.t('mapNote', {
      withCoordinates: coordinateCount,
      total: state.data.works.length,
      missing: state.data.works.length - coordinateCount,
    }));
    const ulanCount = state.data.people.filter(function (person) {
      return Boolean(person.external_ids && person.external_ids.ulan);
    }).length;
    putText('#source-registry-copy', i18n.t('sourceRegistryCopy', {
      count: ulanCount,
    }));
  }

  function renderRegionOptions() {
    const select = $('#region-filter');
    if (!select) return;
    const previous = state.filters.region;
    const regions = state.data.coverageConfig.coverage_grid.regions.concat(
      state.entities.some(function (entity) { return entity.region === 'unknown'; }) ? ['unknown'] : []
    );
    select.replaceChildren();
    const all = document.createElement('option');
    all.value = 'all';
    all.textContent = i18n.t('regionAll');
    select.appendChild(all);
    regions.forEach(function (region) {
      const option = document.createElement('option');
      option.value = region;
      option.textContent = i18n.enumLabel('region', region);
      select.appendChild(option);
    });
    select.value = previous;
  }

  function renderPeriodOptions() {
    const select = $('#period-filter');
    if (!select) return;
    const previous = state.filters.period;
    const periods = state.data.coverageConfig.coverage_grid.periods.map(function (period) {
      return period.id;
    });
    if (state.data.works.some(function (work) { return work.period === 'unknown'; })) {
      periods.push('unknown');
    }
    select.replaceChildren();
    const all = document.createElement('option');
    all.value = 'all';
    all.textContent = i18n.t('periodAll');
    select.appendChild(all);
    periods.forEach(function (period) {
      const option = document.createElement('option');
      option.value = period;
      option.textContent = i18n.enumLabel('period', period);
      select.appendChild(option);
    });
    select.value = periods.includes(previous) ? previous : 'all';
  }

  // Critics, historians and patrons are not expected to have works. Only an
  // architect with none is waiting for works to be catalogued.
  function architectHasNoCataloguedWorks(entity) {
    const architect = (entity.roles || []).some(function (role) {
      return role === 'architect' || role === 'landscape_architect';
    });
    return entity.entity_type === 'person' && architect &&
      !contributorWorks(entity.id).length;
  }

  function contextFor(entity) {
    if (entity.entity_type === 'work') {
      const place = state.entitiesById[entity.place_id];
      const pieces = [];
      if (entity.reading) {
        pieces.push(i18n.pick(entity.reading.cityZh, entity.reading.cityEn));
        if (entity.readingYears?.length) pieces.push(entity.readingYears.join(' / '));
      }
      if (entity.opened && !entity.readingYears?.includes(entity.opened)) {
        pieces.push(i18n.t('guideOpened', { year: entity.opened }));
      }
      if (place && !entity.reading) pieces.push(i18n.name(place));
      if ((entity.credits || []).length) {
        pieces.push(i18n.t('creditsCount', { count: entity.credits.length }));
      }
      return pieces.join(' · ') || i18n.t('noData');
    }
    if (entity.entity_type === 'person' || entity.entity_type === 'practice') {
      if (architectHasNoCataloguedWorks(entity)) return i18n.t('worksPending');
      return i18n.t('linkedWorksCount', { count: contributorWorks(entity.id).length });
    }
    if (entity.entity_type === 'place') {
      return entity.country_code
        ? i18n.t('countryCode', { code: entity.country_code }) + ' · ' +
          i18n.t('linkedWorksCount', { count: placeWorks(entity.id).length })
        : i18n.t('linkedWorksCount', { count: placeWorks(entity.id).length });
    }
    return i18n.t('noData');
  }

  function typeLabel(entity) {
    if (entity.entity_type === 'work') {
      return entity.supplement ? i18n.t('typeWork') : i18n.enumLabel('work_type', entity.work_type);
    }
    return i18n.enumLabel('entity_type', entity.entity_type);
  }

  function statusChip(entity) {
    const status = entity.verification_status || 'candidate';
    return '<span class="status-chip ' + escapeHtml(status) + '">' +
      escapeHtml(i18n.enumLabel('verification_status', status)) + '</span>';
  }

  function renderCatalog() {
    const rows = filteredEntities();
    const totalPages = Math.max(1, Math.ceil(rows.length / CATALOG_PAGE_SIZE));
    state.catalogPage = Math.min(Math.max(1, state.catalogPage), totalPages);
    const startIndex = (state.catalogPage - 1) * CATALOG_PAGE_SIZE;
    const pageRows = rows.slice(startIndex, startIndex + CATALOG_PAGE_SIZE);
    putText('#result-summary', i18n.t('resultCount', {
      shown: rows.length,
      total: state.entities.length,
    }));
    putText('#catalog-page-status', i18n.t('catalogPageStatus', {
      start: rows.length ? startIndex + 1 : 0,
      end: startIndex + pageRows.length,
      filtered: rows.length,
    }));
    const previous = $('#catalog-prev');
    const next = $('#catalog-next');
    previous.disabled = state.catalogPage <= 1;
    next.disabled = state.catalogPage >= totalPages;
    const body = $('#catalog-table-body');
    body.innerHTML = pageRows.map(function (entity) {
      const primary = i18n.name(entity);
      const secondary = i18n.secondaryName(entity) || (!entity.name_zh ? i18n.t('noChineseLabel') : '');
      return '<tr data-row-entity="' + escapeHtml(entity.id) + '">' +
        '<td><button class="record-button" type="button" data-open-entity="' + escapeHtml(entity.id) + '">' +
          '<span class="record-name"><strong>' + escapeHtml(primary) + '</strong>' +
          '<span>' + escapeHtml(secondary) + '</span></span></button></td>' +
        '<td><span class="type-chip">' + escapeHtml(typeLabel(entity)) + '</span></td>' +
        '<td>' + escapeHtml(i18n.enumLabel('region', entity.region)) + '</td>' +
        '<td>' + escapeHtml(contextFor(entity)) + '</td>' +
        '<td><span class="evidence-count">' +
          escapeHtml(entity.supplement ? i18n.t('guideSource') :
            i18n.t('claimsCount', { count: (entity.claim_ids || []).length })) +
          '</span></td>' +
        '<td>' + statusChip(entity) + '</td>' +
      '</tr>';
    }).join('');

    const mobile = $('#catalog-card-list');
    mobile.innerHTML = pageRows.map(function (entity) {
      const secondary = i18n.secondaryName(entity) || (!entity.name_zh ? i18n.t('noChineseLabel') : '');
      return '<button class="catalog-mobile-card" type="button" data-open-entity="' + escapeHtml(entity.id) + '">' +
        '<span><strong>' + escapeHtml(i18n.name(entity)) + '</strong>' + statusChip(entity) + '</span>' +
        '<em>' + escapeHtml(secondary) + '</em>' +
        '<small>' + escapeHtml(typeLabel(entity)) + ' · ' +
          escapeHtml(i18n.enumLabel('region', entity.region)) + ' · ' +
          escapeHtml(contextFor(entity)) + '</small>' +
      '</button>';
    }).join('');

    $('#catalog-empty').classList.toggle('hidden', rows.length !== 0);
    // New results (including a sort or filter change) start at the first row.
    $('.catalog-table-wrap').scrollTop = 0;
    updateSortHeaders();
  }

  function updateSortHeaders() {
    $$('.catalog-table th').forEach(function (header) {
      header.removeAttribute('aria-sort');
    });
    const activeButton = $('.catalog-table [data-sort="' + state.sort.key + '"]');
    if (activeButton) activeButton.closest('th').setAttribute('aria-sort', state.sort.direction);
  }

  function renderMapLegend(works) {
    const regions = unique(works.map(function (work) { return work.region; }));
    const legend = $('#map-legend');
    legend.replaceChildren();
    regions.forEach(function (region) {
      const item = document.createElement('span');
      const dot = document.createElement('i');
      dot.style.background = maps.REGION_COLORS[region] || maps.REGION_COLORS.unknown;
      item.appendChild(dot);
      item.appendChild(document.createTextNode(i18n.enumLabel('region', region)));
      legend.appendChild(item);
    });
  }

  // Search and graph counts still use the full collection. Populate only a
  // screenful of the two long text alternatives at a time, especially on mobile.
  function renderWindow(list, rows, size, rowHtml) {
    list.replaceChildren();
    let cursor = 0;
    function append() {
      const start = cursor;
      cursor = Math.min(rows.length, start + size);
      list.insertAdjacentHTML('beforeend', rows.slice(start, cursor).map(rowHtml).join(''));
      if (cursor < rows.length) {
        const next = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.nextRecords = '';
        button.textContent = i18n.t('showMoreRows', { count: cursor, total: rows.length });
        button.addEventListener('click', function () {
          next.remove();
          append();
        }, { once: true });
        next.appendChild(button);
        list.appendChild(next);
      }
      if (start) list.children[start]?.querySelector('button')?.focus({ preventScroll: true });
    }
    append();
  }

  function renderCoordinateList(works) {
    const list = $('#coordinate-list');
    if (!list.closest('details').open) {
      list.replaceChildren();
      return;
    }
    renderWindow(list, works, 100, function (work) {
      return '<li><button type="button" data-open-entity="' + escapeHtml(work.id) + '">' +
        escapeHtml(i18n.name(work)) + ' · ' + work.coordinates.lat.toFixed(3) +
        ', ' + work.coordinates.lng.toFixed(3) + '</button></li>';
    });
  }

  function renderMap() {
    const matching = matchingMapWorks();
    const total = matching.length;
    const works = filteredMapWorks(matching);
    putText('#map-visible-count', works.length);
    const coverage = $('#map-coverage');
    coverage.hidden = total === works.length;
    if (!coverage.hidden) {
      putText('#map-coverage-count', i18n.t('mapCoverage', { total, mapped: works.length }));
    }
    renderMapLegend(works);
    renderCoordinateList(works);
    renderMapChart(works);
  }

  function renderMapChart(works) {
    let ok = false;
    try {
      ok = Boolean(maps && maps.renderWorld(works, {
        entitiesById: state.entitiesById,
        onClick: openDetail,
      }));
    } catch (error) {
      console.error('Architecture world map failed:', error);
    }
    $('#map-loading').classList.add('hidden');
    $('#map-fallback').classList.toggle('hidden', Boolean(ok));
  }

  function relationEndpointMatchesQuery(entityId, query) {
    if (state.lineageFilters.personId) return entityId === state.lineageFilters.personId;
    if (!query) return true;
    const entity = state.entitiesById[entityId];
    return matchesQuery(entity ? entitySearchText(entity) : normalize(entityId), query);
  }

  function isPersonLineageEndpoint(entityId) {
    const entity = state.entitiesById[entityId];
    return Boolean(entity && entity.entity_type === 'person');
  }

  function graphType(relation) {
    if (relation.group) return state.lineageFilters.relationTypes.has(relation.group);
    if (relation.relation_type === 'worked_for') return state.lineageFilters.relationTypes.has('worked_for');
    return LINEAGE_RELATION_TYPES.includes(relation.relation_type);
  }

  function personLineageReviewRelations() {
    return state.index.relations.filter(function (relation) {
      if (!graphType(relation)) return false;
      return isPersonLineageEndpoint(relation.from_id) &&
        isPersonLineageEndpoint(relation.to_id);
    });
  }

  function filteredLineageRelations() {
    const filters = state.lineageFilters;
    const query = normalize(filters.query);
    return state.index.relations.filter(function (relation) {
      const group = relation.group || relation.relation_type;
      if (!ALL_RELATION_TYPES.includes(group) || !filters.relationTypes.has(group)) return false;
      if (!query) return true;
      return relationEndpointMatchesQuery(relation.from_id, query) ||
        relationEndpointMatchesQuery(relation.to_id, query);
    });
  }

  const LINEAGE_EDGELESS_LIMIT = 30;

  function lineageEdgelessPersonMatches(relations, query) {
    if (!query) return [];
    const endpoints = new Set();
    relations.forEach(function (relation) {
      endpoints.add(relation.from_id);
      endpoints.add(relation.to_id);
    });
    return state.index.people.filter(function (person) {
      if (endpoints.has(person.id)) return false;
      return relationEndpointMatchesQuery(person.id, query);
    });
  }

  function renderLineageEdgeless(edgeless) {
    const group = $('#lineage-edgeless');
    const list = $('#lineage-edgeless-list');
    const more = $('#lineage-edgeless-more');
    if (!group || !list) return;
    const shown = edgeless.slice(0, LINEAGE_EDGELESS_LIMIT);
    list.innerHTML = shown.map(function (person) {
      return '<li><div class="lineage-edge">' +
        '<button type="button" data-open-entity="' + escapeHtml(person.id) + '">' +
          escapeHtml(i18n.name(person)) + '</button>' +
        '<span class="lineage-edgeless-note">' +
          escapeHtml(i18n.t('lineageEdgelessNote')) + '</span>' +
        '</div></li>';
    }).join('');
    if (more) {
      const rest = edgeless.length - shown.length;
      more.textContent = rest > 0
        ? i18n.t('lineageEdgelessMore') + ' ' + rest + ' ' + i18n.t('lineageEdgelessMoreSuffix')
        : '';
      more.classList.toggle('hidden', rest <= 0);
    }
    group.classList.toggle('hidden', edgeless.length === 0);
  }

  function renderLineage() {
    const total = state.index.relations.length;
    const relations = filteredLineageRelations();
    putText('#lineage-count', relations.length + ' / ' + total);
    const edgeless = lineageEdgelessPersonMatches(
      relations,
      normalize(state.lineageFilters.query)
    );
    renderLineageEdgeless(edgeless);
    const empty = $('#lineage-empty');
    if (empty) empty.classList.toggle('hidden', relations.length > 0 || edgeless.length > 0);
    const review = $('#lineage-review');
    const query = normalize(state.lineageFilters.query);
    const reviewed = state.lineageFilters.relationTypes.has('instruction') &&
      (!query || ['person-wd-q243240', 'person-wd-q1866958', 'person-wd-q5604']
        .some(id => relationEndpointMatchesQuery(id, query)));
    review.innerHTML = reviewed ? '<p class="guide-flag">' + escapeHtml(i18n.t('guideWright')) +
      ' <button type="button" data-open-relation="' + escapeHtml(state.index.excludedRelation) +
      '">' + escapeHtml(i18n.t('relationEvidence')) + ' ↗</button></p>' : '';
    if (query.length >= 2) {
      const hidden = state.index.relations.filter(row =>
        !state.lineageFilters.relationTypes.has(row.group || row.relation_type) &&
        (relationEndpointMatchesQuery(row.from_id, query) ||
         relationEndpointMatchesQuery(row.to_id, query)));
      if (hidden.length) {
        const all = document.createElement('button');
        all.id = 'show-all-related';
        all.className = 'secondary-button';
        all.type = 'button';
        all.textContent = i18n.t('showAllRelated', { count: hidden.length });
        all.addEventListener('click', function () {
          for (const row of hidden) state.lineageFilters.relationTypes.add(row.group || row.relation_type);
          syncLineageFilters();
          renderLineage();
          $('#lineage-search').focus({ preventScroll: true });
        });
        review.appendChild(all);
      }
    }
    const list = $('#lineage-list');
    renderWindow(list, relations, 50, function (relation) {
      const from = state.entitiesById[relation.from_id] || { name_en: relation.from_id };
      const to = state.entitiesById[relation.to_id] || { name_en: relation.to_id };
      const label = i18n.enumLabel('relation_type', relation.relation_type);
      const note = relation.group === 'reading' ? i18n.pick(relation.zh, relation.en) :
        relation.source ? relation.source.en : i18n.t('candidate');
      return '<li>' +
        '<div class="lineage-edge">' +
          '<button type="button" data-open-entity="' + escapeHtml(relation.from_id) + '">' +
            escapeHtml(i18n.name(from)) + '</button>' +
          '<button class="lineage-relation-button" type="button" data-open-relation="' +
            escapeHtml(relation.id) + '">' +
            '<span aria-hidden="true">' + (relation.undirected ? '×' : '⇢') + '</span>' +
            '<span class="sr-only">' + escapeHtml(i18n.t('relationEvidence')) + '</span>' +
          '</button>' +
          '<button type="button" data-open-entity="' + escapeHtml(relation.to_id) + '">' +
            escapeHtml(i18n.name(to)) + '</button>' +
        '</div>' +
        '<small>' + escapeHtml(label) + ' · ' + escapeHtml(note) + '</small>' +
      '</li>';
    });
    renderLineageGraph(relations);
  }

  // Keep the full list searchable immediately. Defer graph layout and drawing
  // until the reader approaches the graph below the catalog.
  let lineageObserver = null;

  function observeLineageGraph() {
    if (!window.IntersectionObserver) return;
    lineageObserver = new IntersectionObserver(function (entries) {
      if (!entries.some(entry => entry.isIntersecting)) return;
      lineageObserver.disconnect();
      lineageObserver = null;
      renderLineageGraph(filteredLineageRelations());
    }, { rootMargin: '400px 0px' });
    lineageObserver.observe($('#lineage-graph'));
  }

  function renderLineageGraph(relations) {
    if (lineageObserver) return;
    const graphRelations = relations.filter(function (relation) {
      return graphType(relation) &&
        isPersonLineageEndpoint(relation.from_id) &&
        isPersonLineageEndpoint(relation.to_id);
    }).map(function (relation) {
      // Office links in the reading point from the employer to the employee.
      // Reverse the archive's inverse predicate only in this view. The detail
      // pane and the source list keep the original statement and review ID.
      if (relation.relation_type !== 'worked_for') return relation;
      return { ...relation, from_id: relation.to_id, to_id: relation.from_id,
        relation_type: 'employer_candidate' };
    });
    let ok = false;
    try {
      ok = Boolean(maps && maps.renderLineage(graphRelations, {
        entitiesById: state.entitiesById,
        allRelations: personLineageReviewRelations(),
        onClick: openDetail,
        onRelationClick: openRelationDetail,
      }));
    } catch (error) {
      console.error('Architecture lineage graph failed:', error);
    }
    $('#lineage-fallback').classList.toggle('hidden', Boolean(ok));
  }

  function renderCoverage() {
    const manifest = state.data.manifest;
    const config = state.data.coverageConfig.coverage_grid;
    const percent = manifest.coverage.cells_total
      ? Math.round((manifest.coverage.cells_run / manifest.coverage.cells_total) * 100)
      : 0;
    putText('#coverage-percent', percent + '%');
    $('#coverage-progress-bar').style.width = percent + '%';

    const cellStatusById = {};
    (manifest.coverage.cells || []).forEach(function (cell) {
      cellStatusById[cell.cell_id] = cell;
    });

    const matrix = $('#coverage-matrix');
    matrix.replaceChildren();
    const headerRow = document.createElement('div');
    headerRow.className = 'matrix-row';
    headerRow.setAttribute('role', 'row');
    const corner = document.createElement('div');
    corner.className = 'matrix-cell header';
    corner.setAttribute('role', 'columnheader');
    corner.textContent = i18n.getLanguage() === 'zh' ? '区域 \\ 时期' : 'Region \\ period';
    headerRow.appendChild(corner);
    config.periods.forEach(function (period) {
      const header = document.createElement('div');
      header.className = 'matrix-cell header';
      header.setAttribute('role', 'columnheader');
      header.textContent = i18n.enumLabel('period', period.id);
      headerRow.appendChild(header);
    });
    matrix.appendChild(headerRow);
    config.regions.forEach(function (region) {
      const row = document.createElement('div');
      row.className = 'matrix-row';
      row.setAttribute('role', 'row');
      const header = document.createElement('div');
      header.className = 'matrix-cell header row-header';
      header.setAttribute('role', 'rowheader');
      header.textContent = i18n.enumLabel('region', region);
      row.appendChild(header);
      config.periods.forEach(function (period) {
        const cell = document.createElement('div');
        const cellId = region + '__' + period.id;
        const record = cellStatusById[cellId];
        const status = record ? record.status : 'not_run';
        cell.className = 'matrix-cell ' + status;
        cell.setAttribute('role', 'cell');
        let statusLabel = i18n.t('notRun');
        if (status === 'empty_observed') statusLabel = i18n.t('emptyObserved');
        if (status === 'sampled') statusLabel = i18n.t('sampled');
        if (status === 'truncated') statusLabel = i18n.t('complete');
        if (status === 'blocked') statusLabel = i18n.t('blocked');
        const detail = record
          ? ' (' + record.selected_count + '/' + record.candidate_count + ')'
          : '';
        cell.setAttribute('aria-label',
          i18n.enumLabel('region', region) + ', ' +
          i18n.enumLabel('period', period.id) + ': ' + statusLabel + detail);
        cell.textContent = status === 'not_run'
          ? statusLabel
          : statusLabel + detail;
        row.appendChild(cell);
      });
      matrix.appendChild(row);
    });

    const rows = Object.entries(manifest.coverage.fixture_distribution.regions);
    const maximum = Math.max.apply(null, rows.map(function (entry) { return entry[1]; }).concat([1]));
    $('#fixture-bars').innerHTML = rows.map(function (entry) {
      const width = Math.round((entry[1] / maximum) * 100);
      return '<div class="fixture-row">' +
        '<span>' + escapeHtml(i18n.enumLabel('region', entry[0])) + '</span>' +
        '<span class="bar"><i style="width:' + width + '%"></i></span>' +
        '<strong>' + escapeHtml(entry[1]) + '</strong>' +
      '</div>';
    }).join('');
  }

  function renderSources() {
    $('#source-grid').innerHTML = state.data.sources.map(function (source) {
      const title = i18n.pick(source.title_zh, source.title_en);
      const url = safeUrl(source.landing_url);
      const status = source.adapter_status || 'not_implemented';
      const operations = source.allowed_operations || {};
      const operationRows = [
        ['download', 'operationDownload'],
        ['retain_snapshot', 'operationSnapshot'],
        ['derive_facts', 'operationDerive'],
        ['redistribute_metadata', 'operationPublishMetadata'],
        ['redistribute_text', 'operationPublishText'],
        ['redistribute_media', 'operationPublishMedia'],
      ];
      const attribution = i18n.pick(source.attribution_zh, source.attribution_en);
      const biases = i18n.pick(source.known_biases_zh, source.known_biases_en);
      const scopes = (source.scope || []).slice(0, 5).map(function (scope) {
        return '<span>' + escapeHtml(i18n.enumLabel('scope', scope)) + '</span>';
      }).join('');
      const rights = operationRows.map(function (operation) {
        const allowed = operations[operation[0]] === true;
        return '<li class="' + (allowed ? 'allowed' : 'blocked') + '">' +
          '<span aria-hidden="true">' + (allowed ? '✓' : '—') + '</span>' +
          '<span>' + escapeHtml(i18n.t(operation[1])) + '</span>' +
          '<span class="sr-only">: ' +
            escapeHtml(i18n.t(allowed ? 'operationAllowed' : 'operationBlocked')) +
          '</span>' +
        '</li>';
      }).join('');
      return '<article class="source-card">' +
        '<div class="source-card-head">' +
          '<h4>' + escapeHtml(title) + '</h4>' +
          '<span class="adapter-chip ' + escapeHtml(status) + '">' +
            escapeHtml(i18n.enumLabel('adapter_status', status)) +
          '</span>' +
        '</div>' +
        '<p class="publisher">' + escapeHtml(source.publisher) + '</p>' +
        '<div class="source-scope">' + scopes + '</div>' +
        '<p class="reuse-row"><strong>' + escapeHtml(i18n.t('reuseDecision')) + '</strong>' +
          '<span>' + escapeHtml(i18n.enumLabel('reuse_class', source.reuse_class)) + '</span></p>' +
        '<div class="rights-block"><strong>' + escapeHtml(i18n.t('rightsOperations')) + '</strong>' +
          '<ul class="rights-ops">' + rights + '</ul></div>' +
        '<p class="license"><strong>' + escapeHtml(i18n.t('licenseLabel')) + '</strong>: ' +
          escapeHtml(source.metadata_license || i18n.t('unknown')) + '</p>' +
        '<details class="rights-details"><summary>' + escapeHtml(i18n.t('rightsNote')) + '</summary>' +
          '<p>' + escapeHtml(attribution) + '</p>' +
          (Array.isArray(biases) && biases.length
            ? '<p><strong>' + escapeHtml(i18n.t('knownBias')) + ':</strong> ' +
              escapeHtml(biases.join(' ')) + '</p>'
            : '') +
        '</details>' +
        (url ? '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(i18n.t('sourceHome')) + '</a>' : '') +
      '</article>';
    }).join('');
  }

  function detailFact(label, value) {
    return '<div><dt>' + escapeHtml(label) + '</dt><dd>' +
      escapeHtml(value == null || value === '' ? i18n.t('noData') : value) +
    '</dd></div>';
  }

  function linkedRelationRows(entity) {
    return state.index.byPerson.get(entity.id) || [];
  }

  function practiceAffiliationsHtml(entity) {
    if (entity.entity_type !== 'person' && entity.entity_type !== 'practice') return '';
    const affiliations = linkedRelationRows(entity).filter(function (relation) {
      return PRACTICE_AFFILIATION_TYPES.has(relation.relation_type) &&
        relation.relation_type !== 'worked_for';
    });
    if (!affiliations.length) return '';
    return '<section class="detail-section"><h3>' +
      escapeHtml(i18n.t('detailPracticeAffiliations')) + '</h3>' +
      '<ul class="detail-list">' + affiliations.map(function (relation) {
        const outbound = relation.from_id === entity.id;
        const practiceId = outbound ? relation.to_id : relation.from_id;
        const practice = state.entitiesById[practiceId] || { name_en: practiceId };
        return '<li>' +
          (outbound ? '→ ' : '← ') +
          '<button type="button" data-open-entity="' + escapeHtml(practiceId) + '">' +
            escapeHtml(i18n.name(practice)) + '</button> · ' +
          escapeHtml(i18n.enumLabel('relation_type', relation.relation_type)) + ' · ' +
          '<button class="relation-audit-button" type="button" data-open-relation="' +
            escapeHtml(relation.id) + '">' +
            escapeHtml(i18n.t('relationEvidence')) +
          '</button>' +
        '</li>';
      }).join('') + '</ul></section>';
  }

  function relationListHtml(entity) {
    const relations = linkedRelationRows(entity).filter(function (relation) {
      if (PRACTICE_AFFILIATION_TYPES.has(relation.relation_type) && relation.relation_type !== 'worked_for') return false;
      const otherId = relation.from_id === entity.id ? relation.to_id : relation.from_id;
      return isPersonLineageEndpoint(otherId);
    });
    if (!relations.length) return '';
    return '<section class="detail-section"><h3>' + escapeHtml(i18n.t('detailRelations')) + '</h3>' +
      '<ul class="detail-list">' + relations.map(function (relation) {
        const outbound = relation.from_id === entity.id;
        const otherId = outbound ? relation.to_id : relation.from_id;
        const other = state.entitiesById[otherId] || { name_en: otherId };
        return '<li>' +
          (relation.undirected ? '× ' : outbound ? '→ ' : '← ') +
          '<button type="button" data-open-entity="' + escapeHtml(otherId) + '">' +
            escapeHtml(i18n.name(other)) + '</button> · ' +
          escapeHtml(i18n.enumLabel('relation_type', relation.relation_type)) + ' · ' +
          '<button class="relation-audit-button" type="button" data-open-relation="' +
            escapeHtml(relation.id) + '">' +
            escapeHtml(i18n.t('relationEvidence')) +
          '</button>' +
        '</li>';
      }).join('') + '</ul></section>';
  }

  function referenceUrls(references) {
    const urls = [];
    (references || []).forEach(function (reference) {
      const snaks = reference && reference.snaks;
      (snaks && snaks.P854 || []).forEach(function (snak) {
        const value = snak && snak.datavalue && snak.datavalue.value;
        const url = safeUrl(value);
        if (url) urls.push(url);
      });
    });
    return unique(urls);
  }

  function evidenceHtml(evidence, index, total) {
    const pinnedUrl = safeUrl(evidence.url);
    const references = evidence.references || [];
    const qualifiers = evidence.qualifiers || [];
    const links = referenceUrls(references);
    const facts = [
      detailFact(i18n.t('evidenceSource'), evidence.source_id),
      detailFact(i18n.t('sourceRecordPlain'), evidence.native_record_id),
      detailFact(
        i18n.t('nativeField'),
        [evidence.native_predicate, evidence.native_field_path].filter(Boolean).join(' · ')
      ),
      detailFact(i18n.t('sourceLocator'), evidence.locator),
      detailFact(i18n.t('snapshotId'), evidence.snapshot_id),
      detailFact(i18n.t('recordHash'), evidence.source_record_sha256),
      detailFact(i18n.t('extractionMethod'), evidence.extraction_method),
      detailFact(
        i18n.t('supportAndRank'),
        [evidence.support, evidence.rank].filter(Boolean).join(' / ')
      ),
    ];
    const referenceLinks = links.map(function (url, linkIndex) {
      return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(i18n.t('referenceLink', { index: linkIndex + 1 })) + ' ↗</a>';
    }).join('');
    return '<article class="claim-evidence">' +
      '<h4>' + escapeHtml(i18n.t('evidenceItem', { index: index + 1, total: total })) + '</h4>' +
      '<dl class="evidence-grid">' + facts.join('') + '</dl>' +
      (pinnedUrl
        ? '<a href="' + escapeHtml(pinnedUrl) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(i18n.t('openPinnedSource')) + ' ↗</a>'
        : '') +
      '<details class="evidence-details"><summary>' +
        escapeHtml(i18n.t('evidenceReferences', { count: references.length })) +
      '</summary>' + referenceLinks +
        '<pre>' + escapeHtml(jsonText(references)) + '</pre></details>' +
      '<details class="evidence-details"><summary>' +
        escapeHtml(i18n.t('evidenceQualifiers', { count: qualifiers.length })) +
      '</summary><pre>' + escapeHtml(jsonText(qualifiers)) + '</pre></details>' +
    '</article>';
  }

  function claimsHtml(subject) {
    const claimIds = subject.claim_ids || [];
    if (!claimIds.length) return '';
    const subjectId = state.detailRelationId || state.detailEntityId;
    const load = state.claimsBySubject[subjectId];
    const status = load ? load.status : 'idle';
    if (status !== 'loaded') {
      const failed = status === 'failed';
      return '<section class="detail-section claims-load-state" role="' +
        (failed ? 'alert' : 'status') + '"><h3>' +
        escapeHtml(i18n.t('detailClaims')) + '</h3><p>' +
        escapeHtml(i18n.t(failed ? 'claimsUnavailable' : 'claimsLoading', {
          count: claimIds.length,
        })) + '</p>' +
        (failed
          ? '<button class="secondary-button" type="button" data-retry-claims>' +
            escapeHtml(i18n.t('claimsRetry')) + '</button>'
          : '') +
        '</section>';
    }
    const claims = claimIds.map(function (claimId) {
      return state.claimsById[claimId];
    }).filter(Boolean);
    if (!claims.length) return '';
    return '<details class="detail-section claims-disclosure"><summary>' +
      escapeHtml(i18n.t('detailClaims')) +
      '<span class="claims-disclosure-count">' +
        escapeHtml(i18n.t('claimsCount', { count: claims.length })) +
      '</span></summary>' +
      '<ul class="claim-list">' + claims.map(function (claim) {
        const evidence = claim.evidence || [];
        return '<li>' +
          '<div class="claim-head"><span>' +
            escapeHtml(i18n.enumLabel('predicate', claim.predicate)) +
          '</span><span class="status-chip ' + escapeHtml(claim.verification_status) + '">' +
            escapeHtml(i18n.enumLabel('verification_status', claim.verification_status)) +
          '</span></div>' +
          '<p class="claim-id">' + escapeHtml(claim.id) + '</p>' +
          '<div class="claim-payload"><strong>' + escapeHtml(i18n.t('claimObject')) +
            '</strong><pre>' + escapeHtml(jsonText(claim.object)) + '</pre></div>' +
          '<div class="claim-payload"><strong>' + escapeHtml(i18n.t('claimQualifiers')) +
            '</strong><pre>' + escapeHtml(jsonText(claim.qualifiers)) + '</pre></div>' +
          evidence.map(function (item, index) {
            return evidenceHtml(item, index, evidence.length);
          }).join('') +
        '</li>';
      }).join('') + '</ul></details>';
  }

  function sourceLink(source) {
    const url = source && safeUrl(source.url);
    if (!url) return '';
    return '<a class="guide-source" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(i18n.pick(source.zh, source.en)) + ' ↗</a>';
  }

  function readingDetail(entity) {
    const reading = entity.reading;
    const refs = state.index.references.get(entity.id) || [];
    const links = [...new Set(refs.map(sourceLink))];
    let content = '';
    if (entity.entity_type === 'person') {
      content = '<button class="guide-jump" type="button" data-guide-person="' + escapeHtml(entity.id) +
        '">' + escapeHtml(i18n.t('guideJump')) + ' ↗</button>';
    } else if (reading) {
      const note = [i18n.pick(reading.cityZh, reading.cityEn),
        entity.readingYears?.join(' / ')].filter(Boolean).join(' · ');
      content = '<p>' + escapeHtml(note) + '</p>';
    }
    if (entity.opened && !entity.readingYears?.includes(entity.opened)) {
      content += '<p>' + escapeHtml(i18n.t('guideOpened', { year: entity.opened })) + '</p>';
    }
    if (entity.correction) {
      content += '<p class="guide-flag">' + escapeHtml(i18n.t(entity.correction)) + '</p>';
    }
    const related = state.index.related.get(entity.id);
    if (related) {
      content += '<div class="guide-sources">' + escapeHtml(i18n.t('guideRelated')) + ' · ' +
        related.map(id => '<button class="guide-jump" type="button" data-open-entity="' +
          escapeHtml(id) + '">' + escapeHtml(i18n.name(state.entitiesById[id])) + ' ↗</button>').join(' ') +
      '</div>';
    }
    if (links.length && (entity.entity_type === 'work' || entity.supplement)) {
      content += '<div class="guide-sources">' + links.join(' ') + '</div>';
    }
    return content ? '<div class="guide-record">' + content + '</div>' : '';
  }

  function sharedHtml(entity) {
    const shared = state.index.shared.get(entity.id);
    if (!shared) return '';
    const rows = Array.from(shared.entries()).sort((a, b) => b[1].length - a[1].length);
    return '<details class="detail-section claims-disclosure" data-detail-group="shared"><summary>' +
      escapeHtml(i18n.t('guideSharedTitle', { count: rows.length })) +
      '</summary><p>' + escapeHtml(i18n.t('heroLead')) + '</p><ul class="detail-list">' +
      rows.map(function ([id, works]) {
        return '<li><button type="button" data-open-entity="' + escapeHtml(id) + '">' +
          escapeHtml(i18n.name(state.entitiesById[id])) + '</button> · ' +
          works.map(work => '<button type="button" data-open-entity="' + escapeHtml(work.id) + '">' +
            escapeHtml(i18n.name(work)) + '</button>').join(' / ') + '</li>';
      }).join('') + '</ul></details>';
  }

  function supplementalRelationHtml(relation, from, to) {
    const label = i18n.enumLabel('relation_type', relation.relation_type);
    const note = relation.group === 'reading'
      ? i18n.pick(relation.zh, relation.en) : i18n.t(({
        doctoral_advisor: 'guideDoctorNote', documented_influence: 'guideInfluenceNote',
        professional_collaborator: 'guidePartnerNote',
      })[relation.relation_type] || 'guideStudyNote');
    return '<p class="detail-eyebrow">' + escapeHtml(i18n.t('relationDetail')) +
      ' · ' + escapeHtml(i18n.t(relation.group === 'reading' ? 'guideIndex' : 'candidate')) +
      '</p><h2 id="detail-title">' +
      escapeHtml(label) + '</h2><div class="guide-source-pair">' +
      '<button type="button" data-open-entity="' + escapeHtml(from.id) + '">' +
      escapeHtml(i18n.name(from)) + '</button>' + (relation.undirected ? ' × ' : ' → ') +
      '<button type="button" data-open-entity="' + escapeHtml(to.id) + '">' +
      escapeHtml(i18n.name(to)) + '</button></div>' +
      '<p>' + escapeHtml(note) + '</p><div class="guide-sources">' +
      [relation.source, ...(relation.moreRefs || []).map(key => window.ARCH_READING.sources[key])]
        .map(sourceLink).join(' ') + '</div>';
  }

  function creditsHtml(work) {
    if (!(work.credits || []).length && !(work.unresolved_credits || []).length) return '';
    let html = '<section class="detail-section" data-guide-work="' + escapeHtml(work.id) +
      '"><h3>' + escapeHtml(i18n.t(work.reading ? 'creditDirectory' : 'detailCredits')) + '</h3>';
    if (work.credits.some(row => row.source)) {
      html += '<p class="guide-empty">' + escapeHtml(i18n.t('guideCreditScope')) + '</p>';
    }
    if (work.credits.length) {
      html += '<ul class="detail-list credit-directory">' + work.credits.map(function (credit) {
        const contributor = state.entitiesById[credit.entity_id] || { name_en: credit.entity_id };
        const phase = work.reading?.phases?.[credit.entity_id];
        const source = phase?.ref && window.ARCH_READING.sources[phase.ref];
        const ref = source && safeUrl(source.url);
        const selected = work.reading?.authors.includes(credit.entity_id);
        const timing = work.phaseNotes?.[credit.entity_id];
        const role = timing ? i18n.t(timing) : phase ? i18n.pick(phase.zh, phase.en) :
          selected ? i18n.t('guideCreditSource') : credit.source ? i18n.t('guideCreditCandidate') :
            [i18n.enumLabel('role', credit.role), i18n.enumLabel('verification_status', credit.credit_status)].join(' · ');
        const name = escapeHtml(i18n.name(contributor));
        const action = contributor.entity_type === 'person'
          ? '<button type="button" class="credit-explore" data-guide-person="' + escapeHtml(contributor.id) +
            '" aria-label="' + name + ' · ' + escapeHtml(i18n.t('guideJump')) + '">' +
            escapeHtml(i18n.t('creditExplore')) + ' <span aria-hidden="true">↗</span></button>'
          : '';
        return '<li><button type="button" class="credit-identity" data-open-entity="' +
          escapeHtml(credit.entity_id) + '">' + name + '</button>' +
          '<span class="credit-role">' + (ref
            ? '<a target="_blank" rel="noopener noreferrer" href="' + escapeHtml(ref) +
              '" title="' + escapeHtml(i18n.pick(source.zh, source.en)) + '">' + escapeHtml(role) + ' ↗</a>'
            : escapeHtml(role)) + '</span>' + action + '</li>';
      }).join('') + '</ul>';
    }
    if ((work.unresolved_credits || []).length) {
      html += '<div class="unresolved-note"><strong>' +
        escapeHtml(i18n.t('unresolvedCredits')) + '</strong><br>' +
        escapeHtml(i18n.t('unresolvedCreditCopy', { count: work.unresolved_credits.length })) +
        '<ul>' + work.unresolved_credits.map(function (credit) {
          return '<li>' + escapeHtml(
            i18n.pick(credit.source_label_zh, credit.source_label_en) ||
            credit.source_entity_qid
          ) + ' · ' + escapeHtml(
            i18n.enumLabel('rejection_reason', credit.rejection_reason)
          ) + '</li>';
        }).join('') + '</ul></div>';
    }
    return html + '</section>';
  }

  function linkedWorksHtml(entity) {
    let works = [];
    if (entity.entity_type === 'person' || entity.entity_type === 'practice') {
      works = contributorWorks(entity.id);
    } else if (entity.entity_type === 'place') {
      works = placeWorks(entity.id);
    }
    if (!works.length) {
      if (architectHasNoCataloguedWorks(entity)) {
        return '<section class="detail-section"><h3>' + escapeHtml(i18n.t('detailWorks')) + '</h3>' +
          '<p>' + escapeHtml(i18n.t('worksPendingNote')) + '</p></section>';
      }
      return '';
    }
    return '<section class="detail-section"><h3>' + escapeHtml(i18n.t('detailWorks')) + '</h3>' +
      '<ul class="detail-list">' + works.map(function (work) {
        const phase = work.reading?.phases?.[entity.id];
        const timing = work.phaseNotes?.[entity.id];
        const description = phase ? i18n.pick(phase.zh, phase.en) : timing ? i18n.t(timing) :
          i18n.enumLabel('verification_status', work.verification_status);
        return '<li><button type="button" data-open-entity="' + escapeHtml(work.id) + '">' +
          escapeHtml(i18n.name(work)) + '</button> · ' + escapeHtml(description) +
        '</li>';
      }).join('') + '</ul></section>';
  }

  function detailHtml(entity) {
    const type = i18n.enumLabel('entity_type', entity.entity_type);
    const label = entity.reading;
    const primary = label ? i18n.pick(label.zh, label.en) : i18n.name(entity);
    const secondary = label ? i18n.pick(label.en, label.zh) : i18n.secondaryName(entity);
    const external = entity.external_ids && Object.entries(entity.external_ids)[0];
    const facts = [
      detailFact(i18n.t('detailRegion'), i18n.enumLabel('region', entity.region)),
      detailFact(i18n.t('detailVerification'), i18n.enumLabel('verification_status', entity.verification_status)),
      detailFact(i18n.t('detailConfidence'), Math.round((entity.confidence || 0) * 100) + '%'),
      detailFact(i18n.t('detailExternalId'), external ? external[0] + ': ' + external[1] : i18n.t('noData')),
    ];
    if ((label || entity.readingProfile) && !entity.supplement) {
      const names = [...new Set([entity.name_zh, entity.name_en, entity.name_native])].filter(value =>
        value && value !== primary && value !== secondary);
      if (names.length) facts.push(detailFact(i18n.t('creditOriginalTitle'), names.join(' · ')));
    }
    if (entity.supplement) {
      facts.splice(2, 2);
      if (external) facts.push(detailFact(i18n.t('detailExternalId'), external[1]));
    }
    if (entity.entity_type === 'work' && !entity.supplement) {
      const place = state.entitiesById[entity.place_id];
      facts.push(detailFact(i18n.t('detailPlace'), place ? i18n.name(place) : i18n.t('noData')));
      facts.push(detailFact(i18n.t('detailPeriod'), i18n.enumLabel('period', entity.period)));
      facts.push(detailFact(i18n.t('detailWorkType'), i18n.enumLabel('work_type', entity.work_type)));
      facts.push(detailFact(i18n.t('detailTypeMapping'), i18n.enumLabel('work_type_mapping_status', entity.work_type_mapping_status)));
      facts.push(detailFact(
        i18n.t('detailCoordinates'),
        hasCoordinates(entity)
          ? entity.coordinates.lat.toFixed(6) + ', ' + entity.coordinates.lng.toFixed(6)
          : i18n.t('noData')
      ));
    }
    if (entity.entity_type === 'person' && !entity.supplement) {
      facts.push(detailFact(i18n.t('detailNameStatus'), i18n.enumLabel('name_zh_status', entity.name_zh_status)));
      facts.push(detailFact(
        i18n.t('detailRoles'),
        (entity.roles || []).map(function (role) {
          return i18n.enumLabel('role', role);
        }).join(' · ')
      ));
    }
    if (entity.entity_type === 'place') {
      facts.push(detailFact(i18n.t('detailCountryCode'), entity.country_code || i18n.t('noData')));
    }

    return '<p class="detail-eyebrow">' +
        escapeHtml(i18n.t('detailsFor', { type: type })) +
      '</p>' +
      '<h2 id="detail-title">' + escapeHtml(primary) + '</h2>' +
      (secondary ? '<p class="detail-secondary-name">' + escapeHtml(secondary) + '</p>' : '') +
      '<div class="detail-chips">' +
        (label && (!entity.work_type || entity.work_type === 'unknown') ? '' :
          '<span class="type-chip">' + escapeHtml(typeLabel(entity)) + '</span>') +
        statusChip(entity) +
        state.focus.linkFor(entity) +
        (entity.entity_type === 'work' && !entity.supplement && !label
          ? '<span class="mapping-chip type-chip">' +
            escapeHtml(i18n.enumLabel('work_type_mapping_status', entity.work_type_mapping_status)) +
            '</span>'
          : '') +
      '</div>' +
      readingDetail(entity) +
      (entity.entity_type === 'work' ? creditsHtml(entity) : '') +
      '<details class="detail-section claims-disclosure" data-detail-group="catalog"><summary>' +
        escapeHtml(i18n.t('catalogFacts')) + '</summary><dl class="detail-summary-grid">' +
          facts.join('') + '</dl></details>' +
      relationListHtml(entity) +
      practiceAffiliationsHtml(entity) +
      sharedHtml(entity) +
      (entity.entity_type === 'work' ? '' : linkedWorksHtml(entity)) +
      claimsHtml(entity);
  }

  function relationDetailHtml(relation) {
    const from = state.entitiesById[relation.from_id] || { name_en: relation.from_id };
    const to = state.entitiesById[relation.to_id] || { name_en: relation.to_id };
    if (relation.source) return supplementalRelationHtml(relation, from, to);
    const note = relation.context
      ? i18n.pick(relation.context.note_zh, relation.context.note_en)
      : i18n.t('relationReviewOnly');
    const facts = [
      detailFact(i18n.t('relationFrom'), i18n.name(from)),
      detailFact(i18n.t('relationTo'), i18n.name(to)),
      detailFact(
        i18n.t('relationType'),
        i18n.enumLabel('relation_type', relation.relation_type)
      ),
      detailFact(
        i18n.t('detailVerification'),
        i18n.enumLabel('verification_status', relation.verification_status)
      ),
      detailFact(
        i18n.t('detailConfidence'),
        Math.round((relation.confidence || 0) * 100) + '%'
      ),
      detailFact(i18n.t('detailExternalId'), relation.id),
    ];
    const warning = relation.id === state.index.excludedRelation ?
      '<p class="guide-flag">' + escapeHtml(i18n.t('guideWright')) + ' ' +
        sourceLink(window.ARCH_READING.sources.wright) + '</p>' : '';
    return warning + '<p class="detail-eyebrow">' + escapeHtml(i18n.t('relationDetail')) + '</p>' +
      '<h2 id="detail-title">' +
        escapeHtml(i18n.name(from)) + ' ⇢ ' + escapeHtml(i18n.name(to)) +
      '</h2>' +
      '<div class="detail-chips">' +
        '<span class="type-chip">' +
          escapeHtml(i18n.enumLabel('relation_type', relation.relation_type)) +
        '</span>' +
        '<span class="status-chip ' + escapeHtml(relation.verification_status) + '">' +
          escapeHtml(i18n.enumLabel('verification_status', relation.verification_status)) +
        '</span>' +
      '</div>' +
      '<div class="relation-boundary"><strong>' +
        escapeHtml(i18n.t('relationReviewGate')) + '</strong><p>' +
        escapeHtml(i18n.t('relationRejectionReason')) + '</p><p>' +
        escapeHtml(note) + '</p></div>' +
      '<dl class="detail-summary-grid">' + facts.join('') + '</dl>' +
      '<section class="detail-section"><h3>' +
        escapeHtml(i18n.t('relationEndpoints')) + '</h3>' +
        '<ul class="detail-list"><li>' +
          '<button type="button" data-open-entity="' + escapeHtml(relation.from_id) + '">' +
            escapeHtml(i18n.name(from)) + '</button> ⇢ ' +
          '<button type="button" data-open-entity="' + escapeHtml(relation.to_id) + '">' +
            escapeHtml(i18n.name(to)) + '</button>' +
        '</li></ul></section>' +
      claimsHtml({ claim_ids: [relation.claim_id] });
  }

  function showDetailContent(html, preserveScroll) {
    const modal = $('#detail-modal');
    const wasHidden = modal.classList.contains('hidden');
    const focusWasInside = modal.contains(document.activeElement);
    const panel = $('.detail-panel', modal);
    const previousScroll = panel.scrollTop;
    if (wasHidden) state.lastFocused = document.activeElement;
    const expanded = preserveScroll ? $$('#detail-content [data-detail-group][open]')
      .map(section => section.dataset.detailGroup) : [];
    $('#detail-content').innerHTML = html;
    if (expanded.length) {
      $$('#detail-content [data-detail-group]').forEach(section => {
        section.open = expanded.includes(section.dataset.detailGroup);
      });
    }
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    panel.scrollTop = preserveScroll ? previousScroll : 0;
    if (wasHidden || focusWasInside) panel.focus();
  }

  function rerenderCurrentDetail() {
    if (state.detailRelationId) {
      const relation = state.relationsById[state.detailRelationId];
      if (relation) showDetailContent(relationDetailHtml(relation), true);
      return;
    }
    if (state.detailEntityId) {
      const entity = state.entitiesById[state.detailEntityId];
      if (entity) showDetailContent(detailHtml(entity), true);
    }
  }

  function loadClaimsForDetail() {
    const subjectId = state.detailRelationId || state.detailEntityId;
    if (!subjectId) return;
    let load = state.claimsBySubject[subjectId];
    if (!load) {
      load = { status: 'idle', promise: null, error: '' };
      state.claimsBySubject[subjectId] = load;
    }
    // Already loaded or currently in flight for this exact subject: nothing to do.
    // Crucially, another subject's pending request does not block this one.
    if (load.status === 'loaded' || load.promise) return;
    load.status = 'loading';
    load.error = '';
    rerenderCurrentDetail();
    const request = loader.loadClaimsForSubject(subjectId);
    load.promise = request;
    request.then(function (claims) {
      claims.forEach(function (claim) {
        state.claimsById[claim.id] = claim;
      });
      load.status = 'loaded';
    }).catch(function (error) {
      console.error('Architecture claims failed:', error);
      load.status = 'failed';
      load.error = String(error && error.message || error);
    }).finally(function () {
      load.promise = null;
      // Only repaint if this subject's detail is still the active one. A late
      // response from a previously opened subject must not paint over subject B.
      if ((state.detailRelationId || state.detailEntityId) === subjectId) {
        rerenderCurrentDetail();
      }
    });
  }

  function openDetail(entityId) {
    const entity = state.entitiesById[entityId];
    if (!entity) return;
    state.detailEntityId = entityId;
    state.detailRelationId = null;
    showDetailContent(detailHtml(entity), false);
    if (!entity.supplement) loadClaimsForDetail();
  }

  function openRelationDetail(relationId) {
    const relation = state.relationsById[relationId];
    if (!relation) return;
    state.detailEntityId = null;
    state.detailRelationId = relationId;
    showDetailContent(relationDetailHtml(relation), false);
    if (!relation.source) loadClaimsForDetail();
  }

  function closeDetail() {
    const modal = $('#detail-modal');
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    state.detailEntityId = null;
    state.detailRelationId = null;
    if (state.lastFocused && document.contains(state.lastFocused)) state.lastFocused.focus();
  }

  function trapModalFocus(event) {
    if (event.key !== 'Tab') return;
    const modal = $('#detail-modal');
    if (modal.classList.contains('hidden')) return;
    const focusable = $$(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      modal
    ).filter(function (element) {
      return !element.closest('.hidden') &&
        (element.tagName === 'SUMMARY' || !element.closest('details:not([open])'));
    });
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const panel = $('.detail-panel', modal);
    if (document.activeElement === panel) {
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

  function resetLineageFilters() {
    state.lineageFilters = {
      query: '',
      relationTypes: new Set(LINEAGE_RELATION_TYPES),
    };
    const search = $('#lineage-search');
    if (search) search.value = '';
    syncLineageFilters();
    renderLineage();
  }

  function syncLineageFilters() {
    $$('[data-lineage-type]').forEach(function (button) {
      const active = state.lineageFilters.relationTypes.has(button.dataset.lineageType);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function showPersonRelations(id, name) {
    const relationTypes = new Set(LINEAGE_RELATION_TYPES);
    for (const row of state.index.byPerson.get(id) || []) {
      relationTypes.add(row.group || row.relation_type);
    }
    state.lineageFilters = { query: name, personId: id, relationTypes };
    $('#lineage-search').value = name;
    syncLineageFilters();
    renderLineage();
  }

  function wireLineageFilters() {
    const search = $('#lineage-search');
    if (search) {
      search.addEventListener('input', function (event) {
        state.lineageFilters.personId = null;
        state.lineageFilters.query = event.target.value;
        renderLineage();
      });
    }
    const reset = $('#lineage-reset-filters');
    if (reset) reset.addEventListener('click', resetLineageFilters);
    $$('[data-lineage-type]').forEach(function (button) {
      button.addEventListener('click', function () {
        const relationType = button.dataset.lineageType;
        if (state.lineageFilters.relationTypes.has(relationType)) {
          if (state.lineageFilters.relationTypes.size === 1) return;
          state.lineageFilters.relationTypes.delete(relationType);
          button.classList.remove('active');
          button.setAttribute('aria-pressed', 'false');
        } else {
          state.lineageFilters.relationTypes.add(relationType);
          button.classList.add('active');
          button.setAttribute('aria-pressed', 'true');
        }
        renderLineage();
      });
    });
  }

  function resetFilters(query) {
    state.filters = {
      query: typeof query === 'string' ? query : '',
      entityType: 'all',
      region: 'all',
      period: 'all',
      verification: 'all',
      workTypeMapping: 'all',
      hasChinese: false,
      hasCoordinates: false,
      hasCredits: false,
      selectedReadings: false,
      addedCredits: false,
    };
    state.catalogPage = 1;
    $('#catalog-search').value = state.filters.query;
    $('#region-filter').value = 'all';
    $('#period-filter').value = 'all';
    $('#status-filter').value = 'all';
    $('#work-type-filter').value = 'all';
    $('#has-zh-filter').checked = false;
    $('#has-coordinates-filter').checked = false;
    $('#has-credits-filter').checked = false;
    $('#reading-filter').checked = false;
    $('#candidate-filter').checked = false;
    $$('[data-entity-filter]').forEach(function (button) {
      const active = button.dataset.entityFilter === 'all';
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderCatalog();
    renderMap();
  }

  function changeCatalogPage(delta, event) {
    state.catalogPage += delta;
    renderCatalog();
    $('#result-summary').scrollIntoView({ block: 'nearest', behavior: 'instant' });
    // Keyboard and assistive activation should continue at the new records.
    if (event.detail === 0) {
      const list = $('.catalog-table-wrap').offsetHeight ? $('#catalog-table-body') : $('#catalog-card-list');
      list.querySelector('[data-open-entity]')?.focus({ preventScroll: true });
    }
  }

  function wireFilters() {
    $('.coordinate-details').addEventListener('toggle', function () {
      renderCoordinateList(filteredMapWorks());
    });
    $('#map-coverage-link').addEventListener('click', function () {
      state.filters.hasCoordinates = false;
      $('#has-coordinates-filter').checked = false;
      $('[data-entity-filter="work"]').click();
    });
    $('#catalog-search').addEventListener('input', function (event) {
      state.filters.query = event.target.value;
      state.catalogPage = 1;
      renderCatalog();
      renderMap();
    });
    $('#region-filter').addEventListener('change', function (event) {
      state.filters.region = event.target.value;
      state.catalogPage = 1;
      renderCatalog();
      renderMap();
    });
    $('#period-filter').addEventListener('change', function (event) {
      state.filters.period = event.target.value;
      state.catalogPage = 1;
      renderCatalog();
      renderMap();
    });
    $('#status-filter').addEventListener('change', function (event) {
      state.filters.verification = event.target.value;
      state.catalogPage = 1;
      renderCatalog();
      renderMap();
    });
    $('#work-type-filter').addEventListener('change', function (event) {
      state.filters.workTypeMapping = event.target.value;
      state.catalogPage = 1;
      renderCatalog();
      renderMap();
    });
    [
      ['#has-zh-filter', 'hasChinese'],
      ['#has-coordinates-filter', 'hasCoordinates'],
      ['#has-credits-filter', 'hasCredits'],
      ['#reading-filter', 'selectedReadings'],
      ['#candidate-filter', 'addedCredits'],
    ].forEach(function (entry) {
      $(entry[0]).addEventListener('change', function (event) {
        state.filters[entry[1]] = event.target.checked;
        state.catalogPage = 1;
        renderCatalog();
        renderMap();
      });
    });
    $$('[data-entity-filter]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.filters.entityType = button.dataset.entityFilter;
        state.catalogPage = 1;
        $$('[data-entity-filter]').forEach(function (candidate) {
          const active = candidate === button;
          candidate.classList.toggle('active', active);
          candidate.setAttribute('aria-pressed', String(active));
        });
        renderCatalog();
      });
    });
    $('#reset-filters').addEventListener('click', resetFilters);
    $$('.catalog-table [data-sort]').forEach(function (button) {
      button.addEventListener('click', function () {
        const key = button.dataset.sort;
        if (state.sort.key === key) {
          state.sort.direction = state.sort.direction === 'ascending' ? 'descending' : 'ascending';
        } else {
          state.sort.key = key;
          state.sort.direction = 'ascending';
        }
        state.catalogPage = 1;
        renderCatalog();
      });
    });
    $('#catalog-prev').addEventListener('click', function (event) {
      changeCatalogPage(-1, event);
    });
    $('#catalog-next').addEventListener('click', function (event) {
      changeCatalogPage(1, event);
    });
    document.addEventListener('keydown', function (event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!$('#detail-modal').classList.contains('hidden')) return;
        $('#catalog-search').focus();
      }
    });
  }

  function wireDelegation() {
    document.addEventListener('click', function (event) {
      const claimsRetry = event.target.closest('[data-retry-claims]');
      if (claimsRetry) {
        event.preventDefault();
        const subjectId = state.detailRelationId || state.detailEntityId;
        const load = subjectId && state.claimsBySubject[subjectId];
        // A retry only resets the active subject; in-flight requests for others
        // stay untouched and keep their own state.
        if (load) { load.status = 'idle'; load.error = ''; load.promise = null; }
        loadClaimsForDetail();
        return;
      }
      const relationOpener = event.target.closest('[data-open-relation]');
      if (relationOpener) {
        event.preventDefault();
        openRelationDetail(relationOpener.dataset.openRelation);
        return;
      }
      const opener = event.target.closest('[data-open-entity]');
      if (opener) {
        event.preventDefault();
        openDetail(opener.dataset.openEntity);
        return;
      }
      const row = event.target.closest('[data-row-entity]');
      if (row) {
        openDetail(row.dataset.rowEntity);
      }
    });
    $('#detail-close').addEventListener('click', closeDetail);
    $('#detail-modal').addEventListener('click', function (event) {
      if (event.target === event.currentTarget) closeDetail();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeDetail();
      trapModalFocus(event);
    });
  }

  function renderAll() {
    state.focus.render();
    renderMetrics();
    renderRegionOptions();
    renderPeriodOptions();
    renderCatalog();
    renderMap();
    renderLineage();
    renderCoverage();
    renderSources();
    if (state.detailRelationId) {
      openRelationDetail(state.detailRelationId);
    } else if (state.detailEntityId) {
      openDetail(state.detailEntityId);
    }
  }

  function sectionIdFromHash() {
    if (!window.location.hash) return '';
    try {
      const id = decodeURIComponent(window.location.hash.slice(1));
      return SECTION_IDS.has(id) ? id : '';
    } catch (_) {
      return '';
    }
  }

  function restoreInitialHashTarget() {
    const id = sectionIdFromHash();
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    const align = function () {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          target.scrollIntoView({ block: 'start' });
        });
      });
    };
    if (document.readyState === 'complete') {
      align();
    } else {
      window.addEventListener('load', align, { once: true });
    }
  }

  async function init() {
    try {
      if (!i18n || !loader || !maps) throw new Error('Required architecture-history modules are missing');
      const data = await loader.load();
      if (!data.manifest || data.manifest.data_version !== data.dataVersion) {
        throw new Error('Data manifest and loader version do not match');
      }
      state.data = data;
      buildIndexes(data);
      state.focus = window.ARCH_FOCUS.mount(state.index, {
        escapeHtml, normalize, searchText: entitySearchText, openDetail, closeDetail, sourceLink,
        showPersonRelations, searchCatalog: resetFilters,
      });
      wireFilters();
      wireLineageFilters();
      observeLineageGraph();
      wireDelegation();
      window.addEventListener('architecturehistory:languagechange', renderAll);
      window.addEventListener('architecturehistory:themechange', function () {
        renderMapChart(filteredMapWorks());
        renderLineageGraph(filteredLineageRelations());
      });
      renderAll();
      restoreInitialHashTarget();
    } catch (error) {
      console.error('Architecture Lineages init failed:', error);
      $('#map-loading').classList.add('hidden');
      $('#init-error').classList.remove('hidden');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
