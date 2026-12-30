const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN' });

// Verify the user-visible calculations and evidence. The independent SQLite
// checks in audit_snapshot.py cover the complete archive, including the CSV.
test('housing evidence keeps historical prices separate from dated quotes and estimates', async ({ page }, testInfo) => {
  await offline(page);
  await page.goto('/demos/china-housing/');
  const isPhone = testInfo.project.name === 'touch';
  const pick = async id => {
    await page.locator('#table-search').fill('#' + id);
    const region = isPhone ? '#table-cards' : '#table-body';
    await page.locator(region + ' [data-listing-detail="' + id + '"]').click();
  };
  const close = async () => page.keyboard.press('Escape');
  await expect(page.locator('#hero-count')).toHaveText('249 / 392 套');
  await expect(page.locator('#hero-disclaimer')).toContainText('2024-06 – 2026-06');
  await page.locator('[data-filter="hasSource"]').click();
  await expect(page.locator('#table-count')).toContainText('59 / 249');
  await page.locator('#tier1-toggle').check();
  await expect(page.locator('#hero-count')).toHaveText('392 / 392 套');
  await expect(page.locator('#source-rollup')).toContainText('420 · 最新 2026-12-30 · 原页 234 · 公开索引 186');
  await expect(page.locator('#source-rollup a')).toHaveAttribute('href', 'data/dated-offers.csv');
  await pick(379);
  await expect(page.locator('#lm-sub')).toContainText('65万');
  await expect(page.locator('#lm-provenance a')).toContainText('27.6万');
  await page.locator('#lm-offers summary').click();
  const first = page.locator('#lm-offers tbody tr').first();
  await expect(first).toContainText('2026-12-30');
  await expect(first.locator('a')).toHaveAttribute('href', 'https://m.fang.com/esf/guilin/16_5495976.html');
  expect(await first.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await close();
  // Index-only quotes deliberately stay out of the original-page filter.
  await page.locator('#table-search').fill('#4');
  await expect(page.locator('[data-listing-detail="4"]')).toHaveCount(0);
  await page.locator('[data-filter="hasSource"]').click();
  await pick(4);
  await page.locator('#lm-offers summary').click();
  await expect(page.locator('#lm-offers tbody tr').first()).toContainText('公开索引');
  await expect(page.locator('#lm-offers tbody tr').first()).toContainText('核查 2026-12-30');
  await close();
  await pick(1);
  await expect(page.locator('#lm-provenance')).toContainText('租金待核');
  await close();
  await pick(322);
  await page.locator('[data-lm-tab="policy"]').click();
  await expect(page.locator('#lm-policy-scope')).toContainText('无产权证');
  await expect(page.locator('#lm-policy-tco')).toBeEmpty();
  await close();
  await pick(125);
  await page.locator('[data-lm-tab="policy"]').click();
  const loan = page.locator('#lm-policy-tco');
  await expect(loan).toContainText('¥39,500');
  await expect(loan).toContainText('¥592,500');
  await expect(loan).toContainText('¥15,077/月');
  await expect(loan.locator('a')).toHaveCount(3);
  await close();
  await page.locator('#table-search').fill('');
  await page.locator('[data-pp-tab="compare"]').click();
  await expect(page.locator('#pp-compare-table tbody tr')).toHaveCount(143);
  await page.locator('#pp-prov-filter').selectOption('广西');
  const row = page.locator('#pp-compare-table tr').filter({ hasText: '桂林' });
  await expect(row).toContainText('15% · 省');
  await expect(row.locator('a')).toHaveCount(1);
  if (isPhone) {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 750 });
      for (const lang of ['zh', 'en']) {
        await page.evaluate(code => window.__setLang(code), lang);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        expect(await page.locator('#base-legend').evaluate(el => el.getBoundingClientRect().right))
          .toBeLessThanOrEqual(width);
      }
    }
  }
});

test('links keep the budget until the visitor opens the full listing or comparison', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/china-housing/#l=347');
  await expect(page.locator('#scope-outside')).toBeVisible();
  await expect(page.locator('#tier1-toggle')).not.toBeChecked();
  await expect(page.locator('#listing-modal')).toBeHidden();
  await page.locator('#open-scope-link').click();
  await expect(page.locator('#tier1-toggle')).toBeChecked();
  await expect(page.locator('#lm-title')).toContainText('台北');
  await page.locator('[data-lm-tab="near"]').click();
  await expect(page.locator('#lm-near-list [data-near="metro"]')).toContainText('忠孝新生');
  await expect(page.locator('#lm-near-list')).not.toContainText('灣仔');
  await page.locator('#lm-close').click();
  await page.goto('/demos/china-housing/?comparison#c=1,347');
  await expect(page.locator('#cmp-modal')).toBeVisible();
  await expect(page.locator('#cmp-modal')).toContainText('台北');
  await page.goto('/demos/china-housing/?unavailable#l=9000000');
  await expect(page.locator('#scope-missing')).toBeVisible();
  await expect(page.locator('#open-scope-link')).toBeHidden();
});

test('the six-year air series keeps masked cells empty and uses the same point', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/china-housing/?climate#l=1');
  await page.locator('[data-lm-tab="climate"]').click();
  const air = page.locator('#lm-air');
  await expect(air.locator('li')).toHaveCount(6);
  await expect(air.locator('li').last()).toContainText('25.0');
  await expect(air.locator('li').last()).toContainText('2025');
  await expect(air.locator('a').last()).toHaveAttribute('href','https://doi.org/10.5281/zenodo.21770406');
  expect(await air.evaluate(n => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1);
  await page.locator('#lm-close').click();
  await page.goto('/demos/china-housing/?coast#l=61');
  await page.locator('[data-lm-tab="climate"]').click();
  await expect(air).toContainText('缺测');
  await expect(air.locator('li')).toHaveCount(0);
});
