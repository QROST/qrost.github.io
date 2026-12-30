/* Bilingual (zh / en) labels + enum maps + language toggle. window.PHARM_I18N */
(function () {
  'use strict';
  var KEY = 'pharm-companies-lang';
  var lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  var listeners = [];

  var L = {
    zh: {
      searchHint: "搜企业、股票代码或药物",
      navMethod: "方法",
      yearHelp: "仅筛出本轮逐一核对过 2025 财年营收的企业，集团口径可能包括非药品业务。",
      yearFilter: "本轮核对的 2025 年营收",
      loadErrorCharts: "图表暂不可用。可继续查阅目录、批准统计和交易记录。",
      mainNav: "医药图谱章节",
      jumpToMain: "跳到图谱",
      detailedSource: "原始披露 ↗",
      txClose: "股权价值",
      txCombined: "首付与近期里程碑",
      notesPipeline: "同名药物可关联多家企业、市场或适应证。产品销售、合作收入与特许权使用费口径不同，不宜相加。批准范围以监管文件为准。",
      msAccelerated: "美国加速批准",
      msReg: "美国批准",
      msSource: "来源 ↗",
      msNew: "仅看药监机构记录",
      coCount: "家",
      coSources: "销售额来源",
      coRetail: "零售",
      coHosp: "医院",
      coReset: "清空",
      coAll: "全选",
      coNotes: "企业与药物记录按总部所在市场统计，站点按实际所在市场统计。",
      coEmpty: "勾选市场，对比收录量。",
      coLabel: "销售额与监管机构",
      newList: "批准记录",
      newAxis: "月份",
      newNote: "逐月统计 FDA 药品评价与研究中心公布的新药记录。",
      newComplete: "全年记录",
      newDate: "记录截至 {date}，非全年终值。",
      newCount: "项",
      newSource: "FDA · CDER 年度清单 ↗",
      newDrugs: "美国新药批准",
      ovProduct: "药物记录",
      ovCompany: "企业",
      ovSelect: "查看地区企业",
      ovNote: "按企业总部归类。选择地区查看企业。",
      kpiDeals: "交易",
      eyebrow: "产业地图 · 医药",
      navBrand: '全球医药图谱', navOverview: '概览', navMap: '地图', navCatalog: '企业',
      navModalities: '药物模态', navTrends: '研发趋势', navCountries: '国家对比',
      navBenchmarks: '对标', navMilestones: '里程碑', navCompare: '对比', navGroups: '集团关系', navDeals: '交易网络', navPolicies: '中国政策',
      dealsTitle: '交易与合作关系网', dealsSub: "按类型筛选授权、并购及合作。选择节点查看交易条款与来源，标示的潜在总额可能包含尚未达成的里程碑。",
      allDealTypes: '全部类型', dealsCountTpl: '全库收录 {total} 笔 · 当前筛选 {matched} 笔 · 当前入图 {shown} 笔 / {companies} 家企业',
      dealsCoverage: '仅绘制当前筛选中至少两家目录企业参与的交易；未入图记录仍计入收录与筛选总数。',
      dealsNoMatch: '当前类型没有匹配的交易记录。',
      dealsNoDrawable: '当前筛选有交易记录，但没有至少两家目录企业可解析的交易，因此暂无连线。未入图记录仍被保留。',
      dealsLegendNote: '连线颜色、粗细与实虚线区分交易类型；节点大小表示当前入图的独立交易数，均不表示金额。',
      tabDeals: '交易与合作', dealUpfront: '首付款', dealDetail: '交易说明', dealValue: '交易规模', dealTotal: '潜在总额', dealAsset: '标的', dealStatus: '状态', dealParties: '交易方', noDeals: '暂无交易记录', dealCounterparty: '对手方',
      grpTitle: '集团 / 控股关系图谱', grpSub: "箭头从母公司指向子公司，颜色区分企业集团。选择节点查看企业档案。",
      allGroups: '全部集团', grpRelations: '集团 / 控股关系', grpMemberOf: '隶属集团', grpParentCo: '母公司', grpUltimateParent: '集团母公司', referenceProduct: '参照药', grpSubs: '控股子公司', grpSiblings: '同集团企业', grpCountTpl: '收录 {g} 个集团 · {n} 家企业',
      grpSizeTitle: '节点大小 · 组织角色', grpOtherMember: '其他集团成员',
      grpSizeNote: '大小区分集团母公司、上市旗舰与其他成员，不表示营收、市值或员工数。集团颜色在筛选时保持一致。',
      polTitle: "中国医药政策", polSub: "查看发布时间、实施日期、主管部门和政策原文。",
      allPolicyTypes: '全部类型', polCountTpl: '{n} 项政策 · {c} 处企业关联',
      polAgency: '主管机构', polDate: '时间', polDirection: '政策方向', polFocus: '核心着力点', polInitiatives: '关键举措', polImplications: '行业 / 企业影响', polTimeline: '时间线', polAffected: '受影响企业', polRelatedPolicies: '相关政策', polSources: '来源', polRelated: '关联政策',
      errTitle: '核心数据加载未完成', errBody: '企业、站点或基础分类数据未能完整读取。请检查网络连接后重试。',
      errFileBody: '请通过本地 HTTP(S) 服务器访问本页，浏览器无法通过 file:// 读取数据。',
      layerLoadError: '本区数据加载未完成，暂不显示结果；其他已加载内容仍可使用。',
      sectionRenderError: '本区图表未能显示；目录、来源与其他已加载内容仍可使用。',
      heroTitle: "全球医药行业图谱",
      heroSub: "从企业总部到研发与生产站点，查阅药物、集团与交易关系。",
      heroNote: "企业底表截至 2026 年 6 月，部分财报、交易和审批记录已更新至 12 月。",
      ovTitle: '概览', ovChart: "各地区收录量",
      kpiCompanies: "企业", kpiCountries: "总部市场", kpiProducts: "药物记录", kpiBlockbusters: '重磅药(>$1B)', kpiSites: "企业站点",
      mapTitle: '全球站点地图', mapSub: "站点包括总部、研发、生产与商业机构。选择圆点查看所属企业。",
      mapMarkerKey: '等大圆点 = 一处站点，大小不表示企业规模；颜色 = 当前维度类别。',
      mapTouchEnable: '移动地图', mapTouchDisable: '锁定地图（可滚动页面）',
      graphTouchEnable: '移动关系图', graphTouchDisable: '锁定关系图（可滚动页面）',
      reset: '重置',
      catTitle: '企业目录',
      modTitle: '药物模态分布', modSub: "按技术类别与具体模态展开。选择外圈扇区筛选企业目录。",
      trTitle: "研发阶段与治疗领域", trPhase: '药物记录的研发与监管状态', trTa: '治疗领域分布', trModality: "药物模态分布", trRegion: "企业总部地区分布",
      coTitle: "药品销售与企业分布", coSub: "IQVIA MIDAS 出厂价口径，单位为十亿美元。中国仅含医院，巴西仅含零售。未进榜的市场以横线标示。", coRadar: "所选市场的样本量",
      bmTitle: '中国 ↔ 国际对标', bmSub: '中国创新药/企业与其国际对标的并列对照。',
      msTitle: "行业里程碑", msSub: "按日期回看获批、上市与交易。选择记录查看企业档案。",
      meTitle: '方法与来源', meSummary: '数据范围、置信度与来源说明',
      meBody: "<p>2026 年 6 月的企业底表包括制药、器械、研发外包与生命科学工具等机构。12 月补核了部分 2025 财年营收、交易归属、政策与美国审批记录。每个字段以各自标注的年份为准。资料中的置信度是编辑标记，范围为 0 至 1。</p><p>药物记录以企业、产品或特定研发项目为单位。同一品牌可能关联多家公司或多项适应证。地区按总部归类，地图只列已收录的站点。重磅药标签沿用历史资料，无法据此推断当年销售额。</p><p>美国新药图逐月统计 FDA 药品评价与研究中心的年度清单。其他中心的细胞治疗等批准另列在里程碑里。IQVIA 市场数据按各年末滚动 12 个月的出厂价统计，两个年份均直接取自当年榜单。汇率换算仅供参考，批准范围请查正式药品说明书。</p>",
      footUpdated: "专题核查于 2026 年 12 月 30 日", footDisclaimer: "仅供行业研究，不构成医疗或投资建议。",
      cmpTitle: '企业对比', noData: '暂无数据', loading: '加载中…', retry: '重试',
      productLoadError: '药物明细加载未完成；未显示不完整结果。请重试。',
      thCompany: '企业', thCountry: '国家', thType: '类型', thRevenue: '营收', thRnd: '研发投入', thProducts: '药物记录', thFocus: '侧重领域', thExchange: '交易所',
      tierAll: '全部', tierDeep: '深度档案', tierRoster: '名录', badgeListed: '名录',
      rosterNote: '名录层条目：档案深度不一，已收录的站点、药物与管线均可在相应标签查看；空白不代表企业没有相关业务。',
      catPageStatus: '第 {p} / {pages} 页 · {start}–{end} / {total} 条', catPrev: '上一页', catNext: '下一页',
      kpiListed: '名录收录',
      tabSummary: '概要', tabSites: '站点', tabPipeline: '药物与管线', tabFocus: '领域侧重', tabBench: '对标', tabMilestones: '里程碑',
      colRegion: '地区', colMarket: '市场规模', colCompanies: '企业数', colRegulator: "监管机构", colStrength: '优势领域',
      allRegions: '全部地区', allTypes: '全部类型', allModalities: '全部模态', allTAs: '全部领域',
      dimSiteType: '按站点类型', dimCountry: '按总部国家', dimType: '按企业类型', dimTA: '按治疗领域',
      revenue: '营收', marketCap: '市值', rndSpend: '研发投入', employees: '员工', founded: '成立', hq: '总部', ticker: '代码',
      origCur: '原币', fxNote: "目录金额用人民币显示，≈ 表示折算。个别币种保留原币。财年和业务范围以企业披露为准。",
      fxLive: '汇率已从提供方获取', fxCached: '使用缓存汇率估算', fxEstimate: '使用内置参考汇率估算',
      fxRateTime: '汇率时间', fxUndated: '参考日期未提供', fxPending: '正在获取汇率',
      flagship: '旗舰药物', pipeline: '在研管线', sources: '来源', parent: '母公司', subsidiary: '子公司',
      vsIncumbent: '替代/赶超对象', before: '此前差距', achievement: '突破', stillMissing: '仍待补足',
      confidence: '置信度', blockbuster: '重磅药', addCompare: '加入对比', removeCompare: '移出对比',
      compareEmpty: '在企业详情中选择「加入对比」，最多可选 4 家企业。',
      comparePick: '选择企业', compareFull: '已选满 4 家，请先移出一家',
      ph_preclinical: '临床前', ph_ph1: 'I期', ph_ph2: 'II期', ph_ph3: 'III期', ph_filed: '已申报', ph_approved: '已获批', ph_crl: '美国未批准', ph_withdrawn: '撤销或终止'
    },
    en: {
      searchHint: "Find a company, ticker or product",
      navMethod: "Methods",
      yearHelp: "Limit to the FY 2025 revenues checked in this review. Consolidated figures may include non-pharmaceutical businesses.",
      yearFilter: "FY 2025 revenue reviewed",
      loadErrorCharts: "Charts are unavailable. The directory, approval counts and deals remain accessible.",
      mainNav: "Atlas sections",
      jumpToMain: "Skip to atlas",
      detailedSource: "Original filing ↗",
      txClose: "Equity value",
      txCombined: "Upfront and early milestones",
      notesPipeline: "Brands can recur across companies, markets or indications. Sales, collaboration revenue and royalties are not additive. See the regulator for approved indications.",
      msAccelerated: "US accelerated approval",
      msReg: "US approval",
      msSource: "Source ↗",
      msNew: "Regulatory records only",
      coCount: "companies",
      coSources: "Sales source",
      coRetail: "Retail",
      coHosp: "Hospital",
      coReset: "Clear",
      coAll: "Select all",
      coNotes: "Companies and product records are grouped by headquarters. Sites are grouped by their own location.",
      coEmpty: "Select markets to compare coverage.",
      coLabel: "Sales and regulators",
      newList: "Approvals",
      newAxis: "Month",
      newNote: "Monthly counts from the FDA Center for Drug Evaluation and Research.",
      newComplete: "Full year",
      newDate: "Through {date}. Partial year.",
      newCount: "approvals",
      newSource: "FDA · CDER list ↗",
      newDrugs: "US novel drug approvals",
      ovProduct: "Products",
      ovCompany: "Companies",
      ovSelect: "Open regional directory",
      ovNote: "Grouped by headquarters. Pick a region for its directory.",
      kpiDeals: "Deals",
      eyebrow: "Industry atlas · Pharmaceuticals",
      navBrand: 'Global Pharma Atlas', navOverview: 'Overview', navMap: 'Map', navCatalog: 'Companies',
      navModalities: 'Modalities', navTrends: 'R&D Trends', navCountries: 'Countries',
      navBenchmarks: 'Benchmarks', navMilestones: 'Milestones', navCompare: 'Compare', navGroups: 'Groups', navDeals: 'Deals', navPolicies: 'China Policy',
      dealsTitle: 'Deal & partnership network', dealsSub: "Filter licences, acquisitions and partnerships. Select a company for terms and sources. Potential values can include conditional payments.",
      allDealTypes: 'All types', dealsCountTpl: 'Catalog: {total} deals · Filtered: {matched} · In graph: {shown} deals / {companies} companies',
      dealsCoverage: 'The graph shows filtered deals involving at least two catalog companies. Records outside the graph remain in the catalog and filtered totals.',
      dealsNoMatch: 'No deal records match this type.',
      dealsNoDrawable: 'Deal records match this filter, but none resolve to at least two catalog companies, so no links can be shown. Those records are retained.',
      dealsLegendNote: 'Line color, width and dash pattern identify the deal type; node size counts distinct deals currently in the graph. Neither encodes the amount.',
      tabDeals: 'Deals & partnerships', dealUpfront: 'Upfront', dealDetail: 'Transaction details', dealValue: 'Deal value', dealTotal: 'Total (incl. milestones)', dealAsset: 'Asset', dealStatus: 'Status', dealParties: 'Parties', noDeals: 'No deals recorded', dealCounterparty: 'Counterparty',
      grpTitle: 'Corporate group / ownership graph', grpSub: "Arrows point from parent to subsidiary. Colours identify groups. Select a node for the company profile.",
      allGroups: 'All groups', grpRelations: 'Corporate group / ownership', grpMemberOf: 'Part of group', grpParentCo: 'Parent', grpUltimateParent: 'Ultimate parent', referenceProduct: 'Reference product', grpSubs: 'Controlled subsidiaries', grpSiblings: 'Group affiliates', grpCountTpl: 'Catalog: {g} groups · {n} companies',
      grpSizeTitle: 'Node size · organizational role', grpOtherMember: 'Other group member',
      grpSizeNote: 'Size distinguishes group holdcos, listed flagships and other members; it does not encode revenue, market value or employee count. Group colors stay consistent when filtering.',
      polTitle: "China pharmaceutical policies", polSub: "Review the publishing authority, effective dates and original documents.",
      allPolicyTypes: 'All types', polCountTpl: '{n} policies · {c} company links',
      polAgency: 'Agency', polDate: 'Date', polDirection: 'Direction', polFocus: 'Focus', polInitiatives: 'Key initiatives', polImplications: 'Industry / company impact', polTimeline: 'Timeline', polAffected: 'Affected companies', polRelatedPolicies: 'Related policies', polSources: 'Sources', polRelated: 'Related policy',
      errTitle: 'Core data did not finish loading', errBody: 'Company, site or classification data could not be loaded completely. Check your connection and retry.',
      errFileBody: 'Open this page through a local HTTP(S) server; the browser cannot fetch its data via file://.',
      layerLoadError: 'This section’s data did not finish loading; results are hidden. Other loaded content is still available.',
      sectionRenderError: 'This visualization could not be displayed. The catalog, sources and other loaded content remain available.',
      heroTitle: "Global Pharma Atlas",
      heroSub: "Follow companies from headquarters to sites, products and deals.",
      heroNote: "June 2026 directory with selected financial, deal and regulatory updates through December.",
      ovTitle: 'Overview', ovChart: "Coverage by region",
      kpiCompanies: "Companies", kpiCountries: "HQ markets", kpiProducts: "Product records", kpiBlockbusters: 'Blockbusters (>$1B)', kpiSites: "Sites",
      mapTitle: 'World map of sites', mapSub: "Sites include headquarters, R&D, manufacturing and commercial locations. Select a point to view the company.",
      mapMarkerKey: 'Equal-sized dots = one site each, not company scale; color = category in the selected dimension.',
      mapTouchEnable: 'Move map', mapTouchDisable: 'Lock map (scroll page)',
      graphTouchEnable: 'Move graph', graphTouchDisable: 'Lock graph (scroll page)',
      reset: 'Reset',
      catTitle: 'Company catalog',
      modTitle: 'Drug modality breakdown', modSub: "The inner ring groups broader technologies. Select an outer segment to filter companies.",
      trTitle: "Development stages and therapeutic areas", trPhase: 'Product records by clinical or regulatory status', trTa: 'Therapeutic-area distribution', trModality: "Product records by modality", trRegion: "Companies by HQ region",
      coTitle: "Pharmaceutical sales and company presence", coSub: "IQVIA MIDAS sales in USD billions at ex-manufacturer prices. China covers hospitals only, Brazil retail only. A dash means the market fell outside the published top ten.", coRadar: "Atlas coverage in selected markets",
      bmTitle: 'China ↔ international benchmarks', bmSub: 'Chinese innovative drugs/companies side-by-side with their international analogs.',
      msTitle: "Industry milestones", msSub: "Approvals, listings and transactions by date. Select an entry to open its company profile.",
      meTitle: 'Method & sources', meSummary: 'Coverage, confidence and sourcing notes',
      meBody: "<p>The June 2026 directory covers drug makers, medical devices, service providers and research tools. The December review checked selected FY 2025 revenues, transactions, policies and US approvals. Dates apply to individual fields. Confidence scores are editorial assessments on a 0–1 scale.</p><p>Product records can represent different companies or indications for the same brand. Region follows headquarters. Site coverage is partial. Historical blockbuster flags do not establish current sales.</p><p>The US chart counts records on annual FDA CDER novel drug lists. Milestones also cover decisions from other centres. IQVIA figures come from each year’s December rolling annual sales at ex-manufacturer prices. Currency conversions are indicative. Read current prescribing information for the scope of any approval.</p>",
      footUpdated: "Selected records checked 30 December 2026", footDisclaimer: "For industry research only. No medical or investment advice.",
      cmpTitle: 'Company comparison', noData: 'No data yet', loading: 'Loading…', retry: 'Retry',
      productLoadError: 'Product details did not finish loading; incomplete results are hidden. Please retry.',
      thCompany: 'Company', thCountry: 'Country', thType: 'Type', thRevenue: 'Revenue', thRnd: 'R&D', thProducts: 'Drugs', thFocus: 'Focus', thExchange: 'Exchange',
      tierAll: 'All', tierDeep: 'Profiled', tierRoster: 'Listed', badgeListed: 'Listed',
      rosterNote: 'Roster entry with varying coverage. Recorded sites, drugs and pipelines are available in their tabs; missing records do not imply the company has no such activities.',
      catPageStatus: 'Page {p} / {pages} · {start}–{end} of {total}', catPrev: 'Previous', catNext: 'Next',
      kpiListed: 'Listed (indexed)',
      tabSummary: 'Summary', tabSites: 'Sites', tabPipeline: 'Drugs & pipeline', tabFocus: 'Focus', tabBench: 'Benchmarks', tabMilestones: 'Milestones',
      colRegion: 'Region', colMarket: 'Market size', colCompanies: 'Companies', colRegulator: "Regulator", colStrength: 'Strengths',
      allRegions: 'All regions', allTypes: 'All types', allModalities: 'All modalities', allTAs: 'All areas',
      dimSiteType: 'By site type', dimCountry: 'By HQ country', dimType: 'By company type', dimTA: 'By therapeutic area',
      revenue: 'Revenue', marketCap: 'Market cap', rndSpend: 'R&D spend', employees: 'Employees', founded: 'Founded', hq: 'HQ', ticker: 'Ticker',
      origCur: 'Reported', fxNote: "Catalog values are in USD. ≈ marks a conversion. Some amounts retain the original currency. Fiscal years and business scope follow each filing.",
      fxLive: 'Rates retrieved from provider', fxCached: 'Using cached rate estimates', fxEstimate: 'Using built-in reference rate estimates',
      fxRateTime: 'Rate timestamp', fxUndated: 'Reference date not supplied', fxPending: 'Fetching exchange rates',
      flagship: 'Flagship drugs', pipeline: 'Pipeline', sources: 'Sources', parent: 'Parent', subsidiary: 'Subsidiary',
      vsIncumbent: 'Displaces / catches', before: 'Prior gap', achievement: 'Achievement', stillMissing: 'Still missing',
      confidence: 'Confidence', blockbuster: 'Blockbuster', addCompare: 'Add to comparison', removeCompare: 'Remove from comparison',
      compareEmpty: 'Open a company and select “Add to comparison”. Choose up to four companies.',
      comparePick: 'Choose a company', compareFull: 'Four selected. Remove one to add another.',
      ph_preclinical: 'Preclinical', ph_ph1: 'Ph 1', ph_ph2: 'Ph 2', ph_ph3: 'Ph 3', ph_filed: 'Filed', ph_approved: 'Approved', ph_crl: 'US CRL', ph_withdrawn: 'Withdrawn / ended'
    }
  };

  var ENUM = {
    company_type: {
      originator_bigpharma: { zh: '原研大药企', en: 'Big pharma' },
      biotech: { zh: '生物科技', en: 'Biotech' },
      generics: { zh: '仿制药', en: 'Generics' },
      cdmo_cro: { zh: 'CDMO/CRO', en: 'CDMO/CRO' },
      vaccine: { zh: '疫苗', en: 'Vaccine' },
      biosimilar: { zh: '生物类似药', en: 'Biosimilar' },
      tcm: { zh: '中药', en: 'TCM' },
      diversified: { zh: '综合', en: 'Diversified' },
      lifesci_tools: { zh: '生命科学工具/诊断', en: 'Life-sci tools / Dx' },
      medtech: { zh: '医疗器械', en: 'MedTech' },
      consumer_health: { zh: '消费健康/OTC', en: 'Consumer health' },
      venture_creation: { zh: '风险孵化/创建', en: 'Venture creation' }
    },
    group_role: {
      'group-holdco': { zh: '集团母公司', en: 'Group holdco' },
      'flagship-listco': { zh: '上市旗舰', en: 'Listed flagship' },
      subsidiary: { zh: '子公司', en: 'Subsidiary' },
      affiliate: { zh: '关联企业', en: 'Affiliate' }
    },
    policy_type: {
      procurement: { zh: '集采 / 采购', en: 'Procurement' },
      reimbursement: { zh: '医保支付', en: 'Reimbursement' },
      quality: { zh: '质量监管', en: 'Quality' },
      regulatory: { zh: '药品审评', en: 'Regulatory' },
      financing: { zh: '资本 / 融资', en: 'Financing' },
      ip: { zh: '知识产权', en: 'IP' },
      innovation: { zh: '创新支持', en: 'Innovation' },
      access: { zh: '市场准入', en: 'Access' },
      distribution: { zh: '流通分销', en: 'Distribution' },
      data: { zh: '数据 / RWE', en: 'Data / RWE' }
    },
    policy_effect: {
      positive: { zh: '利好', en: 'Tailwind' },
      negative: { zh: '承压', en: 'Headwind' },
      mixed: { zh: '双向', en: 'Mixed' },
      neutral: { zh: '中性', en: 'Neutral' }
    },
    deal_type: {
      license_out: { zh: '对外授权', en: 'License-out' },
      license_in: { zh: '授权引进', en: 'License-in' },
      m_and_a: { zh: '并购', en: 'M&A' },
      jv: { zh: '合资', en: 'Joint venture' },
      collaboration: { zh: '合作', en: 'Collaboration' },
      equity_stake: { zh: '股权投资', en: 'Equity stake' }
    },
    deal_status: {
      announced: { zh: '已宣布', en: 'Announced' },
      completed: { zh: '已完成', en: 'Completed' },
      terminated: { zh: '已终止', en: 'Terminated' }
    },
    deal_role: {
      seller: { zh: '出售方', en: 'Seller' },
      licensor: { zh: '授权方', en: 'Licensor' }, licensee: { zh: '被授权方', en: 'Licensee' },
      acquirer: { zh: '收购方', en: 'Acquirer' }, target: { zh: '被收购方', en: 'Target' },
      partner: { zh: '合作方', en: 'Partner' }, investor: { zh: '投资方', en: 'Investor' },
      investee: { zh: '被投资方', en: 'Investee' }
    },
    site_type: {
      HQ: { zh: '总部', en: 'HQ' }, RD: { zh: '研发', en: 'R&D' },
      manufacturing: { zh: '生产', en: 'Manufacturing' }, commercial: { zh: '商业', en: 'Commercial' },
      JV: { zh: '合资', en: 'JV' }
    },
    region: {
      north_america: { zh: '北美', en: 'North America' }, europe: { zh: '欧洲', en: 'Europe' },
      japan: { zh: '日本', en: 'Japan' }, greater_china: { zh: '大中华', en: 'Greater China' },
      oceania: { zh: '大洋洲', en: 'Oceania' }, other_apac: { zh: '其他亚太', en: 'Other APAC' },
      latam: { zh: '拉美', en: 'LatAm' }, mea: { zh: '中东非洲', en: 'MEA' }
    },
    modality_class: {
      small_molecule: { zh: '小分子', en: 'Small molecule' }, mab: { zh: '单抗', en: 'mAb' },
      bispecific: { zh: '双抗', en: 'Bispecific' }, adc: { zh: 'ADC', en: 'ADC' },
      fusion_protein: { zh: '融合蛋白', en: 'Fusion protein' }, peptide: { zh: '多肽', en: 'Peptide' },
      biologic: { zh: '重组蛋白', en: 'Recombinant protein' }, vaccine: { zh: '疫苗', en: 'Vaccine' },
      cell_therapy: { zh: '细胞治疗', en: 'Cell therapy' }, gene_therapy: { zh: '基因治疗', en: 'Gene therapy' },
      rna_oligo: { zh: '核酸药', en: 'RNA/oligo' }, radioligand: { zh: '放射配体', en: 'Radioligand' },
      biosimilar: { zh: '生物类似药', en: 'Biosimilar' }, tcm: { zh: '中药', en: 'TCM' }
    }
  };

  function t(k) { return (L[lang] && L[lang][k]) || (L.zh[k]) || k; }
  function isEn() { return lang === 'en'; }
  function pick(zh, en) { return isEn() ? (en || zh || '') : (zh || en || ''); }
  function name(o) { return o ? pick(o.name_zh, o.name_en) : ''; }
  function enumLabel(group, val) {
    var g = ENUM[group]; if (!g || !g[val]) return val || '';
    return isEn() ? (g[val].en || g[val].zh) : (g[val].zh || g[val].en);
  }
  function phaseLabel(s) { return t('ph_' + s) || s; }

  function applyLangToUI(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n'); var v = t(k); if (v) el.textContent = v;
    });
    (root || document).querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html'); var v = t(k); if (v) el.innerHTML = v;
    });
    (root || document).querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-placeholder'); var v = t(k); if (v) el.setAttribute('placeholder', v);
    });
    (root || document).querySelectorAll('[data-lab]').forEach(function (node) {
      node.setAttribute('aria-label', t(node.dataset.lab));
    });
    document.documentElement.setAttribute('lang', lang);
    var tog = document.getElementById('lang-toggle');
    if (tog) tog.textContent = isEn() ? '中' : 'EN';
  }
  function setLang(l) {
    if (l !== 'en' && l !== 'zh') return;
    lang = l; try { localStorage.setItem(KEY, l); } catch (e) {}
    applyLangToUI(); listeners.forEach(function (cb) { try { cb(); } catch (e) {} });
  }
  function toggleLang() { setLang(isEn() ? 'zh' : 'en'); }
  function onChange(cb) { listeners.push(cb); }

  window.PHARM_I18N = {
    t: t, isEn: isEn, pick: pick, name: name, enumLabel: enumLabel, phaseLabel: phaseLabel,
    applyLangToUI: applyLangToUI, setLang: setLang, toggleLang: toggleLang, onChange: onChange,
    get lang() { return lang; }
  };
  applyLangToUI();
})();
