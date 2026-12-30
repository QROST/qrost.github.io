const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({locale: 'zh-CN'});

test.beforeEach(async ({page}) => {
  await offline(page);
  await page.goto('/demos/china-housing/');
  await expect(page.locator('#market-shortcut')).toContainText('近 90 天');
});

test('recent ads respect dates, evidence, archive size and real asking budgets', async ({page}) => {
  await page.locator('#market-shortcut').click();
  await expect(page.locator('#market-period')).toHaveValue('90');
  await expect(page.locator('#market-status')).toContainText('2026-10-02 – 2026-12-30');
  await page.selectOption('#market-period', '30');
  await expect(page.locator('#market-status')).toContainText('2026-12-01 – 2026-12-30');
  await page.selectOption('#market-period', '90');
  await page.fill('#market-query', '#33');
  await page.check('#market-similar');
  await page.check('#market-direct');
  const row = page.locator('[data-sample="33"]');
  const rent = row.locator('.market-quote').last();
  await expect(rent).toHaveAttribute('data-evidence','page');
  await expect(rent).toContainText('1,200/月');
  await expect(rent).toContainText('65㎡');
  await expect(rent).toContainText('18.46/㎡·月');
  await expect(rent.locator('small a').first()).toHaveAttribute('href', /8_1019347976\.html/);
  await page.selectOption('#market-period', '30');
  await expect(page.locator('[data-sample="33"] [href*="1019347976"]')).toHaveCount(0);
  await page.selectOption('#market-period', '90');
  await row.locator('button').click();
  await page.locator('#lm-rents summary').click();
  await expect(page.locator('#lm-rents')).toContainText('2026-11-16 更新');
  await expect(page.locator('#lm-rents')).toContainText('18.46/㎡·月');
  await expect(page.locator('#lm-rents .market-local').last()).toContainText('9,873');
  await expect(page.locator('#lm-rents')).toContainText('共用一个参考点');
  await page.keyboard.press('Escape');
  await expect(row.locator('button')).toBeFocused();
  await page.uncheck('#market-direct');
  await page.uncheck('#market-similar');
  await page.fill('#market-query', '#62');
  await page.selectOption('#market-kind', 'both');
  const matched = page.locator('[data-sample="62"]');
  await expect(matched.locator('.market-quote[data-date]')).toHaveCount(2);
  const rentalDetails = matched.locator('details').last();
  await expect(rentalDetails.locator('summary')).toContainText('中位');
  await rentalDetails.locator('summary').click();
  await expect(rentalDetails.locator('li').first()).toBeVisible();
  await page.fill('#market-query', '无此小区123');
  await expect(page.locator('#market-list')).toContainText('没有符合条件');
  await page.locator('#market-list [data-clear]').click();
  await expect(page.locator('#market-query')).toHaveValue('');
  await page.check('#market-budget');
  await page.selectOption('#market-order', 'price');
  const totals = await page.locator('#market-list [data-sample]').evaluateAll(rows =>
    rows.map(row => {
      const el = row.querySelector('.market-quote');
      return [parseFloat(el.querySelector('b').textContent), Number(el.dataset.area)];
    }));
  expect(totals.length).toBeGreaterThan(1);
  expect(totals.every(([v,a],i) => v <= 20 && v * 10000 <= a * 5000 &&
    (!i || totals[i - 1][0] <= v))).toBe(true);
  const start = await page.locator('#market-pages').innerText();
  await page.locator('#market-next').click();
  await expect(page.locator('#market-pages')).not.toHaveText(start);
});

test('active map layer, header, table and detail agree after changing scope', async ({page}, testInfo) => {
  await expect(page.locator('#china-map canvas').first()).toBeVisible();
  await page.locator('[data-dim="recentRent"]').click();
  const map = () => page.evaluate(() => {
    const chart = window.echarts.getInstanceByDom(document.getElementById('china-map'));
    const series = chart.getOption().series[0];
    return series.data.map(p => ({id:p.d.id, rate:p.value[2], size:p.size,
      anchor:p.anchorId, xy:p.value.slice(0,2), symbol:p.symbol}));
  });
  const initial = await map();
  await page.check('#market-tier');
  await expect(page.locator('#tier1-toggle')).toBeChecked();
  const all = await map();
  expect(all.length).toBeGreaterThan(initial.length);
  await expect(page.locator('#map-dim-note')).toContainText('/ 374 个内地样本有挂牌');
  await expect(page.locator('#map-dim-note')).toContainText(all.length + ' 个参考点');
  await expect(page.locator('#map-size-legend')).toContainText('整租月租');
  const points = await page.evaluate(() => {
    const {rents, sites} = window.HOUSING_MARKET;
    return Object.entries(rents).filter(([,r]) => r[0].observed >= '2026-10-02')
      .map(([k,r]) => {
        const id = Number(k);
        const site = sites.find(s => id === s.other || id === s.anchor);
        const anchor = site ? site.anchor : id;
        const {lat,lng,geoLevel} = window.HOUSING_ENRICHED[anchor];
        return {id, anchor, xy:[lng,lat], approximate:geoLevel !== 'loc',
          date:r[0].observed, evidence:r[0].evidence, rate:r[0].rent/r[0].area, amount:r[0].rent};
      });
  });
  const expected = new Map(points.map(x => [x.id,x]));
  expect(new Set(all.map(p=>p.anchor)).size).toBe(all.length);
  expect(all.length).toBe(new Set(points.map(x=>x.anchor)).size);
  expect(all.length).toBeLessThan(points.length);
  for (const p of all) {
    const e = expected.get(p.id);
    expect(p.rate).toBeCloseTo(e.rate, 6);
    expect(p.xy).toEqual(e.xy);
    expect(p.symbol === 'diamond').toBe(e.approximate);
    const peers = points.filter(t=>t.anchor===p.anchor);
    expect(peers.every(t=>t.date <= e.date)).toBe(true);
    if (peers.some(t=>t.date === e.date && t.evidence === 'page')) expect(e.evidence).toBe('page');
  }
  expect(all.find(x=>x.anchor===249).xy).toEqual([111.4904,21.5078]);
  // Absolute monthly rental, not the archived sale price, drives dot size.
  const byRent = all.slice().sort((a,b) => expected.get(a.id).amount - expected.get(b.id).amount);
  expect(byRent[0].size).toBeLessThan(byRent.at(-1).size);
  expect(byRent.every((p, i) => !i || p.size >= byRent[i-1].size)).toBe(true);
  await page.locator('[data-dim="recentSale"]').click();
  await expect(page.locator('#map-size-legend')).toContainText('挂牌总价');
  const sale = (await map()).find(x => x.id === 379);
  expect(sale.rate).toBeCloseTo(276000 / 73, 6);
  await page.locator('[data-filter="rent90"]').click();
  await expect(page.locator('#table-count')).toContainText(points.length + ' / 392');
  await page.fill('#table-search', '#62');
  const table = testInfo.project.name === 'touch' ? '#table-cards' : '#table-body';
  await expect(page.locator(table)).toContainText('2026-12-');
  await page.uncheck('#tier1-toggle');
  await expect(page.locator('#market-tier')).not.toBeChecked();
  await page.locator('[data-dim="recentRent"]').click();
  expect((await map()).length).toBe(initial.length);
});

test('city medians, absent rent and two independent monthly series', async ({page}) => {
  await page.locator('[data-mkt-mode="cities"]').click();
  await page.fill('#market-query', '上海市');
  const sh = page.locator('[data-market-city="上海"]');
  await expect(sh).toContainText('50,429');
  await expect(sh).toContainText('55,196');
  await expect(sh).toContainText('76.4');
  await expect(sh).toContainText('85.2');
  await expect(sh).toContainText('环比 +0.02%');
  await expect(sh).toContainText('同比 +3.61%');
  await page.fill('#market-query', '');
  await page.selectOption('#market-cityOrder', 'rentYoy');
  await expect(page.locator('[data-market-city]').first()).toHaveAttribute('data-market-city', '上海');
  await page.fill('#market-query', '威海');
  await expect(page.locator('[data-market-city="威海"]')).toContainText('未纳入租金统计');
  await page.locator('[data-mkt-mode="history"]').click();
  const price = page.locator('[data-trace=sale] b');
  const rent = page.locator('[data-trace=rent] b');
  await expect(price).toHaveText('12,303');
  await expect(rent).toHaveText('33.72');
  await expect(page.locator('#market-report')).toHaveAttribute('href', /55278208\.html$/);
  await expect(page.locator('.market-trace circle')).toHaveCount(24);
  await page.locator('#market-month').press('Home');
  await expect(page.locator('#market-month-label')).toHaveText('2025-12');
  await expect(price).toHaveText('13,016');
  await expect(rent).toHaveText('34.16');
  await expect(page.locator('#market-report')).toHaveAttribute('href', /54071345\.html$/);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('#market-title')).toHaveText('Price and rent trends');
  await expect(price).toHaveText('13,016');
  await page.locator('[data-mkt-mode="projects"]').click();
  await expect(page.locator('#market-query')).toHaveValue('');
  await expect(page.locator('#market a[href="data/dated-rents.csv"]')).toHaveCount(1);
  expect(await page.locator('#market').evaluate(e=>e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
});
