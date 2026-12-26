(function () {
  'use strict';

  // A map of nine questions. Each card opens when the question was posed,
  // what later work improved, and the pages that illustrate it.
  function mount(body, en, opts) {
    const lang = en ? 'en' : 'zh';
    const t = (zh, eng) => en ? eng : zh;
    const {slides, timeline} = opts;
    const problems = timeline.problems;
    const pad = n => String(n).padStart(2, '0');
    const el = (tag, cls, text, parent) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      if (parent) parent.append(node);
      return node;
    };
    const plainName = node => node[lang].name.replace(/[（(].*$/, '').trim();
    let active = problems.some(p => p.id === opts.activeProblem) ? opts.activeProblem : problems[0].id;

    const shell = el('div', 'pm-shell', '', body);
    const matrix = el('div', 'pm-matrix', '', shell);
    const detail = el('div', 'pm-detail', '', shell);
    detail.setAttribute('aria-live', 'polite');

    const cards = new Map();
    for (const group of timeline.problemGroups) {
      const section = el('section', 'pm-group' + (group.consistency ? ' is-consistency' : ''), '', matrix);
      const head = el('h3', 'pm-group-title', group[lang], section);
      head.id = 'pm-group-' + group.id;
      section.setAttribute('aria-labelledby', head.id);
      const grid = el('div', 'pm-grid', '', section);
      for (const p of problems.filter(item => item.group === group.id)) {
        const origins = timeline.nodes.filter(n => n.problem === p.id && n.role === 'origin').length;
        const pages = slides.filter(s => s.problem === p.id).length;
        const card = el('button', 'pm-card', '', grid);
        card.type = 'button';
        card.dataset.problem = p.id;
        card.style.setProperty('--tone', 'var(--lane-' + p.lane + ')');
        const top = el('span', 'pm-card-top', '', card);
        el('span', '', pad(problems.indexOf(p) + 1), top);
        el('span', '', p.posedYear, top);
        el('span', 'pm-card-title', p[lang].short, card);
        el('span', 'pm-card-meta', origins + t(' 个提出 · ', ' origins · ') + pages + t(' 页', ' slides'), card);
        card.addEventListener('click', () => show(p.id));
        cards.set(p.id, card);
      }
    }

    function row(label, text, extra) {
      const wrap = el('div', 'pm-row');
      el('h4', '', label, wrap);
      el('p', '', text, wrap);
      if (extra) wrap.append(extra);
      return wrap;
    }

    function show(id) {
      active = id;
      if (opts.onSelectProblem) opts.onSelectProblem(id);
      cards.forEach((card, key) => card.setAttribute('aria-pressed', String(key === id)));
      const p = problems.find(item => item.id === id);
      const copy = p[lang];
      detail.replaceChildren();
      detail.style.setProperty('--tone', 'var(--lane-' + p.lane + ')');
      const meta = el('div', 'pm-detail-meta', '', detail);
      el('span', '', pad(problems.indexOf(p) + 1) + ' · ' + p.posedYear + t(' 提出', ' posed'), meta);
      if (p.consistency) el('span', 'pm-pill', t('多图一致性', 'Consistency'), meta);
      el('h3', 'pm-detail-title', copy.short, detail);
      el('p', 'pm-question', copy.question, detail);

      const origins = el('p', 'pm-origins');
      timeline.nodes.filter(n => n.problem === p.id && n.role === 'origin').forEach(n => {
        el('span', '', n.year + ' ' + plainName(n), origins);
      });
      detail.append(row(t('提出时间点', 'When it was posed'), copy.posed, origins));
      detail.append(row(t('后续优化', 'What came next'), copy.evolution));

      const callout = el('div', 'pm-callout', '', detail);
      el('strong', '', p.consistency
        ? t('多图一致性 · 不变性与等变性', 'Multi-view consistency · invariance & equivariance')
        : t('向后衔接', 'Leads to'), callout);
      el('span', '', copy.consistencyNote || copy.bridge, callout);

      const related = slides.map((s, index) => ({s, index})).filter(item => item.s.problem === p.id);
      const pages = el('div', 'pm-slides', '', detail);
      el('span', '', t('本课件相关页', 'In this deck'), pages);
      for (const {s, index} of related) {
        const chip = el('button', 'pm-slide-chip', 'P' + pad(index + 1), pages);
        chip.type = 'button';
        chip.title = s[lang].title;
        chip.setAttribute('aria-label', 'P' + pad(index + 1) + ' · ' + s[lang].title);
        chip.addEventListener('click', () => opts.onGoSlide(index));
      }

      const total = timeline.nodes.filter(n => n.problem === p.id).length;
      const actions = el('div', 'pm-actions', '', detail);
      const lineage = el('button', 'ctrl-btn', t('在技术谱系查看 →', 'Highlight in lineage →'), actions);
      lineage.type = 'button';
      lineage.addEventListener('click', () => opts.onOpenLineage(p.id));
      const filter = el('button', 'ctrl-btn', t('在年表筛选（', 'Filter timeline (') + total + t('）→', ') →'), actions);
      filter.type = 'button';
      filter.addEventListener('click', () => opts.onOpenTimeline(p.id));
    }

    show(active);
    return {select: show};
  }

  window.AI_ART_PROBLEMS = {mount};
})();
