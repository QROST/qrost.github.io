const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

async function prepare(page) {
  await offline(page);
  await page.addInitScript(() => {
    localStorage.setItem('industrial-software-lang', 'zh');
    localStorage.setItem('industrial-software-theme', 'light');
  });
}

const selectedHeaders = page => page.locator('#compare-table thead th[scope="col"]').filter({ hasText: /\S/ });
const pricingCells = page => page.locator('#compare-table tr[data-field="pricing"] td');

test('CIS: missing ECharts leaves both deep links and comparison usable', async ({ page }) => {
  await prepare(page);
  const cdn = 'https://cdn.jsdelivr.net/npm/echarts@6.1.0/dist/echarts.min.js';
  const blocked = [];
  await page.route(url => url.href === cdn, async route => {
    blocked.push(route.request().url());
    await route.abort('internetdisconnected');
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/demos/china-industrial-software/#product=solidworks');
  await expect(page.locator('#modal-title')).toHaveText('SOLIDWORKS');
  await expect(page.locator('#product-modal')).toBeVisible();
  await page.locator('#modal-compare-add').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#catalog-tbody tr[data-product-id="solidworks"]')).toBeAttached();
  const notice = page.locator('#taxonomy-chart-unavailable');
  await expect(notice).toHaveText('品类图暂不可用。仍可在产品目录中按品类筛选。');
  await expect(notice).toBeVisible();
  await expect(page.locator('#taxonomy-chart-panel')).toBeHidden();
  await expect(page.locator('#init-error')).toBeHidden();
  expect(blocked).toContain(cdn);

  const overview = page.locator('#overview');
  const checkOverview = async description => {
    await expect(overview).toContainText(description);
    await expect(overview).not.toContainText(/3[,.]?197|3[,.]?541/);
    await expect(overview.locator('#kpi-market')).toHaveCount(0);
  };
  await checkOverview('市场规模估算的统计口径尚未核实');
  const productCount = await overview.locator('#kpi-products').textContent();
  expect(Number(productCount)).toBeGreaterThan(0);
  await page.locator('#lang-toggle').click();
  await checkOverview('Market size estimates are omitted because their reporting basis has not been verified.');
  await expect(overview.locator('#kpi-products')).toHaveText(productCount);
  await expect(notice).toHaveText('The category chart is unavailable. You can still filter by category in the product catalog.');
  await page.locator('#catalog-compare-btn').click();
  await page.locator('#compare-search').selectOption('revit');
  await expect(selectedHeaders(page)).toHaveText(['SOLIDWORKS', 'Revit']);
  await page.keyboard.press('Escape');

  await page.goto('/demos/china-industrial-software/?direct=kernel#kernel=parasolid');
  await expect(page.locator('#kernel-modal-title')).toContainText('Parasolid');
  await expect(page.locator('#kernel-modal')).toBeVisible();
  await expect(page.locator('#init-error')).toBeHidden();
  expect(errors).toEqual([]);
});

test('CIS: source fields replace ratings while deep links, four slots and keyboard controls work', async ({ page }, testInfo) => {
  await prepare(page);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/demos/china-industrial-software/#product=cscec-digital');
  await expect(page.locator('#product-modal')).toBeVisible();
  await expect(page.locator('#modal-title')).toContainText('中建数字建造');
  await page.locator('#modal-compare-add').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#product-modal')).toBeHidden();
  await expect(page).not.toHaveURL(/#product=/);
  const open = page.locator('#catalog-compare-btn');
  await open.click();
  await expect(page.locator('#compare-modal-close')).toBeFocused();
  await page.locator('#compare-search').selectOption('pyrevit');
  await expect(selectedHeaders(page)).toHaveText(['中建数字建造', 'pyRevit']);
  await expect(pricingCells(page)).toHaveText(['询价', '免费']);
  await expect(page.locator('#compare-radar-chart')).toHaveCount(0);
  await expect(page.locator('#compare-modal canvas')).toHaveCount(0);
  await expect(page.locator('#compare-modal')).not.toContainText('能力雷达');
  await page.locator('#compare-search').selectOption('revit');
  await page.locator('#compare-search').selectOption('speckle');
  await page.locator('#compare-search').selectOption('archicad');
  await expect(selectedHeaders(page)).toHaveText(['中建数字建造', 'pyRevit', 'Revit', 'Speckle']);
  await expect(pricingCells(page)).toHaveText(['询价', '免费', '高价位', '免费']);
  const remove = page.getByRole('button', { name: '移除 中建数字建造', exact: true });
  await remove.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: '移除 pyRevit', exact: true })).toBeFocused();
  await expect(selectedHeaders(page)).toHaveText(['pyRevit', 'Revit', 'Speckle']);
  await page.locator('#compare-clear').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#compare-table')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#compare-modal')).toBeHidden();
  await expect(open).toBeFocused();
  await page.locator('#lang-toggle').click();
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await open.click();
  await expect(pricingCells(page)).toHaveText(['Free', 'High', 'Free']);
  await expect(page.locator('[data-i18n="compareModalDesc"]')).toContainText('quotes and unknown values are unscored');
  await expect(page.getByRole('button', { name: 'Remove pyRevit', exact: true })).toBeVisible();
  const withinViewport = await page.locator('#compare-table').evaluate(el => {
    const rect = el.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= innerWidth && el.scrollWidth >= el.clientWidth;
  });
  expect(withinViewport).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('cis-factual-comparison.png') });
  await page.locator('#compare-clear').click();
  await expect(page.locator('#compare-table table')).toHaveCount(0);
  await expect(page.locator('#compare-table')).toContainText('Pick from catalog');
  await expect(page.locator('#compare-slots .filled')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('CIS: missing source pricing remains unknown without an invented score', async ({ page }) => {
  await prepare(page);
  // All published records currently have pricing. This browser-only fixture
  // removes one field to verify missing-data behavior without changing research.
  await page.route('**/assets/data/categories/bim-gis.json?*', async route => {
    const response = await route.fetch();
    const payload = await response.json();
    const product = payload.products.find(p => p.id === 'cscec-digital');
    expect(product).toBeTruthy();
    delete product.pricing;
    await route.fulfill({ response, json: payload });
  });
  await page.goto('/demos/china-industrial-software/');
  await expect.poll(() => page.evaluate(() => !!window.__industrialSoftwareTest)).toBe(true);
  await page.locator('#catalog-compare-btn').click();
  await page.locator('#compare-search').selectOption('cscec-digital');
  await page.locator('#compare-search').selectOption('pyrevit');
  await expect(pricingCells(page)).toHaveText(['未知', '免费']);
  await page.keyboard.press('Escape');
  await page.locator('#lang-toggle').click();
  await page.locator('#catalog-compare-btn').click();
  await expect(pricingCells(page)).toHaveText(['Unknown', 'Free']);
  await expect(page.locator('#compare-modal canvas')).toHaveCount(0);
});

test('CIS: closing a nested kernel restores its product deep link and focus', async ({ page }) => {
  await prepare(page);
  await page.goto('/demos/china-industrial-software/?from=review');
  const product = page.locator('#product-modal');
  const kernel = page.locator('#kernel-modal');
  const productButton = page.locator('#catalog-tbody').getByRole('button', { name: 'SOLIDWORKS', exact: true });
  await productButton.press('Enter');
  await expect(product).toBeVisible();
  await expect(page.locator('#modal-close')).toBeFocused();
  await expect(page).toHaveURL(/\?from=review#product=solidworks$/);

  const kernelButton = product.getByRole('button', { name: /Parasolid/ });
  await kernelButton.press('Enter');
  await expect(kernel).toBeVisible();
  await expect(page.locator('#kernel-modal-close')).toBeFocused();
  await expect(page).toHaveURL(/\?from=review#kernel=parasolid$/);
  await page.keyboard.press('Escape');
  await expect(kernel).toBeHidden();
  await expect(product).toBeVisible();
  await expect(kernelButton).toBeFocused();
  await expect(page).toHaveURL(/\?from=review#product=solidworks$/);

  await page.reload();
  await expect(product).toBeVisible();
  await expect(page.locator('#modal-title')).toHaveText('SOLIDWORKS');
  await expect(kernel).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(product).toBeHidden();
  await expect(page).toHaveURL(/\?from=review$/);

  await page.goto('/demos/china-industrial-software/?from=direct#kernel=parasolid');
  await expect(kernel).toBeVisible();
  await expect(page.locator('#kernel-modal-close')).toBeFocused();
  await expect(product).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(kernel).toBeHidden();
  await expect(page).toHaveURL(/\?from=direct$/);
});

test('CIS: keyboard sorts catalog, kernels and capability matrix without losing focus', async ({ page }) => {
  await prepare(page);
  await page.goto('/demos/china-industrial-software/');
  await expect.poll(() => page.evaluate(() => !!window.__industrialSoftwareTest)).toBe(true);

  const catalog = page.locator('.catalog-table');
  const catalogName = catalog.getByRole('columnheader', { name: '产品', exact: true });
  const catalogSort = catalogName.getByRole('button', { name: '产品', exact: true });
  const catalogRows = catalog.locator('tbody .catalog-open-detail');
  await expect(catalogName).toHaveAttribute('aria-sort', 'ascending');
  const firstName = await catalogRows.first().textContent();
  const lastName = await catalogRows.last().textContent();
  expect(firstName).not.toBe(lastName);
  await catalogSort.press('Enter');
  await expect(catalogName).toHaveAttribute('aria-sort', 'descending');
  await expect(catalogRows.first()).toHaveText(lastName);
  await expect(catalogSort).toBeFocused();
  await page.keyboard.press('Space');
  await expect(catalogRows.first()).toHaveText(firstName);
  await expect(catalogName).toHaveAttribute('aria-sort', 'ascending');

  const kernels = page.locator('.kernels-table');
  const kernelCount = kernels.getByRole('columnheader', { name: '国产产品', exact: true });
  const kernelSort = kernelCount.getByRole('button', { name: '国产产品', exact: true });
  await kernelSort.press('Enter');
  await expect(kernelCount).toHaveAttribute('aria-sort', 'ascending');
  await expect(kernels.locator('th[aria-sort]')).toHaveCount(1);
  const counts = () => kernels.locator('tbody td:nth-child(4)').evaluateAll(cells => cells.map(cell => Number(cell.textContent)));
  const ascending = await counts();
  expect(ascending[0]).toBeLessThan(ascending[ascending.length - 1]);
  expect(ascending).toEqual([...ascending].sort((a, b) => a - b));
  await page.keyboard.press('Space');
  await expect(kernelCount).toHaveAttribute('aria-sort', 'descending');
  expect(await counts()).toEqual([...ascending].reverse());
  await expect(kernelSort).toBeFocused();

  const matrix = page.locator('.matrix-table');
  const capability = matrix.getByRole('columnheader', { name: '二维工程图', exact: true });
  const capabilitySort = capability.getByRole('button', { name: '二维工程图', exact: true });
  const firstDraftingCell = matrix.locator('tbody tr').first().locator('td').nth(3);
  await expect(matrix.locator('th[aria-sort]')).toHaveCount(0);
  await capabilitySort.press('Enter');
  await expect(capability).toHaveAttribute('aria-sort', 'descending');
  await expect(firstDraftingCell.locator('.matrix-check')).toBeVisible();
  await expect(capabilitySort).toBeFocused();
  await page.keyboard.press('Space');
  await expect(capability).toHaveAttribute('aria-sort', 'ascending');
  await expect(firstDraftingCell.locator('.matrix-none')).toBeVisible();
  await expect(capabilitySort).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(matrix.getByRole('button', { name: '三维实体建模', exact: true })).toBeFocused();

  await page.locator('#lang-toggle').click();
  await expect(matrix.getByRole('columnheader', { name: '2D Drafting', exact: true })).toHaveAttribute('aria-sort', 'ascending');
  await expect(catalog.getByRole('button', { name: 'Product', exact: true })).toBeVisible();
  await expect(kernels.getByRole('button', { name: 'Domestic products', exact: true })).toBeVisible();
  await page.locator('#catalog-compare-btn').click();
  await expect(page.locator('#compare-modal-close')).toBeFocused();
});
