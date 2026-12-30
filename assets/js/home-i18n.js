/**
 * CuriousArc lab homepage — Browser language · toggle 中文 · dark mode
 * Persists lang → `qrost-home-lang`, theme → `qrost-home-theme`.
 */
(function () {
  const LANG_KEY = 'qrost-home-lang';
  const THEME_KEY = 'qrost-home-theme';

  const STR = {
    pageTitle: {
      en: 'CuriousArc Lab — notes by qrost',
      zh: 'CuriousArc 实验室 — qrost 的笔记',
    },
    metaDescription: {
      en: 'The CuriousArc lab, written and built by qrost: interactive research, data atlases, generative art, and product prototypes. Bilingual EN/中文.',
      zh: 'CuriousArc 实验室，由 qrost 写作与制作：交互研究、数据图谱、生成艺术与产品原型。中英双语。',
    },
    ogDescription: {
      en: 'The CuriousArc lab, written and built by qrost: interactive research, data atlases, generative art, and product prototypes.',
      zh: 'CuriousArc 实验室，由 qrost 写作与制作：交互研究、数据图谱、生成艺术与产品原型。',
    },
    navResearch: {
      en: "Research",
      zh: "研究",
    },
    navGenerative: {
      en: "Art",
      zh: "艺术",
    },
    navDemos: {
      en: "Demos",
      zh: "交互",
    },
    heroH1: {
      en: "I build and write.",
      zh: "我在实践中记录。",
    },
    heroLead: {
      en: "Interactive atlases, generative art and prototypes by qrost.",
      zh: "qrost 的交互图谱、生成艺术与产品原型。",
    },
    sectionResearch: {
      en: "Research & notes",
      zh: "研究与笔记",
    },
    sectionGenerative: {
      en: "Generative art",
      zh: "生成艺术",
    },
    sectionDemos: {
      en: "Interactive projects",
      zh: "交互作品",
    },
    skip: {
      en: "Skip to projects",
      zh: "跳至项目目录",
    },
    footerStudio: {
      en: "Studio site",
      zh: "工作室网站",
    },
    footerCopyright: {
      en: "© 2026 CuriousArc LLC. All rights reserved.",
      zh: "© 2026 CuriousArc LLC. 保留所有权利。",
    },
    cardArchitectureTitle: {
      en: "Architecture Lineages",
      zh: "建筑谱系",
    },
    cardArchitectureDesc: {
      en: "Explore the base catalog of 17,078 works and 11,418 people. Follow building credits, collaborations and teaching links.",
      zh: "从基础目录中的 17,078 件作品和 11,418 位人物出发，查找建筑署名、师承和合作关系。",
    },
    cardHousingTitle: {
      en: "Housing in China",
      zh: "房价与宜居度",
    },
    cardHousingDesc: {
      en: "Compare local prices, rents, climate and access to services. Track new and resale prices in 70 cities.",
      zh: "比较各地房价、租金、气候和生活配套，查看 70 城新房与二手房走势。",
    },
    cardAutoTitle: {
      en: "China’s auto cities",
      zh: "中国汽车城市",
    },
    cardAutoDesc: {
      en: "Locate 168 organizations and 128 facilities across 28 cities. Compare headquarters, plant locations and local output.",
      zh: "在 28 座城市查找 168 家机构与 128 条设施记录，比较总部、工厂与当地汽车产量。",
    },
    cardPebbleTitle: {
      en: "Pebble Beach 2027",
      zh: "Pebble Beach 2027",
    },
    cardPebbleDesc: {
      en: "Concours Sunday is August 15. Tickets are on sale. Explore the week’s calendar and featured classes.",
      zh: "8 月 15 日周日主展，门票已开售。按日期查活动、票价和特色组别。",
    },
    cardIndustrialTitle: {
      en: "Industrial software in China",
      zh: "中国工业软件",
    },
    cardIndustrialDesc: {
      en: "Compare products by task, geometry kernel and capability, from chip design to factory operations.",
      zh: "从芯片设计到工厂运营，按应用场景比较产品、几何内核与功能。",
    },
    cardPharmTitle: {
      en: "The pharmaceutical atlas",
      zh: "全球医药产业",
    },
    cardPharmDesc: {
      en: "Browse 1,916 companies and 2,582 drug records. Track approvals, market data and acquisitions.",
      zh: "检索 1,916 家企业、2,582 条药物记录，查看新药审批、市场销售与并购交易。",
    },
    cardWfoeTitle: {
      en: "Starting a company in China",
      zh: "在中国设立公司",
    },
    cardWfoeDesc: {
      en: "Compare company setup in mainland China, Hong Kong and Macao. Estimate hiring costs in 24 cities.",
      zh: "比较内地、香港和澳门的公司设立流程，估算 24 城用工成本。",
    },
    cardAbyssTitle: {
      en: "Data Abyss",
      zh: "数渊",
    },
    cardAbyssDesc: {
      en: "A field of data points drifts into clusters and plays a slow, generative lo-fi score.",
      zh: "房价、工业、医药与收容所数据化作星群，随聚散生成 lo-fi 乐声。",
    },
    cardNeonTitle: {
      en: "Neon Abyss",
      zh: "霓虹渊",
    },
    cardNeonDesc: {
      en: "A second interpretation of the same data, set to a 138 BPM trance pulse.",
      zh: "用同一组数据驱动另一片星场，跟随每分钟 138 拍的 Trance 节奏。",
    },
    cardSheltercatsTitle: {
      en: "Shelter Cats",
      zh: "收容所里的猫",
    },
    cardSheltercatsDesc: {
      en: "Browse the June 2026 shelter archive by location and coat. Follow each shelter to current listings.",
      zh: "按地点、花色和毛长浏览 2026 年 6 月的猫咪档案，到机构官网查看最新领养名单。",
    },
    cardCatMouseTitle: {
      en: "Cat & Mouse",
      zh: "猫与鼠标",
    },
    cardCatMouseDesc: {
      en: "Move the pointer to guide a cat through a four-beat gait. Change its coat or let it settle down.",
      zh: "移动指针观察猫的四足步态，给它换上不同的花色，或等它蜷起来休息。",
    },
    footerUpdated: {
      en: "Last updated 2026-12. Nothing here is financial, legal or tax advice.",
      zh: "最后更新 2026-12。本站内容不构成财务、法律或税务建议。",
    },
    langToggleAria: { en: 'Switch to 中文', zh: '切换到英文（EN）' },
    themeToggleAriaDark: { en: 'Switch to dark mode', zh: '切换深色模式' },
    themeToggleAriaLight: { en: 'Switch to light mode', zh: '切换浅色模式' },
    themeToggleTitleDark: { en: 'Dark mode', zh: '深色模式' },
    themeToggleTitleLight: { en: 'Light mode', zh: '浅色模式' },
  };

  // Default to the visitor's browser language; an explicit stored choice below
  // always wins. Without this, Chinese visitors land on an English homepage
  // while every demo they open defaults to Chinese.
  let lang = typeof navigator !== 'undefined' && typeof navigator.language === 'string' &&
    navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  let themeOverride = null;
  const systemTheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function t(key) {
    const bag = STR[key];
    return bag ? bag[lang] : key;
  }

  function applyTheme() {
    const dark = themeOverride === null ? Boolean(systemTheme && systemTheme.matches) : themeOverride === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.setAttribute('aria-label', t(dark ? 'themeToggleAriaLight' : 'themeToggleAriaDark'));
    btn.setAttribute('title', t(dark ? 'themeToggleTitleLight' : 'themeToggleTitleDark'));
  }

  function apply() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(el => {
      el.setAttribute('content', document.title);
    });
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('metaDescription'));
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', t('ogDescription'));
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', t('ogDescription'));

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (STR[key]) el.textContent = t(key);
    });
    const btn = document.getElementById('lang-toggle');
    if (btn) {
      btn.textContent = lang === 'en' ? '中' : 'EN';
      btn.setAttribute('aria-label', t('langToggleAria'));
      btn.setAttribute('title', lang === 'en' ? '中文' : 'English');
    }
    applyTheme();
  }

  function setLang(next) {
    lang = next === 'zh' ? 'zh' : 'en';
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    apply();
  }

  function toggleLang() { setLang(lang === 'en' ? 'zh' : 'en'); }

  function toggleTheme() {
    themeOverride = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, themeOverride); } catch (_) {}
    applyTheme();
  }

  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'en' || stored === 'zh') lang = stored;
  } catch (_) {}
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') themeOverride = stored;
  } catch (_) {}

  document.addEventListener('DOMContentLoaded', () => {
    apply();
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.addEventListener('click', toggleLang);
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    const onSystemChange = () => {
      if (themeOverride === null) applyTheme();
    };
    if (systemTheme?.addEventListener) systemTheme.addEventListener('change', onSystemChange);
    else if (systemTheme?.addListener) systemTheme.addListener(onSystemChange);
  });
})();
