/* A three-part view of one person, their works and the people connected to
 * them. Includes every indexed person, not only the suggested entry points. */
window.ARCH_FOCUS = (function () {
  'use strict';

  function mount(index, helpers) {
    const { escapeHtml: esc, normalize, searchText, openDetail, closeDetail } = helpers;
    const i18n = window.ARCH_I18N;
    const t = i18n.t;
    const $ = selector => document.querySelector(selector);
    const input = $('#guide-search');
    const result = $('#guide-matches');
    const canvas = $('#guide-columns');
    const presetSets = [
      ['ban', 'chang', 'liu', 'lin', 'sejima', 'wang', 'zaha', 'radic'],
      ['xianjue', 'dunzhen', 'liang', 'yang', 'tongjun', 'pei', 'xiu', 'han'],
      ['ito', 'kuma', 'nakamura', 'chiba', 'zhangli', 'cheng', 'shiling', 'tongming'],
      ['kahn', 'doshi', 'corb', 'mies', 'reich', 'wright', 'sullivan', 'kere'],
      ['piano', 'rogers', 'foster', 'david', 'siza', 'moura', 'herzog', 'meuron'],
    ];
    const shortNames = [
      ['Ban', 'Chang', 'Liu', 'Lin', 'Sejima', 'Wang', 'Hadid', 'Radić'],
      ['Xianjue', 'Dunzhen', 'Liang', 'Yang', 'Tong J.', 'Pei', 'Xiu', 'Han'],
      ['Ito', 'Kuma', 'Nakamura', 'Chiba', 'Zhang', 'Cheng', 'Zheng', 'Tong M.'],
      ['Kahn', 'Doshi', 'Le Corbusier', 'Mies', 'Reich', 'Wright', 'Sullivan', 'Kéré'],
      ['Piano', 'Rogers', 'Foster', 'Chipperfield', 'Siza', 'Moura', 'Herzog', 'Meuron'],
    ];
    const zhNames = {
      zaha: '扎哈', radic: '拉迪奇', kahn: '康', doshi: '多西', corb: '柯布西耶', mies: '密斯',
      reich: '赖希', wright: '赖特', sullivan: '沙利文', kere: '凯雷', piano: '皮亚诺', rogers: '罗杰斯',
      foster: '福斯特', david: '奇普菲尔德', siza: '西扎', moura: '莫拉', herzog: '赫尔佐格', meuron: '德梅隆',
    };
    const profiles = window.ARCH_READING.people;
    let presetIndex = 0;
    const morePresets = document.createElement('button');
    morePresets.type = 'button';
    morePresets.id = 'guide-next-set';
    morePresets.setAttribute('aria-controls', 'guide-presets');
    input.closest('label').after(morePresets);
    morePresets.addEventListener('click', () => {
      presetIndex = (presetIndex + 1) % presetSets.length;
      showPresets();
    });

    function showPresets() {
      morePresets.textContent = '↻ ' + t('guideMoreNames');
      const buttons = presetSets[presetIndex].map((code, i) => {
        const profile = profiles[code];
        return '<button type="button" data-guide-person="' + esc(profile.id) + '" aria-pressed="' +
          String(profile.id === current) + '" title="' + esc(display(index.entities[profile.id])) + '">' +
          esc(i18n.pick(zhNames[code] || profile.zh, shortNames[presetIndex][i])) + '</button>';
      });
      $('#guide-presets').innerHTML = buttons.join('');
    }
    const history = [];
    let current = window.ARCH_READING.people.ban.id;
    let selectedWork = '';
    let hits = [];

    function display(entity) {
      const profile = index.profiles.get(entity.id) || entity.reading;
      return profile ? i18n.pick(profile.zh, profile.en) : i18n.name(entity);
    }

    function sources(entity) {
      const aliases = index.aliases.get(entity.id) || [];
      return [entity.name_zh, entity.name_en, entity.name_native, ...aliases,
        entity.external_ids?.wikidata].filter(Boolean);
    }

    function matchesFor(query, peopleOnly = false) {
      const matches = [];
      for (const row of index.all) {
        if (row.entity_type !== 'person' && row.entity_type !== 'work') continue;
        if (peopleOnly && (row.entity_type !== 'person' || row.id === current)) continue;
        if (!searchText(row).includes(query)) continue;
        const names = sources(row).map(normalize);
        const rank = names.some(value => value === query) ? 0 :
          names.some(value => value.startsWith(query)) ? 1 :
            names.some(value => value.includes(query)) ? 2 : 3;
        matches.push({ row, rank });
      }
      matches.sort((a, b) => a.rank - b.rank ||
        Number(index.featured.has(b.row.id)) - Number(index.featured.has(a.row.id)));
      return matches;
    }

    function search() {
      const query = normalize(input.value);
      hits = [];
      if (!query) {
        result.hidden = true;
        result.replaceChildren();
        return;
      }
      const matches = matchesFor(query);
      hits = matches.slice(0, 8).map(hit => hit.row);
      result.innerHTML = hits.map(entity => {
        const isWork = entity.entity_type === 'work';
        const hint = isWork ? (entity.reading?.year || (entity.opened && t('guideOpened', { year: entity.opened }))) : i18n.secondaryName(entity);
        return '<button type="button" data-guide-hit="' + esc(entity.id) + '">' +
          '<small>' + esc(t(isWork ? 'typeWork' : 'typePerson')) + '</small>' +
          '<strong>' + esc(display(entity)) + '</strong>' +
          (hint ? '<em>' + esc(hint) + '</em>' : '') + '</button>';
      }).join('') + (hits.length ? '' : '<p>' + esc(t('emptyTitle')) + '</p>');
      if (matches.length > hits.length) {
        const more = document.createElement('a');
        more.className = 'guide-source';
        more.href = '#catalog';
        more.textContent = t('guideMoreMatches', { count: matches.length });
        more.addEventListener('click', () => helpers.searchCatalog(input.value));
        result.appendChild(more);
      }
      result.hidden = false;
    }

    const panel = $('#guide-pair'), pairToggle = $('#guide-pair-toggle');
    const peerInput = $('#guide-peer'), peerHits = $('#guide-peer-hits'), path = $('#guide-path');
    const candidates = $('#guide-raw'), coCredits = $('#guide-shared');
    let target = '';

    // A share URL contains only known public catalogue IDs and path filters.
    // Never include free text, arbitrary query parameters or a local file path.
    const aliases = new Map(Object.entries(profiles).map(([key, row]) => [row.id, key]));
    const query = new URLSearchParams(location.search);
    function fromParam(key, kind) {
      const value = query.get(key);
      if (!value) return '';
      const id = kind === 'person' && Object.prototype.hasOwnProperty.call(profiles, value)
        ? profiles[value].id : value;
      return Object.prototype.hasOwnProperty.call(index.entities, id) && index.entities[id].entity_type === kind ? id : '';
    }

    function linkFor(entity, peer = '') {
      if (!['person', 'work'].includes(entity.entity_type)) return '';
      const url = new URL(location.protocol === 'file:' ?
        'https://qrost.github.io/demos/architecture-history/' : location.pathname, location.href);
      if (entity.entity_type === 'work') {
        url.searchParams.set('work', entity.id);
      } else {
        url.searchParams.set('architect', aliases.get(entity.id) || entity.id);
        if (peer) {
          url.searchParams.set('with', aliases.get(peer) || peer);
          url.searchParams.set('candidates', candidates.checked ? '1' : '0');
          url.searchParams.set('shared', coCredits.checked ? '1' : '0');
          url.hash = 'guide-pair';
        }
      }
      return '<a class="guide-permalink" href="' + esc(url.href) + '" data-guide-link aria-live="polite">' +
        esc(t('guideCopy')) + '</a>';
    }

    document.addEventListener('click', async event => {
      const link = event.target.closest('a[data-guide-link]');
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      try {
        await navigator.clipboard.writeText(link.href);
        link.textContent = t('guideCopied');
        setTimeout(() => { if (link.isConnected) link.textContent = t('guideCopy'); }, 2000);
      } catch (_) {
        // Older browsers or denied clipboard access still get a selectable URL.
        if (!link.isConnected) return;
        const field = document.createElement('input');
        field.className = 'guide-link-field';
        field.value = link.href;
        field.readOnly = true;
        field.setAttribute('aria-label', t('guideCopy'));
        link.replaceWith(field);
        field.addEventListener('blur', () => field.replaceWith(link), { once: true });
        field.addEventListener('keydown', e => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            field.blur();
            link.focus();
          }
        });
        field.select();
      }
    });

    const entry = fromParam('architect', 'person');
    const work = fromParam('work', 'work');
    if (entry) {
      current = entry;
      const found = presetSets.findIndex(group => group.includes(aliases.get(entry)));
      if (found !== -1) presetIndex = found;
      const peer = fromParam('with', 'person');
      if (peer && peer !== entry) {
        target = peer;
        panel.hidden = false;
        pairToggle.setAttribute('aria-expanded', 'true');
        candidates.checked = query.get('candidates') !== '0';
        coCredits.checked = query.get('shared') === '1';
        requestAnimationFrame(() => panel.scrollIntoView({ block: 'start' }));
      }
    } else if (work) {
      // Wait for the parent to finish wiring the dialog and initial render.
      queueMicrotask(() => openDetail(work));
    }


    function personName(id) {
      return display(index.entities[id]);
    }

    function pairChoices() {
      const query = normalize(peerInput.value);
      const peers = [];
      if (query) {
        peers.push(...matchesFor(query, true).slice(0, 7).map(hit => hit.row.id));
      } else {
        // Offer a few people one or two records away, in index order.
        const near = id => (index.byPerson.get(id) || []).filter(row =>
          candidates.checked || row.group === 'reading' || row.verification_status === 'verified')
          .map(row => row.from_id === id ? row.to_id : row.from_id)
          .filter(id => id !== current && index.entities[id]?.entity_type === 'person');
        const first = near(current);
        peers.push(...new Set([...first.slice(0, 1), ...first.slice(0, 4).flatMap(near), ...first]));
        peers.splice(4);
      }
      peerHits.hidden = !(query || peers.length);
      peerHits.innerHTML = (query ? '' : '<small>' + esc(t('guidePairExamples')) + '</small>') +
        peers.map(id => {
          const person = index.entities[id];
          const hint = query && (person.birth?.earliest || i18n.secondaryName(person) || person.external_ids?.wikidata);
          return '<button type="button" data-peer="' + esc(id) + '">' + esc(personName(id)) +
            (hint ? ' <small>' + esc(hint) + '</small>' : '') + '</button>';
        }).join('') + (query && !peers.length ? '<span>' + esc(t('emptyTitle')) + '</span>' : '');
    }

    function renderPair() {
      if (panel.hidden) return;
      $('#guide-pair-start').textContent = personName(current);
      if (target === current) { target = ''; peerInput.value = ''; }
      if (!target) {
        path.replaceChildren();
        pairChoices();
        return;
      }
      peerInput.value = personName(target);
      peerHits.hidden = true;
      peerHits.replaceChildren();
      const steps = index.connect(current, target, {
        includeCandidates: candidates.checked,
        includeShared: coCredits.checked,
      });
      const note = !steps ? t('guidePairNone') :
        steps.length === 1 && steps[0].work ? t('guideSharedOnly') :
        steps.length === 1 ? t('guidePairDirect') :
        t('guidePairSteps', { count: steps.length });
      let html = '<div class="guide-path-note"><span>' + esc(note) + '</span>' +
        '<span class="guide-path-actions">' + linkFor(index.entities[current], target) +
        '<button type="button" data-pair-swap>⇄ ' + esc(t('guidePairSwap')) + '</button></span></div>';
      if (steps?.length) {
        html += '<ol>' + steps.map(({ from, to, link, work }) => {
          const direction = !link || link.undirected ? 'both' : from === link.from_id ? 'out' : 'in';
          const label = link ? i18n.enumLabel('relation_type', link.relation_type) : t('guidePairCredit');
          const status = work ? display(work) :
            t(link.group === 'reading' || link.verification_status === 'verified' ? 'guideSource' : 'candidate');
          const ref = work ? 'data-open-entity="' + esc(work.id) + '"' : 'data-open-relation="' + esc(link.id) + '"';
          return '<li><button type="button" data-guide-person="' + esc(from) + '">' + esc(personName(from)) +
            '</button><button type="button" class="guide-path-edge ' + direction + (work ? ' shared' : '') +
            '" ' + ref + '><span>' + esc(label) + '</span>' +
            (direction === 'both' ? '' : '<span class="sr-only">' + esc(t(direction === 'out' ? 'guideRight' : 'guideLeft')) + '</span>') +
            '<i aria-hidden="true"></i><small>' +
            esc(status) + ' ↗</small></button><button type="button" data-guide-person="' + esc(to) + '">' +
            esc(personName(to)) + '</button></li>';
        }).join('') + '</ol>';
        if (steps.some(step => step.work)) html += '<p>' + esc(t('guidePairWarning')) + '</p>';
      }
      path.innerHTML = html;
    }

    function pickPeer(id) {
      if (!id || id === current || index.entities[id]?.entity_type !== 'person') return;
      target = id;
      renderPair();
      peerInput.focus({ preventScroll: true });
      peerInput.select();
    }

    pairToggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      pairToggle.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) {
        renderPair();
        peerInput.focus();
        peerInput.select();
      }
    });
    peerInput.addEventListener('input', () => { target = ''; renderPair(); });
    peerInput.addEventListener('keydown', event => {
      if (event.isComposing) return;
      const first = peerHits.querySelector('button');
      if (event.key === 'Enter' && first && peerInput.value.trim()) pickPeer(first.dataset.peer);
      if (event.key === 'ArrowDown' && first) {
        event.preventDefault();
        first.focus();
      }
    });
    peerHits.addEventListener('click', event => pickPeer(event.target.closest('[data-peer]')?.dataset.peer));
    panel.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (peerInput.value) {
        target = '';
        peerInput.value = '';
        renderPair();
        peerInput.focus();
      } else {
        pairToggle.click();
        pairToggle.focus();
      }
    });
    for (const toggle of [coCredits, candidates]) toggle.addEventListener('change', renderPair);
    path.addEventListener('click', event => {
      if (!event.target.closest('[data-pair-swap]')) return;
      const next = target;
      target = current;
      explore(next, null, false, true);
      path.querySelector('[data-pair-swap]').focus();
    });

    function personButton(id, label, kind) {
      return '<button type="button" class="guide-name" data-guide-person="' + esc(id) + '">' +
        '<strong>' + esc(label) + '</strong><small>' + esc(kind) + '</small></button>';
    }

    function detailButton(id, title, kind) {
      return '<button type="button" class="guide-name" data-open-entity="' + esc(id) + '">' +
        '<strong>' + esc(title) + '</strong><small>' + esc(kind) + '</small></button>';
    }

    function buildPeers() {
      const people = new Map();
      // One person per row. A reference or candidate describes a specific
      // relationship. A shared work, on its own, only shows co-credit.
      for (const row of index.byPerson.get(current) || []) {
        const outgoing = row.from_id === current;
        const other = outgoing ? row.to_id : row.from_id;
        if (people.has(other) || index.entities[other]?.entity_type !== 'person') continue;
        const direction = row.undirected ? '' : (outgoing ? '→ ' : '← ');
        const label = i18n.enumLabel('relation_type', row.relation_type);
        people.set(other, {
          id: other, kind: direction + label, relation: row.id, reading: row.group === 'reading',
        });
      }
      const shared = [...(index.shared.get(current) || new Map())];
      shared.sort((a, b) => b[1].length - a[1].length);
      for (const [id, works] of shared) {
        if (people.has(id)) continue;
        people.set(id, { id, kind: t('guideShared', { count: works.length }), work: works[0].id });
      }
      return Array.from(people.values());
    }

    function drawer(title, rows, render, moreButton) {
      const list = rows.slice(0, 5).map(render).join('');
      return '<section class="guide-drawer">' +
        '<h3>' + esc(title) + '<span>' + rows.length + '</span></h3>' +
        (list ? '<ul>' + list + '</ul>' : '<p class="guide-empty">' + esc(t('guideNoLinks')) + '</p>') +
        (rows.length > 5 ? moreButton : '') + '</section>';
    }

    function render() {
      const person = index.entities[current];
      if (!person) return;
      const profile = index.profiles.get(current);
      const alt = profile ? i18n.pick(profile.en, profile.zh) : i18n.secondaryName(person);
      const works = (index.worksByPerson.get(current) || []).slice();
      if (selectedWork) works.sort((a, b) => Number(b.id === selectedWork) - Number(a.id === selectedWork));
      const peers = buildPeers();
      const featured = index.byPerson.get(current)?.find(row => row.group === 'reading');
      const summary = featured ? [display(index.entities[featured.from_id]), featured.undirected ? ' × ' : ' → ',
        display(index.entities[featured.to_id]), ' · ', i18n.pick(featured.zh, featured.en)].join('') :
        i18n.pick(person.summary_zh, person.summary_en);
      const more = '<button class="guide-more" type="button" data-open-entity="' + esc(current) + '">' +
        esc(t('guideAll')) + ' ↗</button>';
      showPresets();
      const primary = '<section class="guide-identity">' +
        '<div class="guide-person-label">' + esc(t('typePerson')) + linkFor(person) +
          (history.length ? '<button type="button" data-guide-back>↶ ' + esc(t('guideBack')) + '</button>' : '') +
        '</div>' +
        '<h2 id="guide-name" tabindex="-1">' + esc(display(person)) + '</h2>' +
        (alt && alt !== display(person) ? '<em>' + esc(alt) + '</em>' : '') +
        (summary && summary !== t('unknown') ? '<p>' + esc(summary) + '</p>' : '') +
        '<div class="guide-person-links"><button type="button" data-open-entity="' + esc(current) + '">' +
          esc(t('guideProfile')) + ' ↗</button>' +
          (featured ? helpers.sourceLink(featured.source) : '') + '</div></section>';
      const buildings = drawer(t('guideBuildings'), works, work => {
        const note = work.reading;
        const phase = note?.phases?.[current];
        const kind = phase ? i18n.pick(phase.zh, phase.en) :
          note ? [note.year, i18n.pick(note.cityZh, note.cityEn)].filter(Boolean).join(' · ') :
          work.opened ? t('guideOpened', { year: work.opened }) : i18n.enumLabel('region', work.region);
        return '<li' + (work.id === selectedWork ? ' class="guide-selected"' : '') + '>' +
          detailButton(work.id, display(work), kind) + '</li>';
      }, more);
      const others = drawer(t('guideConnections'), peers, peer => {
        const target = peer.work ? 'data-open-entity' : 'data-open-relation';
        return '<li>' + personButton(peer.id, display(index.entities[peer.id]), peer.kind) +
          '<button type="button" class="guide-ref" ' + target + '="' + esc(peer.work || peer.relation) + '">' +
            esc(t(peer.work ? 'typeWork' : peer.reading ? 'guideSource' : 'candidate')) + ' ↗</button></li>';
      }, more);
      canvas.innerHTML = primary + buildings + others;
      if (input.value) search();
      renderPair();
    }

    function clearSearch() {
      input.value = '';
      search();
    }

    function explore(id, workId, back, keepPanel) {
      if (index.entities[id]?.entity_type !== 'person') return;
      if (!back && id !== current) {
        history.push({ id: current, work: selectedWork });
        if (history.length > 60) history.shift();
      }
      current = id;
      selectedWork = workId || '';
      clearSearch();
      render();
      if (keepPanel) return;
      const title = $('#guide-name');
      title.focus({ preventScroll: true });
      const bounds = canvas.getBoundingClientRect();
      if (bounds.top < 0 || bounds.top > window.innerHeight / 2) {
        canvas.scrollIntoView({ block: 'start' });
      }
    }

    function choose(id) {
      const row = index.entities[id];
      if (row?.entity_type === 'person') return explore(id);
      if (!row) return;
      clearSearch();
      // Do not select an arbitrary lead architect from a multi-author work.
      // Open all the credits together and let the reader pick a person.
      input.focus({ preventScroll: true });
      openDetail(id);
    }

    $('#guide-lineage').addEventListener('click', () => {
      helpers.showPersonRelations(current, display(index.entities[current]));
    });
    input.disabled = false;
    input.addEventListener('input', search);
    input.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Enter' && hits.length) choose(hits[0].id);
      if (event.key === 'Escape') clearSearch();
      if (event.key === 'ArrowDown' && hits.length) {
        event.preventDefault();
        result.querySelector('button').focus();
      }
    });
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-guide-person], [data-guide-hit], [data-guide-back]');
      if (!button) {
        if (input.value && !event.target.closest('.guide-query')) clearSearch();
        return;
      }
      if (button.hasAttribute('data-guide-hit')) return choose(button.dataset.guideHit);
      const back = button.hasAttribute('data-guide-back') ? history.pop() : null;
      const work = button.closest('#detail-content')?.querySelector('[data-guide-work]')?.dataset.guideWork;
      closeDetail();
      if (back) explore(back.id, back.work, true);
      else explore(button.dataset.guidePerson, work);
    });
    result.addEventListener('keydown', event => {
      if (event.key === 'Escape') { clearSearch(); input.focus(); }
    });

    return { render, linkFor };
  }

  return { mount };
})();
