/* Bilingual reading list, separate from the pinned catalog. Every work and
 * link is traceable to its own publication. Numeric keys reuse catalog IDs.
 * Slugs identify new readings. Years refer to the phase cited by the source.
 * For directed links, the first person taught, influenced or employed the second.
 */
window.ARCH_READING = (function () {
  'use strict';
  const people = {}, sources = {}, works = [], relations = [];
  function person(key, qid, zh, en, aliases = '') {
    if (people[key]) throw new Error('Duplicate person key ' + key);
    people[key] = { id: qid ? 'person-wd-q' + qid : 'person-reading-' + key, zh, en, aliases };
  }
  function source(key, zh, en, url) {
    if (sources[key]) throw new Error('Duplicate source key ' + key);
    sources[key] = { zh, en, url };
  }
  function prize(key, path, year) {
    source(key, '普利兹克建筑奖 · ' + year, 'Pritzker Prize · ' + year,
      'https://www.pritzkerprize.com/laureates/' + path);
  }
  function work(key, ref, year, region, zh, en, cityZh, cityEn, ...authors) {
    works.push({ id: typeof key === 'number' ? 'work-wd-q' + key : 'work-reading-' + key,
      ref, year, region, zh, en, cityZh, cityEn, authors: authors.map(code => people[code].id) });
  }
  function phase(code, zh, en, ref) {
    const item = works.at(-1);
    if (!item.phases) item.phases = {};
    item.phases[people[code].id] = { zh, en, ref };
  }
  function institution(qid) {
    works.at(-1).institution = 'work-wd-q' + qid;
  }
  function link(ref, from, type, to, zh, en) {
    relations.push({ ref, from_id: people[from].id, to_id: people[to].id, type, zh, en });
  }
  const east = 'east_asia', south = 'south_asia', eu = 'europe', us = 'north_america';
  const latin = 'latin_america_caribbean', africa = 'africa';

  person('liu', 132988850, '刘家琨', 'Liu Jiakun', '劉家琨 Jiakun Liu 家琨建筑 Jiakun Architects');
  person('tang', null, '汤桦', 'Tang Hua', '湯樺 Hua Tang');
  person('wang', 336620, '王澍', 'Wang Shu', 'Shu Wang 业余建筑工作室 Amateur Architecture Studio');
  person('lu', 16239806, '陆文宇', 'Lu Wenyu', '陸文宇 Wenyu Lu 业余建筑工作室 Amateur Architecture Studio');
  person('chang', 8061253, '张永和', 'Yung Ho Chang', '張永和 Zhang Yonghe Yonghe Zhang 非常建筑 FCJZ');
  person('lijia', null, '鲁力佳', 'Lijia Lu', '魯力佳 Lu Lijia 非常建筑 FCJZ');
  person('zhang', 39608510, '张轲', 'Zhang Ke', '張軻 Ke Zhang 标准营造 ZAO standardarchitecture');
  person('li', null, '李虎', 'Li Hu', 'OPEN Architecture');
  person('huang', null, '黄文菁', 'Huang Wenjing', '黃文菁 OPEN Architecture');
  person('lin', 467140, '林徽因', 'Lin Huiyin', '林徽音 Huiyin Lin');
  person('liang', 71874, '梁思成', 'Liang Sicheng', 'Sicheng Liang');
  person('cret', 674082, '保罗·菲利普·克雷特', 'Paul Philippe Cret', '保罗·克瑞 克雷');
  person('rem', 232364, '雷姆·库哈斯', 'Rem Koolhaas', '庫哈斯 库哈思 OMA 大都会建筑事务所');
  person('ole', 67031, '奥雷·舍人', 'Ole Scheeren', '奥雷·舍伦 OMA');
  person('gianotten', null, '大卫·吉安诺登', 'David Gianotten', 'OMA');
  person('zaha', 47780, '扎哈·哈迪德', 'Zaha Hadid', '萨哈·哈迪德 扎哈哈迪德 扎哈·哈迪特 薩哈·哈帝 ZHA');
  person('elia', 1658487, '埃利亚·曾格里斯', 'Elia Zenghelis', 'OMA');
  person('yamamoto', 3432036, '山本理显', 'Riken Yamamoto', '山本理顕 山本理顯');
  person('hara', 2739984, '原广司', 'Hiroshi Hara', '原広司');
  person('ito', 333585, '伊东丰雄', 'Toyo Ito', '伊東豊雄 伊东豊雄 伊東豐雄');
  person('kikutake', 1352623, '菊竹清训', 'Kiyonori Kikutake', '菊竹清訓');
  person('sejima', 253350, '妹岛和世', 'Kazuyo Sejima', '妹島和世 SANAA');
  person('nishi', 369645, '西泽立卫', 'Ryue Nishizawa', '西沢立衛 西澤立衛 SANAA');
  person('tange', 151794, '丹下健三', 'Kenzō Tange');
  person('isozaki', 317135, '矶崎新', 'Arata Isozaki', '磯崎新');
  person('ban', 526725, '坂茂', 'Shigeru Ban');
  person('gastines', 19945063, '让·德·加斯丁', 'Jean de Gastines');
  person('philip', 42309284, '菲利普·古穆奇扬', 'Philip Gumuchdjian');
  person('hejduk', 1270804, '约翰·海杜克', 'John Hejduk', '约翰·黑杜克');
  person('eisenman', 317164, '彼得·艾森曼', 'Peter Eisenman', '埃森曼');
  person('tschumi', 123966, '伯纳德·屈米', 'Bernard Tschumi', '伯纳德·屈密 贝尔纳·楚米');
  person('scofidio', 15713956, '里卡多·斯科菲迪奥', 'Ricardo Scofidio');
  person('williams', 47074862, '托德·威廉姆斯', 'Tod Williams');
  person('agrest', null, '戴安娜·阿格雷斯特', 'Diana Agrest');
  person('doshi', 380449, '巴克里希纳·多西', 'Balkrishna Doshi', 'B. V. Doshi 多希');
  person('kahn', 210134, '路易·康', 'Louis Kahn', '路易斯·康 路易·卡恩 路易斯·卡恩 Louis I. Kahn');
  person('corb', 4724, '勒·柯布西耶', 'Le Corbusier', '柯布西埃 勒柯布西耶 Le Corbu');
  person('pierre', 115575, '皮埃尔·让纳雷', 'Pierre Jeanneret');
  person('kere', 99416, '弗朗西斯·凯雷', 'Diébédo Francis Kéré', '迪埃贝多·弗朗西斯·凯雷 弗朗西斯·凯莱');
  person('radic', 12220731, '斯米尔扬·拉迪奇·克拉克', 'Smiljan Radić Clarke', '斯米扬·拉迪奇 Smiljan Radić');
  person('correa', null, '马塞拉·科雷亚', 'Marcela Correa');
  person('aravena', 3609433, '亚历杭德罗·阿拉维纳', 'Alejandro Aravena', '阿拉维那 ELEMENTAL');
  person('vassal', 18285075, '让-菲利普·瓦萨尔', 'Jean-Philippe Vassal');
  person('lacaton', 18285074, '安妮·拉卡顿', 'Anne Lacaton', '安妮·拉卡通');
  person('druot', null, '弗雷德里克·德吕奥', 'Frédéric Druot', '德鲁奥');
  person('hutin', null, '克里斯托夫·于坦', 'Christophe Hutin');
  person('farrell', 16151248, '伊冯·法雷尔', 'Yvonne Farrell', 'Grafton 格拉夫顿');
  person('mcnamara', 21132821, '谢莉·麦克纳马拉', 'Shelley McNamara', 'Grafton 格拉夫顿');
  person('foster', 104898, '诺曼·福斯特', 'Norman Foster', '諾曼·福斯特');
  person('rogers', 237412, '理查德·罗杰斯', 'Richard Rogers', '理查·罗杰斯');
  person('piano', 190148, '伦佐·皮亚诺', 'Renzo Piano');
  person('david', 707020, '大卫·奇普菲尔德', 'David Chipperfield', '戴维·奇普菲尔德');
  person('herzog', 2745982, '雅克·赫尔佐格', 'Jacques Herzog', '赫尔佐格和德梅隆 Herzog & de Meuron');
  person('meuron', 3174960, '皮埃尔·德梅隆', 'Pierre de Meuron', '赫尔佐格和德梅隆 Herzog & de Meuron');
  person('siza', 251365, '阿尔瓦罗·西扎', 'Álvaro Siza', '西萨');
  person('moura', 312831, '爱德华多·索托·德·莫拉', 'Eduardo Souto de Moura', '德莫拉');
  person('otto', 64412, '弗雷·奥托', 'Frei Otto', '弗赖·奥托');
  person('behnisch', 60694, '金特·贝尼施', 'Günter Behnisch');
  person('leonhardt', 71408, '弗里茨·莱昂哈特', 'Fritz Leonhardt');
  person('scott', 457718, '丹尼斯·斯科特·布朗', 'Denise Scott Brown');
  person('venturi', 212312, '罗伯特·文丘里', 'Robert Venturi', '文丘里');
  person('wright', 5604, '弗兰克·劳埃德·赖特', 'Frank Lloyd Wright', '莱特 弗兰克·洛伊德·赖特');
  person('sullivan', 243240, '路易斯·沙利文', 'Louis Sullivan');
  person('mies', 41508, '密斯·凡·德·罗', 'Ludwig Mies van der Rohe', '密斯·凡德罗 密斯·范德罗 密斯凡德罗');
  person('reich', 64648, '莉莉·赖希', 'Lilly Reich', '莉莉·莱希');
  person('barry', 552584, '查尔斯·巴里', 'Charles Barry');
  person('pugin', 313288, '奥古斯塔斯·普金', 'Augustus Pugin');
  person('palladio', 177692, '安德烈亚·帕拉第奥', 'Andrea Palladio', '帕拉迪奥 帕拉第奧');
  person('scamozzi', 309733, '温琴佐·斯卡莫齐', 'Vincenzo Scamozzi', '斯卡默基');

  prize('liu', 'liu-jiakun', '2025');
  prize('wang', '2012', '2012');
  source('campus', '普利兹克建筑奖 · 作品评论', 'Pritzker Prize · Essay', 'https://www.pritzkerprize.com/sites/default/files/file_fields/field_files_inline/2012_essay.pdf');
  source('fcjz', '安邸 AD · 非常建筑', 'AD China · Atelier FCJZ', 'https://www.adstyle.com.cn/ad100/2025/designer_105g66918df43355.html');
  source('split', '麻省理工学院 · 张永和', 'MIT News · Yung Ho Chang', 'https://news.mit.edu/2008/mits-chang-has-three-part-role-major-show-china');
  source('vertical', 'ArchDaily · 垂直玻璃宅', 'ArchDaily · Vertical Glass House', 'https://www.archdaily.com/471261/vertical-glass-house-atelier-fcjz');
  source('liangzhu', 'ArchDaily · 良渚校区', 'ArchDaily · Liangzhu Campus', 'https://www.archdaily.com/1015950/caa-liangzhu-campus-phasen-i-atelier-fcjz');
  source('dune', 'ArchDaily · 沙丘美术馆', 'ArchDaily · UCCA Dune', 'https://www.archdaily.com/907596/ucca-dune-art-museum-open-architecture');
  source('chapel', 'ArchDaily · 山谷音乐厅', 'ArchDaily · Chapel of Sound', 'https://www.archdaily.com/972823/monolithic-concert-hall-open-architecture');
  source('micro', 'ArchDaily · 微杂院', 'ArchDaily · Micro-Yuan’er', 'https://www.archdaily.com/775172/micro-yuaner-zao-standardarchitecture');
  source('penn', '宾夕法尼亚大学 · 林徽因', 'Penn Weitzman · Lin Huiyin', 'https://www.design.upenn.edu/post/architectural-pioneer-receives-her-due');
  source('monument', '清华大学美术学院', 'Academy of Arts & Design, Tsinghua', 'https://www.ad.tsinghua.edu.cn/info/1061/30297.htm');
  source('cctv', 'OMA · 央视总部', 'OMA · CCTV', 'https://www.oma.com/projects/cctv-headquarters');

  work(536955, 'monument', null, east, '人民英雄纪念碑设计方案', 'Monument to the People’s Heroes · Design', '北京', 'Beijing', 'liang', 'lin');
  link('monument', 'lin', 'project', 'liang', '纪念碑以两人的方案为主，也采纳了其他设计意见。', 'Their joint proposal formed the basis of the monument, alongside other proposals.');
  link('penn', 'cret', 'teacher', 'lin', '林徽因于 1924 年赴宾夕法尼亚大学，随克雷特学习。', 'Lin came to Penn in 1924 to study under Cret.');
  link('penn', 'cret', 'teacher', 'liang', '宾大将梁思成和林徽因列为跟随克雷特学习的同辈学生。', 'Penn identifies Liang and Lin among Cret’s students.');
  // Project phases matter. These people appear on the same building decades
  // apart. Only explicit teaching or collaboration records become social links.
  person('wu', 2181682, '吴良镛', 'Wu Liangyong', '吳良鏞 Liangyong Wu');
  person('eliel', 312028, '埃利尔·沙里宁', 'Eliel Saarinen', '埃列爾·薩里寧');
  person('guo', 115616425, '郭黛姮', 'Guo Daiheng', 'Daiheng Guo');
  person('guan', 60991692, '关肇邺', 'Guan Zhaoye', '關肇鄴 Zhaoye Guan');
  person('yang', 11100939, '杨廷宝', 'Yang Tingbao', '楊廷寶 Tingbao Yang');
  person('murphy', 5726174, '亨利·墨菲', 'Henry Killam Murphy', 'Henry Murphy');
  person('feng', 10895406, '冯纪忠', 'Feng Jizhong', '馮紀忠 Jizhong Feng');
  person('yiru', null, '黄一如', 'Huang Yiru', '黃一如 Yiru Huang');
  person('dai', 8947137, '戴复东', 'Dai Fudong', '戴復東 Fudong Dai');
  person('wuls', 62072706, '吴庐生', 'Wu Lusheng', '吳廬生 吴卢生 Lusheng Wu');
  person('liX', 16205885, '李兴钢', 'Li Xinggang', '李興鋼 Xinggang Li');
  source('wu', '清华大学 · 吴良镛年表', 'Tsinghua · Wu Liangyong', 'https://www.tsinghua.edu.cn/info/1182/84567.htm');
  source('juer', '清华大学 · 菊儿胡同', 'Tsinghua · Juer Hutong', 'https://www.tsinghua.edu.cn/info/1824/73546.htm');
  source('guo', '清华大学 · 郭黛姮访谈', 'Tsinghua · Interview with Guo Daiheng', 'https://www.tsinghua.edu.cn/info/1182/50338.htm');
  source('conservation', '清华大学校史馆', 'Tsinghua University History Museum', 'https://xsg.tsinghua.edu.cn/info/1004/1782.htm');
  source('guan', '清华大学 · 关肇邺', 'Tsinghua · Guan Zhaoye', 'https://www.tsinghua.edu.cn/info/1182/45510.htm');
  source('library', '清华大学 · 图书馆沿革', 'Tsinghua · Library history', 'https://www.tsinghua.edu.cn/info/1360/1391.htm');
  source('helou', '上海市松江区政府', 'Songjiang, Shanghai',
    'https://www.songjiang.gov.cn/xwzx/001001/20250514/4e52b5f1-6a74-4b38-a0a3-a4a99b598d4c.html');
  source('tongji', '同济大学 · 吴庐生', 'Tongji · Wu Lusheng', 'https://women.tongji.edu.cn/info/1123/2094.htm');
  source('ruian', '同济大学 · 瑞安楼', 'Tongji · Rui’an Building', 'https://photo.tongji.edu.cn/zt/jzkyd/ral.htm');
  source('stadium', '北京组工 · 李兴钢', 'Beijing · Li Xinggang', 'https://zt.bjdj.gov.cn/rdztarticle/38497.html');
  link('wu', 'liang', 'mentor', 'wu', '1945 年吴良镛成为梁思成的助手，后经梁推荐赴美国匡溪艺术学院深造。', 'Wu assisted Liang in 1945. Liang later recommended him for further study at Cranbrook.');
  link('wu', 'eliel', 'teacher', 'wu', '吴良镛赴匡溪艺术学院学习建筑与城市设计，师从埃利尔·沙里宁。', 'Wu studied architecture and urban design with Eliel Saarinen at Cranbrook.');
  link('juer', 'lin', 'teaching', 'wu', '1946 年清华建筑系初创时，林徽因与吴良镛共同承担教学。', 'Lin and Wu shared teaching duties when Tsinghua’s architecture department opened in 1946.');
  link('guo', 'liang', 'teacher', 'guo', '郭黛姮在清华师从梁思成，后来从事古建筑研究与保护。', 'Guo studied under Liang at Tsinghua and went on to research and conserve historic buildings.');
  link('guan', 'lin', 'mentor', 'guan', '1952 年起，关肇邺在林徽因指导下绘制人民英雄纪念碑的装饰浮雕细部。', 'In 1952 Lin guided Guan in drawing details for the decorative reliefs of the Monument to the People’s Heroes.');
  link('guan', 'liang', 'mentor', 'guan', '1950 年，梁思成选中二年级学生关肇邺，担任任弼时墓设计助手。', 'In 1950 Liang chose Guan, then a second-year student, to assist with the design of Ren Bishi’s tomb.');
  work('juer', 'juer', 1988, east, '菊儿胡同新四合院 · 规划设计', 'Ju’er Hutong · Courtyard housing design', '北京', 'Beijing', 'wu');
  work('leifeng', 'guo', null, east, '雷峰塔重建工程', 'Leifeng Pagoda · Reconstruction', '杭州', 'Hangzhou', 'guo');
  work('liuhe', 'conservation', null, east, '六和塔维修工程', 'Liuhe Pagoda · Conservation', '杭州', 'Hangzhou', 'guo');
  work('yuanming', 'conservation', null, east, '圆明新园', 'New Yuanming Palace', '珠海', 'Zhuhai', 'guo');
  work(232771, 'conservation', null, east, '少林寺扩建工程', 'Shaolin Monastery · Extension', '登封', 'Dengfeng', 'guo');
  phase('guo', '扩建', 'Extension');
  work('tsinghua-library', 'library', null, east, '清华大学图书馆', 'Tsinghua University Library', '北京', 'Beijing', 'murphy', 'yang', 'guan');
  phase('murphy', '1919 · 一期', '1919 · Phase I');
  phase('yang', '1931 · 二期扩建', '1931 · Phase II extension');
  phase('guan', '1991 · 逸夫馆，2016 · 李文正馆', '1991 · West Wing, 2016 · North Wing');
  work('tsinghua-science', 'guan', null, east, '清华大学理学院建筑群', 'Tsinghua University · School of Sciences', '北京', 'Beijing', 'guan');
  work('pku-library', 'guan', null, east, '北京大学图书馆新馆', 'Peking University · New Library', '北京', 'Beijing', 'guan');
  work('xuzhou', 'guan', null, east, '徐州博物馆', 'Xuzhou Museum', '徐州', 'Xuzhou', 'guan');
  work('helou', 'helou', 1986, east, '松江方塔园何陋轩', 'Helou Pavilion, Fangta Garden', '上海', 'Shanghai', 'feng', 'yiru');
  phase('feng', '1986 · 原设计', '1986 · Original design');
  phase('yiru', '2023 · 主持修缮', '2023 · Restoration lead');
  link('helou', 'feng', 'teacher', 'yiru', '黄一如是冯纪忠的学生，后来主持了老师作品何陋轩的修缮。', 'Huang studied under Feng and later led the restoration of his teacher’s Helou Pavilion.');
  link('tongji', 'dai', 'project', 'wuls', '戴复东、吴庐生为同济校园教学楼共同做过方案设计，也合作参加了杭州华侨旅馆竞赛。', 'Dai and Wu worked on teaching buildings at Tongji and collaborated on the Hangzhou Overseas Chinese Hotel competition.');
  work('tongji-ruian', 'ruian', 2000, east, '同济大学瑞安楼', 'Tongji University · Rui’an Building', '上海', 'Shanghai', 'dai', 'wuls');
  work(133525, 'stadium', 2008, east, '国家体育场 · 鸟巢', 'Beijing National Stadium · Bird’s Nest', '北京', 'Beijing', 'liX', 'herzog', 'meuron');
  phase('liX', '中方设计主持人', 'Chinese design lead');
  link('stadium', 'liX', 'project', 'herzog', '李兴钢担任国家体育场中方设计主持人，与赫尔佐格和德梅隆合作。', 'Li led the Chinese design team on the National Stadium, working with Herzog and de Meuron.');
  link('stadium', 'liX', 'project', 'meuron', '李兴钢担任国家体育场中方设计主持人，与德梅隆和赫尔佐格合作。', 'Li led the Chinese design team on the National Stadium, working with de Meuron and Herzog.');

  person('kamara', 105565734, '玛丽亚姆·卡马拉', 'Mariam Issoufou Kamara', 'Mariam Kamara 瑪麗雅姆・卡馬拉 atelier masōmī');
  person('adjaye', 1173530, '戴维·阿贾耶', 'David Adjaye', '大卫·阿贾耶');
  person('esmaili', null, '亚萨曼·埃斯迈利', 'Yasaman Esmaili', 'studio chahar');
  source('hikma', 'ArchDaily · HIKMA', 'ArchDaily · HIKMA',
    'https://www.archdaily.com/920427/hikma-a-religious-and-secular-complex-atelier-masomi-plus-studio-chahar');
  source('kamara', 'ArchDaily · 卡马拉访谈', 'ArchDaily · Mariam Kamara',
    'https://www.archdaily.com/981390/mariam-kamara-could-profoundly-change-design-pedagogy-everywhere');
  link('kamara', 'adjaye', 'mentor', 'kamara', '2018 至 2019 年，阿贾耶在劳力士艺术导师计划中指导卡马拉设计尼亚美的文化中心。', 'Adjaye advised Kamara on a cultural center in Niamey through the 2018–19 Rolex mentoring program.');
  link('hikma', 'kamara', 'project', 'esmaili', '两人合作把尼日尔丹达吉的一座旧清真寺改作图书馆，并在旁边建造了新清真寺。', 'The pair collaborated on a library in a former mosque in Dandaji, Niger, with a new mosque alongside.');
  work('hikma', 'hikma', 2018, africa, '希克玛图书馆与清真寺', 'Hikma · Library and Mosque', '丹达吉', 'Dandaji', 'kamara', 'esmaili');

  work(54854431, 'liu', 2015, east, '西村大院', 'West Village', '成都', 'Chengdu', 'liu');
  work('luyeyuan', 'liu', 2002, east, '鹿野苑石刻艺术博物馆', 'Luyeyuan Stone Sculpture Art Museum', '成都', 'Chengdu', 'liu');
  work('sculpture-dept', 'liu', 2004, east, '四川美术学院雕塑系教学楼', 'Sichuan Fine Arts Institute · Sculpture', '重庆', 'Chongqing', 'liu');
  work('design-dept', 'liu', 2006, east, '四川美术学院新校区设计系', 'Sichuan Fine Arts Institute · Design', '重庆', 'Chongqing', 'liu');
  work('clocks', 'liu', 2007, east, '建川博物馆聚落之钟博物馆', 'Jianchuan Museum Cluster · Museum of Clocks', '成都', 'Chengdu', 'liu');
  work('hu-huishan', 'liu', 2009, east, '胡慧姗纪念馆', 'Hu Huishan Memorial', '成都', 'Chengdu', 'liu');
  work('tianfu', 'liu', 2010, east, '天府软件园交流中心', 'Tianfu Software Park Communication Center', '成都', 'Chengdu', 'liu');
  work('nanjing-lodging', 'liu', 2012, east, '南京国际建筑艺术实践展客房中心', 'China International Practice Exhibition of Architecture · Lodging Center', '南京', 'Nanjing', 'liu');
  work('lancui', 'liu', 2013, east, '白鹭湾生态湿地揽翠阁', 'Láncuì Pavilion, Bailuwan Wetland', '成都', 'Chengdu', 'liu');
  work('novartis', 'liu', 2014, east, '诺华上海园区 C6 楼', 'Novartis Shanghai Campus · C6', '上海', 'Shanghai', 'liu');
  work('imperial-kiln', 'liu', 2016, east, '苏州御窑金砖博物馆', 'Suzhou Museum of Imperial Kiln Brick', '苏州', 'Suzhou', 'liu');
  work('serpentine-beijing', 'liu', 2018, east, '蛇形画廊北京展亭', 'Serpentine Pavilion Beijing', '北京', 'Beijing', 'liu');
  work('songyang', 'liu', 2020, east, '文里松阳三庙文化交流中心', 'Songyang Culture Neighborhood', '丽水', 'Lishui', 'liu');
  work('tianbao', 'liu', 2021, east, '二郎镇天宝洞区域改造', 'Tianbao Cave District Renovation', '泸州', 'Luzhou', 'liu');
  link('liu', 'tang', 'influence', 'liu', '刘家琨回忆，1993 年大学同窗汤桦在上海的个展让他重燃对建筑的兴趣。', 'Liu credits his university classmate Tang’s 1993 exhibition in Shanghai with renewing his interest in architecture.');
  work(1070226, 'campus', 2008, east, '宁波博物馆', 'Ningbo History Museum', '宁波', 'Ningbo', 'wang', 'lu');
  work('xiangshan', 'campus', 2007, east, '中国美术学院象山校区（二期）', 'China Academy of Art · Xiangshan Campus II', '杭州', 'Hangzhou', 'wang', 'lu');
  work('wenzheng', 'wang', 2000, east, '苏州大学文正学院图书馆', 'Wenzheng College Library', '苏州', 'Suzhou', 'wang');
  work('ningbo-art', 'wang', 2005, east, '宁波美术馆', 'Ningbo Contemporary Art Museum', '宁波', 'Ningbo', 'wang');
  work(15704247, 'wang', 2005, east, '宁波五散房', 'Five Scattered Houses', '宁波', 'Ningbo', 'wang');
  work('ceramic-house', 'wang', 2006, east, '瓷屋', 'Ceramic House', '金华', 'Jinhua', 'wang');
  work('vertical-courtyard', 'wang', 2007, east, '垂直院宅', 'Vertical Courtyard Apartments', '杭州', 'Hangzhou', 'wang');
  work('imperial-street', 'wang', 2009, east, '南宋御街展示馆', 'Southern Song Imperial Street Exhibition Hall', '杭州', 'Hangzhou', 'wang');
  link('wang', 'wang', 'founders', 'lu', '1997 年，两人在杭州共同创立业余建筑工作室。', 'They founded Amateur Architecture Studio in Hangzhou in 1997.');
  work('split-house', 'split', 2002, east, '二分宅', 'Split House', '长城脚下的公社', 'Commune by the Great Wall', 'chang');
  work('glass-house', 'vertical', 2013, east, '垂直玻璃宅', 'Vertical Glass House', '上海', 'Shanghai', 'chang');
  work('liangzhu', 'liangzhu', 2023, east, '中国美术学院良渚校区（一期）', 'China Academy of Art · Liangzhu Campus I', '杭州', 'Hangzhou', 'chang', 'lijia');
  link('fcjz', 'chang', 'founders', 'lijia', '两人于 1993 年创立非常建筑。', 'They founded Atelier FCJZ in 1993.');
  work('micro-yuan', 'micro', 2013, east, '茶儿胡同微杂院', 'Micro-Yuan’er', '北京', 'Beijing', 'zhang');
  work('dune', 'dune', 2018, east, 'UCCA 沙丘美术馆', 'UCCA Dune Art Museum', '秦皇岛', 'Qinhuangdao', 'li', 'huang');
  work('chapel', 'chapel', 2021, east, '山谷音乐厅', 'Chapel of Sound', '承德', 'Chengde', 'li', 'huang');
  link('chapel', 'li', 'founders', 'huang', 'OPEN 建筑事务所的两位创始合伙人共同主持了山谷音乐厅。', 'OPEN’s founding partners led the Chapel of Sound project together.');
  work('cctv', 'cctv', 2012, east, '中央电视台总部大楼', 'CCTV Headquarters', '北京', 'Beijing', 'rem', 'ole', 'gianotten');
  link('cctv', 'rem', 'project', 'ole', 'OMA 将库哈斯、吉安诺登和舍人共同列为央视总部项目合伙人。', 'OMA credits Koolhaas, Gianotten and Scheeren as project partners on CCTV Headquarters.');
  link('cctv', 'rem', 'project', 'gianotten', '两人同为央视总部项目合伙人。', 'Both were project partners for CCTV Headquarters.');

  prize('zaha', '2004', 2004);
  prize('yamamoto', 'riken-yamamoto', 2024);
  prize('sanaa', '2010', 2010);
  prize('ito', '2013', 2013);
  prize('isozaki', 'arata-isozaki', 2019);
  prize('ban', '2014', 2014);
  prize('otto', 'frei-otto', 2015);
  prize('doshi', 'balkrishna-doshi', 2018);
  link('zaha', 'rem', 'teacher', 'zaha', '哈迪德在伦敦建筑联盟学院四年级时跟随库哈斯学习。', 'Koolhaas taught Hadid in her fourth year at the Architectural Association.');
  link('zaha', 'zaha', 'teaching', 'elia', '哈迪德与曾格里斯曾在伦敦建筑联盟学院共同执教。', 'They taught together at the Architectural Association in London.');
  work(25455138, 'zaha', 1993, eu, '维特拉消防站', 'Vitra Fire Station', '魏尔', 'Weil am Rhein', 'zaha');
  work(672833, 'zaha', 2002, eu, '伯吉瑟尔跳台滑雪场', 'Bergisel Ski Jump', '因斯布鲁克', 'Innsbruck', 'zaha');
  work(127608708, 'zaha', 2003, us, '罗森塔尔当代艺术中心', 'Rosenthal Center for Contemporary Art', '辛辛那提', 'Cincinnati', 'zaha');
  link('yamamoto', 'hara', 'mentor', 'yamamoto', '山本理显曾与导师原广司一同考察不同地区的聚落。', 'Yamamoto travelled with his mentor Hara to study settlements across several continents.');
  work('yamakawa', 'yamamoto', 1977, east, '山川别墅', 'Yamakawa Villa', '长野', 'Nagano', 'yamamoto');
  work('gazebo', 'yamamoto', 1986, east, '山本理显自宅', 'GAZEBO', '横滨', 'Yokohama', 'yamamoto');
  work('hotakubo', 'yamamoto', 1991, east, '保田洼集合住宅', 'Hotakubo Housing', '熊本', 'Kumamoto', 'yamamoto');
  work('iwadeyama', 'yamamoto', 1996, east, '岩出山中学', 'Iwadeyama Junior High School', '大崎', 'Ōsaki', 'yamamoto');
  work('saitama', 'yamamoto', 1999, east, '埼玉县立大学', 'Saitama Prefectural University', '越谷', 'Koshigaya', 'yamamoto');
  work('hiroshima-nishi', 'yamamoto', 2000, east, '广岛市西消防署', 'Hiroshima Nishi Fire Station', '广岛', 'Hiroshima', 'yamamoto');
  work('fussa', 'yamamoto', 2008, east, '福生市厅舍', 'Fussa City Hall', '东京', 'Tokyo', 'yamamoto');
  work(10939994, 'yamamoto', 2012, east, '天津图书馆', 'Tianjin Library', '天津', 'Tianjin', 'yamamoto');
  work('koyasu', 'yamamoto', 2018, east, '子安小学', 'Koyasu Elementary School', '横滨', 'Yokohama', 'yamamoto');
  link('ito', 'kikutake', 'office', 'ito', '伊东丰雄 1965 年毕业后进入菊竹清训事务所工作。', 'Ito entered Kikutake’s office after graduation in 1965.');
  link('sanaa', 'ito', 'office', 'sejima', '妹岛和世在独立开业前曾在伊东丰雄事务所任职。', 'Sejima worked in Ito’s office before starting her own practice.');
  link('sanaa', 'sejima', 'founders', 'nishi', '1995 年，两人在东京共同创立 SANAA。', 'They founded SANAA together in Tokyo in 1995.');
  work(117048885, 'ito', 2002, eu, '蛇形画廊展亭', 'Serpentine Pavilion', '伦敦', 'London', 'ito');
  work(3242206, 'sanaa', 2004, east, '金泽 21 世纪美术馆', '21st Century Museum of Contemporary Art', '金泽', 'Kanazawa', 'sejima', 'nishi');
  work('zollverein', 'sanaa', 2006, eu, '关税同盟管理与设计学院', 'Zollverein School of Management and Design', '埃森', 'Essen', 'sejima', 'nishi');
  work(117348202, 'sanaa', 2006, us, '托莱多美术馆玻璃馆', 'Toledo Museum of Art · Glass Pavilion', '托莱多', 'Toledo', 'sejima', 'nishi');
  work(1156823, 'sanaa', 2007, us, '新美术馆', 'New Museum', '纽约', 'New York', 'sejima', 'nishi');
  work('rolex', 'sanaa', 2009, eu, '劳力士学习中心', 'Rolex Learning Center', '洛桑', 'Lausanne', 'sejima', 'nishi');
  link('isozaki', 'tange', 'apprentice', 'isozaki', '矶崎新从东京大学毕业后，在丹下健三指导下开始实践。', 'Isozaki began his career as an apprentice to Tange after graduating from the University of Tokyo.');
  work(11400956, 'isozaki', 1974, east, '北九州市立中央图书馆', 'Kitakyushu Central Library', '北九州', 'Kitakyushu', 'isozaki');
  work(4448816, 'isozaki', 1983, east, '筑波中心大厦', 'Tsukuba Center Building', '筑波', 'Tsukuba', 'isozaki');
  work(705767, 'isozaki', 1990, east, '水户艺术馆', 'Art Tower Mito', '水户', 'Mito', 'isozaki');
  source('metz', '蓬皮杜中心梅斯分馆', 'Centre Pompidou-Metz',
    'https://www.centrepompidou-metz.fr/en/centre-pompidou-metz/architecture');
  link('metz', 'ban', 'project', 'gastines', '两人合作设计了法国蓬皮杜中心梅斯分馆。', 'They designed the Centre Pompidou-Metz together.');
  link('ban', 'isozaki', 'office', 'ban', '坂茂在库珀联盟学院休学一年，赴东京的矶崎新事务所工作。', 'Ban spent a year away from Cooper Union to work in Isozaki’s Tokyo office.');
  link('otto', 'ban', 'project', 'otto', '两人合作设计了 2000 年汉诺威世博会日本馆。', 'They co-designed the Japanese pavilion for Expo 2000.');
  link('metz', 'ban', 'project', 'philip', '古穆奇扬与坂茂、德·加斯丁共同设计了蓬皮杜中心梅斯分馆的竞赛中标方案。', 'Gumuchdjian worked with Ban and de Gastines on the winning competition proposal for the Centre Pompidou-Metz.');
  work(15207543, 'ban', 2013, 'oceania', '纸板大教堂', 'Cardboard Cathedral', '基督城', 'Christchurch', 'ban');
  work(141413582, 'ban', 2007, east, '尼古拉斯·海耶克中心', 'Nicolas G. Hayek Center', '东京', 'Tokyo', 'ban');
  ['hejduk', 'eisenman', 'tschumi', 'scofidio', 'williams', 'agrest'].forEach(teacher => {
    link('ban', teacher, 'teacher', 'ban', '曾在库珀联盟学院教授坂茂。', 'Taught Shigeru Ban at Cooper Union.');
  });
  work(6055705, 'otto', 2000, eu, '汉诺威世博会日本馆', 'Expo 2000 · Japan Pavilion', '汉诺威', 'Hannover', 'ban', 'otto');
  work(23786907, 'otto', 1972, eu, '慕尼黑奥运会场馆屋盖', 'Olympic Roofs', '慕尼黑', 'Munich', 'behnisch', 'otto', 'leonhardt');
  link('otto', 'behnisch', 'project', 'otto', '与莱昂哈特合作完成慕尼黑奥运场馆的张拉屋盖。', 'They worked with Leonhardt on the tensile roofs for the Munich Olympics.');
  work('onagawa', 'ban', 2011, east, '女川临时集装箱住宅', 'Container Temporary Housing', '女川', 'Onagawa', 'ban');
  work(1054169, 'metz', 2010, eu, '蓬皮杜中心梅斯分馆', 'Centre Pompidou-Metz', '梅斯', 'Metz', 'ban', 'gastines', 'philip');
  phase('philip', '竞赛中标方案', 'Winning competition design');
  link('doshi', 'corb', 'office', 'doshi', '多西曾在柯布西耶的巴黎事务所工作，后回印度监督项目实施。', 'Doshi worked in Le Corbusier’s Paris office, then supervised projects in India.');
  link('doshi', 'kahn', 'project', 'doshi', '两人自 1962 年起合作建设艾哈迈达巴德印度管理学院。', 'They began collaborating on the Indian Institute of Management in Ahmedabad in 1962.');
  work(128800442, 'doshi', null, south, '艾哈迈达巴德印度管理学院主楼', 'Indian Institute of Management · Main Complex', '艾哈迈达巴德', 'Ahmedabad', 'kahn', 'doshi');
  institution(46027);
  work(122212222, 'doshi', 1976, south, '普雷马拜会堂', 'Premabhai Hall', '艾哈迈达巴德', 'Ahmedabad', 'doshi');
  work('sangath', 'doshi', 1980, south, '桑加特建筑工作室', 'Sangath', '艾哈迈达巴德', 'Ahmedabad', 'doshi');
  work('aranya', 'doshi', 1989, south, '阿兰亚低成本住宅', 'Aranya Low Cost Housing', '印多尔', 'Indore', 'doshi');
  work(1744232, 'doshi', 1994, south, '艾哈迈达巴德地下画廊', 'Amdavad ni Gufa', '艾哈迈达巴德', 'Ahmedabad', 'doshi');

  source('kere', '普利兹克建筑奖 · 2022', 'Pritzker Prize · 2022', 'https://www.pritzkerprize.com/announcement-diebedo-francis-kere');
  work('gando', 'kere', 2001, africa, '甘多小学', 'Gando Primary School', '甘多', 'Gando', 'kere');
  work('gando-teachers', 'kere', 2004, africa, '甘多教师住宅', 'Teachers’ Housing', '甘多', 'Gando', 'kere');
  work('gando-library', 'kere', 2019, africa, '甘多学校图书馆', 'Gando School Library', '甘多', 'Gando', 'kere');
  work('burkina-tech', 'kere', 2020, africa, '布基纳理工学院（一期）', 'Burkina Institute of Technology · Phase I', '库杜古', 'Koudougou', 'kere');
  work(117048864, 'kere', 2017, eu, '蛇形画廊展亭', 'Serpentine Pavilion', '伦敦', 'London', 'kere');

  prize('radic', 'smiljan-radic-clarke', 2026);
  work('chica', 'radic', 1997, latin, '小屋', 'Casa Chica', '比尔切斯', 'Vilches', 'radic', 'correa');
  work('cr-house', 'radic', 2003, latin, 'CR 住宅', 'CR House', '圣地亚哥', 'Santiago', 'radic');
  work('pite', 'radic', 2005, latin, '皮特住宅', 'Pite House', '帕普多', 'Papudo', 'radic');
  work('mestizo', 'radic', 2006, latin, '梅斯蒂索餐厅', 'Mestizo Restaurant', '圣地亚哥', 'Santiago', 'radic');
  work('vik', 'radic', 2013, latin, '维克酒庄', 'Vik Millahue Winery', '米拉韦', 'Millahue', 'radic');
  work(117048808, 'radic', 2014, eu, '蛇形画廊展亭', 'Serpentine Pavilion', '伦敦', 'London', 'radic');
  work('prism', 'radic', 2020, latin, '棱镜住宅', 'Prism House', '孔吉略', 'Conguillío', 'radic');
  work('chanchera', 'radic', 2022, latin, '昌切拉住宅', 'Chanchera House', '奥克泰港', 'Puerto Octay', 'radic');
  link('radic', 'radic', 'project', 'correa', '建筑师与雕塑家共同设计并动手搭建了 24 平方米的 Casa Chica。', 'The architect and sculptor designed and built the 24 m² Casa Chica together.');
  prize('aravena', 'ale-jan-dro-ara-ve-na', 2016);
  work(2123265, 'aravena', 2004, latin, '金塔蒙罗伊住宅', 'Quinta Monroy Housing', '伊基克', 'Iquique', 'aravena');
  work(88667534, 'aravena', 2014, latin, '智利天主教大学创新中心', 'UC Innovation Center · Anacleto Angelini', '圣地亚哥', 'Santiago', 'aravena');

  prize('lacaton', 'anne-lacaton-and-jean-philippe-vassal', 2021);
  link('lacaton', 'lacaton', 'founders', 'vassal', '两人于 1987 年在巴黎成立 Lacaton & Vassal。', 'They founded Lacaton & Vassal in Paris in 1987.');
  work('latapie', 'lacaton', 1993, eu, '拉塔皮住宅', 'Latapie House', '弗卢瓦拉克', 'Floirac', 'lacaton', 'vassal');
  work('cap-ferret', 'lacaton', 1998, eu, '费雷角住宅', 'Cap Ferret House', '费雷角', 'Cap Ferret', 'lacaton', 'vassal');
  work(142211975, 'lacaton', 1999, eu, '波尔多住宅', 'House in Bordeaux', '波尔多', 'Bordeaux', 'lacaton', 'vassal');
  work('nantes', 'lacaton', 2009, eu, '南特国立高等建筑学院', 'Nantes School of Architecture', '南特', 'Nantes', 'lacaton', 'vassal');
  work('bois', 'lacaton', 2011, eu, '布瓦勒普雷特塔楼改造', 'Tour Bois le Prêtre · Transformation', '巴黎', 'Paris', 'lacaton', 'vassal', 'druot');
  work('grand-parc', 'lacaton', 2017, eu, '大公园 530 套社会住宅改造', 'Grand Parc · Transformation of 530 Dwellings', '波尔多', 'Bordeaux', 'lacaton', 'vassal', 'druot', 'hutin');
  link('lacaton', 'lacaton', 'project', 'druot', '两人参与了巴黎塔楼与波尔多大公园住宅的改造。', 'Both worked on the Tour Bois le Prêtre and Grand Parc transformations.');
  link('lacaton', 'vassal', 'project', 'hutin', '两人参与了大公园 530 套住宅的改造。', 'Both worked on the transformation of 530 homes at Grand Parc.');
  prize('grafton', '2020', 2020);
  link('grafton', 'farrell', 'founders', 'mcnamara', '格拉夫顿事务所 1978 年在都柏林成立，两人都是最初的五位合伙人。', 'They were two of Grafton Architects’ five founding partners in Dublin in 1978.');
  work('north-king', 'grafton', 2000, eu, '北国王街住宅', 'North King Street Housing', '都柏林', 'Dublin', 'farrell', 'mcnamara');
  work('urban-ireland', 'grafton', 2002, eu, '爱尔兰城市研究所', 'Urban Institute of Ireland', '都柏林', 'Dublin', 'farrell', 'mcnamara');
  work('loreto', 'grafton', 2006, eu, '洛雷托社区学校', 'Loreto Community School', '米尔福德', 'Milford', 'farrell', 'mcnamara');
  work('solstice', 'grafton', 2007, eu, '至日艺术中心', 'Solstice Arts Centre', '纳文', 'Navan', 'farrell', 'mcnamara');
  work(99436819, 'grafton', 2008, eu, '博科尼大学教学楼', 'Università Luigi Bocconi', '米兰', 'Milan', 'farrell', 'mcnamara');
  work('finance', 'grafton', 2009, eu, '财政部办公楼', 'Department of Finance Offices', '都柏林', 'Dublin', 'farrell', 'mcnamara');
  work('limerick', 'grafton', 2012, eu, '利默里克大学医学院', 'University of Limerick · Medical School', '利默里克', 'Limerick', 'farrell', 'mcnamara');
  work(99769226, 'grafton', 2015, latin, '利马工程技术大学校园', 'UTEC Campus', '利马', 'Lima', 'farrell', 'mcnamara');
  prize('rogers', '2007', 2007);
  prize('david', 'sir-david-alan-chipperfield-ch', 2023);
  prize('hdm', '2001', 2001);
  prize('moura', '2011', 2011);
  link('rogers', 'foster', 'founders', 'rogers', '两人与苏·罗杰斯、温迪·奇斯曼在英国共同创立 Team 4。', 'They founded Team 4 in England with Su Rogers and Wendy Cheeseman.');
  link('rogers', 'rogers', 'project', 'piano', '1971 年两人合作赢得巴黎蓬皮杜中心设计竞赛。', 'They won the competition for Centre Pompidou in Paris in 1971.');
  link('david', 'rogers', 'office', 'david', '奇普菲尔德独立开业前曾为罗杰斯工作。', 'Chipperfield worked for Rogers before opening his practice.');
  link('david', 'foster', 'office', 'david', '奇普菲尔德独立开业前曾为福斯特工作。', 'Chipperfield worked for Foster before opening his practice.');
  work(178065, 'rogers', 1977, eu, '蓬皮杜中心', 'Centre Pompidou', '巴黎', 'Paris', 'rogers', 'piano');
  work('river-rowing', 'david', 1997, eu, '河流与赛艇博物馆', 'River and Rowing Museum', '亨利', 'Henley-on-Thames', 'david');
  work(157316, 'david', 2009, eu, '柏林新博物馆修复', 'Neues Museum · Reconstruction', '柏林', 'Berlin', 'david');
  work('turner', 'david', 2011, eu, '特纳当代美术馆', 'Turner Contemporary', '马盖特', 'Margate', 'david');
  work('jumex', 'david', 2013, latin, '胡梅克斯博物馆', 'Museo Jumex', '墨西哥城', 'Mexico City', 'david');
  work(664484, 'david', 2018, eu, '詹姆斯·西蒙画廊', 'James-Simon-Galerie', '柏林', 'Berlin', 'david');
  link('hdm', 'herzog', 'founders', 'meuron', '两人曾在苏黎世联邦理工学院学习，1978 年共同开业。', 'Both studied at ETH Zürich and established their partnership in 1978.');
  work(193375, 'hdm', 2000, eu, '泰特现代美术馆改造', 'Tate Modern · Conversion', '伦敦', 'London', 'herzog', 'meuron');
  work('ricola', 'hdm', 1987, eu, '利口乐仓库', 'Ricola Storage Building', '劳芬', 'Laufen', 'herzog', 'meuron');
  work('signal', 'hdm', 1997, eu, '瑞士联邦铁路中央信号塔', 'SBB Central Signal Tower', '巴塞尔', 'Basel', 'herzog', 'meuron');
  link('moura', 'siza', 'office', 'moura', '德·莫拉求学期间进入西扎事务所，先后工作了五年。', 'Souto de Moura joined Siza’s office as a student and worked there for five years.');

  source('rotunda', '圆厅别墅 · 建造史', 'Villa La Rotonda · History', 'https://www.villalarotonda.it/en/almerico/');
  source('parliament', '英国议会 · 普金', 'UK Parliament · Pugin', 'https://www.parliament.uk/about/living-heritage/building/cultural-collections/historic-furniture/the-collection/awn-pugin/');
  source('wright', '赖特基金会', 'Frank Lloyd Wright Foundation', 'https://franklloydwright.org/frank-lloyd-wright/');
  source('mies', '密斯基金会', 'Fundació Mies van der Rohe', 'https://miesbcn.com/the-pavilion/');
  source('villa', '柯布西耶基金会', 'Fondation Le Corbusier', 'https://www.fondationlecorbusier.fr/en/work-architecture/achievements-villa-savoye-and-gardeners-lodge-poissy-france-1928-1931/');
  source('sainsbury', '英国国家美术馆', 'The National Gallery', 'https://www.nationalgallery.org.uk/behind-the-scenes/100-years-of-the-photographic-department-part-two');
  work(505574, 'rotunda', null, eu, '圆厅别墅', 'Villa La Rotonda', '维琴察', 'Vicenza', 'palladio', 'scamozzi');
  link('rotunda', 'palladio', 'successor', 'scamozzi', '帕拉第奥于 1580 年去世后，斯卡莫齐接手工地并完成穹顶。', 'Scamozzi took over after Palladio’s death in 1580 and completed the dome.');
  work(62408, 'parliament', null, eu, '威斯敏斯特宫重建', 'Palace of Westminster · Rebuilding', '伦敦', 'London', 'barry', 'pugin');
  link('parliament', 'barry', 'project', 'pugin', '从 1846 年起，普金协助查尔斯·巴里设计新议会大厦的细部与陈设。', 'From 1846 Pugin assisted Charles Barry with details and furnishings for the new Palace of Westminster.');
  link('wright', 'sullivan', 'office', 'wright', '弗兰克·劳埃德·赖特在芝加哥直接为沙利文工作了六年。', 'Frank Lloyd Wright worked directly under Sullivan in Chicago for six years.');
  work('barcelona', 'mies', 1929, eu, '巴塞罗那国际博览会德国馆', 'Barcelona Pavilion', '巴塞罗那', 'Barcelona', 'mies', 'reich');
  link('mies', 'mies', 'project', 'reich', '两人合作设计了 1929 年巴塞罗那国际博览会德国馆。', 'They designed the German Pavilion for the 1929 Barcelona International Exposition.');
  work(940746, 'villa', 1931, eu, '萨伏伊别墅', 'Villa Savoye', '普瓦西', 'Poissy', 'corb', 'pierre');
  link('villa', 'corb', 'project', 'pierre', '两人合作设计普瓦西的萨伏伊别墅与门房。', 'They designed Villa Savoye and its gardener’s lodge in Poissy.');
  work(52984670, 'sainsbury', 1991, eu, '英国国家美术馆塞恩斯伯里翼楼', 'Sainsbury Wing', '伦敦', 'London', 'venturi', 'scott');
  link('sainsbury', 'venturi', 'project', 'scott', '两人合作设计的塞恩斯伯里翼楼于 1991 年开放。', 'Their Sainsbury Wing of the National Gallery opened in 1991.');

  // Resolve selected gaps on existing work records. Keep historic design and
  // renovation phases separate, even when the building has the same name.
  person('chun', 11096818, '李春', 'Li Chun', '趙州橋 安济桥');
  person('mo', 39040770, '莫伯治', 'Mo Bozhi', 'Bozhi Mo');
  person('she', null, '佘畯南', 'She Junnan', '佘俊南 Junnan She');
  person('wangMin', null, '王敏', 'Wang Min', 'Min Wang 中建国际 CCDI');
  person('zhao', null, '赵小钧', 'Zhao Xiaojun', '趙小鈞 Xiaojun Zhao 中建国际 CCDI');
  person('shang', null, '商宏', 'Shang Hong', 'Hong Shang 中建国际 CCDI');
  person('zheng', null, '郑方', 'Zheng Fang', '鄭方 Fang Zheng');
  person('yoshida', 5676395, '吉田铁郎', 'Tetsurō Yoshida', '吉田鉄郎 Tetsuro Yoshida');
  person('maya', 235063, '林璎', 'Maya Lin', '林瓔 Maya Ying Lin');
  person('teodoro', 723981, '特奥多罗·冈萨雷斯·德莱昂', 'Teodoro González de León');
  person('abraham', 330720, '亚伯拉罕·扎布卢多夫斯基', 'Abraham Zabludovsky');
  person('rocha', 312855, '保罗·门德斯·达·罗查', 'Paulo Mendes da Rocha');
  person('berlage', 318816, '亨德里克·彼得鲁斯·贝尔拉格', 'Hendrik Petrus Berlage', '伯拉吉 H.P. Berlage');
  person('strasser', null, '埃米尔·施特拉瑟', 'Emil Emanuel Strasser', 'E. E. Strasser');

  source('anji', '赵县政府 · 赵州桥', 'Zhao County · Zhaozhou Bridge',
    'https://www.zhaoxian.gov.cn/columns/7558c04f-250e-4c72-a91c-425e1b5a8a17/202306/26/9c718990-9c93-471a-9e27-20c31de59149.html');
  source('swan', '广州市林业和园林局', 'Guangzhou Forestry and Landscaping Bureau',
    'https://lyylj.gz.gov.cn/kpyd/zhzy/content/post_10321379.html');
  source('water', '清华大学 · 王敏访谈', 'Tsinghua · Interview with Wang Min', 'https://www.tsinghua.edu.cn/info/1883/74746.htm');
  source('zheng', '清华大学 · 郑方', 'Tsinghua · Zheng Fang', 'https://thu-ifee.tsinghua.edu.cn/zh/2024jb/20241126/1680.html');
  source('tokyo', '日本邮政 · 东京中央邮局', 'Japan Post · Tokyo Central Post Office',
    'https://www.post.japanpost.jp/notification/pressrelease/2012/document/3001_00_05_1412071701.pdf#page=5');
  source('park', '广岛市 · 和平纪念公园', 'Hiroshima · Design for Peace',
    'https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/048/861/2603_80_e05.pdf#page=15');
  source('veterans', '美国国家公园管理局', 'US National Park Service', 'https://www.nps.gov/vive/learn/historyculture/vvmoverview.htm');
  source('tamayo', '塔马约博物馆', 'Museo Tamayo',
    'https://www.museotamayo.org/exposiciones/museo-tamayo-arquitectura-y-cosmotecnica');
  source('pinacoteca', '圣保罗州立美术馆', 'Pinacoteca de São Paulo', 'https://pinacoteca.org.br/pina/o-museu/cronologia/');
  source('haag', '海牙市立美术馆', 'Kunstmuseum Den Haag', 'https://www.kunstmuseum.nl/en/museum/our-story/museum-building');
  source('neue', '柏林国家博物馆', 'Staatliche Museen zu Berlin',
    'https://www.smb.museum/en/museums-institutions/neue-nationalgalerie/about-us/refurbishment');

  work(551446, 'anji', null, east, '赵州桥 · 安济桥', 'Zhaozhou Bridge · Anji Bridge', '赵县', 'Zhao County', 'chun');
  phase('chun', '隋代 · 设计与建造', 'Sui dynasty · Design and construction');
  work(986382, 'swan', 1983, east, '白天鹅宾馆', 'White Swan Hotel', '广州', 'Guangzhou', 'mo', 'she');
  link('swan', 'she', 'project', 'mo', '佘畯南与莫伯治共同主持设计了广州沙面的白天鹅宾馆。', 'She and Mo co-led the design of the White Swan Hotel on Guangzhou’s Shamian Island.');
  work(244877, 'water', 2008, east, '国家游泳中心 · 水立方', 'National Aquatics Center · Water Cube', '北京', 'Beijing', 'wangMin', 'zhao', 'shang', 'zheng');
  for (const name of ['wangMin', 'zhao', 'shang']) phase(name, '2003 · 中方概念设计组', '2003 · Chinese concept design team');
  phase('zheng', '2008 · 场馆设计，2022 · 冰立方改造', '2008 · Venue design, 2022 · Ice Cube conversion', 'zheng');
  link('water', 'wangMin', 'project', 'zhao', '王敏与赵小钧、商宏在悉尼与澳方设计师共同完成水立方概念设计。', 'Wang, Zhao and Shang worked with the Australian team in Sydney on the Water Cube concept.');
  link('water', 'wangMin', 'project', 'shang', '王敏、商宏和赵小钧是水立方概念设计阶段的中方设计师。', 'Wang, Shang and Zhao were the Chinese designers on the Water Cube concept team.');
  link('water', 'zhao', 'project', 'shang', '赵小钧、商宏和王敏于 2003 年赴悉尼，参与水立方概念设计。', 'Zhao, Shang and Wang travelled to Sydney in 2003 to develop the Water Cube concept.');
  work('ice-ribbon', 'zheng', 2022, east, '国家速滑馆 · 冰丝带', 'National Speed Skating Oval · Ice Ribbon', '北京', 'Beijing', 'zheng');
  work(5153849, 'tokyo', 1931, east, '原东京中央邮局', 'Former Tokyo Central Post Office', '东京', 'Tokyo', 'yoshida');
  work(1207208, 'park', 1949, east, '广岛和平纪念公园 · 竞赛方案', 'Hiroshima Peace Memorial Park · Competition', '广岛', 'Hiroshima', 'tange');
  phase('tange', '竞赛获奖团队负责人', 'Winning competition team lead');
  work(713628, 'veterans', 1982, us, '越战退伍军人纪念墙', 'Vietnam Veterans Memorial · The Wall', '华盛顿', 'Washington, DC', 'maya');
  phase('maya', '纪念墙设计', 'Memorial wall design');
  work(3330551, 'tamayo', 1981, latin, '塔马约博物馆', 'Museo Tamayo', '墨西哥城', 'Mexico City', 'teodoro', 'abraham');
  link('tamayo', 'teodoro', 'project', 'abraham', '两人合作设计了墨西哥城的塔马约博物馆，用于收藏塔马约夫妇的艺术藏品。', 'They designed the Museo Tamayo in Mexico City to house Olga and Rufino Tamayo’s art collection.');
  work(2095209, 'pinacoteca', 1998, latin, '圣保罗州立美术馆改造', 'Pinacoteca de São Paulo · Renovation', '圣保罗', 'São Paulo', 'rocha');
  phase('rocha', '主楼改造', 'Main building renovation');
  work(1499958, 'haag', 1935, eu, '海牙市立美术馆', 'Kunstmuseum Den Haag', '海牙', 'The Hague', 'berlage', 'strasser');
  phase('berlage', '原设计与施工监督', 'Original design and construction supervision');
  phase('strasser', '施工监督与续建', 'Construction supervision and completion');
  link('haag', 'berlage', 'successor', 'strasser', '两人共同监督施工，贝尔拉格于 1934 年去世后，施特拉瑟接续完成了美术馆。', 'They supervised construction together. Strasser completed the museum after Berlage’s death in 1934.');
  // Q130608380 identifies the building. Q32659772 identifies its museum.
  work(130608380, 'neue', 1968, eu, '柏林新国家美术馆馆舍', 'Neue Nationalgalerie · Museum Building', '柏林', 'Berlin', 'mies', 'david');
  institution(32659772);
  phase('mies', '1968 · 原设计', '1968 · Original design');
  phase('david', '2021 · 事务所主持修复', '2021 · Refurbishment by his practice', 'david');
  link('neue', 'mies', 'successor', 'david', '密斯设计的美术馆于 1968 年建成，奇普菲尔德事务所于 2015 至 2021 年间主持修复。', 'Mies’s building was completed in 1968. Chipperfield’s practice led its refurbishment from 2015 to 2021.');

  person('mckim', 657848, '查尔斯·福伦·麦金', 'Charles Follen McKim');
  person('johnson', 183528, '菲利普·约翰逊', 'Philip Johnson');
  person('tsien', 29046896, '比莉·钱', 'Billie Tsien', 'TWBTA');
  source('bpl', '波士顿公共图书馆', 'Boston Public Library', 'https://www.bpl.org/about-the-bpl/');
  source('folk', '美国民间艺术博物馆', 'American Folk Art Museum', 'https://folkartmuseum.org/news/afam-in-antiques-fine-art/');
  work(4948040, 'bpl', 1895, us, '波士顿公共图书馆麦金楼', 'Boston Public Library · McKim Building', '波士顿', 'Boston', 'mckim');
  institution(894583);
  work('boylston', 'bpl', 1972, us, '波士顿公共图书馆约翰逊楼', 'Boston Public Library · Boylston Street Building', '波士顿', 'Boston', 'johnson');
  institution(894583);
  work(63869721, 'folk', 2001, us, '美国民间艺术博物馆原中城馆舍', 'American Folk Art Museum · Former Midtown Building', '纽约', 'New York', 'williams', 'tsien');
  institution(464354);
  link('folk', 'williams', 'project', 'tsien', '两人共同设计了美国民间艺术博物馆在纽约西 53 街的原馆舍。', 'They designed the former American Folk Art Museum building on West 53rd Street in New York.');

  return { people, sources, works, relations };
})();
