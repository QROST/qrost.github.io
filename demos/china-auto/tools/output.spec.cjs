const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN' });

test('china-auto: city output keeps separate evidence, periods and source links', async ({ page, isMobile }) => {
  await offline(page);
  // Test both an unavailable CDN and a delayed renderer. The local
  // catalog and output view should never have to wait for either.
  let unblock;
  if (!isMobile) {
    const resume = new Promise(resolve => { unblock = resolve; });
    await page.route('**/*echarts*/**', async route => {
      await resume;
      await route.fallback();
    });
  }
  if (isMobile) await page.route('**/*echarts*/**', route => route.abort());
  await page.goto('/demos/china-auto/', { waitUntil: 'domcontentloaded' });
  const bars = page.locator('#overview-chart button');
  const catalog = page.locator('#catalog-body [data-city]');
  const order = rows => rows.evaluateAll(buttons => buttons.map(b => b.dataset.city));
  await expect(bars).toHaveCount(11);
  if (!isMobile) {
    await expect(page.locator('#china-map canvas')).toHaveCount(0);
    unblock();
    await expect(page.locator('#china-map canvas').first()).toBeVisible();
    await expect(page.locator('#cluster-graph canvas').first()).toBeVisible();
  } else await expect(page.locator('#china-map-error')).toBeVisible();
  await expect(page.locator('#overview-chart-error')).toBeHidden();
  await expect(page.locator('#overview-chart [data-city="beijing"]')).toContainText('146.7');
  const figures = await page.locator('.national-table tbody tr').evaluateAll(rows =>
    rows.map(row => [...row.querySelectorAll('td')].map(cell => cell.textContent)));
  expect(figures).toEqual([
    ['317.2', '2,949'], ['210.9', '1,661.8'], ['309', '2,937.6'],
    ['205', '1,646.1'], ['103.2', '1,030.3'], ['56.2', '517.4']
  ]);
  await expect(page.locator('#national-note')).toContainText('2,948.4');
  await expect(page.locator('.national-output a').first()).toHaveAttribute('href', /miit\.gov\.cn/);

  const trigger = page.locator('#overview-chart [data-city="tianjin"]');
  await trigger.press('Enter');
  await expect(page.locator('#city-tabStats')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#city-modal-body')).toContainText('79.04');
  await expect(page.locator('#city-modal-body')).toContainText('79.02');
  await expect(page.locator('#city-modal-body a[href*="7377714"]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  await page.locator('[data-output="nev_output"]').click();
  await expect(bars).toHaveCount(12);
  const expected = await order(bars);
  expect(expected).toContain('baoding');
  expect(expected).toContain('zhengzhou');
  expect(expected).not.toContain('hefei');
  expect(expected).not.toContain('changzhou');
  const sort = page.locator('#catalog-head [data-sort="nev"]');
  await sort.press('Enter');
  expect((await order(catalog)).slice(0, 12)).toEqual(expected);
  await sort.press('Space');
  expect((await order(catalog)).slice(0, 12)).toEqual(expected.slice().reverse());
  await expect(sort).toBeFocused();
  const row = page.locator('#catalog-body [data-city="changzhou"]');
  await expect(row).toContainText('>81');
  await row.locator('a[href*="898178874253419"]').evaluate(a => {
    a.addEventListener('click', e => e.preventDefault(), { once: true });
    a.click();
  });
  await expect(page.locator('#city-modal')).toBeHidden();
  await page.locator('#cat-reset').click();
  await expect(page.locator('#catalog-head [data-sort="output"]')).toHaveAttribute('aria-sort', 'descending');

  await page.locator('#lang-toggle').click();
  await page.locator('#theme-toggle').click();
  await expect(page.locator('#kpi-output-cities')).toHaveText('12 / 28 cities verified');
  await expect(page.locator('[data-output="nev_output"]')).toHaveAttribute('aria-pressed', 'true');
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.locator('#overview-chart [data-city="baoding"]').click();
  expect(await page.locator('#city-modal-body').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
});

test('china-auto: organization product columns sort displayed labels and hidden sorts reset', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/china-auto/');
  for (const key of ['powertrain', 'segment', 'export']) {
    const header = page.locator('#orgs-head [data-sort="' + key + '"]');
    for (const direction of [1, -1]) {
      await header.press('Enter');
      await expect(header).toBeFocused();
      const ordered = await header.evaluate((th, dir) => {
        const values = Array.from(document.querySelectorAll('#orgs-body tr'), r => r.cells[th.cellIndex].textContent.trim());
        const en = window.CHINA_AUTO_I18N.isEn();
        const levels = en ? ['Low', 'Some', 'Major'] : ['低', '中', '高'];
        const isLevel = th.dataset.sort === 'export';
        const known = v => isLevel ? levels.includes(v) : v !== '—';
        const display = values.filter(known);
        const compare = (x, y) => isLevel ? levels.indexOf(x) - levels.indexOf(y) : x.localeCompare(y, en ? 'en' : 'zh');
        return new Set(display).size > 1 && display.every((v, i) =>
          v === values[i] && (!i || compare(display[i - 1], v) * dir <= 0));
      }, direction);
      expect(ordered).toBe(true);
    }
  }
  const product = page.locator('[data-org-group="product"]');
  await product.press('Enter');
  await expect(product).toBeFocused();
  await expect(page.locator('#orgs-head [data-sort="export"]')).toHaveCount(0);
  await expect(page.locator('#orgs-head [data-sort="type"]')).toHaveAttribute('aria-sort', 'ascending');
});
