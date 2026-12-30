/* Bilingual UI and enum labels. Chinese is the default language. */
(function () {
  'use strict';

  const LANG_KEY = 'architecture-history-lang';
  const THEME_KEY = 'qrost-architecture-history-theme';

  const STRINGS = {
    pageTitle: { zh: '建筑谱系 · Architecture Lineages — CuriousArc', en: 'Architecture Lineages · 建筑谱系 — CuriousArc' },
    metaDescription: {
      zh: '按建筑查设计者，按建筑师查作品、合作与师承。中英双语检索，区分来源记录与待核线索。',
      en: 'Search buildings and architects in English or Chinese. Follow project credits, collaborations and teaching relationships back to their sources.',
    },
    skipToContent: { zh: '跳到主要内容', en: 'Skip to main content' },
    homeLabel: { zh: 'CuriousArc 实验室', en: 'CuriousArc Lab' },
    brandSub: { zh: '建筑谱系', en: 'Architecture lineages' },
    mainNavLabel: { zh: '主要导航', en: 'Main navigation' },
    sectionNavLabel: { zh: '章节导航', en: 'Section navigation' },
    navAtlas: { zh: '图谱', en: 'Atlas' },
    navCatalog: { zh: '目录', en: 'Catalog' },
    navLineage: { zh: '关系', en: 'Relations' },
    navCoverage: { zh: '覆盖', en: 'Coverage' },
    navMethod: { zh: '方法', en: 'Method' },
    guideSearch: { zh: '搜索建筑或建筑师…', en: 'Building or name…' },
    guidePresets: { zh: '建筑师选读', en: 'Featured architects' },
    guideLoading: { zh: '正在整理建筑与人物资料…', en: 'Loading works and people…' },
    guideBuildings: { zh: '建筑作品', en: 'Buildings' },
    guideConnections: { zh: '人物关系', en: 'Connections' },
    guideShared: { zh: '同一项目署名 · {count} 件', en: 'Co-credited · {count}' },
    guideNoLinks: { zh: '暂无关联记录', en: 'No connections recorded' },
    guideProfile: { zh: '人物档案', en: 'Profile' },
    guideAll: { zh: '查看全部', en: 'View all' },
    guideBack: { zh: '返回', en: 'Back' },
    guideSource: { zh: '出处', en: 'Source' },
    guideSharedTitle: { zh: '同一项目署名 · {count} 人', en: 'People credited on the same work · {count}' },
    catalogFacts: { zh: '编目资料', en: 'Catalog information' },
    guideJump: { zh: '浏览作品与人物关系', en: 'Explore works and connections' },
    guideIndex: { zh: '专题选读', en: 'Selected references' },
    guideNew: { zh: '补充署名', en: 'Additional credits' },
    showAllRelated: { zh: '还找到 {count} 条关系，展开对应类型', en: 'Show {count} more matching records across categories' },
    showMoreRows: { zh: '显示更多 · {count} / {total}', en: 'Show more · {count} / {total}' },
    guidePairToggle: { zh: '查两人关系', en: 'Connect two people' },
    guidePairSearch: { zh: '输入另一位建筑师的姓名', en: 'Find a second architect' },
    guidePairsCandidates: { zh: '含待核记录', en: 'Include candidate records' },
    guidePairsShared: { zh: '路径含共同署名', en: 'Use shared credits in paths' },
    guidePairExamples: { zh: '试试', en: 'Try' },
    guidePairNone: { zh: '按当前条件没有找到两人的联系。', en: 'No connection found with these filters.' },
    guidePairSteps: { zh: '相隔 {count} 步，点击中间的关系查看依据。', en: '{count} steps apart. Select a link to inspect its source.' },
    guideSharedOnly: { zh: '两人有共同署名，点击项目查看分期与出处。', en: 'They share project credits. Select a work for phases and sources.' },
    guideSharedCount: { zh: '共同署名 · {count} 项', en: 'Shared works · {count}' },
    guideExtraLinks: { zh: '另有 {count} 条关系记录', en: 'Additional records · {count}' },
    guidePersonBorn: { zh: '{year} 年生', en: 'Born {year}' },
    guideNoPersonalPath: { zh: '当前条件下未找到人物关系路径。', en: 'No path through personal records with these filters.' },
    guideCreditSource: { zh: '选读署名', en: 'Selected credit' },
    guideCreditCandidate: { zh: '候选署名', en: 'Candidate credit' },
    guideRight: { zh: '从左指向右', en: 'left to right' },
    guideLeft: { zh: '从右指向左', en: 'right to left' },
    guidePairDirect: { zh: '两人有直接记录，点击关系查看依据。', en: 'There is a direct record. Select the link to inspect its source.' },
    guidePairWarning: { zh: '共同署名可能来自不同阶段，不能据此推断两人共事。', en: 'Credits can refer to different phases of a project. The two people may not have worked together.' },
    guidePairCredit: { zh: '共同署名', en: 'Shared credit' },
    guideMoreNames: { zh: '换一组', en: 'Next 8' },
    guideCopy: { zh: '复制链接', en: 'Copy link' },
    guideCopied: { zh: '已复制', en: 'Copied' },
    guidePairSwap: { zh: '互换两人', en: 'Swap people' },
    guideOpened: { zh: '{year} 年开放', en: 'Opened in {year}' },
    guideOpenedBeforeBirth: { zh: '开放早于出生 · 参与阶段待核', en: 'Opened before birth · phase unconfirmed' },
    guideOpenedEarly: { zh: '开放时未满 16 岁 · 参与阶段待核', en: 'Under 16 at opening · phase unconfirmed' },
    guideOpenedAfterDeath: { zh: '逝世后开放 · 参与阶段待核', en: 'Opened after death · phase unconfirmed' },
    guideDoctorNote: { zh: '箭头从资料所列的博士生导师指向学生。此项来自 Wikidata，尚待档案核实。', en: 'The arrow runs from a doctoral advisor to their student. This Wikidata record awaits review.' },
    guideInfluenceNote: { zh: '箭头从影响者指向受影响者。Wikidata 记录的影响可能来自作品或出版物，不能据此推断两人见过面。', en: 'The arrow runs from the person cited as an influence to the person influenced. The Wikidata record does not imply that they met.' },
    guidePartnerNote: { zh: 'Wikidata 将两人列为职业合作伙伴。具体项目和合作时间仍待核实。', en: 'Wikidata lists these people as professional collaborators. The project and dates are still unconfirmed.' },
    guideStudies: { zh: '新增关系', en: 'New links' },
    instructionType: { zh: '教学与学徒', en: 'Teaching & apprenticeships' },
    guideMoreMatches: { zh: '共 {count} 条建筑与人物匹配，在目录中继续查找 ↘', en: '{count} matching works and people · Search the catalog ↘' },
    browseLinks: { zh: '查看此人关系图', en: 'View this person’s connections' },
    guideWright: { zh: '原记录把沙利文与弗兰克·劳埃德·赖特的任职关系错连到赖特之子。此条已从关系图与人物列表中排除。', en: 'The source links Sullivan to Wright’s son despite describing Frank Lloyd Wright. This record is excluded from the graph and profiles.' },
    guideRelated: { zh: '关联条目', en: 'Related records' },
    creditOriginalTitle: { zh: '底库名称', en: 'Catalog title' },
    creditDirectory: { zh: '项目署名', en: 'Project credits' },
    creditExplore: { zh: '作品与关系', en: 'Explore' },
    guideCreditScope: { zh: '以下署名来自已收录的资料，项目成员可能尚未列全。', en: 'Credits reflect the available sources. The project team may include other contributors.' },
    guideMacba: { zh: '原记录误连了一位同名者。建筑师协会的项目表和迈耶访谈均指向合作建筑师费尔南多·拉莫斯·加利诺。', en: 'The original record points to a namesake. The COAC project record and Meier’s interview identify Fernando Juan Ramos Galino as the associate architect.' },
    guideBoston: { zh: '馆方将中央馆分为两栋建筑。麦金楼由查尔斯·麦金设计。原记录中的菲利普·约翰逊负责另一栋博伊尔斯顿街馆舍。', en: 'Boston Public Library identifies Charles McKim as the designer of this building. The original record also names Philip Johnson, who designed the separate Boylston Street Building.' },
    guideBarry: { zh: '原始署名指向小查尔斯·巴里。英国议会记载的重建设计人为其父查尔斯·巴里，人物关联按议会记录列示。', en: 'The original credit links to Charles Barry Jr. UK Parliament credits his father Charles Barry for the rebuilding. This index follows Parliament’s account.' },
    guideStudyNote: { zh: '箭头从来源所列的老师指向学生。此处按 Wikidata 学习关系收录，具体授课时间和形式待核。', en: 'The arrow goes from the recorded teacher to the student. This is a Wikidata study record. Dates and the form of instruction remain unconfirmed.' },
    guideCounts: { zh: '在原库之外，检索另收 {works} 件建筑、{people} 位人物和 {links} 条人物关系。合并检索后，共有 {shared} 对人物在同一项目中署名。', en: 'Search also includes {works} works, {people} people and {links} relationship records beyond the original catalog. The combined index contains {shared} pairs of people credited on the same work.' },
    guideScope: { zh: '专题选读按项目列出署名与出处，年份对应来源所述阶段。中文补译可用于检索。Wikidata 的补充署名、开放年份与人物关系保留原始修订链接，均待核验。', en: 'Selected readings cite each project and link. Years refer to the phase in the source. Chinese search aids include editorial translations. Additional Wikidata credits, opening years and personal connections link to their revisions and await review.' },
    heroEyebrow: { zh: 'ARCHITECTURE LINEAGES', en: '建筑谱系' },
    heroTitle: { zh: '建筑谱系', en: 'Architecture Lineages' },
    heroSubtitle: { zh: 'Architecture Lineages', en: '建筑谱系' },
    heroLead: { zh: '点击姓名查看相关作品。共同署名只表示列在同一项目下，未必同时参与设计。', en: 'Select a name to explore related work. People credited on one building may have worked on different phases.' },
    browseCatalog: { zh: '浏览目录', en: 'Browse catalog' },
    readMethod: { zh: '先看方法与边界', en: 'Read methods and limits first' },
    truthTitle: { zh: '原始资料库', en: 'Original catalog' },
    candidate: { zh: '候选', en: 'Candidate' },
    verified: { zh: '已核验', en: 'Verified' },
    contested: { zh: '有争议', en: 'Contested' },
    declined: { zh: '已拒绝', en: 'Declined' },
    verifiedFacts: { zh: '条已核验实体或关系', en: 'verified entities or relations' },
    truthCopy: { zh: '原库按字段保存出处与审核记录。人物已核验，不代表其所有署名和师承关系均已核实。审核记录标明经手人或 agentic reviewer。', en: 'Original field records retain their sources and review history. A reviewed person may still have unverified credits and relationships. Review records identify human or agentic verification.' },
    dataAsOf: { zh: '数据时点', en: 'Data as of' },
    coverageRun: { zh: '覆盖单元', en: 'Coverage cells' },
    dataVersion: { zh: '数据版本', en: 'Data version' },
    dataScaleLabel: { zh: '数据规模', en: 'Data scale' },
    metricWorks: { zh: '建筑作品', en: 'Works' },
    metricWorksSub: { zh: '原库建筑与项目记录', en: 'Buildings and projects in the original catalog' },
    metricPeople: { zh: '建筑师与相关人物', en: 'architects and related people' },
    metricPeopleSub: { zh: '含建筑教育者与协作者', en: 'Including educators and collaborators' },
    metricPractices: { zh: '工作室 / 事务所', en: 'studios / practices' },
    metricPracticesSub: { zh: '不把个人与机构混为一谈', en: 'people and organizations stay distinct' },
    metricClaims: { zh: '字段级来源主张', en: 'field-level source claims' },
    metricClaimsSub: { zh: '绑定固定修订与记录哈希', en: 'bound to pinned revisions and record hashes' },
    scopeNoticeLabel: { zh: '范围声明', en: 'Scope notice' },
    boundaryTitle: { zh: '收录范围', en: 'Scope' },
    boundaryCopy: { zh: '原库是跨地区抽样，不是全球建筑史全集。发现矩阵按 9 个区域和 8 个时期记录取样情况，不能据此推算每个地区的建筑总量。', en: 'This cross-regional sample is not a complete global history. The matrix covers nine regions and eight periods. It tracks sampling activity, not the total number of buildings in each region.' },
    inspectCoverage: { zh: '查看覆盖矩阵', en: 'Inspect coverage matrix' },
    atlasKicker: { zh: '01 · 地理浏览', en: '01 · GEOGRAPHIC BROWSER' },
    atlasTitle: { zh: '建筑地图', en: 'Map of works' },
    atlasIntro: { zh: '地图只显示原库中带坐标的项目。选择标记查看署名与出处。', en: 'The map shows original records with coordinates. Select a marker for credits and sources.' },
    mapVisible: { zh: '当前可见坐标点', en: 'visible coordinate points' },
    mapCoverage: { zh: '匹配的 {total} 项建筑中，{mapped} 项有坐标。', en: '{mapped} of {total} matching works have coordinates.' },
    mapCoverageLink: { zh: '查看全部匹配建筑', en: 'See all matching works' },
    mapAria: { zh: '候选建筑物世界地图', en: 'World map of candidate built works' },
    mapTouchEnable: { zh: '移动地图', en: 'Move map' },
    mapTouchDisable: { zh: '锁定地图（可滚动页面）', en: 'Lock map (scroll page)' },
    graphTouchEnable: { zh: '移动关系图', en: 'Move graph' },
    graphTouchDisable: { zh: '锁定关系图（可滚动页面）', en: 'Lock graph (scroll page)' },
    loadingMap: { zh: '正在加载地图…', en: 'Loading map…' },
    mapUnavailableTitle: { zh: '交互地图未能加载', en: 'Interactive map could not load' },
    mapUnavailableCopy: { zh: '目录与坐标清单仍可正常使用；这不影响数据本身。', en: 'The catalog and coordinate list still work; the underlying data is unaffected.' },
    regionLegendLabel: { zh: '区域图例', en: 'Region legend' },
    mapNote: { zh: '原库 {withCoordinates}/{total} 件作品带来源坐标；其余 {missing} 件保持缺失，不猜测补齐。', en: '{withCoordinates} of {total} works in the source catalogue carry coordinates; the remaining {missing} stay explicitly missing with no guessed coordinates.' },
    coordinateListTitle: { zh: '不用地图浏览：坐标作品清单', en: 'Browse without the map: coordinate-bearing works' },
    catalogKicker: { zh: '02 · 查找建筑与人物', en: '02 · FIND WORKS AND PEOPLE' },
    catalogTitle: { zh: '建筑与建筑师', en: 'Buildings and architects' },
    catalogIntro: { zh: '查名称、别名、署名、地点或 Wikidata 编号。地点和年代筛选同步更新地图。', en: 'Search names, aliases, contributors, places or Wikidata IDs. The map follows the geographic and period filters.' },
    searchLabel: { zh: '搜索目录', en: 'Search catalog' },
    searchPlaceholder: { zh: '搜索名称、别名或 ID，可用空格组合…', en: 'Names, aliases or IDs · combine terms with spaces…' },
    resetFilters: { zh: '重置筛选', en: 'Reset filters' },
    entityTypeLabel: { zh: '实体类型', en: 'Entity type' },
    typeAll: { zh: '全部', en: 'All' },
    typeWork: { zh: '建筑', en: 'Works' },
    typePerson: { zh: '人物', en: 'People' },
    typePractice: { zh: '事务所', en: 'Practices' },
    typePlace: { zh: '地点', en: 'Places' },
    regionFilter: { zh: '区域', en: 'Region' },
    regionFilterAria: { zh: '按区域筛选', en: 'Filter by region' },
    regionAll: { zh: '全部区域', en: 'All regions' },
    periodFilter: { zh: '时期（含分期与开放年）', en: 'Period incl. later phases and openings' },
    periodFilterAria: { zh: '按来源时期、项目分期或开放年筛选', en: 'Filter by source-derived period, project phase or opening year' },
    periodAll: { zh: '全部时期', en: 'All periods' },
    statusFilter: { zh: '核验状态', en: 'Verification state' },
    statusFilterAria: { zh: '按核验状态筛选', en: 'Filter by verification state' },
    statusAll: { zh: '全部状态', en: 'All states' },
    workTypeFilter: { zh: '建筑类型映射', en: 'Work-type mapping' },
    workTypeFilterAria: { zh: '按建筑类型映射筛选', en: 'Filter by work-type mapping' },
    workTypeAll: { zh: '全部映射状态', en: 'All mapping states' },
    mappedExact: { zh: '精确映射', en: 'Exact mapping' },
    ambiguous: { zh: '含混', en: 'Ambiguous' },
    unmapped: { zh: '未映射', en: 'Unmapped' },
    hasChinese: { zh: '有中文名', en: 'Has Chinese name' },
    hasCoordinates: { zh: '有来源坐标', en: 'Has source coordinates' },
    hasCredits: { zh: '有候选署名', en: 'Has candidate credits' },
    openHint: { zh: '点击一行查看来源与关联记录', en: 'Select a row for sources and connected records' },
    columnName: { zh: '名称', en: 'Name' },
    columnType: { zh: '类型', en: 'Type' },
    columnRegion: { zh: '区域', en: 'Region' },
    columnContext: { zh: '地点 / 关联', en: 'Place / links' },
    columnEvidence: { zh: '证据', en: 'Evidence' },
    columnStatus: { zh: '状态', en: 'State' },
    emptyTitle: { zh: '没有符合条件的记录', en: 'No records match' },
    emptyCopy: { zh: '请放宽筛选条件，或重置后重新搜索。', en: 'Broaden the filters or reset and search again.' },
    catalogPaginationAria: { zh: '目录分页', en: 'Catalog pagination' },
    catalogPrevious: { zh: '上一页', en: 'Previous' },
    catalogNext: { zh: '下一页', en: 'Next' },
    catalogPageStatus: { zh: '当前显示 {start}–{end}，筛选结果共 {filtered} 条', en: 'Showing {start}–{end} of {filtered} filtered records' },
    lineageKicker: { zh: '03 · 人物关系', en: '03 · CONNECTIONS' },
    lineageTitle: { zh: '建筑师之间', en: 'Between architects' },
    lineageIntro: { zh: '箭头从老师指向学生，从影响者指向受影响者，从雇主指向任职者。合作与共同创立用无箭头连线。原库的任职线索待核，机构记录见清单。', en: 'Arrows run from teacher to student, from an influence to its recipient and from employer to employee. Partners and co-founders share undirected links. Employment leads await review. See the list for practice records.' },
    lineageCountLabel: { zh: '条关系记录', en: 'relationship records' },
    lineageSearchLabel: { zh: '搜索建筑师（含暂无关系边者）', en: 'Search architects (including those without relation edges)' },
    lineageSearchPlaceholder: {
      zh: '搜索中文名、英文名、别名或 Wikidata ID…',
      en: 'Search Chinese, English, aliases, or Wikidata ID…',
    },
    lineageResetFilters: { zh: '重置筛选', en: 'Reset filters' },
    lineageTypeFilterAria: { zh: '关系类型筛选', en: 'Relation type filters' },
    lineageTypeStudent: { zh: '学习关系', en: 'Student relation' },
    lineageTypeInfluence: { zh: '影响关系', en: 'Influence' },
    lineageTypePractice: { zh: '事务所任职', en: 'Practice employment' },
    lineageTypeWorkedFor: { zh: '任职线索', en: 'Employment leads' },
    lineageTypeCofounded: { zh: '创办事务所', en: 'Practice founders' },
    lineageEmptyTitle: { zh: '没有符合条件的关系', en: 'No relations match' },
    lineageEmptyCopy: {
      zh: '请放宽搜索或关系类型筛选，或重置后重新浏览。',
      en: 'Broaden the search or relation-type filters, or reset and browse again.',
    },
    lineageEdgelessTitle: { zh: '在册建筑师 · 未在当前图中', en: 'In catalog · not in this graph' },
    lineageEdgelessCopy: { zh: '下列姓名匹配搜索，但不在当前筛选的关系清单中。打开人物档案可查看其他关联。', en: 'These people match your search but have no links in the current selection. Open their profiles to see other connections.' },
    lineageEdgelessNote: { zh: '当前筛选无记录', en: 'Outside this selection' },
    lineageEdgelessMore: { zh: '另有', en: 'plus' },
    lineageEdgelessMoreSuffix: { zh: '位未列出', en: 'more not shown' },
    lineageWarningTitle: { zh: '关系线索不等于已确认师承。', en: 'Relation clues are not verified lineage.' },
    lineageWarningCopy: { zh: '图中只连接人物↔人物。新增来源与原始学习记录分别显示，点击连线查看出处。', en: 'The graph shows person-to-person links only. New sources and original study records are separate. Select a link for the source.' },
    lineageGraphAria: { zh: '候选知识传递关系图', en: 'Candidate knowledge-transfer review graph' },
    lineageSizeTitle: { zh: '节点大小 · 图层内人物关系记录数', en: 'Node size · relationship records in this layer' },
    lineageRecordCount: { zh: '{count} 条', en: 'Records: {count}' },
    lineageTotalCount: { zh: '该图层中的关系记录共 {count} 条', en: 'Related records in this layer · {count}' },
    lineageVisibleCount: { zh: '当前图中可见：{count} 条', en: 'Visible in the current graph: {count}' },
    lineageCountMeaning: { zh: '记录数量不代表历史地位或关系可信度。', en: 'Record counts do not measure historical standing or relationship reliability.' },
    lineageSizeNote: {
      zh: '按关系 ID 去重，每条记录对每位关联人物计一次。基础图层包含全部学习与影响记录，选读和新增记录按开启的图层计入。搜索时节点大小保持不变。记录数量不代表历史地位或关系可信度；虚线仍是待审线索。',
      en: 'Each relation ID counts once per associated person. The scale covers the base study and influence records plus any additional layers in use. Searching does not resize the same person. Counts do not measure historical standing or relationship reliability; dashed edges remain clues awaiting review.',
    },
    lineageOpenEvidence: { zh: '点击关系线查看原始记录与证据。', en: 'Click the edge to inspect its raw record and evidence.' },
    graphUnavailableTitle: { zh: '关系图未能加载', en: 'Relation graph could not load' },
    graphUnavailableCopy: { zh: '右侧的语义化关系清单仍可完整浏览。', en: 'The semantic relation list remains fully available.' },
    coverageKicker: { zh: '04 · 区域与时期', en: '04 · REGIONS AND PERIODS' },
    coverageTitle: { zh: '9 个地区，8 个时期', en: '9 regions, 8 periods' },
    coverageIntro: {
      zh: '表格按地区和时期列出 72 个样本组。每格括号内的两个数字分别是该次抽样选中的建筑数与找到的候选数。',
      en: 'The 72 region × period cells show the number of buildings sampled and the number of candidates found in each search.',
    },
    coverageProgressAria: { zh: '覆盖进度', en: 'Coverage progress' },
    coverageComplete: { zh: '发现单元已运行', en: 'discovery cells run' },
    coverageMatrixAria: { zh: '区域与时期覆盖矩阵', en: 'Region and period coverage matrix' },
    notRun: { zh: '未运行', en: 'Not run' },
    emptyObserved: { zh: '已查无结果', en: 'Empty observed' },
    sampled: { zh: '已抽样', en: 'Sampled' },
    blocked: { zh: '受阻', en: 'Blocked' },
    partial: { zh: '部分运行', en: 'Partial' },
    complete: { zh: '已运行', en: 'Run' },
    fixtureTitle: { zh: '原库建筑的地区分布', en: 'Original works by region' },
    fixtureCopy: {
      zh: '柱长表示原库收录的建筑数量，便于比较各地区的资料覆盖情况。',
      en: 'The bars compare the number of buildings in the original catalog across regions.',
    },
    methodKicker: { zh: '05 · 方法、来源与许可', en: '05 · METHOD, SOURCES, AND RIGHTS' },
    methodTitle: { zh: '来源与核验', en: 'Sources and verification' },
    methodIntro: {
      zh: '每条专题选读都附有出处。原库的来源、取样情况和审核记录列在下方。',
      en: 'Each selected reading links to its source. The original catalog’s sources, sampling and review history are summarized below.',
    },
    methodOneTitle: { zh: '独立来源', en: 'Independent sources' },
    methodOneCopy: { zh: '优先接入 Wikidata、Getty Vocabularies、Archnet、GAHTC 等已登记的外部知识组织。证据只接受 independent_external 发布者；qrost 自写研究简报不作为信息来源或证据。', en: 'Prioritize registered external knowledge organizations such as Wikidata, Getty Vocabularies, Archnet, and GAHTC. Evidence accepts only independent_external publishers; research briefs written by qrost are never an information source or evidence authority.' },
    methodTwoTitle: { zh: '字段级溯源', en: 'Field-level provenance' },
    methodTwoCopy: { zh: '名称、坐标、署名与关系分别保存证据；一个来源的“有记录”不等于本项目“已核验”。', en: 'Names, coordinates, credits, and relations keep separate evidence. “Recorded by a source” is not “verified by this project.”' },
    methodThreeTitle: { zh: '师承严格分型', en: 'Strict lineage typing' },
    methodThreeCopy: { zh: '教育、任职、合作者与风格相似都不能自动推断师承；关系冲突时保持候选或争议状态。', en: 'Education, employment, collaboration, and stylistic similarity cannot infer mentorship. Conflicts stay candidate or contested.' },
    methodFourTitle: { zh: '核验状态与原始记录分离', en: 'Verification stays separate from source records' },
    methodFourCopy: { zh: '编辑核验通过独立、可追溯的状态层完成，不改写原始历史记录；冲突与不确定性继续保留。', en: 'Editorial verification is recorded in a separate, traceable state layer without rewriting source records; conflicts and uncertainty remain visible.' },
    sourceRegistryTitle: { zh: '来源登记表', en: 'Source registry' },
    sourceRegistryCopy: { zh: '显示计划复用的来源、许可决策与当前适配状态。当前公开人物记录含 {count} 个 ULAN 外部标识；每个标识仍是身份候选，不构成关系证据。', en: 'Shows planned reusable sources, rights decisions, and adapter state. Current public people records contain {count} ULAN external identifiers; each remains an identity candidate and is not relationship evidence.' },
    licenseTitle: { zh: '许可与快照边界', en: 'Rights and snapshot boundary' },
    licenseCopy: { zh: '结构化 Wikidata 数据按 CC0 复用，Getty ULAN 数据按 ODC-By 1.0 复用；页面保留固定修订或响应哈希。其他来源只有在登记的 allowed_operations 允许时才会进入发布数据。', en: 'Structured Wikidata data is reused under CC0 and Getty ULAN data under ODC-By 1.0; pinned revision or response hashes are retained. Other sources enter published data only when their registered allowed_operations permit it.' },
    footerScope: { zh: '开放研究原型 · 候选数据不构成完整或权威的全球建筑史。', en: 'Open research prototype · Candidate data is not a complete or authoritative global architectural history.' },
    backHome: { zh: '返回 CuriousArc 实验室', en: 'Back to CuriousArc Lab' },
    closeDetail: { zh: '关闭详情', en: 'Close details' },
    initErrorTitle: { zh: '数据浏览器未能初始化', en: 'The data browser could not initialize' },
    initErrorCopy: { zh: '请通过本地 HTTP 服务器或 GitHub Pages 打开；静态说明仍可阅读。', en: 'Open through a local HTTP server or GitHub Pages; the static methodology remains readable.' },
    sourceCount: { zh: '{count} 个登记来源', en: '{count} registered sources' },
    resultCount: { zh: '共匹配 {shown} / {total} 条记录', en: 'Matched {shown} of {total} catalog records' },
    noChineseLabel: { zh: '中文来源名缺失', en: 'No source Chinese label' },
    claimsCount: { zh: '{count} 条主张', en: '{count} claims' },
    creditsCount: { zh: '{count} 项候选署名', en: '{count} candidate credits' },
    linkedWorksCount: { zh: '{count} 件关联作品', en: '{count} linked works' },
    worksPending: { zh: '作品待补', en: 'Works not yet catalogued' },
    worksPendingNote: { zh: '这位建筑师的作品尚未收录到库中。', en: "This architect's works are not yet in the catalog." },
    countryCode: { zh: '国家代码 {code}', en: 'Country code {code}' },
    detailsFor: { zh: '{type}详情', en: '{type} details' },
    detailRegion: { zh: '宏观区域', en: 'Macroregion' },
    detailVerification: { zh: '核验状态', en: 'Verification state' },
    detailConfidence: { zh: '来源映射置信度', en: 'Source-mapping confidence' },
    detailExternalId: { zh: '外部标识', en: 'External identifier' },
    detailCountryCode: { zh: '国家代码', en: 'Country code' },
    detailPlace: { zh: '地点', en: 'Place' },
    detailPeriod: { zh: '来源派生时期', en: 'Source-derived period' },
    detailWorkType: { zh: '作品类型', en: 'Work type' },
    detailTypeMapping: { zh: '类型映射', en: 'Type mapping' },
    detailCoordinates: { zh: '来源坐标', en: 'Source coordinates' },
    detailNameStatus: { zh: '中文名状态', en: 'Chinese-name state' },
    detailRoles: { zh: '来源职业映射', en: 'Source occupation mapping' },
    detailCredits: { zh: '候选署名', en: 'Candidate credits' },
    detailWorks: { zh: '关联作品', en: 'Linked works' },
    detailPracticeAffiliations: { zh: '事务所 / Practices', en: 'Practices' },
    detailRelations: { zh: '待审知识传递线索', en: 'Knowledge-transfer review clues' },
    detailClaims: { zh: '字段级证据主张', en: 'Field-level evidence claims' },
    claimsLoading: { zh: '正在按需核验并载入 {count} 条字段级主张…', en: 'Verifying and loading {count} field-level claims on demand…' },
    claimsUnavailable: { zh: '字段级证据暂时无法载入；实体与关系摘要仍可浏览，未绕过完整性校验。', en: 'Field-level evidence is temporarily unavailable. Entity and relation summaries remain usable, and integrity checks were not bypassed.' },
    claimsRetry: { zh: '重试载入证据', en: 'Retry evidence load' },
    unresolvedCredits: { zh: '未解析署名', en: 'Unresolved credits' },
    unresolvedCreditCopy: { zh: '来源 P84 中仍有 {count} 个贡献者未能安全映射为双语实体；不会静默丢弃或并入其他署名。', en: '{count} contributor(s) in source P84 could not be safely mapped to bilingual entities; they are neither dropped nor merged into another credit.' },
    openPinnedSource: { zh: '打开固定修订来源', en: 'Open pinned revision source' },
    sourceRecord: { zh: '来源记录 {id}', en: 'Source record {id}' },
    relationReviewOnly: { zh: '仅待审 · 不能证明师承', en: 'Review only · does not establish lineage' },
    noData: { zh: '未记录', en: 'Not recorded' },
    unknown: { zh: '未知', en: 'Unknown' },
    sourceHome: { zh: '来源主页 ↗', en: 'Source home ↗' },
    licenseLabel: { zh: '元数据许可', en: 'Metadata license' },
    adapterLabel: { zh: '适配器', en: 'Adapter' },
    reuseDecision: { zh: '项目复用决策', en: 'Project reuse decision' },
    rightsOperations: { zh: '允许的操作', en: 'Allowed operations' },
    operationDownload: { zh: '下载', en: 'Download' },
    operationSnapshot: { zh: '保留快照', en: 'Retain snapshot' },
    operationDerive: { zh: '派生字段', en: 'Derive fields' },
    operationPublishMetadata: { zh: '再发布元数据', en: 'Republish metadata' },
    operationPublishText: { zh: '再发布文本', en: 'Republish text' },
    operationPublishMedia: { zh: '再发布媒体', en: 'Republish media' },
    operationAllowed: { zh: '允许', en: 'Allowed' },
    operationBlocked: { zh: '不允许', en: 'Not allowed' },
    rightsNote: { zh: '署名与例外说明', en: 'Attribution and exceptions' },
    knownBias: { zh: '已知边界', en: 'Known boundary' },
    relationEvidence: { zh: '审计这条关系', en: 'Audit this relation' },
    relationDetail: { zh: '关系证据详情', en: 'Relation evidence detail' },
    relationFrom: { zh: '待审前序人物', en: 'Review predecessor' },
    relationTo: { zh: '待审后续人物', en: 'Review successor' },
    relationType: { zh: '原始关系类型', en: 'Raw relation type' },
    relationReviewGate: { zh: '复核门槛', en: 'Review gate' },
    relationRejectionReason: { zh: '需要人工分类，并补充更强的关系证据。', en: 'Requires human classification and stronger relationship evidence.' },
    relationEndpoints: { zh: '关系端点', en: 'Relation endpoints' },
    claimObject: { zh: '主张对象', en: 'Claim object' },
    claimQualifiers: { zh: '主张限定信息', en: 'Claim qualifiers' },
    evidenceItem: { zh: '证据 {index}/{total}', en: 'Evidence {index}/{total}' },
    evidenceSource: { zh: '来源登记项', en: 'Source registry entry' },
    sourceRecordPlain: { zh: '原生记录', en: 'Native record' },
    nativeField: { zh: '原生字段', en: 'Native field' },
    sourceLocator: { zh: '来源定位符', en: 'Source locator' },
    snapshotId: { zh: '快照标识', en: 'Snapshot ID' },
    recordHash: { zh: '规范记录哈希', en: 'Canonical record hash' },
    extractionMethod: { zh: '提取方式', en: 'Extraction method' },
    supportAndRank: { zh: '支持类型 / 等级', en: 'Support / rank' },
    evidenceReferences: { zh: '{count} 条原始参考来源', en: '{count} source references' },
    evidenceQualifiers: { zh: '{count} 项原始限定信息', en: '{count} source qualifiers' },
    referenceLink: { zh: '参考链接 {index}', en: 'Reference link {index}' },
    noQualifiers: { zh: '无主张限定信息', en: 'No claim qualifiers' },
    fixtureOnly: { zh: '仅离线样例', en: 'Offline sample only' },
    notImplemented: { zh: '未实现', en: 'Not implemented' },
    tested: { zh: '已测试', en: 'Tested' },
    productionReady: { zh: '可生产', en: 'Production ready' },
    rawRelation: { zh: '原始 student_of_recorded 候选', en: 'Raw student_of_recorded candidate' },
    themeToggleAriaDark: { zh: '切换深色模式', en: 'Switch to dark mode' },
    themeToggleAriaLight: { zh: '切换浅色模式', en: 'Switch to light mode' },
    themeToggleTitleDark: { zh: '深色模式', en: 'Dark mode' },
    themeToggleTitleLight: { zh: '浅色模式', en: 'Light mode' },
    langToggleAria: { zh: 'Switch to English', en: '切换到中文' },
  };

  const ENUMS = {
    entity_type: {
      work: { zh: '建筑', en: 'Work' },
      person: { zh: '人物', en: 'Person' },
      practice: { zh: '事务所', en: 'Practice' },
      place: { zh: '地点', en: 'Place' },
      relation: { zh: '关系', en: 'Relation' },
    },
    region: {
      east_asia: { zh: '东亚', en: 'East Asia' },
      south_asia: { zh: '南亚', en: 'South Asia' },
      southeast_asia: { zh: '东南亚', en: 'Southeast Asia' },
      central_west_asia: { zh: '中亚与西亚', en: 'Central & West Asia' },
      africa: { zh: '非洲', en: 'Africa' },
      europe: { zh: '欧洲', en: 'Europe' },
      north_america: { zh: '北美洲', en: 'North America' },
      latin_america_caribbean: { zh: '拉丁美洲与加勒比', en: 'Latin America & Caribbean' },
      oceania: { zh: '大洋洲', en: 'Oceania' },
      unknown: { zh: '区域待补', en: 'Region pending' },
    },
    verification_status: {
      candidate: { zh: '候选', en: 'Candidate' },
      verified: { zh: '已核验', en: 'Verified' },
      contested: { zh: '有争议', en: 'Contested' },
      declined: { zh: '已拒绝', en: 'Declined' },
    },
    work_type: {
      building: { zh: '建筑物', en: 'Building' },
      building_complex: { zh: '建筑群', en: 'Building complex' },
      infrastructure: { zh: '基础设施', en: 'Infrastructure' },
      landscape: { zh: '景观', en: 'Landscape' },
      monument: { zh: '纪念性建筑', en: 'Monument' },
      urban_plan: { zh: '城市规划', en: 'Urban plan' },
      unknown: { zh: '类型未知', en: 'Type unknown' },
    },
    work_type_mapping_status: {
      mapped_exact: { zh: '精确映射', en: 'Exact mapping' },
      ambiguous: { zh: '含混', en: 'Ambiguous' },
      unmapped: { zh: '未映射', en: 'Unmapped' },
    },
    period: {
      before_1000: { zh: '1000 年以前', en: 'Before 1000' },
      '1000_1499': { zh: '1000–1499', en: '1000–1499' },
      '1500_1799': { zh: '1500–1799', en: '1500–1799' },
      '1800_1918': { zh: '1800–1918', en: '1800–1918' },
      '1919_1945': { zh: '1919–1945', en: '1919–1945' },
      '1946_1979': { zh: '1946–1979', en: '1946–1979' },
      '1980_1999': { zh: '1980–1999', en: '1980–1999' },
      '2000_present': { zh: '2000–至今', en: '2000–present' },
      unknown: { zh: '时期未知', en: 'Period unknown' },
    },
    name_zh_status: {
      source_label_candidate: { zh: '来源中文名候选', en: 'Candidate source Chinese label' },
      missing: { zh: '中文来源名缺失', en: 'Source Chinese label missing' },
      reviewed: { zh: '中文名已复核', en: 'Chinese label reviewed' },
    },
    role: {
      architect: { zh: '建筑师', en: 'Architect' },
      master_builder: { zh: '营造师', en: 'Master builder' },
      engineer: { zh: '工程师', en: 'Engineer' },
      landscape_architect: { zh: '景观建筑师', en: 'Landscape architect' },
      urban_planner: { zh: '城市规划师', en: 'Urban planner' },
      designer: { zh: '设计师', en: 'Designer' },
      educator: { zh: '教育者', en: 'Educator' },
      craftsperson: { zh: '工艺从业者', en: 'Craftsperson' },
      patron: { zh: '赞助人', en: 'Patron' },
      historian: { zh: '历史学者', en: 'Historian' },
      unknown: { zh: '未映射职业', en: 'Unmapped occupation' },
    },
    rejection_reason: {
      missing_english_label: { zh: '缺少英文来源名', en: 'Missing English source label' },
    },
    scope: {
      architecture: { zh: '建筑', en: 'Architecture' },
      archives: { zh: '档案', en: 'Archives' },
      authorities: { zh: '权威实体', en: 'Authorities' },
      authors: { zh: '作者', en: 'Authors' },
      bibliography: { zh: '书目', en: 'Bibliography' },
      citations: { zh: '引文', en: 'Citations' },
      collections: { zh: '馆藏', en: 'Collections' },
      coordinates: { zh: '坐标', en: 'Coordinates' },
      coverage_control: { zh: '覆盖控制', en: 'Coverage control' },
      credits: { zh: '署名', en: 'Credits' },
      curriculum: { zh: '课程', en: 'Curriculum' },
      dates: { zh: '日期', en: 'Dates' },
      digital_objects: { zh: '数字对象', en: 'Digital objects' },
      doi: { zh: 'DOI', en: 'DOI' },
      external_ids: { zh: '外部标识', en: 'External IDs' },
      global_survey: { zh: '全球综述', en: 'Global survey' },
      historic_names: { zh: '历史名称', en: 'Historic names' },
      institutions: { zh: '机构', en: 'Institutions' },
      landscape: { zh: '景观', en: 'Landscape' },
      materials: { zh: '材料', en: 'Materials' },
      media_candidates: { zh: '媒体候选', en: 'Media candidates' },
      muslim_societies: { zh: '穆斯林社会', en: 'Muslim societies' },
      names: { zh: '名称', en: 'Names' },
      people: { zh: '人物', en: 'People' },
      periodicals: { zh: '期刊', en: 'Periodicals' },
      place_hierarchy: { zh: '地点层级', en: 'Place hierarchy' },
      places: { zh: '地点', en: 'Places' },
      planning: { zh: '规划', en: 'Planning' },
      practices: { zh: '事务所', en: 'Practices' },
      preservation: { zh: '保护', en: 'Preservation' },
      project_history: { zh: '项目历史', en: 'Project history' },
      publications: { zh: '出版物', en: 'Publications' },
      references: { zh: '参考文献', en: 'References' },
      relationships: { zh: '关系', en: 'Relationships' },
      retractions: { zh: '撤稿', en: 'Retractions' },
      roles: { zh: '角色', en: 'Roles' },
      sites: { zh: '建筑地点', en: 'Sites' },
      styles: { zh: '风格', en: 'Styles' },
      techniques: { zh: '技术', en: 'Techniques' },
      topics: { zh: '主题', en: 'Topics' },
      updates: { zh: '更新', en: 'Updates' },
      work_names: { zh: '作品名称', en: 'Work names' },
      work_types: { zh: '作品类型', en: 'Work types' },
      works: { zh: '作品', en: 'Works' },
    },
    adapter_status: {
      fixture_only: { zh: '仅离线样例', en: 'Offline sample only' },
      not_implemented: { zh: '未实现', en: 'Not implemented' },
      tested: { zh: '已测试', en: 'Tested' },
      production_ready: { zh: '可生产', en: 'Production ready' },
      discovery_only: { zh: '仅用于发现', en: 'Discovery only' },
      blocked_bulk: { zh: '批量接入受阻', en: 'Bulk access blocked' },
    },
    reuse_class: {
      structured_ingest_allowed: { zh: '允许结构化接入', en: 'Structured ingest allowed' },
      metadata_ingest_only: { zh: '仅元数据接入', en: 'Metadata ingest only' },
      unknown_fail_closed: { zh: '权利未知，拒绝接入', en: 'Unknown rights, fail closed' },
      discovery_and_citation_only: { zh: '仅发现与引用', en: 'Discovery and citation only' },
    },
    relation_type: {
      student_of_recorded: { zh: '学习记录', en: 'Study record' },
      doctoral_advisor: { zh: '博士指导', en: 'Doctoral supervision' },
      professional_collaborator: { zh: '职业合作', en: 'Professional collaboration' },
      documented_influence: { zh: '影响记录', en: 'Recorded influence' },
      worked_at_practice: { zh: '任职于', en: 'Employed by' },
      worked_for: { zh: '为其工作', en: 'Worked for' },
      employer_candidate: { zh: '任职线索 · 雇主指向任职者（待核）', en: 'Employment lead · Employer to employee (unverified)' },
      cofounded_with: { zh: '创办事务所', en: 'Founded practice' },
      formal_teacher: { zh: '教学记录', en: 'Teaching record' },
      master_of_apprentice: { zh: '学徒记录', en: 'Apprenticeship record' },
      teacher: { zh: '教学', en: 'Taught' },
      mentor: { zh: '导师指导', en: 'Mentored' },
      apprentice: { zh: '学徒实践', en: 'Apprenticeship' },
      office: { zh: '事务所任职', en: 'Office employment' },
      founders: { zh: '共同创立', en: 'Co-founders' },
      project: { zh: '项目合作', en: 'Project partners' },
      teaching: { zh: '共同执教', en: 'Co-teachers' },
      influence: { zh: '影响', en: 'Influence' },
      successor: { zh: '项目接续', en: 'Succession' },
    },
    predicate: {
      student_of_recorded: { zh: '来源记录的学习关系', en: 'Source-recorded student relation' },
      worked_for: { zh: '来源记录的门下任职', en: 'Source-recorded employment-under' },
      credited_contributor: { zh: '来源署名贡献者', en: 'Source-credited contributor' },
      unresolved_credited_contributor: { zh: '未解析来源署名', en: 'Unresolved source credit' },
      field_coordinates: { zh: '来源坐标', en: 'Source coordinates' },
      field_country_code: { zh: '来源国家代码', en: 'Source country code' },
      field_name_en: { zh: '英文来源名', en: 'English source label' },
      field_name_zh: { zh: '中文来源名', en: 'Chinese source label' },
      field_work_type: { zh: '来源作品类型', en: 'Source work type' },
      source_name_en: { zh: '英文来源名', en: 'English source label' },
      source_name_zh: { zh: '中文来源名', en: 'Chinese source label' },
      source_coordinates: { zh: '来源坐标', en: 'Source coordinates' },
      source_country_code: { zh: '来源国家代码', en: 'Source country code' },
      source_work_type: { zh: '来源作品类型', en: 'Source work type' },
      source_architect_credit: { zh: '来源建筑师署名', en: 'Source architect credit' },
      source_inception: { zh: '来源成立 / 起始时间', en: 'Source inception date' },
      source_official_opening: { zh: '来源正式开放时间', en: 'Source official opening date' },
    },
  };

  let language = typeof navigator !== 'undefined' && navigator.language && !/^zh/i.test(navigator.language)
    ? 'en' : 'zh';

  function t(key, vars) {
    const value = STRINGS[key];
    let text = value ? value[language] : key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.replaceAll('{' + name + '}', String(vars[name]));
      });
    }
    return text;
  }

  function enumLabel(group, value) {
    const row = ENUMS[group] && ENUMS[group][value];
    return row ? row[language] : (value == null || value === '' ? t('unknown') : String(value));
  }

  function pick(zh, en) {
    if (language === 'zh') return zh || en || t('unknown');
    return en || zh || t('unknown');
  }

  function name(entity) {
    const translated = entity && (entity.readingProfile || entity.reading);
    // Keep the featured name consistent across search, credits and the drawer.
    // The original labels stay available in the search index and source record.
    return pick(translated?.zh || entity?.name_zh, translated?.en || entity?.name_en);
  }

  function secondaryName(entity) {
    if (!entity) return '';
    const primary = name(entity);
    const translated = entity.readingProfile || entity.reading;
    const alternate = language === 'zh' ? translated?.en || entity.name_en : translated?.zh || entity.name_zh;
    return alternate && alternate !== primary ? alternate : '';
  }

  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  function applyThemeUi() {
    const button = document.getElementById('theme-toggle');
    if (!button) return;
    const dark = isDark();
    button.setAttribute('aria-label', t(dark ? 'themeToggleAriaLight' : 'themeToggleAriaDark'));
    button.setAttribute('title', t(dark ? 'themeToggleTitleLight' : 'themeToggleTitleDark'));
  }

  function applyStatic() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('metaDescription'));
    document.querySelectorAll('[data-i18n]').forEach(function (element) {
      const key = element.getAttribute('data-i18n');
      if (STRINGS[key]) element.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (element) {
      element.setAttribute('placeholder', t(element.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(function (element) {
      element.setAttribute('aria-label', t(element.getAttribute('data-i18n-aria-label')));
    });
    const langButton = document.getElementById('lang-toggle');
    if (langButton) {
      langButton.textContent = language === 'zh' ? 'EN' : '中';
      langButton.setAttribute('aria-label', t('langToggleAria'));
      langButton.setAttribute('title', language === 'zh' ? 'English' : '中文');
    }
    applyThemeUi();
  }

  function setLanguage(next) {
    language = next === 'en' ? 'en' : 'zh';
    try { localStorage.setItem(LANG_KEY, language); } catch (_) {}
    applyStatic();
    window.dispatchEvent(new CustomEvent('architecturehistory:languagechange', {
      detail: { language: language },
    }));
  }

  function toggleLanguage() {
    setLanguage(language === 'zh' ? 'en' : 'zh');
  }

  function setTheme(dark, remember = true) {
    document.documentElement.classList.toggle('dark', dark);
    try { if (remember) localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch (_) {}
    applyThemeUi();
    window.dispatchEvent(new CustomEvent('architecturehistory:themechange', {
      detail: { dark: dark },
    }));
  }

  function wire() {
    const langButton = document.getElementById('lang-toggle');
    if (langButton) langButton.addEventListener('click', toggleLanguage);
    const themeButton = document.getElementById('theme-toggle');
    if (themeButton) themeButton.addEventListener('click', function () {
      setTheme(!isDark());
    });
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (event) {
        if (!localStorage.getItem(THEME_KEY) && !localStorage.getItem('qrost-home-theme')) setTheme(event.matches, false);
      });
    } catch (_) {}
  }

  try {
    const saved = localStorage.getItem(LANG_KEY) || localStorage.getItem('qrost-home-lang');
    if (saved === 'zh' || saved === 'en') language = saved;
  } catch (_) {}

  document.addEventListener('DOMContentLoaded', function () {
    applyStatic();
    wire();
  });

  window.ARCH_I18N = {
    STRINGS: STRINGS,
    ENUMS: ENUMS,
    t: t,
    enumLabel: enumLabel,
    pick: pick,
    name: name,
    secondaryName: secondaryName,
    getLanguage: function () { return language; },
    setLanguage: setLanguage,
    applyStatic: applyStatic,
  };
})();
