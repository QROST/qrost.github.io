const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN' });

// Verify the user-visible calculations and evidence. The independent SQLite
// checks in audit_snapshot.py cover the complete archive, including the CSV.
test('housing column choices survive reload and the sort remains visible across breakpoints', async ({ page }) => {
  await offline(page);
  await page.setViewportSize({width: 1152, height: 820});
  await page.goto('/demos/china-housing/#table');
  const live = page.locator('[data-group="live"]');
  const selected = page.locator('#table-columns [aria-pressed="true"]');
  const current = page.locator('#table-head [aria-sort]:not([aria-sort="none"])');
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  await expect(current).toHaveAttribute('data-col', 'comfortMonths');
  await live.click();
  await expect(current).toHaveAttribute('data-col', 'id');
  await expect(current).toHaveAttribute('aria-sort', 'ascending');
  for (const group of ['infra', 'risk', 'avoid']) {
    await page.locator('[data-group="' + group + '"]').click();
  }
  await expect(selected).toHaveCount(0);
  await page.reload();
  await expect(live).toHaveAttribute('aria-pressed', 'false');
  await expect(selected).toHaveCount(0);
  await page.setViewportSize({width: 360, height: 760});
  await expect(page.locator('#table-columns')).toBeHidden();
  const sort = name => page.getByRole('combobox', { name, exact: true });
  const listings = sort('小区挂牌排序');
  const picker = sort('样本明细排序');
  await expect(listings).toHaveAttribute('id', 'market-order');
  await expect(picker).toHaveAttribute('id', 'table-sort');
  await listings.selectOption('price');
  await picker.selectOption('comfortMonths:-1');
  await expect(picker).toHaveValue('comfortMonths:-1');
  await expect(listings).toHaveValue('price');
  await page.locator('#lang-toggle').click();
  await expect(sort('Sort community listings')).toHaveValue('price');
  await expect(sort('Sort housing records')).toHaveValue('comfortMonths:-1');
  await page.setViewportSize({width: 1152, height: 820});
  await expect(current).toHaveAttribute('data-col', 'id');
  await expect(selected).toHaveCount(0);
});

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
  await expect(page.locator('#table-count')).toContainText('61 / 249');
  await page.locator('#tier1-toggle').check();
  await expect(page.locator('#hero-count')).toHaveText('392 / 392 套');
  await expect(page.locator('#source-rollup')).toContainText('646 · 最新 2026-12-30 · 原页 329 · 公开索引 317');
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
  await expect(row.locator('td').nth(2).locator('a')).toHaveCount(1);
  const population = row.locator('[data-census]');
  await expect(population.locator('summary')).toContainText('+3.86%');
  await population.locator('summary').click();
  await expect(population).toContainText('4,747,963');
  await expect(population).toContainText('4,931,137');
  await expect(population).toContainText('14.82%');
  await expect(population.locator('a')).toHaveCount(3);
  await expect(population.locator('a').first()).toHaveAttribute('href', /#page=27$/);
  if (isPhone) {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 750 });
      for (const lang of ['zh', 'en']) {
        await page.evaluate(code => window.__setLang(code), lang);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        const viewport = page.locator('#pp-compare-scroll');
        const detail = viewport.locator('tbody tr [data-census]').first();
        const expander = detail.locator('summary');
        if (!(await detail.evaluate(el => el.open))) await expander.click();
        await viewport.evaluate(el => { el.scrollLeft = el.scrollWidth; });
        const bounds = await detail.evaluate(el => {
          const row = el.closest('tr');
          const pane = el.closest('#pp-compare-scroll').getBoundingClientRect();
          const label = row.cells[0].getBoundingClientRect();
          const body = el.querySelector('.census-detail').getBoundingClientRect();
          return { left: body.left - label.right, right: pane.right - body.right };
        });
        expect(bounds.left).toBeGreaterThan(0);
        expect(bounds.right).toBeGreaterThan(0);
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

test('district references use local services and keep station observations out of ERA5', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/china-housing/?county#l=217');
  await expect(page.locator('#lm-title')).toContainText('玉溪');
  await expect(page.locator('#lm-sub')).toContainText('县级参考点');
  await page.locator('[data-lm-tab="near"]').click();
  await expect(page.locator('#lm-near-list [data-near="train"]')).toContainText('元江');
  const local = page.locator('#lm-regional');
  await expect(local).toContainText('元江哈尼族彝族傣族自治县人民医院');
  await expect(local.locator('a')).toHaveCount(3);
  await page.locator('[data-lm-tab="climate"]').click();
  const station = page.locator('#lm-station');
  await expect(station.locator('li')).toHaveCount(12);
  await expect(station).toContainText('3625 / 3652');
  await expect(page.locator('#lm-grid-climate')).toBeHidden();
  await expect(page.locator('#lm-air li')).toHaveCount(6);
  expect(await station.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await page.locator('#lm-close').click();
  await page.locator('#table-search').fill('#44');
  await page.locator('[data-listing-detail="44"]:visible').first().click();
  await expect(page.locator('#lm-sub')).toContainText('小观镇');
  await page.locator('[data-lm-tab="climate"]').click();
  await expect(station).toBeHidden();
  await expect(page.locator('#lm-grid-climate')).toBeVisible();
  await expect(page.locator('#lm-climate-note')).toContainText('邻近 ERA5');
  await page.locator('[data-lm-tab="near"]').click();
  await expect(local).toContainText('小观镇卫生院');
  await expect(local).not.toContainText('元江');
});

test('completion evidence separates presale, project year and title review', async ({ page }, testInfo) => {
  await offline(page);
  await page.goto('/demos/china-housing/');
  await page.locator('#tier1-toggle').check();
  const cards = testInfo.project.name === 'touch' ? '#table-cards' : '#table-body';
  const pick = async id => {
    await page.locator('#table-search').fill('#' + id);
    await page.locator(cards + ' [data-listing-detail="' + id + '"]').click();
  };
  await pick(15);
  await page.locator('[data-lm-tab="climate"]').click();
  const peers = await page.evaluate(() => Object.entries(window.HOUSING_ENRICHED)
    .filter(([id, d]) => id !== '15' && d.builtYear && Math.abs(d.builtYear - 2005) <= 7).length);
  expect(peers).toBeGreaterThanOrEqual(8);
  await expect(page.locator('#lm-facts')).toContainText('其他 ' + peers + ' 个样本');
  await page.locator('#lm-close').click();
  await pick(335);
  await page.locator('[data-lm-tab="climate"]').click();
  await expect(page.locator('#lm-facts .year-basis')).toContainText('预售');
  await page.locator('#lm-close').click();
  await pick(337);
  await page.locator('[data-lm-tab="climate"]').click();
  await expect(page.locator('#lm-facts .year-basis')).toContainText('建成 2026');
  await expect(page.locator('#lm-facts .year-basis a')).toHaveAttribute('href', /archiposition/);
  await page.locator('#lm-close').click();
  for (const [id, wording] of [[113, '登记用途'], [203, '办证延误']]) {
    await pick(id);
    await page.locator('[data-lm-tab="policy"]').click();
    await expect(page.locator('#lm-policy-scope')).toContainText(wording);
    await expect(page.locator('#lm-policy-tco')).toBeEmpty();
    await page.locator('#lm-close').click();
  }
  await page.locator('#table-search').fill('#335');
  await page.locator('[data-filter="age20"]').click();
  await expect(page.locator('[data-listing-detail="335"]')).toHaveCount(0);
});

test('comparison uses the displayed units and skips incomplete metrics on a narrow screen', async ({ page }, testInfo) => {
  const phone = testInfo.project.name === 'touch';
  if (phone) await page.setViewportSize({ width: 320, height: 710 });
  await offline(page);
  await page.goto('/demos/china-housing/#c=15,94,322');
  const modal = page.locator('#cmp-modal');
  const grid = page.locator('#cmp-body');
  const years = page.locator('[data-cmp-key="builtAge"]');
  await expect(modal).toBeVisible();
  await expect(grid.locator('.cmp-head [data-open]')).toHaveCount(3);
  await expect(grid.locator('[data-cmp-key="area"] .cmp-emphasis')).toHaveCount(1);
  await expect(years.locator('.cmp-emphasis')).toHaveCount(0);
  await expect(years).toContainText('待核');
  await expect(grid.locator('[data-cmp-key="budgetArea"]')).toContainText('折合面积');
  expect(await grid.evaluate(n => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1);
  await page.locator('#cmp-close').click();
  await page.goto('/demos/china-housing/?view=compare#c=15,94');
  await expect(modal).toBeVisible();
  await expect(grid.locator('.cmp-head [data-open]')).toHaveCount(2);
  await expect(years.locator('.cmp-emphasis')).toHaveCount(1);
  await expect(years.locator('[role="cell"]').last()).toHaveClass(/cmp-emphasis/);
  await grid.locator('[data-open="15"]').click();
  await page.locator('[data-lm-tab="climate"]').click();
  await expect(page.locator('#lm-facts .year-basis')).toContainText('项目资料');
  await expect(page.locator('#lm-facts .year-basis a')).toHaveAttribute('href', /jl\.gov\.cn/);
});

test('age map and both sort directions agree with dated rows, methodology expands on arrival', async ({ page }, testInfo) => {
  const phone = testInfo.project.name === 'touch';
  await offline(page);
  await page.goto('/demos/china-housing/');
  await page.locator('[data-dim="builtAge"]').click();
  await expect(page.locator('#map-dim-note')).toContainText(/可标房龄 \d+ \/ \d+/);
  await page.locator('#tier1-toggle').check();
  const region = phone ? '#table-cards' : '#table-body';
  const rows = page.locator(region + ' [data-listing-detail]');
  for (const dir of [-1, 1]) {
    if (phone) await page.locator('#table-sort').selectOption('builtAge:' + dir);
    else {
      const head = page.locator('#table-head [data-col="builtAge"]');
      if (await head.getAttribute('aria-sort') !== (dir === 1 ? 'ascending' : 'descending')) {
        await head.locator('button').click();
      }
      await expect(head).toHaveAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
    }
    const years = await rows.evaluateAll(nodes => nodes.map(n =>
      window.HOUSING_ENRICHED[n.dataset.listingDetail]?.builtYear ?? null));
    expect(years.length).toBe(392);
    const known = years.filter(y => y != null);
    expect(known.length).toBeGreaterThan(60);
    expect(years.slice(0, known.length)).toEqual([...known].sort((a, b) => (b - a) * dir));
    expect(years.slice(known.length).every(y => y == null)).toBe(true);
  }
  await page.locator('#hero-disclaimer a').click();
  await expect(page.locator('#method-years')).toBeVisible();
  await expect(page.locator('#method-years a')).toHaveAttribute('href', 'data/completion-review.csv');
});


test('regional heating gates, distinct rail modes and scoped population agree across views', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/china-housing/');
  const filter = name => page.locator(`[data-filter="${name}"]`);
  const count = page.locator('#table-count');
  await filter('heated').click();
  await expect(filter('heated')).toHaveAttribute('aria-pressed', 'true');
  await expect(count).toContainText('96 / 249');
  await page.locator('[data-qz="heat"]').click();
  await expect(page.locator('#qz-result')).toContainText('共 96 套');
  await expect(page.locator('#qz-result [data-open="228"]')).toHaveCount(0);
  await filter('heated').click();
  await page.locator('#table-search').fill('#2');
  await filter('hsr20').click();
  await expect(count).toContainText('1 / 249');
  await filter('metro20').click();
  await expect(count).toContainText('0 / 249');
  await filter('metro20').click();
  await filter('hsr20').click();
  await page.locator('#table-search').fill('#326');
  await page.locator('[data-listing-detail="326"]:visible').first().click();
  await page.locator('[data-lm-tab="climate"]').click();
  const summary = page.locator('#lm-facts [data-population]');
  await expect(summary).toContainText('阿尔山市');
  await expect(summary).toContainText('-52.71%');
  await page.evaluate(() => window.__setLang('en'));
  await expect(summary).toContainText('Arxan City');
  await expect(summary).toContainText('2010–2020 censuses');
  await page.locator('[data-lm-tab="policy"]').click();
  await expect(page.locator('#lm-title')).toContainText('Arxan');
  await page.locator('#lm-policy-facts > details > summary').click();
  const sourceNote = page.locator('#lm-policy-facts details details').last();
  await expect(sourceNote).toContainText('Conditions in Chinese');
  await sourceNote.locator('summary').click();
  await expect(sourceNote.locator('[lang="zh-CN"]')).toBeVisible();
  await expect(page.locator('#lm-policy-facts')).toContainText('32,301 residents');
  await expect(page.locator('#lm-policy-facts')).toContainText('-52.71%');
});

test('resource lists distinguish a named district from other towns and forest operations', async ({ page }) => {
  await offline(page);
  await page.goto('/demos/china-housing/');
  await page.locator('#tier1-toggle').check();
  const inspect = async id => {
    await page.locator('#table-search').fill('#' + id);
    await page.locator('[data-listing-detail="' + id + '"]:visible').first().click();
    await page.locator('[data-lm-tab="policy"]').click();
  };
  const chips = page.locator('#lm-policy-why');
  await inspect(106);
  await expect(chips).toContainText('个旧市 · 2008');
  await page.keyboard.press('Escape');
  await inspect(107);
  await expect(chips).not.toContainText('资源枯竭');
  await expect(page.locator('#lm-policy-facts')).toContainText('下辖地区列名');
  await page.keyboard.press('Escape');
  await inspect(322);
  await expect(chips).toContainText('下花园区 · 2009');
  await page.keyboard.press('Escape');
  await inspect(326);
  await expect(chips).not.toContainText('资源枯竭');
  await expect(page.locator('#lm-policy-facts')).toContainText('阿尔山市 · 森工');
  await page.keyboard.press('Escape');
  await page.locator('[data-pp-tab="compare"]').click();
  const table = page.locator('#pp-compare-table');
  await expect(table.locator('[data-resource-level]')).toHaveCount(143);
  const shaoguan = table.locator('tr').filter({ hasText: '韶关市' });
  await expect(shaoguan.locator('[data-resource-level] a')).toHaveAttribute('href', /id=19540/);
  await expect(shaoguan.locator('[data-resource-level]')).toContainText('2011');
  await expect(page.locator('#pp-compare-note a[href*="ndrc.gov.cn"]')).toHaveCount(3);
  await expect(page.locator('#pp-compare-note a[href="data/census-areas.csv"]')).toHaveCount(1);
  await expect(table.locator('[data-census]')).toHaveCount(143);
  const changchun = table.locator('tr').filter({ hasText: '长春市' }).locator('[data-census="rebased"]');
  await changchun.locator('summary').click();
  await expect(changchun).toContainText('8,767,375');
  await expect(changchun).toContainText('计入公主岭');
  await expect(changchun).toContainText('+3.42%');
  const loudi = table.locator('tr').filter({ hasText: '娄底市' });
  await expect(loudi.locator('[data-resource-level] a')).toHaveCount(2);
  await page.evaluate(() => window.__setLang('en'));
  await expect(table.locator('[data-resource-level="forestry"]').first()).toContainText('forestry');
});
