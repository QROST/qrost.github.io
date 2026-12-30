const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN' });
const root = '/demos/architecture-history/';

test('combined lookup, disambiguation and catalogue access without coordinates', async ({ page }) => {
  await offline(page);
  await page.goto(root);
  const search = page.locator('#guide-search');
  const matches = page.locator('#guide-matches');
  await expect(search).toBeEnabled();
  await search.fill('王澍　宁波博物馆');
  await expect(matches.locator('button')).toHaveCount(1);
  await expect(matches).toContainText('2008');
  await search.fill('Armand Lemay');
  await search.press('Enter');
  await expect(matches.locator('button').first()).toBeFocused();
  await expect(matches).toContainText('1934');
  await expect(matches).toContainText('1873');
  await search.fill('Christ Church');
  await search.press('Enter');
  await expect(matches.locator('button').first()).toBeFocused();
  await expect(matches).toContainText('英国');
  await expect(matches).toContainText('澳大利亚');
  await page.keyboard.press('Escape');

  const catalog = page.locator('#catalog-search');
  const period = page.locator('#period-filter');
  await catalog.fill('光之教堂 安藤忠雄');
  await expect(page.locator('[data-row-entity="work-wd-q1655766"]')).toHaveCount(1);
  await catalog.fill('天津图书馆');
  await period.selectOption('2000_present');
  await expect(page.locator('[data-row-entity="work-wd-q10939994"]')).toHaveCount(1);
  await catalog.fill('MoMA');
  for (const value of ['2000_present', '1919_1945']) {
    await period.selectOption(value);
    await expect(page.locator('[data-row-entity="work-wd-q188740"]')).toHaveCount(1);
  }
  await period.selectOption('all');
  await catalog.fill('work-reading-jianzhen');
  await page.locator('#has-coordinates-filter').check();
  await expect(page.locator('#map-coverage-count')).toContainText('0 项有坐标');
  await page.locator('#map-coverage-link').click();
  await expect(page.locator('#has-coordinates-filter')).not.toBeChecked();
  await expect(page.locator('[data-row-entity="work-reading-jianzhen"]')).toHaveCount(1);
});

test('mobile pair lookup distinguishes shared credits from several direct records', async ({ page }) => {
  await offline(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => localStorage.setItem('architecture-history-lang', 'en'));
  await page.goto(root + '?architect=renfro');
  await expect(page.locator('#guide-search')).toBeEnabled();
  const toggle = page.locator('#guide-pair-toggle');
  await expect(toggle).toBeInViewport();
  await toggle.click();
  const peer = page.locator('#guide-peer');
  const examples = page.locator('#guide-peer-hits');
  const path = page.locator('#guide-path');
  await expect(examples).toContainText('Elizabeth Diller');
  await peer.fill('Armand Lemay');
  await peer.press('Enter');
  await expect(examples.locator('button').first()).toBeFocused();
  await peer.fill('Elizabeth Diller');
  await peer.press('Enter');
  await expect(path.locator('.guide-path-edge')).toHaveCount(0);
  await expect(path.locator('.guide-shared-projects button').nth(7)).toBeVisible();
  await expect(path).toContainText('different phases');
  await page.locator('#guide-shared').check();
  await expect(path.locator('.guide-path-edge.shared')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.goto(root + '?architect=zaha&with=rem&candidates=1#guide-pair');
  await expect(path.locator('[data-open-relation]')).toHaveCount(3);
  await page.locator('#guide-raw').uncheck();
  await expect(path.locator('[data-open-relation]')).toHaveCount(1);
});

test('employment candidates point to the employee while keeping the original record', async ({ page }) => {
  await offline(page);
  await page.goto(root + '?architect=person-wd-q134165');
  await expect(page.locator('#guide-search')).toBeEnabled();
  await page.locator('#guide-lineage').click();
  const employed = page.locator('[data-lineage-type="worked_for"]');
  await expect(employed).toHaveAttribute('aria-pressed', 'true');
  const edges = () => page.locator('#lineage-graph').evaluate(el =>
    window.echarts.getInstanceByDom(el)?.getOption().series[0].links || []);
  await expect.poll(async () => (await edges()).length).toBe(4);
  const id = 'relation-res-worked-for-q134165-q298926';
  const edge = (await edges()).find(row => row.relationId === id);
  expect(edge).toMatchObject({
    source: 'person-wd-q298926', target: 'person-wd-q134165', relationType: 'employer_candidate',
  });
  await expect(page.locator('[data-open-relation="' + id + '"]').first()).toBeAttached();
});

test('former project links preserve the two phases of the Barcelona pavilion', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/architecture-history/?work=work-reading-barcelona');
  const record = page.locator('#detail-content');
  await expect(record.locator('[data-guide-link]')).toHaveAttribute('href', /[?]work=work-wd-q807915$/);
  await expect(record).toContainText('1929');
  await expect(record).toContainText('1981–1986');
  await expect(record.locator('[data-open-entity="person-reading-ramos-galino"]').first()).toBeVisible();
});
