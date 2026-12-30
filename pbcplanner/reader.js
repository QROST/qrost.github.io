// No saved choice is written by the support documents. A direct link
// (including the original #english and #chinese anchors) always takes priority.
(() => {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const saved = key => {
    try { return localStorage.getItem('qrost-home-' + key); } catch (_) { return null; }
  };
  const query = new URLSearchParams(location.search);
  const preferred = query.get('lang') || saved('lang');
  const initial = preferred === 'en' || preferred === 'zh'
    ? preferred : /^zh\b/i.test(navigator.language) ? 'zh' : 'en';
  const stored = query.get('theme') || saved('theme');
  if (stored === 'dark' || stored === 'light') root.dataset.theme = stored;
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : dark.matches;
  const fragment = () => location.hash.slice(1);

  function choose() {
    const id = fragment();
    const lang = /^(chinese|zh-)/.test(id) ? 'zh' : /^(english|en-)/.test(id) ? 'en' :
      (id && root.dataset.reader) || initial;
    root.dataset.reader = lang;
    root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  }
  choose();

  document.addEventListener('DOMContentLoaded', () => {
    const theme = document.getElementById('theme');
    const syncTheme = () => {
      for (const link of document.querySelectorAll('a[data-doc]')) {
        const params = new URLSearchParams({ lang: link.dataset.ui });
        if (root.dataset.theme) params.set('theme', root.dataset.theme);
        link.search = params;
        link.hash = '';
      }
      theme.setAttribute('aria-pressed', String(isDark()));
      theme.setAttribute('aria-label', root.dataset.reader === 'zh' ? '深色模式' : 'Dark mode');
    };
    theme.hidden = false;
    theme.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      syncTheme();
    });
    if (dark.addEventListener) dark.addEventListener('change', syncTheme);

    function alignLanguageLink(link) {
      const id = fragment();
      const topic = id.replace(/^(en|zh)-/, link.dataset.language + '-');
      const hash = /^(en|zh)-/.test(id) && document.getElementById(topic)
        ? topic : link.dataset.language === 'zh' ? 'chinese' : 'english';
      if (link.hash !== '#' + hash) link.hash = hash;
    }
    const languages = document.querySelectorAll('[data-language]');
    for (const link of languages) {
      // A second keyboard activation can precede the previous hashchange.
      link.addEventListener('click', () => alignLanguageLink(link));
    }

    function update(event) {
      choose();
      syncTheme();
      const id = fragment();
      const lang = root.dataset.reader;
      for (const link of languages) {
        const selected = link.dataset.language === lang;
        if (selected) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
        alignLanguageLink(link);
      }
      for (const link of document.querySelectorAll('.contents a')) {
        if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      // The target can have been hidden by the previous language selection.
      if (event && (id === 'english' || id === 'chinese')) {
        // Keep the support address or policy date visible when changing languages.
        window.scrollTo(0, 0);
      } else if (/^(en-|zh-|english|chinese)/.test(id)) {
        const target = document.getElementById(id);
        if (!target) return;
        if (event && target.classList.contains('topic')) target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
      }
    }
    const compact = window.matchMedia('(max-width: 52rem)');
    const indexMenus = document.querySelectorAll('.contents details');
    const setMenus = () => {
      for (const menu of indexMenus) menu.open = !compact.matches;
    };
    if (compact.addEventListener) compact.addEventListener('change', setMenus);
    else compact.addListener(setMenus);
    setMenus();
    window.addEventListener('hashchange', update);
    update();
  });
})();
