const { test, expect } = require('@playwright/test');

async function open(page, charts = true) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('qrost-home-lang', 'en');
    localStorage.setItem('qrost-home-theme', 'dark');
  });
  await page.route('https://**/*', route => {
    if (charts && route.request().url().includes('echarts@')) {
      return route.fulfill({ path: require.resolve('echarts/dist/echarts.min.js'), contentType: 'application/javascript' });
    }
    return route.abort();
  });
  await page.goto('/demos/pharm-companies/');
  await expect(page.locator('#catalog-body tr[data-company]')).toHaveCount(100);
  return errors;
}

test('CDER series, regional directory and local controls remain usable without the chart CDN', async ({ page }) => {
  const errors = await open(page, false);
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('#cder-volume strong')).toHaveText('61');
  await expect(page.locator('#cder-volume')).toContainText('2026-12-18');
  await expect(page.locator('.cder-month')).toHaveCount(12);
  await expect(page.locator('.cder-month').nth(10)).toHaveAttribute('aria-label', /November 2026 · 10/);
  for (const [year, total] of [[2024, 50], [2025, 46], [2026, 61]]) {
    const button = page.locator('#cder-years [data-year="' + year + '"]');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const sum = (await page.locator('.cder-month b').allTextContents()).reduce((sum, n) => sum + Number(n), 0);
    expect(sum).toBe(total);
    await expect(page.locator('#cder-source')).toHaveAttribute('href', new RegExp('fda.gov/.+-' + year + '$'));
  }
  await expect(page.locator('#region-counts button')).toHaveCount(8);
  await page.locator('#region-jump').selectOption('japan');
  await expect(page.locator('#cat-filter-region')).toHaveValue('japan');
  await expect(page.locator('#catalog-body tr[data-company]')).toHaveCount(98);
  expect(errors).toEqual([]);
});

test('two MIDAS periods, country selectors, keyboard toggles and boundaries', async ({ page }) => {
  const errors = await open(page);
  const table = page.locator('#country-table');
  await expect(table.locator('tbody tr')).toHaveCount(14);
  await expect(table.locator('tr[data-country="US"] td.num')).toHaveText(['797.8', '906.5']);
  await expect(table.locator('tr[data-country="CN"]')).toContainText('Hospital');
  await expect(table.locator('tr[data-country="BR"]')).toContainText('Retail');
  await expect(table.locator('tr[data-country="CH"] td.num')).toHaveText(['—', '—']);
  await expect(table.locator('tr[data-country="CH"] a')).toHaveText('Swissmedic');
  await expect(page.locator('#country-sources a')).toHaveCount(2);
  await page.locator('#country-all').click();
  await expect(page.locator('.market-row')).toHaveCount(14);
  await page.locator('#country-all').click();
  await expect(page.locator('.market-row')).toHaveCount(0);
  await table.locator('input[data-cty="CN"]').press('Space');
  await expect(page.locator('.market-row b')).toHaveText('708');
  await page.locator('#country-unit [data-unit=products]').click();
  await expect(page.locator('.market-row b')).toHaveText('908');
  await page.locator('#lang-toggle').click();
  await expect(page.locator('.market-row')).toContainText('中国');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('audited revenue, US milestones and approval sources refer to the same project', async ({ page }) => {
  const errors = await open(page);
  await page.locator('#reviewed-sales').check();
  await expect(page.locator('#catalog-body tr[data-company]')).toHaveCount(16);
  await page.locator('#catalog-body [data-company="sinopharm-holdings"]').click();
  await expect(page.locator('#company-modal-body')).toContainText('CNY 575,167,877,000');
  await expect(page.locator('#company-modal-body .kv a').first()).toHaveAttribute('href', /hkexnews.hk/);
  await page.keyboard.press('Escape');
  await page.locator('#cat-reset').click();
  await page.locator('#cat-search').fill('icotrokinra');
  await page.locator('#catalog-body [data-company="protagonist-therapeutics"]').click();
  await page.locator('button[data-tab="tabPipeline"]').click();
  const drug = page.locator('#company-modal-body tr').filter({ hasText: 'Icotyde' });
  await expect(drug).toContainText('2026-03-17');
  await expect(drug).toContainText('plaque psoriasis');
  await expect(drug.locator('a')).toHaveAttribute('href', /www.fda.gov/);
  await page.keyboard.press('Escape');
  await page.locator('#milestone-new').check();
  await expect(page.locator('#milestone-timeline .timeline-card')).toHaveCount(12);
  await page.locator('#milestone-timeline .timeline-card').filter({ hasText: 'Icotyde' }).press('Enter');
  await expect(page.locator('[data-tab=tabMilestones]')).toHaveClass(/active/);
  await expect(page.locator('#company-modal-body')).toContainText('Icotyde');
  expect(errors).toEqual([]);
});

test('the take-private of Catalent and sale of three sites have separate counterparties', async ({ page }) => {
  const errors = await open(page);
  await page.locator('#cat-search').fill('Novo Holdings');
  await page.locator('#catalog-body [data-company="novo-holdings"]').click();
  await page.locator('button[data-tab="tabDeals"]').click();
  const cards = page.locator('#company-modal-body .deal-card');
  await expect(cards).toHaveCount(2);
  await expect(cards.filter({ hasText: 'Catalent' }).first()).toContainText('$16.5B');
  await expect(cards.filter({ hasText: 'fill-finish' })).toContainText('$11.723B');
  await expect(cards.locator('[data-company-link=catalent]')).toContainText('Target');
  await expect(cards.locator('[data-company-link=novo-nordisk]')).toContainText('Acquirer');
  expect(errors).toEqual([]);
});

test('the US application decision links to its dated FDA letter', async ({ page }) => {
  const errors = await open(page);
  await page.locator('#cat-search').fill('Summit');
  await page.locator('#catalog-body [data-company="summit-therapeutics"]').click();
  await page.locator('[data-tab="tabPipeline"]').click();
  const row = page.locator('#company-modal-body tr').filter({ hasText: /ivonescimab/i });
  await expect(row).toContainText('EGFR');
  await expect(row).toContainText('US CRL');
  await expect(row).toContainText('2026-11-13');
  await expect(row.locator('a.status-source')).toHaveAttribute('href',
    'https://download.open.fda.gov/crl/CRL_BLA761524_20261113.pdf#page=1');
  expect(errors).toEqual([]);
});
