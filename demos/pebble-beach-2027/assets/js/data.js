'use strict';

(function () {
  const b = (zh, en) => ({ zh, en });
  const checkedOn = '2026-12-30';
  const official = 'https://www.pebblebeachconcours.net/';
  const source = (id, zh, en, path, watchlist = false, role = 'evidence') => ({
    id, label: b(zh, en), url: new URL(path, official).href, role, checkedOn, watchlist
  });
  const fact = (zh, en, ...sourceIds) => ({ text: b(zh, en), sourceIds, checkedOn });
  const hours = (time, zh, en) => ({ time, caption: b(zh, en) });
  const openHours = (time) => hours(time, '开放', 'Open');
  const ticket = (id, zh, en, usd, sourceId, noteZh, noteEn) => ({
    id, title: b(zh, en), usd, sourceId, note: b(noteZh, noteEn), checkedOn
  });

  window.PEBBLE_2027_DATA = {
    schemaVersion: 3,
    year: 2027,
    status: 'partial',
    initializedOn: '2026-08-21',
    factsCheckedOn: checkedOn,
    confirmedEventCount: 7,
    provenance: {
      scope: 'official-current-year-only', checkedOn,
      note: b(
        '依据主办方、举办地与官方拍卖行的当届公告。地图、接驳车购票及试驾链接须单独核对年份。',
        'Based on current notices from the organizer, host resort and official auction house. Map downloads, shuttle sales and drive schedules require a separate year check.'
      )
    },
    meta: {
      title: b('Pebble Beach 2027 · 汽车周日程、门票与观展指南 | CuriousArc', 'Pebble Beach 2027 · Calendar, tickets and visitor guide | CuriousArc'),
      description: b('第 76 届 Pebble Beach Concours d’Elegance 将于 2027 年 8 月 15 日举行，门票已开售。按日期查询汽车周活动、免费展区、特色组别、停车和住宿。', 'The 76th Pebble Beach Concours d’Elegance takes place on August 15, 2027. Tickets are on sale. Browse events by day, free displays, featured classes, parking and lodging.'),
      imageAlt: b('Pebble Beach 2027 汽车周，8 月 15 日周日主展', 'Pebble Beach 2027 Automotive Week, Concours Sunday on August 15')
    },
    archive: {
      year: 2026,
      href: '../pebble-beach-2026/',
      label: b('查阅 2026 档案', 'Open the 2026 archive')
    },
    labels: {
      skip: b('跳到正文', 'Skip to content'),
      home: b('返回 CuriousArc 实验室', 'Back to CuriousArc Lab'),
      navStatus: b('日程', 'Calendar'),
      navTickets: b('门票', 'Tickets'),
      navFramework: b('组别', 'Classes'),
      navVisit: b('出行', 'Travel'),
      navWatchlist: b('官方来源', 'Sources'),
      navArchive: b('2026 档案', '2026 archive'),
      navMenu: b('目录', 'Menu'),
      navMenuOpen: b('打开目录', 'Open menu'),
      navMenuClose: b('关闭目录', 'Close menu'),
      navBackTop: b('回到顶部', 'Back to top'),
      navAria: b('主要导航', 'Primary navigation'),
      navSectionsAria: b('页面章节', 'Page sections'),
      langToggle: b('Switch to English', '切换为中文'),
      themeLight: b('切换为浅色模式', 'Switch to light mode'),
      themeDark: b('切换为深色模式', 'Switch to dark mode'),
      heroTitle: b('Pebble Beach', 'Pebble Beach'),
      heroDate: b('8 月 15 日 · 周日主展', 'Concours Sunday · August 15'),
      heroVenue: b('Pebble Beach Golf Links 第 18 球道', '18th fairway, Pebble Beach Golf Links'),
      heroHours: b('05:30 入场　08:00 评审　13:30–17:00 颁奖', '05:30 gates　08:00 judging　13:30–17:00 awards'),
      heroTickets: b('主展门票已开售', 'Sunday tickets on sale'),
      heroPrimary: b('官方购票', 'Official tickets'),
      heroSecondary: b('票种对照', 'Compare tickets'),
      heroFineprint: b('8 月 1 日起普通票调至 {price}。青年票共 500 张，入场须出示年龄证明。', 'General admission rises to {price} on August 1. The 500 youth tickets require proof of age at entry.'),
      heroGA: b('普通票', 'General'),
      heroYouth: b('13–21 岁', 'Ages 13–21'),
      heroChildren: b('12 岁及以下随持普通票的成人免费入场。', 'Children 12 and under enter free with a general admission adult.'),
      checkedLabel: b('核对日期', 'Checked'),
      calendarTitle: b('8 月日程', 'August calendar'),
      calendarIntro: b('7 项主活动及纪念品馆 · 加州时间 PDT', 'Seven signature events and the merchandise pavilion. All times are local (PDT).'),
      calendarFilter: b('按日期筛选八月活动', 'Filter August events by date'),
      allDays: b('全部', 'All'),
      eventUnit: b('项活动', 'events'),
      dayLink: b('8 月', 'Aug'),
      admissionRules: b('主展入场规则', 'Sunday ticket policies'),
      priceIntro: b('美元标价。实际余票及结算总额以主办方售票页为准。', 'Listed in USD. Check availability and the final total at checkout.'),
      prices: b('主展票价', 'Sunday admission'),
      priceChange: b('2027 年 8 月 1 日起', 'From August 1, 2027'),
      auctionRates: b('拍卖另行收费', 'Auction admission is separate'),
      frameworkTitle: b('七个特色主题', 'Seven featured themes'),
      frameworkIntro: b('主办方已公布 23 个拟设评审组。部分主题跨两个组，最终分组仍可能调整。', 'The organizer lists 23 proposed judging classes. Some features span two classes. The final lineup may change.'),
      allClasses: b('查看全部 23 个拟设评审组', 'All 23 proposed judging classes'),
      visitTitle: b('观展与抵达', 'Plan your visit'),
      visitIntro: b('官网文字已更新至 2027 年，部分下载附件和外部票务链接仍指向上一届。', 'The main guidance is for 2027. Some downloads and external ticket links still lead to the previous edition.'),
      moduleNeeds: b('尚待确认', 'Still to be confirmed'),
      moduleSources: b('资料来源', 'Sources'),
      watchTitle: b('官方入口', 'Official links'),
      sourceWatchpoint: b('留意年份', 'Check the year'),
      archiveTitle: b('2026 档案', '2026 archive'),
      archiveBody: b('上届路线和停车信息仅供回顾。档案中的官网链接可能已切换到下一届。', 'The archive records last year’s routes and parking. Its external links may already show a later edition.'),
      footerDisclaimer: b('CuriousArc 独立整理，与主办方无隶属关系。行程变动请以官方公告为准。', 'CuriousArc is an independent guide, unaffiliated with the organizers. Check official notices for changes.'),
      contact: b('指南反馈', 'Guide feedback')
    },
    // The public calendar lists the Merchandise Pavilion separately from the seven signature events.
    // Slots cover the five days when these events take place at Pebble Beach.
    confirmedEvents: [
      {
        id: 'motoring-classic',
        title: b('Motoring Classic', 'Motoring Classic'),
        location: b('Casa Palmero 抵达仪式', 'Arrival at Casa Palmero'),
        access: b('可迎接车队', 'Welcome the cars'),
        startDate: '2027-08-02', endDate: '2027-08-11',
        slots: { 11: hours('16:00 / 16:30', '预计抵达，待定', 'Arrival, tentative') },
        details: b('8 月 2 日集结，3 日出发，11 日抵达 Casa Palmero。活动页写 Seattle、16:00 抵达，参赛者页写 Kirkland、16:30 抵达。两页均注明时间可能调整。', 'The group gathers August 2, leaves August 3 and reaches Casa Palmero August 11. The public schedule gives Seattle and a 16:00 arrival. Participant information gives Kirkland and 16:30. Both are estimates.'),
        sourceIds: ['official-motoring-event', 'official-motoring-info'], checkedOn
      },
      {
        id: 'pebble-beach-auctions',
        title: b('Gooding Christie’s 拍卖', 'Gooding Christie’s Auctions'),
        location: b('Parc du Concours', 'Parc du Concours'),
        access: b('单独购票', 'Separate ticket'),
        startDate: '2027-08-11', endDate: '2027-08-14',
        slots: {
          11: hours('10:00–18:00', '预展', 'Viewing'),
          12: hours('09:00–18:00', '预展', 'Viewing'),
          13: hours('09:00–21:00', '预展 · 16:00 开拍', 'View · sale 16:00'),
          14: hours('09:00–17:00', '预展 · 11:00 开拍', 'View · sale 11:00')
        },
        details: b('拍卖场位于 Stevenson Drive 与 Portola Road 交会处。周五 16:00、周六 11:00 开拍。预展及拍卖入场券与竞价登记由拍卖行单独办理。', 'Find the auction at Stevenson Drive and Portola Road. Bidding starts Friday at 16:00 and Saturday at 11:00. The auction house handles admission and bidder registration separately.'),
        sourceIds: ['official-auctions', 'gooding-auctions'], checkedOn
      },
      {
        id: 'tour-delegance',
        title: b('Tour d’Elegance 巡游', 'Tour d’Elegance'),
        location: b('Portola Road 起终点', 'Start and finish on Portola Road'),
        access: b('免费观赏', 'Free to watch'),
        startDate: '2027-08-12', endDate: '2027-08-12',
        slots: { 12: hours('07:00–12:00', '09:30 发车', 'Start 09:30') },
        details: b('车辆在 07:00 前开始集结，09:30 出发，约中午返回。时刻可能调整。巡游仅限入选车辆参加，沿途可免费观赏。', 'Cars start lining up before 07:00, depart at 09:30 and return around noon. Times may change. Only entrants drive the Tour. Spectators may watch for free.'),
        sourceIds: ['official-tour', 'official-faq'], checkedOn
      },
      {
        id: 'retroauto',
        title: b('RetroAuto 收藏品展', 'RetroAuto'),
        location: b('Concours Village', 'Concours Village'),
        access: b('免费', 'Free'),
        startDate: '2027-08-12', endDate: '2027-08-15',
        slots: { 12: hours('08:00 / 09:00', '开门待定 · 18:00 闭馆', 'Start TBD · ends 18:00'), 13: openHours('09:00–18:00'), 14: openHours('09:00–18:00'), 15: openHours('08:00–18:00') },
        details: b('汽车收藏品、书刊与艺术品展售。周四开门时间在活动页为 08:00，官方常见问题页为 09:00，两处均写 18:00 闭馆。', 'Automotive art, literature and collectibles. The event page gives 08:00 for Thursday opening and the FAQ gives 09:00. Both list an 18:00 close.'),
        sourceIds: ['official-retroauto', 'official-faq'], checkedOn
      },
      {
        id: 'classic-car-forum',
        title: b('Classic Car Forum 论坛', 'Classic Car Forum'),
        location: b('Concours Village', 'Concours Village'),
        access: b('夏季开票', 'Summer release'),
        startDate: '2027-08-12', endDate: '2027-08-14',
        slots: { 12: null, 13: null, 14: null },
        details: b('周四至周六举办。主办方预计于 2027 年夏季开放论坛购票，具体场次、嘉宾与费用尚待公布。', 'Thursday through Saturday. Forum tickets are due in summer 2027. Session times, guests and prices are still pending.'),
        sourceIds: ['official-forum', 'official-forum-tickets'], checkedOn
      },
      {
        id: 'concours-village',
        title: b('Concours Village 展区', 'Concours Village'),
        location: b('Forest Lake Rd × Stevenson Dr', 'Forest Lake Rd × Stevenson Dr'),
        access: b('免费', 'Free'),
        startDate: '2027-08-12', endDate: '2027-08-15',
        slots: { 12: openHours('08:00–18:00'), 13: openHours('09:00–18:00'), 14: openHours('09:00–18:00'), 15: openHours('08:00–18:00') },
        details: b('公众可免费进入品牌展区。展区内设有 RetroAuto 和论坛，论坛须另查票务。周日网约车接送点也在这里。', 'The manufacturer displays are free to visit. The village also hosts RetroAuto and the separately ticketed Forum. Sunday rideshare uses this location.'),
        sourceIds: ['official-village', 'official-directions'], checkedOn
      },
      {
        id: 'concours-delegance',
        title: b('Concours d’Elegance 主展', 'Concours d’Elegance'),
        location: b('Pebble Beach 第 18 球道', '18th fairway at Pebble Beach'),
        access: b('凭票入场', 'Ticket required'),
        startDate: '2027-08-15', endDate: '2027-08-15',
        slots: { 15: hours('05:30–17:00', '08:00 评审', 'Judging 08:00') },
        details: b('持票观众 05:30 入场，08:00 开始评审，13:30–17:00 举行颁奖仪式并直播。贵宾接待区的开放时间晚于展场。', 'Ticket holders enter at 05:30. Judging starts at 08:00, with awards and the live show from 13:30 to 17:00. VIP hospitality opens later than the field.'),
        sourceIds: ['official-concours', 'official-tickets', 'pebble-resort'], checkedOn
      }
    ],
    pavilion: {
      id: 'merchandise-pavilion',
      title: b('Merchandise Pavilion 纪念品馆', 'Merchandise Pavilion'),
      location: b('游客中心旁', 'Beside the Visitor Center'),
      access: b('免费', 'Free'),
      startDate: '2027-08-12', endDate: '2027-08-15',
      slots: { 12: openHours('09:00–18:00'), 13: openHours('09:00–18:00'), 14: openHours('09:00–18:00'), 15: openHours('09:00–18:00') },
      details: b('Ralph Lauren 呈现的官方纪念品馆紧邻 Pebble Beach 游客中心。主办方将它单独列在七项主活动之外。', 'The Ralph Lauren merchandise pavilion is next to the Pebble Beach Visitor Center. It is listed separately from the seven signature events.'),
      sourceIds: ['official-pavilion', 'official-directions'], checkedOn
    },
    // Each price links to a dated 2027 product or announcement. USD amounts are list prices, not availability.
    tickets: [
      { ...ticket('general', '普通票', 'General admission', 595, 'ticket-general', '含普通停车、场内接驳、展场、概念车草坪及活动手册。', 'Includes parking, local shuttle, show field, Concept Lawn and event program.'), increase: { date: '2027-08-01', usd: 695 } },
      ticket('youth', '青年票 · 13–21 岁', 'Youth · ages 13–21', 200, 'ticket-youth', '限量 500 张，先到先得。余票以票务系统为准，入场查验年龄证明。', 'Limited to 500 tickets, first come, first served. Check current availability with the seller. Bring proof of age.'),
      ticket('club', 'Club d’Elegance', 'Club d’Elegance', 1400, 'ticket-club', '09:00 开放，接驳至 Parc du Concours 帐篷。12 岁及以下随付费成人免费入场。', 'Opens at 09:00. Shuttle to the tent at Parc du Concours. Children 12 and under enter free with a paying adult.'),
      ticket('venue', 'The Venue', 'The Venue', 2250, 'ticket-venue', '10:30 开放，俯瞰概念车草坪。', 'Opens at 10:30 above the Concept Lawn.'),
      ticket('gallery', 'Concours Gallery', 'Concours Gallery', 2750, 'ticket-gallery', '10:30 开放，可观赏概念车草坪与第一球道展车。', 'Opens at 10:30 overlooking the Concept Lawn and First Fairway.'),
      ticket('patio', 'Patron’s Patio', 'Patron’s Patio', 3850, 'ticket-patio', '10:30 开放，紧邻颁奖坡道的户外席。', 'Opens at 10:30 with outdoor seating beside the Awards Ramp.'),
      ticket('chairman', 'Chairman’s Hospitality', 'Chairman’s Hospitality', 5300, 'ticket-chairman', '10:30 开放，The Lodge 内 Stillwater 餐厅，可俯瞰展场与颁奖坡道。', 'Opens at 10:30 at Stillwater in The Lodge, facing the show field and Awards Ramp.')
    ],
    auctionTickets: [
      ticket('auction', '拍卖入场券', 'Auction admission', 50, 'gooding-auctions', '每张限一人，含预展与拍卖，仅收信用卡。未满 12 岁免费。', 'One person for viewing and auction days. Credit card only. Children under 12 enter free.'),
      ticket('bidder', '竞买登记', 'Bidder registration', 200, 'gooding-auctions', '含两人预展和拍卖入场资格。预留座位视供应情况而定。', 'Admits two to viewing and auction days. Reserved seats are subject to availability.')
    ],
    // Class codes are transcribed from the prospective entrant list, not a list of accepted cars.
    classes: [
      ['A', b('古董车', 'Antique')],
      ['B-1', b('前舱敞开式轿车 · 古董与早期车型', 'Open-front town cars · Antique and Vintage')],
      ['B-2', b('前舱敞开式轿车 · 经典时期及以后', 'Open-front town cars · Classic and later')],
      ['C', b('美国经典车', 'American Classic')],
      ['D', b('Packard', 'Packard')],
      ['E', b('Harley Earl 与通用汽车设计部门百年', 'Harley Earl and GM Art & Colour centennial')],
      ['G', b('Duesenberg', 'Duesenberg')],
      ['H', b('战前 Rolls-Royce', 'Prewar Rolls-Royce')],
      ['I', b('战前 Mercedes-Benz', 'Prewar Mercedes-Benz')],
      ['J', b('欧洲经典车', 'European Classic')],
      ['K-1', b('战前 Delage 赛车', 'Prewar Delage racing')],
      ['K-2', b('Delage', 'Delage')],
      ['K-3', b('Delahaye', 'Delahaye')],
      ['L-1', b('战前原状保存车', 'Prewar preservation')],
      ['L-2', b('战后原状保存车', 'Postwar preservation')],
      ['M-1', b('Ferrari 赛车', 'Ferrari competition')],
      ['M-2', b('Ferrari GT', 'Ferrari grand touring')],
      ['M-3', b('Ferrari F40 四十周年', 'Ferrari F40 at 40')],
      ['N', b('Mille Miglia 百年', 'Mille Miglia centennial')],
      ['O-1', b('战后运动赛车', 'Postwar sports racing')],
      ['O-2', b('战后运动旅行车', 'Postwar sports touring')],
      ['O-3', b('战后豪华旅行车', 'Postwar luxury touring')],
      ['S', b('意式海滩车', 'La Dolce Vita beach cars')]
    ],
    featured: [
      { codes: ['M-3'], title: b('Ferrari F40 四十周年', 'Ferrari F40 at 40'), note: b('从前身 288 GTO Evoluzione 到 LM 和 GTE 赛车版本。', 'From the 288 GTO Evoluzione precursor to LM and GTE racing variants.') },
      { codes: ['N'], title: b('Mille Miglia 百年', 'Mille Miglia centennial'), note: b('首次单设意大利千里赛组，并设 1000 Miglia 奖杯。', 'The Italian road race gets its first dedicated class here and a 1000 Miglia Trophy.') },
      { codes: ['E'], title: b('Harley Earl 与通用设计百年', 'Harley Earl and GM design'), note: b('纪念 1927 年通用汽车成立艺术与色彩部门。', 'A century since GM formed its Art and Colour Section in 1927.') },
      { codes: ['K-1', 'K-2'], title: b('Delage', 'Delage'), note: b('战前赛车独立成组，纪念 1927 年大奖赛夺冠。', 'A separate racing class marks a century since the 1927 championship.') },
      { codes: ['K-3'], title: b('Delahaye', 'Delahaye'), note: b('以法国车身制造商为底盘定制的流线造型为看点。', 'French coachbuilders shaped these streamlined bodies around a bare chassis.') },
      { codes: ['B-1', 'B-2'], title: b('前舱敞开式轿车', 'Open-front town cars'), note: b('司机坐在敞开前舱，后方乘员舱封闭。按年代分为两组。', 'The chauffeur sits in the open ahead of an enclosed passenger cabin. Two classes divide the eras.') },
      { codes: ['S'], title: b('意式海滩车', 'La Dolce Vita beach cars'), note: b('从基于 Fiat 500 改造的 Jolly 看战后意大利的海滩车。', 'Beach cars of postwar Italy, including the Fiat 500–based Jolly.') }
    ],
    classSourceIds: ['official-classes', 'official-entrants', 'official-miglia'],
    modules: [
      {
        id: 'calendar', icon: '01', status: 'partial',
        title: b('8 月日程', 'August calendar'),
        summary: b('长途车队 8 月 2 日集结，11 日抵达 Pebble Beach。', 'The Motoring Classic gathers August 2 and arrives at Pebble Beach on August 11.'),
        facts: [
          fact('官方日历列有七项主活动和纪念品馆。', 'The official calendar lists seven signature events and the merchandise pavilion.', 'official-calendar')
        ],
        needs: [b('车队抵达和 RetroAuto 周四开门时间各有两个官方版本。', 'Arrival and RetroAuto’s Thursday opening times differ by source. Forum times are pending.')],
        sourceIds: ['official-calendar']
      },
      {
        id: 'tickets', icon: '02', status: 'partial',
        title: b('门票与准入', 'Tickets and admission'),
        summary: b('周日主展已于 2026 年 11 月 24 日开售。拍卖与论坛单独售票。', 'Sunday ticket sales opened November 24, 2026. The auction and Forum are ticketed separately.'),
        facts: [
          fact('持普通票的成人可免费携带 12 岁及以下儿童。青年票适用于 13–21 岁。', 'Children aged 12 or under enter free with a general admission adult. Youth tickets cover ages 13–21.', 'official-tickets', 'ticket-youth', 'youth-quota'),
          fact('电子票可打印或存入手机钱包。找不到购票邮件时，可在主办方票务支持页申请重发。扫码入场后须佩戴腕带。', 'Print the ticket or save it to your mobile wallet. If the email is missing, request a resend from the organizer’s ticket support page. Wear your wristband after entry.', 'official-faq', 'ticket-support'),
          fact('展场允许婴儿车，大型推车通行不便。场馆和接驳车不接待宠物，为残障人士提供协助的受训服务动物可随行。', 'Strollers are allowed, though large ones can be hard to maneuver. Venues and shuttles welcome trained service animals assisting people with disabilities. Pets must stay home.', 'official-faq'),
          fact('主展门票及论坛报名均不退款。转让须先获主办方批准，再通过票务账户或邮件链接办理。', 'Concours tickets and Forum registrations are nonrefundable. Get the organizer’s approval before transferring a ticket through your account or the emailed link.', 'ticket-terms', 'official-faq', 'ticket-refunds'),
          fact('Club d’Elegance、The Venue、Patron’s Patio、Chairman’s Hospitality 和论坛只可转给同场观众，须在活动日前将新持有人信息告知主办方。', 'For Club d’Elegance, The Venue, Patron’s Patio, Chairman’s Hospitality and Forum registrations, transfers are for the same event only. Notify the Concours office of the new holder before the event day.', 'ticket-refunds'),
          fact('五种贵宾票含主展、餐饮及指定停车证，每购 1–4 张配一张停车证。接待区开放前可先凭票进入展场。', 'All five VIP packages include show admission, food and drinks, and one parking pass per one to four tickets. You can enter the show field before hospitality opens.', 'ticket-club', 'ticket-venue', 'ticket-gallery', 'ticket-patio', 'ticket-chairman', 'official-faq')
        ],
        needs: [b('论坛预计在 2027 年夏季开票，场次、票价待公布。', 'Forum tickets are expected in summer 2027. Session times and prices are pending.')],
        sourceIds: ['official-tickets', 'ticket-support', 'youth-quota', 'official-faq', 'ticket-terms', 'ticket-refunds', 'official-forum-tickets']
      },
      {
        id: 'tour', icon: '01', status: 'partial',
        title: b('观看巡游', 'Watch the Tour'),
        summary: b('8 月 12 日周四，Portola Road，09:30 发车。', 'Thursday, August 12 on Portola Road. Cars depart at 09:30.'),
        facts: [
          fact('车辆在 07:00 前开始排队，约中午返回。公众可免费观看，现场按路牌停车。', 'Cars start queuing before 07:00 and return around noon. Spectators watch for free. Follow parking signs inside Pebble Beach.', 'official-tour', 'official-directions'),
          fact('交通与地图页的巡游路线下载仍是 2026 年文件。', 'The Tour map download on the directions page still shows the 2026 route.', 'official-directions')
        ],
        needs: [b('2027 年路线、沿途观赏点与临时改道。', 'The 2027 route, viewing points and any diversions.')],
        sourceIds: ['official-tour', 'official-directions', 'official-updates']
      },
      {
        id: 'brands', icon: '02', status: 'partial',
        title: b('免费展区与试驾', 'Free displays and drives'),
        summary: b('8 月 12–15 日，Concours Village、RetroAuto 与纪念品馆免费。', 'August 12–15. Concours Village, RetroAuto and the merchandise pavilion are free.'),
        facts: [
          fact('品牌展区位于 Forest Lake Road 与 Stevenson Drive 交会处，拍卖场对面。试乘试驾和私人接待的资格须向相应品牌确认。', 'The manufacturer displays are opposite the auction site at Forest Lake Road and Stevenson Drive. Check eligibility with each brand for drives and private hospitality.', 'official-village', 'official-directions'),
          fact('纪念品馆位于游客中心旁。RetroAuto 在 Concours Village 内，周四开馆时间有两种说法。', 'The merchandise pavilion is beside the Visitor Center. RetroAuto is in Concours Village. Its official pages disagree on Thursday opening.', 'official-pavilion', 'official-retroauto', 'official-faq')
        ],
        needs: [b('2027 年品牌展位、试驾时段和预约条件。官网试驾表仍标为 2026。', 'Brand displays, test drives and booking terms for 2027. The posted drive schedule is still labeled 2026.')],
        sourceIds: ['official-village', 'official-retroauto', 'official-pavilion', 'official-faq', 'official-home']
      },
      {
        id: 'parking', icon: '03', status: 'partial',
        title: b('普通与无障碍停车', 'Parking and accessibility'),
        summary: b('普通票含停车和场内接驳。周日无障碍停车点改在 Bird Rock。', 'General admission includes parking and local shuttles. Sunday accessible parking moves to Bird Rock.'),
        facts: [
          fact('普通票观众按工作人员引导停车，再乘接驳车抵达 Concours Village。贵宾票停车证代码在活动前 30 天开放。', 'General admission guests park as directed and take a shuttle to Concours Village. VIP digital parking codes become available 30 days before the event.', 'official-directions', 'official-faq'),
          fact('拍卖预展及拍卖期间（8 月 11–14 日），Gooding 指引访客从 Forest Lake Road 进入 Lot 12。满位后按指示转至 Alva Lane 的 Lot 8。周五 15:00 起另开放练习场，经 Lot 8 进入。', 'For Gooding events on August 11–14, enter Lot 12 from Forest Lake Road. Overflow goes to Lot 8 on Alva Lane. On Friday, the driving range opens at 15:00 via Lot 8.', 'gooding-auctions'),
          fact('持政府签发的无障碍停车牌者按 ADA 标识行驶。8 月 12–14 日使用 Portola Road 旁的 Lot 9，15 日使用 17-Mile Drive 的 Bird Rock，提供免费接驳。', 'With a state-issued accessible parking placard, follow ADA signs to Lot 9 off Portola Road on August 12–14 or Bird Rock on 17-Mile Drive on August 15. Accessible shuttles are complimentary.', 'official-directions'),
          fact('需要轮椅请自备，现场不提供租赁。观众不能使用高尔夫球车。', 'Bring your own wheelchair if needed. There are no rentals and guests cannot use golf carts.', 'official-faq'),
          fact('颁奖坡道前没有固定座位。周日可带毯子或座面离地不超过 6 英寸（约 15 厘米）的矮椅，先到先得。', 'There are no fixed seats by the awards ramp. On Sunday, bring a blanket or a low chair with a seat no higher than 6 inches (about 15 cm). Space is first come, first served.', 'official-faq')
        ],
        needs: [b('官网的汽车周、展区、巡游、普通停车和无障碍接驳五张图仍为 2026 版。', 'The week, village, Tour, general parking and accessible shuttle maps still show the 2026 edition.'),
          b('拍卖行对周日停车证的日期标注前后不一。8 月 15 日主展请按主办方交通指引和现场标识行驶。', 'Gooding’s Sunday parking pass dates conflict. Follow the Concours directions and on-site signs on August 15.')],
        sourceIds: ['official-directions', 'official-faq', 'gooding-auctions']
      },
      {
        id: 'commute', icon: '04', status: 'partial',
        title: b('道路、接驳与网约车', 'Road access, shuttles and rideshare'),
        summary: b('8 月 12–15 日，17-Mile Drive 限制与活动无关的车辆进入。', 'August 12–15. Restrictions on unrelated traffic apply on 17-Mile Drive.'),
        facts: [
          fact('活动访客、居民、俱乐部会员及已有正常通行证者可按规则进入。周日网约车统一在 Concours Village 上下客。', 'Event visitors, residents, club members and regular pass holders retain access. Sunday rideshare pickup and drop-off is at Concours Village.', 'official-directions'),
          fact('8 月 15 日另有收费接驳车从 Carmel Plaza 的 Ocean 与 Mission 路口出发。主办方列有预售和当日购票方式，但链接仍指向 2026 年。', 'A separate paid shuttle is announced for August 15 from Carmel Plaza at Ocean and Mission. The organizer lists advance and on-site sales, but its booking link still opens the 2026 event.', 'official-directions')
        ],
        needs: [b('Carmel 往返班次、票价及 2027 年购票链接。', 'Carmel departure and return times, fares and the 2027 booking link.')],
        sourceIds: ['official-directions', 'official-updates']
      },
      {
        id: 'stay', icon: '05', status: 'partial',
        title: b('住宿与团体房源', 'Accommodation and room blocks'),
        summary: b('主办方协议房覆盖 8 月 12–16 日，至少四晚。', 'Official room blocks require a minimum four-night stay, August 12–16.'),
        facts: [
          fact('主办方列出的观众协议酒店为 Monterey Plaza Hotel & Spa 和 Lighthouse Lodge & Cottages。可在住宿页提交询问。', 'The organizer lists spectator blocks at Monterey Plaza Hotel & Spa and Lighthouse Lodge & Cottages. Use the accommodation form for inquiries.', 'official-accommodations'),
          fact('The Lodge、The Inn at Spanish Bay 和 Casa Palmero 在活动期间留给参赛者、工作人员与赞助商。', 'The Lodge, The Inn at Spanish Bay and Casa Palmero are reserved for entrants, officials and sponsors during the event.', 'official-accommodations')
        ],
        needs: [b('协议价、税费、空房、取消条款及个别酒店的实际入住要求，请向主办方确认。', 'Confirm rates, taxes, availability, cancellation terms and hotel-specific requirements with the organizer.')],
        sourceIds: ['official-accommodations']
      }
    ],
    sources: [
      source('official-home', 'Concours 首页', 'Concours home', '/'),
      source('official-calendar', '官方活动日历', 'Event calendar', 'event-calendar/', true),
      source('official-tickets', '主展购票', 'Concours tickets', 'plan-your-visit/tickets/', true),
      source('official-classes', '特色组别', 'Featured classes', 'cars/2027-featured-classes/', true),
      source('official-entrants', '参赛组别目录', 'Entrant class list', 'participants/entrants/'),
      source('official-miglia', '千里赛百年公告', 'Mille Miglia announcement', 'media-press/pebble-beach-concours-delegance-collaborates-with-1000-miglia-to-celebrate-historic-100-year-milestone/'),
      source('official-faq', '常见问题', 'Visitor FAQ', 'plan-your-visit/faqs/', true),
      source('official-directions', '交通与地图', 'Parking and maps', 'plan-your-visit/directions-parking-event-maps/', true),
      source('official-accommodations', '住宿询问', 'Accommodation requests', 'plan-your-visit/accommodations/', true),
      source('official-updates', '临时公告', 'Event alerts', 'updates/', true, 'watchpoint'),
      source('official-motoring-event', '公开日程', 'Public schedule', 'event/pebble-beach-motoring-classic/'),
      source('official-motoring-info', '参赛者日程', 'Participant schedule', 'participants/pebble-beach-motoring-classic-information/'),
      source('official-auctions', '拍卖日程', 'Auction schedule', 'event/pebble-beach-auctions-presented-by-gooding-company-2/'),
      source('gooding-auctions', 'Gooding Christie’s 2027', 'Gooding Christie’s 2027', 'https://www.goodingco.com/auction/pebble-beach-auctions-2027'),
      source('official-tour', '巡游日程', 'Tour schedule', 'event/pebble-beach-tour-delegance/'),
      source('official-retroauto', 'RetroAuto', 'RetroAuto', 'event/pebble-beach-retroauto/'),
      source('official-forum', '论坛日程', 'Forum schedule', 'event/pebble-beach-classic-car-forum/'),
      source('official-forum-tickets', '论坛票务', 'Forum tickets', 'events/pebble-beach-classic-car-forum/'),
      source('official-village', 'Concours Village', 'Concours Village', 'event/concours-village/'),
      source('official-pavilion', '纪念品馆', 'Merchandise pavilion', 'event/pebble-beach-concours-merchandise-pavilion/'),
      source('official-concours', '主展日程', 'Sunday schedule', 'event/pebble-beach-concours-delegance/'),
      source('pebble-resort', '举办地', 'Host resort', 'https://www.pebblebeach.com/events/concours-delegance/'),
      source('ticket-general', '普通票', 'General admission', 'plan-your-visit/tickets/general-admission-tickets/'),
      source('youth-quota', '青年票发行量', 'Youth allocation', 'chairmans-message/from-the-drivers-seat/'),
      source('ticket-support', '主办方票务支持 · 补发门票', 'Ticket support · Resend tickets', 'https://tickets.pebblebeachconcours.net/support'),
      source('ticket-terms', '售票条款', 'Ticket terms', 'https://tickets.pebblebeachconcours.net/agb'),
      source('ticket-refunds', '退改与转让', 'Refunds and transfers', 'https://tickets.pebblebeachconcours.net/p/refund-policy'),
      source('ticket-youth', '青年票公告', 'Youth ticket announcement', 'events/pebble-beach-concours-delegance-announces-new-youth-tickets/'),
      source('ticket-club', 'Club d’Elegance', 'Club d’Elegance', 'plan-your-visit/tickets/club-delegance-tickets/'),
      source('ticket-venue', 'The Venue', 'The Venue', 'plan-your-visit/tickets/venue-above-the-concept-lawn-tickets/'),
      source('ticket-gallery', 'Concours Gallery', 'Concours Gallery', 'plan-your-visit/tickets/concours-gallery-at-the-gallery-cafe-tickets/'),
      source('ticket-patio', 'Patron’s Patio', 'Patron’s Patio', 'plan-your-visit/tickets/patrons-patio-tickets/'),
      source('ticket-chairman', 'Chairman’s Hospitality', 'Chairman’s Hospitality', 'plan-your-visit/tickets/chairmans-hospitality-at-the-lodge-tickets/')
    ]
  };
})();
