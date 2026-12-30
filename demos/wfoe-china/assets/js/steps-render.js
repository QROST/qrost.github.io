// Company routes are independent. A missing checklist can be retried without
// resetting the active tab, other routes, the calculator, or language.
(function () {
    const sources = {
        "access": {
            "url": "https://www.ndrc.gov.cn/xxgk/zcfb/fzggwl/202409/t20240907_1392875_ext.html",
            "zh": "外资准入清单 · 2024",
            "en": "FDI list · 2024"
        },
        "market": {
            "url": "https://www.ndrc.gov.cn/xxgk/zcfb/ghxwj/202504/t20250424_1397358.html?xxgkhide=1",
            "zh": "市场准入清单 · 2025",
            "en": "Market access · 2025"
        },
        "license": {
            "url": "https://ghzrzyw.beijing.gov.cn/zhengwuxinxi/zcfg/gz/202607/t20260722_4778071.html",
            "zh": "建设工程勘察设计资质规定",
            "en": "Design qualification rules"
        },
        "forms": {
            "url": "https://www.jhs.gov.cn/scjdglj/fdzdgknr/bsfw/qyzcjgrbszn/360005061.html",
            "zh": "登记规范 · 2026",
            "en": "SAMR forms · 2026"
        },
        "reg": {
            "url": "https://app.www.gov.cn/govdata/gov/202108/24/475109/article.html",
            "zh": "市场主体登记条例",
            "en": "Registration regulations"
        },
        "fee": {
            "url": "https://m.mof.gov.cn/zcfb/201412/t20141229_1173518.htm",
            "zh": "财政部 · 收费项目",
            "en": "MOF fee schedule"
        },
        "apo": {
            "url": "https://www.mfa.gov.cn/wjbxw_new/202310/t20231023_11165858.shtml",
            "zh": "外交部 · 附加证明书",
            "en": "MFA · Apostilles"
        },
        "law": {
            "url": "https://www.wxbh.gov.cn/doc/2024/07/17/4353231.shtml",
            "zh": "公司法",
            "en": "Company Law"
        },
        "transition": {
            "url": "https://xzfg.moj.gov.cn/mobile/law/detail?LawID=1727",
            "zh": "国务院令第 784 号",
            "en": "Decree 784"
        },
        "rules": {
            "url": "https://scjgj.cq.gov.cn/zz/wsjjjskfq/zwgk/zcwj_146797/202502/t20250214_14307807.html",
            "zh": "公司登记管理实施办法",
            "en": "Company registration rules"
        },
        "fdi": {
            "url": "https://www.mofcom.gov.cn/zfxxgk/zc/gz/art/2021/art_d12db5f04f8444f894ec5723b7e0e0be.html",
            "zh": "外商投资信息报告办法",
            "en": "FDI reporting rules"
        },
        "ubo": {
            "url": "https://jrj.sh.gov.cn/YWTBZCCX166/20240506/fe258503a94f433da0b834ef4977260e.html",
            "zh": "受益所有人信息管理办法",
            "en": "Beneficial ownership rules"
        },
        "ins": {
            "url": "https://xzfg.moj.gov.cn/front/law/detail?LawID=1693&Query=",
            "zh": "社会保险经办条例 §6",
            "en": "Social insurance §6"
        },
        "housing": {
            "url": "https://xzfy.moj.gov.cn/c/2021-01-17/488809.shtml",
            "zh": "住房公积金条例 §14–15",
            "en": "Housing fund §14–15"
        },
        "annual": {
            "url": "https://www.wnd.gov.cn/doc/2024/04/19/4291921.shtml",
            "zh": "企业信息公示条例",
            "en": "Disclosure rules"
        },
        "fx": {
            "url": "https://www.safe.gov.cn/safe/2024/0412/24230.html",
            "zh": "外汇局 · 资本项目",
            "en": "SAFE · Capital accounts"
        },
        "invoice": {
            "url": "https://fgk.chinatax.gov.cn/zcfgk/c100012/c5236067/content.html",
            "zh": "税务总局 · 数电发票",
            "en": "STA · Digital invoices"
        },
        "vat": {
            "url": "https://guangdong.chinatax.gov.cn/gdsw/yjsw_yhssyshj2024_zcwj_tgfgzl/2026-01/04/content_3259b76cf1694b049fde16c93a251556.shtml",
            "zh": "增值税法",
            "en": "VAT Law"
        },
        "vat26": {
            "url": "https://shanghai.chinatax.gov.cn/zcfw/zcfgk/zzs/202602/t479283.html",
            "zh": "财政部、税务总局 · 2026",
            "en": "VAT transition · 2026"
        },
        "employee": {
            "url": "https://www.gskanglexian.gov.cn/klx/zfxxgk/xzbmxxgk/xzrmzf/yzz/fdzdgknr/SHBX/art/2026/art_62d403ecba1d46b6b9540f319484c77a.html",
            "zh": "社会保险法 §58",
            "en": "Social Insurance Law §58"
        },
        "work": {
            "url": "https://ch.china-embassy.gov.cn/chn/ls_fw_s/flfgmqxy/202608/t20260821_12008304.htm",
            "zh": "出境入境管理法 §41",
            "en": "Exit and Entry Law §41"
        },
        "cit": {
            "url": "https://jgxt.mof.gov.cn/webfile/flfg/2019-07-25/40.html",
            "zh": "企业所得税法",
            "en": "Corporate Income Tax Law"
        },
        "sme": {
            "url": "https://fgk.chinatax.gov.cn/zcfgk/c102416/c5210453/content.html",
            "zh": "小型微利企业政策",
            "en": "Small enterprise relief"
        }
    };
    const routes = {
        mainland: {
            url: 'assets/data/wfoe-steps.json?v=b50e0b579240',
            mount: 'wfoe-steps-mount', fee: 'data-wfoe-money',
            phases: [[5, 'Planning', '筹备'], [10, 'Documents', '材料'], [13, 'Filing', '登记'],
                [18, 'Banking', '入资'], [20, 'Operations', '运营']]
        },
        domestic: {
            url: 'assets/data/domestic-steps.json?v=aeec5282cc97',
            mount: 'domestic-steps-mount', fee: 'data-domestic-fee',
            phases: [[3, 'Planning', '筹备'], [6, 'Filing', '登记'], [10, 'Operations', '运营']]
        },
        jv: {
            url: 'assets/data/joint-venture-steps.json?v=7cb7593794fc',
            mount: 'jv-steps-mount', fee: 'data-jv-money',
            phases: [[3, 'Partners', '合作'], [7, 'Filing', '登记'], [10, 'Capital', '入资'], [12, 'Operations', '运营']]
        }
    };
    const related = [
        [['s08', 'd03'], 'capital', 'Capital deadlines', '出资期限'],
        [['s09'], 'costs', 'Estimate hiring costs', '测算用工成本'],
        [['s11', 'd04', 'jv06'], 'owners', 'Beneficial owners', '受益所有人备案'],
        [['s12', 'd05', 'jv12'], 'annual', 'Annual reports', '年报时间'],
        [['s17', 'jv10'], 'disclosure', 'Capital disclosure', '公示要求'],
        [['s19', 'd08', 'jv08'], 'vat', 'VAT rates', '增值税规则'],
        [['s20', 'd09', 'jv11'], 'employer', 'Employment deadlines', '社保与公积金期限'],
        [['d10'], 'income', 'Corporate tax', '企业所得税']
    ];
    const tabs = Array.from(document.querySelectorAll('.step-item'));
    const filter = document.getElementById('stage-filter');
    const lang = window.ChinaBizI18n.getLang;
    const choose = (en, zh) => lang() === 'zh' ? zh : en;
    const pad = n => String(n).padStart(2, '0');
    const format = n => n.toLocaleString('en-US');
    let active = 'mainland';
    let exchange = 6.67;

    function element(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text != null) el.textContent = text;
        return el;
    }

    // Keep the original CNY assumptions independent of the optional USD feed.
    function price(fee, divisor, symbol) {
        if (fee.low == null) return '';
        const amount = n => format(Math.round(n / divisor));
        return symbol + amount(fee.low) + (fee.high == null ? '' : '–' + amount(fee.high));
    }

    function refreshFees(route) {
        route.rows?.forEach(function ({ item, money, converted }) {
            const fee = item.fee;
            money.replaceChildren();
            if (fee.low != null) money.append(element('strong', '', price(fee, 1, '¥')));
            money.append(element('span', '', fee[lang()]));
            converted.hidden = lang() === 'zh' || !fee.high;
            if (!converted.hidden) {
                const amount = '≈ ' + price(fee, exchange, '$') + ' · 1 USD ≈ ' + exchange.toFixed(2) + ' CNY';
                converted.textContent = amount;
                money.append(element('span', 'sr-only', amount));
            }
        });
    }

    function renderStep(route, item) {
        const details = element('details', 'wfoe-details');
        details.id = route.mount.split('-')[0] + '-' + item.id;
        const summary = element('summary', 'step-summary');
        const title = element('span', 'step-title');
        const number = element('span', 'num', pad(item.num));
        const money = element('span', 'step-money');
        money.setAttribute(route.fee, item.id);
        summary.append(number, title, money);
        const body = element('div', 'step-body');
        const text = element('p');
        const converted = element('p', 'step-usd');
        const links = element('div', 'sources');
        item.sources.forEach(function (id) {
            const link = element('a');
            link.dataset.source = id;
            link.href = sources[id].url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            links.append(link);
        });
        body.append(text, converted, links);
        const jump = related.find(([ids]) => ids.includes(item.id));
        if (jump) {
            const anchor = element('a', 'step-related');
            anchor.href = '#' + jump[1];
            body.append(anchor);
        }
        details.append(summary, body);
        return { details, item, money, title, text, converted, links, jump };
    }

    function localize(route) {
        route.rows?.forEach(function ({ item, title, text, links, details, jump }) {
            if (jump) details.querySelector('.step-related').textContent = choose(jump[2], jump[3]) + ' ↘';
            title.textContent = item.title[lang()];
            text.textContent = item.detail[lang()];
            for (const link of links.children) link.textContent = sources[link.dataset.source][lang()];
        });
        refreshFees(route);
        if (route.retry) route.retry.textContent = choose('Steps unavailable · Retry', '步骤加载失败，点击重试');
    }

    function showPhase(route, index) {
        route.phase = index;
        const start = route.phases[index - 1]?.[0] || 0;
        const end = route.phases[index]?.[0] ?? Infinity;
        route.rows?.forEach(({ details, item }) => {
            details.hidden = item.num <= start || item.num > end;
        });
        for (const button of filter.children) {
            button.setAttribute('aria-pressed', String(Number(button.dataset.phase) === index));
        }
    }

    function buildFilter() {
        const route = routes[active];
        filter.replaceChildren();
        if (!route) return;
        const phases = [...route.phases, [null, 'All', '全部']];
        phases.forEach(function ([end, en, zh], index) {
            const key = end == null ? -1 : index;
            const button = element('button', 'phase');
            button.type = 'button';
            button.dataset.phase = key;
            button.setAttribute('aria-controls', route.mount);
            const start = (phases[index - 1]?.[0] || 0) + 1;
            const range = end == null ? route.phases.at(-1)[0] : pad(start) + '–' + pad(end);
            button.append(element('span', '', choose(en, zh)), element('small', '', range));
            button.addEventListener('click', () => showPhase(route, key));
            filter.append(button);
        });
        showPhase(route, route.phase ?? 0);
    }

    function selectTab(tab) {
        active = tab.id.slice(4);
        tabs.forEach(function (item) {
            const selected = item === tab;
            item.setAttribute('aria-selected', String(selected));
            item.tabIndex = selected ? 0 : -1;
            document.getElementById(item.dataset.target).hidden = !selected;
        });
        document.querySelector('.route-grid').hidden = active === 'sar';
        document.querySelectorAll('[data-route]').forEach(el => { el.hidden = el.dataset.route !== active; });
        buildFilter();
    }

    tabs.forEach(function (tab, index) {
        tab.addEventListener('click', () => selectTab(tab));
        tab.addEventListener('keydown', function (event) {
            const destination = {
                ArrowLeft: (index + tabs.length - 1) % tabs.length,
                ArrowRight: (index + 1) % tabs.length,
                Home: 0, End: tabs.length - 1
            }[event.key];
            if (destination == null) return;
            event.preventDefault();
            selectTab(tabs[destination]);
            tabs[destination].focus();
        });
    });

    async function load(route) {
        const mount = document.getElementById(route.mount);
        mount.setAttribute('aria-busy', 'true');
        if (route.retry) route.retry.disabled = true;
        try {
            const response = await fetch(route.url);
            if (!response.ok) throw new Error('Request failed');
            const data = await response.json();
            if (data.length !== route.phases.at(-1)[0]) throw new Error('Incomplete checklist');
            route.rows = data.map(item => renderStep(route, item));
            route.retry = null;
            localize(route);
            mount.replaceChildren(...route.rows.map(row => row.details));
            if (routes[active] === route) showPhase(route, route.phase);
        } catch (error) {
            route.rows = null;
            route.retry = element('button', 'retry');
            route.retry.type = 'button';
            route.retry.addEventListener('click', () => load(route));
            localize(route);
            mount.replaceChildren(route.retry);
        } finally {
            mount.setAttribute('aria-busy', 'false');
        }
    }

    // Deep links from the deadline rail and calculator open the relevant clause.
    function reveal(id) {
        if (!id || id.length < 2) return;
        const detail = document.getElementById(id.slice(1));
        if (detail?.matches('details') && !detail.closest('.step-content')) detail.open = true;
    }
    document.addEventListener('click', event => {
        const anchor = event.target.closest('a[href^="#"]');
        if (anchor) reveal(anchor.hash);
    });
    window.addEventListener('hashchange', () => reveal(location.hash));
    reveal(location.hash);

    window.ChinaBizSteps = {
        refresh(rate) {
            if (rate === exchange) return;
            exchange = rate;
            Object.values(routes).forEach(refreshFees);
        }
    };
    window.addEventListener('china-biz-lang-change', () => {
        Object.values(routes).forEach(localize);
        buildFilter();
    });
    selectTab(tabs[0]);
    Object.values(routes).forEach(load);
})();
