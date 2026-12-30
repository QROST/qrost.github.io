document.addEventListener('DOMContentLoaded', () => {

    function tr(key, en) {
        if (typeof window.ChinaBizI18n !== 'undefined' && window.ChinaBizI18n.getLang() === 'zh' && window.ChinaBizI18n.zh[key]) {
            return window.ChinaBizI18n.zh[key];
        }
        return en;
    }

    // A reference exchange rate affects currency conversion only. The salary
    // and rent inputs keep their historical vintage.
    const FALLBACK_USD_CNY = 6.67;
    let exchangeRate = FALLBACK_USD_CNY;
    let exchangeRateLoaded = false;
    let exchangeRateFetchSettled = false; // true after first fetch attempt resolves either way
    let exchangeDate = '';

    function effectiveExchangeRate() {
        return typeof exchangeRate === 'number' && exchangeRate > 0 && exchangeRate < 100
            ? exchangeRate
            : FALLBACK_USD_CNY;
    }

    function updateFxLabel() {
        const trigger = document.getElementById('fx-info-trigger');
        const tooltip = document.getElementById('fx-info-tooltip');
        const chip = document.getElementById('fx-status-chip');
        if (!trigger || !tooltip) return;

        const r = effectiveExchangeRate().toFixed(2);
        const mode = exchangeRateLoaded
            ? exchangeDate || tr('chart.fx_mode_live', 'online reference')
            : tr('chart.fx_mode_fallback', 'offline fallback (6.67)');
        let line = tr('chart.fx_line', '1 USD ≈ {rate} CNY ({mode}).');
        line = line.replace(/\{rate\}/g, r).replace(/\{mode\}/g, mode);

        let status;
        let statusClass;
        trigger.classList.remove('fx-live', 'fx-fallback', 'fx-pending');
        if (!exchangeRateFetchSettled) {
            statusClass = 'fx-pending';
            status = tr('chart.fx_status_pending', 'Checking FX…');
        } else if (exchangeRateLoaded) {
            statusClass = 'fx-live';
            status = tr('chart.fx_status_live', 'Reference rate');
        } else {
            statusClass = 'fx-fallback';
            status = tr('chart.fx_status_fallback', 'Offline · fallback 6.67');
        }
        trigger.classList.add(statusClass);

        tooltip.replaceChildren();
        const lineEl = document.createElement('span');
        lineEl.className = 'fx-info-tooltip-line';
        lineEl.textContent = line;
        const statusEl = document.createElement('span');
        statusEl.className = 'fx-info-status ' + statusClass;
        statusEl.textContent = status;
        tooltip.appendChild(lineEl);
        tooltip.appendChild(statusEl);

        if (chip) {
            chip.textContent = status;
            chip.classList.remove('fx-live', 'fx-fallback', 'fx-pending');
            chip.classList.add(statusClass);
        }

        trigger.setAttribute('aria-label', tr('dash.fx_info_aria', 'Exchange rate details') + ': ' + status);
    }

    async function loadExchangeRate() {
        const tryFetch = async function (url, getCny) {
            try {
                const ctrl = new AbortController();
                const tid = setTimeout(function () { ctrl.abort(); }, 8000);
                const res = await fetch(url, { signal: ctrl.signal });
                clearTimeout(tid);
                if (!res.ok) return null;
                const data = await res.json();
                const v = getCny(data);
                if (typeof v === 'number' && v >= 5 && v <= 12) {
                    const date = new Date(data.time_last_update_unix * 1000);
                    if (Number.isFinite(date.valueOf())) exchangeDate = date.toISOString().slice(0, 10);
                    return v;
                }
            } catch (e) { /* use fallback */ }
            return null;
        };
        // exchangerate.host retired its free API (301 to a docs page without CORS);
        // open.er-api.com is the single live source.
        const v = await tryFetch('https://open.er-api.com/v6/latest/USD', function (d) {
            return d.rates && typeof d.rates.CNY === 'number' ? d.rates.CNY : null;
        });

        if (v != null) {
            exchangeRate = v;
            exchangeRateLoaded = true;
        } else {
            exchangeRate = FALLBACK_USD_CNY;
            exchangeRateLoaded = false;
        }
        exchangeRateFetchSettled = true;
        updateFxLabel();
        updateVisuals();
    }

    /* Per city: officeRentAnnualRMB (10 m² × avg office RMB/m²/mo × 12), utilitiesAnnualRMB (power + heat/cool + cleaning alloc.).
       Global: OVERHEAD_HARDWARE_ANNUAL_RMB, OVERHEAD_SOFTWARE_ANNUAL_RMB (AEC Collection + Rhino modeled seat-year). */
    const OVERHEAD_HARDWARE_ANNUAL_RMB = 13800;
    const OVERHEAD_SOFTWARE_ANNUAL_RMB = 29000;

    /* SAR employer statutory (planning RMB equivalents; not live FX). */
    const HK_MPF_RATE = 0.05;
    const HK_MPF_CAP_MONTHLY_HKD = 1500;
    const HKD_TO_RMB = 0.93;
    const MO_FSS_EMPLOYER_MONTHLY_MOP = 60;
    const MOP_TO_RMB = 0.89;

    /* Salaries: AEC CAD/BIM junior vs senior modeler, annual base (12x monthly bands from Liepin, 51job, i人事, city HR releases, 2024-2025).
       Rent: officeRentAnnualRMB = 10 m2 x Grade A/B effective RMB/m2/mo x 12 (CIH, JLL, Savills, Knight Frank, Colliers, DTZ, local gov - mostly Q3-Q4 2024).
       Utilities: allocated HVAC, power, cleaning (higher north/heating; coastal humidity/summer). */
    const cityData = {
        beijing: { name: "Beijing", nameZh: "北京", type: "mainland", juniorAnnual: 118000, seniorAnnual: 270000, contribPct: 0.33, officeRentAnnualRMB: 30240, utilitiesAnnualRMB: 8300 },
        shanghai: { name: "Shanghai", nameZh: "上海", type: "mainland", juniorAnnual: 118000, seniorAnnual: 258000, contribPct: 0.33, officeRentAnnualRMB: 24000, utilitiesAnnualRMB: 7600 },
        shenzhen: { name: "Shenzhen", nameZh: "深圳", type: "mainland", juniorAnnual: 112000, seniorAnnual: 252000, contribPct: 0.35, officeRentAnnualRMB: 19560, utilitiesAnnualRMB: 6900 },
        guangzhou: { name: "Guangzhou", nameZh: "广州", type: "mainland", juniorAnnual: 102000, seniorAnnual: 234000, contribPct: 0.35, officeRentAnnualRMB: 15540, utilitiesAnnualRMB: 7100 },
        hangzhou: { name: "Hangzhou", nameZh: "杭州", type: "mainland", juniorAnnual: 108000, seniorAnnual: 246000, contribPct: 0.36, officeRentAnnualRMB: 13800, utilitiesAnnualRMB: 7300 },
        nanjing: { name: "Nanjing", nameZh: "南京", type: "mainland", juniorAnnual: 100000, seniorAnnual: 220000, contribPct: 0.38, officeRentAnnualRMB: 11880, utilitiesAnnualRMB: 7700 },
        tianjin: { name: "Tianjin", nameZh: "天津", type: "mainland", juniorAnnual: 88000, seniorAnnual: 198000, contribPct: 0.40, officeRentAnnualRMB: 12120, utilitiesAnnualRMB: 8100 },
        wuhan: { name: "Wuhan", nameZh: "武汉", type: "mainland", juniorAnnual: 88000, seniorAnnual: 190000, contribPct: 0.38, officeRentAnnualRMB: 9480, utilitiesAnnualRMB: 7300 },
        chengdu: { name: "Chengdu", nameZh: "成都", type: "mainland", juniorAnnual: 82000, seniorAnnual: 178000, contribPct: 0.36, officeRentAnnualRMB: 11520, utilitiesAnnualRMB: 6900 },
        zhuhai: { name: "Zhuhai", nameZh: "珠海", type: "mainland", juniorAnnual: 82000, seniorAnnual: 176000, contribPct: 0.35, officeRentAnnualRMB: 4680, utilitiesAnnualRMB: 6600 },
        xian: { name: "Xi'an", nameZh: "西安", type: "mainland", juniorAnnual: 76000, seniorAnnual: 166000, contribPct: 0.36, officeRentAnnualRMB: 8400, utilitiesAnnualRMB: 7600 },
        hefei: { name: "Hefei", nameZh: "合肥", type: "mainland", juniorAnnual: 70000, seniorAnnual: 154000, contribPct: 0.35, officeRentAnnualRMB: 5760, utilitiesAnnualRMB: 6800 },
        harbin: { name: "Harbin", nameZh: "哈尔滨", type: "mainland", juniorAnnual: 58000, seniorAnnual: 128000, contribPct: 0.35, officeRentAnnualRMB: 8160, utilitiesAnnualRMB: 9000 },
        haikou: { name: "Haikou", nameZh: "海口", type: "mainland", juniorAnnual: 82000, seniorAnnual: 182000, contribPct: 0.35, officeRentAnnualRMB: 6600, utilitiesAnnualRMB: 6300 },
        sanya: { name: "Sanya", nameZh: "三亚", type: "mainland", juniorAnnual: 86000, seniorAnnual: 194000, contribPct: 0.35, officeRentAnnualRMB: 9600, utilitiesAnnualRMB: 6500 },
        hongkong: { name: "Hong Kong", nameZh: "香港", type: "sar", juniorAnnual: 216000, seniorAnnual: 432000, contribPct: 0.05, officeRentAnnualRMB: 156000, utilitiesAnnualRMB: 9200 },
        macau: { name: "Macau", nameZh: "澳门", type: "sar", juniorAnnual: 180000, seniorAnnual: 360000, contribPct: 0.004, officeRentAnnualRMB: 102000, utilitiesAnnualRMB: 7600 },
        suzhou: { name: "Suzhou", nameZh: "苏州", type: "mainland", juniorAnnual: 102000, seniorAnnual: 228000, contribPct: 0.38, officeRentAnnualRMB: 8640, utilitiesAnnualRMB: 7100 },
        changsha: { name: "Changsha", nameZh: "长沙", type: "mainland", juniorAnnual: 80000, seniorAnnual: 174000, contribPct: 0.36, officeRentAnnualRMB: 9420, utilitiesAnnualRMB: 7300 },
        chongqing: { name: "Chongqing", nameZh: "重庆", type: "mainland", juniorAnnual: 84000, seniorAnnual: 180000, contribPct: 0.36, officeRentAnnualRMB: 9000, utilitiesAnnualRMB: 7900 },
        kunming: { name: "Kunming", nameZh: "昆明", type: "mainland", juniorAnnual: 70000, seniorAnnual: 154000, contribPct: 0.35, officeRentAnnualRMB: 8580, utilitiesAnnualRMB: 6400 },
        qingdao: { name: "Qingdao", nameZh: "青岛", type: "mainland", juniorAnnual: 92000, seniorAnnual: 206000, contribPct: 0.38, officeRentAnnualRMB: 12720, utilitiesAnnualRMB: 7900 },
        zhengzhou: { name: "Zhengzhou", nameZh: "郑州", type: "mainland", juniorAnnual: 76000, seniorAnnual: 164000, contribPct: 0.35, officeRentAnnualRMB: 6480, utilitiesAnnualRMB: 6900 },
        dalian: { name: "Dalian", nameZh: "大连", type: "mainland", juniorAnnual: 80000, seniorAnnual: 176000, contribPct: 0.38, officeRentAnnualRMB: 8160, utilitiesAnnualRMB: 8900 },
        losangeles: { name: "Los Angeles", nameZh: "洛杉矶", type: "international", juniorAnnualUSD: 78000, seniorAnnualUSD: 110000, contribPct: 0.095, officeRentAnnualUSD: 5400, utilitiesAnnualUSD: 280 },
        sanfrancisco: { name: "San Francisco", nameZh: "旧金山", type: "international", juniorAnnualUSD: 80000, seniorAnnualUSD: 115000, contribPct: 0.095, officeRentAnnualUSD: 7800, utilitiesAnnualUSD: 350 },
        newyork: { name: "New York", nameZh: "纽约", type: "international", juniorAnnualUSD: 76000, seniorAnnualUSD: 110000, contribPct: 0.098, officeRentAnnualUSD: 9300, utilitiesAnnualUSD: 400 },
        london: { name: "London", nameZh: "伦敦", type: "international", juniorAnnualUSD: 50200, seniorAnnualUSD: 83800, contribPct: 0.157, officeRentAnnualUSD: 11887, utilitiesAnnualUSD: 572 },
        sydney: { name: "Sydney", nameZh: "悉尼", type: "international", juniorAnnualUSD: 46200, seniorAnnualUSD: 82500, contribPct: 0.12, officeRentAnnualUSD: 8712, utilitiesAnnualUSD: 1577 },
        melbourne: { name: "Melbourne", nameZh: "墨尔本", type: "international", juniorAnnualUSD: 44880, seniorAnnualUSD: 77880, contribPct: 0.12, officeRentAnnualUSD: 5128, utilitiesAnnualUSD: 1485 },
        abudhabi: { name: "Abu Dhabi", nameZh: "阿布扎比", type: "international", juniorAnnualUSD: 33000, seniorAnnualUSD: 115000, contribPct: 0.17, officeRentAnnualUSD: 8600, utilitiesAnnualUSD: 330 },
        tokyo: { name: "Tokyo", nameZh: "东京", type: "international", juniorAnnualUSD: 28000, seniorAnnualUSD: 48000, contribPct: 0.16, officeRentAnnualUSD: 9100, utilitiesAnnualUSD: 1200 },
        singapore: { name: "Singapore", nameZh: "新加坡", type: "international", juniorAnnualUSD: 33300, seniorAnnualUSD: 71040, contribPct: 0.17, officeRentAnnualUSD: 10859, utilitiesAnnualUSD: 2664 }
    };

    function cityDisplayName(key) {
        const c = cityData[key];
        if (!c) return '';
        if (typeof window.ChinaBizI18n !== 'undefined' && window.ChinaBizI18n.getLang() === 'zh' && c.nameZh) return c.nameZh;
        return c.name;
    }

    function isInternationalCity(cityKey) {
        const c = cityData[cityKey];
        return !!(c && c.type === 'international');
    }

    function usdToRMB(usdValue) {
        return Math.round(usdValue * effectiveExchangeRate());
    }

    function annualBaseRMB(c, role) {
        if (c.type === 'international') {
            const usd = role === 'junior' ? c.juniorAnnualUSD : c.seniorAnnualUSD;
            return usdToRMB(usd);
        }
        return role === 'junior' ? c.juniorAnnual : c.seniorAnnual;
    }

    function officeRentAnnualRMB(c) {
        if (c.type === 'international') return usdToRMB(c.officeRentAnnualUSD || 0);
        return c.officeRentAnnualRMB || 0;
    }

    function utilitiesAnnualRMB(c) {
        if (c.type === 'international') return usdToRMB(c.utilitiesAnnualUSD || 0);
        return c.utilitiesAnnualRMB || 0;
    }

    function overheadAnnualTotalRMB(c) {
        return officeRentAnnualRMB(c) + OVERHEAD_HARDWARE_ANNUAL_RMB + utilitiesAnnualRMB(c) + OVERHEAD_SOFTWARE_ANNUAL_RMB;
    }

    function overheadPartsForCity(cityKey) {
        const c = cityData[cityKey];
        return {
            rent: officeRentAnnualRMB(c),
            hardware: OVERHEAD_HARDWARE_ANNUAL_RMB,
            utilities: utilitiesAnnualRMB(c),
            software: OVERHEAD_SOFTWARE_ANNUAL_RMB
        };
    }

    function getDashboardCityKeys() {
        return Object.keys(cityData).filter(function (k) {
            const t = cityData[k].type;
            if (t === 'international') return state.showInternationalCities;
            return t === 'mainland' || t === 'sar';
        });
    }

    function ensureValidCitySelection() {
        const keys = getDashboardCityKeys();
        if (keys.indexOf(state.city) === -1) {
            state.city = 'shanghai';
        }
    }

    const state = {
        city: 'shanghai',
        role: 'junior',
        currency: window.ChinaBizI18n.getLang() === 'zh' ? 'rmb' : 'usd',
        headcount: 1,
        includeOverhead: false,
        showInternationalCities: false
    };

    let barChart, doughnutChart;


    const quotes = new Map();
    const quoteKey = (city, role) => city + '/' + role;
    const pctLabel = fraction => (fraction * 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
    const money = amount => getSymbol() + amount.toLocaleString('en-US');
    const byId = id => document.getElementById(id);
    function convert(rmbValue) {
        const scaledValue = rmbValue * state.headcount;
        return state.currency === 'usd' ? Math.round(scaledValue / effectiveExchangeRate()) : Math.round(scaledValue);
    }

    function getSymbol() {
        return state.currency === 'usd' ? '$' : '¥';
    }

    function employerContribAnnualRMB(cityKey, baseAnnual) {
        if (isInternationalCity(cityKey)) {
            return baseAnnual * cityData[cityKey].contribPct;
        }
        if (cityKey === 'hongkong') {
            const monthlyBaseRMB = baseAnnual / 12;
            const monthlyHKD = monthlyBaseRMB / HKD_TO_RMB;
            const relevantMonthlyHKD = Math.min(monthlyHKD, 30000);
            const mpfMonthlyHKD = Math.min(relevantMonthlyHKD * HK_MPF_RATE, HK_MPF_CAP_MONTHLY_HKD);
            return mpfMonthlyHKD * 12 * HKD_TO_RMB;
        }
        if (cityKey === 'macau') {
            return MO_FSS_EMPLOYER_MONTHLY_MOP * 12 * MOP_TO_RMB;
        }
        return baseAnnual * cityData[cityKey].contribPct;
    }

    function getCostData(cityKey, role) {
        const c = cityData[cityKey];
        const custom = quotes.get(quoteKey(cityKey, role));
        const base = custom ? custom.base : annualBaseRMB(c, role);
        const contrib = custom ? base * custom.rate : employerContribAnnualRMB(cityKey, base);
        const overheadAnnual = overheadAnnualTotalRMB(c);
        const empTotalRMB = base + contrib;
        const overheadTotalRMB = state.includeOverhead ? overheadAnnual : 0;
        const totalRMB = empTotalRMB + overheadTotalRMB;
        // Sum the displayed overhead components so chart/table totals
        // agree even when currency conversion rounds individual items.
        const displayOverhead = state.includeOverhead
            ? Object.values(overheadPartsForCity(cityKey)).reduce(function (sum, value) { return sum + convert(value); }, 0)
            : 0;
        return {
            baseRMB: base,
            contribRMB: contrib,
            overheadAnnualRMB: overheadAnnual,
            totalRMB,
            base: convert(base),
            contrib: convert(contrib),
            overhead: displayOverhead,
            total: convert(base) + convert(contrib) + displayOverhead
        };
    }
    function initCharts() {
        Chart.defaults.font.family = "system-ui, sans-serif";
        Chart.defaults.color = isDarkMode() ? '#c9d8d3' : '#4a605a';
        Chart.defaults.animation = false;

        // Initialize Horizontal Bar Chart
        const ctxBar = document.getElementById('barChartAllCities').getContext('2d');
        barChart = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [
                    { label: 'Annual Base Salary', data: [], backgroundColor: [], borderRadius: 0 },
                    { label: 'Employer Contributions', data: [], backgroundColor: [], borderRadius: 0 },
                    { label: 'Overhead (modeled)', data: [], backgroundColor: [], borderRadius: { topRight: 4, bottomRight: 4 } }
                ]
            },
            options: {
                indexAxis: 'y', // Horizontal bars for many cities (24 mainland + SAR)
                responsive: true,
                maintainAspectRatio: false,
                onClick: (e, elements) => {
                    if (elements && elements.length > 0) {
                        // Get the index of the clicked bar
                        const dataIndex = elements[0].index;
                        // Find the corresponding city name from the chart labels
                        const sortedKeys = getDashboardCityKeys().slice().sort((a, b) => {
                            return getCostData(b, state.role).totalRMB - getCostData(a, state.role).totalRMB;
                        });
                        const cityKey = sortedKeys[dataIndex];

                        // Update state and visuals if it's a new city
                        if (cityKey && state.city !== cityKey) {
                            selectBudgetCity(cityKey, true);
                        }
                    }
                },
                onHover: (event, chartElement) => {
                    // Turn cursor to pointer when hovering over bars to indicate clickability
                    if (event.native?.target) event.native.target.style.cursor = chartElement[0] ? 'pointer' : 'default';
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        // The budget controls determine which amounts make up each total.
                        onClick() {},
                        labels: {
                            filter: function (legendItem) {
                                if (legendItem.datasetIndex === 2 && !state.includeOverhead) return false;
                                return true;
                            }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function (context) {
                                if (context.datasetIndex === 2 && !state.includeOverhead) return null;
                                return context.dataset.label + ': ' + getSymbol() + context.parsed.x.toLocaleString();
                            },
                            footer: function (tooltipItems) {
                                let total = 0;
                                tooltipItems.forEach(function (tooltipItem) {
                                    if (tooltipItem.datasetIndex === 2 && !state.includeOverhead) return;
                                    total += tooltipItem.parsed.x;
                                });
                                return '\n' + tr('chart.tooltip_total', 'Total Annual: ') + getSymbol() + total.toLocaleString();
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        beginAtZero: true,
                        ticks: { callback: function (v) { return getSymbol() + v.toLocaleString(); } }
                    },
                    y: {
                        stacked: true,
                        ticks: { autoSkip: false, font: { size: 11 } }
                    }
                }
            }
        });

        // Initialize Doughnut Chart
        const ctxDoughnut = document.getElementById('doughnutCityDetail').getContext('2d');
        doughnutChart = new Chart(ctxDoughnut, {
            type: 'doughnut',
            data: {
                labels: [], // Will be populated dynamically by updateVisuals
                datasets: [{
                    data: [],
                    backgroundColor: [],
                    borderWidth: 1,
                    borderColor: '#ffffff',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return ' ' + context.label + ' · ' + getSymbol() + context.parsed.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    function updateVisuals() {
        syncControls();
        const methodEl = document.getElementById('overhead-method');
        if (methodEl) methodEl.classList.toggle('hidden', !state.includeOverhead);

        const macroLabel = document.getElementById('macro-cost-label');
        if (macroLabel) {
            macroLabel.textContent = state.includeOverhead
                ? tr('dash.macro.cost_oh', 'Pay + contributions + office costs')
                : tr('dash.macro.cost_base', 'Pay + contributions');
        }

        // Update Master Bar Chart
        const labels = [];
        const baseData = [];
        const contribData = [];
        const overheadData = [];
        const baseColors = [];
        const contribColors = [];
        const overheadColors = [];

        const chartHost = document.querySelector('.chart-container-tall');
        if (chartHost) {
            const barCount = getDashboardCityKeys().length;
            chartHost.style.height = barChart ? Math.max(720, barCount * 32) + 'px' : 'auto';
        }

        // Sort dashboard cities by total cost descending
        const sortedCityKeys = getDashboardCityKeys().slice().sort((a, b) => {
            return getCostData(b, state.role).totalRMB - getCostData(a, state.role).totalRMB;
        });

        sortedCityKeys.forEach(key => {
            labels.push(cityDisplayName(key));
            const cost = getCostData(key, state.role);
            baseData.push(cost.base);
            contribData.push(cost.contrib);
            overheadData.push(state.includeOverhead ? cost.overhead : 0);

            // Highlight selected city with solid colors, fade out the others
            if (key === state.city) {
                baseColors.push(isDarkMode() ? '#b7d8d0' : '#244b48');
                contribColors.push('#329579');
                overheadColors.push('#b06443');
            } else {
                baseColors.push(isDarkMode() ? '#45665e' : '#9eb6b2');
                contribColors.push(isDarkMode() ? '#306f5b' : '#70ba9f');
                overheadColors.push(isDarkMode() ? '#775844' : '#e3b598');
            }
        });

        // Update Doughnut Chart Detail (5 Insurances & 1 Fund Breakdown)
        const selectedCityObj = cityData[state.city];
        const selectedCost = getCostData(state.city, state.role);

        let donutLabels = [];
        let donutData = [];
        let donutColors = [];

        const quote = quotes.get(quoteKey(state.city, state.role));
        const baseColor = isDarkMode() ? '#a1caca' : '#244b48';
        if (selectedCityObj.type === 'mainland' && !quote) {
            const pPct = 0.16;
            const mPct = 0.09;
            const uPct = 0.005;
            const iPct = 0.005;
            const hPct = selectedCityObj.contribPct - (pPct + mPct + uPct + iPct);

            donutLabels = [
                tr('donut.base', 'Annual base pay'),
                tr('donut.pension', 'Pension (model 16%)'),
                tr('donut.medical', 'Medical (model 9%)'),
                tr('donut.unemp', 'Unemployment (model 0.5%)'),
                tr('donut.injury', 'Work Injury (model 0.5%)'),
                tr('donut.housing', 'Housing Fund (model remainder {pct}%)').replace(/\{pct\}/g, (hPct * 100).toFixed(1))
            ];

            donutData = [
                selectedCost.base,
                convert(selectedCost.baseRMB * pPct),
                convert(selectedCost.baseRMB * mPct),
                convert(selectedCost.baseRMB * uPct),
                convert(selectedCost.baseRMB * iPct)
            ];
            // Housing is a model remainder, including display rounding,
            // so itemized contributions always sum to the city total.
            donutData.push(selectedCost.contrib - donutData.slice(1).reduce(function (sum, value) { return sum + value; }, 0));
            donutColors = [baseColor, '#2f8976', '#40a58c', '#6bb59e', '#70c2b1', '#b78646'];
        } else {
            const label = quote ? tr('donut.custom', 'Employer payments (custom)')
                : state.city === 'hongkong' ? tr('donut.mpf', 'MPF')
                : state.city === 'macau' ? tr('donut.fss', 'FSS')
                : tr('donut.intl_contrib', 'Employer payments (model)');
            donutLabels = [tr('donut.base', 'Annual base pay'), label];
            donutData = [selectedCost.base, selectedCost.contrib];
            donutColors = [baseColor, '#45a58a'];
        }

        if (state.includeOverhead) {
            const p = overheadPartsForCity(state.city);
            donutLabels.push(tr('donut.rent', 'Office rent'),
                tr('donut.hardware', 'Hardware and furniture'),
                tr('donut.utilities', 'Utilities, cleaning and HVAC'),
                tr('donut.software', 'AEC Collection and Rhino'));
            donutData.push(convert(p.rent), convert(p.hardware), convert(p.utilities), convert(p.software));
            donutColors.push('#897958', '#7897a2', '#d9a40e', '#bb6945');
        }

        const items = donutLabels.map((label, i) => {
            const row = document.createElement('div');
            const text = document.createElement('span');
            text.style.setProperty('--slice', donutColors[i]);
            text.textContent = label;
            const amount = document.createElement('span');
            amount.textContent = money(donutData[i]);
            row.append(text, amount);
            return row;
        });
        const total = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = tr('chart.total_annual_cost', 'Total Annual Cost');
        const amount = document.createElement('strong');
        amount.textContent = money(selectedCost.total);
        total.append(name, amount);
        byId('micro-detail-list').replaceChildren(...items, total);

        const role = state.role === 'junior' ? tr('role.junior_short', 'Junior CAD') : tr('role.senior_short', 'Senior BIM');
        const city = cityDisplayName(state.city);
        const label = city + ' · ' + role;
        byId('estimate-place').textContent = label + (quote ? ' · ' + tr('quote.inUse', 'Custom') : '');
        byId('estimate-total').textContent = money(selectedCost.total);
        byId('estimate-salary').textContent = money(selectedCost.base);
        byId('estimate-employer').textContent = money(selectedCost.contrib);
        byId('estimate-office').textContent = state.includeOverhead ? money(selectedCost.overhead) : '—';
        byId('macro-title-role').textContent = role;
        byId('micro-title-city').textContent = city;
        byId('city-nav-select').value = state.city;
        byId('hc-display').textContent = state.headcount;
        byId('micro-breakdown-label').textContent = state.includeOverhead
            ? tr('dash.micro.sub1', 'Includes office and equipment')
            : tr('dash.micro.sub2', 'Employer payments as a share of base pay');
        byId('micro-contrib-pct-wrap').hidden = state.includeOverhead;
        byId('micro-contrib-pct').textContent = pctLabel(selectedCost.contribRMB / selectedCost.baseRMB) + '%';
        syncQuote(quote, label, selectedCost);

        byId('sar-alert').classList.toggle('hidden', selectedCityObj.type !== 'sar');
        byId('international-alert').classList.toggle('hidden', selectedCityObj.type !== 'international');
        let description;
        if (quote) {
            description = tr('desc.custom', 'This estimate uses your base pay and total contribution percentage. Other cities and roles retain their own inputs.');
        } else if (state.city === 'hongkong') {
            description = tr('desc.hk', 'The MPF example uses 5% of relevant monthly income up to HK$1,500 per month.');
        } else if (state.city === 'macau') {
            description = tr('desc.mo', 'The FSS example uses MOP 60 per month for an ordinary long-term employee.');
        } else if (selectedCityObj.type === 'international') {
            description = tr('desc.international', 'Pay and local office costs start in USD. Employer costs use indicative percentages.');
        } else {
            description = tr('desc.mainland', 'These are illustrative assumptions, not verified current local rates. The model assigns any remainder to the housing fund and does not apply local contribution floors or caps.');
        }
        if (['haikou', 'sanya'].includes(state.city)) description += ' ' + tr('desc.hainan_extra', 'Hainan tax relief is excluded.');
        byId('micro-desc-text').textContent = description;

        window.ChinaBizSteps?.refresh(effectiveExchangeRate());
        updateOptionalCharts({
            labels: labels,
            data: [baseData, contribData, overheadData],
            colors: [baseColors, contribColors, overheadColors]
        }, { labels: donutLabels, data: donutData, colors: donutColors });
        // The same city totals stay available to keyboards and in print, even with charts.
        renderCityTotals(sortedCityKeys);
    }

    function showChartFallback() {
        byId('city-budget-table').open = true;
        [barChart, doughnutChart].forEach(function (chart) {
            try { if (chart) chart.destroy(); } catch (e) { /* already unusable */ }
        });
        barChart = null;
        doughnutChart = null;
        ['barChartAllCities', 'doughnutCityDetail'].forEach(function (id) {
            const canvas = document.getElementById(id);
            if (!canvas) return;
            canvas.style.display = 'none';
            const wrap = canvas.parentNode;
            wrap.style.height = 'auto';
            wrap.style.minHeight = '0';
            if (!wrap.querySelector('[data-chart-unavailable]')) {
                const note = document.createElement('p');
                note.setAttribute('role', 'status');
                note.setAttribute('data-chart-unavailable', '');
                note.className = 'caption';
                wrap.appendChild(note);
            }
        });
    }


    function renderCityTotals(sortedCityKeys) {
        document.querySelectorAll('[data-chart-unavailable]').forEach(function (note) {
            note.textContent = tr('chart.cdn_unavailable', 'Charts unavailable. Use the figures below or select a city.');
        });
        const table = byId('macro-data-fallback');
        const focus = table.querySelector('button:focus')?.dataset.selectCity;
        const max = Math.max(...sortedCityKeys.map(key => getCostData(key, state.role).total));
        let rows = '';
        sortedCityKeys.forEach(function (key) {
            const sum = getCostData(key, state.role).total;
            rows += '<tr><th scope="row"><button type="button" data-select-city="' + key + '" aria-pressed="'
                + (state.city === key) + '" style="--share:' + (max > 0 ? sum / max * 100 : 0).toFixed(2) + '%">'
                + cityDisplayName(key) + '</button></th><td>' + money(sum) + '</td></tr>';
        });
        table.innerHTML = '<table class="w-full text-xs text-slate-700"><caption class="sr-only">'
            + tr('chart.city_totals', 'Annual modeled cost by city') + '</caption><thead><tr><th scope="col" class="text-left py-2">'
            + tr('dash.city_select', 'City focus') + '</th><th scope="col" class="text-right py-2">'
            + tr('chart.total_annual_cost', 'Total Annual Cost') + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
        if (focus) table.querySelector('[data-select-city="' + focus + '"]')?.focus({ preventScroll: true });
    }

    function updateOptionalCharts(bars, donut) {
        if (barChart && doughnutChart) {
            try {
                const datasetLabels = [tr('chart.base', 'Annual Base Salary'),
                    tr('chart.contrib', 'Employer payments'), tr('chart.overhead', 'Office and equipment')];
                barChart.data.labels = bars.labels;
                barChart.data.datasets.forEach(function (dataset, i) {
                    dataset.data = bars.data[i];
                    dataset.backgroundColor = bars.colors[i];
                    dataset.label = datasetLabels[i];
                });
                barChart.update();
                doughnutChart.data.labels = donut.labels;
                doughnutChart.data.datasets[0].data = donut.data;
                doughnutChart.data.datasets[0].backgroundColor = donut.colors;
                doughnutChart.update();
            } catch (e) {
                showChartFallback();
            }
        }
    }


    const fxButton = byId('fx-info-trigger');
    function showFxInfo(visible) {
        byId('fx-info-tooltip').hidden = !visible;
        fxButton.setAttribute('aria-expanded', String(visible));
    }
    fxButton.addEventListener('click', () => showFxInfo(byId('fx-info-tooltip').hidden));
    fxButton.addEventListener('keydown', event => {
        if (event.key === 'Escape') showFxInfo(false);
    });
    fxButton.addEventListener('blur', () => showFxInfo(false));

    // A quote only changes the chosen city/role. Do not clobber the form on
    // background FX, language, currency, or chart refreshes.
    function syncQuote(quote, label, selectedCost) {
        const city = cityData[state.city];
        const panel = byId('quote-panel');
        panel.hidden = city.type !== 'mainland';
        if (panel.hidden) return;
        byId('quote-current').textContent = label + ' · ' +
            (quote ? tr('quote.inUse', 'Custom') : tr('quote.baseline', 'Baseline'));
        const form = byId('quote-form');
        const key = quoteKey(state.city, state.role);
        if (form.dataset.entry !== key) {
            form.dataset.entry = key;
            byId('quote-pay').value = selectedCost.baseRMB;
            byId('quote-rate').value = Number(((quote?.rate ?? city.contribPct) * 100).toFixed(2));
        }
    }

    function applyQuote(quote) {
        const id = quoteKey(state.city, state.role);
        if (quote) quotes.set(id, quote);
        else quotes.delete(id);
        delete byId('quote-form').dataset.entry;
        rebuildCitySelectOptions();
        updateVisuals();
    }

    byId('quote-form').addEventListener('submit', function (event) {
        event.preventDefault();
        applyQuote({ base: byId('quote-pay').valueAsNumber, rate: byId('quote-rate').valueAsNumber / 100 });
    });
    byId('quote-reset').addEventListener('click', () => applyQuote(null));

    document.querySelectorAll('[data-region]').forEach(button => {
        button.addEventListener('click', function () {
            document.querySelectorAll('[data-region]').forEach(other => {
                other.setAttribute('aria-pressed', String(other === button));
                byId(other.getAttribute('aria-controls')).hidden = other !== button;
            });
        });
    });
    document.querySelectorAll('.city-row').forEach(row => {
        const key = row.dataset.city;
        const city = cityData[key];
        // Show the unmodified historical inputs, independent of dashboard edits.
        for (const [field, value] of Object.entries({
            junior: city.juniorAnnual, senior: city.seniorAnnual, rent: city.officeRentAnnualRMB
        })) {
            row.querySelector('[data-pay="' + field + '"]').textContent = '¥' + value.toLocaleString('en-US');
        }
        row.addEventListener('click', () => selectBudgetCity(key));
    });

    function selectBudgetCity(key, scrollOnMobile = false) {
        if (!cityData[key]) return;
        state.city = key;
        updateVisuals();
        if (scrollOnMobile && window.matchMedia('(max-width: 820px)').matches) {
            byId('costs').scrollIntoView({ block: 'start' });
        }
    }

    byId('macro-data-fallback').addEventListener('click', event => {
        const button = event.target.closest('button[data-select-city]');
        if (button) selectBudgetCity(button.dataset.selectCity, true);
    });

    // Headcount listener
    const hcInput = document.getElementById('headcount-input');
    const hcStatus = document.getElementById('headcount-status');
    function setHeadcountError(invalid) {
        if (invalid) hcInput.setAttribute('aria-invalid', 'true');
        else hcInput.removeAttribute('aria-invalid');
        const message = invalid ? tr('dash.headcount_invalid',
            'Enter a positive whole number (up to 9007199254740991). Costs still use the last valid headcount.') : '';
        if (hcStatus.textContent !== message) hcStatus.textContent = message;
    }
    hcInput.addEventListener('input', () => {
        const value = hcInput.valueAsNumber;
        const invalid = !Number.isSafeInteger(value) || value < 1;
        setHeadcountError(invalid);
        if (invalid || value === state.headcount) return;
        state.headcount = value;
        updateVisuals();
    });
    hcInput.addEventListener('blur', () => {
        hcInput.value = String(state.headcount);
        setHeadcountError(false);
    });


    const switches = {
        role: { junior: 'junior', senior: 'senior' },
        currency: { usd: 'usd', rmb: 'rmb' },
        includeOverhead: { 'overhead-exclude': false, 'overhead-include': true },
        showInternationalCities: { 'international-hide': false, 'international-show': true }
    };
    function syncControls() {
        for (const [key, options] of Object.entries(switches)) {
            for (const [id, value] of Object.entries(options)) {
                byId('btn-' + id).setAttribute('aria-pressed', String(state[key] === value));
            }
        }
    }
    for (const [key, options] of Object.entries(switches)) {
        for (const [id, value] of Object.entries(options)) {
            byId('btn-' + id).addEventListener('click', () => {
                state[key] = value;
                if (key === 'role' || key === 'showInternationalCities') rebuildCitySelectOptions();
                updateVisuals();
            });
        }
    }

    window.addEventListener('china-biz-lang-change', function () {
        if (hcInput.hasAttribute('aria-invalid')) setHeadcountError(true);
        state.currency = window.ChinaBizI18n.getLang() === 'zh' ? 'rmb' : 'usd';
        updateFxLabel();
        rebuildCitySelectOptions();
        updateVisuals();
    });

    const THEME_STORAGE_KEY = 'wfoe-china-theme';
    function isDarkMode() {
        return document.documentElement.classList.contains('dark');
    }
    function applyChartTheme() {
        if (typeof Chart === 'undefined' || !barChart || !doughnutChart) return;
        try {
            Chart.defaults.color = isDarkMode() ? '#c9d8d3' : '#4a605a';
            [barChart, doughnutChart].forEach(function (c) {
                if (!c) return;
                if (c === barChart) {
                    for (const axis of Object.values(c.options.scales)) {
                        axis.ticks.color = Chart.defaults.color;
                        if (axis.grid) axis.grid.color = isDarkMode() ? '#ffffff16' : '#00000010';
                    }
                    c.options.plugins.legend.labels.color = Chart.defaults.color;
                }
                c.update();
            });
        } catch (e) {
            showChartFallback();
            updateVisuals();
        }
    }
    function setDarkMode(dark) {
        document.documentElement.classList.toggle('dark', dark);
        themeToggleBtn.setAttribute('aria-pressed', String(dark));
        try { localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
        applyChartTheme();
        updateVisuals();
    }
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.setAttribute('aria-pressed', String(isDarkMode()));
        themeToggleBtn.addEventListener('click', function () {
            setDarkMode(!isDarkMode());
        });
    }

    function rebuildCitySelectOptions() {
        const sel = document.getElementById('city-nav-select');
        if (!sel) return;
        // Sort alphabetically by display name for predictable scanning;
        // the bar chart sorts by cost descending, which is its own concern.
        const keys = getDashboardCityKeys().slice().sort(function (a, b) {
            return cityDisplayName(a).localeCompare(cityDisplayName(b));
        });
        sel.innerHTML = '';
        keys.forEach(function (k) {
            const opt = document.createElement('option');
            opt.value = k;
            opt.textContent = cityDisplayName(k) + (quotes.has(quoteKey(k, state.role))
                ? ' · ' + tr('quote.modified', 'Edited') : '');
            sel.appendChild(opt);
        });
        ensureValidCitySelection();
        sel.value = keys.indexOf(state.city) !== -1 ? state.city : keys[0];
    }
    rebuildCitySelectOptions();
    const citySelectEl = document.getElementById('city-nav-select');
    if (citySelectEl) {
        citySelectEl.addEventListener('change', function (e) {
            const v = e.target.value;
            if (v && cityData[v] && state.city !== v) {
                state.city = v;
                updateVisuals();
            }
        });
    }
    (function setupMobileMenu() {
        const toggle = document.getElementById('nav-menu-toggle');
        const panel = document.getElementById('mobile-menu');
        if (!toggle || !panel) return;

        function ariaLabelKey(open) {
            return open ? 'nav.menu_close' : 'nav.menu_open';
        }
        function applyAriaLabel(open) {
            const fallback = open ? 'Close menu' : 'Open menu';
            toggle.setAttribute('aria-label', tr(ariaLabelKey(open), fallback));
        }
        function open() {
            panel.classList.remove('hidden');
            toggle.setAttribute('aria-expanded', 'true');
            applyAriaLabel(true);
            const first = panel.querySelector('[data-mobile-nav-link]');
            if (first) first.focus({ preventScroll: true });
        }
        function close(restoreFocus) {
            panel.classList.add('hidden');
            toggle.setAttribute('aria-expanded', 'false');
            applyAriaLabel(false);
            if (restoreFocus) toggle.focus({ preventScroll: true });
        }
        toggle.addEventListener('click', function () {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            if (isOpen) close(true); else open();
        });
        // Closing on link tap keeps the panel from obscuring the section it just jumped to.
        panel.querySelectorAll('[data-mobile-nav-link]').forEach(function (a) {
            a.addEventListener('click', function () { close(false); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                close(true);
            }
        });
        document.addEventListener('click', function (e) {
            if (toggle.getAttribute('aria-expanded') !== 'true') return;
            if (panel.contains(e.target) || toggle.contains(e.target)) return;
            close(false);
        });
        // If user resizes past md, hide panel so it doesn't linger when re-entering mobile.
        const mq = window.matchMedia('(min-width: 768px)');
        function syncFromMq() {
            if (mq.matches && toggle.getAttribute('aria-expanded') === 'true') {
                close(false);
            }
        }
        if (mq.addEventListener) mq.addEventListener('change', syncFromMq);
        else if (mq.addListener) mq.addListener(syncFromMq);
        // Refresh aria-label after each language change.
        window.addEventListener('china-biz-lang-change', function () {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            applyAriaLabel(isOpen);
        });
        applyAriaLabel(false);
    })();

    (function setupPrintExpansion() {
        let originalStates = null;
        function expandAll() {
            if (originalStates) return;
            originalStates = [];
            document.querySelectorAll('details').forEach(function (d) {
                originalStates.push({ el: d, wasOpen: d.open });
                d.open = true;
            });
        }
        function restoreAll() {
            if (!originalStates) return;
            originalStates.forEach(function (s) { s.el.open = s.wasOpen; });
            originalStates = null;
        }
        window.addEventListener('beforeprint', expandAll);
        window.addEventListener('afterprint', restoreAll);
    })();

    // The external Chart.js script is async. The numeric view works while it
    // loads, if it never arrives, or if either chart fails later.
    function attachCharts() {
        try {
            document.querySelectorAll('[data-chart-unavailable]').forEach(node => node.remove());
            for (const id of ['barChartAllCities', 'doughnutCityDetail']) {
                const canvas = byId(id);
                canvas.style.removeProperty('display');
                canvas.parentNode.style.removeProperty('height');
                canvas.parentNode.style.removeProperty('min-height');
            }
            const table = byId('city-budget-table');
            // A delayed chart load must not hide the currently focused city.
            if (!table.contains(document.activeElement)) table.open = false;
            initCharts();
            applyChartTheme();
        } catch (e) {
            showChartFallback();
        }
        updateVisuals();
    }
    if (typeof Chart === 'undefined') {
        showChartFallback();
        updateVisuals();
        byId('wfoe-charts').addEventListener('load', attachCharts, { once: true });
    } else {
        attachCharts();
    }
    updateFxLabel();
    loadExchangeRate();

    window.__chinaBizTest = {
        getDashboardCityCount: function () { return getDashboardCityKeys().length; },
        getState: function () { return Object.assign({}, state); },
        getCostData: getCostData
    };
});
