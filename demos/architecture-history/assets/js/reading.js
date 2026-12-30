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
  function phase(code, zh, en, ref, year) {
    const item = works.at(-1);
    if (!item.phases) item.phases = {};
    item.phases[people[code].id] = { zh, en, ref, year };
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
  person('scofidio', 15713956, '里卡多·斯科菲迪奥', 'Ricardo Scofidio', 'Diller Scofidio + Renfro DS+R DSR');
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
  work(754321, 'cctv', 2012, east, '中央电视台总部大楼', 'CCTV Headquarters', '北京', 'Beijing', 'rem', 'ole', 'gianotten');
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
  source('jumex', '奇普菲尔德事务所 · 胡梅克斯博物馆', 'David Chipperfield Architects · Museo Jumex', 'https://davidchipperfield.com/projects/museo-jumex');
  work(5142722, 'jumex', 2013, latin, '胡梅克斯博物馆', 'Museo Jumex', '墨西哥城', 'Mexico City', 'david');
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
  person('cirici', null, '克里斯蒂安·西里西', 'Cristian Cirici i Alomar', 'Cristián Cirici');
  person('ramos-galino', null, '费尔南多·拉莫斯·加利诺', 'Fernando Juan Ramos Galino', 'Fernando Ramos Galino Fernando Ramos');
  person('sola-morales', 6361330, '伊格纳西·德·索拉-莫拉莱斯', 'Ignasi de Solà-Morales i Rubió', 'Ignasi de Sola-Morales');
  person('meier', 159612, '理查德·迈耶', 'Richard Meier', '理查德·梅耶 理查德·迈尔');
  person('bachs', null, '伊莎贝尔·巴克斯', 'Isabel Bachs');
  source('bcn1929', '密斯基金会 · 赖希与德国馆', 'Fundació Mies van der Rohe · Lilly Reich', 'https://miesbcn.com/wp-content/uploads/2023/03/ENG_LillyReichGrants.pdf#page=3');
  source('bcn1986', '加泰罗尼亚建筑师协会 · 德国馆重建', 'COAC · German Pavilion reconstruction', 'https://www.arquitecturacatalana.cat/ca/obres/reconstruccio-del-pavello-alemany');
  source('macba', '加泰罗尼亚建筑师协会 · 巴塞罗那当代艺术博物馆', 'COAC · MACBA', 'https://www.arquitecturacatalana.cat/es/obras/museu-dart-contemporani-de-barcelona');
  source('meier-interview', '巴塞罗那当代艺术博物馆 · 迈耶访谈', 'MACBA · Richard Meier interview', 'https://img.macba.cat/public/document/2019-12/entrevista_meier_eng.pdf#page=5');
  work(807915, 'mies', 1929, eu, '巴塞罗那国际博览会德国馆', 'Barcelona Pavilion', '巴塞罗那', 'Barcelona',
    'mies', 'reich', 'cirici', 'ramos-galino', 'sola-morales');
  for (const code of ['mies', 'reich']) phase(code, '1929 · 原馆设计', '1929 · Original design', 'bcn1929', 1929);
  for (const code of ['cirici', 'ramos-galino', 'sola-morales']) {
    phase(code, '1981–1986 · 原址重建', '1981–1986 · Reconstruction on the original site', 'bcn1986', 1986);
  }
  link('bcn1929', 'mies', 'project', 'reich', '两人合作设计了 1929 年巴塞罗那国际博览会德国馆。', 'They designed the German Pavilion for the 1929 Barcelona International Exposition.');
  work(115154947, 'macba', 1995, eu, '巴塞罗那当代艺术博物馆 · 迈耶馆', 'MACBA · Meier Building',
    '巴塞罗那', 'Barcelona', 'meier', 'ramos-galino', 'bachs');
  phase('ramos-galino', '合作建筑师', 'Associate architect', 'meier-interview');
  link('meier-interview', 'meier', 'project', 'ramos-galino',
    '迈耶在馆方访谈中提到，拉莫斯是博物馆项目的当地合作建筑师。',
    'In his MACBA interview, Meier identifies Ramos as the associate architect on the museum.');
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

  // Fieldwork, teaching and building phases in twentieth-century China.
  person('dunzhen', 10897600, '刘敦桢', 'Liu Dunzhen', '劉敦楨 Tun-chen Liu Dunzhen Liu');
  person('shiying', null, '柳士英', 'Liu Shiying', 'Shiying Liu');
  person('tongjun', 15910511, '童寯', 'Tong Jun', 'Jun Tong Tung Chün');
  person('xianjue', null, '刘先觉', 'Liu Xianjue', '劉先覺 Xianjue Liu');
  person('congzhou', null, '陈从周', 'Chen Congzhou', '陳從周 Congzhou Chen');
  person('zhizhong', null, '张致中', 'Zhang Zhizhong', '張致中 Zhizhong Zhang');
  source('dunzhen', '东南大学校友会 · 刘敦桢', 'SEU Alumni Association · Liu Dunzhen', 'https://seuaa.seu.edu.cn/2008/0111/c1670a26659/page.htm');
  source('xianjue', '东南大学 · 刘先觉口述求学经历', 'Southeast University · Liu Xianjue on his teachers', 'https://www.seu.edu.cn/2019/0530/c124a275703/page.htm');
  source('hnu', '湖南大学 · 早期建筑群', 'Hunan University · Early campus buildings', 'https://xyzh.hnu.edu.cn/info/1025/1917.htm');
  source('shengyin', '清华大学 · 胜因院', 'Tsinghua University · Shengyin Courtyards', 'https://www.tsinghua.edu.cn/info/1660/32877.htm');
  source('guowei', '清华大学 · 王国维纪念碑', 'Tsinghua University · Wang Guowei Monument', 'https://www.tsinghua.edu.cn/info/2030/78824.htm');
  source('jianzhen', '清华大学校史馆 · 鉴真纪念堂', 'Tsinghua University Archives · Jianzhen Memorial Hall', 'https://xsg.tsinghua.edu.cn/info/1003/2727.htm');
  work('shengyin', 'shengyin', 1946, east, '清华大学胜因院住宅', 'Shengyin Faculty Housing · Tsinghua University', '北京', 'Beijing', 'lin');
  phase('lin', '1946 · 始建，参与住宅设计', 'Design team member · Construction began in 1946');
  work('guowei', 'guowei', 1929, east, '王国维纪念碑', 'Wang Guowei Monument', '北京', 'Beijing', 'liang');
  phase('liang', '碑式设计', 'Monument design');
  work('jianzhen', 'jianzhen', 1973, east, '大明寺鉴真纪念堂', 'Jianzhen Memorial Hall · Daming Temple', '扬州', 'Yangzhou', 'liang', 'congzhou', 'zhizhong');
  phase('liang', '主持方案设计', 'Led the design proposal');
  phase('congzhou', '1963 · 实地勘察与总图研究', '1963 · Site survey and layout study');
  phase('zhizhong', '与扬州建设局完成技术设计和施工图', 'Technical design and working drawings with Yangzhou’s construction bureau');
  link('jianzhen', 'liang', 'project', 'congzhou', '1963 年，两人到大明寺实地核对测绘图，共同研究纪念堂总图。', 'They compared survey drawings with the site at Daming Temple in 1963 and studied the layout together.');
  link('jianzhen', 'liang', 'successor', 'zhizhong', '梁思成主持方案设计。张致中与扬州建设局完成技术设计及施工图，纪念堂于 1973 年建成。', 'Liang led the design. Zhang and the municipal bureau produced the technical drawings for the hall completed in 1973.');
  source('xianjue-work', '东南大学校友会 · 刘先觉的设计实践', 'SEU Alumni Association · Liu Xianjue’s practice', 'https://seuaa.seu.edu.cn/2008/0306/c1676a26218/pagem.htm');
  work('wumiaozha', 'xianjue-work', null, east, '玄武湖武庙闸茶室', 'Wumiaozha Tea House · Xuanwu Lake', '南京', 'Nanjing', 'xianjue');
  work('jurong-hotel', 'xianjue-work', null, east, '句容宾馆', 'Jurong Hotel', '句容', 'Jurong', 'xianjue');
  work('hunan-road-bank', 'xianjue-work', null, east, '湖南路中国农业银行办公楼', 'Agricultural Bank of China · Hunan Road Office', '南京', 'Nanjing', 'xianjue');
  work('jurong-oil', 'xianjue-work', null, east, '句容石油公司办公楼', 'Jurong Petroleum Company Offices', '句容', 'Jurong', 'xianjue');
  work('kuitou', 'xianjue-work', null, east, '盔头巷综合楼', 'Kuitou Lane · Mixed-use Building', '南京', 'Nanjing', 'xianjue');
  work('zhan-garden', 'dunzhen', 1966, east, '瞻园改建', 'Zhan Garden · Remodelling', '南京', 'Nanjing', 'dunzhen');
  phase('dunzhen', '1960–1966 · 园林改建', '1960–1966 · Garden remodelling');
  work('tianxin-pavilion', 'dunzhen', null, east, '天心阁历史设计', 'Tianxin Pavilion · Historic Design', '长沙', 'Changsha', 'dunzhen');
  work('guanghua-pavilion', 'dunzhen', null, east, '中山陵光化亭', 'Guanghua Pavilion · Sun Yat-sen Mausoleum', '南京', 'Nanjing', 'dunzhen');
  work('hnu-library', 'hnu', 1948, east, '湖南大学老图书馆', 'Hunan University · Old Library', '长沙', 'Changsha', 'shiying');
  work('hnu-engineering', 'hnu', 1953, east, '湖南大学工程馆', 'Hunan University · Engineering Hall', '长沙', 'Changsha', 'shiying');
  work('hnu-auditorium', 'hnu', 1953, east, '湖南大学大礼堂', 'Hunan University · Auditorium', '长沙', 'Changsha', 'shiying');
  link('dunzhen', 'dunzhen', 'founders', 'shiying', '两人与同行共同创办华海建筑师事务所，后来又在苏州工业专门学校创设建筑科。', 'They co-founded Huahai Architects with colleagues and later helped establish the architecture department in Suzhou.');
  link('xianjue', 'yang', 'teaching', 'tongjun', '刘先觉回忆，杨廷宝、童寯和刘光华曾在同一间教室给不同年级的学生一起上课。', 'Liu recalls Yang, Tong and Liu Guanghua teaching several year groups together in a single studio.');
  link('xianjue', 'yang', 'teacher', 'xianjue', '刘先觉在本科时听杨廷宝授课，任教后也请他来旁听评课。', 'Yang taught Liu as an undergraduate and later reviewed Liu’s teaching at his invitation.');
  link('xianjue', 'tongjun', 'teacher', 'xianjue', '童寯曾当场在刘先觉的渲染图上示范调色，请他照着再画一遍。', 'Tong demonstrated colour mixing directly on one of Liu’s renderings and asked him to try again.');
  link('xianjue', 'liang', 'teacher', 'xianjue', '刘先觉在清华大学跟随梁思成攻读研究生，每周到老师家中参加研讨。', 'Liang supervised Liu’s graduate work at Tsinghua and hosted weekly seminars at his home.');
  link('xianjue', 'dunzhen', 'mentor', 'xianjue', '毕业后，刘先觉担任刘敦桢的教学秘书，随他到苏州实地考察。', 'After graduation Liu Xianjue served as Liu Dunzhen’s teaching secretary and joined his fieldwork in Suzhou.');

  person('pei', 46868, '贝聿铭', 'I. M. Pei', '貝聿銘 Ieoh Ming Pei Pei Yuming IM Pei');
  person('chikwan', 30230341, '陈其宽', 'Chen Chi-kwan', '陳其寬 Chen Qikuan');
  person('chaoKang', null, '张肇康', 'Chang Chao-kang', '張肇康 Zhang Zhaokang');
  person('han', 3846963, '汉宝德', 'Han Pao-teh', '漢寶德 Han Baode');
  person('pan', null, '潘有光', 'Pan Youguang', 'Pan Yu-kuang');
  person('xiu', 8044800, '修泽兰', 'Xiu Zelan', '修澤蘭 Hsiu Tse-lan');
  person('fu', null, '傅积宽', 'Fu Jikuan', '傅積寬');
  source('luce', '内政部 · 路思义教堂', 'Ministry of the Interior · Luce Memorial Chapel', 'https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=331');
  source('ethnology', '中央研究院 · 民族学研究所建筑', 'Academia Sinica · Institute of Ethnology', 'https://newsletter.sinica.edu.tw/24745/');
  source('xiu', '台湾历史博物馆 · 修泽兰', 'National Museum of Taiwan History · Xiu Zelan', 'https://women.nmth.gov.tw/?p=20100');
  work(6415390, 'luce', 1963, east, '东海大学路思义教堂', 'Luce Memorial Chapel · Tunghai University', '台中', 'Taichung', 'pei', 'chikwan', 'chaoKang');
  phase('pei', '主持设计', 'Design lead');
  phase('chikwan', '教堂方案与深化设计', 'Chapel design and development');
  phase('chaoKang', '早期方案与二期监造协助', 'Early design and second-phase supervision support');
  link('luce', 'pei', 'project', 'chikwan', '贝聿铭主持路思义教堂项目，陈其宽负责教堂设计与深化。', 'Pei led the chapel project. Chen designed and developed the building.');
  link('luce', 'chaoKang', 'successor', 'chikwan', '路思义教堂早期方案由张肇康负责，随后由陈其宽接手发展。', 'Chang worked on the initial proposal. Chen took over design development.');
  link('luce', 'pei', 'project', 'chaoKang', '张肇康参与贝聿铭主持的东海大学校园规划及路思义教堂项目。', 'Chang worked with Pei on the campus plan and chapel at Tunghai University.');
  work('sinica-ethnology', 'ethnology', 1986, east, '中央研究院民族学研究所博物馆栋', 'Institute of Ethnology · Museum Wing', '台北', 'Taipei', 'han');
  link('ethnology', 'han', 'founders', 'pan', '汉宝德与潘有光共同创办汉光建筑师事务所。', 'Han and Pan co-founded Hanguang Architects.');
  work('jingmei', 'xiu', null, east, '景美女中校舍', 'Jingmei Girls’ High School', '台北', 'Taipei', 'xiu');
  work('hualien-library', 'xiu', null, east, '花莲师院图书馆', 'Hualien Teachers College Library', '花莲', 'Hualien', 'xiu');
  work('weidao', 'xiu', null, east, '卫道中学圣堂', 'Wei Dao High School Chapel', '台中', 'Taichung', 'xiu');
  work('sun-moon-lake', 'xiu', null, east, '日月潭教师会馆', 'Sun Moon Lake Teachers’ Hostel', '南投', 'Nantou', 'xiu');
  link('xiu', 'xiu', 'founders', 'fu', '1956 年，修泽兰与傅积宽离开铁路局，共同创办泽群建筑师事务所。', 'In 1956 Xiu and Fu left the railway administration and founded their architecture practice together.');

  person('nakamura', 11365628, '中村拓志', 'Hiroshi Nakamura', 'Nakamura Hiroshi NAP');
  person('kuma', 725462, '隈研吾', 'Kengo Kuma', 'Kuma Kengo KKAA');
  person('chiba', 6746566, '千叶学', 'Manabu Chiba', '千葉学 Chiba Manabu');
  source('nap', '中村拓志事务所 · 履历', 'Hiroshi Nakamura & NAP · Profile', 'https://www.nakam.info/en/about/');
  source('ribbon', '中村拓志事务所 · 丝带教堂', 'Hiroshi Nakamura & NAP · Ribbon Chapel', 'https://www.nakam.info/en/works/ribbon-chapel/');
  source('optical', '中村拓志事务所 · 光学玻璃住宅', 'Hiroshi Nakamura & NAP · Optical Glass House', 'https://www.nakam.info/en/works/optical-glass-house/');
  source('kamikatsu', '中村拓志事务所 · 上胜町零废弃中心', 'Hiroshi Nakamura & NAP · Kamikatsu Zero Waste Center', 'https://www.nakam.info/en/works/kamikatsu0/');
  source('fuchu', '府中市 · 新市政厅设计分工', 'City of Fuchu · New City Hall design roles', 'https://www.city.fuchu.tokyo.jp/gyosei/shincyosha/keii_torikumi/kihon_jissisekkei/sinpojiumukaisaikekka.html');
  work('ribbon', 'ribbon', 2013, east, '丝带教堂', 'Ribbon Chapel', '尾道', 'Onomichi', 'nakamura');
  work('optical', 'optical', 2012, east, '光学玻璃住宅', 'Optical Glass House', '广岛', 'Hiroshima', 'nakamura');
  work('kamikatsu', 'kamikatsu', 2020, east, '上胜町零废弃中心', 'Kamikatsu Zero Waste Center', '上胜町', 'Kamikatsu', 'nakamura');
  link('nap', 'kuma', 'office', 'nakamura', '中村拓志毕业后进入隈研吾事务所，2002 年创立自己的事务所。', 'Nakamura joined Kengo Kuma & Associates after graduation and founded his own practice in 2002.');
  work('fuchu', 'fuchu', null, east, '府中市新市政厅', 'New Fuchu City Hall', '府中', 'Fuchu', 'chiba');
  phase('chiba', '建筑设计负责人，与久米设计组成联合体', 'Design lead in a joint venture with Kume Sekkei');

  // Two proposals for one building do not imply that their authors designed it together.
  person('zhaoshen', 15941257, '赵深', 'Zhao Shen', '趙深 Shen Zhao');
  person('chenzhi', null, '陈植', 'Chen Zhi', '陳植 Zhi Chen');
  person('zhubin', 11094007, '朱彬', 'Zhu Bin', 'Chu Pin Pin Chu');
  person('kwan', 20689199, '关颂声', 'Guan Songsheng', '關頌聲 Kwan Sung Sing');
  person('cheng', 22100855, '程泰宁', 'Cheng Taining', '程泰寧 Taining Cheng');
  person('jingzhi', null, '徐敬直', 'Xu Jingzhi', 'Hsu Ching-chih');
  person('huibo', null, '李惠伯', 'Li Huibo');
  source('huagai', '华盖建筑事务所 · 东南大学转载', 'Huagai Architects · Southeast University archive', 'https://www.seu.edu.cn/2024/0226/c124a481581/page.htm');
  source('jitai', '东南大学档案馆 · 杨廷宝', 'Southeast University Archives · Yang Tingbao', 'https://archives.seu.edu.cn/2014/0716/c801a10129/pagem.htm');
  source('capitalhotel', '南京党史办 · 首都饭店旧址', 'Nanjing municipal history office · Capital Hotel', 'https://dsb.nanjing.gov.cn/yzyj/201311/t20131107_2083930.html');
  source('nanjingfa', '南京党史办 · 国民政府外交部旧址', 'Nanjing municipal history office · Former Ministry of Foreign Affairs', 'https://dsb.nanjing.gov.cn/yzyj/201311/t20131114_2083937.html');
  source('njold', '南京党史办 · 中央博物院旧址', 'Nanjing municipal history office · Former National Central Museum', 'https://dsb.nanjing.gov.cn/yzyj/201311/t20131106_2083918.html');
  source('cheng', '东南大学 · 程泰宁', 'Southeast University · Cheng Taining', 'https://news.seu.edu.cn/2019/0121/c5541a262320/page.htm');
  work('capital-hotel', 'capitalhotel', 1933, east, '首都饭店旧址', 'Former Capital Hotel', '南京', 'Nanjing', 'tongjun');
  work('nanjing-fa', 'nanjingfa', 1935, east, '国民政府外交部旧址', 'Former Ministry of Foreign Affairs', '南京', 'Nanjing', 'yang', 'zhaoshen', 'tongjun', 'chenzhi');
  phase('yang', '早期方案', 'Initial proposal');
  for (const architect of ['zhaoshen', 'tongjun', 'chenzhi']) {
    phase(architect, '1932 · 华盖事务所重新设计', '1932 · Redesign by Huagai Architects');
  }
  link('huagai', 'tongjun', 'founders', 'zhaoshen', '童寯、赵深与陈植在上海共同创办华盖建筑事务所。', 'Tong, Zhao and Chen established Huagai Architects in Shanghai.');
  link('huagai', 'chenzhi', 'founders', 'tongjun', '陈植与宾大校友童寯、赵深在上海共同创办华盖建筑事务所。', 'Chen co-founded Huagai with fellow Penn alumni Tong and Zhao.');
  link('huagai', 'zhaoshen', 'founders', 'chenzhi', '赵深、陈植与童寯共同创办华盖建筑事务所。', 'Zhao and Chen founded Huagai with Tong.');
  work('nanjing-central', 'njold', 1948, east, '中央博物院旧址 · 一期', 'National Central Museum · First Phase', '南京', 'Nanjing', 'jingzhi', 'huibo', 'liang', 'dunzhen');
  phase('jingzhi', '一期工程设计', 'Phase one design');
  phase('huibo', '一期工程设计', 'Phase one design');
  phase('liang', '设计顾问', 'Design adviser');
  phase('dunzhen', '设计顾问', 'Design adviser');
  link('njold', 'jingzhi', 'project', 'huibo', '徐敬直与李惠伯共同负责中央博物院一期工程设计。', 'Xu and Li were responsible for designing the first phase of the National Central Museum.');
  link('njold', 'liang', 'project', 'dunzhen', '两人同为中央博物院一期工程设计顾问，设计由徐敬直、李惠伯负责。', 'Both advised on the first phase designed by Xu Jingzhi and Li Huibo.');
  link('njold', 'jingzhi', 'project', 'liang', '徐敬直与李惠伯负责设计，梁思成与刘敦桢担任顾问。', 'Xu and Li led the design. Liang and Liu advised on the project.');
  link('cheng', 'yang', 'teacher', 'cheng', '程泰宁就读于南京工学院建筑系时师从杨廷宝。', 'Cheng studied under Yang at Nanjing Institute of Technology.');
  work('nj-museum-new', 'cheng', 2013, east, '南京博物院新馆', 'Nanjing Museum · New Building', '南京', 'Nanjing', 'cheng');
  phase('cheng', '2008 · 设计，2013 · 竣工', 'Designed in 2008, completed in 2013');
  work('zhejiang-art', 'cheng', 2008, east, '浙江美术馆', 'Zhejiang Art Museum', '杭州', 'Hangzhou', 'cheng');
  work('huanglong-hotel', 'cheng', 1984, east, '黄龙饭店 · 设计方案', 'Huanglong Hotel · Design', '杭州', 'Hangzhou', 'cheng');

  person('zhangli', 133162816, '张利', 'Zhang Li', '張利 Li Zhang');
  person('zhuang', 84480006, '庄惟敏', 'Zhuang Weimin', '莊惟敏 Weimin Zhuang');
  person('yufan', 132106254, '朱育帆', 'Zhu Yufan', 'Yufan Zhu');
  person('shiling', 9353723, '郑时龄', 'Zheng Shiling', '鄭時齡 Shiling Zheng');
  person('tongming', 108117898, '童明', 'Tong Ming', 'Ming Tong TM Studio 梓耘斋');
  source('zhangli', '清华大学 · 张利与冬奥场馆', 'Tsinghua University · Zhang Li and the Winter Games', 'https://www.tsinghua.edu.cn/info/1662/91370.htm');
  source('zhuang', '清华大学建筑学院 · 庄惟敏', 'Tsinghua School of Architecture · Zhuang Weimin', 'https://www.arch.tsinghua.edu.cn/info/rw_jzx/1403');
  source('yufan', '清华大学建筑学院 · 朱育帆', 'Tsinghua School of Architecture · Zhu Yufan', 'https://www.arch.tsinghua.edu.cn/info/rw_fjly/1448');
  source('shiling', '上海视觉艺术学院 · 郑时龄', 'Shanghai Institute of Visual Arts · Zheng Shiling', 'https://www.siva.edu.cn/2024/0726/c434a2587/page.htm');
  work('shougang-big-air', 'zhangli', null, east, '首钢滑雪大跳台 · 雪飞天', 'Big Air Shougang', '北京', 'Beijing', 'zhangli');
  phase('zhangli', '北京冬奥会 · 清华团队主持设计', 'Design lead, Tsinghua team · Beijing Winter Olympics');
  work('national-ski-jumping', 'zhangli', null, east, '国家跳台滑雪中心 · 雪如意', 'National Ski Jumping Centre · Snow Ruyi', '张家口', 'Zhangjiakou', 'zhangli');
  phase('zhangli', '北京冬奥会 · 张家口赛区总设计师', 'Chief designer for the Zhangjiakou zone');
  work('shougang-square', 'yufan', 2020, east, '首钢西十冬奥广场景观', 'Shougang Winter Olympics Plaza · Landscape', '北京', 'Beijing', 'yufan');
  phase('yufan', '2017–2020 · 景观设计', '2017–2020 · Landscape design');
  work('chenshan-quarry', 'yufan', null, east, '上海辰山植物园矿坑花园', 'Quarry Garden · Shanghai Chenshan Botanical Garden', '上海', 'Shanghai', 'yufan');
  work('beijing-shooting', 'zhuang', null, east, '北京射击馆', 'Beijing Shooting Range Hall', '北京', 'Beijing', 'zhuang');
  work('beijing-shotgun', 'zhuang', null, east, '北京奥运会飞碟靶场', 'Beijing Olympic Shooting Range · Clay Target Field', '北京', 'Beijing', 'zhuang');
  work('beijing-judo', 'zhuang', null, east, '北京奥运会柔道跆拳道馆', 'Beijing Olympic Judo and Taekwondo Arena', '北京', 'Beijing', 'zhuang');
  work('zhu-qizhan', 'shiling', null, east, '朱屺瞻艺术馆', 'Zhu Qizhan Art Museum', '上海', 'Shanghai', 'shiling');
  work('fuxing-school', 'shiling', 1998, east, '上海复兴高级中学', 'Shanghai Fuxing Senior High School', '上海', 'Shanghai', 'shiling');
  phase('shiling', '1996–1998 · 校园设计', '1996–1998 · Campus design');
  work('jiaxing-civic', 'shiling', 2002, east, '嘉兴市行政中心', 'Jiaxing Civic Centre', '嘉兴', 'Jiaxing', 'shiling');
  phase('shiling', '2000–2002 · 项目设计', '2000–2002 · Project design');
  source('kwan', '《建筑师》· 基泰工程司', 'The Architect · History of the Kwan practice', 'https://jzss.cbpt.cnki.net/portal/journal/portal/client/paper/8a44796bc1c1242bf8f9d8cc13e779e0');
  link('kwan', 'kwan', 'office', 'zhubin', '朱彬在关颂声创办的天津基泰工程司担任建筑工程师，成为事务所合伙人。', 'Zhu joined the Tianjin practice founded by Guan as an architect and became a partner.');
  link('jitai', 'kwan', 'office', 'yang', '1927 年，杨廷宝加入关颂声创办的基泰工程司，承担主要设计工作。', 'Yang joined Guan’s practice in 1927 and took a leading role in architectural design.');
  source('chungshan', '阳明山中山楼 · 建筑沿革', 'Chung-Shan Hall · Building history', 'https://chungshanhall.ntl.edu.tw/cht/index.php?code=list&ids=101');
  work('chung-shan', 'chungshan', 1966, east, '阳明山中山楼', 'Chung-Shan Hall · Yangmingshan', '台北', 'Taipei', 'xiu');
  source('yuyi', 'ArchDaily · 于漪教育教学思想研究中心', 'ArchDaily · Research Centre for Yu Yi Educational Thought', 'https://www.archdaily.com/1027710/research-centre-for-yu-yi-educational-thought-tm-studio');
  source('dishui', 'ArchDaily · 滴水湖一号码头', 'ArchDaily · Pier One Dishui Lake', 'https://www.archdaily.com/1032816/pier-one-dishui-lake-tm-studio');
  work('yuyi', 'yuyi', 2024, east, '于漪教育教学思想研究中心', 'Research Centre for Yu Yi Educational Thought', '上海', 'Shanghai', 'tongming');
  work('dishui', 'dishui', 2023, east, '滴水湖一号码头', 'Pier One Dishui Lake', '上海', 'Shanghai', 'tongming');
  person('nianci', 11075296, '戴念慈', 'Dai Nianci', 'Nianci Dai');
  source('nianci', '南京大学 · 戴念慈', 'Nanjing University · Dai Nianci', 'https://www.nju.edu.cn/info/3891/406801.htm');
  work(233705, 'nianci', null, east, '中国美术馆', 'National Art Museum of China', '北京', 'Beijing', 'nianci', 'zhuang');
  phase('nianci', '原建筑设计', 'Original building design');
  phase('zhuang', '主持改造设计', 'Renovation design lead', 'zhuang');
  work('beijing-hotel-west', 'nianci', null, east, '北京饭店西楼', 'Beijing Hotel · West Wing', '北京', 'Beijing', 'nianci');
  work('queli', 'nianci', null, east, '阙里宾舍', 'Queli Hotel', '曲阜', 'Qufu', 'nianci');

  // DS+R credits are project-specific. The founding pair, later partners
  // and design leads held different roles at different points in time.
  person('diller', 1225543, '伊丽莎白·迪勒', 'Elizabeth Diller', '莉兹·迪勒 Liz Diller Diller Scofidio + Renfro DS+R DSR');
  person('renfro', null, '查尔斯·伦弗罗', 'Charles Renfro', '查尔斯·伦弗洛 Diller Scofidio + Renfro DS+R DSR');
  person('gilmartin', null, '本杰明·吉尔马丁', 'Benjamin Gilmartin', 'Ben Gilmartin Diller Scofidio + Renfro DS+R DSR');
  person('oudolf', null, '皮特·奥多夫', 'Piet Oudolf', '皮特·奥多尔夫');
  person('jamesCorner', null, '詹姆斯·科纳', 'James Corner', '詹姆斯·柯纳 Field Operations');
  source('cornerPenn', '宾夕法尼亚大学 · 詹姆斯·科纳', 'University of Pennsylvania · James Corner', 'https://www.design.upenn.edu/people/james-corner');
  source('dsrCooper', '库珀联盟学院 · 斯科菲迪奥', 'Cooper Union · Ricardo Scofidio', 'https://archweb.cooper.edu/faculty/faculty/scofidio.html');
  source('dsrBlur', 'DS+R · 雾馆', 'DS+R · Blur Building', 'https://dsrny.com/project/blur-building');
  source('dsrIca', 'DS+R · 波士顿当代艺术协会', 'DS+R · ICA Boston', 'https://dsrny.com/project/institute-of-contemporary-art');
  source('dsrLine', 'DS+R · 高线公园', 'DS+R · High Line', 'https://dsrny.com/project/the-high-line');
  source('dsrBroad', 'DS+R · 布洛德美术馆', 'DS+R · The Broad', 'https://dsrny.com/project/the-broad');
  source('dsrShed', 'DS+R · The Shed', 'DS+R · The Shed', 'https://dsrny.com/project/the-shed');
  source('dsrMoma', 'DS+R · 纽约现代艺术博物馆', 'DS+R · MoMA', 'https://dsrny.com/project/the-museum-of-modern-art');
  source('dsrZaryadye', 'DS+R · 扎里亚季耶公园', 'DS+R · Zaryadye Park', 'https://dsrny.com/project/zaryadye-park');
  source('dsrJuilliard', 'DS+R · 天津茱莉亚学院', 'DS+R · The Tianjin Juilliard School', 'https://dsrny.com/project/tianjin-juilliard');
  link('dsrCooper', 'diller', 'founders', 'scofidio', '迪勒与斯科菲迪奥于 1979 年共同创办 Diller + Scofidio。', 'Diller and Scofidio started Diller + Scofidio together in 1979.');
  work('blur-building', 'dsrBlur', 2002, eu, '瑞士世博会雾馆', 'Blur Building · Swiss Expo', '伊韦尔东', 'Yverdon-les-Bains', 'diller', 'scofidio', 'renfro');
  phase('diller', '合伙人', 'Partner');
  phase('scofidio', '合伙人', 'Partner');
  phase('renfro', '项目负责人之一', 'One of the project leaders');
  work('ica-boston', 'dsrIca', 2006, us, '波士顿当代艺术协会新馆', 'Institute of Contemporary Art · Boston', '波士顿', 'Boston', 'diller', 'scofidio', 'renfro');
  work(843869, 'dsrLine', 2009, us, '纽约高线公园', 'High Line', '纽约', 'New York', 'diller', 'scofidio', 'renfro', 'jamesCorner', 'oudolf');
  for (const id of ['diller', 'scofidio', 'renfro']) phase(id, 'DS+R 合伙人 · 2009 年首段开放', 'DS+R partner · First section opened in 2009');
  phase('jamesCorner', 'Field Operations · 景观与城市设计', 'Field Operations · Landscape and urban design', 'cornerPenn');
  phase('oudolf', '植物配置设计', 'Planting design');
  work('la-broad', 'dsrBroad', 2015, us, '布洛德美术馆', 'The Broad', '洛杉矶', 'Los Angeles', 'diller', 'scofidio', 'renfro', 'gilmartin');
  phase('gilmartin', '设计团队成员', 'Design team member');
  work('zaryadye', 'dsrZaryadye', 2017, eu, '扎里亚季耶公园', 'Zaryadye Park', '莫斯科', 'Moscow', 'diller', 'scofidio', 'renfro', 'gilmartin');
  for (const id of ['diller', 'scofidio', 'renfro', 'gilmartin']) phase(id, 'DS+R 项目合伙人', 'DS+R project partner');
  work('ny-the-shed', 'dsrShed', 2019, us, 'The Shed 艺术中心', 'The Shed · Bloomberg Building', '纽约', 'New York', 'diller', 'scofidio', 'renfro', 'gilmartin');
  work(188740, 'dsrMoma', 2019, us, '纽约现代艺术博物馆 · 2019 年扩建', 'MoMA · 2019 Renovation and Expansion', '纽约', 'New York', 'diller', 'scofidio', 'renfro', 'gilmartin');
  for (const id of ['diller', 'scofidio', 'renfro', 'gilmartin']) {
    phase(id, '2019 年改扩建 · DS+R 合伙人', '2019 renovation and expansion · DS+R partner');
  }

  work('tianjin-juilliard', 'dsrJuilliard', 2020, east, '天津茱莉亚学院', 'The Tianjin Juilliard School', '天津', 'Tianjin', 'diller', 'renfro', 'gilmartin');
  for (const id of ['diller', 'renfro', 'gilmartin']) phase(id, 'DS+R 项目合伙人', 'DS+R project partner');

  // Gehry's Paris employment is recorded separately from the buildings he
  // later designed on his own or with named collaborators.
  person('gehry', 180374, '弗兰克·盖里', 'Frank Gehry', '弗兰克·盖瑞 弗兰克·格里 法蘭克·蓋瑞 Frank O. Gehry Frank Owen Gehry Gehry Partners');
  person('remondet', 2848512, '安德烈·勒蒙代', 'André Remondet');
  person('milunic', 521787, '弗拉多·米卢尼奇', 'Vlado Milunić', 'Vlado Milunic');
  prize('gehry', '1989', 1989);
  source('pragueDance', '布拉格市旅游局 · 跳舞的房子', 'Prague City Tourism · Dancing House', 'https://prague.eu/en/objevujte/dancing-house-tancici-dum/');
  source('bilbaoGuggenheim', '毕尔巴鄂古根海姆博物馆', 'Guggenheim Museum Bilbao', 'https://www.guggenheim-bilbao.eus/el-edificio/la-construccion');
  source('laPhil', '洛杉矶爱乐乐团 · 音乐厅开幕', 'LA Phil · Opening of Walt Disney Concert Hall',
    'https://www.laphil.com/posts/countdown-to-october-2003-opening-of-walt-disney-concert-hall-home-of-the-los-angeles-philharmonic');
  link('gehry', 'remondet', 'office', 'gehry', '1961 年盖里移居巴黎，在安德烈·勒蒙代的事务所工作。', 'Gehry joined André Remondet’s office when he moved to Paris in 1961.');
  link('pragueDance', 'gehry', 'project', 'milunic', '盖里与米卢尼奇共同设计了布拉格伏尔塔瓦河畔的跳舞的房子。', 'Gehry and Milunić designed the Dancing House together on Prague’s Vltava riverfront.');
  work(2655243, 'gehry', 1978, us, '盖里自宅 · 圣莫尼卡', 'Gehry Residence', '圣莫尼卡', 'Santa Monica', 'gehry');
  work(244816, 'pragueDance', 1996, eu, '跳舞的房子', 'Dancing House', '布拉格', 'Prague', 'milunic', 'gehry');
  work(179199, 'bilbaoGuggenheim', 1997, eu, '毕尔巴鄂古根海姆博物馆', 'Guggenheim Museum Bilbao', '毕尔巴鄂', 'Bilbao', 'gehry');
  work(474326, 'laPhil', 2003, us, '华特·迪士尼音乐厅', 'Walt Disney Concert Hall', '洛杉矶', 'Los Angeles', 'gehry');

  // Naoshima: keep exhibition and architectural contributions separate.
  person('ando', 208220, '安藤忠雄', 'Tadao Ando', 'Tadao Andō');
  person('ufan', 399775, '李禹焕', 'Lee Ufan', '李禹煥 Lee U-fan 이우환');
  prize('ando', '1995', 1995);
  source('naoshima', '倍乐生艺术场直岛 · 馆舍资料', 'Benesse Art Site Naoshima · Media kit',
    'https://benesse-artsite.jp/en/contact/press/BASN_MediaKit_Jan2016_GenegalPress_eng.pdf');
  source('leeMuseum', '倍乐生艺术场直岛 · 李禹焕美术馆', 'Benesse Art Site Naoshima · Lee Ufan Museum',
    'https://www.benesse-artsite.jp/en/art/lee-ufan.html');
  source('naoshimaNew', '倍乐生艺术场直岛 · 新馆开幕', 'Benesse Art Site Naoshima · New museum opening',
    'https://benesse-artsite.jp/en/contact/press/20250530_pressrelease_en.pdf#page=1');
  link('ando', 'corb', 'influence', 'ando', '安藤自学时反复研读勒·柯布西耶的作品，后来到访马赛公寓，特别留意混凝土的用法。', 'Ando studied Le Corbusier’s publications on his own and later visited the Marseille Unité to examine its use of concrete.');
  link('leeMuseum', 'ando', 'project', 'ufan', '安藤忠雄与艺术家李禹焕合作建馆。安藤设计建筑，李禹焕以雕塑和绘画回应场地。', 'Ando designed the museum in collaboration with artist Lee Ufan. Lee’s sculpture and paintings respond to the site.');
  work(11548172, 'ando', 1988, east, '水之教堂', 'Church on the Water', '北海道占冠村', 'Tomamu, Hokkaido', 'ando');
  work(1655766, 'ando', 1989, east, '光之教堂', 'Church of the Light', '大阪府茨木市', 'Ibaraki, Osaka', 'ando');
  work(11337013, 'naoshima', 1992, east, '倍乐生之家 · 美术馆', 'Benesse House · Museum', '直岛', 'Naoshima', 'ando');
  phase('ando', '1992 年开放的美术馆本馆', 'Museum building opened in 1992');
  work('rokko-ii', 'ando', 1993, east, '六甲集合住宅 · 二期', 'Rokko Housing II', '神户', 'Kobe', 'ando');
  work(4556499, 'naoshima', 2004, east, '地中美术馆', 'Chichu Art Museum', '直岛', 'Naoshima', 'ando');
  work(11522528, 'naoshima', 2010, east, '李禹焕美术馆', 'Lee Ufan Museum', '直岛', 'Naoshima', 'ando', 'ufan');
  phase('ando', '建筑设计', 'Architect');
  phase('ufan', '艺术家 · 雕塑与绘画', 'Artist · Sculpture and painting', 'leeMuseum');
  work('naoshima-new', 'naoshimaNew', 2025, east, '直岛新美术馆', 'Naoshima New Museum of Art', '直岛', 'Naoshima', 'ando');

  // Toyo Ito's collaborators and the four offices at Rikuzentakata.
  person('breuer', 57588, '马塞尔·布鲁尔', 'Marcel Breuer', '马塞尔·布罗伊尔');
  person('ashihara', 3572675, '芦原义信', 'Yoshinobu Ashihara', '芦原義信');
  person('sou', 3133614, '藤本壮介', 'Sou Fujimoto', '藤本壯介');
  person('inui', null, '乾久美子', 'Kumiko Inui');
  person('hirata', null, '平田晃久', 'Akihisa Hirata');
  person('balmond', null, '塞西尔·巴尔蒙德', 'Cecil Balmond', '塞西尔·巴蒙德');
  source('sendaiCity', '仙台市 · 仙台媒体中心', 'City of Sendai · Sendai Mediatheque',
    'https://www.city.sendai.jp/kekan/jigyosha/taisaku/kenchiku/toshikekan/toshikekan/viewpoint/documents/a027.pdf#page=1');
  source('itoPavilion', '蛇形画廊 · 2002 年夏季展亭', 'Serpentine · 2002 Pavilion',
    'https://www.serpentinegalleries.org/whats-on/serpentine-gallery-pavilion-2002-toyo-ito-and-cecil-balmond-arup/');
  source('rikuzentakata', '大家的家 · 陆前高田', 'Home-for-All · Rikuzentakata', 'https://www.home-for-all.org/rikuzentakata');
  source('jpVenice', '日本国际交流基金会 · 2012 年威尼斯建筑双年展日本馆', 'Japan Foundation · Japan Pavilion, Venice 2012',
    'https://venezia-biennale-japan.jpf.go.jp/e/architecture/2012');
  link('ito', 'breuer', 'office', 'ashihara', '芦原义信曾在布鲁尔的美国事务所工作，回国后为伊东丰雄一家设计东京住宅。', 'Ashihara worked in Breuer’s US office before returning to Japan and designing a Tokyo home for Ito’s family.');
  work(117048885, 'itoPavilion', 2002, eu, '蛇形画廊展亭', 'Serpentine Pavilion', '伦敦', 'London', 'ito', 'balmond');
  phase('balmond', '与伊东共同设计 · 奥雅纳', 'Co-design with Ito · Arup');
  link('itoPavilion', 'ito', 'project', 'balmond', '伊东丰雄与奥雅纳的巴尔蒙德合作设计了 2002 年蛇形画廊展亭，以旋转并扩大的立方体推导结构。', 'Ito and Arup’s Cecil Balmond designed the 2002 Serpentine Pavilion together, deriving its structure from a cube that expands as it rotates.');
  link('jpVenice', 'ito', 'project', 'inui', '乾久美子与伊东丰雄参与陆前高田“大家的家”设计，与当地居民共同研究重建方案。', 'Inui joined Ito and local residents in developing the Home-for-All project in Rikuzentakata.');
  link('jpVenice', 'ito', 'project', 'sou', '藤本壮介参与伊东丰雄发起的陆前高田“大家的家”，设计过程在 2012 年威尼斯建筑双年展展出。', 'Fujimoto worked with Ito on Home-for-All in Rikuzentakata. The 2012 Venice Architecture Biennale presented their design process.');
  link('jpVenice', 'ito', 'project', 'hirata', '平田晃久与伊东丰雄共同参与陆前高田“大家的家”，为灾后居民设计聚会空间。', 'Hirata collaborated with Ito on a gathering space for residents in Rikuzentakata after the tsunami.');
  work(12769041, 'ito', 1986, east, '风之塔', 'Tower of Winds', '横滨', 'Yokohama', 'ito');
  work(988508, 'sendaiCity', 2001, east, '仙台媒体中心', 'Sendai Mediatheque', '仙台', 'Sendai', 'ito');
  phase('ito', '2001 年对外开放', 'Opened to the public in 2001');
  work('ito-tods', 'ito', 2004, east, '表参道 TOD’S 大楼', 'TOD’S Omotesando Building', '东京', 'Tokyo', 'ito');
  work(28154423, 'ito', 2007, east, '多摩美术大学图书馆 · 八王子校区', 'Tama Art University Library · Hachioji Campus', '八王子', 'Hachioji', 'ito');
  work(713442, 'ito', 2009, east, '高雄世运主场馆', 'World Games Main Stadium', '高雄', 'Kaohsiung', 'ito');
  work(11377188, 'ito', 2011, east, '今治市伊东丰雄建筑博物馆', 'Toyo Ito Museum of Architecture', '今治', 'Imabari', 'ito');
  work('home-for-all-rikuzentakata', 'rikuzentakata', 2012, east, '陆前高田 · 大家的家', 'Home-for-All · Rikuzentakata', '陆前高田', 'Rikuzentakata', 'ito', 'inui', 'sou', 'hirata');

  // The dated refuge is a design. Marseille distinguishes Perriand's kitchen
  // proposal from the authorship of the housing block and the fitted kitchen.
  person('gray', 438129, '艾琳·格雷', 'Eileen Gray', '艾琳·葛瑞 爱琳·格雷');
  person('badovici', 1543673, '让·巴多维奇', 'Jean Badovici');
  person('perriand', 446451, '夏洛特·佩里昂', 'Charlotte Perriand', '夏洛特·贝里安');
  person('reyMillet', null, '居伊·雷-米耶', 'Guy Rey-Millet');
  source('arcs1600', '蓬皮杜中心 · 佩里昂与阿尔克滑雪区', 'Centre Pompidou · Charlotte Perriand at Les Arcs',
    'https://mediation.centrepompidou.fr/education/ressources/ENS-perriand/ENS-perriand.htm');
  source('e1027', '摩登海岸 · E-1027 修复资料', 'Cap Moderne · E-1027 restoration',
    'https://capmoderne.com/media/2021/E-1027_Press_Release_17_June_2021.pdf#page=2');
  source('perriand', '蓬皮杜中心 · 夏洛特·佩里昂年表', 'Centre Pompidou · Charlotte Perriand chronology',
    'https://www.centrepompidou.fr/fileadmin/user_upload/dossier-ressources_charlotte-perriand_chronologie2.pdf.pdf#page=8');
  source('marseilleUnite', '勒·柯布西耶基金会 · 马赛公寓', 'Fondation Le Corbusier · Unité d’habitation, Marseille',
    'https://www.fondationlecorbusier.fr/oeuvre-architecture/realisations-unite-dhabitation-marseille-france-1945-1952/');
  link('e1027', 'gray', 'project', 'badovici', '1926 至 1929 年，格雷与巴多维奇合作建造了地中海岸的 E-1027 别墅。', 'Gray collaborated with Badovici on the seaside Villa E-1027 from 1926 to 1929.');
  link('perriand', 'perriand', 'project', 'pierre', '佩里昂与皮埃尔·让纳雷在 1938 年提出可拆装的桶形山屋方案。', 'Perriand and Pierre Jeanneret designed a demountable mountain refuge together in 1938.');
  link('perriand', 'corb', 'project', 'perriand', '佩里昂在勒·柯布西耶与皮埃尔·让纳雷的工作室负责家具与室内设备设计，合作持续十年。', 'Perriand collaborated with Le Corbusier and Pierre Jeanneret on furniture and interior equipment in their studio for ten years.');
  link('arcs1600', 'perriand', 'project', 'reyMillet', '佩里昂与雷-米耶共同设计了法国阿尔克 1600 滑雪区依山就势的瀑布公寓。', 'Perriand and Rey-Millet designed the slope-hugging La Cascade residential building at Arc 1600 in the French Alps.');
  work(627266, 'e1027', 1929, eu, 'E-1027 海滨别墅', 'Villa E-1027', '罗克布吕讷-卡普马丹', 'Roquebrune-Cap-Martin', 'gray', 'badovici');
  phase('gray', '建筑与室内设计', 'Architecture and interiors');
  phase('badovici', '建筑合作', 'Architectural collaboration');
  work('refuge-tonneau', 'perriand', 1938, eu, '桶形山屋 · 设计方案', 'Refuge Tonneau · Design proposal', '法国', 'France', 'perriand', 'pierre');
  work(2587975, 'marseilleUnite', 1952, eu, '马赛公寓', 'Unité d’habitation · Marseille', '马赛', 'Marseille', 'corb', 'perriand');
  phase('corb', '建筑设计 · 1952 年落成', 'Architecture · Inaugurated in 1952');
  phase('perriand', '一体式厨房原案', 'Initial proposal for the fitted kitchen');

  work('arcs-cascade', 'arcs1600', 1969, eu, '阿尔克 1600 · 瀑布公寓', 'Résidence La Cascade · Arc 1600', '莱萨尔克', 'Les Arcs', 'perriand', 'reyMillet');

  person('lina', 272400, '莉娜·博·巴尔迪', 'Lina Bo Bardi', '莉娜·博巴尔迪 丽娜·博·巴迪');
  person('ferraz', null, '马塞洛·费拉兹', 'Marcelo Ferraz');
  person('vainer', null, '安德烈·瓦伊纳', 'André Vainer', 'Andre Vainer');
  person('elito', null, '埃德松·埃利托', 'Edson Elito');
  source('institutoBardi', '巴尔迪研究所 · 莉娜·博·巴尔迪年表', 'Instituto Bardi · Lina Bo Bardi',
    'https://institutobardi.org.br/en/grupo_the-founders/04_lina-bo-bardi_en/');
  source('pompeia', '圣保罗 Sesc · 庞培亚中心', 'Sesc São Paulo · Pompeia',
    'https://portal.sescsp.org.br/pt/sobre-o-sesc/unidades/11_POMPEIA');
  source('oficina', '巴尔迪研究所 · 奥菲西纳剧院改造', 'Instituto Bardi · Teatro Oficina renovation',
    'https://institutobardi.org.br/revista/3863/');
  link('pompeia', 'lina', 'project', 'ferraz', '费拉兹与巴尔迪合作，将圣保罗庞培亚区的工厂改成 Sesc 社区文体中心。', 'Ferraz collaborated with Bo Bardi on the conversion of a former factory into Sesc Pompeia in São Paulo.');
  link('pompeia', 'lina', 'project', 'vainer', '瓦伊纳与巴尔迪、费拉兹共同参与 Sesc 庞培亚中心的改造设计。', 'Vainer worked with Bo Bardi and Ferraz on the Sesc Pompeia conversion.');
  link('oficina', 'lina', 'project', 'elito', '巴尔迪与埃利托共同署名圣保罗奥菲西纳剧院的改造设计。', 'Bo Bardi and Elito jointly designed the renovation of São Paulo’s Teatro Oficina.');
  work(28105029, 'institutoBardi', 1951, latin, '玻璃之家 · 巴尔迪自宅', 'Casa de Vidro · Glass House', '圣保罗', 'São Paulo', 'lina');
  work(127603419, 'institutoBardi', 1968, latin, '圣保罗艺术博物馆 · 保利斯塔大道馆', 'MASP · Avenida Paulista Building', '圣保罗', 'São Paulo', 'lina');
  work(645190, 'pompeia', 1982, latin, '庞培亚文体中心', 'Sesc Pompeia', '圣保罗', 'São Paulo', 'lina', 'vainer', 'ferraz');
  for (const id of ['lina', 'vainer', 'ferraz']) phase(id, '旧厂改造 · 1982 年首期开放', 'Factory conversion · First phase opened in 1982');
  work(7691937, 'institutoBardi', 1994, latin, '奥菲西纳剧院 · 改造', 'Teatro Oficina · Renovation', '圣保罗', 'São Paulo', 'lina', 'elito');
  for (const id of ['lina', 'elito']) phase(id, '剧院改造设计', 'Theatre renovation design', 'oficina');

  // Professional training and partnerships in Dhaka and Sri Lanka.
  person('tabassum', 27451427, '玛丽娜·塔巴苏姆', 'Marina Tabassum', '玛丽娜·塔巴瑟姆 MTA URBANA');
  person('chowdhury', 6374223, '卡谢夫·马布布·乔杜里', 'Kashef Mahboob Chowdhury', 'Kashef Chowdhury URBANA');
  person('shaha', null, '乌塔姆·库马尔·沙哈', 'Uttam Kumar Shaha', 'Nandan Architects');
  person('lari', 8049815, '亚丝明·拉里', 'Yasmeen Lari', '雅斯敏·拉里');
  person('bawa', 3610582, '杰弗里·巴瓦', 'Geoffrey Bawa', '杰弗里·包瓦 乔佛瑞·包瓦');
  person('plesner', 2902277, '乌尔里克·普莱斯纳', 'Ulrik Plesner');
  source('tabassumYale', '耶鲁大学建筑学院 · 塔巴苏姆', 'Yale School of Architecture · Marina Tabassum',
    'https://www.architecture.yale.edu/calendar/628-the-work-of-marina-tabassum-architects');
  source('dhakaIndependence', 'MTA · 达卡独立博物馆与纪念塔', 'MTA · Museum of Independence',
    'https://marinatabassumarchitects.com/museum-of-independence/');
  source('baitRouf', 'Archnet · 拜特·乌尔·鲁夫清真寺', 'Archnet · Bait Ur Rouf Mosque', 'https://www.archnet.org/sites/15120');
  source('friendship', 'Archnet · 友谊中心', 'Archnet · Friendship Centre', 'https://www.archnet.org/sites/15121');
  source('khudiBari', 'MTA · Khudi Bari 模块住宅', 'MTA · Khudi Bari', 'https://marinatabassumarchitects.com/khudi-bari/');
  source('lariAzw', '维也纳建筑中心 · 亚丝明·拉里年表', 'Architekturzentrum Wien · Yasmeen Lari chronology',
    'https://www.azw.at/wp-content/uploads/2023/03/Biography-Yasmeen-Lari.pdf#page=1');
  source('deSilva', 'Archnet · 德席尔瓦住宅', 'Archnet · A.S.H. De Silva House', 'https://www.archnet.org/sites/2995');
  source('polontalawa', 'Archnet · 波隆塔拉瓦庄园住宅', 'Archnet · Polontalawa Estate Bungalow', 'https://www.archnet.org/sites/3006');
  source('bawaSpace', '杰弗里·巴瓦基金会 · 巴瓦空间', 'Geoffrey Bawa Trust · The Bawa Space', 'https://geoffreybawa.com/bawa-space');
  source('lankaParliament', '斯里兰卡议会 · 议会建筑群', 'Parliament of Sri Lanka · The Parliamentary Complex',
    'https://www.parliament.lk/files/pdf/cpc/nb_20120908.pdf#page=2');
  link('tabassumYale', 'shaha', 'mentor', 'tabassum', '塔巴苏姆在 Nandan Architects 接受沙哈的建筑实践指导，随后与乔杜里创办 URBANA。', 'Shaha trained Tabassum in architectural practice at Nandan Architects before she co-founded URBANA with Chowdhury.');
  link('tabassumYale', 'tabassum', 'founders', 'chowdhury', '塔巴苏姆与乔杜里共同创办 URBANA，1997 年赢得达卡独立纪念塔及博物馆竞赛。', 'Tabassum and Chowdhury co-founded URBANA. In 1997 they won the Dhaka Independence Monument and Museum competition.');
  link('polontalawa', 'bawa', 'project', 'plesner', '普莱斯纳提议把庄园住宅移到巨石间。巴瓦与他一同勘察现场，用木棍和绳子放样。', 'Plesner proposed moving the plantation house into a field of boulders. He and Bawa surveyed the site and laid out the plan with sticks and string.');
  work('friendship-gaibandha', 'friendship', 2011, south, '盖班达友谊中心', 'Friendship Centre', '盖班达', 'Gaibandha', 'chowdhury');
  work('bait-ur-rouf', 'baitRouf', 2012, south, '拜特·乌尔·鲁夫清真寺', 'Bait Ur Rouf Mosque', '达卡', 'Dhaka', 'tabassum');
  work(25587621, 'dhakaIndependence', 2013, south, '达卡独立纪念塔', 'Swadhinata Stambha · Independence Monument', '达卡', 'Dhaka', 'tabassum', 'chowdhury');
  for (const id of ['tabassum', 'chowdhury']) phase(id, '1997 年竞赛 · 2013 年立塔', 'Competition in 1997 · Tower erected in 2013');
  work('khudi-bari', 'khudiBari', 2020, south, 'Khudi Bari 模块住宅', 'Khudi Bari', '孟加拉国多地', 'Various sites in Bangladesh', 'tabassum');
  phase('tabassum', '2020 年起研发的模块化原型', 'Modular prototype in development since 2020');
  work('lari-house', 'lariAzw', 1973, south, '拉里自宅', 'Lari House', '卡拉奇', 'Karachi', 'lari');
  work('angoori-bagh', 'lariAzw', 1975, south, '安古里花园住宅区', 'Angoori Bagh Housing', '拉合尔', 'Lahore', 'lari');
  work('karachi-ftc', 'lariAzw', 1989, south, '卡拉奇金融贸易中心', 'Finance and Trade Centre · FTC', '卡拉奇', 'Karachi', 'lari');
  phase('lari', '1982 至 1989 年', '1982–1989');
  work('karachi-pso', 'lariAzw', 1991, south, '巴基斯坦国家石油公司总部', 'PSO House', '卡拉奇', 'Karachi', 'lari');
  phase('lari', '1984 至 1991 年', '1984–1991');
  work('de-silva-galle', 'deSilva', 1960, south, '德席尔瓦住宅与诊所', 'A.S.H. De Silva House', '加勒', 'Galle', 'bawa', 'plesner');
  work('kannangara', 'bawaSpace', 1961, south, '坎南加拉住宅 · 今巴瓦空间', 'Kannangara House · The Bawa Space', '科伦坡', 'Colombo', 'bawa');
  phase('bawa', '1959 至 1961 年原住宅设计', 'Original house · 1959–1961');
  work('polontalawa', 'polontalawa', 1965, south, '波隆塔拉瓦庄园住宅', 'Polontalawa Estate Bungalow', '尼卡拉韦蒂耶', 'Nikarawetiya', 'plesner', 'bawa');
  work(7586041, 'lankaParliament', 1982, south, '斯里兰卡议会大厦', 'Parliament of Sri Lanka', '斯里贾亚瓦德纳普拉科特', 'Sri Jayewardenepura Kotte', 'bawa');
  phase('bawa', '总建筑师', 'Chief architect');

  // New Gourna is already indexed as Hassan Fathy Village. Harraniya refers
  // to the archival scheme and not the later built campus at Shabramant.
  person('fathy', 560101, '哈桑·法西', 'Hassan Fathy', '哈桑·法帝 哈桑·法赛 Hassan Fathi');
  person('wassef', 3418644, '拉美西斯·维萨·瓦塞夫', 'Ramses Wissa Wassef');
  person('wakil', 4664731, '阿卜杜勒·瓦希德·瓦基勒', 'Abdel-Wahed El-Wakil', 'Abdel Wahed El Wakil');
  person('adeyemi', 6444872, '昆勒·阿德耶米', 'Kunlé Adeyemi', 'Kunle Adeyemi NLÉ NLE');
  person('strijland', null, '贝伦德·斯特赖兰德', 'Berend Strijland', 'Bart Strijland NLÉ NLE');
  source('gourna', '联合国教科文组织 · 新古尔纳村', 'UNESCO · New Gourna Village', 'https://whc.unesco.org/en/activities/637/');
  source('harraniya', 'Archnet · 哈拉尼亚织造村方案', 'Archnet · Harraniya Weaving Village', 'https://www.archnet.org/sites/2609');
  source('wakilProfile', 'Archnet · 瓦基勒', 'Archnet · Abdel-Wahed El-Wakil', 'https://www.archnet.org/authorities/344');
  source('halawa', 'Archnet · 哈拉瓦住宅', 'Archnet · Halawa House', 'https://www.archnet.org/sites/56');
  source('makoko', 'NLÉ · 马科科漂浮学校', 'NLÉ · Makoko Floating School', 'https://nleworks.com/case/makoko-floating-school-2/');
  source('mindelo', 'NLÉ · 明德卢漂浮音乐中心', 'NLÉ · Mansa Floating Hub', 'https://nleworks.com/case/floating-music-hub/');
  source('laongoClinic', '凯雷建筑事务所 · 拉翁戈医疗与社会福利中心', 'Kéré Architecture · Centre for Health and Social Welfare',
    'https://www.kerearchitecture.com/work/building/centre-for-health-and-social-welfare');
  source('schorge', '凯雷建筑事务所 · 绍尔格中学', 'Kéré Architecture · Lycée Schorge', 'https://www.kerearchitecture.com/work/building/lycee-schorge');
  link('harraniya', 'fathy', 'project', 'wassef', '法西与瓦塞夫合作设计了哈拉尼亚织造村。1957 年方案没有按图建成。', 'Fathy and Wassef collaborated on the Harraniya Weaving Village proposal. The 1957 plan was never built in this form.');
  link('wakilProfile', 'fathy', 'influence', 'wakil', '瓦基勒谈及设计方法的形成时，特意提到哈桑·法西对自己的影响。', 'El-Wakil acknowledged the influence of Fathy on the development of his own design practice.');
  link('makoko', 'adeyemi', 'project', 'strijland', '阿德耶米与斯特赖兰德同属 NLÉ 的拉各斯马科科漂浮学校项目团队。', 'Adeyemi and Strijland worked together on NLÉ’s Makoko Floating School in Lagos.');
  work(14218502, 'gourna', 1952, africa, '新古尔纳村', 'New Gourna Village', '卢克索', 'Luxor', 'fathy');
  phase('fathy', '1946 至 1952 年设计与营建', 'Design and construction · 1946–1952');
  work('harraniya-proposal', 'harraniya', 1957, africa, '哈拉尼亚织造村 · 未实施方案', 'Harraniya Weaving Village · Unbuilt scheme', '吉萨', 'Giza', 'fathy', 'wassef');
  work(5641113, 'halawa', 1975, africa, '哈拉瓦住宅', 'Halawa House', '阿加米', 'Agamy', 'wakil');
  work(25054129, 'makoko', 2013, africa, '马科科漂浮学校', 'Makoko Floating School', '拉各斯', 'Lagos', 'adeyemi', 'strijland');
  for (const id of ['adeyemi', 'strijland']) phase(id, 'NLÉ 设计团队 · 学校原型', 'NLÉ design team · School prototype');
  work('laongo-clinic', 'laongoClinic', 2014, africa, '拉翁戈医疗与社会福利中心', 'Centre for Health and Social Welfare', '拉翁戈', 'Laongo', 'kere');
  phase('kere', '凯雷建筑事务所 · 歌剧村医疗设施', 'Kéré Architecture · Opera Village health facilities', 'kere');
  work('lycee-schorge', 'schorge', 2016, africa, '绍尔格中学', 'Lycée Schorge Secondary School', '库杜古', 'Koudougou', 'kere');
  phase('kere', '凯雷建筑事务所 · 中学校舍', 'Kéré Architecture · Secondary school', 'kere');
  work('mansa-floating', 'mindelo', 2021, africa, '明德卢漂浮音乐中心', 'Mansa Floating Hub · MFS IV', '明德卢', 'Mindelo', 'adeyemi', 'strijland');
  for (const id of ['adeyemi', 'strijland']) phase(id, 'NLÉ 设计团队 · 第四代漂浮结构', 'NLÉ design team · Makoko Floating System IV');

  // From St John’s to Tongji. A proposal, an interior commission, campus
  // construction drawings and a site assignment each carry their own credit.
  person('gropius', 61071, '瓦尔特·格罗皮乌斯', 'Walter Gropius', '沃尔特·格罗皮乌斯 格罗比乌斯 格罗披厄斯');
  person('paulick', 2150348, '理查德·鲍立克', 'Richard Paulick', '鮑立克 理查德·鲍利克');
  person('zuoshen', 11177056, '黄作燊', 'Huang Zuoshen', '黃作燊 Henry Huang Huang Zuo-shen');
  person('dehua', null, '李德华', 'Li Dehua', '李德華');
  person('jizhongW', null, '王吉螽', 'Wang Jizhong');
  person('jingxiang', null, '吴景祥', 'Wu Jingxiang', '吳景祥');
  person('yaxin', null, '朱亚新', 'Zhu Yaxin', '朱亞新');
  person('xinqi', 63847179, '傅信祁', 'Fu Xinqi');
  person('zhaoru', null, '刘昭如', 'Liu Zhaoru', '劉昭如');
  person('huangren', null, '黄仁', 'Huang Ren', '黃仁');
  source('tjSeventy', '同济大学 · 同济建筑七十年', 'Tongji University · Seventy years of architecture',
    'https://caup.tongji.edu.cn/47/c8/c10928a280520/page.htm');
  source('tjDehua', '同济大学 · 李德华的早期设计', 'Tongji University · Early work of Li Dehua',
    'https://caup.tongji.edu.cn/bf/2f/c33362a311087/page.htm');
  source('tjXinqi', '同济大学 · 傅信祁访谈', 'Tongji University · Interview with Fu Xinqi',
    'https://caup.tongji.edu.cn/bc/e1/c33419a310497/page.htm');
  source('tjFuTeaching', '同济大学 · 傅信祁与学生刘昭如', 'Tongji University · Fu Xinqi and Liu Zhaoru',
    'https://news.tongji.edu.cn/info/1002/69675.htm');
  source('tjFengWorks', '同济大学 · 冯纪忠建筑作品研究', 'Tongji University · Research on Feng Jizhong’s works',
    'https://caup.tongji.edu.cn/7a/7a/c33370a359034/page.htm');
  link('tjDehua', 'gropius', 'teacher', 'zuoshen', '黄作燊在哈佛大学设计研究生院直接师从格罗皮乌斯，后在上海圣约翰大学创办建筑系。', 'Huang studied under Gropius at Harvard’s Graduate School of Design before founding the architecture department at St John’s University in Shanghai.');
  link('tjDehua', 'breuer', 'teacher', 'zuoshen', '黄作燊在哈佛学习建筑设计时，布鲁尔也是亲自教授他的老师。', 'Breuer taught Huang architectural design during his graduate studies at Harvard.');
  link('tjDehua', 'gropius', 'office', 'paulick', '鲍立克在 1920 年代曾随格罗皮乌斯工作，后来到上海任教。', 'Paulick worked with Gropius in the 1920s before moving to Shanghai, where he later taught.');
  link('tjDehua', 'zuoshen', 'teacher', 'dehua', '李德华在圣约翰大学师从黄作燊，读书时还参与了老师为话剧《机器人》所作的舞台设计。', 'Li studied under Huang at St John’s University and helped his teacher design the stage for the play The Robots.');
  link('tjDehua', 'paulick', 'office', 'dehua', '李德华在鲍立克的公司边工作边学习，参与淮阴路姚有德住宅室内设计。', 'Li worked and trained in Paulick’s practice, contributing to the interiors of the Yao Youde residence on Huaiyin Road.');
  link('tjDehua', 'dehua', 'project', 'jizhongW', '1956 年，李德华与圣约翰大学老同学王吉螽共同设计同济教工俱乐部。', 'Li and Wang, former classmates at St John’s, designed the Tongji faculty club together in 1956.');
  link('tjFuTeaching', 'xinqi', 'teacher', 'zhaoru', '傅信祁指导刘昭如研究工业化建造体系和模数化设计方法。', 'Fu supervised Liu’s research on industrialized construction systems and modular design.');
  link('tjFuTeaching', 'feng', 'mentor', 'xinqi', '傅信祁毕业后担任冯纪忠的助教，参与冯纪忠的公交汽车一场等设计。', 'Fu became Feng’s teaching assistant after graduation and worked with him on projects including Shanghai’s No. 1 Bus Depot.');
  link('tongji', 'jingxiang', 'project', 'wuls', '吴景祥带领吴庐生等人完成同济南北教学楼等校园建筑的方案设计。', 'Wu Jingxiang led Wu Lusheng and colleagues in designing the north and south teaching blocks at Tongji.');
  link('tongji', 'wuls', 'project', 'yaxin', '吴庐生和朱亚新合作绘制同济南北教学楼及图书馆早期工程的施工图。', 'Wu and Zhu prepared construction drawings for the teaching blocks and early library works at Tongji.');
  link('tongji', 'wuls', 'project', 'xinqi', '1958 年，吴庐生、戴复东和傅信祁组成现场设计组，赴武汉承担东湖客舍梅岭工程。', 'Wu, Dai and Fu formed the on-site design team for the Meiling project at Wuhan’s East Lake in 1958.');
  link('tjSeventy', 'dai', 'project', 'huangren', '戴复东和黄仁共同主持同济大学明成楼设计。', 'Dai and Huang jointly led the design of Mingcheng Building at Tongji University.');
  work('yao-huaiyin-interior', 'tjDehua', 1948, east, '淮阴路姚有德住宅 · 室内设计', 'Yao Youde Residence · Interiors', '上海', 'Shanghai', 'dehua');
  phase('dehua', '在鲍立克事务所参与室内设计', 'Contributed to the interiors at Paulick’s practice');
  work('shanghai-bus-depot-one', 'tjXinqi', null, east, '上海公交汽车一场 · 竞赛方案', 'Shanghai No. 1 Bus Depot · Competition design', '上海', 'Shanghai', 'feng', 'xinqi');
  phase('feng', '群安事务所 · 局部实施', 'Qun’an practice · Partially built');
  phase('xinqi', '协作设计与总体鸟瞰图', 'Contributed to the design and bird’s-eye drawing');
  work('east-lake-a-b', 'tjFengWorks', 1952, east, '武汉东湖客舍 · 甲乙所', 'East Lake Guest Houses · Units A and B', '武汉', 'Wuhan', 'feng', 'xinqi');
  phase('feng', '两栋客舍设计 · 同济档案列为 1952 年', 'Two guest houses · Dated 1952 in Tongji’s records', 'tjXinqi');
  phase('xinqi', '绘制施工图', 'Construction drawings', 'tjXinqi');
  work('tongji-north-south', 'tjSeventy', 1954, east, '同济大学南北教学楼', 'Tongji University · North and South Teaching Blocks', '上海', 'Shanghai', 'jingxiang', 'wuls', 'dai', 'yaxin');
  phase('jingxiang', '1953 至 1954 年主持设计', 'Design lead · 1953–1954');
  phase('wuls', '方案与施工图设计', 'Concept and construction drawings', 'tongji');
  phase('dai', '方案设计', 'Concept design', 'tongji');
  phase('yaxin', '施工图设计', 'Construction drawings', 'tongji');
  work('tongji-library-lower', 'tongji', null, east, '同济大学图书馆 · 早期一、二层', 'Tongji University Library · Original Lower Floors', '上海', 'Shanghai', 'jingxiang', 'wuls', 'dai', 'yaxin');
  phase('jingxiang', '1950 年代 · 方案主持', '1950s · Concept design lead');
  phase('wuls', '方案与施工图设计', 'Concept and construction drawings');
  phase('dai', '方案设计', 'Concept design');
  phase('yaxin', '施工图设计', 'Construction drawings');
  work('tongji-faculty-club', 'tjDehua', 1956, east, '同济大学教工俱乐部', 'Tongji University · Faculty Club', '上海', 'Shanghai', 'dehua', 'jizhongW');
  for (const id of ['dehua', 'jizhongW']) phase(id, '共同主持设计', 'Co-design lead', 'tjSeventy');
  work('hangzhou-huaqiao-entry', 'tongji', 1957, east, '杭州华侨旅馆 · 竞赛一等奖方案', 'Hangzhou Huaqiao Hotel · First-prize competition entry', '杭州', 'Hangzhou', 'dai', 'wuls');
  phase('dai', '竞赛方案', 'Competition design');
  phase('wuls', '协助竞赛设计', 'Assisted with the competition entry');
  work('wuhan-meiling', 'tongji', 1958, east, '武汉东湖客舍 · 梅岭工程', 'East Lake Guest House · Meiling Project', '武汉', 'Wuhan', 'dai', 'wuls', 'xinqi');
  for (const id of ['dai', 'wuls', 'xinqi']) phase(id, '1958 年现场设计组', 'On-site design team · 1958');
  work('shanghai-opera-proposal', 'tjSeventy', 1965, east, '上海三千人歌剧院 · 设计方案', 'Shanghai 3,000-Seat Opera House · Proposal', '上海', 'Shanghai', 'zuoshen');
  phase('zuoshen', '1958 至 1965 年主持方案设计', 'Proposal lead · 1958–1965');
  work('tongji-mingcheng', 'tjSeventy', 1985, east, '同济大学明成楼', 'Tongji University · Mingcheng Building', '上海', 'Shanghai', 'dai', 'huangren');
  work('tongji-yifu', 'tongji', 1993, east, '同济大学逸夫楼', 'Tongji University · Yifu Building', '上海', 'Shanghai', 'wuls');

  // Original construction and later reconstruction studies are separate.
  person('yuhao', 835890, '喻皓', 'Yu Hao', '喻浩 预浩 預浩');
  person('liJie', 1822568, '李诫', 'Li Jie', '李誡 李明仲');
  person('hongxun', 35764352, '杨鸿勋', 'Yang Hongxun', '楊鴻勛');
  source('kaibao', '开封党史方志网 · 喻浩与灵感木塔', 'Kaifeng Local History · Yu Hao and the Linggan timber pagoda',
    'https://www.kfdsw.com/index/detail/id/321.html');
  source('kaibaoHistory', '河南省高级人民法院 · 千年一塔', 'Henan High People’s Court · Kaifeng’s two pagodas',
    'https://www.hncourt.gov.cn/public/detail.php?id=149412');
  source('biyong', '《故宫博物院院刊》 · 李诫在将作监的工程', 'Palace Museum Journal · Li Jie’s building commissions',
    'https://www.dpm.org.cn/Uploads/File/2018/06/01/u5b10c4562d559.pdf#page=4');
  source('yongningStudy', '《云冈研究》 · 永宁寺塔复原研究文献', 'Yungang Studies · Yongning pagoda reconstruction research',
    'https://ygx.sxu.edu.cn/db/%E6%9C%9F%E5%88%8A/20230329new/%E4%BA%91%E5%86%88%E7%9F%B3%E7%AA%9F%E5%B1%B1%E9%A1%B6%E4%BD%9B%E6%95%99%E5%AF%BA%E9%99%A2%E9%81%97%E5%9D%80%E8%80%83%E5%8F%A4%E6%94%B6%E8%8E%B7.pdf#page=7');
  source('yongningArchive', '清华大学校史馆 · 杨鸿勋与建筑考古', 'Tsinghua University Archives · Yang Hongxun and architectural archaeology',
    'https://xsg.tsinghua.edu.cn/info/1004/1884.htm');
  work('kaibao-wood', 'kaibao', 989, east, '北宋开宝寺木塔 · 灵感木塔', 'Kaibao Temple · Original Timber Pagoda', '开封', 'Kaifeng', 'yuhao');
  phase('yuhao', '主持营造早期木塔 · 后来毁于雷击', 'Master builder of the timber predecessor lost to lightning', 'kaibaoHistory');
  work('song-biyong', 'biyong', 1104, east, '北宋东京辟雍 · 外学', 'Northern Song Biyong · Imperial Outer School', '开封', 'Kaifeng', 'liJie');
  phase('liJie', '奉命相地营建 · 崇宁三年初成', 'Site selection and construction supervision · First completed in 1104');
  work('yongning-reconstruction', 'yongningStudy', 1992, east, '北魏洛阳永宁寺塔 · 复原研究', 'Yongning Pagoda · Reconstruction Study', '洛阳', 'Luoyang', 'hongxun');
  phase('hongxun', '建筑考古复原图 · 1992 年发表研究', 'Archaeological reconstruction drawing · Study published in 1992', 'yongningArchive');

  person('chenkuen', 1069733, '李承宽', 'Chen Kuen Lee', '李承寬 Li Chengkuan Chen-Kuen Lee');
  person('scharoun', 57481, '汉斯·夏隆', 'Hans Scharoun', '漢斯·夏隆 沙龙 沙隆');
  person('haering', 64094, '雨果·黑林', 'Hugo Häring', '胡戈·黑林 雨果·哈林 Hugo Haering');
  source('leeBerlin', '柏林文物名录 · 施拉赫滕湖畔住宅', 'Berlin Monuments Database · Am Schlachtensee 144',
    'https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr=09065280');
  source('leeOffice', '柏林文物名录 · 李承宽与柏林的香港酒吧', 'Berlin Monuments Database · Lee’s Hongkong-Bar',
    'https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr=09096296');
  link('leeOffice', 'scharoun', 'office', 'chenkuen', '李承宽曾为夏隆工作，后来在柏林设计施拉赫滕湖畔住宅。', 'Lee worked for Scharoun and later designed an apartment house at Berlin’s Schlachtensee.');
  link('leeOffice', 'haering', 'office', 'chenkuen', '柏林文物名录记载，李承宽也曾为德国建筑师雨果·黑林工作。', 'The Berlin monument register records Lee’s work for German architect Hugo Häring.');
  work('lee-schlachtensee', 'leeBerlin', 1965, eu, '施拉赫滕湖畔 144 号公寓', 'Apartments at Am Schlachtensee 144', '柏林', 'Berlin', 'chenkuen');
  phase('chenkuen', '建筑设计 · 1964 至 1965 年建造', 'Architect · Built in 1964–1965');

  source('huabeiSports', '南开大学 · 天津华北运动场落成史', 'Nankai University · North China Stadium, Tianjin',
    'https://news.nankai.edu.cn/mtnk/system/2017/08/15/000341638.shtml');
  work('tianjin-huabei', 'huabeiSports', 1934, east, '天津华北运动场 · 后称北站体育场', 'North China Stadium · Later Beizhan Stadium', '天津', 'Tianjin', 'kwan');
  phase('kwan', '基泰工程司 · 体育场设计', 'Stadium design · Kwan, Chu and Yang');
  person('kuanlin', null, '杨宽麟', 'Yang Kuanlin', '楊寬麟');
  source('jitaiShanghai', '《世界建筑导报》 · 基泰工程司（下）', 'Architectural Worlds · Kwan, Chu and Yang, part II',
    'https://thirdgenerationcity.pbworks.com/w/file/fetch/85610749/Casagrande%20Laboratory%20%40%20Architectual%20worlds%20vol.156.pdf#page=16');
  source('daxinTeam', '文汇报 · 大新公司设计团队与开业经过', 'Wenhui Daily · Daxin design team and opening',
    'https://wenhui.whb.cn/third/zaker/202203/25/456639.html');
  link('jitaiShanghai', 'zhubin', 'project', 'kuanlin', '朱彬和杨宽麟共同主导基泰工程司在上海的大新公司大楼设计。', 'Zhu and Yang led the design of the Daxin department store for Kwan, Chu and Yang in Shanghai.');
  work('shanghai-daxin', 'daxinTeam', 1936, east, '上海大新公司大楼 · 今第一百货商店', 'Daxin Department Store · Shanghai No. 1 Department Store', '上海', 'Shanghai', 'zhubin', 'kuanlin', 'kwan', 'yang');
  for (const id of ['zhubin', 'kuanlin']) phase(id, '基泰工程司 · 共同主持设计', 'Co-design lead · Kwan, Chu and Yang', 'jitaiShanghai');
  for (const id of ['kwan', 'yang']) phase(id, '基泰工程司设计团队 · 1934 年始建', 'Design team · Construction started in 1934', 'daxinTeam');

  // Beijing’s original museum building has both a professional lead and
  // a student contribution. The project does not imply personal supervision.
  person('kaiji', 11067059, '张开济', 'Zhang Kaiji', '張開濟');
  person('jinqiu', 9085791, '张锦秋', 'Zhang Jinqiu', '張錦秋');
  person('zongjiang', null, '莫宗江', 'Mo Zongjiang');
  source('kaijiSeu', '东南大学 · 张开济访谈', 'Southeast University · Interview with Zhang Kaiji',
    'https://news.seu.edu.cn/2010/0525/c5524a53996/page.htm');
  source('kaijiSquare', '光明网 · 张开济谈观礼台与博物馆', 'Guangming · Zhang Kaiji on Tiananmen Square',
    'https://www.gmw.cn/01wzb/2004-03/28/content_8394.htm');
  source('planetariumOld', '北京天文馆 · 历史沿革', 'Beijing Planetarium · History',
    'https://www.bjp.org.cn/twgjj/');
  source('museum1959', '中国国家博物馆 · 历史沿革', 'National Museum of China · History',
    'https://www.chnmuseum.cn/gbgk/lsyg/');
  source('jinqiuStudy', '清华大学 · 对话张锦秋', 'Tsinghua University · Interview with Zhang Jinqiu',
    'https://www.tsinghua.edu.cn/info/1181/82668.htm');
  source('jinqiuProjects', '清华大学 · 张锦秋作品解读', 'Tsinghua University · Projects by Zhang Jinqiu',
    'https://www.tsinghua.edu.cn/info/1181/41080.htm');
  source('shaanxiOpening', '南京中医药大学博物馆 · 陕西历史博物馆', 'Nanjing University of Chinese Medicine Museum · Shaanxi History Museum',
    'https://museum.njucm.edu.cn/2023/1206/c6300a119262/page.htm');
  source('xuanPhase', '陕西省风景园林协会 · 黄帝陵二期工程', 'Shaanxi Society of Landscape Architecture · Huangling Phase II',
    'https://www.sxfjyl.org/sys-nd/110.html');
  source('xianTangPark', '国家发展改革委 · 西安旅游景点开园记录', 'National Development and Reform Commission · Xi’an attractions in 2005',
    'https://www.ndrc.gov.cn/xwdt/dt/dfdt/200602/t20060222_971322_ext.html');
  link('jinqiuStudy', 'liang', 'teacher', 'jinqiu', '张锦秋在清华攻读建筑历史与理论研究生期间，师从梁思成和莫宗江。', 'Zhang studied under Liang Sicheng and Mo Zongjiang during her graduate work in architectural history and theory at Tsinghua.');
  link('jinqiuStudy', 'zongjiang', 'teacher', 'jinqiu', '莫宗江指导张锦秋研究中国古典园林。张锦秋在访谈中回忆了他对自己园林研究的影响。', 'Mo taught Zhang to study classical Chinese gardens. She later recalled his influence on her landscape research.');
  work('tiananmen-stands', 'kaijiSquare', 1954, east, '天安门观礼台 · 原设计', 'Tiananmen Reviewing Stands · Original Design', '北京', 'Beijing', 'kaiji');
  phase('kaiji', '1954 年竞赛方案', 'Competition design · 1954');
  work('beijing-planetarium-original', 'kaijiSeu', 1957, east, '北京天文馆 · 老馆', 'Beijing Planetarium · Original Building', '北京', 'Beijing', 'kaiji');
  phase('kaiji', '原馆设计 · 1957 年开放', 'Original building · Opened in 1957', 'planetariumOld');
  work('beijing-museums-1959', 'museum1959', 1959, east, '中国革命历史博物馆 · 国博原馆', 'National Museum of China · Original 1959 Building', '北京', 'Beijing', 'kaiji', 'jinqiu');
  phase('kaiji', '原馆建筑设计', 'Original museum design', 'kaijiSeu');
  phase('jinqiu', '清华在校期间参与设计', 'Design contributor as a Tsinghua student', 'jinqiuStudy');
  work(1151210, 'jinqiuStudy', 1991, east, '陕西历史博物馆 · 西安本馆', 'Shaanxi History Museum · Main Building', '西安', 'Xi’an', 'jinqiu');
  phase('jinqiu', '主持本馆设计 · 1991 年开放', 'Design lead · Opened in 1991', 'shaanxiOpening');
  work('huangling-xuanyuan', 'jinqiuProjects', 2004, east, '黄帝陵祭祀大殿 · 轩辕殿', 'Xuanyuan Hall · Mausoleum of the Yellow Emperor', '黄陵', 'Huangling', 'jinqiu');
  phase('jinqiu', '祭祀大殿设计 · 2004 年二期主体完工', 'Ceremonial hall · Principal works of Phase II completed in 2004', 'xuanPhase');
  work('xian-tang-paradise', 'jinqiuStudy', 2005, east, '大唐芙蓉园', 'Tang Paradise', '西安', 'Xi’an', 'jinqiu');
  phase('jinqiu', '主持园区设计 · 2005 年开园', 'Design lead · Opened in 2005', 'xianTangPark');
  work('xian-changan-tower', 'jinqiuProjects', 2011, east, '西安世园会长安塔', 'Chang’an Tower · Xi’an International Horticultural Expo', '西安', 'Xi’an', 'jinqiu');

  // The Chang Ching Yu Memorial Library has a documented pair of individual
  // designers. Later projects with Pan's practice need their own attribution.
  person('qiuhua', null, '王秋华', 'Chiu-Hwa Wang', '王秋華 Wang Qiuhua Wang Chiu-Hwa');
  person('goodman', 7167113, '珀西瓦尔·古德曼', 'Percival Goodman');
  person('panji', null, '潘冀', 'Joshua Jih Pan', 'Pan Ji J. J. Pan 潘冀联合建筑师事务所');
  source('wangArts', '国家文化艺术基金会 · 王秋华', 'National Culture and Arts Foundation · Chiu-Hwa Wang',
    'https://www.ncafroc.org.tw/artsaward/winnerDetail@297ef72272b7f76d017308f973330116');
  source('wangSeu', '东南大学 · 建筑师王秋华的作品', 'Southeast University · Architecture of Chiu-Hwa Wang',
    'https://arch.seu.edu.cn/2021/0709/c9118a377322/page.htm');
  source('wangCycu', '中原大学 · 张静愚纪念图书馆的共同设计者', 'Chung Yuan Christian University · Library co-designers',
    'https://www.cycu.edu.tw/?p=14517');
  link('wangArts', 'goodman', 'teacher', 'qiuhua', '王秋华在哥伦比亚大学师从古德曼，毕业后进了他的事务所，后来成为合伙人。', 'Wang studied under Goodman at Columbia, joined his office after graduation and later became a partner.');
  link('wangCycu', 'qiuhua', 'project', 'panji', '1983 至 1985 年，王秋华与潘冀共同设计中原大学张静愚纪念图书馆，读者可以进书库自行选书。', 'Wang and Pan designed Chung Yuan’s library together from 1983 to 1985, giving readers direct access to the shelves.');
  work('wang-american-studies', 'wangArts', 1973, east, '中央研究院美国研究中心', 'Center for American Studies · Academia Sinica', '台北', 'Taipei', 'qiuhua');
  phase('qiuhua', '古德曼事务所期间的作品 · 1972 年设计', 'Designed in 1972 while at Goodman’s office', 'wangSeu');
  work('wang-xueshe', 'wangArts', 1984, east, '雪舍 · 王秋华自宅与集合住宅', 'Xueshe · Wang Residence and Apartments', '台北', 'Taipei', 'qiuhua');
  work('cycu-chang-library', 'wangCycu', 1985, east, '中原大学张静愚纪念图书馆', 'Chang Ching Yu Memorial Library · CYCU', '桃园', 'Taoyuan', 'qiuhua', 'panji');
  for (const id of ['qiuhua', 'panji']) phase(id, '1983 至 1985 年共同设计', 'Joint design · 1983–1985');
  work('ccu-library', 'wangSeu', 1989, east, '中正大学图书资讯大楼', 'National Chung Cheng University · Library and Information Building', '嘉义', 'Chiayi', 'qiuhua');
  phase('qiuhua', '东南大学作品年表记载于 1989 年', 'Dated 1989 in Southeast University’s account');

  // Cui Kai's studio lists individual teams. The Tianjin team credits differ
  // from the two Xiong’an leads even though three names recur across both.
  person('cuikai', 48900476, '崔愷', 'Cui Kai', '崔恺 崔凯 本土设计研究中心 Kai Cui');
  person('pengYi', null, '彭一刚', 'Peng Yigang', '彭一剛');
  person('renzh', null, '任祖华', 'Ren Zuhua', '任祖華');
  person('liangfeng', null, '梁丰', 'Liang Feng', '梁豐');
  person('yeshuiqing', null, '叶水清', 'Ye Shuiqing', '葉水清');
  person('caoyang', null, '曹洋', 'Cao Yang');
  person('pengyan', null, '彭彦', 'Peng Yan', '彭彥');
  person('fengjun', null, '冯君', 'Feng Jun', '馮君');
  source('cuiTju', '天津大学 · 崔愷访谈与作品', 'Tianjin University · Cui Kai and his projects',
    'https://www.tju.edu.cn/info/1345/3530.htm');
  source('cuiFltrp', '中国建筑设计院 · 外研社办公楼', 'CADG · Foreign Language Teaching and Research Press',
    'https://cuikaistudio.cadg.com.cn/pro/90/');
  source('cuiCapital', '中国建筑设计院 · 首都博物馆', 'CADG · Capital Museum',
    'https://cuikaistudio.cadg.com.cn/pro/126/');
  source('cuiYinxu', '中国建筑设计院 · 安阳殷墟博物馆', 'CADG · Yin Ruins Museum of Anyang',
    'https://cuikaistudio.cadg.com.cn/pro/133/');
  source('cuiJinnan', '中国建筑设计院 · 天津大学新校区主楼', 'CADG · Tianjin University main building',
    'https://cuikaistudio.cadg.com.cn/pro/250/');
  source('cuiXiongan', '中国建筑设计院 · 雄安市民服务中心企业办公区', 'CADG · Xiong’an corporate offices',
    'https://cuikaistudio.cadg.com.cn/pro/261/');
  link('cuiTju', 'pengYi', 'teacher', 'cuikai', '彭一刚是崔愷在天津大学读研究生时的导师。', 'Peng supervised Cui’s graduate studies at Tianjin University.');
  link('cuiXiongan', 'cuikai', 'project', 'renzh', '崔愷与任祖华共同担任雄安市民服务中心企业临时办公区的主创建筑师。', 'Cui and Ren were the two lead architects for the temporary corporate offices at Xiong’an Civic Service Center.');
  work('fltrp-office', 'cuiFltrp', 1998, east, '外语教学与研究出版社办公楼', 'Foreign Language Teaching and Research Press · Headquarters', '北京', 'Beijing', 'cuikai');
  phase('cuikai', '外研社办公楼 · 1994 年设计', 'FLTRP office building · Designed in 1994', 'cuiTju');
  work('capital-museum-2005', 'cuiCapital', 2005, east, '首都博物馆 · 复兴门外新馆', 'Capital Museum · Fuxingmenwai Building', '北京', 'Beijing', 'cuikai');
  phase('cuikai', '中方设计团队 · 方案由中国建筑设计研究院与法国 AREP 合作', 'Chinese design team · Joint concept by CADG and AREP', 'cuiTju');
  work('yinxu-museum-2005', 'cuiYinxu', 2005, east, '安阳殷墟博物馆 · 2005 年馆舍', 'Yin Ruins Museum · 2005 Building', '安阳', 'Anyang', 'cuikai');
  phase('cuikai', '2005 年馆舍设计', 'Design of the 2005 museum building', 'cuiTju');
  work('tju-jinnan-main', 'cuiJinnan', 2015, east, '天津大学北洋园校区主楼', 'Tianjin University · Peiyangyuan Campus Main Building', '天津', 'Tianjin', 'cuikai', 'renzh', 'liangfeng', 'yeshuiqing', 'caoyang', 'pengyan', 'fengjun');
  for (const id of ['cuikai', 'renzh', 'liangfeng', 'yeshuiqing', 'caoyang', 'pengyan', 'fengjun']) {
    phase(id, '建筑设计团队 · 2012 至 2013 年设计', 'Architectural design team · 2012–2013');
  }
  work('xiongan-civic-offices', 'cuiXiongan', 2018, east, '雄安市民服务中心 · 企业临时办公区', 'Xiong’an Civic Service Center · Temporary Corporate Offices', '雄安', 'Xiong’an', 'cuikai', 'renzh', 'liangfeng');
  for (const id of ['cuikai', 'renzh']) phase(id, '企业临时办公区主创建筑师', 'Lead architect for the temporary corporate offices');
  phase('liangfeng', '建筑设计团队成员', 'Architectural design team member');

  // Shenzhen University's dates are for design commissions.
  person('jianmin', 65056543, '孟建民', 'Meng Jianmin', 'Jianmin Meng');
  source('mengSzu', '深圳大学建筑与城市规划学院 · 孟建民代表作品', 'Shenzhen University · Selected projects by Meng Jianmin',
    'https://saup.szu.edu.cn/info/1091/1417.htm');
  work('shenzhen-christian', 'mengSzu', 1998, east, '深圳市基督教堂', 'Shenzhen Christian Church', '深圳', 'Shenzhen', 'jianmin');
  phase('jianmin', '1998 年主持建筑设计', 'Architectural design lead · 1998');
  work('hefei-yangtze-crossing', 'mengSzu', 2007, east, '渡江战役纪念馆', 'Yangtze River Crossing Campaign Memorial', '合肥', 'Hefei', 'jianmin');
  phase('jianmin', '2007 年主持规划与建筑设计', 'Planning and architectural design lead · 2007');
  work('hku-shenzhen-hospital', 'mengSzu', 2007, east, '香港大学深圳医院', 'The University of Hong Kong–Shenzhen Hospital', '深圳', 'Shenzhen', 'jianmin');
  phase('jianmin', '2007 年主持规划与建筑设计', 'Planning and architectural design lead · 2007');
  work('qianhai-conference', 'mengSzu', 2017, east, '深圳前海国际会议中心', 'Qianhai International Convention Center', '深圳', 'Shenzhen', 'jianmin');
  phase('jianmin', '2017 年主持建筑设计', 'Architectural design lead · 2017');
  work('shenzhen-tcm-guangming', 'mengSzu', 2017, east, '深圳市中医院光明院区', 'Shenzhen Traditional Chinese Medicine Hospital · Guangming Campus', '深圳', 'Shenzhen', 'jianmin');
  phase('jianmin', '2017 年主持规划与建筑设计', 'Planning and architectural design lead · 2017');

  return { people, sources, works, relations };
})();
