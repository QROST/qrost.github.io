const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN' });

// Deterministic tiles keep this a layout test. Real Leaflet CSS/JS and the
// production integrity attributes still pass through the browser unchanged.
const tile = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#d4e4d4"/><path d="M0 0H256V256H0Z M0 128H256 M128 0V256" fill="none" stroke="#809880"/></svg>';

async function expectMapLayout(page, selector, count) {
  const map = page.locator(selector);
  await expect(map.locator('.leaflet-tile-loaded').first()).toBeVisible();
  await expect(map.locator('.leaflet-tile').first()).toHaveCSS('position', 'absolute');
  await expect(map.locator('.leaflet-overlay-pane')).toHaveCSS('position', 'absolute');
  await expect(map.locator('path.leaflet-interactive')).toHaveCount(count);
  await expect.poll(() => map.evaluate(node => {
    const bounds = node.getBoundingClientRect();
    return [...node.querySelectorAll('path.leaflet-interactive')].every(path => {
      const box = path.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.left >= bounds.left &&
        box.right <= bounds.right && box.top >= bounds.top && box.bottom <= bounds.bottom;
    });
  })).toBe(true);
  const tiles = await map.locator('.leaflet-tile-loaded').evaluateAll(nodes => nodes.map(node => ({
    naturalWidth: node.naturalWidth, width: node.getBoundingClientRect().width,
    height: node.getBoundingClientRect().height,
  })));
  expect(tiles.length).toBeGreaterThan(1);
  for (const image of tiles) {
    expect(image.naturalWidth).toBe(256);
    expect(image.width).toBe(256);
    expect(image.height).toBe(256);
  }
}

test('housing detail maps: rapid close and reopen cannot initialize the previous listing', async ({ page }, testInfo) => {
  await offline(page);
  await page.route(/^https:\/\/(server\.arcgisonline\.com|[abc]\.tile\.openstreetmap\.org)\//, route =>
    route.fulfill({ contentType: 'image/svg+xml', body: tile }));
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/demos/china-housing/');
  await expect(page.locator('#table-body [data-open="2"]')).toBeAttached();
  // One event-loop turn reproduces clicks that outrun deferred map startup.
  await page.evaluate(() => {
    document.querySelector('#table-body [data-open="1"]').click();
    document.querySelector('[data-lm-tab="near"]').click();
    document.querySelector('#lm-close').click();
    document.querySelector('#table-body [data-open="2"]').click();
    document.querySelector('[data-lm-tab="near"]').click();
  });
  await expect(page.locator('#lm-title')).toContainText('双鸭山');
  const hospital = page.locator('#lm-near-list [data-near="hospital"]');
  await expect(hospital).toContainText('双鸭山市人民医院');
  await expect(hospital).toContainText('三甲资料库');
  await expect(hospital).toContainText('17 km');
  await hospital.click();
  const popup = page.locator('#lm-near-map .leaflet-popup-content');
  await expect(popup).toContainText('双鸭山市人民医院');
  await expect(popup).toContainText('17 km');
  await page.evaluate(() => window.__setLang('en'));
  await expect(hospital).toContainText('Grade III-A list');
  await expect(popup).toContainText('11 mi');
  await page.evaluate(() => window.__setLang('zh'));
  await expect(hospital).toBeEnabled();
  await expect(popup).toContainText('17 km');
  await page.locator('#lm-near-local').click();
  await expect(page.locator('#lm-near-local')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#lm-near-all').click();
  await expectMapLayout(page, '#lm-near-map', 13);
  expect(errors).toEqual([]);
  if (testInfo.project.name === 'touch') {
    const gate = page.locator('[data-touch-for="lm-near-map"]');
    await gate.click();
    await expect(gate).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#lm-close').click();
    await page.evaluate(() => {
      document.querySelector('#table-body [data-open="1"]').click();
      document.querySelector('[data-lm-tab="near"]').click();
    });
    await expect(page.locator('#lm-near-list')).toContainText('鹤岗市人民医院');
    await expect(gate).toHaveAttribute('aria-pressed', 'false');
  }
  await page.locator('#lm-close').click();
  await expect(page.locator('#listing-modal .leaflet-map-pane')).toHaveCount(0);
});

test('housing detail maps: imported offer and POI text remains literal, with web-only source links', async ({ page }) => {
  await offline(page);
  const literal = 'A & B <b>东院</b> "转角"';
  const updated = '2026-09 <em>待核验</em>';
  const validURL = 'https://example.com/offer?q=A&B=%22corner%22';
  await page.goto('/demos/china-housing/');
  await expect(page.locator('#table-body [data-open="1"]')).toBeAttached();
  await page.evaluate(({ literal, updated, validURL }) => {
    window.HOUSING_OFFERS['1'] = [validURL, 'javascript:void(0)', 'data:text/html,test'].map(sourceUrl => ({
      area: 60, priceWan: 2, unitPrice: 333, layout: literal, updated, sourceUrl,
    }));
    window.HOUSING_ENRICHED['1'].pois.hospital_tier3.name = literal;
    document.querySelector('#table-body [data-open="1"]').click();
  }, { literal, updated, validURL });
  await page.locator('#lm-offers summary').click();
  await expect(page.locator('#lm-offers tbody tr')).toHaveCount(3);
  await expect(page.locator('#lm-offers tbody tr').first()).toContainText(literal);
  await expect(page.locator('#lm-offers tbody tr').first()).toContainText(updated);
  await expect(page.locator('#lm-offers tbody b, #lm-offers tbody em')).toHaveCount(0);
  await expect(page.locator('#lm-offers a')).toHaveCount(1);
  await expect(page.locator('#lm-offers a')).toHaveAttribute('href', validURL);
  await page.locator('[data-lm-tab="near"]').click();
  await expect(page.locator('#lm-near-list')).toContainText(literal);
  await page.locator('#lm-near-map path[fill="#dc2626"]').dispatchEvent('click');
  await expect(page.locator('#lm-near-map .leaflet-popup-content')).toContainText(literal);
  await expect(page.locator('#lm-near-map .leaflet-popup-content b')).toHaveCount(0);
});

for (const lang of ['zh', 'en']) {
  test(`housing listing keyboard: ${lang}`, async ({ page }, testInfo) => {
    await offline(page);
    await page.addInitScript(lang => {
      localStorage.setItem('housing-lang', lang);
      localStorage.setItem('housing-theme', lang === 'en' ? 'dark' : 'light');
      localStorage.setItem('housing-ui-prefs', JSON.stringify({ sortKey: 'id', sortDir: 1 }));
    }, lang);
    await page.goto('/demos/china-housing/');
    const touch = testInfo.project.name === 'touch';
    const row = page.locator(`${touch ? '#table-cards' : '#table-body'} [data-open="1"]`);
    const details = row.getByRole('button', { name: lang === 'zh' ? /^查看房源详情：.+/ : /^View listing details: .+/ });
    const dialog = page.getByRole('dialog');
    const close = dialog.getByRole('button', { name: lang === 'zh' ? '关闭' : 'Close', exact: true });
    await expect(details).toBeVisible();
    await page.locator('#csv-export').focus();
    await page.keyboard.press('Tab');
    if (!touch) {
      const sortButtons = page.locator('#table-head button');
      await expect(sortButtons.first()).toBeFocused();
      await sortButtons.last().focus();
      await page.keyboard.press('Tab');
    }
    await expect(details).toBeFocused();
    await expect(details).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press(touch ? 'Space' : 'Enter');
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/#l=1$/);
    await expect(close).toHaveCount(1);
    const modalCompare = page.locator('#lm-compare');
    await expect(modalCompare).toBeFocused();
    await expect(page.locator('#lm-sat-map .leaflet-map-pane')).toBeAttached();
    await page.locator('[data-lm-tab="climate"]').click();
    const content = page.locator('#lm-content');
    await page.keyboard.press('Tab'); // Policy tab
    await page.keyboard.press('Tab'); // Scrollable content
    await expect(content).toBeFocused();
    // The census citation precedes both CHAP links. All three must be
    // keyboard-reachable in both directions without visiting hidden panes.
    const census = content.locator('#lm-facts [data-population] a');
    await expect(census).toHaveCount(1);
    await expect(census).toHaveText(/2020/);
    const refs = page.locator('#lm-air a');
    await expect(refs).toHaveCount(2);
    for (const ref of [census, refs.first(), refs.last(), modalCompare]) {
      await page.keyboard.press('Tab');
      await expect(ref).toBeFocused();
    }
    for (const ref of [refs.last(), refs.first(), census, content]) {
      await page.keyboard.press('Shift+Tab');
      await expect(ref).toBeFocused();
    }
    // Adding the listing to compare rebuilds the list and replaces the opener.
    await modalCompare.press('Enter');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(details).toBeFocused();
    await expect(page).not.toHaveURL(/#l=/);

    if (touch) {
      const compare = row.getByRole('button', { name: lang === 'zh' ? /^对比：/ : /^Compare: / });
      await page.keyboard.press('Tab');
      await expect(compare).toBeFocused();
      await expect(compare).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Space');
      await expect(compare).toHaveAttribute('aria-pressed', 'false');
      await expect(compare).toBeFocused();
      await expect(dialog).toBeHidden();
      // Clicking the card outside its buttons remains a detail shortcut.
      await row.locator('div').nth(1).click();
    } else {
      await page.locator('#table-head [data-col="prov"]').click();
      await expect(page.locator('#table-head [data-col="prov"]')).toContainText('▲');
      await row.locator('[data-col="prov"]').click();
    }
    await expect(page).toHaveURL(/#l=1$/);
    await close.click();
    await expect(details).toBeFocused();
  });
}

for (const listing of [
  { id: 1, lang: 'zh', dark: false, hospital: '鹤岗市人民医院' },
  { id: 50, lang: 'en', dark: true, hospital: '肥城市人民医院' },
]) {
  test(`housing detail maps: listing ${listing.id}, ${listing.lang}, ${listing.dark ? 'dark' : 'light'}`, async ({ page }, testInfo) => {
    await offline(page);
    await page.route(/^https:\/\/(server\.arcgisonline\.com|[abc]\.tile\.openstreetmap\.org)\//, route =>
      route.fulfill({ contentType: 'image/svg+xml', body: tile }));
    await page.addInitScript(({ lang, dark }) => {
      localStorage.setItem('housing-lang', lang);
      localStorage.setItem('housing-theme', dark ? 'dark' : 'light');
    }, listing);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (/integrity|digest/i.test(message.text())) errors.push(message.text());
    });
    await page.goto(`/demos/china-housing/#l=${listing.id}`);
    await expect(page.locator('#listing-modal')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', listing.lang === 'zh' ? 'zh-CN' : 'en');
    expect(await page.locator('html').evaluate(node => node.classList.contains('dark'))).toBe(listing.dark);
    await expectMapLayout(page, '#lm-sat-map', 1);
    // A correctly positioned overlay puts the community at the satellite centre.
    const offset = await page.locator('#lm-sat-map').evaluate(node => {
      const map = node.getBoundingClientRect();
      const pin = node.querySelector('path.leaflet-interactive').getBoundingClientRect();
      return [Math.abs(pin.x + pin.width / 2 - map.x - map.width / 2),
        Math.abs(pin.y + pin.height / 2 - map.y - map.height / 2)];
    });
    for (const distance of offset) expect(distance).toBeLessThanOrEqual(2);
    await page.screenshot({ path: testInfo.outputPath('satellite.png') });
    await page.locator('[data-lm-tab="near"]').click();
    // The shore has a real foot point now. Where the two rail services
    // use one station, draw it once and give both list rows the same target.
    await expect(page.locator('#lm-near-local')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#lm-near-all').click();
    await expectMapLayout(page, '#lm-near-map', listing.id === 1 ? 13 : 12);
    await page.locator('#lm-near-local').click();
    await expect(page.locator('#lm-near-all')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#lm-near-list [data-near="hsr"]').click();
    await expect(page.locator('#lm-near-map .leaflet-popup-content')).toContainText(listing.id === 1 ? '佳木斯' : '泰安');
    await page.locator('#lm-near-local').click();
    await expect(page.locator('#lm-near-local')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#lm-near-list')).toContainText(listing.hospital);
    await page.screenshot({ path: testInfo.outputPath('nearby.png') });
    await page.locator('[data-lm-tab="sat"]').click();
    await expectMapLayout(page, '#lm-sat-map', 1);
    await page.locator('#lm-close').click();
    await expect(page.locator('#listing-modal')).toBeHidden();
    expect(errors).toEqual([]);
  });
}
