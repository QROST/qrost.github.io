/* Bilingual (zh/en) labels + enum-label resolution. window.SHELTERCATS_I18N
   Enum labels come from assets/data/enums.json (loaded by data-loader); UI strings
   live here. Mirrors the i18n API used across the other lab demos. */
(function () {
  'use strict';
  var KEY = 'shelter-cats-lang';
  var lang = /^zh/i.test(window.navigator && window.navigator.language) ? 'zh' : 'en';
  try {
    var stored = localStorage.getItem(KEY) || localStorage.getItem('qrost-home-lang');
    if (stored === 'zh' || stored === 'en') lang = stored;
  } catch (e) {}
  var listeners = [];

  var L = {
    zh: {
      navBrand: '收容所猫咪档案', navMap: '地图', navBrowse: '档案', navAbout: '来源', theme: '切换明暗模式',
      snapshot: '收录日期', heroTitle: '收容所猫咪档案',
      heroSub: '这里保存着猫咪入所、在所和待领养时的记录。', heroNote: '查看各家机构的最新领养名单 ↓',
      kpiCats: '档案', kpiAdoptable: '当时待领养', kpiPhotos: '照片', kpiShelters: '收容所', kpiRegions: '地区',
      mapTitle: '收容所地图', mapReset: '全图', mapSub: '点城市或圆点筛选档案，点「领养页」查看机构公布的最新情况。',
      mapUnavailable: '地图暂时不可用，仍可按城市选择档案或前往领养页。',
      mapSizeLegend: '猫咪记录数（只）', mapCountAll: '当前计数包含已领养 / 下架记录。', mapCountActive: '当前计数不含已领养 / 下架记录。',
      mapSizeNote: '其他筛选不影响圆点和城市计数。',
      mapTouchEnable: '移动地图', mapTouchDisable: '锁定地图（可滚动页面）',
      city: '城市', archiveCount: '档案数', official: '机构官网', checked: '领养入口核对', mAdopt: '领养页',
      browseTitle: '猫咪档案', viewMode: '档案封面', photoFirst: '照片优先', allPixels: '像素画像', pixel: '像素',
      filtersReset: '重置', nearMe: '离我最近', nearMeOn: '已按距离排序',
      locationNote: '按距离排序时，位置仅用于本页计算。重置后清除。',
      locationPending: '正在定位', locationDenied: '定位权限被拒绝。',
      locationTimeout: '定位超时，请重试。', locationUnavailable: '暂时无法获取位置，请稍后再试。',
      fColor: '颜色', fPattern: '花纹', fCoat: '毛长', fAge: '年龄', fSex: '性别', fSource: '档案类型', fRegion: '地区',
      searchPh: '搜索名字、编号、品种、城市或收容所', sortNewest: '最新收录', sortName: '名字', sortAge: '当时年龄',
      anyColor: '全部颜色', anyPattern: '全部花纹', anyCoat: '全部毛长', anyAge: '全部年龄', anySex: '全部性别', anyRegion: '全部地区', anySource: '全部类型',
      listing: '领养名单', intake: '入所记录', shelter: '在所记录',
      archivedListed: '当时待领养', archivedAdopted: '已领养', archivedRemoved: '已下架',
      includeAdopted: '含已领养和下架记录', ariaSort: '排序方式', mClose: '关闭',
      aboutTitle: '数据来源', aboutSummary: '各地公开数据的收录范围不同。资料按当时状态保存，数量只代表这次采集的样本。',
      aboutStatus: '「暂用名」可能是档案系统补的昵称，核对时请使用编号。有出生年月的猫按首次收录月份估算年龄。「已下架」仅表示下一轮采集未再见到这条记录，可能受查询时间和条数限制影响。无法据此判断是否已领养。',
      detail_montgomery_md: '蒙哥马利县公开的待领养猫咪。',
      detail_sonoma_ca: '索诺马县近 60 天入所的在所猫咪，每轮最多 60 条。',
      detail_king_county_wa: '金县失物与领养目录中标记为待领养的猫咪。',
      detail_austin_tx: '奥斯汀近 45 天的入所记录，每轮最多 60 条，未确认待领养。',
      detail_zaragoza_es: '萨拉戈萨市领养目录中的猫咪，每轮最多 80 条。',
      mGen: '像素画像', mGenNote: '档案中的毛色、花纹和体型可能由原始描述推断。像素画像仅作示意。',
      mPersona: '想象中的性格', mPersonaNote: '以下是根据档案编写的趣味设定，不代表收容所的行为评估。',
      mGood: '爱好', mQuirk: '小怪癖', mDetails: '收录时的资料', mPhoto: '存档照片', mSource: '原始数据',
      modalNote: '这是一条历史记录。当前待领养猫咪请到机构官网查询。',
      onlyPhotos: '有存档照片', nickname: '暂用名', detID: '档案编号', detBreed: '品种', detAge: '当时年龄', detBirth: '估计出生日期', detSex: '性别', detColor: '颜色',
      detPattern: '花纹', detCoat: '毛长', detSize: '体型', detStatus: '当时状态', detShelter: '收容所', detSeen: '首次收录',
      noResults: '没有匹配的档案。可减少筛选条件或重置。', noPhoto: '没有存档照片', unknown: '未知',
      resultsRange: '显示 {start}–{end}', pageRange: '第 {page} / {pages} 页',
      previous: '上一页', next: '下一页', pagination: '猫咪档案分页', retry: '重试',
      partialResults: '仅含已加载记录', partialEmpty: '部分地区的档案尚未加载，请重试。',
      partialData: '已加载 {loaded} / {total} 份档案。以下地区暂未计入地图及统计',
      errTitle: '档案加载失败', errBody: '请检查网络后重试。已加载的档案会继续保留。',
      footUpdated: '收录截至', footDisclaimer: '领养状态请向收容所确认。', backBrowse: '返回档案 ↑'
    },
    en: {
      navBrand: 'Shelter Cats', navMap: 'Map', navBrowse: 'Browse', navAbout: 'Sources', theme: 'Toggle light and dark mode',
      snapshot: 'Collected', heroTitle: 'Shelter Cats',
      heroSub: 'An archive of intake records, shelter stays and adoption listings.', heroNote: 'Check current listings with each shelter ↓',
      kpiCats: 'Records', kpiAdoptable: 'Listed then', kpiPhotos: 'Photos', kpiShelters: 'Shelters', kpiRegions: 'Regions',
      mapTitle: 'Shelters', mapReset: 'Fit map', mapSub: 'Choose a city or dot for its archive. Open a shelter’s adoption page for current listings.',
      mapUnavailable: 'Map unavailable. Choose a city below or open a shelter’s adoption page.',
      mapSizeLegend: 'Archived cats', mapCountAll: 'Counts include adopted / removed records.', mapCountActive: 'Counts exclude adopted / removed records.',
      mapSizeNote: 'Only the removal filter affects these counts. The scale stays fixed.',
      mapTouchEnable: 'Move map', mapTouchDisable: 'Lock map (scroll page)',
      city: 'City', archiveCount: 'Count', official: 'Website', checked: 'Adoption links checked', mAdopt: 'Adoption',
      browseTitle: 'Cat archive', viewMode: 'Portraits', photoFirst: 'Photos first', allPixels: 'Pixel portraits', pixel: 'Pixel',
      filtersReset: 'Reset', nearMe: 'Near me', nearMeOn: 'Sorted by distance',
      locationNote: 'Distance sorting uses your location on this page only. Reset clears it.',
      locationPending: 'Getting your location', locationDenied: 'Location permission denied.',
      locationTimeout: 'Location request timed out. Please try again.', locationUnavailable: 'Location unavailable. Please try again later.',
      fColor: 'Color', fPattern: 'Pattern', fCoat: 'Coat', fAge: 'Age', fSex: 'Sex', fSource: 'Record type', fRegion: 'Region',
      searchPh: 'Search name, ID, breed, city or shelter', sortNewest: 'Newest', sortName: 'Name', sortAge: 'Age then',
      anyColor: 'Any color', anyPattern: 'Any pattern', anyCoat: 'Any coat', anyAge: 'Any age', anySex: 'Any sex', anyRegion: 'Any region', anySource: 'All records',
      listing: 'Adoption list', intake: 'Intake', shelter: 'Shelter census',
      archivedListed: 'Listed then', archivedAdopted: 'Adopted', archivedRemoved: 'Removed',
      includeAdopted: 'Include adopted / removed', ariaSort: 'Sort by', mClose: 'Close',
      aboutTitle: 'Data sources', aboutSummary: 'These samples reflect each agency’s records at collection time. Each source covers a different group of cats.',
      aboutStatus: 'Unverified names may be catalog nicknames. Check the record ID. Where a birth month is known, ages are estimated at first collection. “Removed” means a record was absent on the next fetch. Date windows or row limits can explain a missing record. Adoption is unconfirmed.',
      detail_montgomery_md: 'Cats listed for adoption in Montgomery County.',
      detail_sonoma_ca: 'Sonoma County shelter census, intakes within 60 days. Up to 60 per fetch.',
      detail_king_county_wa: 'King County cats marked adoptable in the lost, found and adoption directory.',
      detail_austin_tx: 'Austin intakes within 45 days. Up to 60 per fetch. Availability unknown.',
      detail_zaragoza_es: 'Cats in the Zaragoza municipal adoption directory. Up to 80 per fetch.',
      mGen: 'Pixel portrait', mGenNote: 'Coat, pattern and size may be inferred from source descriptions. Pixel portraits are illustrations.',
      mPersona: 'Imagined personality', mPersonaNote: 'Playful guesses from the archive. The shelter did not supply these traits.',
      mGood: 'Likes', mQuirk: 'Quirks', mDetails: 'At collection', mPhoto: 'Archived photo', mSource: 'Source data',
      modalNote: 'This is a historical record. Check the shelter’s site for current listings.',
      onlyPhotos: 'With photos', nickname: 'Unverified name', detID: 'Record ID', detBreed: 'Breed', detAge: 'Age then', detBirth: 'Estimated birth', detSex: 'Sex', detColor: 'Color',
      detPattern: 'Pattern', detCoat: 'Coat', detSize: 'Size', detStatus: 'Status then', detShelter: 'Shelter', detSeen: 'First archived',
      noResults: 'No matching records. Try fewer filters or reset.', noPhoto: 'No archived photo', unknown: 'Unknown',
      resultsRange: 'Showing {start}–{end}', pageRange: 'Page {page} / {pages}',
      previous: 'Previous', next: 'Next', pagination: 'Archive pages', retry: 'Retry',
      partialResults: 'Loaded records only', partialEmpty: 'Some regions have not loaded. Please retry.',
      partialData: 'Loaded {loaded} / {total} records. The map and counts omit these regions',
      errTitle: 'Archive unavailable', errBody: 'Check your connection and retry. Previously loaded records will remain visible.',
      footUpdated: 'Archived through', footDisclaimer: 'Confirm availability with the shelter.', backBrowse: 'Back to cats ↑'
    }
  };

  var breeds = {
    'Domestic Shorthair': '短毛家猫', 'Domestic Mediumhair': '中长毛家猫', 'Domestic Longhair': '长毛家猫',
    'Comun Europeo': '欧洲家猫', 'Común Europeo': '欧洲家猫', 'Común': '家猫', 'Siamés': '暹罗猫',
    'Mestizo Siamés': '暹罗混种猫', 'Bengal': '孟加拉猫', 'Russian Blue': '俄罗斯蓝猫',
    'American Shorthair': '美国短毛猫', 'Manx': '马恩岛猫'
  };

  function enums() { return (window.SHELTERCATS_DATA && window.SHELTERCATS_DATA.enums) || {}; }

  var I = {
    isEn: function () { return lang === 'en'; },
    lang: function () { return lang; },
    t: function (k) { return (L[lang][k] != null) ? L[lang][k] : (L.en[k] != null ? L.en[k] : k); },
    pick: function (zh, en) { return lang === 'zh' ? (zh || en) : (en || zh); },
    breed: function (name, language) { return (language || lang) === 'zh' ? (breeds[name] || name) : name; },
    age: function (cat) {
      var value = (cat.age_text || '').toLowerCase();
      if (lang === 'zh') {
        value = value.replace(/(\d+)\s*(?:years?|y)\b/g, '$1 岁')
          .replace(/(\d+)\s*(?:months?|mo)\b/g, '$1 个月')
          .replace(/(\d+)\s*weeks?\b/g, '$1 周');
      }
      return value && cat.birth_estimate ? (lang === 'zh' ? '约 ' : '≈ ') + value : value;
    },
    enumLabel: function (group, token) {
      var g = enums()[group];
      if (g && g[token]) return g[token][lang] || g[token].en || token;
      return token || '';
    },
    enumHex: function (token) {
      var g = enums().colors; return (g && g[token] && g[token].hex) || '#8d909b';
    },
    toggleLang: function () {
      lang = (lang === 'en') ? 'zh' : 'en';
      try { localStorage.setItem(KEY, lang); } catch (e) {}
      apply(); listeners.forEach(function (cb) { try { cb(lang); } catch (e) {} });
    },
    onChange: function (cb) { listeners.push(cb); },
    apply: function () { apply(); }
  };

  function apply() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = I.t(el.getAttribute('data-i18n')); if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var v = I.t(el.getAttribute('data-i18n-ph')); if (v != null) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = I.t(el.getAttribute('data-i18n-aria')); if (v != null) el.setAttribute('aria-label', v);
    });
    var lt = document.getElementById('lang-toggle');
    if (lt) {
      lt.textContent = (lang === 'en') ? '中' : 'EN';
      lt.setAttribute('aria-label', lang === 'en' ? '中文' : 'English');
    }
    document.title = I.t('navBrand') + ' · CuriousArc';
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh' : 'en');
  }

  window.SHELTERCATS_I18N = I;
})();
