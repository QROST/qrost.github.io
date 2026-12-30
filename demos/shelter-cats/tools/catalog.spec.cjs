const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');
const manifest = require('../assets/data/manifest.json');
const destination = '/demos/shelter-cats/index.html';

test.beforeEach(async ({ page }) => { await offline(page); });

test('every cached cat is reachable, language retains filters and modal colors render', async ({ page }) => {
  await page.goto(destination);
  await expect(page.locator('.cat-card')).toHaveCount(48);
  await page.locator('#f-adopted').check();
  const seen = new Set();
  while (true) {
    for (const id of await page.locator('.cat-card').evaluateAll(nodes => nodes.map(node => node.dataset.id))) {
      expect(seen.has(id)).toBe(false); seen.add(id);
    }
    if (await page.locator('#cat-next').isDisabled()) break;
    await page.locator('#cat-next').click();
  }
  expect(seen.size).toBe(manifest.total_cats);
  await page.locator('#f-color').selectOption('black');
  const before = await page.locator('#result-count').textContent();
  await page.locator('#lang-toggle').click();
  await expect(page.locator('#f-color')).toHaveValue('black');
  expect((await page.locator('#result-count').textContent()).match(/^\d+/)[0]).toBe(before.match(/^\d+/)[0]);
  await page.locator('.cat-card').first().click();
  await expect(page.locator('#cat-modal-body dd .swatch').first()).toBeVisible();
  await expect(page.locator('#cat-modal-body')).not.toContainText('<span');
  await page.keyboard.press('Escape');
  await expect(page.locator('#cat-modal')).toBeHidden();
});

test('deferred Near me results respect Reset, manual sorting and newer requests', async ({ page }) => {
  await page.addInitScript(() => {
    window.shelterLocationRequests = [];
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition: (success, failure) => window.shelterLocationRequests.push({ success, failure }) },
    });
  });
  const alerts = [];
  page.on('dialog', async dialog => {
    alerts.push(dialog.message());
    await dialog.dismiss();
  });
  const reply = (index, succeeded, code = 1) => page.evaluate(({ index, succeeded, code }) => {
    const request = window.shelterLocationRequests[index];
    if (succeeded) request.success({ coords: { latitude: 0, longitude: index } });
    else request.failure({ code });
  }, { index, succeeded, code });

  await page.goto(destination);
  await expect(page.locator('.cat-card')).toHaveCount(48);
  const sort = page.locator('#f-sort');
  const near = page.locator('#btn-near');
  const reset = page.locator('#btn-reset');

  await near.click(); // 0
  await reset.click();
  await reply(0, true);
  await expect(sort).toHaveValue('newest');
  await expect(sort.locator('option[value="distance"]')).toHaveCount(0);
  await expect(near).toHaveText('Near me');

  await near.click(); // 1
  await reset.click();
  await near.click(); // 2
  await page.locator('#lang-toggle').click();
  await reply(1, false);
  expect(alerts).toEqual([]);
  await expect(near).toHaveText('…');
  await expect(near).toHaveAccessibleName('正在定位');

  await sort.selectOption('name');
  await reply(2, true);
  await expect(sort).toHaveValue('name');
  await expect(near).toHaveText('离我最近');
  await page.locator('#lang-toggle').click();

  await near.click(); // 3
  await near.click(); // 4
  await reply(4, true);
  await reply(3, true);
  await expect(sort).toHaveValue('distance');
  await expect(near).toHaveClass(/\bactive\b/);
  expect(await page.evaluate(() => window.SHELTERCATS_APP.state.me)).toEqual({ lat: 0, lng: 4 });

  await reset.click();
  await near.click(); // 5
  await reply(5, false);
  expect(alerts).toEqual(['Location permission denied.']);
  await near.click(); // 6
  await reply(6, false, 2);
  expect(alerts.at(-1)).toContain('Location unavailable');
  await near.click(); // 7
  await page.locator('#lang-toggle').click();
  await reply(7, false, 3);
  expect(alerts.at(-1)).toContain('定位超时');
  await expect(near).toHaveAttribute('aria-busy', 'false');
  await expect(sort).toHaveValue('newest');
  await expect(near).toHaveAccessibleName('离我最近');
});

test('required header failure is recoverable without reloading the page', async ({ page }) => {
  let broken = true;
  await page.route('**/assets/data/shelters.json?*', route => broken ? route.fulfill({ status: 503, body: 'offline' }) : route.fallback());
  await page.goto(destination);
  await expect(page.locator('#init-error')).toBeVisible();
  await expect(page.locator('.cat-card')).toHaveCount(0);
  broken = false;
  await page.locator('#init-retry').click();
  await expect(page.locator('#init-error')).toBeHidden();
  await expect(page.locator('#kpi-cats')).toHaveText(String(manifest.total_cats));
  await expect(page.locator('.cat-card')).toHaveCount(48);
});

test('missing shard is explicit; retry restores counts without duplicates', async ({ page }) => {
  let broken = true;
  const shard = manifest.shards[0];
  await page.route(`**/assets/data/${shard.file}?*`, route => broken ? route.fulfill({ status: 503, body: 'offline' }) : route.fallback());
  await page.goto(destination);
  await expect(page.locator('#data-warning')).toBeVisible();
  await expect(page.locator('#kpi-cats')).toHaveText(String(manifest.total_cats - shard.count));
  await expect(page.locator('#data-warning-text')).toContainText(`${manifest.total_cats - shard.count} / ${manifest.total_cats}`);
  await expect.poll(() => page.evaluate(region => {
    const chart = window.echarts.getInstanceByDom(document.getElementById('world-map'));
    return chart && chart.getOption().series[0].data.some(point => point._shelter.region === region);
  }, shard.region)).toBe(false);
  await page.locator('#f-region').selectOption(shard.region);
  await expect(page.locator('#cat-empty')).toContainText(/尚未加载|have not loaded/);
  broken = false;
  await page.locator('#data-retry').click();
  await expect(page.locator('#data-warning')).toBeHidden();
  await expect(page.locator('#f-region')).toHaveValue(shard.region);
  await expect(page.locator('#kpi-cats')).toHaveText(String(manifest.total_cats));
  const ids = await page.evaluate(() => window.SHELTERCATS_DATA.cats.map(c => c.id));
  expect(new Set(ids).size).toBe(manifest.total_cats);
});

test('a map exception leaves a usable searchable cat catalog', async ({ page }) => {
  await page.route('**/assets/js/map.js?*', async route => {
    const response = await route.fetch();
    return route.fulfill({ response, body: (await response.text()) + '\nwindow.SHELTERCATS_MAP.render = function () { throw new Error("test map failure"); };' });
  });
  await page.goto(destination);
  await expect(page.locator('#library-warning')).toBeVisible();
  await expect(page.locator('.cat-card')).toHaveCount(48);
  const name = await page.evaluate(() => window.SHELTERCATS_DATA.cats.find(c => c.status !== 'removed').name);
  await page.locator('#f-search').fill(name);
  await expect(page.locator('.cat-card').first()).toBeVisible();
  await expect(page.locator('#init-error')).toBeHidden();
});

test('missing geography is visible while the catalog remains usable', async ({ page }) => {
  await page.route('**/assets/js/world-geo.js?*', route => route.abort());
  await page.goto(destination);
  await expect(page.locator('#library-warning')).toBeVisible();
  await expect(page.locator('.cat-card')).toHaveCount(48);
  await expect(page.locator('#init-error')).toBeHidden();
});

test('dated archive separates official listings, local portraits and intake records', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('qrost-home-lang', 'zh');
    localStorage.setItem('qrost-home-theme', 'dark');
  });
  await page.goto(destination);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('#snapshot-dates')).toContainText(manifest.snapshot_end);
  await expect(page.locator('#kpi-adoptable')).toHaveText(String(manifest.total_adoptable));
  await expect(page.locator('#kpi-photos')).toHaveText(String(manifest.with_thumb));
  await expect(page.locator('#shelter-list a')).toHaveCount(manifest.total_shelters);
  await expect(page.locator('#about-body a')).toHaveCount(manifest.total_shelters);
  await expect(page.locator('#portraits img')).toHaveCount(3);
  const first = page.locator('.cat-card').first();
  await page.locator('#f-photos').check();
  await page.locator('#f-adopted').check();
  await expect(page.locator('#result-count')).toContainText(String(manifest.with_thumb));
  await expect(page.locator('.cat-card canvas')).toHaveCount(0);
  await page.locator('#btn-reset').click();
  await expect(page.locator('#f-photos')).not.toBeChecked();
  const firstId = await first.getAttribute('data-id');
  await expect(first.locator('img')).toHaveAttribute('src', /^assets\/img\/cats\//);
  await page.locator('#view-pixels').click();
  await expect(page.locator('.cat-card canvas')).toHaveCount(48);
  await expect(first).toHaveAttribute('data-id', firstId);
  await page.locator('#view-photos').click();
  await expect(first.locator('img')).toBeVisible();
  await page.locator('#f-source').selectOption('intake');
  await expect(first.locator('.badge')).toHaveText('入所记录');
  await expect(first.locator('canvas')).toBeVisible();
  await page.locator('#f-region').selectOption('north_america');
  await page.locator('[data-city="zaragoza_es"]').click();
  await expect(page.locator('#f-source')).toHaveValue('');
  await expect(page.locator('#f-region')).toHaveValue('');
  await expect(page.locator('#shelter-filter')).toBeVisible();
  await expect(first.locator('.cat-meta').last()).toContainText('萨拉戈萨');
  await page.locator('#f-search').fill('ZARAGOZA');
  await first.click();
  await expect(page.locator('#cat-modal')).toContainText('历史记录');
  await expect(page.locator('#cat-modal a').first()).toHaveAttribute('href', /^https:\/\/www\.zaragoza\.es\//);
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
  await page.locator('#f-search').fill('');
  await page.locator('#f-source').selectOption('shelter');
  await expect(page.locator('#shelter-filter')).toBeHidden();
  await expect(first.locator('.badge')).toHaveText('在所记录');
  await page.locator('#btn-reset').click();
  await page.locator('#f-search').fill('奥斯汀');
  await page.locator('#lang-toggle').click();
  await expect(first.locator('.badge')).toHaveText('Intake');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('catalog and city directory work before the optional map loads', async ({ page }) => {
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/js/world-geo.js?*', async route => {
    await waiting;
    await route.fallback();
  });
  try {
    await page.goto(destination, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.cat-card')).toHaveCount(48);
    await expect(page.locator('#shelter-list a')).toHaveCount(manifest.total_shelters);
    await page.locator('[data-city="austin_tx"]').click();
    await expect(page.locator('#shelter-filter')).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator('#world-map canvas')).toBeVisible();
  await expect(page.locator('#library-warning')).toBeHidden();
  await page.locator('#map-reset').click();
  const overlap = await page.evaluate(() => {
    const chart = window.echarts.getInstanceByDom(document.getElementById('world-map'));
    const dots = chart.getOption().series[0].data.map(d => ({
      center: chart.convertToPixel('geo', d.value), radius: d.symbolSize / 2
    }));
    return dots.some((a, i) => dots.slice(i + 1).some(b =>
      Math.hypot(a.center[0] - b.center[0], a.center[1] - b.center[1]) < a.radius + b.radius));
  });
  expect(overlap).toBe(false);
});
