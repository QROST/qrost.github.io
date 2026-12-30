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
  // Renfro's own account documents employment as well as the eight joint credits.
  await expect(path.locator('.guide-path-edge[data-open-relation^="reading-office"]')).toHaveCount(1);
  await path.locator('.guide-shared-projects summary').click();
  await expect(path.locator('.guide-shared-projects button').nth(7)).toBeVisible();
  await expect(path).toContainText('different phases');
  await page.locator('#guide-shared').check();
  await expect(path.locator('.guide-path-edge.shared')).toHaveCount(0);
  await expect(path.locator('.guide-path-edge[data-open-relation]')).toHaveCount(1);

  // Separate interventions in the same opera house, two centuries apart.
  await page.goto(root + '?architect=knobelsdorff&with=paulick&candidates=0&shared=0#guide-pair');
  await expect(path.locator('.guide-shared-projects button')).toHaveCount(1);
  await expect(path.locator('.guide-path-edge')).toHaveCount(0);
  await expect(path).toContainText('1742');
  await expect(path).toContainText('1955');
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

test('phase dates and distinct publications survive person, pair and work lookup', async ({ page }) => {
  await offline(page);
  await page.goto(root + '?architect=liang&with=zheng&candidates=0&shared=0#guide-pair');
  const path = page.locator('#guide-path');
  await expect(path.locator('.guide-path-edge')).toHaveCount(3);
  await expect(path).toContainText('李道增');
  await expect(path).toContainText('庄惟敏');
  await expect.poll(() => page.evaluate(() => {
    const title = document.getElementById('page-title').getBoundingClientRect();
    return title.top >= document.querySelector('.site-header').getBoundingClientRect().bottom;
  })).toBe(true);
  await page.goto(root + '?architect=kaiji&with=chang&candidates=0&shared=0#guide-pair');
  await path.locator('[data-open-relation]').first().click();
  const detail = page.locator('#detail-content');
  await expect(detail.locator('.guide-source')).toHaveCount(2);
  await expect(detail.locator('.detail-eyebrow')).toContainText('专题选读');
  await expect(detail).toContainText('屋檐');
  await page.locator('#detail-close').click();
  const search = page.locator('#guide-search');
  await search.fill('鲍立克 1955 柏林');
  const hit = page.locator('#guide-matches [data-guide-hit="work-wd-q312576"]');
  await expect(hit).toContainText('柏林国立歌剧院');
  await expect(hit).toContainText('鲍立克');
  await hit.click();
  await expect(detail).toContainText('理查德·鲍立克');
  await expect(detail).toContainText('1955 年重开');
  await expect(detail).toContainText('2010–2017');
});

test('multi-phase reading keeps old person links and warns about uncertain openings', async ({ page }) => {
  await offline(page);
  await page.goto(root + '?architect=person-reading-zhangM');
  await expect(page.locator('#guide-name')).toHaveText('章明');
  const search = page.locator('#guide-search');
  await search.fill('谷口吉生 MoMA 2004');
  await page.locator('#guide-matches [data-guide-hit="work-wd-q188740"]').click();
  const detail = page.locator('#detail-content');
  await expect(detail).toContainText('1939 / 1964 / 1984 / 2004 / 2019');
  await expect(detail).toContainText('谷口吉生');
  await page.locator('#detail-close').click();
  await page.goto(root + '?work=work-wd-q14708175');
  await expect(detail).toContainText('开放早于出生');
  await expect(detail).toContainText('参与阶段待核');
});
