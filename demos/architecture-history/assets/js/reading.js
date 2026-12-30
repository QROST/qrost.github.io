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
  function phase(code, zh, en, ref, year, ...otherYears) {
    const item = works.at(-1);
    if (!item.phases) item.phases = {};
    item.phases[people[code].id] = { zh, en, ref, year, otherYears };
  }
  function institution(qid) {
    works.at(-1).institution = 'work-wd-q' + qid;
  }
  function link(ref, from, type, to, zh, en, ...moreRefs) {
    relations.push({ ref, from_id: people[from].id, to_id: people[to].id, type, zh, en, moreRefs });
  }
  const east = 'east_asia', south = 'south_asia', eu = 'europe', us = 'north_america';
  const latin = 'latin_america_caribbean', africa = 'africa';
  const southeast = 'southeast_asia', oceania = 'oceania';

  // Contributors to original buildings, later interventions and spatial installations.
  person('nakai', 11362933, '中井正清', 'Masakiyo Nakai', 'Nakai Masakiyo');
  person('kobori', 541040, '小堀政一', 'Kobori Enshū', '小堀远州 小堀遠州 Enshu Kobori Kobori Masakazu');
  person('motono', 11520921, '本野精吾', 'Seigo Motono');
  person('yokogawa', 11542812, '横河民辅', 'Tamisuke Yokogawa', '横河民輔');
  person('suzukiT', null, '铃木祯次', 'Teiji Suzuki', '鈴木禎次');
  person('takeda', 3514289, '武田斐三郎', 'Ayasaburō Takeda', 'Takeda Ayasaburo');
  person('abeM', 6849900, '阿部美树志', 'Mikishi Abe', '阿部美樹志');
  person('kataoka', 8050094, '片冈安', 'Yasushi Kataoka', '片岡安');
  person('tatsuno', 1186865, '辰野金吾', 'Kingo Tatsuno', 'Tatsuno Kingo');
  person('okadaS', 11261704, '冈田信一郎', 'Shin’ichirō Okada', '岡田信一郎 Shinichiro Okada');
  person('yokoo', 3513688, '横尾忠则', 'Tadanori Yokoo', '横尾忠則');
  person('nagayama', 11550012, '永山祐子', 'Yuko Nagayama', '永山佑子');
  person('kusama', 231121, '草间弥生', 'Yayoi Kusama', '草間彌生');
  person('fornes', null, '马克·福尔内斯', 'Marc Fornes', 'THEVERYMANY');
  person('miyake', 469027, '三宅一生', 'Issey Miyake');
  person('nakaya', 5507426, '中谷芙二子', 'Fujiko Nakaya');
  person('franko', null, '理查德·弗兰科', 'Richard Franko', 'Mithun');
  person('okadaM', 3787367, '冈田茂吉', 'Mokichi Okada', '岡田茂吉');
  person('yoshidaI', 3155639, '吉田五十八', 'Isoya Yoshida');
  person('nishiyama', 11627824, '西山夘三', 'Uzō Nishiyama', '西山卯三 Uzo Nishiyama');
  person('seung', 12603866, '承孝相', 'Seung H-Sang', '승효상 Seung Hyo-sang 履露斋 IROJE');
  person('kimSG', 497301, '金寿根', 'Kim Swoo-geun', '김수근 金壽根 Kim Swoo Geun');
  person('shigematsu', 27150755, '重松象平', 'Shohei Shigematsu', 'OMA 重松象平');
  person('linZhu', 60994444, '林洙', 'Lin Zhu', 'Zhu Lin');
  person('ryu', 18347454, '柳春秀', 'Choon-Soo Ryu', '류춘수 Ryu Choon Soo');
  person('kimJC', null, '김정철', 'Kim Jung Chul', 'Junglim Kim Jung-chul 정림건축');
  person('cai', 930462, '蔡国强', 'Cai Guo-Qiang', '蔡國強 Cai Guoqiang');
  person('yiSang', 486028, '李箱', 'Yi Sang', '金海卿 김해경 이상 Lee Sang');
  person('stuler', 61256, '弗里德里希·奥古斯特·施蒂勒', 'Friedrich August Stüler', '施图勒 施蒂勒 Stueler');
  person('schinkel', 151759, '卡尔·弗里德里希·申克尔', 'Karl Friedrich Schinkel', '申克尔 辛克尔 辛克爾');
  person('yTaniguchi', 1396719, '谷口吉生', 'Yoshio Taniguchi', 'Taniguchi Yoshio');
  person('edStone', 3048508, '爱德华·杜雷尔·斯通', 'Edward Durell Stone');
  person('plGoodwin', 21289656, '菲利普·古德温', 'Philip Lippincott Goodwin', 'Philip L. Goodwin');
  person('pelli', 309483, '西萨·佩里', 'César Pelli', '塞萨尔·佩里 西萨佩里 Pelli Clarke');
  source('nagoya', '名古屋城 · 天守营建', 'Nagoya Castle · Construction of the keep',
    'https://www.nagoyajo.city.nagoya.jp/learn/construction/tenshu/');
  source('motonoVilla', '京都工艺纤维大学 · 本野精吾自宅', 'Kyoto Institute of Technology · Former residence of Seigo Motono',
    'https://www.d-lab.kit.ac.jp/news/2020/open-house-motono/');
  source('oldMitsui', '三井广报委员会 · 骏河町旧三井本馆', 'Mitsui Public Relations Committee · The former Mitsui headquarters',
    'https://www.mitsuipr.com/history/meiji/07/');
  source('yokogawaSuzuki', 'INAX REPORT 180 · 铃木祯次', 'INAX REPORT 180 · Teiji Suzuki',
    'https://www.biz-lixil.com/resource/pic/column/inaxreport/IR180/IR180_p04-16.pdf#page=1');
  source('goryokaku', '函馆市 · 五棱郭的历史', 'Hakodate City · History of Goryōkaku',
    'https://www.city.hakodate.hokkaido.jp/docs/2014011700352/');
  source('goryokakuStages', '箱馆奉行所 · 五棱郭的营建', 'Hakodate Magistrate’s Office · Building the fort',
    'https://hakodate-bugyosho.jp/history/goryokaku-and-hakodate-magistrates-office/');
  source('kobeHankyu', '久米设计 · 神户阪急大楼', 'Kume Sekkei · Kobe Hankyu Building',
    'https://www.kumesekkei.co.jp/project/0142.html');
  source('osakaHall', '文化遗产在线 · 大阪市中央公会堂', 'Cultural Heritage Online · Osaka City Central Public Hall',
    'https://online.bunka.go.jp/index.php/heritages/detail/191603');
  source('yokoo', 'SCAI · 丰岛横尾馆开馆公告', 'SCAI · Opening of Teshima Yokoo House',
    'https://www.scaithebathhouse.com/ja/news/2013/07/post_86/');
  source('nagayama', '永山祐子建筑设计 · 丰岛横尾馆', 'Yuko Nagayama & Associates · Teshima Yokoo House',
    'https://www.yukonagayama.co.jp/works/46/');
  source('kusama', 'THEVERYMANY · 塞尔福里奇快闪店', 'THEVERYMANY · Louis Vuitton – Yayoi Kusama',
    'https://theverymany.com/12-louis-vuitton-yayoi-kusama');
  source('kusamaEngineer', 'Tyréns AKT · 快闪店结构与艺术分工', 'Tyréns AKT · Louis Vuitton, Selfridges',
    'https://tyrensakt.com/projects/louis-vuitton-selfridges/');
  source('sight', '21_21 DESIGN SIGHT · 建筑', '21_21 DESIGN SIGHT · Architecture',
    'https://2121designsight.jp/en/designsight/architecture.html');
  source('sightCreation', '21_21 DESIGN SIGHT · 安藤忠雄谈建馆', '21_21 DESIGN SIGHT · Tadao Ando on the project',
    'https://www.2121designsight.jp/en/gallery3/ando2017/');
  source('nakaya', 'Mithun · 儿童博物馆的户外空间', 'Mithun · Louisiana Children’s Museum takes learning outside',
    'https://mithun.com/2020/04/21/louisiana-childrens-museum-takes-learning-outside/');
  source('franko', '博物馆协会 · 建筑师分工，第 9 页', 'Building Museums · Project roles, p. 9',
    'https://midatlanticmuseums.org/wp-content/uploads/2021/02/2021-Building-Museums-Program-WEB-2.pdf#page=9');
  source('nakayaFog', '赫利斯基金会 · 雾雕塑', 'The Helis Foundation · Fog Sculpture',
    'https://www.thehelisfoundation.org/projects/fog-sculpture');
  source('hakone', '箱根美术馆 · 本馆', 'Hakone Museum of Art · Main building',
    'https://moaart.or.jp/hakone/map/tenji/');
  source('kanzantei', '神仙乡 · 观山亭建筑史', 'Shinsenkyo · Architectural history of Kanzantei',
    'https://shinsenkyo.jp/seminar/seminar03.php');
  source('kanzanteiYoshida', '文化遗产在线 · 观山亭', 'Cultural Heritage Online · Kanzantei',
    'https://online.bunka.go.jp/heritages/detail/600752');
  source('osakaPlan', '大阪府 · 世博会场基本规划，第 8 页', 'Osaka Prefecture · Expo site planning, p. 8',
    'https://www.pref.osaka.lg.jp/documents/14684/vision2040.pdf#page=8');
  source('osakaPlans', '国立国会图书馆 · 1966 年会场方案研究', 'National Diet Library · Research on the 1966 plans',
    'https://ndlsearch.ndl.go.jp/books/R000000004-I030226710');
  source('welcomm', 'IROJE · Welcomm City', 'IROJE · Welcomm City',
    'https://iroje.com/project/welcomm-city/');
  source('seungWelcomm', 'YÉOL · 承孝相建筑导览', 'YÉOL · Architectural tour with Seung H-Sang',
    'https://eng.yeol.org/m/notification/notice/read.jsp?no=30&reqPageNo=1');
  source('fanZengOpen', '南通大学 · 范曾艺术馆开馆', 'Nantong University · Opening of the Fan Zeng Art Gallery',
    'https://fanzengyishuguan.ntu.edu.cn/2014/1128/c4946a136310/page.htm');
  source('zhangLead', '同济大学 · 章明主持范曾艺术馆设计', 'Tongji University · The Fan Zeng Art Gallery',
    'https://caup.tongji.edu.cn/c1/4b/c33419a311627/page.htm');
  source('fanZeng', '原作设计工作室 · 范曾艺术馆', 'Original Design Studio · Fan Zeng Art Gallery',
    'https://www.gooood.cn/fan-zend-art-gallery-by-original-design-studio.htm');
  source('ryuYear', '首尔设施公团 · 体育场开放记录', 'Seoul Facilities Corporation · Stadium opening',
    'https://www.sisul.or.kr/open_content/publicity/bbs/bbsMsgDetail.do?bcd=pub_story&msg_seq=620');
  source('ryuStadium', '韩国建筑与城市研究院 · 首尔世界杯体育场', 'AURUM · Seoul World Cup Stadium',
    'https://www.aurum.re.kr/Bits/BuildingDoc.aspx?num=212&page=1&tb=S');
  source('hangye', '空间集团 · 寒溪岭休息站', 'SPACE Group · Hangyeryeong Rest Area',
    'https://www.spacea.com/renew/works_detail.html?idx=151&p_gbn=all');
  source('ryuKim', '韩国国际交流财团 · 柳春秀与金寿根', 'Koreana · Choon-Soo Ryu and Kim Swoo-geun',
    'https://koreana.or.kr/koreana/na/ntt/selectNttInfo.do?bbsId=1120&nttSn=118627');
  source('caiKiln', '大地艺术祭 · 龙现代美术馆', 'Echigo-Tsumari Art Triennale · Dragon Museum of Contemporary Art',
    'https://www.echigo-tsumari.jp/zh-cn/art/artwork/dmocadrago/');
  source('yiProject', '韩国国家档案院 · 专卖机构建筑图档', 'National Archives of Korea · Monopoly office buildings',
    'https://theme.archives.go.kr/next/place/monopolyOffice.do?flag=16');
  source('yiWork', '《恐怖的记录》 · 李箱年谱', 'Yi Sang · Author chronology in Record of Terror',
    'https://www.yes24.com/product/goods/109902741');
  source('linDule', '北京晚报 · 梁思成与独乐寺', 'Beijing Evening News · Liang Sicheng and Dule Temple',
    'https://bjwb-app.bjd.com.cn/content/s6a0aa1cce4b03fa51a7e6541.html');
  source('nagoyaTour', '名古屋城 · 天守沿革', 'Nagoya Castle · History of Nagoya Castle',
    'https://www.nagoyajo.city.nagoya.jp/save/tenshu/outline/');
  source('osakaOffice', '日本国立国会图书馆 · 辰野金吾', 'National Diet Library · Kingo Tatsuno',
    'https://www.ndl.go.jp/portrait/datas/289');
  source('seungOffice', '履露斋 · 承孝相履历', 'IROJE · Seung H-Sang',
    'https://iroje.com/iroje/seung-h-sang/');
  source('newMuseumArup', '奥雅纳 · 新美术馆扩建开放', 'Arup · Opening of the New Museum extension',
    'https://www.arup.com/en-us/news/arup-engineered-new-museums-oma-designed-building-in-new-york-city/');
  source('newMuseumSpace', '空间 · 新美术馆扩建设计团队', 'SPACE · Design team for the New Museum expansion',
    'https://vmspace.com/eng/project/project_view.html?base_seq=MzgyOQ%3D%3D&page=1');
  source('linZhu', '清华校友总会 · 林洙回忆编纂小组', 'Tsinghua Alumni Association · Lin Zhu on the research team',
    'https://www.tsinghua.org.cn/info/1954/21348.htm');
  source('island', '柏林国家博物馆 · 博物馆岛建筑沿革', 'Staatliche Museen zu Berlin · Museum Island buildings',
    'https://www.smb.museum/en/museums-institutions/museumsinsel-berlin/museum-buildings/overview/');
  source('momaYears', '纽约现代艺术博物馆 · 建馆大事记，第 4 页', 'MoMA · Building chronology, p. 4',
    'https://press.moma.org/wp-content/uploads/2019/10/1_MoMA_FactSheet_Final.pdf#page=4');
  source('momaExt', '纽约现代艺术博物馆 · 历次扩建', 'MoMA · Building information',
    'https://press.moma.org/wp-content/uploads/2019/10/2_MoMA_BuildingInformation_October2019_AH-FINAL.pdf#page=1');
  source('momaFacade', '纽约现代艺术博物馆 · 1939 年馆舍', 'MoMA · The 1939 Goodwin/Stone Building',
    'https://www.moma.org/momaorg/shared/pdfs/docs/press_archives/6668/releases/MOMA_1989_0035_35.pdf#page=2');
  source('taniguchiOffice', '纽约现代艺术博物馆 · 谷口吉生履历', 'MoMA · Yoshio Taniguchi biography',
    'https://press.moma.org/wp-content/press-archives/PRESS_RELEASE_ARCHIVE/Glenn_Yoshio_Bios.pdf#page=1');
  source('pelliOffice', '佩里事务所 · 西萨·佩里', 'Pelli Clarke & Partners · César Pelli',
    'https://pcparch.com/firm/cesar-pelli');

  person('zongjiang', null, '莫宗江', 'Mo Zongjiang');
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

  work(536955, 'monument', 1958, east, '人民英雄纪念碑', 'Monument to the People’s Heroes', '北京', 'Beijing', 'liang', 'lin', 'zongjiang');
  phase('liang', '参与方案设计 · 建筑设计组组长', 'Design proposal · head of the architectural design team', 'moDesign');
  phase('lin', '参与方案设计 · 纪念碑于 1958 年建成', 'Design proposal · monument completed in 1958', 'moHero');
  phase('zongjiang', '建筑设计组副组长', 'Deputy head of the architectural design team', 'moDesign');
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
  phase('murphy', '1919 · 一期', '1919 · Phase I', null, 1919);
  phase('yang', '1931 · 二期扩建', '1931 · Phase II extension', null, 1931);
  phase('guan', '1991 · 逸夫馆，2016 · 李文正馆', '1991 · West Wing, 2016 · North Wing', null, 2016, 1991);
  work('tsinghua-science', 'guan', null, east, '清华大学理学院建筑群', 'Tsinghua University · School of Sciences', '北京', 'Beijing', 'guan');
  work('pku-library', 'guan', null, east, '北京大学图书馆新馆', 'Peking University · New Library', '北京', 'Beijing', 'guan');
  work('xuzhou', 'guan', null, east, '徐州博物馆', 'Xuzhou Museum', '徐州', 'Xuzhou', 'guan');
  work('helou', 'helou', 1986, east, '松江方塔园何陋轩', 'Helou Pavilion, Fangta Garden', '上海', 'Shanghai', 'feng', 'yiru');
  phase('feng', '1986 · 原设计', '1986 · Original design');
  phase('yiru', '2023 · 主持修缮', '2023 · Restoration lead', null, 2023);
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
  work(1156823, 'sanaa', 2007, us, '新美术馆', 'New Museum', '纽约', 'New York', 'sejima', 'nishi', 'shigematsu', 'rem');
  for (const code of ['sejima', 'nishi']) {
    phase(code, 'SANAA · 2007 年原馆', 'SANAA · original museum building, 2007', 'sanaa', 2007);
  }
  phase('shigematsu', 'OMA · 2026 年扩建', 'OMA · 2026 expansion', 'newMuseumArup', 2026);
  phase('rem', 'OMA · 2026 年扩建', 'OMA · 2026 expansion', 'newMuseumSpace', 2026);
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
  work(157316, 'island', 1855, eu, '柏林新博物馆', 'Neues Museum', '柏林', 'Berlin', 'stuler', 'david');
  phase('stuler', '原馆设计 · 1843–1855 年营建', 'Original building · constructed 1843–1855', 'island', 1855);
  phase('david', '柏林新博物馆修复 · 2009 年重新开放', 'Neues Museum · Reconstruction, reopened 2009', 'david', 2009);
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
  for (const name of ['wangMin', 'zhao', 'shang']) phase(name, '2003 · 中方概念设计组', '2003 · Chinese concept design team', null, 2003);
  phase('zheng', '2008 · 场馆设计，2022 · 冰立方改造', '2008 · Venue design, 2022 · Ice Cube conversion', 'zheng', 2022, 2008);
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
  phase('mies', '1968 · 原设计', '1968 · Original design', null, 1968);
  phase('david', '2021 · 事务所主持修复', '2021 · Refurbishment by his practice', 'david', 2021);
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
  phase('liang', '主持方案设计 · 1963 年现场勘察', 'Led the design proposal · site visit in 1963', 'jianzhen', 1963);
  phase('congzhou', '1963 · 实地勘察与总图研究', '1963 · Site survey and layout study', null, 1963);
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
    phase(architect, '1932 · 华盖事务所重新设计', '1932 · Redesign by Huagai Architects', null, 1932);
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
  phase('cheng', '2008 · 设计，2013 · 竣工', 'Designed in 2008, completed in 2013', null, 2013, 2008);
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
  work('chung-shan', 'chungshan', 1966, east, '阳明山中山楼', 'Chung-Shan Hall · Yangmingshan', '台北', 'Taipei', 'xiu', 'fu');
  phase('xiu', '建筑设计与监造', 'Architectural design and construction supervision');
  phase('fu', '工程师 · 负责无柱会堂等结构计算', 'Engineer · structural calculations including the column-free hall', 'fuStr');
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
  work(188740, 'momaYears', 1939, us, '纽约现代艺术博物馆 · MoMA', 'Museum of Modern Art · MoMA', '纽约', 'New York',
    'plGoodwin', 'edStone', 'johnson', 'pelli', 'yTaniguchi', 'diller', 'scofidio', 'renfro', 'gilmartin');
  for (const id of ['plGoodwin', 'edStone']) {
    phase(id, '西 53 街馆舍设计 · 1939 年开放', 'West 53rd Street building · opened 1939', 'momaFacade', 1939);
  }
  phase('johnson', '1964 年扩建', '1964 extension', 'momaYears', 1964);
  phase('pelli', '1984 年扩建', '1984 expansion', 'momaExt', 1984);
  phase('yTaniguchi', '2004 年改扩建', '2004 renovation and expansion', 'momaYears', 2004);
  for (const id of ['diller', 'scofidio', 'renfro', 'gilmartin']) {
    phase(id, '2019 年改扩建 · DS+R 合伙人', '2019 renovation and expansion · DS+R partner', 'dsrMoma', 2019);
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
  person('shaha', null, '乌塔姆·库马尔·沙哈', 'Uttam Kumar Saha', 'Uttam Kumar Shaha Nandan Architects');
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
  link('tabassumYale', 'shaha', 'mentor', 'tabassum', '塔巴苏姆在 Nandan Architects 接受沙哈的建筑实践指导，随后与乔杜里创办 URBANA。', 'Saha trained Tabassum in architectural practice at Nandan Architects before she co-founded URBANA with Chowdhury.');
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

  // Project roles, collaborations and teaching records.
  person('gandelsonas', 20986594, '马里奥·甘德尔索纳斯', 'Mario Gandelsonas', 'Agrest and Gandelsonas');
  person('fpo', null, '费尔南多·佩雷斯·奥亚尔孙', 'Fernando Pérez Oyarzún', 'Fernando Perez Oyarzun');
  person('scully', 6135502, '文森特·斯卡利', 'Vincent Scully', 'Vincent Joseph Scully 文森特·史考利');
  person('artigas', 1791191, '若昂·巴蒂斯塔·维拉诺瓦·阿蒂加斯', 'João Batista Vilanova Artigas', 'Vilanova Artigas Villanova Artigas');
  person('hilberseimer', 62598, '路德维希·希尔伯斯埃默', 'Ludwig Hilberseimer');
  person('mcharg', 3089963, '伊恩·麦克哈格', 'Ian McHarg', 'Ian L. McHarg 麦克哈格 英·瑪哈');
  person('zumthor', 123179, '彼得·卒姆托', 'Peter Zumthor', '彼得·祖姆托');
  person('wangDH', 30110196, '王大闳', 'Wang Da-hong', '王大閎 Wang Dahong 大洪建筑师事务所');
  person('jinShi', null, '金石开', 'Jin Shikai', '金石開');
  person('anZy', null, 'Zhongyu An', 'Zhongyu An', 'An Zhongyu 同济大学 Tongji University');
  person('bu', null, '卜骁骏', 'Xiaojun Bu', '卜驍駿 Bu Xiaojun 时境建筑 Atelier Alter');
  person('zhaoYang', null, '赵扬', 'Zhao Yang', '趙揚 Yang Zhao ZhaoYang Architects');
  person('luYanzhi', 10918370, '吕彦直', 'Lü Yanzhi', '呂彥直 Lu Yanzhi');
  person('daoZeng', null, '李道增', 'Li Daozeng', 'Daozeng Li');
  person('mengZz', null, '孟兆祯', 'Meng Zhaozhen', '孟兆禎');
  person('luoXw', null, '罗小未', 'Luo Xiaowei', '羅小未');
  person('zhangM', 108117558, '章明', 'Zhang Ming', '同济 原作设计工作室 Original Design Studio');
  person('zhangZi', null, '张姿', 'Zhang Zi', '張姿 原作设计工作室');
  person('bertin', null, '柏庭卫', 'Vito Bertin', '柏庭衛');
  person('zhangBo', 11067739, '张镈', 'Zhang Bo', '張鎛');
  person('huangYq', null, '黄远强', 'Huang Yuanqiang', '黃遠強');
  person('qiK', 7267585, '齐康', 'Qi Kang', '齊康 Kang Qi');
  person('eero', 167073, '埃罗·沙里宁', 'Eero Saarinen', '埃罗·萨里宁 埃羅·沙里寧');
  person('xuYL', null, '许以立', 'Xu Yili', '許以立');
  person('caoBin', null, '曹斌', 'Cao Bin');
  person('zhongDK', null, '仲德崑', 'Zhong Dekun', '仲德昆');
  person('zhangJY', null, '张继元', 'Yingfan Zhang', 'Zhang Jiyuan 张继元 时境建筑 Atelier Alter');
  person('huZ', null, '胡铮', 'Hu Zheng', 'Hu Zheng 境象建筑 CCDI');
  person('chenSM', null, '陈世民', 'Chen Shimin', '陳世民');

  source('agOffice', '阿格雷斯特与甘德尔索纳斯事务所 · 沿革', 'Agrest and Gandelsonas · Practice',
    'https://ag-architects.com/Information');
  source('agMelrose', '纽约市立大学雷曼学院 · 梅尔罗斯社区中心', 'CUNY Lehman College · Melrose Community Center',
    'https://www.lehman.edu/public-art-bronx/architecture/architects/AgrestGandelsonas.php');
  source('agPark', '得梅因艺术中心 · 帕帕约翰雕塑公园', 'Des Moines Art Center · Pappajohn Sculpture Park',
    'https://desmoinesartcenter.org/visit/pappajohn-sculpture-park/');
  source('agRdg', 'RDG · 公园项目与完成时间', 'RDG · Park collaboration and completion',
    'https://rdgusa.com/work/project/john-and-mary-pappajohn-sculpture-park');
  source('chowdhuryOffice', '瑞士建筑奖 · 乔杜里履历', 'Swiss Architectural Award · Kashef Chowdhury',
    'https://swissarchitecturalaward.com/en/editions/2019-2020/candidates/profiles/kashef-mahboob-chowdhury-urbana/');
  source('saha1057', '阿迦汗文化信托 · 世界文学中心', 'Aga Khan Trust for Culture · Bishwa Shahitya Kendra',
    'https://www.archnet.org/sites/1057');
  source('saha909', '阿迦汗文化信托 · 库尔纳 SOS 社区中心', 'Aga Khan Trust for Culture · SOS Social Center Khulna',
    'https://www.archnet.org/sites/909');
  source('saha1428', '阿迦汗文化信托 · 迪普希卡小学与职业培训中心', 'Aga Khan Trust for Culture · Deep Shikha Primary School and Vocational Center',
    'https://www.archnet.org/sites/1428');
  source('saha1430', '阿迦汗文化信托 · 拉赫曼住宅', 'Aga Khan Trust for Culture · Rahman Residence',
    'https://www.archnet.org/sites/1430');
  source('saha1429', '阿迦汗文化信托 · 沙哈住宅露台', 'Aga Khan Trust for Culture · Saha House Terrace',
    'https://www.archnet.org/sites/1429');
  source('kereInterview', 'PIN–UP · 凯雷访谈', 'PIN–UP · Francis Kéré interview',
    'https://archive.pinupmagazine.org/articles/interview-2020-architect-francis-kere');
  source('aravenaSpeech', '阿拉维纳 · 普利兹克建筑奖致辞', 'Alejandro Aravena · Pritzker Prize speech',
    'https://www.archdaily.com/786226/alejandro-aravenas-pritzker-prize-acceptance-speech');
  source('mayaGehry', '纽约客 · 林璎访谈', 'The New Yorker · Maya Lin',
    'https://www.newyorker.com/magazine/2002/07/08/maya-lin-the-reluctant-memorialist');
  source('scullyYale', '耶鲁大学 · 林璎谈斯卡利', 'Yale University · Maya Lin on Vincent Scully',
    'https://news.yale.edu/2018/01/22/former-students-and-colleagues-gather-honor-late-vincent-scully');
  source('artigasPrize', '普利兹克建筑奖 · 达·罗查评传', 'Pritzker Prize · Francesco Dal Co on Mendes da Rocha',
    'https://www.pritzkerprize.com/sites/default/files/file_fields/field_files_inline/2006_essay_0.pdf#page=1');
  source('chibaProfile', '窗研究所 · 千叶学', 'Window Research Institute · Manabu Chiba',
    'https://madogaku.madoken.jp/en/profile/353/');
  source('yoshidaPrague', '查理大学 · 吉田铁郎研究', 'Charles University · Study of Tetsuro Yoshida',
    'https://dspace.cuni.cz/bitstream/handle/20.500.11956/103447/140065883.pdf?isAllowed=y&sequence=1#page=62');
  source('lariCorb', 'PIN–UP · 亚丝明·拉里访谈', 'PIN–UP · Yasmeen Lari',
    'https://www.pinupmagazine.org/articles/pinup-40-yasmeen-lari-interview');
  source('lariFathy', 'Glass · 亚丝明·拉里访谈', 'Glass · Yasmeen Lari',
    'https://theglassmagazine.com/interview-yasmeen-lari-pakistans-first-female-architect/');
  source('renfroOffice', 'Hotbook · 伦弗罗访谈', 'Hotbook · Charles Renfro',
    'https://hotbook.us/diller-scofidio-renfro-architecture-interview/');
  source('cornerRogers', '宾夕法尼亚大学 · 詹姆斯·科纳履历', 'Penn Today · James Corner',
    'https://penntoday.upenn.edu/news/james-corner-named-chair-landscape-university-pennsylvania');
  source('cornerMcHarg', 'Metropolis · 詹姆斯·科纳访谈', 'Metropolis · James Corner',
    'https://metropolismag.com/projects/the-long-view-james-corner-landscape-postindustrial-potential/');
  source('oudolfCorner', 'Icon · 皮特·奥多夫访谈', 'Icon · Piet Oudolf',
    'https://www.iconeye.com/architecture/piet-oudolf');
  source('oudolfZumthor', '蛇形画廊 · 2011 年展亭', 'Serpentine · 2011 Pavilion',
    'https://www.serpentinegalleries.org/whats-on/serpentine-gallery-pavilion-2011-peter-zumthor/');
  source('dillerTalk', 'The Grand Tourist · 伊丽莎白·迪勒访谈', 'The Grand Tourist · Elizabeth Diller',
    'https://thegrandtourist.net/elizabeth-diller-pushing-the-creative-boundaries-in-architecture/');
  source('mchargWood', '文化景观基金会 · 林地新城', 'The Cultural Landscape Foundation · The Woodlands',
    'https://www.tclf.org/woodlands-tx');
  source('santiagoMed', 'ARQ · 智利天主教大学医学院', 'ARQ · Escuela de Medicina, Pontificia Universidad Católica de Chile',
    'https://www.scielo.cl/scielo.php?lng=en&nrm=iso&pid=S0717-69962005005900007&script=sci_arttext&tlng=es');
  source('scullyWood', '康涅狄格州历史保护审查委员会 · 斯卡利自宅', 'Connecticut State Historic Preservation Office · Scully House',
    'https://portal.ct.gov/-/media/decd/historic-preservation/06_about_shpo/state-review-board/2025-meetings/september-12/srb-draft--minutes_061325.pdf?rev=31fd781cbf204fa7b57e3ae91cc33baa#page=4');
  source('tangR', '有方 · 两塘书院暨金石博物馆', 'Archiposition · Riverside Academy and Epigraphy Museum',
    'https://www.archiposition.com/items/20180525114104');
  source('tangFirm', '汤桦建筑设计 · 两塘书院', 'Tanghua Architects · Riverside Academy',
    'https://tanghuaarchitects.com/en/project/riverside-academy-epigraphy-museum/');
  source('tangShekou', '汤桦建筑设计 · 蛇口文体公园', 'Tanghua Architects · Shekou Culture and Sports Park',
    'https://tanghuaarchitects.com/en/project/蛇口文体公园/');
  source('ntuChem', '台湾大学 · 化学工程馆', 'National Taiwan University · Chemical Engineering Building',
    'https://ga.ntu.edu.tw/main_ch/docDetail/2623/2585/44553/260929');
  source('ntuChemPaper', '新北市立淡水古迹博物馆 · 建筑图纸', 'Tamsui Historical Museum · Architectural drawings',
    'https://www.tshs.ntpc.gov.tw/files/file_pool/1/0N305329571153596212/%EF%BC%88%E5%96%AE%E9%A0%81-%E9%9B%BB%E5%AD%90%E6%9B%B8%E7%89%88%E6%9C%AC%EF%BC%89%E5%8D%9A%E7%89%A9%E6%B7%A1%E6%B0%B4vol.015-1031.pdf#page=77');
  source('sysMemorial', '国父纪念馆 · 建设记录', 'National Dr. Sun Yat-sen Memorial Hall · Construction',
    'https://file.moc.gov.tw/001/Upload/OldFiles/AdminUploads/files/202301/f73a9dac-c980-4b3e-90b7-d0ffb2d1cbe8.pdf#page=2');
  source('panSYS', '欣传媒 · 王大闳与潘有光', 'Xinmedia · Wang Da-hong and Pan Youguang',
    'https://www.xinmedia.com/article/132522');
  source('fuGirl', '台北市政府 · 中山女高', 'Taipei City · Zhongshan Girls High School',
    'https://www-ws.gov.taipei/001/Upload/686/relfile/10173/8947426/87674e69-0b3b-4169-a936-43cdf55bdac0.pdf#page=1');
  source('fuStr', '中山楼 · 设计与结构', 'Chungshan Hall · Design and engineering',
    'https://www.architw.org.tw/ftp/magazine/mag86/P0886.pdf#page=4');
  source('moDesign', '清华大学校史馆 · 人民英雄纪念碑设计组', 'Tsinghua University Archives · Monument design team',
    'https://xsg.tsinghua.edu.cn/info/1003/1356.htm');
  source('moHero', '清华大学美术学院 · 人民英雄纪念碑建设历程', 'Tsinghua Academy of Arts and Design · Monument to the People’s Heroes',
    'https://www.ad.tsinghua.edu.cn/info/1061/7003.htm');
  source('moLin', '清华校友总会 · 林徽因墓', 'Tsinghua Alumni Association · Lin Huiyin’s tomb',
    'https://www.tsinghua.org.cn/info/1952/16723.htm');
  source('pengPavilion', '天津大学 · 求是亭', 'Tianjin University · Qiushi Pavilion',
    'https://news.tju.edu.cn/info/1690/483149.htm');
  source('pengTeaching', '天津大学 · 彭一刚的学生', 'Tianjin University · Peng Yigang’s students',
    'https://www.tju.edu.cn/info/1026/6829.htm');
  source('pengWeihai', '中国科协 · 彭一刚与刘公岛', 'China Association for Science and Technology · Peng Yigang on Liugong Island',
    'https://mmcs.cast.org.cn/xwz/kxjrl/art/2026/art_00efddb544414acd90d5a130c57f3336.html');
  source('liuStudy', 'CIB · 可变住宅框架体系研究', 'CIB · Structural Flexibility With Frame System for Adaptable Housing',
    'https://www.irbnet.de/daten/iconda/CIB12294.pdf#page=1');
  source('liuFrame', 'CIB · 住宅原型图 10', 'CIB · Housing proposals in Figure 10',
    'https://www.irbnet.de/daten/iconda/CIB12294.pdf#page=8');
  source('buCareer', '有方 · 卜骁骏访谈', 'Archiposition · Bu Xiaojun',
    'https://www.archiposition.com/items/badc7c8637');
  source('zhaoZhang', '赵扬访谈 · 尼洋河游客中心', 'Zhao Yang · Niyang River Visitor Center',
    'https://www.sohu.com/a/452494672_395900');
  source('zhaoSejima', '北京建筑大学 · 赵扬', 'Beijing University of Civil Engineering and Architecture · Zhao Yang',
    'https://jzxy.bucea.edu.cn/xyxx/xzxx/155719.htm');
  source('niyangTeam', 'ArchDaily · 尼洋河游客中心', 'ArchDaily · Niyang River Visitor Center',
    'https://www.archdaily.com/480334/niyang-river-visitor-center-standardarchitecture-zhaoyang-architects');
  source('lvMurphy', '复旦大学 · 吕彦直生平', 'Fudan University · Lü Yanzhi',
    'https://news.fudan.edu.cn/2021/0215/c31a107968/page.htm');
  source('daoStudy', '中国科学家博物馆 · 李道增', 'National Museum for Modern Chinese Scientists · Li Daozeng',
    'https://www.mmcs.org.cn/kxjfc/kxjfc/ldz5703/index.html');
  source('zhangLiOral', '清华大学 · 张利访谈', 'Tsinghua University · Zhang Li interview',
    'https://www.tsinghua.edu.cn/info/1182/105189.htm');
  source('zhuangAdvisor', '清华大学 · 追思李道增', 'Tsinghua University · Remembering Li Daozeng',
    'https://www.tsinghua.edu.cn/info/1179/17392.htm');
  source('zhengDoctor', '清华大学 · 郑方访谈', 'Tsinghua University · Zheng Fang',
    'https://www.tsinghua.edu.cn/info/1182/87228.htm');
  source('zhengSport', '中国城市报 · 清华综合体育中心', 'China City News · Tsinghua Sports Center',
    'https://paper.people.com.cn/zgcsb/html/2023-11/27/content_26029074.htm');
  source('zhuMentors', '杭州市勘察设计行业协会 · 朱育帆', 'Hangzhou Association of Survey and Design · Zhu Yufan',
    'https://hangzhoueda.com/index.php?ac=Article&at=Read&did=72');
  source('fengTeaching', '时代建筑 · 郑时龄忆冯纪忠', 'Time + Architecture · Zheng Shiling on Feng Jizhong',
    'https://www.sohu.com/a/999904464_121124716');
  source('luoZheng', '同济大学 · 郑时龄的求学经历', 'Tongji University · Zheng Shiling',
    'https://news.tongji.edu.cn/info/1006/74030.htm');
  source('zhangTongji', '同济大学 · 章明访谈', 'Tongji University · Zhang Ming',
    'https://news.tongji.edu.cn/info/1002/70927.htm');
  source('tongTeaching', '东南大学 · 童明访谈', 'Southeast University · Tong Ming',
    'https://arch.seu.edu.cn/2017/1125/c9122a214011/page.htm');
  source('libraryBj', '北京日报 · 北京图书馆新馆', 'Beijing Daily · Beijing Library',
    'https://xinwen.bjd.com.cn/content/s685a84d1d5decae6632735ae.html');
  source('yangCareer', '清华校史馆 · 杨鸿勋', 'Tsinghua University Archives · Yang Hongxun',
    'https://xsg.tsinghua.edu.cn/info/1004/1553.htm');
  source('mengASC', '中国建筑学会 · 孟建民履历和代表作', 'Architectural Society of China · Meng Jianmin',
    'https://www.chinaasc.org.cn/news/110381.html');
  source('qiCareer', '东南大学 · 齐康访谈', 'Southeast University · Qi Kang interview',
    'https://news.seu.edu.cn/2014/0516/c5541a52967/page.htm');
  source('wuSaarinen', '清华大学 · 吴良镛的美国求学经历', 'Tsinghua University · Wu Liangyong in the US',
    'https://www.tsinghua.edu.cn/info/1660/32841.htm');
  source('buMuseum', '时境建筑 · 福建圣农博物馆', 'Atelier Alter · Sunner Museum',
    'https://atelieralter.com/projects/sunner-museum.html');
  source('newHall', '清华大学 · 新清华学堂', 'Tsinghua University · New Tsinghua Auditorium',
    'https://www.arts.tsinghua.edu.cn/cgzy/xqhxt.htm');
  source('xintiandiLuo', '三联生活周刊 · 上海新天地访谈', 'Lifeweek · Xintiandi project interview',
    'https://old.lifeweek.com.cn/2003/0408/4508.shtml');
  source('xintiandiYear', '上海市文化和旅游局 · 新天地', 'Shanghai Municipal Administration of Culture and Tourism · Xintiandi',
    'https://whlyj.sh.gov.cn/jqxxgk/20231228/a8a082f4a09649e39bfe857dd24a2b15.html');
  source('zhangYP', '谷德 · 杨浦滨江公共空间示范段', 'Gooood · Yangpu Riverside demonstration section',
    'https://www.gooood.cn/demonstration-section-of-yangpu-riverside-public-space-by-original-design-studio.htm');
  source('mengLake', '清华大学校史馆 · 孟兆祯', 'Tsinghua University Archives · Meng Zhaozhen',
    'https://xsg.tsinghua.edu.cn/info/1004/3611.htm');
  source('bertinVenice', '香港艺术发展局年报 · 威尼斯双年展', 'Hong Kong Arts Development Council · Venice Biennale',
    'https://www.hkadc.org.hk/media/files/aboutus/publications/annual_report/AnnualReport_2005-06_full.pdf#page=33');
  source('oya', '共有之家 · 大谷渔港', 'Home-for-All · Oya Fishing Port',
    'https://www.home-for-all.org/oya');
  source('oyaHandover', 'ArchDaily · 气仙沼共有之家', 'ArchDaily · Home-for-All in Kesennuma',
    'https://www.archdaily.com/473994/home-for-all-in-kesennuma-zhaoyang-architects');
  source('qiMeiyuan', '东南大学 · 梅园新村纪念馆', 'Southeast University · Meiyuan Xincun Memorial Hall',
    'https://arch.seu.edu.cn/2021/0517/c23101a371480/page.htm');
  source('qGym', '清华大学 · 综合体育馆', 'Tsinghua University · Gymnasium',
    'https://www.tsinghua.edu.cn/info/1360/1409.htm');
  source('zhangBu', '有方 · 张继元与卜骁骏访谈', 'Archiposition · Atelier Alter founders',
    'https://www.archiposition.com/items/03d8471b42');
  source('huJS', '有方 · 深圳简上体育综合体', 'Archiposition · Jianshang Sports Complex',
    'https://www.archiposition.com/items/20220315124904');
  source('zhouG', '中共淮安市委党校 · 周恩来纪念馆', 'Huai’an Party School · Zhou Enlai Memorial Hall',
    'https://dx.huaian.gov.cn/col/8606_525263/art/m/201908/1565156001014uOxFKOp5.html');
  source('tangOral', '有方 · 汤桦口述', 'Archiposition · Tang Hua interview',
    'https://www.archiposition.com/items/77437c3ff1');
  source('huMentor', '有方 · 胡铮自述', 'Archiposition · Hu Zheng',
    'https://www.archiposition.com/items/20180910104836');
  source('huOpen', '深圳市龙华区 · 简上体育综合体', 'Longhua District, Shenzhen · Jianshang Sports Complex',
    'https://www.szlhq.gov.cn/bmxxgk/whgdlytyj/dtxx_168174/gzdt_168175/content/post_11977956.html');
  work('melrose-center', 'agMelrose', 2001, us, '梅尔罗斯社区中心', 'Melrose Community Center', '纽约', 'New York', 'agrest', 'gandelsonas');
  phase('agrest', '共同设计，年份据雷曼学院档案', 'Co-design · date in the Lehman College register');
  phase('gandelsonas', '共同设计，年份据雷曼学院档案', 'Co-design · date in the Lehman College register');
  work('pappajohn-park', 'agPark', 2009, us, '帕帕约翰雕塑公园', 'John and Mary Pappajohn Sculpture Park', '得梅因', 'Des Moines', 'agrest', 'gandelsonas');
  phase('agrest', '与 RDG 团队合作设计景观', 'Landscape design with the RDG team', 'agRdg');
  phase('gandelsonas', '与 RDG 团队合作设计景观', 'Landscape design with the RDG team', 'agRdg');
  work('bishwa-centre', 'saha1057', 1983, south, '世界文学中心', 'Bishwa Shahitya Kendra', '达卡', 'Dhaka', 'shaha');
  phase('shaha', '建筑设计 · Archnet 档案列年', 'Architect · project year in Archnet');
  work('sos-khulna', 'saha909', 1986, south, '库尔纳 SOS 社区中心', 'SOS Social Center Khulna', '库尔纳', 'Khulna', 'shaha');
  phase('shaha', '建筑设计 · Archnet 档案列年', 'Architect · project year in Archnet');
  work('deep-shikha', 'saha1428', 1992, south, '迪普希卡小学与职业培训中心', 'Deep Shikha Primary School and Vocational Center', '达卡', 'Dhaka', 'shaha');
  phase('shaha', '建筑设计 · Archnet 档案列年', 'Architect · project year in Archnet');
  work('rahman-dhaka', 'saha1430', 1994, south, '拉赫曼住宅', 'Rahman Residence', '达卡', 'Dhaka', 'shaha');
  phase('shaha', '建筑设计 · Archnet 档案列年', 'Architect · project year in Archnet');
  work('saha-terrace', 'saha1429', 1994, south, '沙哈住宅露台', 'Saha House Terrace', '达卡', 'Dhaka', 'shaha');
  phase('shaha', '建筑设计 · Archnet 档案列年', 'Architect · project year in Archnet');
  work('uc-medicine', 'santiagoMed', 2004, latin, '智利天主教大学医学院', 'School of Medicine · Pontificia Universidad Católica de Chile', '圣地亚哥', 'Santiago', 'aravena', 'fpo');
  phase('aravena', '与 SEREX 团队合作 · 2001–2002 年设计，2004 年建成', 'With SEREX · design 2001–2002, completed 2004');
  phase('fpo', '与 SEREX 团队合作 · 2001–2002 年设计，2004 年建成', 'With SEREX · design 2001–2002, completed 2004');
  work('scully-house', 'scullyWood', 1950, us, '文森特与苏珊娜·斯卡利自宅', 'Vincent J. and Susannah K. Scully House', '伍德布里奇', 'Woodbridge', 'scully');
  phase('scully', '建筑史家自宅 · 住宅和部分家具设计', 'Historian’s own home · architecture and selected furniture');
  work('woodlands-plan', 'mchargWood', 1970, us, '林地新城 · 生态规划', 'The Woodlands · Ecological Planning', '得克萨斯州林地新城', 'The Woodlands, Texas', 'mcharg');
  phase('mcharg', '主持 WMRT 团队的生态分析与设计', 'Led the WMRT team’s ecological analysis and design');
  work(117048872, 'oudolfZumthor', 2011, eu, '蛇形画廊展亭 · 2011', 'Serpentine Gallery Pavilion 2011', '伦敦', 'London', 'zumthor', 'oudolf');
  phase('zumthor', '展亭建筑设计', 'Pavilion architect');
  phase('oudolf', '中央花园种植设计', 'Planting design for the enclosed garden');
  work('riverside-academy', 'tangFirm', 2017, east, '韶关两塘书院暨金石博物馆', 'Riverside Academy and Epigraphy Museum', '韶关', 'Shaoguan', 'tang');
  phase('tang', '主创建筑师 · 2014–2016 年设计，2017 年建成', 'Lead architect · design 2014–2016, completed 2017', 'tangR');
  work('shekou-cultural-park', 'tangShekou', 2024, east, '蛇口文体公园', 'Shekou Culture and Sports Park', '深圳', 'Shenzhen', 'tang');
  phase('tang', '汤桦建筑设计 · 2018–2024', 'Tanghua Architects · 2018–2024');
  work('ntu-chemical-engineering', 'ntuChem', 1963, east, '台湾大学化学工程馆', 'National Taiwan University · Chemical Engineering Building I', '台北', 'Taipei', 'wangDH', 'pan', 'jinShi');
  phase('wangDH', '原馆建筑设计 · 1963 年建成', 'Architect of the original 1963 building', 'ntuChemPaper');
  phase('pan', '绘制平面、立面、剖面及门窗详图', 'Plans, elevations, sections and door and window details', 'ntuChemPaper');
  phase('jinShi', '绘制实验室构造图', 'Construction drawings for the laboratories', 'ntuChemPaper');
  work(697314, 'sysMemorial', 1972, east, '国立国父纪念馆', 'National Dr. Sun Yat-sen Memorial Hall', '台北', 'Taipei', 'wangDH', 'pan', 'jinShi');
  phase('wangDH', '主持建筑设计', 'Lead architect', 'panSYS');
  phase('pan', '参与草图、方案调整、细部与施工图设计', 'Sketches, revisions, detailing and construction drawings', 'panSYS');
  phase('jinShi', '参与潘有光带领的细部设计小组', 'Detailing team led by Pan Youguang', 'panSYS');
  work('zs-gate', 'fuGirl', 1962, east, '台北中山女高校门', 'Zhongshan Girls’ High School · Gate', '台北', 'Taipei', 'xiu', 'fu');
  phase('xiu', '建筑师 · 共同设计', 'Architect · co-design');
  phase('fu', '工程师 · 共同设计', 'Engineer · co-design');
  work('zs-hall', 'fuGirl', 1972, east, '台北中山女高大礼堂', 'Zhongshan Girls’ High School · Auditorium', '台北', 'Taipei', 'xiu', 'fu');
  phase('xiu', '建筑师 · 共同设计', 'Architect · co-design');
  phase('fu', '工程师 · 共同设计', 'Engineer · co-design');
  work('lin-grave', 'moLin', null, east, '林徽因墓', 'Tomb of Lin Huiyin', '北京', 'Beijing', 'liang', 'zongjiang');
  phase('liang', '墓体设计', 'Tomb design');
  phase('zongjiang', '勾绘碑文', 'Drew the lettering for the inscription');
  work('qiushi-pavilion', 'pengPavilion', 1984, east, '天津大学求是亭', 'Qiushi Pavilion · Tianjin University', '天津', 'Tianjin', 'pengYi');
  phase('pengYi', '1984 年原亭设计 · 2016 年原址复建', 'Original pavilion design, 1984 · rebuilt on site in 2016');
  work('jiawu-memorial', 'pengWeihai', 1995, east, '刘公岛甲午海战纪念馆', 'Jiawu Naval Battle Memorial Hall · Liugong Island', '威海', 'Weihai', 'pengYi');
  phase('pengYi', '主持建筑设计', 'Lead architect');
  work('adaptable-housing', 'liuStudy', 2003, east, '可变住宅 · 框架结构原型研究', 'Adaptable Housing · Frame System Design Study', '上海', 'Shanghai', 'zhaoru', 'anZy');
  phase('zhaoru', '同济大学 · 合作提出两套住宅原型方案，见图 10', 'Tongji University · co-authored two housing proposals in Figure 10', 'liuFrame');
  phase('anZy', '同济大学 · 合作提出两套住宅原型方案，见图 10', 'Tongji University · co-authored two housing proposals in Figure 10', 'liuFrame');
  work('sunner-museum', 'buMuseum', 2024, east, '福建圣农博物馆', 'Sunner Museum', '南平', 'Nanping', 'bu', 'zhangJY');
  phase('bu', '时境建筑 · 项目共同主创', 'Atelier Alter · co-lead architect');
  phase('zhangJY', '时境建筑 · 项目共同主创', 'Atelier Alter · co-lead architect');
  work('niyang-visitor', 'niyangTeam', 2009, east, '尼洋河游客中心', 'Niyang River Visitor Center', '林芝', 'Nyingchi', 'zhaoYang', 'zhang');
  phase('zhaoYang', '设计组', 'Design team');
  phase('zhang', '评议组 · 方案指导', 'Design review and guidance');
  work('oya-home', 'oya', 2013, east, '气仙沼大谷渔港共有之家', 'Home-for-All in Oya', '气仙沼', 'Kesennuma', 'zhaoYang', 'sejima');
  phase('zhaoYang', '建筑设计 · 2013 年交接', 'Architect · handed over in 2013', 'oyaHandover');
  phase('sejima', '设计顾问', 'Design adviser');
  work('new-tsinghua', 'newHall', 2011, east, '新清华学堂', 'New Tsinghua Auditorium', '北京', 'Beijing', 'daoZeng');
  phase('daoZeng', '主持设计 · 2011 年落成，2012 年启用', 'Lead architect · completed 2011, opened 2012');
  work('tsinghua-sports', 'qGym', 2000, east, '清华大学综合体育馆', 'Tsinghua University Gymnasium', '北京', 'Beijing', 'zhuang', 'zheng');
  phase('zhuang', '综合体育中心设计 · 屋顶采光方案', 'Sports complex design · roof daylighting', 'zhengSport');
  phase('zheng', '负责建筑专业设计', 'Architectural discipline lead', 'zhengDoctor');
  work('tsinghua-life', 'zhangLiOral', null, east, '清华生命科学馆', 'Life Sciences Building · Tsinghua University', '北京', 'Beijing', 'guan', 'zhangli');
  phase('guan', '主持设计', 'Lead architect');
  phase('zhangli', '参与制图', 'Contributed to architectural drawings');
  work('fairylake', 'mengLake', 1987, east, '深圳仙湖风景植物园', 'Fairylake Botanical Garden', '深圳', 'Shenzhen', 'mengZz');
  phase('mengZz', '与同事共同完成设计 · 1987 年', 'Design with colleagues, completed in 1987');
  work('xintiandi-research', 'xintiandiYear', 2001, east, '上海新天地 · 石库门街区保护改造', 'Xintiandi · Shikumen conservation', '上海', 'Shanghai', 'luoXw');
  phase('luoXw', '保护研究 · 石库门历史和细节复原考证', 'Conservation research on shikumen history and the reconstruction of architectural details', 'xintiandiLuo');
  work('yangpu-riverside', 'zhangYP', 2016, east, '杨浦滨江公共空间示范段', 'Demonstration Section of Yangpu Riverside Public Space', '上海', 'Shanghai', 'zhangM', 'zhangZi');
  phase('zhangM', '同济原作设计工作室 · 共同主创', 'Original Design Studio · co-lead architect');
  phase('zhangZi', '同济原作设计工作室 · 共同主创', 'Original Design Studio · co-lead architect');
  work('bertin-containers', 'bertinVenice', 2006, eu, '货柜 · 越位与错置（香港馆展览作品）', 'Containers · Displacement / Misplacement, Hong Kong exhibition', '威尼斯', 'Venice', 'bertin');
  phase('bertin', '威尼斯建筑双年展 · 与顾大庆、胡佩玲共同署名', 'Venice Architecture Biennale · with Gu Daqing and Woo Pui-leng');
  work('beijing-library-design', 'libraryBj', null, east, '北京图书馆新馆 · 书库居中方案', 'Beijing Library · Central stacks proposal', '北京', 'Beijing', 'yang', 'nianci', 'zhangBo', 'wu', 'huangYq');
  phase('yang', '入选方案 · 后续由杨芸等深化，1987 年建成', 'Selected proposal · later developed by Yang Yun and colleagues, completed in 1987');
  phase('nianci', '入选方案 · 后续由杨芸等深化，1987 年建成', 'Selected proposal · later developed by Yang Yun and colleagues, completed in 1987');
  phase('zhangBo', '入选方案 · 后续由杨芸等深化，1987 年建成', 'Selected proposal · later developed by Yang Yun and colleagues, completed in 1987');
  phase('wu', '入选方案 · 后续由杨芸等深化，1987 年建成', 'Selected proposal · later developed by Yang Yun and colleagues, completed in 1987');
  phase('huangYq', '入选方案 · 后续由杨芸等深化，1987 年建成', 'Selected proposal · later developed by Yang Yun and colleagues, completed in 1987');
  work('meiyuan-memorial', 'qiMeiyuan', 1991, east, '中共代表团梅园新村纪念馆 · 陈列馆', 'Meiyuan Xincun Memorial Hall of the CPC Delegation · Exhibition Building', '南京', 'Nanjing', 'qiK', 'xuYL', 'jianmin', 'caoBin', 'zhongDK');
  phase('qiK', '主持设计', 'Design lead');
  phase('xuYL', '参与纪念馆设计', 'Design team');
  phase('jianmin', '参与纪念馆设计', 'Design team');
  phase('caoBin', '参与纪念馆设计', 'Design team');
  phase('zhongDK', '参与纪念馆设计', 'Design team');
  work('zhou-memorial', 'mengASC', 1992, east, '周恩来纪念馆', 'Zhou Enlai Memorial Hall', '淮安', 'Huai’an', 'qiK', 'jianmin');
  phase('qiK', '合作设计 · 1992 年落成', 'Co-design · completed in 1992', 'zhouG');
  phase('jianmin', '合作设计 · 1992 年落成', 'Co-design · completed in 1992', 'zhouG');
  work('mao-proposal', 'qiCareer', 1976, east, '毛主席纪念堂 · 设计方案', 'Chairman Mao Memorial Hall · Design proposal', '北京', 'Beijing', 'yang', 'qiK');
  phase('yang', '1976 年参与方案设计', 'Joint design study in 1976');
  phase('qiK', '1976 年参与方案设计', 'Joint design study in 1976');
  work('hu-jianshang', 'huJS', 2022, east, '简上体育综合体', 'Jianshang Sports Complex', '深圳', 'Shenzhen', 'huZ');
  phase('huZ', '主创建筑师 · 2022 年开馆', 'Lead architect · opened in 2022', 'huOpen');
  work('nara-study', 'tangOral', null, east, '奈良中国文化城 · 华艺设计方案', 'Chinese Cultural Park in Nara · Design study', '奈良', 'Nara', 'chenSM', 'tang');
  phase('chenSM', '华艺设计团队负责人', 'Practice lead at Huayi');
  phase('tang', '参与方案设计和古建筑制图', 'Contributed to the design study and architectural drawings');
  link('agOffice', 'agrest', 'founders', 'gandelsonas', '1980 年，阿格雷斯特与甘德尔索纳斯在纽约共同创办建筑事务所。', 'Agrest and Gandelsonas founded their New York practice in 1980.');
  link('chowdhuryOffice', 'shaha', 'office', 'chowdhury', '乔杜里曾与沙哈共事，1995 年参与创办 URBANA。', 'Chowdhury worked with Saha before co-founding URBANA in 1995.');
  link('kereInterview', 'mies', 'influence', 'kere', '凯雷谈到，密斯作品中的简洁与理性影响了他。', 'Kéré identified the clarity and rationalism of Mies as an influence.');
  link('kereInterview', 'kahn', 'influence', 'kere', '凯雷以康在艾哈迈达巴德的砖建筑为例，谈到建筑如何适应当地环境。', 'Kéré cited Kahn’s use of brick in Ahmedabad as an example of responding to place.');
  link('aravenaSpeech', 'fpo', 'teacher', 'aravena', '阿拉维纳在获奖致辞中提到，佩雷斯是他的大学老师，也给了他设计数学学院的机会。', 'In his acceptance speech, Aravena credited his teacher Pérez with the opportunity to design the mathematics school.');
  link('santiagoMed', 'fpo', 'project', 'aravena', '两人与 SEREX 团队合作设计智利天主教大学医学院。', 'They designed the school of medicine in Santiago with the SEREX team.');
  link('mayaGehry', 'gehry', 'teacher', 'maya', '盖里是林璎在耶鲁大学的老师之一。', 'Gehry was one of Lin’s teachers at Yale.');
  link('scullyYale', 'scully', 'teacher', 'maya', '林璎回忆，建筑史家斯卡利是她在耶鲁本科期间受益最大的老师。', 'Lin recalled the architectural historian Scully as her most influential teacher at Yale College.');
  link('artigasPrize', 'artigas', 'influence', 'rocha', '两人在圣保罗大学共事。阿蒂加斯加深了达·罗查对人的尺度和建筑社会责任的关注。', 'Their time together at the University of São Paulo reinforced Mendes da Rocha’s concern for human scale and architecture’s social responsibilities.');
  link('chibaProfile', 'ando', 'teaching', 'chiba', '1998–2001 年，千叶学在东京大学安藤忠雄研究室担任助教。', 'Chiba was a teaching assistant in Ando’s laboratory at the University of Tokyo from 1998 to 2001.');
  link('yoshidaPrague', 'haering', 'influence', 'yoshida', '吉田铁郎在欧洲演讲后，黑林和希尔伯斯埃默建议他写一本介绍日本住宅的书。', 'After a lecture in Europe, Häring and Hilberseimer encouraged Yoshida to write a book on Japanese houses.');
  link('yoshidaPrague', 'hilberseimer', 'influence', 'yoshida', '吉田铁郎在欧洲演讲后，黑林和希尔伯斯埃默建议他写一本介绍日本住宅的书。', 'After a lecture in Europe, Häring and Hilberseimer encouraged Yoshida to write a book on Japanese houses.');
  link('lariCorb', 'corb', 'influence', 'lari', '拉里在访谈中回忆，早年曾希望追随勒·柯布西耶的实践。', 'Lari recalled her early desire to follow the example of Le Corbusier.');
  link('lariFathy', 'fathy', 'influence', 'lari', '拉里提到，法西采用日晒砖的实践影响了她。', 'Lari credited Fathy’s work with sun-dried brick as an influence.');
  link('renfroOffice', 'diller', 'office', 'renfro', '伦弗罗于 1997 年加入迪勒与斯科菲迪奥的事务所，2004 年成为合伙人。', 'Renfro joined Diller + Scofidio in 1997 and became a partner in 2004.');
  link('renfroOffice', 'scofidio', 'office', 'renfro', '伦弗罗于 1997 年加入迪勒与斯科菲迪奥的事务所，2004 年成为合伙人。', 'Renfro joined Diller + Scofidio in 1997 and became a partner in 2004.');
  link('cornerRogers', 'rogers', 'office', 'jamesCorner', '科纳在罗杰斯事务所参与伦敦皇家码头更新。', 'Corner worked on the redevelopment of London’s Royal Docks at Richard Rogers and Partners.');
  link('cornerMcHarg', 'mcharg', 'teacher', 'jamesCorner', '科纳在宾夕法尼亚大学读研究生时师从麦克哈格。', 'Corner studied with McHarg as a graduate student at the University of Pennsylvania.');
  link('oudolfCorner', 'jamesCorner', 'project', 'oudolf', '科纳邀请奥多夫加入纽约高线公园首期团队。', 'Corner asked Oudolf to join the team for the first phase of the High Line.');
  link('oudolfZumthor', 'zumthor', 'project', 'oudolf', '两人合作完成 2011 年蛇形画廊展亭，卒姆托设计围合空间，奥多夫设计园中种植。', 'Zumthor designed the enclosure and Oudolf the planting for the 2011 Serpentine Pavilion.');
  link('dillerTalk', 'diller', 'project', 'jamesCorner', '迪勒回忆，她和詹姆斯·科纳、皮特·奥多夫组队参加了纽约高线公园设计竞赛。', 'Diller recalled teaming up with James Corner and Piet Oudolf for the High Line competition.');
  link('dillerTalk', 'diller', 'project', 'oudolf', '迪勒回忆，她和詹姆斯·科纳、皮特·奥多夫组队参加了纽约高线公园设计竞赛。', 'Diller recalled teaming up with James Corner and Piet Oudolf for the High Line competition.');
  link('panSYS', 'wangDH', 'office', 'pan', '潘有光曾在王大闳主持的大洪建筑师事务所任职，参与国父纪念馆设计。', 'Pan worked in Wang’s office and contributed to the Sun Yat-sen Memorial Hall.');
  link('moDesign', 'liang', 'project', 'zongjiang', '人民英雄纪念碑建筑设计组由梁思成任组长，莫宗江任副组长。', 'Liang headed the architectural design team for the monument. Mo was deputy head.');
  link('moLin', 'lin', 'project', 'zongjiang', '林徽因与助手莫宗江共同起草过国徽图案。', 'Lin and her assistant Mo drafted a proposal for the national emblem together.');
  link('pengTeaching', 'pengYi', 'teacher', 'liX', '李兴钢在天津大学读研究生时师从彭一刚。', 'Li studied under Peng as a graduate student at Tianjin University.');
  link('liuStudy', 'zhaoru', 'project', 'anZy', '两人在同济大学共同研究可变住宅的框架结构，并提出住宅平面方案。', 'At Tongji University, Liu and An proposed floor plans for an adaptable housing system.');
  link('buCareer', 'zhang', 'office', 'bu', '卜骁骏在清华读书时曾在张轲的标准营造工作数年。', 'As a Tsinghua student, Bu worked for several years at Zhang’s Standardarchitecture.');
  link('zhaoZhang', 'zhang', 'mentor', 'zhaoYang', '张轲在尼洋河游客中心项目中指导赵扬反复推敲方案。', 'Zhang guided Zhao through successive proposals for the Niyang River Visitor Center.');
  link('zhaoSejima', 'sejima', 'mentor', 'zhaoYang', '赵扬于 2012 年入选艺术导师计划，在妹岛和世指导下设计气仙沼共有之家。', 'Selected in 2012 for a mentorship, Zhao designed Home-for-All in Kesennuma with guidance from Sejima.');
  link('lvMurphy', 'murphy', 'office', 'luYanzhi', '吕彦直曾担任亨利·墨菲的助手。', 'Lü Yanzhi worked as an assistant to Henry Murphy.');
  link('daoStudy', 'liang', 'teacher', 'daoZeng', '李道增在清华大学建筑系师从梁思成。', 'Li studied architecture under Liang at Tsinghua University.');
  link('zhuangAdvisor', 'daoZeng', 'teacher', 'zhuang', '李道增指导庄惟敏推敲博士论文题目和「建筑策划」的中文表述。', 'Li advised Zhuang on his doctoral research and on the Chinese term for architectural programming.');
  link('zhengDoctor', 'zhuang', 'teacher', 'zheng', '郑方在庄惟敏指导下攻读博士学位，2014 年毕业。', 'Zheng completed a doctorate under Zhuang in 2014.');
  link('zhengSport', 'zhuang', 'project', 'zheng', '郑方与庄惟敏合作设计清华大学综合体育中心，负责建筑专业设计。', 'Zheng led the architectural discipline while working with Zhuang on the Tsinghua sports center.');
  link('zhangLiOral', 'guan', 'teacher', 'zhangli', '张利在清华大学师从关肇邺。', 'Guan taught Zhang Li at Tsinghua University.');
  link('zhangLiOral', 'guan', 'project', 'zhangli', '关肇邺主持清华生命科学馆设计，张利负责画图等工作。', 'Guan led the design of Tsinghua’s Life Sciences Building. Zhang worked on the drawings.');
  link('zhuMentors', 'mengZz', 'teacher', 'yufan', '朱育帆在风景园林领域师从孟兆祯。', 'Zhu studied landscape architecture under Meng.');
  link('zhuMentors', 'wu', 'mentor', 'yufan', '1998 至 2000 年，朱育帆在清华跟随吴良镛开展中国园林设计的博士后研究。', 'Wu supervised Zhu’s postdoctoral research on Chinese garden design at Tsinghua from 1998 to 2000.');
  link('fengTeaching', 'feng', 'teacher', 'shiling', '郑时龄回忆，在同济从二年级到六年级系统学习了冯纪忠的空间组合课程。', 'Zheng recalled studying Feng’s spatial composition curriculum from his second to sixth year at Tongji.');
  link('luoZheng', 'luoXw', 'teacher', 'shiling', '1990 年起，郑时龄在罗小未指导下攻读建筑历史与理论博士。', 'In 1990 Zheng began doctoral studies in architectural history and theory under Luo.');
  link('zhangTongji', 'shiling', 'teacher', 'zhangM', '章明在同济大学攻读硕士、博士学位时均师从郑时龄。', 'Zheng supervised both Zhang Ming’s master’s and doctoral studies at Tongji.');
  link('zhangYP', 'zhangM', 'project', 'zhangZi', '章明和张姿共同主持杨浦滨江公共空间示范段设计。', 'Zhang Ming and Zhang Zi led the design of the Yangpu Riverside demonstration section.');
  link('tongTeaching', 'bertin', 'teacher', 'tongming', '童明在东南大学一年级下学期进入柏庭卫的教学组，学习模型和制图。', 'Bertin taught Tong model making and drawing during his second semester at Southeast University.');
  link('libraryBj', 'nianci', 'project', 'yang', '戴念慈和杨廷宝参与五人合作的北京图书馆新馆「书库居中」方案，后由杨芸等深化。', 'Dai and Yang were on the five-person team proposing a central stack for Beijing Library. Yang Yun and colleagues developed the design.');
  link('libraryBj', 'nianci', 'project', 'wu', '戴念慈和吴良镛参与五人合作的北京图书馆新馆「书库居中」方案，后由杨芸等深化。', 'Dai and Wu were on the five-person team proposing a central stack for Beijing Library. Yang Yun and colleagues developed the design.');
  link('libraryBj', 'nianci', 'project', 'zhangBo', '戴念慈和张镈参与五人合作的北京图书馆新馆「书库居中」方案，后由杨芸等深化。', 'Dai and Zhang were on the five-person team proposing a central stack for Beijing Library. Yang Yun and colleagues developed the design.');
  link('libraryBj', 'nianci', 'project', 'huangYq', '戴念慈和黄远强参与五人合作的北京图书馆新馆「书库居中」方案，后由杨芸等深化。', 'Dai and Huang were on the five-person team proposing a central stack for Beijing Library. Yang Yun and colleagues developed the design.');
  link('yangCareer', 'liang', 'teacher', 'hongxun', '杨鸿勋是梁思成的学生，毕业后又成为他在中国科学院的助手。', 'Yang studied with Liang and later assisted him at the Chinese Academy of Sciences.');
  link('mengASC', 'yang', 'teacher', 'jianmin', '杨廷宝与齐康同为孟建民硕士阶段的导师。', 'Yang and Qi jointly supervised Meng’s master’s studies.');
  link('mengASC', 'qiK', 'teacher', 'jianmin', '齐康指导孟建民的硕士与博士研究。', 'Qi supervised Meng’s graduate work at both master’s and doctoral levels.');
  link('mengASC', 'qiK', 'project', 'jianmin', '齐康与孟建民合作设计南京梅园新村纪念馆和淮安周恩来纪念馆。', 'Qi and Meng collaborated on the Meiyuan Xincun and Zhou Enlai memorial halls.');
  link('qiCareer', 'yang', 'teacher', 'qiK', '齐康在访谈中回忆了老师杨廷宝对设计工作的指导。', 'Qi recalled the guidance he received from his teacher Yang.');
  link('qiCareer', 'yang', 'project', 'qiK', '1976 年，齐康和杨廷宝在北京共同参与毛主席纪念堂方案设计。', 'Qi and Yang worked together in Beijing on a proposal for the Chairman Mao Memorial Hall in 1976.');
  link('wuSaarinen', 'eero', 'project', 'wu', '吴良镛回忆，自己与埃罗·沙里宁参与通用汽车公司大楼设计，两人常在晚上讨论草图。', 'Wu recalled designing a General Motors building with Eero Saarinen and discussing sketches in the evenings.');
  link('zhangBu', 'zhangJY', 'founders', 'bu', '张继元与卜骁骏共同创办时境建筑。', 'Zhang and Bu co-founded Atelier Alter Architects.');
  link('huMentor', 'tang', 'mentor', 'huZ', '胡铮称汤桦是自己刚从业时的职业导师。', 'Hu credits Tang as his mentor at the start of his career.');
  link('tangOral', 'chenSM', 'office', 'tang', '汤桦回忆，自己早年在陈世民主持的华艺参与奈良项目。', 'Tang recalled working on the Nara proposal at Huayi under Chen.');

  // Reference projects for teachers, collaborators and multi-phase works.
  person('richardson', 723234, '亨利·霍布森·理查森', 'Henry Hobson Richardson', 'H. H. Richardson');
  person('white', 572735, '斯坦福·怀特', 'Stanford White', '麦金米德怀特 McKim Mead White');
  person('mead', 362550, '威廉·卢瑟福·米德', 'William Rutherford Mead', 'William R. Mead 麦金米德怀特 McKim Mead White');
  person('roche', 332610, '凯文·罗奇', 'Kevin Roche', '凯文·洛奇 KRJDA');
  person('dinkeloo', 55218512, '约翰·丁克卢', 'John Dinkeloo', 'John Gerard Dinkeloo KRJDA');
  source('trinityHome', '波士顿三一堂 · 历史', 'Trinity Church Boston · History',
    'https://trinitychurchboston.org/about-trinity/');
  source('trinityBoston', '波士顿三一堂 · 艺术与建筑', 'Trinity Church Boston · Art and architecture',
    'https://trinitychurchboston.org/art-and-architecture/');
  source('whiteNYC', '纽约市公园局 · 华盛顿广场拱门', 'NYC Parks · Washington Square Arch',
    'https://nycgovparks.org/parks/washington-square-park/pressrelease/21317');
  source('redtopSAH', '建筑史学会 · 豪威尔斯住宅', 'SAH Archipedia · William Dean Howells House',
    'https://sah-archipedia.org/buildings/MA-01-BL4');
  source('meadAmherst', '阿默斯特学院 · 米德档案', 'Amherst College · William Rutherford Mead papers',
    'https://archivesspace.amherst.edu/repositories/2/resources/53');
  source('seagramPark', '摩天大楼博物馆 · 公园大道', 'The Skyscraper Museum · Park Avenue',
    'https://www.skyscraper.org/the-invention-of-park-avenue/second-era/');
  source('gmCenter', '美国国家公园管理局 · 通用汽车技术中心，第 4–5 页', 'National Park Service · GM Technical Center, pp. 4–5',
    'https://irma.nps.gov/DataStore/FileSource/Get/2314878?filename=General_Motors_Tech_Center_NHL_SecFinal_2014-08-25.pdf#page=4');
  source('birkVenturi', '密歇根现代建筑档案 · 比尔克茨', 'Michigan Modern · Gunnar Birkerts',
    'https://www.michiganmodern.org/modern-designers/gunnar-birkerts/');
  source('mckimCareer', '美国国家公园管理局 · 查尔斯·麦金', 'National Park Service · Charles Follen McKim',
    'https://www.nps.gov/people/charles-follen-mckim.htm');
  source('richardsonWhite', '美国国家公园管理局 · 斯坦福·怀特', 'National Park Service · Stanford White',
    'https://www.nps.gov/people/stanford-white.htm');
  source('rocheCareer', '普利兹克建筑奖 · 凯文·罗奇', 'Pritzker Prize · Kevin Roche',
    'https://www.pritzkerprize.com/laureates/1982');
  source('gravesEis', '艾森曼事务所 · 合作回顾', 'Eisenman Architects · By Other Means',
    'https://eisenmanarchitects.com/By-Other-Means');
  source('gravesTod', '村落保护协会 · 托德·威廉姆斯口述，第 3 页', 'Village Preservation · Tod Williams interview, p. 3',
    'https://media.villagepreservation.org/wp-content/uploads/2020/05/12162338/williams_transcript.pdf#page=3');
  source('gravesHouse', '迈克尔·格雷夫斯事务所 · 汉塞尔曼住宅', 'Michael Graves · Hanselmann House',
    'https://michaelgraves.com/legacy-project/hanselmann-house/');
  source('langhansEarly', '德国人物传记 · 老朗汉斯', 'Deutsche Biographie · Carl Gotthard Langhans',
    'https://www.deutsche-biographie.de/sfz48107.html');
  source('langhansYounger', '德国人物传记 · 小朗汉斯', 'Deutsche Biographie · Carl Ferdinand Langhans',
    'https://www.deutsche-biographie.de/gnd119047365.html');
  source('fischerOffice', '卡尔斯鲁厄理工学院 · 费舍尔档案', 'Karlsruhe Institute of Technology · Theodor Fischer',
    'https://www.saai.kit.edu/bestand/theodor-fischer.php');
  source('merzInfluence', '《每日镜报》· H. G. 梅尔茨访谈', 'Der Tagesspiegel · HG Merz interview',
    'https://www.tagesspiegel.de/kultur/form-muss-dienen-1319812.html');
  source('kaijiPractice', '张永和访谈 · 暑假里的阴影练习', 'Yung Ho Chang · A summer exercise in shadows',
    'https://www.sohu.com/a/487722742_121119353');
  source('kaijiInfluence', '东南大学 · 张永和访谈', 'Southeast University · Interview with Yung Ho Chang',
    'https://www.seu.edu.cn/2009/0116/c124a49536/page.htm');
  source('qiCao', 'HKS · 曹斌访谈', 'HKS · Interview with Cao Bin',
    'https://www.jzda001.com/index/index/details?id=4936&type=1');
  source('szuteachers', '深圳大学 · 建筑概论课程', 'Shenzhen University · Introduction to Architecture',
    'https://saup.szu.edu.cn/info/1017/1855.htm');
  source('yeCenter', '中国建科 · 叶水清的职务', 'China Construction Technology Consulting · Ye Shuiqing',
    'https://www.cctc.cn/xwzx/qydt/2023/84469.shtml');
  source('yeCADG', '本土设计研究中心 · 机构介绍', 'CADG Local Design Research Center · About',
    'https://cuikaistudio.cadg.com.cn/about/');
  source('wangJin', '郭肇立整理 · 王大闳年表（转载）', 'Wang Da-hong chronology, compiled by Kuo Chao-li (reprint)',
    'https://hcpeople.blogspot.com/2018/06/1917-2018.html');
  source('isabelMacba', '巴塞罗那当代艺术博物馆 · 伊莎贝尔·巴克斯访谈', 'Ràdio Web MACBA · Isabel Bachs interview',
    'https://rwm.macba.cat/en/podcasts/sonia-153-isabel-bachs-2/');
  source('gilOffice', '美国建筑师学会纽约分会 · 吉尔马丁，第 3 页', 'AIA New York · Benjamin Gilmartin, p. 3',
    'https://www.aiany.org/wp-content/uploads/2024/12/2024_1219_AIANY-Board-Inaugural-Press-Release_FINAL.pdf#page=3');

  person('photiadis', 113517145, '迈克尔·福蒂亚迪斯', 'Michael Photiadis', 'Michalis Fotiadis 米哈利斯·福蒂亚迪斯');
  person('rutten', null, '乔尔·鲁滕', 'Joel Rutten');
  person('freelon', 7183567, '菲尔·弗里隆', 'Phil Freelon', 'Philip Freelon 菲利普·弗里隆');
  person('hamiltonSmith', 105751863, '汉密尔顿·史密斯', 'Hamilton P. Smith', 'Hamilton Smith');
  person('knobelsdorff', 65901, '格奥尔格·温策斯劳斯·冯·克诺伯斯多夫', 'Georg Wenzeslaus von Knobelsdorff', '克诺贝尔斯多夫');
  person('langhansG', 313181, '卡尔·戈特哈德·朗汉斯', 'Carl Gotthard Langhans', '郎汉斯');
  person('langhansF', 64434, '卡尔·费迪南德·朗汉斯', 'Carl Ferdinand Langhans', '郎汉斯');
  person('fuerstenau', null, '爱德华·菲尔斯滕瑙', 'Eduard Fürstenau', 'Eduard Fuerstenau');
  person('meffert', null, '埃里希·梅费特', 'Erich Meffert');
  person('merz', 1563610, 'H. G. 梅尔茨', 'HG Merz', 'H. G. Merz');
  person('wallot', 77357, '保罗·瓦洛特', 'Paul Wallot');
  person('baumgarten', 99324, '保罗·鲍姆加滕', 'Paul Baumgarten', 'Paul G. R. Baumgarten 1900–1984');
  person('caldwell', 1647188, '阿尔弗雷德·考德威尔', 'Alfred Caldwell');
  person('kiley', 355946, '丹·凯利', 'Dan Kiley', 'Daniel Urban Kiley');
  person('fieger', 1037770, '卡尔·菲格尔', 'Carl Fieger');
  person('neufert', 66726, '恩斯特·诺伊费特', 'Ernst Neufert', '诺伊弗特 诺伊费尔特');
  person('ottens', null, '奥托·迈耶-奥滕斯', 'Otto Meyer-Ottens');
  person('sturtzkopf', null, '贝恩哈德·施图茨科普夫', 'Bernhard Sturtzkopf');
  person('fischerT', 61259, '特奥多尔·费舍尔', 'Theodor Fischer', '西奥多·费舍尔');
  person('veneris', null, '埃利亚斯·维内里斯', 'Elias Veneris', 'Ilias Veneris');
  person('gigantes', 124867282, '埃莱妮·吉甘特斯', 'Eleni Gigantes', 'Eleni Tsigantes');
  person('pilafian', 117048655, '苏伦·皮拉菲安', 'Suren Pilafian');
  person('birkerts', 1554720, '贡纳尔·比尔克茨', 'Gunnar Birkerts', 'Gunnars Birkerts');
  person('graves', 314636, '迈克尔·格雷夫斯', 'Michael Graves', '迈克尔·格雷夫兹');
  source('umedaOsaka', '大阪市 · 梅田蓝天大厦', 'City of Osaka · Umeda Sky Building',
    'https://www.city.osaka.lg.jp/toshiseibi/page/0000643953.html');
  source('edoMuseum', '钱高组 · 江户东京博物馆', 'Zenitaka · Edo-Tokyo Museum',
    'https://www.zenitaka.co.jp/english/works/achievements/02-49.html');
  source('edoFacts', '江户东京博物馆 · 设施概要', 'Edo-Tokyo Museum · Facility outline',
    'https://edo-tokyo-museum.or.jp/about/facilities/');
  source('wallHouseNL', '格罗宁根博物馆 · 墙宅二号', 'Groninger Museum · Wall House 2',
    'https://www.groningermuseum.nl/wall-house-2');
  source('byeHouse', '加拿大建筑中心 · 海杜克档案，墙宅二号', 'Canadian Centre for Architecture · John Hejduk fonds, Wall House 2',
    'https://www.cca.qc.ca/en/archives/381969/fonds-john-hejduk/403639/professional-work/407143/wall-house/407385/wall-house-2-bye-house');
  source('berlinStelae', '欧洲被害犹太人纪念碑基金会 · 碑林', 'Foundation Memorial to the Murdered Jews of Europe · Field of Stelae',
    'https://www.stiftung-denkmal.de/en/memorials/memorial-to-the-murdered-jews-of-europe/');
  source('acropolisTime', '卫城博物馆 · 建馆史', 'Acropolis Museum · Museum history',
    'https://www.theacropolismuseum.gr/en/museum-history');
  source('acropolisBuilding', '卫城博物馆 · 设计团队', 'Acropolis Museum · Building and design team',
    'https://www.theacropolismuseum.gr/en/museum-building');
  source('serralvesMuseum', '塞拉尔维斯基金会 · 美术馆建筑', 'Serralves Foundation · Museum architecture',
    'https://www.serralves.pt/en/institucional-serralves/museu_4_visitar/');
  source('serp2005', '蛇形画廊 · 2005 年展亭', 'Serpentine Galleries · Serpentine Gallery Pavilion 2005',
    'https://www.serpentinegalleries.org/whats-on/serpentine-gallery-pavilion-2005-alvaro-siza-and-eduardo-souto-de-moura-cecil-balmond-0/');
  source('fallingHistory', '流水别墅 · 设计与施工年表', 'Fallingwater · Facts and dates',
    'https://fallingwater.org/media-resources/fallingwater-facts/');
  source('charnleyHome', '查恩利故居博物馆 · 住宅历史', 'Charnley–Persky House Museum · History',
    'https://charnleyperskyhouse.org/about/');
  source('charnleyFLW', '弗兰克·劳埃德·赖特基金会 · 查恩利宅', 'Frank Lloyd Wright Foundation · Charnley–Persky House Museum',
    'https://franklloydwright.org/site/charnley-persky-house-museum/');
  source('helsinkiStation', '赫尔辛基中央车站 · 历史', 'Helsinki Central Railway Station · History',
    'https://paarautatieasema.fi/en/info/history');
  source('nmaahcLead', 'Perkins&Will · 非裔美国人历史与文化博物馆十周年', 'Perkins&Will · NMAAHC at ten',
    'https://perkinswill.com/celebrating-nmaahcs-ten-year-anniversary/');
  source('dundeeOpen', 'V&A 邓迪 · 建成与开放', 'V&A Dundee · Kengo Kuma visits the completed museum',
    'https://www.vam.ac.uk/dundee/info/kengo-kuma-visits-completed-museum');
  source('dundeeKuma', '隈研吾建筑都市设计事务所 · V&A 邓迪', 'Kengo Kuma and Associates · V&A Dundee',
    'https://kkaa.co.jp/project/va-dundee/?language=en');
  source('pauChurch', '法国文化部 · 波城圣伯多禄教堂', 'Ministère de la Culture · Église Saint-Pierre de Pau',
    'https://pop.culture.gouv.fr/notice/merimee/PA64000120');
  source('breuerWhitney', '惠特尼美术馆 · 布鲁尔馆舍', 'Whitney Museum of American Art · The Breuer Building',
    'https://whitney.org/about/breuer-building');
  source('tokyoArts', '东京艺术剧场 · 建设沿革', 'Tokyo Metropolitan Theatre · Development history',
    'https://www.geigeki.jp/about/development_history/');
  source('reichstagYears', '德国联邦议院 · 建筑年表', 'Deutscher Bundestag · Reichstag chronology',
    'https://www.bundestag.de/besuche/architektur/reichstag/geschichte/verlauf-246958');
  source('reichstagPaul', '德国联邦议院 · 保罗·鲍姆加滕', 'Deutscher Bundestag · Paul Baumgarten',
    'https://www.bundestag.de/besuche/architektur/reichstag/architektur/architekten/baumgarten-246948');
  source('bundestagDome', '德国联邦议院 · 1999 年国会大厦交接', 'Deutscher Bundestag · Handover of the Reichstag, 1999',
    'https://www.bundestag.de/dokumente/textarchiv/1999-04-19-reichstag-631994');
  source('operPast', '柏林国立歌剧院 · 院史', 'Staatsoper Unter den Linden · History',
    'https://www.staatsoper-berlin.de/en/staatsoper/unter-den-linden/history/');
  source('operListed', '柏林文保档案 · 国立歌剧院', 'Landesdenkmalamt Berlin · Staatsoper Unter den Linden',
    'https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr=09095952');
  source('operParliament', '柏林议会 · 歌剧院修缮档案，第 26–27 页', 'Berlin House of Representatives · Opera archive, pp. 26–27',
    'https://www.parlament-berlin.de/ados/16/Kult/vorgang/k16-0138-v.Anlage.pdf#page=27');
  source('operRebuild', '柏林国立歌剧院 · 重建与修缮', 'Staatsoper Unter den Linden · Reconstruction and renovation',
    'https://www.staatsoper-berlin.de/de/staatsoper/unter-den-linden/sanierung/');
  source('philBerlin', '柏林爱乐乐团 · 爱乐厅', 'Berliner Philharmoniker · Philharmonie Berlin',
    'https://www.berliner-philharmoniker.de/en/about-us/philharmonie/');
  source('haeringHaus', '巴登-符腾堡文物基金会 · 雨果·黑林', 'Denkmalstiftung Baden-Württemberg · Hugo Häring',
    'https://denkmalstiftung-baden-wuerttemberg.de/wissen/baumeister/g-i-baumeister/hugo-haering-1882-1958/');
  source('zedekYear', '底特律历史学会 · 沙阿雷·泽德克会堂', 'Detroit Historical Society · Congregation Shaarey Zedek',
    'https://www.detroithistorical.org/learn/online-research/encyclopedia-of-detroit/congregation-shaarey-zedek');
  source('goodmanHouse', '密歇根现代建筑档案 · 沙阿雷·泽德克会堂', 'Michigan Modern · Congregation Shaarey Zedek Synagogue',
    'https://www.michiganmodern.org/modern-buildings/congregation-shaarey-zedek-synagogue/');
  source('morumbiYears', '圣保罗足球俱乐部 · 体育场落成纪事', 'São Paulo FC · Stadium completion',
    'https://www.saopaulofc.net/a-conclusao-do-estadio-do-morumbis/');
  source('morumbiTeam', '圣保罗足球俱乐部 · 体育场竞赛与团队', 'São Paulo FC · Stadium competition and team',
    'https://www.saopaulofc.net/o-clube/historia/morumbis/');
  source('lafayettePark', '底特律历史学会 · 拉斐特公园住区', 'Detroit Historical Society · Lafayette Park',
    'https://www.detroithistorical.org/learn/online-research/encyclopedia-of-detroit/mies-van-der-rohe-residential-district-lafayette-park');
  source('lafayetteTriplet', '密歇根现代建筑档案 · 拉斐特公园住区，第 2 页', 'Michigan Modern · Lafayette Park, p. 2',
    'https://www.michiganmodern.org/wp-content/uploads/2023/04/mm_det-laf-elm_final.pdf#page=2');
  source('sunBuild', '中山陵园管理局 · 中山陵景区', 'Sun Yat-sen Mausoleum Administration · Construction phases',
    'https://zschina.nanjing.gov.cn/fjms/jqjd/zsljq/');
  source('sunDesign', '中山陵园管理局 · 中山陵设计', 'Sun Yat-sen Mausoleum Administration · Design selection',
    'https://zschina.nanjing.gov.cn/lyzx/202411/t20241121_5015757.html');
  source('gateArchSite', '美国国家公园管理局 · 纪念地景观', 'National Park Service · National Expansion Memorial landscape',
    'https://www.nps.gov/articles/national-expansion-memorial-landscape-450006.htm');
  source('gateArch', '美国国家公园管理局 · 圣路易斯拱门', 'National Park Service · Gateway Arch history',
    'https://www.nps.gov/jeff/learn/historyculture/index.htm');
  source('dessauBuilding', '德绍包豪斯基金会 · 包豪斯校舍', 'Bauhaus Dessau Foundation · Bauhaus Building',
    'https://bauhaus-dessau.de/en/venues/bauhaus-building/');
  source('pfullingen', '普富林根市 · 普富林根会堂', 'Stadt Pfullingen · Pfullinger Hallen',
    'https://www.pfullingen.de/adresse/Pfullinger-Hallen-address2902');
  source('wiesbadenMuseum', '威斯巴登博物馆 · 建馆史', 'Museum Wiesbaden · History',
    'https://museum-wiesbaden.de/geschichte');
  source('chalkVilla', '帕纳约蒂斯·察科普洛斯 · OMA 在希腊的项目，第 533 页与注 17', 'Panayotis Tsakopoulos · OMA projects in Greece, p. 533 and n. 17',
    'https://www.researchgate.net/publication/400299458_Architecture_in_Neverland_OMA_projects_in_Greece_1980-1987');
  source('diaReopen', '底特律美术馆 · 馆长回顾', 'Detroit Institute of Arts · Director’s letter',
    'https://dia.org/about/blog/director-december-2019');
  source('diaCret', '底特律美术馆 · 建筑沿革', 'Detroit Institute of Arts · Museum history',
    'https://dia.org/about');
  source('diaCourt', '底特律美术馆馆刊 · 第 38 卷第 3 期，第 45 页', 'Bulletin of the Detroit Institute of Arts · 38(3), p. 45',
    'https://www.jstor.org/stable/41505760');
  source('diaWings', '底特律美术馆 · 建筑简表', 'Detroit Institute of Arts · Fact sheet',
    'https://dia.org/about/media-room/fact-sheet');
  source('diaGraves', '迈克尔·格雷夫斯事务所 · 底特律美术馆', 'Michael Graves · The Detroit Institute of Arts',
    'https://michaelgraves.com/project/the-detroit-institute-of-arts/');
  source('patrasGigantes', '帕特雷大学 · 吉甘特斯与曾格里斯', 'University of Patras · Gigantes and Zenghelis',
    'https://www.arch.upatras.gr/en/node/5523');
  work(1151808, 'umedaOsaka', 1993, east, '梅田蓝天大厦', 'Umeda Sky Building', '大阪', 'Osaka', 'hara');
  phase('hara', '与 Atelier Φ 共同设计 · 1993 年建成', 'Designed with Atelier Φ · completed 1993');
  work(1191042, 'edoMuseum', 1992, east, '江户东京博物馆', 'Edo-Tokyo Museum', '东京', 'Tokyo', 'kikutake');
  phase('kikutake', '菊竹清训建筑设计事务所 · 1992 年竣工，1993 年开馆', 'Kikutake Architects · completed 1992, opened 1993', 'edoFacts', 1993);
  work(17514866, 'wallHouseNL', 2001, eu, '墙宅二号（拜伊住宅）', 'Wall House II (Bye House)', '格罗宁根', 'Groningen', 'hejduk');
  phase('hejduk', '美国原方案 · 海杜克去世后在格罗宁根建成', 'Original US design · realised posthumously in Groningen', 'byeHouse');
  work(160700, 'berlinStelae', 2005, eu, '欧洲被害犹太人纪念碑', 'Memorial to the Murdered Jews of Europe', '柏林', 'Berlin', 'eisenman');
  phase('eisenman', '地面碑林设计 · 2005 年揭幕', 'Field of Stelae · inaugurated 2005');
  work(421084, 'acropolisTime', 2009, eu, '卫城博物馆', 'Acropolis Museum', '雅典', 'Athens', 'tschumi', 'photiadis', 'rutten');
  phase('tschumi', '主创建筑师 · 2009 年开馆', 'Architect and lead designer · opened 2009', 'acropolisBuilding');
  phase('photiadis', '合作建筑师 · 雅典', 'Associate architect · Athens', 'acropolisBuilding');
  phase('rutten', '项目建筑师 · 伯纳德·屈米建筑事务所', 'Project architect · Bernard Tschumi Architects', 'acropolisBuilding');
  work(1954380, 'serralvesMuseum', 1999, eu, '塞拉尔维斯当代艺术博物馆', 'Serralves Museum of Contemporary Art', '波尔图', 'Porto', 'siza');
  phase('siza', '原馆设计 · 1991 年启动，1999 年开馆', 'Original museum · design began 1991, opened 1999');
  work(117048894, 'serp2005', 2005, eu, '蛇形画廊展亭 · 2005', 'Serpentine Gallery Pavilion 2005', '伦敦', 'London', 'siza', 'moura', 'balmond');
  phase('siza', '与德·莫拉共同设计', 'Co-design with Souto de Moura');
  phase('moura', '与西扎共同设计', 'Co-design with Siza');
  phase('balmond', '设计协作 · 奥雅纳', 'Design collaboration · Arup');
  work(463179, 'fallingHistory', 1938, us, '流水别墅（落水山庄）', 'Fallingwater', '米尔伦', 'Mill Run', 'wright');
  phase('wright', '1935 年设计 · 主宅 1938 年落成，客宅 1939 年建成', 'Designed 1935 · main house completed 1938, guest house 1939', null, 1935);
  work(6131262, 'charnleyHome', 1892, us, '詹姆斯·查恩利宅', 'James Charnley House (Charnley–Persky House)', '芝加哥', 'Chicago', 'sullivan', 'wright');
  phase('sullivan', '1891 年受托 · 1892 年建成', 'Commissioned 1891 · completed 1892');
  phase('wright', '首席绘图员，参与设计 · 具体分工有争议', 'Chief draftsman and design contributor · exact scope debated', 'charnleyFLW');
  work(1044613, 'helsinkiStation', 1919, eu, '赫尔辛基中央车站', 'Helsinki Central Railway Station', '赫尔辛基', 'Helsinki', 'eliel');
  phase('eliel', '主站房设计 · 1919 年启用，部分工程仍在继续', 'Station building · inaugurated in 1919 before all work was complete');
  work(3073495, 'nmaahcLead', 2016, us, '美国国家非裔美国人历史与文化博物馆', 'National Museum of African American History and Culture', '华盛顿特区', 'Washington, DC', 'adjaye', 'freelon');
  phase('adjaye', '联合团队主创设计师 · 2016 年开馆', 'Lead designer · Freelon Adjaye Bond / SmithGroup');
  phase('freelon', '主责建筑师 · 统筹各阶段团队工作', 'Lead architect · coordinated the team across all phases');
  work(43674688, 'dundeeOpen', 2018, eu, 'V&A 邓迪设计博物馆', 'V&A Dundee', '邓迪', 'Dundee', 'kuma');
  phase('kuma', '隈研吾建筑都市设计事务所 · 2018 年建成', 'Kengo Kuma and Associates · completed 2018', 'dundeeKuma');
  work(60391322, 'pauChurch', 1970, eu, '波城圣伯多禄教堂', 'Église Saint-Pierre de Pau', '波城', 'Pau', 'remondet');
  phase('remondet', '教堂建筑设计 · 1969–1970 年建造', 'Church design · built 1969–1970');
  work(105724647, 'breuerWhitney', 1966, us, '惠特尼美术馆原馆（布鲁尔大楼）', 'The Breuer Building (945 Madison Avenue)', '纽约', 'New York', 'breuer', 'hamiltonSmith');
  phase('breuer', '原美术馆设计 · 1966 年建成', 'Original Whitney Museum building · completed 1966');
  phase('hamiltonSmith', '与布鲁尔合作设计', 'Design collaboration with Breuer');
  work(1956181, 'tokyoArts', 1990, east, '东京艺术剧场', 'Tokyo Metropolitan Theatre', '东京', 'Tokyo', 'ashihara');
  phase('ashihara', '1985 年基本设计，1986 年实施设计 · 1990 年开馆', 'Preliminary design 1985, detailed design 1986 · opened 1990', null, 1985);
  work(151897, 'reichstagYears', 1894, eu, '德国国会大厦', 'Reichstag', '柏林', 'Berlin', 'wallot', 'fischerT', 'baumgarten', 'foster');
  phase('wallot', '初建与原穹顶 · 1884–1894', 'Original building and dome · 1884–1894', null, 1894);
  phase('fischerT', '瓦洛特的国会大厦项目办公室 · 1886–1889', 'Wallot’s project office for the Reichstag · 1886–1889', 'fischerOffice', 1889);
  phase('baumgarten', '战后重建 · 1961–1973', 'Postwar reconstruction · 1961–1973', 'reichstagPaul', 1973);
  phase('foster', '议事厅改建与玻璃穹顶 · 1999 年移交', 'New debating chamber and glass dome · handed over 1999', 'bundestagDome', 1999);
  work(312576, 'operPast', 1742, eu, '柏林国立歌剧院', 'Staatsoper Unter den Linden (Berlin State Opera)', '柏林', 'Berlin', 'knobelsdorff', 'langhansG', 'langhansF', 'fuerstenau', 'meffert', 'paulick', 'merz');
  phase('knobelsdorff', '歌剧院初建 · 1742 年首演', 'Original opera house · first performance 1742', 'operPast', 1742);
  phase('langhansG', '内部改造 · 1787', 'Interior remodelling · 1787', 'operListed', 1787);
  phase('langhansF', '火灾后重建，保留外观 · 1843–1844', 'Rebuilt after a fire, preserving the exterior · 1843–1844', 'operListed', 1844);
  phase('fuerstenau', '舞台扩建 · 1926–1928', 'Stage extension · 1926–1928', 'operParliament', 1928);
  phase('meffert', '战时修复 · 1941–1942', 'Wartime reconstruction · 1941–1942', 'operParliament', 1942);
  phase('paulick', '主持战后重建与观众厅设计 · 1955 年重开', 'Postwar reconstruction and auditorium design · reopened 1955', 'operRebuild', 1955);
  phase('merz', '保护修缮与声学改造 · 2010–2017', 'Conservation and acoustic improvements · 2010–2017', 'operRebuild', 2017);
  work(32653910, 'philBerlin', 1963, eu, '柏林爱乐厅', 'Philharmonie Berlin', '柏林', 'Berlin', 'scharoun');
  phase('scharoun', '主音乐厅设计 · 1963 年开幕', 'Main concert hall · opened 1963');
  work(67704915, 'haeringHaus', 1950, eu, '比伯拉赫黑林住宅', 'Hugo-Häring-Haus', '比伯拉赫', 'Biberach an der Riß', 'haering');
  phase('haering', '1950 年为施密茨家族设计的两宅之一', 'One of two houses designed for the Schmitz family in 1950');
  work(5160670, 'zedekYear', 1963, us, '沙阿雷·泽德克犹太会堂', 'Congregation Shaarey Zedek Synagogue', '绍斯菲尔德', 'Southfield', 'goodman');
  phase('goodman', '整体设计 · Albert Kahn Associates 负责施工图及工程，1963 年奉献典礼', 'Overall design. Albert Kahn Associates handled drawings and engineering · dedicated 1963', 'goodmanHouse');
  work(821761, 'morumbiYears', 1960, latin, '莫伦比体育场', 'Morumbi Stadium', '圣保罗', 'São Paulo', 'artigas');
  phase('artigas', '团队方案中选 · 1960 年部分开放，1970 年全面落成', 'Winning team design · opened in part in 1960, completed in 1970', 'morumbiTeam', 1970);
  work('lafayette-park-detroit', 'lafayettePark', 1956, us, '拉斐特公园住区', 'Lafayette Park, Detroit', '底特律', 'Detroit', 'hilberseimer', 'mies', 'caldwell');
  phase('hilberseimer', '城市规划 · 1956 年开工', 'Urban planning · construction started 1956', 'lafayetteTriplet');
  phase('mies', '住区建筑设计', 'Residential architecture', 'lafayetteTriplet');
  phase('caldwell', '景观设计', 'Landscape architecture', 'lafayetteTriplet');
  work(1338405, 'sunBuild', 1929, east, '中山陵', 'Sun Yat-sen Mausoleum', '南京', 'Nanjing', 'luYanzhi');
  phase('luYanzhi', '1925 年设计中选，负责详图和监理 · 1929 年主体竣工，1931 年全期完成', 'Winning design in 1925, drawings and supervision · main works completed 1929, full complex 1931', 'sunDesign', 1925);
  work(2027162, 'gateArchSite', 1965, us, '圣路易斯大拱门', 'Gateway Arch', '圣路易斯', 'St. Louis', 'eero', 'kiley', 'roche', 'dinkeloo');
  phase('eero', '拱门设计 · 1948 年方案中选，1965 年建成', 'Arch design · competition won in 1948, completed in 1965', 'gateArch', 1948);
  phase('kiley', '纪念地景观设计 · 1948 年中选方案', 'Memorial grounds · landscape architect on the 1948 winning team', null, 1948);
  phase('roche', '沙里宁去世后与丁克卢共同完成项目', 'Completed the project with Dinkeloo after Saarinen’s death', 'rocheCareer', 1965);
  phase('dinkeloo', '沙里宁去世后与罗奇共同完成项目', 'Completed the project with Roche after Saarinen’s death', 'rocheCareer', 1965);
  work(516770, 'dessauBuilding', 1926, eu, '德绍包豪斯校舍', 'Bauhaus Building, Dessau', '德绍', 'Dessau', 'gropius', 'fieger', 'neufert', 'ottens', 'sturtzkopf', 'breuer');
  phase('gropius', '由私人事务所主持设计与实施 · 1926 年开幕', 'Design and execution led by his private office · opened 1926');
  phase('fieger', '格罗皮乌斯事务所主要成员', 'Key contributor in Gropius’s office');
  phase('neufert', '格罗皮乌斯事务所主要成员', 'Key contributor in Gropius’s office');
  phase('ottens', '格罗皮乌斯事务所主要成员', 'Key contributor in Gropius’s office');
  phase('sturtzkopf', '格罗皮乌斯事务所主要成员', 'Key contributor in Gropius’s office');
  phase('breuer', '礼堂、餐厅等空间的钢管家具', 'Tubular steel furniture for the auditorium, dining room and other spaces');
  work(61743247, 'pfullingen', 1907, eu, '普富林根会堂', 'Pfullinger Hallen', '普富林根', 'Pfullingen', 'fischerT');
  phase('fischerT', '会堂设计 · 1907 年建成', 'Hall design · completed 1907');
  work(128215538, 'wiesbadenMuseum', 1915, eu, '威斯巴登博物馆', 'Museum Wiesbaden', '威斯巴登', 'Wiesbaden', 'fischerT');
  phase('fischerT', '新馆设计 · 1913–1915 年建造', 'New museum building · built 1913–1915');
  work(141203756, 'chalkVilla', 1984, eu, '查尔基亚迪斯别墅', 'Villa Chalkiadis (Chalkiades)', '米蒂利尼', 'Mytilene', 'elia', 'veneris', 'gigantes');
  phase('elia', '与维内里斯共同设计 · 1978–1984', 'Co-design with Veneris · 1978–1984');
  phase('veneris', '与曾格里斯共同设计 · 1978–1984', 'Co-design with Zenghelis · 1978–1984');
  phase('gigantes', '设计协作 · 1978–1984 年方案', 'Design collaboration · 1978–1984 scheme');
  work(1201549, 'diaReopen', 1927, us, '底特律美术馆', 'Detroit Institute of Arts', '底特律', 'Detroit', 'cret', 'pilafian', 'birkerts', 'graves');
  phase('cret', '伍德沃德大道主楼设计 · 1927 年迁入', 'Original Woodward Avenue building · occupied in 1927', 'diaCret', 1927);
  phase('pilafian', '里维拉庭院地坪和喷泉改造 · 1958', 'Rivera Court floor and fountain renovation · 1958', 'diaCourt', 1958);
  phase('birkerts', '南翼 1966 年，北翼 1971 年', 'South wing in 1966 and north wing in 1971', 'diaWings', 1971, 1966);
  phase('graves', '事务所负责改扩建 · 馆方 2007 年重开，事务所列 2008 年完工', 'Renovation and expansion · reopened 2007, firm lists completion in 2008', 'diaGraves', 2007);
  link('acropolisBuilding', 'tschumi', 'project', 'photiadis', '卫城博物馆由屈米主创，福蒂亚迪斯担任雅典合作建筑师。', 'Tschumi led the design of the Acropolis Museum with Photiadis as associate architect in Athens.');
  link('acropolisBuilding', 'tschumi', 'project', 'rutten', '在屈米团队里，鲁滕担任卫城博物馆的项目建筑师。', 'Rutten was project architect on Tschumi’s team for the Acropolis Museum.');
  link('serp2005', 'siza', 'project', 'moura', '西扎和德·莫拉共同设计了伦敦 2005 年的蛇形画廊展亭。', 'Siza and Souto de Moura co-designed the 2005 Serpentine Pavilion in London.');
  link('serp2005', 'moura', 'project', 'balmond', '德·莫拉和西扎与巴尔蒙德、奥雅纳合作完成 2005 年展亭。', 'Souto de Moura and Siza worked with Balmond and Arup on the 2005 pavilion.');
  link('serp2005', 'siza', 'project', 'balmond', '巴尔蒙德和奥雅纳参与了西扎与德·莫拉的 2005 年展亭。', 'Balmond and Arup collaborated with Siza and Souto de Moura on the 2005 pavilion.');
  link('charnleyFLW', 'sullivan', 'project', 'wright', '沙利文受托设计芝加哥的查恩利宅，赖特以首席绘图员身份参与。两人的具体分工仍有争议。', 'Sullivan received the Charnley House commission. Wright contributed as chief draftsman. Their exact shares remain debated.');
  link('nmaahcLead', 'freelon', 'project', 'adjaye', '在华盛顿的非裔美国人历史与文化博物馆，弗里隆统筹建筑团队，阿贾耶主持设计。', 'At the National Museum of African American History and Culture, Freelon led the architectural team and Adjaye led design.');
  link('breuerWhitney', 'breuer', 'project', 'hamiltonSmith', '布鲁尔与汉密尔顿·史密斯合作设计了纽约麦迪逊大道上的惠特尼美术馆原馆。', 'Breuer and Hamilton Smith designed the former Whitney Museum building on Madison Avenue together.');
  link('lafayetteTriplet', 'hilberseimer', 'project', 'mies', '在拉斐特公园住区，希尔伯斯埃默负责规划，密斯负责建筑。', 'Hilberseimer and Mies devised the plan for Lafayette Park, with Mies designing the buildings.');
  link('lafayettePark', 'mies', 'project', 'caldwell', '密斯与考德威尔合作，把拉斐特公园住区的住宅和景观组织在一起。', 'Mies and Caldwell worked together on the buildings and landscape of Lafayette Park.');
  link('lafayetteTriplet', 'hilberseimer', 'project', 'caldwell', '希尔伯斯埃默与景观建筑师考德威尔参与底特律拉斐特公园的总体布局。', 'Hilberseimer and landscape architect Caldwell helped shape the site plan for Lafayette Park in Detroit.');
  link('gateArchSite', 'eero', 'project', 'kiley', '沙里宁与凯利的圣路易斯方案在 1948 年中选，分别负责拱门与纪念地景观。', 'Saarinen designed the arch and Kiley the landscape for the winning 1948 proposal in St. Louis.');
  link('haeringHaus', 'fischerT', 'teacher', 'haering', '黑林在斯图加特师从费舍尔，1903 年通过建筑学国家考试。', 'Häring studied under Fischer in Stuttgart and passed his state examination in architecture in 1903.');
  link('dessauBuilding', 'gropius', 'office', 'fieger', '菲格尔是格罗皮乌斯私人事务所负责德绍包豪斯校舍的主要成员之一。', 'Fieger was a key member of Gropius’s private office on the Dessau Bauhaus building.');
  link('dessauBuilding', 'gropius', 'office', 'neufert', '诺伊费特在格罗皮乌斯事务所参与德绍包豪斯校舍的设计和实施。', 'Neufert worked with Gropius’s office on the design and construction of the Dessau Bauhaus.');
  link('dessauBuilding', 'gropius', 'office', 'ottens', '迈耶-奥滕斯在格罗皮乌斯事务所参与了德绍包豪斯校舍项目。', 'Meyer-Ottens was an associate in Gropius’s office on the Dessau Bauhaus project.');
  link('dessauBuilding', 'gropius', 'office', 'sturtzkopf', '施图茨科普夫是格罗皮乌斯事务所德绍包豪斯校舍项目组成员。', 'Sturtzkopf worked in Gropius’s office on the Dessau Bauhaus building.');
  link('chalkVilla', 'elia', 'teacher', 'veneris', '维内里斯在伦敦建筑联盟学院跟随曾格里斯学习，后来一起在希腊开展设计工作。', 'Veneris studied under Zenghelis at the Architectural Association in London before they worked together in Greece.');
  link('chalkVilla', 'elia', 'project', 'veneris', '米蒂利尼的查尔基亚迪斯别墅是曾格里斯与维内里斯在希腊共同设计的第一个项目。', 'Villa Chalkiadis in Mytilene was the first project Zenghelis and Veneris designed together in Greece.');
  link('chalkVilla', 'elia', 'project', 'gigantes', '吉甘特斯与曾格里斯、维内里斯合作设计查尔基亚迪斯别墅。', 'Gigantes worked with Zenghelis and Veneris on the design of Villa Chalkiadis.');
  link('chalkVilla', 'zaha', 'teacher', 'gigantes', '吉甘特斯在伦敦建筑联盟学院是扎哈·哈迪德的学生。', 'Gigantes studied under Zaha Hadid at the Architectural Association in London.');
  link('chalkVilla', 'rem', 'teacher', 'veneris', '维内里斯在建筑联盟学院第九设计组学习，导师是库哈斯和曾格里斯。', 'Veneris studied in Diploma Unit 9 at the Architectural Association with Koolhaas and Zenghelis.');
  link('patrasGigantes', 'elia', 'founders', 'gigantes', '1987 年，曾格里斯和吉甘特斯在雅典共同成立 Gigantes Zenghelis Architects。', 'Zenghelis and Gigantes founded Gigantes Zenghelis Architects in Athens in 1987.');

  // Offices, partnerships, instruction and later phases documented separately.
  work(901259, 'trinityHome', 1877, us, '波士顿三一堂', 'Trinity Church, Boston', '波士顿', 'Boston', 'richardson');
  phase('richardson', '科普利广场教堂设计 · 1877 年启用', 'Church at Copley Square · in use since 1877', 'trinityBoston');
  work(2550491, 'whiteNYC', 1895, us, '华盛顿广场拱门', 'Washington Square Arch', '纽约', 'New York', 'white');
  phase('white', '石拱门设计 · 1895 年举行落成典礼', 'Design of the stone arch · dedicated 1895');
  work(7306310, 'redtopSAH', 1878, us, '豪威尔斯住宅（红顶屋）', 'William Dean Howells House (Redtop)', '贝尔蒙特', 'Belmont, Massachusetts', 'mead', 'mckim');
  phase('mead', '阿默斯特学院藏米德住宅设计档案 · 1876–1878', 'Amherst College holds Mead’s designs for the house, 1876–1878', 'meadAmherst');
  phase('mckim', '建筑史学会将设计归于麦金及当时的事务所', 'SAH Archipedia identifies McKim and the firm of McKim, Mead and Bigelow');
  work(737484, 'seagramPark', 1958, us, '西格拉姆大厦', 'Seagram Building', '纽约', 'New York', 'mies', 'johnson');
  phase('mies', '建筑设计 · 1958 年建成', 'Building design · completed 1958');
  phase('johnson', '与密斯合作完成部分设计', 'Collaborated with Mies on elements of the design');
  work(5532055, 'gmCenter', 1956, us, '通用汽车技术中心', 'General Motors Technical Center', '沃伦', 'Warren, Michigan', 'eliel', 'eero', 'birkerts', 'roche', 'dinkeloo', 'venturi');
  phase('eliel', '主持首轮规划设计 · 1944–1945', 'Led initial planning and design · 1944–1945', null, 1945);
  phase('eero', '1949 年起主持主要阶段，1956 年启用', 'Led the main phase from 1949 · dedicated in 1956', null, 1949);
  phase('birkerts', '1951 年加入沙里宁事务所后参加设计', 'Joined Saarinen’s office in 1951 and worked on the project', 'birkVenturi', 1951);
  phase('roche', '沙里宁事务所项目团队', 'Saarinen project team', 'birkVenturi');
  phase('dinkeloo', '沙里宁事务所项目团队', 'Saarinen project team', 'birkVenturi');
  phase('venturi', '项目设计协作', 'Project collaborator', 'birkVenturi');
  link('mckimCareer', 'richardson', 'mentor', 'mckim', '麦金在甘布里尔与理查森事务所当绘图员，理查森是他的导师。', 'McKim worked as a draftsman at Gambrill and Richardson, where Richardson was his mentor.');
  link('richardsonWhite', 'richardson', 'office', 'white', '理查森着手设计波士顿三一堂时，怀特进入其事务所学习。', 'White trained in Richardson’s office as work began on Trinity Church in Boston.');
  link('mckimCareer', 'mckim', 'founders', 'white', '1879 年，麦金、米德和怀特合伙成立事务所。', 'McKim, Mead and White established their partnership in 1879.');
  link('mckimCareer', 'mckim', 'founders', 'mead', '麦金与米德在 1879 年和怀特成立三人合伙事务所。', 'McKim and Mead formed a three-way partnership with White in 1879.');
  link('mckimCareer', 'mead', 'founders', 'white', '米德与怀特是麦金、米德与怀特事务所的共同创办人。', 'Mead and White co-founded McKim, Mead and White.');
  link('seagramPark', 'mies', 'project', 'johnson', '在纽约西格拉姆大厦项目中，约翰逊与密斯合作完成了部分设计。', 'Johnson collaborated with Mies on elements of the Seagram Building in New York.');
  link('gmCenter', 'eliel', 'project', 'eero', '通用汽车技术中心早期由埃利尔主持。1949 年埃罗接手主要阶段，两人继续合作。', 'Eliel led early planning for the GM Technical Center. He and Eero worked together as Eero took the design lead in 1949.');
  link('rocheCareer', 'eero', 'office', 'roche', '罗奇在沙里宁事务所工作，1954 年起担任主要设计助手。', 'Roche became Eero Saarinen’s principal design associate in 1954.');
  link('rocheCareer', 'eero', 'office', 'dinkeloo', '丁克卢于 1951 年加入沙里宁事务所。', 'Dinkeloo joined the Saarinen office in 1951.');
  link('rocheCareer', 'roche', 'project', 'dinkeloo', '沙里宁去世后，罗奇和丁克卢共同完成了圣路易斯拱门等在建项目。', 'After Saarinen died, Roche and Dinkeloo completed ongoing projects including the Gateway Arch.');
  link('birkVenturi', 'eero', 'office', 'birkerts', '比尔克茨于 1951 年进入沙里宁事务所，参与通用汽车技术中心设计。', 'Birkerts joined Saarinen’s office in 1951 and worked on the General Motors Technical Center.');
  link('birkVenturi', 'birkerts', 'project', 'venturi', '比尔克茨与文丘里在通用汽车技术中心项目上共事。', 'Birkerts and Venturi worked together on the General Motors Technical Center.');
  link('gravesEis', 'graves', 'project', 'eisenman', '两人从 1963 年起在普林斯顿合作，研究了新泽西走廊线性城市和曼哈顿滨水区。', 'Graves and Eisenman began working together at Princeton in 1963. Their studies included the Jersey Corridor Linear City and Manhattan waterfront.');
  link('gravesTod', 'graves', 'teaching', 'meier', '托德·威廉姆斯回忆，格雷夫斯与迈耶在普林斯顿共同讲授过他早期的一门建筑课。', 'Tod Williams recalls that Graves and Meier co-taught one of his first architecture courses at Princeton.');
  link('gravesTod', 'graves', 'teacher', 'williams', '格雷夫斯教过威廉姆斯，后来又向他介绍在迈耶事务所工作的机会。', 'Graves taught Williams at Princeton and later told him about a job with Meier.');
  link('gravesTod', 'meier', 'teacher', 'williams', '威廉姆斯在普林斯顿学习建筑时上过迈耶的课。', 'Williams took an architecture course with Meier at Princeton.');
  link('gravesTod', 'meier', 'office', 'williams', '威廉姆斯在迈耶事务所工作了六年半，早期项目包括西贝斯艺术家住宅。', 'Williams worked in Meier’s office for six and a half years. His early assignments included Westbeth.');
  link('gravesHouse', 'corb', 'influence', 'graves', '格雷夫斯事务所将汉塞尔曼住宅的几何构成追溯到勒·柯布西耶的影响。', 'Graves’s practice traces the geometry of the Hanselmann House to the influence of Le Corbusier.');
  link('langhansEarly', 'palladio', 'influence', 'langhansG', '老朗汉斯设计柏林兽医学校的解剖讲堂时，外观借鉴了帕拉第奥的别墅。', 'The exterior of Langhans’s anatomy theatre for the Berlin veterinary school draws on Palladio’s villas.');
  link('langhansYounger', 'langhansG', 'teacher', 'langhansF', '小朗汉斯受过父亲的专业训练，并在 1800–1802 年参与了父亲设计的柏林剧院工程。', 'The younger Langhans trained with his father and took part in building the Berlin theatre designed by him in 1800–1802.');
  link('fischerOffice', 'wallot', 'office', 'fischerT', '19 世纪 80 年代后期，费舍尔在瓦洛特负责柏林国会大厦的项目办公室工作。', 'In the late 1880s Fischer worked in Wallot’s office on the Berlin Reichstag.');
  link('merzInfluence', 'mies', 'influence', 'merz', '梅尔茨在采访中把密斯列为榜样，特别提到结构和形式。', 'In an interview, Merz named Mies as a model for his approach to construction and form.');
  link('kaijiPractice', 'kaiji', 'influence', 'chang', '张永和回忆，学建筑时张开济让他画一间小屋，推算屋檐在墙面投下的阴影。', 'Yung Ho Chang recalls that Zhang Kaiji asked him to draw a small house and work out the shadow its eaves cast on the wall.', 'kaijiInfluence');
  link('qiCao', 'qiK', 'teacher', 'caoBin', '曹斌在导师齐康指导下参与梅园新村纪念馆设计，这也是他的硕士毕业课题。', 'Cao Bin worked on the Meiyuan Xincun Memorial Hall under his supervisor Qi Kang as part of his master’s work.');
  link('szuteachers', 'zhongDK', 'teaching', 'jianmin', '深圳大学在仲德崑推动的课程改革中开设《建筑概论》，他与孟建民同为该课导师。', 'Zhong Dekun helped introduce the architecture course at Shenzhen University. He and Meng Jianmin were among its tutors.');
  link('yeCenter', 'cuikai', 'office', 'yeshuiqing', '叶水清在崔愷主持的中国院本土设计研究中心担任主任建筑师。', 'Ye Shuiqing served as a principal architect at CADG’s Local Design Research Center, led by Cui Kai.', 'yeCADG');
  link('panSYS', 'wangDH', 'office', 'jinShi', '金石开在王大闳的事务所工作，参与台北国父纪念馆细部设计。', 'Jin Shikai worked in Wang Da-hong’s office on the detailing of the memorial hall in Taipei.', 'wangJin');
  link('panSYS', 'pan', 'project', 'jinShi', '潘有光带领国父纪念馆细部设计小组，金石开是小组成员。', 'Jin Shikai worked on Pan Youguang’s team developing details for the National Dr. Sun Yat-sen Memorial Hall.');
  link('mies', 'cirici', 'project', 'sola-morales', '西里西、索拉-莫拉莱斯和拉莫斯受托研究、设计和监督巴塞罗那德国馆重建。', 'Cirici, Solà-Morales and Ramos were commissioned to research, design and oversee the reconstruction of the Barcelona Pavilion.');
  link('mies', 'ramos-galino', 'project', 'cirici', '拉莫斯与西里西合作研究和复建 1929 年德国馆。', 'Ramos and Cirici worked together to research and reconstruct the 1929 German Pavilion.');
  link('mies', 'ramos-galino', 'project', 'sola-morales', '拉莫斯和索拉-莫拉莱斯共同负责德国馆重建的研究、设计和监理。', 'Ramos and Solà-Morales were on the team responsible for research, design and supervision of the pavilion reconstruction.');
  link('isabelMacba', 'bachs', 'project', 'ramos-galino', '巴克斯与拉莫斯同属巴塞罗那当代艺术博物馆的本地合作团队。', 'Bachs and Ramos were members of the local partnership on the MACBA project.', 'macba');
  link('isabelMacba', 'meier', 'project', 'bachs', '在巴塞罗那当代艺术博物馆项目上，迈耶的纽约事务所与巴克斯等本地建筑师组成合作团队。', 'Meier’s New York office formed a partnership with Bachs and other local architects to design MACBA.', 'macba');
  link('otto', 'otto', 'project', 'leonhardt', '奥托与莱昂哈特合作设计了慕尼黑奥运场馆的张拉屋盖。', 'Otto and Leonhardt collaborated on the tensile roofs for the Munich Olympics.');
  link('otto', 'behnisch', 'project', 'leonhardt', '贝尼施、奥托和莱昂哈特共同设计了慕尼黑奥运场馆屋盖。', 'Behnisch, Otto and Leonhardt worked together on the roofs for the Munich Olympics.');
  link('gilOffice', 'diller', 'office', 'gilmartin', '吉尔马丁于 2004 年加入 DS+R，与迪勒合作设计，2015 年成为合伙人。', 'Gilmartin joined DS+R in 2004, collaborated with Diller and became a partner in 2015.', 'renfroOffice');
  link('gilOffice', 'scofidio', 'office', 'gilmartin', '吉尔马丁在 DS+R 与斯科菲迪奥合作，2015 年成为合伙人。', 'Gilmartin worked with Scofidio at DS+R and became a partner in 2015.');

  work(648629, 'nagoya', 1612, east, '名古屋城 · 原天守', 'Nagoya Castle · Original Keep', '名古屋', 'Nagoya', 'nakai', 'kobori');
  phase('nakai', '大工棟梁，主持天守营建 · 1612 年完工', 'Master carpenter in charge of building the keep · completed 1612', 'nagoya', 1612);
  phase('kobori', '作事奉行，负责原天守营建事务 · 现天守为战后重建', 'Construction commissioner for the original keep · the present structure is a postwar reconstruction', 'nagoya', 1612);
  work('motono-house', 'motonoVilla', 1924, east, '本野精吾自宅', 'Former Seigo Motono Residence', '京都', 'Kyoto', 'motono');
  phase('motono', '自宅设计 · 1924 年竣工', 'Designed his own house · completed 1924');
  work('old-mitsui', 'oldMitsui', 1902, east, '骏河町旧三井本馆', 'Former Mitsui Main Building, Surugachō', '东京', 'Tokyo', 'yokogawa', 'suzukiT');
  phase('yokogawa', '主持 1902 年原馆设计 · 震后拆除，现馆建于 1929 年', 'Lead architect of the 1902 building · replaced after the earthquake by the present 1929 building', 'oldMitsui', 1902);
  phase('suzukiT', '应横河民辅邀请，参与东京总店设计', 'Assisted Yokogawa on the Tokyo headquarters design', 'yokogawaSuzuki');
  work(1196357, 'goryokaku', 1864, east, '五棱郭 · 星形城防', 'Fort Goryōkaku', '函馆', 'Hakodate', 'takeda');
  phase('takeda', '城防设计 · 1864 年奉行所迁入，附属建筑陆续完工', 'Fortification design · the magistrate moved in during 1864, before all outbuildings were finished', 'goryokakuStages', 1864);
  work('old-kobe-hankyu', 'kobeHankyu', 1936, east, '旧神户阪急大楼东馆', 'Former Kobe Hankyu Building, East Wing', '神户', 'Kobe', 'abeM');
  phase('abeM', '1936 年原东馆设计 · 新楼低层参考了原作', 'Architect of the 1936 east wing · the later building recalls it at street level');
  work(10938355, 'osakaHall', 1918, east, '大阪市中央公会堂', 'Osaka City Central Public Hall', '大阪', 'Osaka', 'okadaS', 'tatsuno', 'kataoka');
  phase('okadaS', '竞赛首奖 · 实施设计以此方案为基础', 'First prize in the design competition · basis of the executed scheme', 'osakaHall');
  phase('tatsuno', '与片冈安主持实施设计 · 1918 年竣工', 'Led detailed design with Kataoka · completed 1918', 'osakaHall', 1918);
  phase('kataoka', '与辰野金吾主持实施设计 · 1918 年竣工', 'Led detailed design with Tatsuno · completed 1918', 'osakaHall', 1918);
  work(17217541, 'yokoo', 2013, east, '丰岛横尾馆', 'Teshima Yokoo House', '丰岛 · 土庄町', 'Teshima, Tonoshō', 'nagayama', 'yokoo');
  phase('nagayama', '建筑设计 · 三栋旧民居改造与局部扩建', 'Architect · conversion of three houses and a small addition', 'nagayama');
  phase('yokoo', '庭园、塔等空间的概念与艺术作品', 'Concept for the garden, tower and other spaces, and artwork', 'yokoo');
  work('kusama-selfridges', 'kusama', 2012, eu, '路易威登 × 草间弥生 · 塞尔福里奇快闪店', 'Louis Vuitton × Yayoi Kusama · Selfridges Pop-Up', '伦敦', 'London', 'kusama', 'fornes');
  phase('kusama', '艺术与零售空间概念 · 圆点图案和展示装置', 'Art and retail concept · polka dots and display installations', 'kusamaEngineer');
  phase('fornes', 'THEVERYMANY · 执行建筑师', 'Executive architect · THEVERYMANY', 'kusama');
  work(863044, 'sight', 2007, east, '21_21 DESIGN SIGHT 设计馆', '21_21 DESIGN SIGHT', '东京', 'Tokyo', 'ando', 'miyake');
  phase('ando', '建筑设计 · 从「一块布」到折叠钢板屋面', 'Architect · interpreted “A Piece of Cloth” as a folded steel roof', 'sight');
  phase('miyake', '创办人，参与前期构想与讨论', 'Founder · helped shape the brief and early concept', 'sightCreation');
  work('louisiana-childrens', 'nakaya', 2019, us, '路易斯安那儿童博物馆 · 入口步桥', 'Louisiana Children’s Museum · Entry Bridge', '新奥尔良', 'New Orleans', 'franko', 'nakaya');
  phase('franko', 'Mithun 项目建筑师与主创 · 馆舍于 2019 年开放', 'Mithun · architect and lead designer for the museum, opened 2019', 'franko');
  phase('nakaya', '入口步桥的永久雾雕塑', 'Permanent fog sculpture on the entry bridge', 'nakayaFog');
  work('hakone-main', 'hakone', 1952, east, '箱根美术馆本馆', 'Hakone Museum of Art · Main Building', '箱根町', 'Hakone', 'okadaM');
  phase('okadaM', '创办人兼本馆设计者 · 1952 年竣工', 'Museum founder and designer of the main building · completed 1952');
  work('kanzantei', 'kanzantei', 1946, east, '神仙乡 · 观山亭', 'Shinsenkyo · Kanzantei', '箱根町', 'Hakone', 'okadaM', 'yoshidaI');
  phase('okadaM', '起居室设计 · 初建于 1946 年', 'Living room design · original residence completed 1946', 'kanzantei', 1946);
  phase('yoshidaI', '竹之间与书斋增建 · 1950', 'Extension with the Bamboo Room and study · 1950', 'kanzanteiYoshida', 1950);
  work('expo70-plan', 'osakaPlan', 1970, east, '大阪世博会 · 会场基本规划', 'Expo ’70 · Site Master Plan', '吹田市', 'Suita', 'nishiyama', 'tange');
  phase('nishiyama', '京都大学团队 · 负责前期原案，1966 年', 'Kyoto University team · early planning proposals in 1966', 'osakaPlan', 1966);
  phase('tange', '东京大学团队 · 接续规划方案，1970 年会场启用', 'University of Tokyo team · subsequent planning proposals for the 1970 exposition', 'osakaPlans', 1966);
  work('welcomm-city', 'welcomm', 2000, east, 'Welcomm City 广告公司总部', 'Welcomm City', '首尔', 'Seoul', 'seung');
  phase('seung', '承孝相与履露斋 · 2000 年竣工', 'Seung H-Sang and IROJE · completed 2000', 'seungWelcomm');
  work('fan-zeng', 'fanZengOpen', 2014, east, '南通大学范曾艺术馆新馆', 'Fan Zeng Art Gallery, Nantong University', '南通', 'Nantong', 'zhangM', 'zhangZi');
  phase('zhangM', '同济原作设计工作室 · 领衔设计', 'Lead architect · Original Design Studio, Tongji University', 'zhangLead');
  phase('zhangZi', '原作设计工作室主创团队成员', 'Member of the lead design team · Original Design Studio', 'fanZeng');
  work('seoul-world-cup', 'ryuYear', 2001, east, '首尔世界杯体育场', 'Seoul World Cup Stadium', '首尔', 'Seoul', 'ryu', 'kimJC');
  phase('ryu', '建筑师 · 体育场于 2001 年 11 月开放', 'Architect · stadium opened November 2001', 'ryuStadium');
  phase('kimJC', '建筑设计 · 2001 年开放', 'Architect · opened in 2001', 'ryuStadium');
  work('hangyeryeong', 'hangye', 1982, east, '寒溪岭休息站', 'Hangyeryeong Rest Area', '襄阳郡 · 江原道', 'Yangyang County, Gangwon', 'kimSG', 'ryu');
  phase('kimSG', '共同设计 · 雪岳山公路山口', 'Co-designer · mountain pass on the Seoraksan road', 'ryuKim');
  phase('ryu', '共同设计 · 1979–1982', 'Co-designer · 1979–1982', 'ryuKim');
  work('dmoca', 'caiKiln', 2000, east, '龙现代美术馆 · 德化龙窑移建', 'Dragon Museum of Contemporary Art · DMoCA', '津南町 · 新潟县', 'Tsunan, Niigata', 'cai');
  phase('cai', '空间创作 · 2000 年将福建德化旧窑移建到津南町', 'Spatial installation · relocated a climbing kiln from Dehua, Fujian, to Tsunan in 2000', 'caiKiln', 2000);
  work('uijutong', 'yiProject', 1929, east, '京城专卖支局义州通工厂 · 复建工程', 'Uijutong Factory · Gyeongseong Monopoly Bureau', '今首尔', 'Present-day Seoul', 'yiSang');
  phase('yiSang', '建筑技术员 · 1929 年参与工程现场工作', 'Architectural technician · site work in 1929', 'yiWork', 1929);
  work('dule-survey', 'linDule', 1932, east, '独乐寺 · 观音阁与山门调查', 'Dule Temple · Guanyin Pavilion and Gate Survey', '蓟州 · 天津', 'Jizhou, Tianjin', 'liang', 'lin', 'linZhu');
  phase('liang', '现场测绘与研究报告 · 1932', 'Measured survey and research report · 1932', 'linDule', 1932);
  phase('lin', '协助文献考证与报告撰写 · 1932', 'Historical research and help in preparing the report · 1932', 'linDule', 1932);
  phase('linZhu', '1964 年陪同赴蓟县，为复测做准备', 'Visited Ji County with Liang in preparation for a new survey · 1964', 'linDule', 1964);
  work(156722, 'island', 1830, eu, '柏林老博物馆', 'Altes Museum', '柏林', 'Berlin', 'schinkel');
  phase('schinkel', '建筑设计 · 1823–1830 年营建', 'Architect · built between 1823 and 1830', 'island', 1830);
  link('nagoya', 'nakai', 'project', 'kobori', '名古屋城原天守由中井正清主持营造，小堀政一负责营建事务。两人此前也共同参与过骏府城。', 'Nakai oversaw carpentry and Kobori managed construction of Nagoya Castle’s original keep. They had also worked together on Sunpu Castle.', 'nagoyaTour');
  link('yokogawaSuzuki', 'yokogawa', 'project', 'suzukiT', '横河民辅邀请研究抗震技术的铃木祯次参加三井东京总店的设计。', 'Yokogawa brought Suzuki, who studied earthquake-resistant construction, into the Mitsui headquarters design team.');
  link('osakaOffice', 'tatsuno', 'founders', 'kataoka', '1905 年，辰野金吾与片冈安共同成立辰野片冈建筑事务所。', 'In 1905, Tatsuno and Kataoka founded the Tatsuno–Kataoka architectural practice.');
  link('osakaHall', 'tatsuno', 'project', 'kataoka', '两人以冈田信一郎的竞赛首奖方案为基础，主持大阪市中央公会堂的实施设计。', 'The pair led the detailed design of Osaka City Central Public Hall based on Shin’ichirō Okada’s winning proposal.');
  link('yokoo', 'yokoo', 'project', 'nagayama', '横尾负责庭园、塔等空间概念及艺术作品，永山把丰岛的三栋旧民居改造成美术馆。', 'Yokoo developed the garden, tower and artwork while Nagayama converted three houses on Teshima into the museum.', 'nagayama');
  link('kusamaEngineer', 'kusama', 'project', 'fornes', '伦敦塞尔福里奇快闪店由草间弥生构思艺术与陈列，福尔内斯和 THEVERYMANY 担任执行建筑师。', 'Kusama developed the artistic concept for the Selfridges pop-up. Fornes and THEVERYMANY were executive architects.', 'kusama');
  link('sightCreation', 'miyake', 'project', 'ando', '三宅一生与安藤忠雄在建馆初期讨论设计方向。三宅的「一块布」启发了安藤的钢板屋顶。', 'Miyake and Ando discussed the project at its outset. Miyake’s concept of a single piece of cloth inspired Ando’s steel roof.', 'sight');
  link('nakaya', 'nakaya', 'project', 'franko', '弗兰科所在的 Mithun 团队请中谷芙二子为儿童博物馆的入口步桥设计雾雕塑。', 'Franko’s design team at Mithun invited Fujiko Nakaya to create a fog sculpture for the museum’s entry bridge.', 'franko', 'nakayaFog');
  link('seungOffice', 'kimSG', 'office', 'seung', '承孝相于 1974 年加入金寿根的事务所，1989 年独立创办履露斋。', 'Seung joined Kim’s practice in 1974 and founded his own office, IROJE, in 1989.');
  link('seungWelcomm', 'kimSG', 'mentor', 'seung', '承孝相是金寿根的学生。Welcomm City 是他独立执业后的项目。', 'Seung studied under Kim. He designed Welcomm City in his own practice.', 'seungOffice');
  link('newMuseumArup', 'shigematsu', 'project', 'rem', '重松象平与库哈斯共同主持纽约新美术馆的 OMA 扩建方案，扩建部分于 2026 年 3 月 21 日开放。', 'Shigematsu and Koolhaas led OMA’s expansion of the New Museum in New York. The addition opened on March 21, 2026.', 'newMuseumSpace');
  link('ryuKim', 'kimSG', 'project', 'ryu', '金寿根和柳春秀共同设计了雪岳山公路上的寒溪岭休息站。', 'Kim and Ryu designed the Hangyeryeong rest area on the road through Seoraksan.', 'hangye');
  link('linZhu', 'liang', 'project', 'linZhu', '1953 年，林洙在梁思成主持的清华大学中国建筑史编纂小组担任绘图员。', 'In 1953, Lin Zhu worked as a drafter on the Chinese architectural history team led by Liang Sicheng at Tsinghua University.');
  link('island', 'schinkel', 'teacher', 'stuler', '柏林老博物馆的设计者申克尔是施蒂勒的老师。施蒂勒后来设计了同在博物馆岛上的新博物馆。', 'Schinkel designed the Altes Museum. His pupil Stüler later designed the Neues Museum on the same island.');
  link('momaFacade', 'plGoodwin', 'project', 'edStone', '古德温和斯通合作设计了纽约现代艺术博物馆 1939 年启用的馆舍。', 'Goodwin and Stone designed MoMA’s 1939 building together.', 'momaYears');
  link('pelliOffice', 'eero', 'office', 'pelli', '佩里在美国求学后进入埃罗·沙里宁的事务所工作。', 'Pelli joined Eero Saarinen’s office after studying in the United States.');
  link('taniguchiOffice', 'tange', 'office', 'yTaniguchi', '1964 至 1972 年，谷口吉生在丹下健三的事务所工作。', 'Taniguchi worked in Kenzō Tange’s studio from 1964 to 1972.');

  // South Asian practices, teachers and shared commissions.
  person('deSilva', 6868764, '明内特·德席尔瓦', 'Minnette de Silva', '明内特·德·席尔瓦');
  person('kundoo', 21174063, '阿努帕玛·昆杜', 'Anupama Kundoo');
  person('anger', 3438651, '罗歇·安热', 'Roger Anger');
  person('jain', 859940, '比乔伊·贾恩', 'Bijoy Jain', 'Studio Mumbai 孟买工作室');
  person('somaya', 4968188, '布琳达·索马亚', 'Brinda Somaya', 'Somaya and Kalappa Consultants SNK');
  person('sampat', null, '南迪妮·桑帕特', 'Nandini Sampat');
  person('hossain', 13060129, '赛义德·迈努尔·侯赛因', 'Syed Mainul Hossain');
  person('rahman', 25202937, '哈比卜·拉赫曼', 'Habib Rahman');
  person('dada', 1972516, '奈亚尔·阿里·达达', 'Nayyar Ali Dada');
  person('razaDada', null, '拉扎·阿里·达达', 'Raza Ali Dada');
  person('ghazanfar', null, '加赞法尔·阿里', 'Ghazanfar Ali');
  person('guna', 7910967, '瓦伦丁·古纳塞卡拉', 'Valentine Gunasekara', 'Valentine Gunasekera');
  person('saram', null, '克里斯托弗·德萨拉姆', 'Christopher de Saram');
  source('kandyEstate', '斯里兰卡现代与当代艺术博物馆 · 瓦塔普卢瓦住宅区', 'MMCA Sri Lanka · Watapuluwa Housing Scheme',
    'https://mmca-srilanka.org/on-view/88-acres-the-watapuluwa-housing-scheme-by-minnette-de-silva/');
  source('kandyOffice', '英国皇家建筑师学会 · 纪念明内特·德席尔瓦', 'RIBA · Remembering Minnette de Silva',
    'https://www.riba.org/about-us/equity-diversity-and-inclusion/remembering-minnette-de-silva/');
  source('bawaEarly', '戴维·罗布森 · 巴瓦早年的合伙人与同事', 'David Robson · Remembering Bawa',
    'https://www.archdaily.com/460721/remembering-bawa');
  source('wallHouse', '昆杜事务所 · 墙宅', 'Anupama Kundoo Architects · Wall House',
    'https://anupamakundoo.com/portfolio-item/wall-house/');
  source('kundooAnger', 'Construmat · 昆杜谈黎明之城规划', 'Construmat · Kundoo on planning Auroville',
    'https://www.construmat.com/en/anupama-kundoo-interview/');
  source('matriModels', '黎明之城 · 母亲殿的方案与模型', 'Auroville · Conception of Matrimandir',
    'https://auroville.org/page/brief-history-of-matrimandir%E2%80%99s-conception');
  source('melbPavilion', 'MPavilion · 2016 年展亭', 'MPavilion · 2016 by Bijoy Jain of Studio Mumbai',
    'https://artsandculture.google.com/story/mpavilion-2016-by-bijoy-jain-of-studio-mumbai-mpavilion/QgWRlE8_g2AULg?hl=en');
  source('jainBio', '卡地亚当代艺术基金会 · 比乔伊·贾恩', 'Fondation Cartier · Bijoy Jain',
    'https://www.fondationcartier.com/en/collection/artists/bijoy-jain');
  source('thomasHouse', '芝加哥雅典娜博物馆 · 托马斯楼修复', 'Chicago Athenaeum · Restoration of Thomas House',
    'https://www.chi-athenaeum.org/international-architecture-award-winners-2024/2024/08/16/restoration-and-adaptive-reuse-of-thomas-house-mumbai-maharashtra-india-2023/');
  source('savar', '孟加拉国旅游局 · 国家烈士纪念碑', 'Bangladesh Tourism Board · National Martyrs’ Memorial',
    'https://beautifulbangladesh.gov.bd/cat/landmarks/93');
  source('gandhiGhat', '纽约现代艺术博物馆 · 甘地纪念河阶，第 31–32 页', 'MoMA · Gandhi Ghat, pp. 31–32',
    'https://press.moma.org/wp-content/uploads/2021/03/MoMA_Project-of-Independence_Press-Checklist_FINAL.pdf#page=31');
  source('rahmanBio', '拉姆·拉赫曼 · 父亲的建筑与求学生涯', 'Bauhaus Imaginista · Ram Rahman on his father’s practice',
    'https://bauhaus-imaginista.org/articles/6220/habib-rahman/index.html');
  source('alhamra', '阿迦汗建筑奖 · 阿尔罕布拉艺术中心', 'Aga Khan Award for Architecture · Alhamra Arts Council',
    'https://the.akdn/en/how-we-work/our-agencies/aga-khan-trust-culture/akaa/alhamra-arts-council');
  source('bahriaMosque', '阿尔福赞清真寺建筑奖 · 拉合尔巴赫里亚大清真寺', 'Abdullatif Al Fozan Award · Bahria Grand Mosque, Lahore',
    'https://alfozanaward.org/short-list/bahria-grand-mosque-lahore/');
  source('bahriaStart', '快报论坛 · 大清真寺揭幕', 'The Express Tribune · Inauguration in Bahria Town',
    'https://tribune.com.pk/story/775536/unparalleled-achievement-zardari-inaugurates-pakistans-largest-mosque');
  source('tangalleMoma', '纽约现代艺术博物馆 · 唐加勒湾酒店，第 24–25 页', 'MoMA · Tangalle Bay Hotel, pp. 24–25',
    'https://press.moma.org/wp-content/uploads/2021/03/MoMA_Project-of-Independence_Press-Checklist_FINAL.pdf#page=24');
  source('tangalleTeam', 'World-Architects · 唐加勒湾酒店模型与设计者', 'World-Architects · Models of Independence',
    'https://world-architects.com/en/architecture-news/insight/models-of-independence');
  work('watapuluwa', 'kandyEstate', 1958, south, '瓦塔普卢瓦住宅区', 'Watapuluwa Housing Scheme', '康提', 'Kandy', 'deSilva');
  phase('deSilva', '建筑设计，住户参与设计过程', 'Architect, with residents participating in the design');
  work('wall-house', 'wallHouse', 2000, south, '墙宅', 'Wall House', '黎明之城近郊', 'Auromodèle, near Auroville', 'kundoo');
  phase('kundoo', '1997–2000 年自宅设计与低环境影响建造实验', 'Own house and experiments in low-impact construction, 1997–2000', 'wallHouse', 2000, 1997);
  work('matrimandir', 'matriModels', 1971, south, '母亲殿 · 早期方案', 'Matrimandir · Early designs', '黎明之城', 'Auroville', 'anger');
  phase('anger', '1970 年提交模型，1971 年新方案获准并奠基', 'Presented models in 1970. A revised model was approved and the foundation stone laid in 1971.', 'matriModels', 1970, 1971);
  work('mpavilion-mumbai', 'melbPavilion', 2016, oceania, '维多利亚女王花园 · MPavilion 2016', 'MPavilion 2016 · Queen Victoria Gardens', '墨尔本', 'Melbourne', 'jain');
  phase('jain', '孟买工作室设计的临时展亭，2016 年 10 月开放', 'Temporary pavilion by Studio Mumbai, opened October 2016');
  work('thomas-mumbai', 'thomasHouse', 2023, south, '托马斯楼 · 修复与再利用', 'Thomas House · Restoration and adaptive reuse', '孟买', 'Mumbai', 'somaya', 'sampat');
  phase('somaya', '修复及改造主创之一', 'Co-lead on restoration and conversion');
  phase('sampat', '修复及改造主创之一', 'Co-lead on restoration and conversion');
  work('savar-memorial', 'savar', 1982, south, '国家烈士纪念碑', 'National Martyrs’ Memorial · Jatiya Smriti Saudha', '萨瓦尔', 'Savar', 'hossain');
  phase('hossain', '纪念碑主体设计，1978 年竞赛中选，1982 年揭幕', 'Monument design selected in 1978 and inaugurated in 1982', 'savar', 1978, 1982);
  work('gandhi-ghat', 'gandhiGhat', 1949, south, '甘地纪念河阶', 'Gandhi Ghat', '巴拉克普尔', 'Barrackpore', 'rahman');
  phase('rahman', '1948 年受托设计，1949 年揭幕', 'Design commissioned in 1948, inaugurated in 1949', 'rahmanBio', 1948, 1949);
  work(558496, 'alhamra', 1992, south, '阿尔罕布拉艺术中心', 'Alhamra Arts Council', '拉合尔', 'Lahore', 'dada');
  work('bahria-lahore', 'bahriaStart', 2014, south, '巴赫里亚大清真寺', 'Bahria Grand Mosque', '拉合尔', 'Lahore', 'dada', 'ghazanfar', 'razaDada');
  phase('dada', '共同设计，2014 年揭幕', 'Co-architect, inaugurated in 2014', 'bahriaMosque', 2014);
  phase('ghazanfar', '共同设计', 'Co-architect');
  phase('razaDada', '共同设计', 'Co-architect');
  work('tangalle-bay', 'tangalleMoma', 1972, south, '唐加勒湾酒店', 'Tangalle Bay Hotel', '唐加勒', 'Tangalle', 'guna', 'saram');
  phase('guna', '1969–1972 年共同设计', 'Co-architect, 1969–1972', 'tangalleMoma', 1972, 1969);
  phase('saram', '共同设计', 'Co-architect', 'tangalleTeam', 1972);
  link('kandyOffice', 'deSilva', 'office', 'plesner', '普莱斯纳在加入巴瓦团队前曾受雇于德席尔瓦。', 'Plesner worked for de Silva before joining Bawa’s practice.', 'bawaEarly');
  link('bawaEarly', 'bawa', 'office', 'plesner', '巴瓦在 1958 年底聘用普莱斯纳，两人共事至 1966 年底。', 'Bawa hired Plesner in late 1958. They worked together through 1966.');
  link('bawaEarly', 'bawa', 'professional_collaborator', 'guna', '两人曾同为 Edwards, Reid and Begg 的合伙人。古纳塞卡拉于 1967 年离开，另立事务所。', 'They were partners in Edwards, Reid and Begg. Gunasekara left to set up his own practice in 1967.');
  link('tangalleTeam', 'guna', 'project', 'saram', '两人共同设计了唐加勒湾酒店。', 'They designed Tangalle Bay Hotel together.', 'tangalleMoma');
  link('kundooAnger', 'anger', 'project', 'kundoo', '两人共同研究黎明之城的远景规划并推动总规报批，昆杜负责深化中心区等片区。', 'They worked on Auroville’s Perspective Plan and approval of the Masterplan. Kundoo developed detailed plans for the city centre and other areas.');
  link('jainBio', 'meier', 'office', 'jain', '1995 年回印度前，贾恩曾在洛杉矶和伦敦与迈耶共事。', 'Jain worked with Meier in Los Angeles and London before returning to India in 1995.');
  link('thomasHouse', 'somaya', 'project', 'sampat', '两人共同主持孟买托马斯楼的修复和再利用。', 'They co-led the restoration and reuse of Thomas House in Mumbai.');
  link('rahmanBio', 'gropius', 'teacher', 'rahman', '拉赫曼在麻省理工学院读书时到哈佛听格罗皮乌斯讲课和评图，毕业后经他介绍参加预制住宅项目。', 'While at MIT, Rahman attended Gropius’s lectures and critiques at Harvard. Gropius later helped him join a prefabricated housing project.');
  link('rahmanBio', 'breuer', 'office', 'rahman', '拉赫曼曾在布劳耶处短期实习。', 'Rahman briefly interned with Breuer.');
  link('bahriaMosque', 'dada', 'project', 'ghazanfar', '两人同为拉合尔巴赫里亚大清真寺的建筑师。', 'Both are listed as architects of the Bahria Grand Mosque in Lahore.', 'bahriaStart');
  link('bahriaMosque', 'dada', 'project', 'razaDada', '两人同为拉合尔巴赫里亚大清真寺的建筑师。', 'Both are listed as architects of the Bahria Grand Mosque in Lahore.', 'bahriaStart');
  link('bahriaMosque', 'ghazanfar', 'project', 'razaDada', '两人同为拉合尔巴赫里亚大清真寺的建筑师。', 'Both are listed as architects of the Bahria Grand Mosque in Lahore.', 'bahriaStart');

  // Southeast Asian buildings and connections to other regions.
  person('jimmyLim', 110633771, '林倬生', 'Jimmy C. S. Lim', 'Jimmy Lim CSL Associates');
  person('matin', 16167102, '安德拉·马丁', 'Andra Matin', 'andramatin');
  person('thaiKer', 19561233, '刘太格', 'Liu Thai Ker', '劉太格');
  person('roxas', 19574363, '费利克斯·罗哈斯', 'Félix Roxas y Arroyo', 'Felix Roxas Sr.');
  person('voNghia', 20687524, '武重义', 'Võ Trọng Nghĩa', 'Vo Trong Nghia VTN Architects 武重義');
  person('nguyenDat', null, 'Nguyen Tat Dat', 'Nguyen Tat Dat');
  person('mangun', 2725529, '芒贡维贾亚', 'Y. B. Mangunwijaya', 'Romo Mangun Yusuf Bilyarta Mangunwijaya Yousef B. Mangunwijaya');
  person('tayKheng', 65685745, '郑庆顺', 'Tay Kheng Soon', '鄭慶順');
  person('williamLim', 8017900, '林少伟', 'William Lim Siew Wai', 'William S.W. Lim 林少偉');
  person('ganEng', null, 'Gan Eng Oon', 'Gan Eng Oon');
  person('kohSeow', null, 'Koh Seow Chuan', 'Koh Seow Chuan');
  person('chanSui', null, 'Chan Sui Him', 'Chan Sui Him');
  person('limChong', 26712362, '林苍吉', 'Lim Chong Keat', '林蒼吉');
  person('yip', null, '叶润康', 'Yip Yuen Hong', 'ip:li architects 葉潤康');
  person('naito', 11394499, '内藤广', 'Hiroshi Naito', '內藤廣 内藤廣 Naito Hiroshi');
  source('salinger', 'Archnet · 萨林格住宅', 'Archnet · Salinger Residence',
    'https://www.archnet.org/sites/1205');
  source('banyuAga', '阿迦汗建筑奖 · 外南梦国际机场', 'Aga Khan Award for Architecture · Banyuwangi International Airport',
    'https://the.akdn/en/how-we-work/our-agencies/aga-khan-trust-culture/akaa/banyuwangi-international-airport');
  source('banyuOpen', 'Archnet · 航站楼建筑师与启用年份', 'Archnet · Terminal architect and occupancy',
    'https://www.archnet.org/sites/20935');
  source('sgCulture', '新加坡中国文化中心 · 中心简介', 'China Cultural Centre in Singapore · About the centre',
    'https://cccsingapore.org/about-2/');
  source('liuPei', '联合早报 · 刘太格忆贝聿铭', 'Lianhe Zaobao · Liu Thai Ker remembers I. M. Pei',
    'https://www.zaobao.com.sg/znews/singapore/story20190518-957387');
  source('ignacio', '菲律宾国家历史委员会 · 圣依纳爵教堂铭文', 'National Historical Commission of the Philippines · San Ignacio marker',
    'https://philhistoricsites.nhcp.gov.ph/registry_database/jesuit-church-of-san-ignacio/');
  source('casamia', 'VTN 事务所 · Casamia 社区会所', 'VTN Architects · Casamia Community House',
    'https://vtnarchitects.net/casamia-community-house-pe268.html');
  source('voNaito', '日本国际交流基金 · 武重义谈建筑与教育', 'Japan Foundation · Interview with Võ Trọng Nghĩa',
    'https://asiawa.jpf.go.jp/en/culture/features/f-ah-icf2016-vo-trong-nghia/');
  source('tobaHistory', '鸟羽市立海之博物馆 · 馆史与建筑', 'Toba Sea-Folk Museum · Museum history',
    'https://www.umihaku.com/about/');
  source('tobaBuildings', '内藤广建筑设计事务所 · 海之博物馆', 'Hiroshi Naito & Associates · Sea-Folk Museum',
    'https://www.naitoaa.co.jp/090701/works/umi/side.html');
  source('kaliCode', 'Archnet · 科德河畔聚落', 'Archnet · Kampung Kali Cho-de',
    'https://www.archnet.org/sites/752');
  source('matinBooks', 'Media Indonesia · 马丁谈通风与芒贡的著作', 'Media Indonesia · Matin on ventilation and Romo Mangun',
    'https://mediaindonesia.com/weekend/357898/arsitektur-pandemi-pilih-banyak-bukaan-ketimbang-ac');
  source('goldenMile', '新加坡市区重建局 · 黄金坊', 'Urban Redevelopment Authority · Golden Mile Complex',
    'https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/gmc-00001/');
  source('sgFounders', '新加坡国家图书馆 · 林少伟与 Design Partnership', 'National Library Singapore · William Lim and Design Partnership',
    'https://biblioasia.nlb.gov.sg/all-sections/vol-19-issue-4-jan-mar-2024-william-lim-archictect-w-associates/');
  source('tayMentor', '新加坡建筑师学会 · 郑庆顺金奖介绍', 'Singapore Institute of Architects · Tay Kheng Soon',
    'https://sia.org.sg/sia-gold-medallists');
  source('komtarRecord', 'M+ · 光大大厦项目档案', 'M+ · KOMTAR project archive',
    'https://www.mplus.org.hk/tc/collection/archives/photographic-and-printed-material-central-area-redevelopment-plan-for-penang-komtar-19621986-george-town-malaysia-ca29-2-10/');
  source('komtarLecture', '槟城古迹信托会 · 林苍吉与光大', 'Penang Heritage Trust · Lim Chong Keat and KOMTAR',
    'https://pht.org.my/penang-story-lecture-komtar-and-the-buckminster-fuller-connection/');
  source('sgYip', '新加坡总统设计奖 · 叶润康与日落坊 19 号', 'President’s Design Award Singapore · 19 Sunset Place',
    'https://pda.designsingapore.org/award-recipients/2012/19-sunset-place/');
  source('sgSunset', 'ArchDaily · 日落坊 19 号', 'ArchDaily · 19 Sunset Place',
    'https://www.archdaily.com/771365/19-sunset-place-ipli-architects');
  work('salinger', 'salinger', 1992, southeast, '萨林格住宅', 'Salinger Residence', '加影', 'Kajang', 'jimmyLim');
  phase('jimmyLim', '与 CSL Associates 同列主创', 'Credited as lead architect alongside CSL Associates');
  work('banyuwangi', 'banyuAga', 2018, southeast, '外南梦国际机场 · 新航站楼', 'Banyuwangi International Airport · New terminal', '外南梦', 'Banyuwangi', 'matin');
  phase('matin', '新航站楼建筑设计。Archnet 记载 2017 年投入使用，阿迦汗奖记载 2018 年完工。', 'Terminal architect. Archnet records occupancy in 2017 and the Aga Khan Award records completion in 2018.', 'banyuOpen', 2018, 2017);
  work('cccs', 'sgCulture', 2015, southeast, '新加坡中国文化中心', 'China Cultural Centre in Singapore', '新加坡', 'Singapore', 'thaiKer');
  phase('thaiKer', '主持中心大楼建筑设计，2015 年 11 月揭牌', 'Led the building design. Inaugurated in November 2015.');
  work('san-ignacio-manila', 'ignacio', 1889, southeast, '圣依纳爵教堂 · 原堂', 'Jesuit Church of San Ignacio · Original church', '马尼拉王城', 'Intramuros, Manila', 'roxas');
  phase('roxas', '负责原堂建筑设计，1878 年奠基，1889 年祝圣', 'Designed the original church. Cornerstone laid in 1878, blessed in 1889.', 'ignacio', 1878, 1889);
  work('casamia', 'casamia', 2021, southeast, 'Casamia 社区会所', 'Casamia Community House', '会安', 'Hội An', 'voNghia', 'nguyenDat');
  phase('voNghia', '共同主创 · VTN Architects', 'Co-principal architect · VTN Architects');
  phase('nguyenDat', '共同主创 · VTN Architects', 'Co-principal architect · VTN Architects');
  work('toba-sea-museum', 'tobaHistory', 1992, east, '鸟羽市立海之博物馆', 'Toba Sea-Folk Museum', '鸟羽', 'Toba', 'naito');
  phase('naito', '建筑设计，1989 年藏品库，1992 年展馆', 'Architect of the storage buildings (1989) and exhibition halls (1992)', 'tobaBuildings', 1992, 1989);
  work('kali-code', 'kaliCode', 1985, southeast, '科德河畔聚落更新', 'Kampung Kali Cho-de · Kali Code', '日惹', 'Yogyakarta', 'mangun');
  phase('mangun', '建筑与规划，和居民一起改造河畔聚落', 'Architect and planner of the community-led riverside redevelopment');
  work(14874437, 'goldenMile', 1973, southeast, '黄金坊', 'Golden Mile Complex · Woh Hup Complex', '新加坡', 'Singapore', 'ganEng', 'williamLim', 'tayKheng', 'kohSeow', 'chanSui');
  phase('ganEng', '主创建筑师 · Design Partnership', 'Principal architect · Design Partnership');
  phase('williamLim', '主创建筑师 · Design Partnership', 'Principal architect · Design Partnership');
  phase('tayKheng', '主创建筑师 · Design Partnership', 'Principal architect · Design Partnership');
  phase('kohSeow', '项目核心团队成员', 'Core project team member');
  phase('chanSui', '项目核心团队成员', 'Core project team member');
  work(3305737, 'komtarRecord', 1984, southeast, '光大大厦 · 槟城中心区重建', 'KOMTAR · Penang central area redevelopment', '乔治市', 'George Town', 'limChong');
  phase('limChong', '参与光大大厦设计与实施。M+ 的档案把大厦工程记作 1972–1984 年。', 'Involved in design and implementation. M+ dates the tower project to 1972–1984.', 'komtarLecture', 1984, 1972);
  work('sunset-19', 'sgSunset', 2011, southeast, '日落坊 19 号 · 旧宅改造', '19 Sunset Place · House conversion', '新加坡', 'Singapore', 'yip');
  phase('yip', '在原砖房外加设混凝土外壳。项目年份为 2011 年，次年获总统设计奖。', 'Added a concrete shell around the brick house. The 2011 project received the President’s Design Award in 2012.', 'sgYip', 2011);
  link('matinBooks', 'mangun', 'influence', 'matin', '马丁谈住宅通风时，提到曾从芒贡的著作中读到让风穿过开放空间的做法。', 'Discussing home ventilation, Matin recalled reading Romo Mangun on how open spaces let air pass through.');
  link('liuPei', 'pei', 'office', 'thaiKer', '1965–1969 年，刘太格在贝聿铭事务所工作，受贝聿铭指导。', 'Liu worked in Pei’s office under his guidance from 1965 to 1969.');
  link('voNaito', 'naito', 'teacher', 'voNghia', '武重义在东京大学读研究生期间受内藤广指导。', 'Naito supervised Võ during his graduate studies at the University of Tokyo.');
  link('casamia', 'voNghia', 'project', 'nguyenDat', '事务所将两人并列为会安 Casamia 社区会所的主创建筑师。', 'VTN names them as co-principals on the Casamia Community House in Hội An.');
  link('goldenMile', 'ganEng', 'project', 'williamLim', '新加坡市区重建局把两人列在黄金坊的三位主创建筑师之中。', 'The Urban Redevelopment Authority names both among the three principal architects of Golden Mile Complex.');
  link('goldenMile', 'ganEng', 'project', 'tayKheng', '新加坡市区重建局把两人列在黄金坊的三位主创建筑师之中。', 'The Urban Redevelopment Authority names both among the three principal architects of Golden Mile Complex.');
  link('goldenMile', 'williamLim', 'project', 'tayKheng', '新加坡市区重建局把两人列在黄金坊的三位主创建筑师之中。', 'The Urban Redevelopment Authority names both among the three principal architects of Golden Mile Complex.');
  link('sgFounders', 'williamLim', 'founders', 'tayKheng', '林少伟、郑庆顺与 Koh Seow Chuan 于 1967 年共同创立 Design Partnership，事务所在 1975 年更名为 DP Architects。', 'William Lim, Tay Kheng Soon and Koh Seow Chuan co-founded Design Partnership in 1967. It became DP Architects in 1975.');
  link('sgFounders', 'williamLim', 'founders', 'kohSeow', '林少伟、郑庆顺与 Koh Seow Chuan 于 1967 年共同创立 Design Partnership，事务所在 1975 年更名为 DP Architects。', 'William Lim, Tay Kheng Soon and Koh Seow Chuan co-founded Design Partnership in 1967. It became DP Architects in 1975.');
  link('sgFounders', 'tayKheng', 'founders', 'kohSeow', '林少伟、郑庆顺与 Koh Seow Chuan 于 1967 年共同创立 Design Partnership，事务所在 1975 年更名为 DP Architects。', 'William Lim, Tay Kheng Soon and Koh Seow Chuan co-founded Design Partnership in 1967. It became DP Architects in 1975.');
  link('tayMentor', 'limChong', 'mentor', 'tayKheng', '新加坡建筑师学会记载，林苍吉是郑庆顺的老师和导师。', 'The Singapore Institute of Architects identifies Lim Chong Keat as Tay’s teacher and mentor.');
  link('sgYip', 'williamLim', 'mentor', 'yip', '总统设计奖的人物资料提到叶润康曾受林少伟、郑庆顺和刘太格指导。', 'The President’s Design Award profile names William Lim, Tay Kheng Soon and Liu Thai Ker as mentors to Yip.');
  link('sgYip', 'tayKheng', 'mentor', 'yip', '总统设计奖的人物资料提到叶润康曾受林少伟、郑庆顺和刘太格指导。', 'The President’s Design Award profile names William Lim, Tay Kheng Soon and Liu Thai Ker as mentors to Yip.');
  link('sgYip', 'thaiKer', 'mentor', 'yip', '总统设计奖的人物资料提到叶润康曾受林少伟、郑庆顺和刘太格指导。', 'The President’s Design Award profile names William Lim, Tay Kheng Soon and Liu Thai Ker as mentors to Yip.');

  // Acknowledging early design, project leads and later interventions in Africa.
  person('koffi', 30728727, '纪尧姆·科菲', 'Guillaume Koffi', 'Koffi & Diabaté Architectes');
  person('diabate', 30728734, '伊萨·迪亚巴特', 'Issa Diabaté', 'Koffi & Diabaté Architectes');
  person('nwoko', 5255093, '德马斯·恩沃科', 'Demas Nwoko');
  person('oshinowo', 57017047, '托辛·奥希诺沃', 'Tosin Oshinowo', 'cmDesign Atelier Oshinowo Studio');
  person('otten', 6375707, '凯特·奥滕', 'Kate Otten');
  person('morojele', 111606652, '姆费蒂·莫罗杰莱', 'Mphethi Morojele', 'MMA Architects MMA Design Studio');
  person('mpahlwa', 137338212, '卢扬达·姆帕尔瓦', 'Luyanda Mpahlwa', 'MMA Architects DesignSpaceAfrica');
  person('mutiso', 111285373, '戴维·穆蒂索', 'David Mutiso');
  person('nostvik', 11980252, '卡尔·亨里克·内斯特维克', 'Karl Henrik Nøstvik', 'Karl Henrik Nostvik');
  person('fahmy', 16124071, '沙希拉·法赫米', 'Shahira Fahmy');
  source('ovDelivery', 'Koffi & Diabaté · Orange 科特迪瓦总部', 'Koffi & Diabaté · Siège Orange Côte d’Ivoire',
    'https://koffi-diabate.com/portfolio/siege-orange-cote-divoire/');
  source('ovDetails', 'Architecture MasterPrize · Orange Village 设计团队', 'Architecture MasterPrize · Orange Village credits',
    'https://architectureprize.com/winners/winner.php?compID=12798&id=4992&mode=hm');
  source('ovOffice', 'Koffi & Diabaté · 事务所合伙人', 'Koffi & Diabaté · Partners',
    'https://koffi-diabate.com/architecte-abidjan/');
  source('ovDaily', 'ArchDaily · Orange Village 项目署名', 'ArchDaily · Orange Village credits',
    'https://www.archdaily.com/985543/orange-village-koffi-and-diabate-architectes');
  source('dominicanIbadan', '多明我会 · 伊巴丹礼拜堂与恩沃科', 'Dominican Order · Nwoko and the chapel in Ibadan',
    'https://op.idoms.org/article/20006');
  source('lanternLagos', 'Oshinowo Studio · 灯笼住宅', 'Oshinowo Studio · The Lantern House',
    'https://www.oshinowostudio.com/projects/lantern-house/');
  source('lanternTeam', 'ArchDaily · 灯笼住宅主创', 'ArchDaily · The Lantern House, design credits',
    'https://www.archdaily.com/999044/the-lantern-house-cmdesign-atelier');
  source('omaLagos', 'Oshinowo Studio · 在 OMA 的经历', 'Oshinowo Studio · Apprenticeship in Rotterdam',
    'https://www.oshinowostudio.com/research/calculated-risks-apprenticeship-and-moving-forward/');
  source('domeWits', '金山大学 · 数字穹顶的修复改造', 'Wits University · Restoration of the Digital Dome',
    'https://www.wits.ac.za/news/latest-news/research-news/2025/2025-07/the-wits-anglo-american-digital-dome-recognised-for-its-academic-and-cultural-heritage.html');
  source('domeLaunch', '金山大学 · 2024 年 11 月启用公告', 'Wits University · November 2024 launch',
    'https://www.wits.ac.za/future/stories/2024/seeing-stars-in-a-whole-new-light.html');
  source('graniteJoburg', 'ArchDaily · 花岗岩住宅', 'ArchDaily · Granite House',
    'https://www.archdaily.com/799973/granite-house-mma-design-studio');
  source('mmaHouse', 'Design Network · 10×10 住宅', 'Design Network · Design Indaba 10×10',
    'https://www.designnetwork.co.za/index/design-indaba-10-x-10-z7dzs');
  source('mmaPrincipals', 'Design Indaba · MMA 的两位负责人', 'Design Indaba · The principals of MMA Architects',
    'https://www.designindaba.com/articles/design-indaba-news/design-indaba-10x10-solution-wins-100-000-humanitarian-design-prize');
  source('kiccHistory', '肯雅塔国际会议中心 · 建筑沿革', 'KICC · History of the building',
    'https://kicc.co.ke/kicc-history/');
  source('kiccDrawings', 'Africa Check · 公共工程部与设计图纸', 'Africa Check · The Ministry of Works and the KICC plans',
    'https://africacheck.org/fact-checks/blog/analysis-inspiration-behind-kenyas-architectural-icon-kicc');
  source('kiccInterview', 'BUILDesign · 穆蒂索访谈', 'BUILDesign · Interview with David Mutiso',
    'https://buildesign.co.ke/david-mutiso-the-architect-who-designed-kicc/');
  source('alfy', 'Archnet · 阿尔菲住宅', 'Archnet · Al Alfy House',
    'https://www.archnet.org/sites/7118');
  work('orange-abidjan', 'ovDelivery', 2022, africa, 'Orange 科特迪瓦总部', 'Orange Village · Siège Orange Côte d’Ivoire', '阿比让', 'Abidjan', 'koffi', 'diabate');
  phase('koffi', '主创建筑师，按 Architecture MasterPrize 署名', 'Lead architect in the Architecture MasterPrize credits', 'ovDetails', 2022);
  phase('diabate', '奖项档案列为设计团队成员，ArchDaily 并列两人为主创', 'On the design team in the award record, co-lead in ArchDaily', 'ovDaily', 2022);
  work('ibadan-chapel', 'dominicanIbadan', 1973, africa, '多明我会礼拜堂', 'Dominican Chapel · Dominican Institute', '伊巴丹', 'Ibadan', 'nwoko');
  phase('nwoko', '建筑与细部设计，1973 年祝圣', 'Architecture and detailing, consecrated in 1973');
  work('lantern-lagos', 'lanternLagos', 2022, africa, '灯笼住宅', 'The Lantern House', '拉各斯', 'Lagos', 'oshinowo');
  phase('oshinowo', '主创建筑师，2022 年 10 月竣工', 'Lead architect, completed in October 2022', 'lanternTeam', 2022);
  work('wits-digital-dome', 'domeLaunch', 2024, africa, '金山大学天文馆 · 数字穹顶改造', 'Wits Anglo American Digital Dome · Conversion', '约翰内斯堡', 'Johannesburg', 'otten');
  phase('otten', '主持原天文馆修复改造，2024 年 11 月启用', 'Led the restoration of the planetarium, relaunched in November 2024', 'domeWits', 2024);
  work('granite-jo', 'graniteJoburg', 2016, africa, '花岗岩住宅', 'Granite House', '约翰内斯堡', 'Johannesburg', 'morojele');
  phase('morojele', '主创建筑师 · MMA Design Studio', 'Lead architect · MMA Design Studio');
  work('mma-10x10', 'mmaHouse', 2009, africa, '自由公园 · 10×10 低成本住宅', 'Freedom Park · Design Indaba 10×10 Housing', '开普敦', 'Cape Town', 'mpahlwa');
  phase('mpahlwa', '带领设计团队，2009 年 8 月完工', 'Led the design team. Completed in August 2009.');
  work(3272625, 'kiccHistory', 1973, africa, '肯雅塔国际会议中心 · KICC', 'Kenyatta International Convention Centre · KICC', '内罗毕', 'Nairobi', 'nostvik', 'mutiso');
  phase('nostvik', '签署设计图纸。1970 年底离开公共工程部后，由其事务所接手，1973 年启用。', 'Signed the plans. His practice took over after he left the ministry in late 1970. The centre opened in 1973.', 'kiccDrawings', 1970, 1973);
  phase('mutiso', '公共工程部首席建筑师，参与前期设计，具体贡献仍有不同记载。', 'Chief architect at the Ministry of Works. Accounts differ on the extent of his early design input.', 'kiccDrawings', null);
  work('alfy', 'alfy', 2011, africa, '阿尔菲住宅 · 东侧扩建', 'Al Alfy House · Eastern extension', '阿拉曼', 'Al ‘Alamayn', 'fahmy');
  phase('fahmy', '设计既有住宅东侧的扩建部分', 'Designed the extension to the east of the existing house');
  link('ovOffice', 'koffi', 'professional_collaborator', 'diabate', '两人是阿比让 Koffi & Diabaté Architectes 的合伙人。', 'The two are partners in Koffi & Diabaté Architectes in Abidjan.');
  link('ovDetails', 'koffi', 'project', 'diabate', '两人都参与了 Orange 总部设计。奖项档案将科菲列为主创，项目报道把两人并列。', 'Both designed the Orange headquarters. The award archive names Koffi as lead, while ArchDaily lists both as leads.', 'ovDaily');
  link('omaLagos', 'rem', 'office', 'oshinowo', '奥希诺沃于 2007 年毕业时认识库哈斯，随后到鹿特丹 OMA 任职。', 'Oshinowo met Koolhaas on graduating in 2007 and later joined OMA in Rotterdam.');
  link('mmaPrincipals', 'morojele', 'professional_collaborator', 'mpahlwa', '两人同为 MMA Architects 负责人，曾代表事务所领取 10×10 住宅方案的奖项。', 'As principals of MMA Architects, they accepted the prize for the practice’s 10×10 housing scheme.');
  link('kiccDrawings', 'mutiso', 'project', 'nostvik', '会议中心设计前期，内斯特维克在穆蒂索主管的公共工程部团队工作并签署图纸。后来设计转到他的事务所。', 'Nøstvik worked under Mutiso at the Ministry of Works and signed KICC plans in the early phase. The project later moved to Nøstvik’s practice.', 'kiccInterview', 'kiccHistory');

  return { people, sources, works, relations };
})();
