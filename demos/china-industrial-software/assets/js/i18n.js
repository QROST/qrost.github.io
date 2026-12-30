/**
 * China Industrial Software Survey — zh/en.
 * Persists to localStorage key `industrial-software-lang`.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'industrial-software-lang';
  let lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  let onChangeCb = null;

  const LABELS = {
    zh: {
      langToggle: 'EN',
      langToggleAria: '切换中文 / English',
      skipLink: '跳到内容',
      navOverview: '概览',
      catalogLink: '打开目录 ↘',
      revenueTitle: '软件产品收入',
      recentTitle: '产品更新',
      seeTimeline: '全部进展 ↘',
      includeLeads: '显示待核线索',
      matrixRecordedOnly: '只看逐项记录',
      matrixRecorded: '逐项记录',
      matrixDocumented: '附功能来源',
      matrixInferred: '规则推断',
      capInference: '按品类和关键词推断，尚未逐项验证。',
      capRecorded: '根据条目记录整理，尚未附逐项来源。空白项表示尚未记录。',
      capDocumented: '下列来源说明了已标注的功能。不同版本或选配模块可能有差异。空白项表示尚未记录。',
      capCompareNote: '比较包含规则推断，实际差异需核对产品版本。',
      nothingFound: '没有匹配项，可更换筛选条件。',
      marketOffline: '统计暂未载入，产品目录仍可使用。',
      catalogAsOf: '目录资料',
      navTaxonomy: '品类',
      navKernels: '几何内核',
      navCatalog: '产品列表',
      navMatrix: '能力矩阵',
      navCompare: '对比',
      navTimeline: '产品与政策',
      navMethodology: '方法论',
      heroH1: '中国工业软件图谱',
      heroLead: '按产品、几何内核和工程任务查找设计与制造工具。',
      heroDataAsOf: '产品目录 2026.06',
      heroLastReviewed: '专题更新 2026.12',
      methodologySummary: '资料来源与方法',
      heroMethodLink: '资料口径 ↘',
      secOverview: '产品分布',
      secOverviewDesc: '选一个来源或品类，查看对应产品。开源项目单列。',
      secTaxonomy: '工程任务与品类',
      secTaxonomyDesc: '扇区大小表示收录数量。选择业务域或品类进入目录。',
      sunburstReset: '重置',
      sunburstHint: '点击扇区筛选；点击空白或重置恢复全部',
      secKernels: '几何内核',
      secKernelsDesc: '选择内核查看开发者、授权方式和采用它的产品。',
      secCatalog: '产品列表',
      secCatalogDesc: '选择产品查看详情。复制详情页地址即可分享，最多可同时对比四款产品。',
      secMatrix: '能力矩阵',
      secMatrixDesc: '附功能来源的条目可在产品详情中查阅原厂或项目说明。其余条目区分逐项记录和品类、关键词推断。',
      matrixLegendFull: '匹配',
      matrixLegendPartial: '部分匹配',
      matrixLegendNone: '未记录或无关',
      secTimeline: '产品进展与政策',
      secTimelineDesc: '默认显示附具体依据的记录。展开条目查看厂商披露、案例、年报与媒体报道。',
      secPolicies: '政策与行业数据',
      secPoliciesDesc: '区分政策目标、已公布统计与研究机构预测。时间条连接发布日与目标期限。',
      policyFootnotes: '宏观政策背景（无单一 KPI）',
      policyFilterType: '类型筛选',
      policyNodesUnit: '个节点',
      policyMetric: '指标',
      policyTarget: '目标或预测',
      policyActual: '公开记录',
      policySource: '来源',
      policyDirection: '政策方向',
      policyInitiatives: '重点举措',
      policyFocus: '聚焦领域',
      policyImplications: '对工业软件的意义',
      policyRelated: '关联政策',
      policySources: '信息来源',
      policyConf: '可信度',
      policyConf_high: '高',
      policyConf_medium: '中',
      policyConf_low: '低',
      policyGanttStart: '发布',
      policyGanttOngoing: '无明确期限',
      policyGanttHint: '点击标题或时间条查看原文。',
      timelineFlowHint: '按日期从近到远排列',
      milestoneFilter: '品类筛选',
      milestoneShowing: '显示',
      milestoneCards: '条里程碑',
      milestoneBefore: '工程问题',
      milestoneAchieve: '记录内容',
      milestoneStill: '适用范围',
      milestoneProducts: '关联产品',
      milestoneIncumbent: '对照产品',
      milestoneConfidence: '置信度',
      milestoneLinked: '关联里程碑',
      taxonomyChartUnavailable: '交互圆图暂不可用，仍可用下方分类索引。',
      kpiProducts: '全部产品',
      kpiDomestic: '国产',
      kpiCategories: '产品品类',
      filterAll: '全部',
      filterAllOrigin: '全部来源',
      filterAllCategory: '全部品类',
      filterAllKernel: '全部内核',
      filterAllPolicyType: '全部类型',
      clearFilters: '清除筛选',
      noFilterMatch: '没有匹配项',
      catalogRowsUnit: '款产品',
      kernelsUnit: '个内核',
      matrixRowsUnit: '款产品',
      matrixSortCapTitle: '点击排序，匹配项排在前面',
      matrixSortCoverageTitle: '全表匹配和部分匹配的项数，点击排序',
      l1Rd: '研发设计',
      l1Mfg: '生产制造',
      l1Biz: '经营管理',
      l1Ops: '运维服务',
      searchPlaceholder: '搜索产品 / 厂商…',
      colName: '产品',
      colVendor: '厂商',
      colCategory: '品类',
      colOrigin: '来源',
      colMaturity: '成熟度',
      colLocDepth: '替代深度',
      colKernelName: '内核',
      colKernelOwner: '所有者',
      colKernelOrigin: '来源',
      colKernelDomestic: '国产产品',
      colKernelSubstitution: '替代状态',
      kernelOriginDomestic: '国产',
      kernelOriginInternational: '国际',
      kernelOriginOSS: '开源',
      kernelCapabilities: '能力',
      kernelSubstitution: '国产替代',
      kernelCatalogProducts: '目录产品',
      kernelIntlProducts: '国际采用',
      kernelChineseAdoption: '国内采用',
      kernelDomesticAlts: '国产备选',
      filterByKernel: '筛选目录',
      addCompare: '加入对比',
      removeCompare: '移除',
      closeModal: '关闭',
      originDomestic: '国产',
      originInternational: '国际',
      originJV: '合资',
      originOSS: '开源',
      maturityExperimental: '试验',
      maturityMid: '成熟',
      maturityHigh: '主流',
      maturityCritical: '关键',
      locNone: '无',
      locPilot: '试点',
      locPartial: '部分',
      locCore: '核心',
      pricingFree: '免费',
      pricingLow: '低价位',
      pricingMid: '中价位',
      pricingHigh: '高价位',
      pricingQuote: '询价',
      pricingUnknown: '未知',
      comparePricing: '定价方式 / 档位',
      footerBuilt: '数据版本',
      footerDisclaimer: '© 2026 CuriousArc LLC. 供研究参考，采购前请向供应商确认。',
      methodDisclaimerTitle: '免责声明',
      methodDisclaimerBody: '<p>本页汇编<strong class="font-medium text-slate-700">可追溯的公开信息</strong>，用于横向了解中国工业软件的可得性、成熟度与替代空间。</p><p><strong class="font-medium text-slate-700">不构成</strong>投资、采购、招投标或技术选型建议；具体项目须结合合规要求、POC 与厂商正式报价独立判断。</p>',
      methodDataTitle: '数据来源与范围',
      methodDataBody: '<p>产品主体档案按 2026 年 6 月的资料编制。2026 年 12 月针对收入统计、政策和近期产品版本补充核查。目录来源用于识别产品，能力、价格和成熟度需要进一步核实。</p><p>收入图使用工信部软件业运行情况中「软件产品收入」及其子项「工业软件产品收入」。每期为年初至当月的累计同比。只展示原文公布的金额，全年数据单列。</p>',
      methodTaxonomyTitle: '品类与目录如何组织',
      methodTaxonomyBody: '<p>目录按研发设计、生产制造、经营管理和基础平台分组。每款产品只按主要品类计一次。业务域、品类与来源都可独立筛选。</p><p>来源沿用目录分类，开源跨越国别，单列展示。目录分布反映样本构成。</p>',
      methodKernelTitle: '几何内核与工业软件',
      methodKernelBody: '<p>许多 CAD、BIM、CAM 产品背后嵌入<strong class="font-medium text-slate-700">几何内核</strong>（建模与几何运算引擎）——界面国产，不代表底层引擎可替代。</p><p>本页<strong class="font-medium text-slate-700">同时收录</strong>面向用户的软件产品与作为底层引擎的几何内核；「几何内核」专章列出所有者、授权方式、采用该内核的国内外产品，以及国产备选方案。</p><p>评估替代难度时，除应用层功能外，还应关注<strong class="font-medium text-slate-700">引擎依赖</strong>：换界面容易，换内核往往牵动数据格式、二次开发与生态兼容。</p>',
      methodLocalizationTitle: '国产化：广度与深度',
      methodLocalizationBody: '<p>广度关注有多少方案可用。深度关注这些方案能否承担核心设计或生产任务。两项都需要结合具体行业、软件版本和使用场景判断。</p>',
      methodLimitsTitle: '已知局限',
      methodLimitsBody: '目录收录有公开资料的产品。成熟度与替代深度是编辑判断。逐项记录仅覆盖部分产品，其余矩阵行按关键词推断。开展采购或技术选型前，需核对版本、许可和具体功能。',
      methodAiTitle: 'AI 辅助披露',
      methodAiBody: '<p>页面框架、文案初稿与数据整理过程中使用了 <strong class="font-medium text-slate-700">Cursor 等 AI 辅助工具</strong>。AI 产出不是来源；只有完成外部证据审阅的记录才保留相应证据等级，未完成者明确降为候选。</p>',
      strengths: '优势',
      limitations: '局限',
      industries: '行业',
      sources: '来源',
      tabOverview: '概览',
      tabCapabilities: '能力详情',
      tabGaps: '差异',
      tabCompetitors: '竞品对标',
      tabMilestones: '产品进展',
      gapShortfall: '待核对的能力',
      gapShortfallHint: '同类产品中有匹配记录，本条目未记录或仅部分匹配。',
      gapLead: '较少出现的匹配项',
      gapLeadHint: '本条目匹配，同类产品中匹配较少。',
      compDirect: '直接对标 (国际)',
      compDomestic: '同品类国内竞品',
      compIntl: '同品类其他国际竞品',
      compNone: '暂无相关产品记录',
      capStatusFull: '匹配',
      capStatusPartial: '部分匹配',
      capStatusNone: '未记录',
      kernelLabel: '底层的几何内核',
      compareSelect: '从目录选择或搜索添加产品…',
      compareClear: '清空对比',
      compareOpenCta: '产品对比',
      compareModalTitle: '产品对比',
      compareModalDesc: '选择 2–4 款产品，逐项并排查看来源记录的字段。定价仅显示记录的方式或档位；询价和未知均不评分。可从目录「加入对比」或下方选择添加。',
      compareFab: '产品对比 ({n})',
      compareNeedTwo: '再选 1 款即可对比（最多 4 款）',
      compareTable: '字段对比',
      dimFunction: '功能',
      dimEcosystem: '生态',
      dimMaturity: '成熟度',
      dimLocalization: '国产化',
      dimPrice: '性价比',
    },
    en: {
      langToggle: '中文',
      langToggleAria: 'Switch Chinese / English',
      skipLink: 'Skip to content',
      navOverview: 'Overview',
      catalogLink: 'Catalog ↘',
      revenueTitle: 'Product revenue',
      recentTitle: 'Release notes',
      seeTimeline: 'Timeline ↘',
      includeLeads: 'Include leads',
      matrixRecordedOnly: 'Recorded entries only',
      matrixRecorded: 'Recorded',
      matrixDocumented: 'Documented',
      matrixInferred: 'Inferred',
      capInference: 'Estimated from category and keywords. Individual features require confirmation.',
      capRecorded: 'Catalog entries without feature-specific references. Gaps indicate missing records.',
      capDocumented: 'The references below cover the marked features. Editions and optional modules vary. Gaps indicate missing records.',
      capCompareNote: 'Comparison includes inferred features. Check against the relevant product versions.',
      nothingFound: 'No matching entries. Try another filter.',
      marketOffline: 'Revenue data could not load. The catalog remains available.',
      catalogAsOf: 'Catalog review',
      navTaxonomy: 'Taxonomy',
      navKernels: 'Kernels',
      navCatalog: 'Catalog',
      navMatrix: 'Matrix',
      navCompare: 'Compare',
      navTimeline: 'Timeline',
      navMethodology: 'Methodology',
      heroH1: 'Industrial software in China',
      heroLead: 'Explore design and manufacturing tools by product, geometry kernel and engineering task.',
      heroDataAsOf: 'Catalog 2026.06',
      heroLastReviewed: 'Research 2026.12',
      methodologySummary: 'Sources and methods',
      heroMethodLink: 'Methods ↘',
      secOverview: 'Catalog coverage',
      secOverviewDesc: 'Choose an origin or category to browse products. Open source has its own group.',
      secTaxonomy: 'Workflows and categories',
      secTaxonomyDesc: 'Browse the catalog by workflow and category. Areas show product counts.',
      sunburstReset: 'Reset',
      sunburstHint: 'Click a sector to filter; click empty area or Reset to show all',
      secKernels: 'Geometry kernels',
      secKernelsDesc: 'Select a kernel to see its developer, licensing and associated software.',
      secCatalog: 'Product catalog',
      secCatalogDesc: 'Open a product for a shareable link or compare up to four products.',
      secMatrix: 'Capability Matrix',
      secMatrixDesc: 'Documented rows link to product or project specifications in the detail view. Other rows distinguish catalog records from category and keyword estimates.',
      matrixLegendFull: 'Match',
      matrixLegendPartial: 'Partial',
      matrixLegendNone: 'No match or unknown',
      secTimeline: 'Product and policy timeline',
      secTimelineDesc: 'Open an entry for vendor disclosures, case studies, reports and coverage. Unreviewed leads are hidden by default.',
      secPolicies: 'Policy and industry data',
      secPoliciesDesc: 'Entries distinguish policy targets, reported figures and research forecasts. Bars run from publication to the target date.',
      policyFootnotes: 'Macro policy context (no single KPI)',
      policyFilterType: 'Type',
      policyNodesUnit: 'nodes',
      policyMetric: 'Metric',
      policyTarget: 'Target or forecast',
      policyActual: 'Reported',
      policySource: 'Source',
      policyDirection: 'Policy direction',
      policyInitiatives: 'Key initiatives',
      policyFocus: 'Focus areas',
      policyImplications: 'What it means for industrial software',
      policyRelated: 'Related policies',
      policySources: 'Sources',
      policyConf: 'Confidence',
      policyConf_high: 'high',
      policyConf_medium: 'medium',
      policyConf_low: 'low',
      policyGanttStart: 'Published',
      policyGanttOngoing: 'No deadline given',
      policyGanttHint: 'Select a title or bar for a link to the source.',
      timelineFlowHint: 'Most recent first',
      milestoneFilter: 'Category',
      milestoneShowing: 'Showing',
      milestoneCards: 'milestones',
      milestoneBefore: 'Context',
      milestoneAchieve: 'Reported change',
      milestoneStill: 'Scope',
      milestoneProducts: 'Products',
      milestoneIncumbent: 'Compared with',
      milestoneConfidence: 'Confidence',
      milestoneLinked: 'Linked milestones',
      taxonomyChartUnavailable: 'The radial chart is unavailable. Use the category index below.',
      kpiProducts: 'All products',
      kpiDomestic: 'Domestic',
      kpiCategories: 'Categories',
      filterAll: 'All',
      filterAllOrigin: 'All origins',
      filterAllCategory: 'All categories',
      filterAllKernel: 'All kernels',
      filterAllPolicyType: 'All types',
      clearFilters: 'Clear filters',
      noFilterMatch: 'No matches',
      catalogRowsUnit: 'products',
      kernelsUnit: 'kernels',
      matrixRowsUnit: 'products',
      matrixSortCapTitle: 'Sort by match',
      matrixSortCoverageTitle: 'Sort by full and partial matches across all capabilities',
      l1Rd: 'R&D / design',
      l1Mfg: 'Manufacturing',
      l1Biz: 'Business ops',
      l1Ops: 'Ops & services',
      searchPlaceholder: 'Search product / vendor…',
      colName: 'Product',
      colVendor: 'Vendor',
      colCategory: 'Category',
      colOrigin: 'Origin',
      colMaturity: 'Maturity',
      colLocDepth: 'Loc. depth',
      colKernelName: 'Kernel',
      colKernelOwner: 'Owner',
      colKernelOrigin: 'Origin',
      colKernelDomestic: 'Domestic products',
      colKernelSubstitution: 'Substitution',
      kernelOriginDomestic: 'Domestic',
      kernelOriginInternational: 'International',
      kernelOriginOSS: 'Open source',
      kernelCapabilities: 'Capabilities',
      kernelSubstitution: 'Substitution (China)',
      kernelCatalogProducts: 'Catalog products',
      kernelIntlProducts: 'International adopters',
      kernelChineseAdoption: 'China adoption',
      kernelDomesticAlts: 'Domestic alternatives',
      filterByKernel: 'Filter catalog',
      addCompare: 'Add to compare',
      removeCompare: 'Remove',
      closeModal: 'Close',
      originDomestic: 'Domestic',
      originInternational: 'International',
      originJV: 'Joint venture',
      originOSS: 'Open source',
      maturityExperimental: 'Experimental',
      maturityMid: 'Mid',
      maturityHigh: 'High',
      maturityCritical: 'Mission-critical',
      locNone: 'None',
      locPilot: 'Pilot',
      locPartial: 'Partial',
      locCore: 'Core',
      pricingFree: 'Free',
      pricingLow: 'Low',
      pricingMid: 'Mid',
      pricingHigh: 'High',
      pricingQuote: 'Contact for quote',
      pricingUnknown: 'Unknown',
      comparePricing: 'Pricing model / tier',
      footerBuilt: 'Data version',
      footerDisclaimer: '© 2026 CuriousArc LLC. Research notes. Check requirements with suppliers before purchasing.',
      methodDisclaimerTitle: 'Disclaimer',
      methodDisclaimerBody: '<p>This page compiles <strong class="font-medium text-slate-700">traceable public information</strong> to compare availability, maturity, and substitution headroom for industrial software in China.</p><p>It is <strong class="font-medium text-slate-700">not</strong> investment, procurement, tender, or technology-selection advice. Real projects need compliance review, POCs, and vendor quotes on their own merits.</p>',
      methodDataTitle: 'Data sources & scope',
      methodDataBody: '<p>The catalog is a June 2026 snapshot. The December review covers revenue, selected policy records and recent product releases. Catalog sources establish identity. Capabilities, prices and maturity require separate checks.</p><p>The Ministry of Industry and Information Technology (MIIT) reports industrial software product revenue as a subset of software product revenue. Rates compare each year-to-date period with the corresponding period a year earlier. Amounts are shown only where published. Full-year figures appear separately.</p>',
      methodTaxonomyTitle: 'How the catalog is organized',
      methodTaxonomyBody: '<p>Each catalog entry counts once in its primary category under design, manufacturing, management or platforms. Open source spans countries and is counted separately.</p><p>The distribution represents this catalog sample. Filter by workflow, category or origin.</p>',
      methodKernelTitle: 'Geometry kernels & industrial software',
      methodKernelBody: '<p>Many CAD, BIM, and CAM products embed a <strong class="font-medium text-slate-700">geometry kernel</strong> — the modeling engine underneath the UI. A domestic-branded interface does not imply the engine is replaceable.</p><p>This survey lists <strong class="font-medium text-slate-700">both</strong> end-user products and underlying kernels. The kernels section shows owners, licensing, products that adopt each engine (domestic and international), and domestic alternatives.</p><p>Substitution is often an <strong class="font-medium text-slate-700">engine problem</strong>, not just an app swap: kernels tie into file formats, customization APIs, and ecosystem compatibility.</p>',
      methodLocalizationTitle: 'Localization: breadth vs depth',
      methodLocalizationBody: '<p>Breadth concerns the range of available alternatives. Depth concerns their use for core engineering tasks. Both depend on sector, version and operating conditions.</p>',
      methodLimitsTitle: 'Limits',
      methodLimitsBody: 'Coverage depends on public documentation. Maturity and substitution depth reflect editorial judgment. Most matrix entries use keyword estimates. Check versions, licensing and capabilities with the vendor.',
      methodAiTitle: 'AI assistance disclosure',
      methodAiBody: '<p>Page scaffolding, draft copy, and data cleanup used <strong class="font-medium text-slate-700">Cursor and similar AI assistive tools</strong>. AI output is not a source: only records reviewed against external evidence retain an evidence grade; unfinished review is explicitly downgraded to candidate.</p>',
      strengths: 'Strengths',
      limitations: 'Limitations',
      industries: 'Industries',
      sources: 'Sources',
      tabOverview: 'Overview',
      tabCapabilities: 'Capabilities',
      tabGaps: 'Differences',
      tabCompetitors: 'Competitors',
      tabMilestones: 'Milestones',
      gapShortfall: 'Check these features',
      gapShortfallHint: 'A peer matches this capability. This entry has a partial match or no record.',
      gapLead: 'Less common matches',
      gapLeadHint: 'This entry matches a feature rarely recorded among its peers.',
      compDirect: 'Direct Benchmarks',
      compDomestic: 'Domestic Peers',
      compIntl: 'International Peers',
      compNone: 'No peer records available',
      capStatusFull: 'Match',
      capStatusPartial: 'Partial',
      capStatusNone: 'Unknown',
      kernelLabel: 'Underlying Kernel',
      compareSelect: 'Pick from catalog or search…',
      compareClear: 'Clear compare',
      compareOpenCta: 'Compare',
      compareModalTitle: 'Product comparison',
      compareModalDesc: 'Pick 2–4 products to compare recorded fields side by side. Pricing shows the recorded model or tier; quotes and unknown values are unscored. Add from the catalog or selector below.',
      compareFab: 'Compare ({n})',
      compareNeedTwo: 'Pick one more to compare (max 4)',
      compareTable: 'Field compare',
      dimFunction: 'Function',
      dimEcosystem: 'Ecosystem',
      dimMaturity: 'Maturity',
      dimLocalization: 'Localization',
      dimPrice: 'Value',
    },
  };

  const ORIGIN_LABELS = {
    zh: { domestic: '国产', international: '国际', joint_venture: '合资', open_source: '开源' },
    en: { domestic: 'Domestic', international: 'International', joint_venture: 'JV', open_source: 'OSS' },
  };

  const MATURITY_LABELS = {
    zh: { experimental: '试验', mid: '成熟', high: '主流', mission_critical: '关键' },
    en: { experimental: 'Experimental', mid: 'Mid', high: 'High', mission_critical: 'Critical' },
  };

  const LOC_LABELS = {
    zh: { none: '无', pilot: '试点', partial: '部分', core: '核心' },
    en: { none: 'None', pilot: 'Pilot', partial: 'Partial', core: 'Core' },
  };

  const KERNEL_LICENSE_LABELS = {
    zh: {
      commercial: '商业授权',
      oem: 'OEM 嵌入式',
      open_source: '开源',
      proprietary_inhouse: '自研专有',
    },
    en: {
      commercial: 'Commercial',
      oem: 'OEM embedded',
      open_source: 'Open source',
      proprietary_inhouse: 'Proprietary in-house',
    },
  };

  const PRODUCT_TYPE_LABELS = {
    zh: {
      mcad: '三维 MCAD', '2d_cad': '二维 CAD', dcc_mesh: 'DCC 网格', cae_solver: 'CAE 求解',
      cam: 'CAM', eda: 'EDA', plm: 'PLM', bim: 'BIM 建模', bim_coordination: 'BIM 协同审查',
      reality_capture: '实景捕获/点云', gis: 'GIS', iiot_platform: '工业互联网平台',
      scada: 'SCADA', mes: 'MES', dcs: 'DCS', eam: 'EAM', erp: 'ERP', slicer: '切片',
      cim: '半导体 CIM', mbse: 'MBSE', cad_interop: 'CAD 互操作',
      cad_automation: 'CAD 自动化', other: '其他',
    },
    en: {
      mcad: '3D MCAD', '2d_cad': '2D CAD', dcc_mesh: 'DCC mesh', cae_solver: 'CAE solver',
      cam: 'CAM', eda: 'EDA', plm: 'PLM', bim: 'BIM authoring', bim_coordination: 'BIM coordination',
      reality_capture: 'Reality capture', gis: 'GIS', iiot_platform: 'IIoT platform',
      scada: 'SCADA', mes: 'MES', dcs: 'DCS', eam: 'EAM', erp: 'ERP', slicer: 'Slicer',
      cim: 'Semiconductor CIM', mbse: 'MBSE', cad_interop: 'CAD interop',
      cad_automation: 'CAD automation', other: 'Other',
    },
  };

  const TAG_LABELS = {
    zh: {
      digital_twin: '数字孪生', xinchuang: '信创', am_slicing: '增材切片', cad_interop: 'CAD 互操作',
      open_source_stack: '开源栈', semiconductor: '半导体', aerospace: '航空航天', automotive: '汽车',
      cloud_native: '云原生', low_code: '低代码', clash_detection: '碰撞检测',
      federated_bim: '联邦模型集成', point_cloud: '点云', model_checking: '模型检查',
      '4d_simulation': '4D 施工模拟', open_bim: 'Open BIM',
      visual_programming: '视觉编程', cad_scripting: 'CAD 脚本/API',
    },
    en: {
      digital_twin: 'Digital twin', xinchuang: 'Xinchuang', am_slicing: 'AM slicing',
      cad_interop: 'CAD interop', open_source_stack: 'Open-source stack', semiconductor: 'Semiconductor',
      aerospace: 'Aerospace', automotive: 'Automotive', cloud_native: 'Cloud-native',
      low_code: 'Low-code', clash_detection: 'Clash detection', federated_bim: 'Federated BIM',
      point_cloud: 'Point cloud', model_checking: 'Model checking',
      '4d_simulation': '4D simulation', open_bim: 'Open BIM',
      visual_programming: 'Visual programming', cad_scripting: 'CAD scripting/API',
    },
  };

  function t(key) {
    return (LABELS[lang] && LABELS[lang][key]) || key;
  }

  function isEn() { return lang === 'en'; }

  const CATEGORY_EN = {
    '研发设计': 'R&D and design', '生产制造': 'Manufacturing', '经营管理': 'Business management', '基础平台': 'Platforms',
    '切片软件': '3D slicers', '工业互联网': 'Industrial IoT', '半导体CIM': 'Chip fab CIM',
    'CAD 自动化': 'CAD automation', 'CAD互操作': 'CAD interoperability',
  };

  function categoryLabel(name) {
    return isEn() ? CATEGORY_EN[name] || name : name;
  }

  function productName(p) {
    return isEn() ? p.name_en : p.name_zh;
  }

  function vendorName(v) {
    if (!v) return '';
    return isEn() ? v.name_en : v.name_zh;
  }

  function originLabel(o) {
    return (ORIGIN_LABELS[lang] && ORIGIN_LABELS[lang][o]) || o;
  }

  function maturityLabel(m) {
    return (MATURITY_LABELS[lang] && MATURITY_LABELS[lang][m]) || m;
  }

  function locLabel(l) {
    return (LOC_LABELS[lang] && LOC_LABELS[lang][l]) || l;
  }

  function pricingLabel(value) {
    const keys = { free: 'pricingFree', low: 'pricingLow', mid: 'pricingMid', high: 'pricingHigh', quote: 'pricingQuote' };
    return t(Object.prototype.hasOwnProperty.call(keys, value) ? keys[value] : 'pricingUnknown');
  }

  function kernelLicenseLabel(m) {
    return (KERNEL_LICENSE_LABELS[lang] && KERNEL_LICENSE_LABELS[lang][m]) || m;
  }

  function productTypeLabel(pt) {
    return (PRODUCT_TYPE_LABELS[lang] && PRODUCT_TYPE_LABELS[lang][pt]) || pt;
  }

  function tagLabel(tag) {
    return (TAG_LABELS[lang] && TAG_LABELS[lang][tag]) || tag;
  }

  /** Human-readable label for kernel enum fields (origin, license_model). */
  function labelForKernelField(key, value) {
    if (value == null || value === '') return '—';
    if (key === 'origin') return originLabel(value);
    if (key === 'license_model') return kernelLicenseLabel(value);
    return value;
  }

  function listField(p, zhKey, enKey) {
    const arr = isEn() ? p[enKey] : p[zhKey];
    return Array.isArray(arr) ? arr : [];
  }

  function applyLangToUI() {
    document.documentElement.lang = isEn() ? 'en' : 'zh';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val && val.indexOf('<') >= 0) el.innerHTML = val;
      else if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });
    const toggle = document.getElementById('lang-toggle');
    if (toggle) {
      toggle.textContent = t('langToggle');
      toggle.setAttribute('aria-label', t('langToggleAria'));
    }
    document.getElementById('nav-menu-toggle')?.setAttribute('aria-label', isEn() ? 'Menu' : '目录');
    if (onChangeCb) onChangeCb();
  }

  function setLang(next) {
    if (next !== 'zh' && next !== 'en') return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* */ }
    applyLangToUI();
  }

  function toggleLang() {
    setLang(lang === 'zh' ? 'en' : 'zh');
  }

  function onChange(cb) {
    onChangeCb = cb;
  }

  window.INDUSTRIAL_I18N = {
    t, isEn, lang: () => lang, setLang, toggleLang, applyLangToUI, onChange,
    productName, vendorName, categoryLabel, originLabel, maturityLabel, locLabel, pricingLabel,
    kernelLicenseLabel, productTypeLabel, tagLabel, labelForKernelField, listField,
  };

  applyLangToUI();
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('lang-toggle');
    if (btn) btn.addEventListener('click', toggleLang);
  });
})();
