const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN' });

test('architecture reading connects phases, people and sources without implying collaboration', async ({ page }) => {
  await offline(page);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/demos/architecture-history/');
  const input = page.locator('#guide-search');
  await expect(input).toBeEnabled();
  await expect(page.locator('#coordinate-list li')).toHaveCount(0);
  await expect(page.locator('#lineage-list .lineage-edge')).toHaveCount(50);
  const title = page.locator('#guide-name');
  await input.fill('清华大学图书馆');
  await input.press('Enter');
  const record = page.locator('#detail-content');
  for (const year of ['1919', '1931', '1991', '2016']) await expect(record).toContainText(year);
  await expect(record.locator('.guide-source')).toHaveAttribute('href', 'https://www.tsinghua.edu.cn/info/1360/1391.htm');
  await record.locator('[data-guide-person="person-wd-q60991692"]').click();
  await expect(title).toHaveText('关肇邺');
  const explore = page.locator('#guide-columns');
  await expect(explore.locator('[data-guide-person="person-wd-q5726174"]')).toContainText('同一项目署名');
  await explore.locator('[data-guide-person="person-wd-q467140"]').click();
  await expect(title).toHaveText('林徽因');
  await explore.locator('[data-guide-back]').click();
  await expect(title).toHaveText('关肇邺');
  await input.fill('鸟巢');
  await input.press('Enter');
  await expect(record).toContainText('中方设计主持人');
  await page.locator('#detail-close').click();

  await page.locator('#guide-lineage').click();
  await expect(page.locator('#lineage-search')).toHaveValue('关肇邺');
  await expect(page.locator('#lineage-list')).toContainText('林徽因');
  await page.locator('#lineage-reset-filters').click();
  await page.locator('#lineage-search').fill('吴良镛');
  await page.locator('#show-all-related').click();
  await expect(page.locator('#lineage-list')).toContainText('共同执教');
  await page.locator('#lineage-graph').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('#lineage-graph').evaluate(element => {
    const chart = window.echarts.getInstanceByDom(element);
    const links = chart?.getOption().series[0].links || [];
    return links.some(edge => edge.relationType === 'teaching' && edge.symbol.every(s => s === 'none'));
  })).toBe(true);
  await page.locator('.coordinate-details > summary').click();
  await page.locator('#coordinate-list [data-next-records]').click();
  await expect(page.locator('#coordinate-list [data-open-entity]')).toHaveCount(200);
  expect(errors).toEqual([]);
});

test('architecture reading uses the same aliases on phones in English and dark mode', async ({ page }) => {
  await offline(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    localStorage.setItem('architecture-history-lang', 'en');
    localStorage.setItem('qrost-architecture-history-theme', 'dark');
  });
  await page.goto('/demos/architecture-history/');
  const input = page.locator('#guide-search');
  await expect(input).toBeEnabled();
  await input.fill('扎哈');
  await input.press('Enter');
  await expect(page.locator('#guide-name')).toHaveText('Zaha Hadid');
  await expect(page.locator('#guide-columns')).toContainText('Buildings');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('architecture reading distinguishes two Boston library buildings and two Water Cube phases', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/architecture-history/');
  const search = page.locator('#guide-search');
  await expect(search).toBeEnabled();
  const record = page.locator('#detail-content');
  const related = id => record.locator('.guide-record [data-open-entity="' + id + '"]');
  await search.fill('Q894583');
  await search.press('Enter');
  await expect(record.locator('.guide-record [data-open-entity]')).toHaveCount(2);
  await related('work-wd-q4948040').click();
  await expect(record.locator('.guide-flag')).toContainText('约翰逊');
  await expect(record.locator('[data-guide-person="person-wd-q183528"]')).toHaveCount(0);
  await related('work-wd-q894583').click();
  await related('work-reading-boylston').click();
  await expect(record.locator('[data-guide-person="person-wd-q183528"]')).toHaveCount(1);
  await page.locator('#detail-close').click();
  await search.fill('水立方');
  await search.press('Enter');
  await expect(record.locator('[data-guide-work] [data-guide-person]')).toHaveCount(4);
  await expect(record.locator('.guide-record .guide-source')).toHaveCount(2);
  await expect(record).toContainText('2022');
});

test('connections respect direction, source filters and phase-specific credits', async ({ page }) => {
  await offline(page);
  await page.addInitScript(() => {
    localStorage.setItem('qrost-home-lang', 'en');
    localStorage.setItem('qrost-home-theme', 'dark');
  });
  await page.goto('/demos/architecture-history/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  const search = page.locator('#guide-search');
  await expect(search).toBeEnabled();
  await search.fill('林徽因');
  await search.press('Enter');
  await page.locator('#guide-pair-toggle').click();
  const peer = page.locator('#guide-peer');
  const path = page.locator('#guide-path');
  await peer.fill('关肇邺');
  await peer.press('Enter');
  await page.locator('#guide-raw').uncheck();
  await expect(path.locator('.guide-path-edge.out')).toHaveCount(1);
  await path.locator('[data-pair-swap]').click();
  await expect(path.locator('.guide-path-edge.in')).toHaveCount(1);
  await path.locator('.guide-path-edge').click();
  await expect(page.locator('#detail-content .guide-source')).toHaveAttribute('href', /^https:\/\/www\.tsinghua\.edu\.cn\//);
  await page.locator('#detail-close').click();
  await peer.fill('Q5726174');
  await peer.press('Enter');
  await expect(path.locator('.guide-path-edge.shared')).toHaveCount(0);
  await page.locator('#guide-shared').check();
  await expect(path.locator('.guide-path-edge.shared')).toContainText('Tsinghua University Library');
  await expect(path).toContainText('different phases');
  await path.locator('.guide-path-edge.shared').click();
  await expect(page.locator('#detail-content')).toContainText('1919');
  await page.locator('#detail-close').click();
  await peer.press('Escape');
  await expect(peer).toHaveValue('');
  await peer.press('Escape');
  await expect(page.locator('#guide-pair')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('share links preserve the selected architect, path options and building phases', async ({ page }) => {
  await offline(page);
  const root = '/demos/architecture-history/';
  await page.goto(root + '?architect=xianjue&with=lin&candidates=0&shared=1&extra=ignore#guide-pair');
  const path = page.locator('#guide-path');
  await expect(page.locator('#guide-name')).toContainText('刘先觉');
  await expect(page.locator('#guide-raw')).not.toBeChecked();
  await expect(page.locator('#guide-shared')).toBeChecked();
  await expect(path.locator('li')).toHaveCount(2);
  await expect(path).toContainText('梁思成');
  await expect(path.locator('[data-guide-link]')).toHaveAttribute('href',
    /\?architect=xianjue&with=lin&candidates=0&shared=1#guide-pair$/);
  await expect(page.locator('.guide-identity [data-guide-link]')).toHaveAttribute('href', /\?architect=xianjue$/);
  await path.locator('[data-pair-swap]').click();
  await expect(path.locator('[data-guide-link]')).toHaveAttribute('href',
    /\?architect=lin&with=xianjue&candidates=0&shared=1#guide-pair$/);
  await page.locator('#guide-next-set').click();
  await expect(page.locator('#guide-presets button')).toHaveCount(8);
  await expect(page.locator('#guide-presets')).toContainText('中村拓志');
  await page.goto(root + '?work=work-reading-jianzhen');
  const detail = page.locator('#detail-content');
  await expect(detail.locator('#detail-title')).toContainText('鉴真纪念堂');
  await expect(detail).toContainText('张致中');
  await expect(detail).toContainText('技术设计和施工图');
  await expect(detail.locator('[data-guide-link]')).toHaveAttribute('href', /\?work=work-reading-jianzhen$/);
  await expect(page.locator('#init-error')).toBeHidden();
});
