'use strict';

// The same view renders the Chinese HTML at build time and both languages in the browser.
(function () {
  const DATA = window.PEBBLE_2027_DATA;
  if (!DATA) return;
  const days = [11, 12, 13, 14, 15];
  const events = [...DATA.confirmedEvents, DATA.pavilion].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const sourceById = id => DATA.sources.find(source => source.id === id);
  const moduleById = id => DATA.modules.find(section => section.id === id);
  const money = amount => '$' + amount.toLocaleString('en-US');
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');

  function render(lang) {
    const zh = lang === 'zh';
    const t = value => escape(value[lang]);
    const label = key => t(DATA.labels[key]);
    const dayName = day => (zh ? ['周三', '周四', '周五', '周六', '周日'] : ['Wed', 'Thu', 'Fri', 'Sat', 'Sun'])[day - 11];
    const link = (id, text, className = '') => {
      const source = sourceById(id);
      return `<a${className ? ` class="${className}"` : ''} href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${text || t(source.label)} <span aria-hidden="true">↗</span></a>`;
    };
    const sources = ids => `<div class="refs" role="group" aria-label="${label('moduleSources')}">${ids.map(id => link(id)).join('')}</div>`;
    const dateRange = event => {
      const first = Number(event.startDate.slice(-2));
      const last = Number(event.endDate.slice(-2));
      const range = first === last ? first : `${first}–${last}`;
      return zh ? `8 月 ${range} 日` : `Aug ${range}`;
    };
    const daySlot = (event, day) => {
      const slot = event.slots[day];
      if (slot === undefined) return `<span class="slot blank" data-date="${day}" aria-hidden="true"></span>`;
      const pending = zh ? '时段待定' : 'Time TBD';
      return `<span class="slot${!slot || slot.time.includes('/') ? ' tentative' : ''}" data-date="${day}">
        <span class="sr-only">${label('dayLink')} ${day} </span>
        <b>${slot ? escape(slot.time) : pending}</b>${slot ? `<small>${t(slot.caption)}</small>` : ''}</span>`;
    };
    const scheduleRow = event => `
        <details class="event-row" data-event="${event.id}" id="event-${event.id}">
          <summary>
            <span class="event-name"><strong>${t(event.title)}</strong><small>${t(event.location)}</small></span>
            <span class="event-access"><time datetime="${event.startDate}">${dateRange(event)}</time><small>${t(event.access)}</small></span>
            ${days.map(day => daySlot(event, day)).join('')}
          </summary>
          <div class="event-detail">
            <p>${t(event.details)}</p>
            <ul class="slot-list">${Object.keys(event.slots).map(day => `<li>${dayName(day)} ${daySlot(event, day)}</li>`).join('')}</ul>
            ${sources(event.sourceIds)}
          </div>
        </details>`;
    const rates = items => items.map(item => `
          <li>${link(item.sourceId, t(item.title))}<strong>${money(item.usd)}</strong>
            <span>${item.increase ? `<b>${label('priceChange')} ${money(item.increase.usd)}</b> · ` : ''}${t(item.note)}</span>
          </li>`).join('');
    const notes = section => `
        <ul class="facts">${section.facts.map(fact => `<li>${t(fact.text)}</li>`).join('')}</ul>
        <p class="needs"><strong>${label('moduleNeeds')}</strong> ${section.needs.map(t).join(' ')}</p>
        ${sources(section.sourceIds)}`;
    const calendar = moduleById('calendar');
    const tickets = moduleById('tickets');
    const [ga, youth] = DATA.tickets;
    return `
  <header class="hero">
    <div>
      <p class="kicker">76th · Concours d’Elegance</p>
      <h1>${label('heroTitle')} <em>${DATA.year}</em></h1>
      <h2>${label('heroDate')}</h2>
      <p class="venue">${label('heroVenue')}</p>
      <p class="hours">${label('heroHours')}</p>
    </div>
    <aside class="admission" aria-label="${label('heroTickets')}">
      <p class="kicker">${label('heroTickets')} · USD<time datetime="${DATA.factsCheckedOn}">${label('checkedLabel')} ${DATA.factsCheckedOn}</time></p>
      <dl>
        <div><dt>${label('heroGA')}</dt><dd>${money(ga.usd)}</dd></div>
        <div><dt>${label('heroYouth')}</dt><dd>${money(youth.usd)}</dd></div>
      </dl>
      <p>${label('heroFineprint').replace('{price}', money(ga.increase.usd))} ${label('heroChildren')}</p>
      <div class="actions">${link('official-tickets', label('heroPrimary'), 'button')}<a href="#module-tickets">${label('heroSecondary')} ↓</a></div>
    </aside>
  </header>
  <section id="status">
    <details id="module-calendar" data-module-id="calendar" class="module-card featured" open>
      <summary><span class="index">01</span><h2>${label('calendarTitle')}</h2><span>${label('calendarIntro')}</span></summary>
      <div class="module-detail">
        <div class="filter" role="group" aria-label="${label('calendarFilter')}">
          <div class="filter-intro"><button type="button" disabled data-day="all" aria-pressed="true">${label('allDays')}</button>
            <span role="status" id="result-count">${events.length} ${label('eventUnit')}</span>
          </div>
          ${days.map(day => `<button type="button" disabled id="day-${day}" data-day="${day}" aria-pressed="false"><b>${day}</b><small>${dayName(day)}</small></button>`).join('')}
        </div>
        <div class="event-list">${events.map(scheduleRow).join('')}
        </div>
        <div class="footnotes">
          <p>${t(calendar.summary)} ${t(calendar.needs[0])}</p>${sources(calendar.sourceIds)}
        </div>
      </div>
    </details>
    <details id="module-tickets" data-module-id="tickets" class="module-card featured" open>
      <summary><span class="index">02</span><h2>${t(tickets.title)}</h2><span>${t(tickets.summary)}</span></summary>
      <div class="module-detail">
        <div class="rate-columns">
          <div>
            <h3>${label('prices')} <small>USD</small></h3>
            <ul class="rates">${rates(DATA.tickets)}</ul>
          </div>
          <div>
            <h3>${label('auctionRates')} <small>USD</small></h3>
            <ul class="rates auction">${rates(DATA.auctionTickets)}</ul>
            <h3 class="access-heading">${label('admissionRules')}</h3>
${notes(tickets)}
          </div>
        </div>
        <p class="price-note">${label('priceIntro')}</p>
      </div>
    </details>
  </section>
  <section id="framework">
    <div class="heading"><span class="index">03</span><h2>${label('frameworkTitle')}</h2><p>${label('frameworkIntro')}</p></div>
    <ol class="features">
      ${DATA.featured.map(group => `<li><span class="code">${group.codes.join(' / ')}</span><h3>${t(group.title)}</h3><p>${t(group.note)}</p></li>`).join('\n      ')}
    </ol>
    <details id="class-list">
      <summary>${label('allClasses')}</summary>
      <dl>${DATA.classes.map(([code, title]) => `<div><dt class="code">${code}</dt><dd>${t(title)}</dd></div>`).join('')}</dl>
    </details>
    ${sources(DATA.classSourceIds)}
  </section>
  <section id="visit">
    <div class="heading"><span class="index">04</span><h2>${label('visitTitle')}</h2><p>${label('visitIntro')}</p></div>
    ${DATA.modules.slice(2).map(section => `<details class="module-card practical" id="module-${section.id}" data-module-id="${section.id}">
      <summary><span class="code">${section.icon}</span><h3>${t(section.title)}</h3><span>${t(section.summary)}</span></summary>
      <div class="module-detail">${notes(section)}</div>
    </details>`).join('\n    ')}
  </section>
  <section id="watchlist">
    <div class="heading"><span class="index">05</span><h2>${label('watchTitle')}</h2><p>${t(DATA.provenance.note)}</p></div>
    <ul id="source-watchlist">
      ${DATA.sources.filter(source => source.watchlist).map(source => `<li>${link(source.id)}${source.role === 'watchpoint' ? `<small>${label('sourceWatchpoint')}</small>` : ''}</li>`).join('\n      ')}
    </ul>
  </section>
  <section id="archive">
    <h2>${label('archiveTitle')}</h2><p>${label('archiveBody')}</p><a href="${DATA.archive.href}">${t(DATA.archive.label)} →</a>
  </section>
  `;
  }

  if (typeof document === 'undefined') {
    module.exports = { render };
    return;
  }

  const LANG_KEY = 'qrost-pebble-guide-lang';
  const THEME_KEY = 'qrost-pebble-guide-theme';
  const state = {
    lang: (readStored(LANG_KEY) || readStored('qrost-pebble-2026-lang') || readStored('qrost-home-lang')) === 'en' ? 'en' : 'zh',
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    day: 'all'
  };

  function readStored(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  function writeStored(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }

  function pick(value) {
    return value[state.lang];
  }

  function setMeta(selector, value) {
    const node = document.querySelector(selector);
    if (node) node.setAttribute('content', value);
  }

  function filterDay(day) {
    state.day = day;
    const calendar = document.getElementById('module-calendar');
    calendar.classList.toggle('filtered', day !== 'all');
    calendar.querySelectorAll('button[data-day]').forEach(button => {
      button.disabled = false;
      button.setAttribute('aria-pressed', String(button.dataset.day === day));
    });
    const visible = events.filter(event => day === 'all' || Object.hasOwn(event.slots, day));
    if (day !== 'all') {
      const start = event => event.slots[day]?.time.slice(0, 5) || '99:99';
      visible.sort((a, b) => start(a).localeCompare(start(b)));
    }
    const list = calendar.querySelector('.event-list');
    list.querySelectorAll('[data-event]').forEach(row => {
      row.hidden = !visible.some(event => event.id === row.dataset.event);
      row.querySelectorAll('summary [data-date]').forEach(slot => {
        slot.classList.toggle('selected', slot.dataset.date === day);
      });
    });
    // Reorder the actual elements so keyboard traversal follows the displayed times.
    visible.forEach(event => list.append(document.getElementById('event-' + event.id)));
    document.getElementById('result-count').textContent = visible.length + ' ' + pick(DATA.labels.eventUnit);
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = pick(DATA.meta.title);
    setMeta('meta[name="description"]', pick(DATA.meta.description));
    setMeta('meta[property="og:title"]', pick(DATA.meta.title));
    setMeta('meta[property="og:description"]', pick(DATA.meta.description));
    setMeta('meta[property="og:image:alt"]', pick(DATA.meta.imageAlt));
    setMeta('meta[name="twitter:title"]', pick(DATA.meta.title));
    setMeta('meta[name="twitter:description"]', pick(DATA.meta.description));

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const value = DATA.labels[node.dataset.i18n];
      if (value) node.textContent = pick(value);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
      const value = DATA.labels[node.dataset.i18nAria];
      if (value) node.setAttribute('aria-label', pick(value));
    });

    const langButton = document.getElementById('lang-toggle');
    if (langButton) {
      langButton.textContent = state.lang === 'zh' ? 'EN' : '中';
      langButton.setAttribute('aria-label', pick(DATA.labels.langToggle));
      langButton.title = pick(DATA.labels.langToggle);
    }
    const home = document.querySelector('.wordmark');
    if (home) home.setAttribute('aria-label', pick(DATA.labels.home));
    const backTop = document.getElementById('back-to-top');
    if (backTop) {
      backTop.setAttribute('aria-label', pick(DATA.labels.navBackTop));
      backTop.title = pick(DATA.labels.navBackTop);
    }

    const main = document.getElementById('main');
    if (main.dataset.lang !== state.lang) {
      const open = new Set([...main.querySelectorAll('details[open]')].map(detail => detail.id));
      main.innerHTML = render(state.lang);
      main.dataset.lang = state.lang;
      main.querySelectorAll('details').forEach(detail => { detail.open = open.has(detail.id); });
    }
    filterDay(state.day);
    updateThemeButton();
    updateNavButton();
  }

  function updateThemeButton() {
    const button = document.getElementById('theme-toggle');
    if (!button) return;
    const label = state.theme === 'dark' ? pick(DATA.labels.themeLight) : pick(DATA.labels.themeDark);
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    writeStored(THEME_KEY, state.theme);
    updateThemeButton();
  }

  function navElements() {
    return {
      toggle: document.getElementById('section-nav-toggle'),
      links: document.getElementById('primary-nav-links')
    };
  }

  function updateNavButton() {
    const { toggle, links } = navElements();
    if (!toggle || !links) return;
    const expanded = links.classList.contains('is-open');
    const label = expanded ? pick(DATA.labels.navMenuClose) : pick(DATA.labels.navMenuOpen);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  function closeSectionNav({ returnFocus = false } = {}) {
    const { toggle, links } = navElements();
    if (!toggle || !links) return;
    links.classList.remove('is-open');
    updateNavButton();
    if (returnFocus) toggle.focus();
  }

  function revealHashTarget(hash, focus = false) {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch (_) { return; }
    // Resolve bookmarks to the previous planning page after moving the sections.
    if (id === 'module-grid') id = 'visit';
    if (id === 'framework-reusable' || id === 'framework-reset') id = 'framework';
    const target = document.getElementById(id);
    if (!target) return;
    if (id === 'status') document.getElementById('module-calendar').open = true;
    if (target.hasAttribute('data-day')) filterDay(target.dataset.day);
    if (target.hasAttribute('data-event') && target.hidden) filterDay('all');
    if (target.tagName === 'DETAILS') target.open = true;
    let parent = target.parentElement;
    while (parent) {
      if (parent.tagName === 'DETAILS') parent.open = true;
      parent = parent.parentElement;
    }
    if (focus) {
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
      if (!target.matches('button, a')) target.setAttribute('tabindex', '-1');
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  }

  function setupNavigation() {
    const { toggle, links } = navElements();
    if (!toggle || !links) return;
    document.documentElement.classList.add('nav-ready');
    toggle.addEventListener('click', () => {
      const nextOpen = !links.classList.contains('is-open');
      links.classList.toggle('is-open', nextOpen);
      updateNavButton();
      if (nextOpen) requestAnimationFrame(() => links.querySelector('a')?.focus());
    });
    document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        const hash = link.getAttribute('href');
        closeSectionNav();
        if (hash === window.location.hash) revealHashTarget(hash, true);
      });
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && links.classList.contains('is-open')) closeSectionNav({ returnFocus: true });
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.site-nav') && links.classList.contains('is-open')) closeSectionNav();
    });
    document.addEventListener('focusin', event => {
      if (!event.target.closest('.site-nav') && links.classList.contains('is-open')) closeSectionNav();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 850) closeSectionNav();
    });
  }

  function init() {
    document.getElementById('lang-toggle')?.addEventListener('click', () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      writeStored(LANG_KEY, state.lang);
      applyLanguage();
    });
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      setTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
    document.getElementById('main').addEventListener('click', event => {
      const day = event.target.closest('button[data-day]');
      if (day) {
        filterDay(day.dataset.day);
        // Share a day directly without scrolling the table out from under the pointer.
        const target = day.id || 'status';
        try { history.replaceState(history.state, '', '#' + target); } catch (_) {}
      }
      const link = event.target.closest('a[href^="#"]');
      if (link && link.hash === window.location.hash) revealHashTarget(link.hash, true);
    });
    applyLanguage();
    setupNavigation();
    revealHashTarget(window.location.hash, Boolean(window.location.hash));
    window.addEventListener('hashchange', () => revealHashTarget(window.location.hash, true));
  }

  init();
})();
