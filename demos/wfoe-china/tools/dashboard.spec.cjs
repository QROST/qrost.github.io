const { test, expect } = require('@playwright/test');

// External requests are always intercepted. FX fixtures test the calculator's
// conversion behavior, not provider availability or current exchange rates.
async function openDashboard(page, { charts = 'absent', rate = 8, delayedFx = false } = {}) {
  const pageErrors = [];
  const fxRequests = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  let releaseFx;
  const fxGate = delayedFx ? new Promise((resolve) => { releaseFx = resolve; }) : Promise.resolve();
  await page.route('https://**/*', async (route) => {
    const url = route.request().url();
    if (url.includes('api.exchangerate.host') || url.includes('open.er-api.com')) {
      fxRequests.push(url);
      await fxGate;
      if (rate === null) return route.fulfill({ status: 503, body: '{}' });
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ rates: { CNY: rate } }) });
    }
    return route.abort();
  });
  if (charts !== 'absent') {
    await page.addInitScript((mode) => {
      window.__chartMocks = [];
      window.Chart = class {
        static defaults = { font: {} };
        constructor(context, config) {
          if (mode === 'constructor-failure') throw new Error('chart constructor fixture failure');
          this.data = config.data;
          this.options = config.options;
          window.__chartMocks.push(this);
        }
        update() {
          if (window.__throwChartUpdates) throw new Error('chart update fixture failure');
        }
        destroy() {}
      };
    }, charts);
  }
  await page.goto('/demos/wfoe-china/');
  await expect(page.locator('#micro-detail-list')).toContainText('Total Annual Cost');
  await expect(page.locator('#wfoe-steps-mount [data-wfoe-money="s05"]')).not.toBeEmpty();
  return { pageErrors, fxRequests, releaseFx };
}

async function expectTotal(page, city, formatted, cityLabel = city) {
  await expect(page.locator('#micro-detail-list > div').last()).toContainText(formatted);
  await expect(page.locator('#macro-data-fallback tbody tr').filter({ has: page.getByRole('rowheader', { name: cityLabel, exact: true }) })).toContainText(formatted);
}

test('wfoe-china: Chart CDN failure preserves numbers, inputs, language, and a later FX update', async ({ page }) => {
  const { pageErrors, fxRequests, releaseFx } = await openDashboard(page, { delayedFx: true });
  await expect(page.locator('[data-chart-unavailable]')).toHaveCount(2);
  await expect(page.locator('#macro-data-fallback tbody tr')).toHaveCount(24);
  await expect(page.locator('#fx-status-chip')).toHaveText('Checking FX…');
  await expectTotal(page, 'Shanghai', '$23,529');

  await page.locator('#headcount-input').fill('3');
  await expectTotal(page, 'Shanghai', '$70,587');
  releaseFx();
  await expect(page.locator('#fx-status-chip')).toHaveText('Reference rate');
  await expectTotal(page, 'Shanghai', '$58,853');
  await expect(page.locator('[data-wfoe-money="s05"]')).toContainText('8.00');
  expect(fxRequests).toHaveLength(1);

  await page.locator('#btn-rmb').click();
  await expectTotal(page, 'Shanghai', '¥470,820');
  await page.locator('#btn-senior').click();
  await expectTotal(page, 'Shanghai', '¥1,029,420');
  await page.locator('#city-nav-select').selectOption('beijing');
  await expectTotal(page, 'Beijing', '¥1,077,300');
  await page.locator('#btn-overhead-include').click();
  await expectTotal(page, 'Beijing', '¥1,321,320');

  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('[data-chart-unavailable]').first()).toContainText('图表暂不可用');
  await expect(page.locator('#micro-title-city')).toHaveText('北京');
  await expect(page.locator('#micro-desc-text')).toContainText('并非已核实的现行地方费率');
  await expect(page.locator('#micro-detail-list')).toContainText('模型剩余项');
  await expectTotal(page, 'beijing', '¥1,321,320', '北京');

  await page.locator('#btn-international-show').click();
  await expect(page.locator('#macro-data-fallback tbody tr')).toHaveCount(33);
  await page.locator('#city-nav-select').selectOption('losangeles');
  await expect(page.locator('#international-alert')).toBeVisible();
  await expectTotal(page, 'losangeles', '¥3,155,520', '洛杉矶');
  await page.locator('#btn-international-hide').click();
  await expect(page.locator('#city-nav-select')).toHaveValue('shanghai');
  await expect(page.locator('#macro-data-fallback tbody tr')).toHaveCount(24);

  await page.locator('#lang-toggle').click();
  await expect(page.locator('[data-chart-unavailable]').first()).toContainText('Charts unavailable');
  await expect(page.locator('#micro-desc-text')).toContainText('not verified current local rates');
  await expectTotal(page, 'Shanghai', '$156,578');
  await page.locator('#theme-toggle').click();
  expect(pageErrors).toEqual([]);
});

test('wfoe-china: Headcount uses positive safe integers and restores the last valid value on blur', async ({ page, hasTouch }) => {
  const { pageErrors } = await openDashboard(page);
  await expect(page.locator('#fx-status-chip')).toHaveText('Reference rate');
  const input = page.getByRole('spinbutton', { name: 'Headcount' });
  const status = page.locator('#headcount-status');
  const lang = page.locator('#lang-toggle');
  await page.locator('#btn-rmb').click();
  await input.fill('1e2');
  await expect(page.locator('#hc-display')).toHaveText('100');
  await expectTotal(page, 'Shanghai', '¥15,694,000');
  for (const invalid of ['', '2.5', '0', '9007199254740992']) {
    await input.fill(invalid);
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(status).toContainText('Costs still use the last valid headcount');
    await expect(page.locator('#hc-display')).toHaveText('100');
    await expectTotal(page, 'Shanghai', '¥15,694,000');
  }
  if (hasTouch) await lang.tap(); else await lang.click();
  const zhInput = page.getByRole('spinbutton', { name: '人数' });
  await expect(zhInput).toHaveValue('100');
  await expect(status).toBeEmpty();
  await zhInput.fill('0');
  await expect(status).toContainText('仍按上一次有效人数计算');
  await expectTotal(page, 'shanghai', '¥15,694,000', '上海');
  await zhInput.fill('3');
  await expect(zhInput).not.toHaveAttribute('aria-invalid');
  await expect(status).toBeEmpty();
  await expectTotal(page, 'shanghai', '¥470,820', '上海');
  expect(pageErrors).toEqual([]);
});

test('wfoe-china: Chart constructor failure and offline FX preserve fallback totals and fee rendering', async ({ page }) => {
  const { pageErrors, fxRequests } = await openDashboard(page, { charts: 'constructor-failure', rate: null });
  await expect(page.locator('#fx-status-chip')).toHaveText('Offline · fallback 6.67');
  await expectTotal(page, 'Shanghai', '$23,529');
  // Only the surviving open.er-api.com source is requested; the retired
  // exchangerate.host endpoint must no longer be called.
  expect(fxRequests).toHaveLength(1);
  expect(fxRequests[0]).toContain('open.er-api.com');
  await page.locator('#city-nav-select').selectOption('hongkong');
  await expect(page.locator('#sar-alert')).toBeVisible();
  // Junior pay is below this existing model's MPF ceiling; senior pay hits it.
  await expectTotal(page, 'Hong Kong', '$34,003');
  await page.locator('#btn-senior').click();
  await expectTotal(page, 'Hong Kong', '$67,278');
  await page.locator('#btn-junior').click();
  await page.locator('#city-nav-select').selectOption('macau');
  await expectTotal(page, 'Macau', '$27,083');
  await expect(page.locator('[data-domestic-fee="d01"]')).not.toBeEmpty();
  await expect(page.locator('[data-jv-money="jv01"]')).not.toBeEmpty();
  expect(pageErrors).toEqual([]);
});

test('wfoe-china: Chart updates match itemized totals; a later rendering failure switches to the numeric table', async ({ page }) => {
  const { pageErrors } = await openDashboard(page, { charts: 'mock', rate: 7.2 });
  await expect(page.locator('#fx-status-chip')).toHaveText('Reference rate');
  const table = page.locator('#macro-data-fallback');
  const toggle = page.locator('#city-budget-table summary');
  await expect(table).toBeHidden();
  await expect(page.locator('[data-chart-unavailable]')).toHaveCount(0);
  await toggle.press('Enter');
  await expect(table.locator('tbody tr')).toHaveCount(24);
  const beijing = table.locator('[data-select-city="beijing"]');
  await beijing.press('Enter');
  await expect(beijing).toBeFocused();
  await expect(beijing).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#micro-title-city')).toHaveText('Beijing');
  await page.locator('#btn-overhead-include').click();
  await page.locator('#headcount-input').fill('7');
  // Independent view agreement across every currently offered city catches
  // rounding drift between stacked bars, donut slices and numeric totals.
  const cities = await page.locator('#city-nav-select option').evaluateAll((options) => options.map((option) => option.value));
  for (const city of cities) {
    await page.locator('#city-nav-select').selectOption(city);
    const values = await page.evaluate(() => {
      const [bar, donut] = window.__chartMocks;
      const cityName = document.getElementById('micro-title-city').textContent;
      const i = bar.data.labels.indexOf(cityName);
      return {
        table: document.querySelector('#macro-data-fallback [aria-pressed="true"]').closest('tr').cells[1].textContent.replace(/\D/g, ''),
        bar: bar.data.datasets.reduce((sum, dataset) => sum + dataset.data[i], 0),
        donut: donut.data.datasets[0].data.reduce((sum, amount) => sum + amount, 0),
        detail: document.querySelector('#micro-detail-list > div:last-child').textContent.replace(/\D/g, ''),
      };
    });
    expect(Number(values.table), city).toBe(values.bar);
    expect(values.donut, city).toBe(values.bar);
    expect(Number(values.detail), city).toBe(values.bar);
  }
  const sevenOrder = await page.evaluate(() => window.__chartMocks[0].data.labels.slice());
  await page.locator('#headcount-input').fill('1');
  expect(await page.evaluate(() => window.__chartMocks[0].data.labels)).toEqual(sevenOrder);

  await toggle.press('Enter');
  await expect(table).toBeHidden();
  await page.evaluate(() => { window.__throwChartUpdates = true; });
  await page.locator('#btn-rmb').click();
  await expect(page.locator('[data-chart-unavailable]')).toHaveCount(2);
  await expect(page.locator('#macro-data-fallback tbody tr')).toHaveCount(24);
  await page.locator('#city-nav-select').selectOption('shanghai');
  await expectTotal(page, 'Shanghai', '¥231,340');
  await page.locator('#lang-toggle').click();
  await expect(page.locator('[data-chart-unavailable]').first()).toContainText('图表暂不可用');
  expect(pageErrors).toEqual([]);
});

test('wfoe-china: Each route remains accessible in both languages and filtering preserves expanded steps', async ({ page }) => {
  const { pageErrors } = await openDashboard(page);
  await expect(page.locator('.wfoe-details')).toHaveCount(42);
  await expect(page.locator('.wfoe-details:visible')).toHaveCount(5);
  await page.locator('#wfoe-s01 summary').click();
  await expect(page.locator('#wfoe-s01 .sources a')).toHaveCount(3);
  await page.locator('#stage-filter [data-phase="1"]').click();
  await expect(page.locator('#wfoe-s08')).toBeVisible();
  await page.locator('#tab-mainland').press('ArrowRight');
  await expect(page.locator('#tab-domestic')).toHaveAttribute('aria-selected', 'true');
  await page.locator('#stage-filter [data-phase="-1"]').click();
  await expect(page.locator('#step-domestic details:visible')).toHaveCount(10);
  await page.locator('#tab-domestic').press('End');
  await expect(page.locator('#step-sar')).toContainText('HK$3,895');
  await expect(page.locator('#step-sar')).toContainText('MOP 25,000');
  await page.locator('#tab-jv').click();
  await page.locator('#stage-filter [data-phase="-1"]').click();
  await expect(page.locator('#step-jv details:visible')).toHaveCount(12);
  await page.locator('#tab-mainland').click();
  await page.locator('#stage-filter [data-phase="0"]').click();
  await page.locator('#lang-toggle').click();
  await expect(page.locator('#wfoe-s01 .sources')).toBeVisible();
  await expect(page.locator('#wfoe-s01')).toContainText('准入清单');
  await page.locator('#capital summary').click();
  await expect(page.locator('#capital')).toContainText('2027 年 6 月 30 日');
  await expect(page.locator('#rules .sources a').first()).toHaveAttribute('href', /^https:\/\//);
  expect(pageErrors).toEqual([]);
});

test('wfoe-china: An editable quote affects just one city and role and can be cleared', async ({ page }) => {
  const { pageErrors } = await openDashboard(page);
  await page.locator('[data-region="east"]').click();
  await page.locator('[data-city="shanghai"]').click();
  await page.locator('#btn-rmb').click();
  await page.locator('#quote-panel summary').click();
  await page.locator('#quote-pay').fill('200000');
  await page.locator('#quote-rate').fill('22.25');
  await page.locator('#quote-form button[type="submit"]').click();
  await expectTotal(page, 'Shanghai', '¥244,500');
  await expect(page.locator('#estimate-total')).toHaveText('¥244,500');
  await expect(page.locator('#micro-contrib-pct')).toHaveText('22.25%');
  await page.locator('#btn-senior').click();
  await expectTotal(page, 'Shanghai', '¥343,140');
  await page.locator('#btn-junior').click();
  await expectTotal(page, 'Shanghai', '¥244,500');
  await page.locator('#macro-data-fallback button[data-select-city="macau"]').click();
  await expect(page.locator('#quote-panel')).toBeHidden();
  await expect(page.locator('#micro-contrib-pct')).toHaveText('0.36%');
  await page.locator('#city-nav-select').selectOption('shanghai');
  await page.locator('#quote-reset').click();
  await expectTotal(page, 'Shanghai', '¥156,940');
  expect(pageErrors).toEqual([]);
});

test('wfoe-china: Homepage preferences are inherited, a failed checklist is retryable, and narrow screens fit', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('qrost-home-lang', 'zh');
    localStorage.setItem('qrost-home-theme', 'dark');
  });
  await page.route('https://**/*', route => route.abort());
  let first = true;
  await page.route('**/assets/data/wfoe-steps.json*', route => {
    if (!first) return route.continue();
    first = false;
    return route.abort();
  });
  await page.goto('/demos/wfoe-china/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('#wfoe-steps-mount .retry')).toContainText('重试');
  await page.locator('#wfoe-steps-mount .retry').click();
  await expect(page.locator('#wfoe-s01')).toBeVisible();
  await expect(page.locator('#btn-rmb')).toHaveAttribute('aria-pressed', 'true');
  for (let lang = 0; lang < 2; lang++) {
    for (const route of ['mainland', 'domestic', 'jv', 'sar']) {
      await page.locator('#tab-' + route).click();
      if (route !== 'sar') await page.locator('#stage-filter [data-phase="-1"]').click();
      await page.locator('details').evaluateAll(items => items.forEach(item => { item.open = true; }));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
    if (lang === 0) await page.locator('#lang-toggle').click();
  }
  await page.locator('#theme-toggle').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});

test('wfoe-china: accessible navigation, FX details and print restoration', async ({ page }) => {
  const { pageErrors } = await openDashboard(page);
  const sources = await page.locator('.sources a').evaluateAll(anchors => [...new Set(anchors.map(a => a.href))]);
  expect(sources.length).toBeGreaterThanOrEqual(35);
  expect(sources.every(url => url.startsWith('https://'))).toBe(true);
  await page.locator('#stage-filter [data-phase="1"]').click();
  await page.locator('#wfoe-s08 summary').click();
  await page.locator('#wfoe-s08 .step-related').click();
  await expect(page.locator('#capital')).toHaveAttribute('open', '');
  await expect(page.locator('#capital')).toContainText('30 June 2027');
  await page.locator('#fx-info-trigger').click();
  await expect(page.locator('#fx-info-tooltip')).toBeVisible();
  await page.locator('#fx-info-trigger').press('Escape');
  await expect(page.locator('#fx-info-tooltip')).toBeHidden();
  const opened = () => page.locator('details[open]').evaluateAll(nodes => nodes.map(n => n.id));
  const before = await opened();
  expect(before).toEqual(expect.arrayContaining(['capital', 'wfoe-s08', 'city-budget-table']));
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('details:not([open])')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  expect(await opened()).toEqual(before);
  expect(pageErrors).toEqual([]);
});
