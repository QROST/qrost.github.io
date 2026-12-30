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
  await expect(page.locator('#tab-capabilities')).toContainText('按品类和关键词推断');
  await page.locator('#modal-compare-add').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#catalog-tbody tr[data-product-id="solidworks"]')).toBeAttached();
  const notice = page.locator('#taxonomy-chart-unavailable');
  await expect(notice).toHaveText('交互圆图暂不可用，仍可用下方分类索引。');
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
  await checkOverview('开源项目单列');
  const productCount = await overview.locator('#kpi-products').textContent();
  expect(Number(productCount)).toBeGreaterThan(0);
  await page.locator('#lang-toggle').click();
  await checkOverview('Open source has its own group.');
  await expect(overview.locator('#kpi-products')).toHaveText(productCount);
  await expect(notice).toHaveText('The radial chart is unavailable. Use the category index below.');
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

  for (const [key, labels] of [
    ['maturity', ['试验', '成熟', '主流', '关键']],
    ['localization_depth', ['无', '试点', '部分', '核心']],
  ]) {
    const header = catalog.locator('th[data-sort="' + key + '"]');
    await header.locator('button').press('Enter');
    const order = await header.evaluate(th => Array.from(new Set(
      Array.from(th.closest('table').tBodies[0].rows, row => row.cells[th.cellIndex].textContent.trim())
    )));
    expect(order).toEqual(labels);
  }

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

test('CIS: catalog counts reconcile across locations and revenue periods', async ({ page }) => {
  await offline(page);
  await page.addInitScript(() => {
    localStorage.setItem('qrost-home-lang', 'en');
    localStorage.setItem('qrost-home-theme', 'dark');
  });
  await page.goto('/demos/china-industrial-software/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#kpi-products')).toHaveText('325');
  await expect(page.locator('#kpi-domestic')).toHaveText('135');
  await expect(page.locator('#kpi-open_source')).toHaveText('22');
  await expect(page.locator('#kpi-international')).toHaveText('168');
  const bars = page.locator('#atlas-bars button');
  await expect(bars).toHaveCount(18);
  expect(await bars.evaluateAll(nodes => nodes.reduce((sum, node) => sum + Number(node.querySelector('b').textContent), 0))).toBe(325);
  const revenue = page.locator('#revenue-view');
  await expect(revenue).toContainText('7.4%');
  await expect(revenue).toContainText('4.8%');
  await expect(page.locator('#revenue-report')).toContainText('Growth rates only');
  await expect(page.locator('#revenue-report a')).toHaveAttribute('href', /www\.miit\.gov\.cn.+art_dcd9decf2ded4937a402ac49bc07fa5d/);
  await expect(page.locator('#revenue-baseline')).toContainText('CNY 333 bn');
  await page.locator('#revenue-chart button[aria-pressed=true]').press('Home');
  await expect(revenue).toContainText('9.4%');
  await expect(page.locator('#revenue-report')).toContainText('CNY 47.9 bn');
  await page.locator('#lang-toggle').click();
  await expect(page.locator('#revenue-report')).toContainText('479 亿元');
  await page.locator('#atlas-origins [data-origin=domestic]').click();
  await expect(page.locator('#catalog-count')).toHaveText('135');
  await page.locator('#taxonomy-index [data-domain="基础平台"][data-category="工业互联网"]').click();
  await expect(page.locator('#catalog-count')).toHaveText('3');
  await expect(page.locator('#filter-domain')).toHaveValue('基础平台');
  await expect(page.locator('#filter-origin')).toHaveValue('');
  await page.locator('#atlas-bars [data-category="工业互联网"]').click();
  await expect(page.locator('#catalog-count')).toHaveText('25');
  await page.locator('#matrix-recorded').check();
  await expect(page.locator('#matrix-count')).toHaveText('65');
  await expect(page.locator('#matrix-tbody [data-basis=inferred]')).toHaveCount(0);
  await expect(page.locator('#matrix-tbody [data-documented=true]')).toHaveCount(49);
  await expect(page.locator('#matrix-tbody [data-basis=recorded]:not([data-documented])')).toHaveCount(16);
  // Short substrings previously turned "simulation" into a signal-integrity
  // claim and spatial frame analysis into GIS. Explicit product data wins.
  const inferred = await page.evaluate(() => {
    const products = window.INDUSTRIAL_CATALOG.allProducts;
    const m = window.INDUSTRIAL_MATRIX;
    const check = (id, key) => m.evaluateCapability(products.find(p => p.id === id), key);
    return [
      check('doctor-bridge', 'gis_spatial'), check('3d3s-design', 'electromagnetics'),
      check('ansys-hfss', 'electromagnetics'), check('jlceda', 'pcb_layout_design'),
      check('keyshot', 'assembly_design'), check('powermill', 'cam_milling_cnc'),
      m.evaluateCapability({ category_l2: 'GIS', capabilities: { full: [], partial: [] } }, 'gis_spatial')
    ];
  });
  expect(inferred).toEqual(['none', 'none', 'full', 'full', 'none', 'full', 'none']);
  await page.locator('#matrix-focus').selectOption('gis_spatial');
  await expect(page.locator('.matrix-table th[data-matrix-sort=gis_spatial]')).toHaveAttribute('aria-sort', 'descending');
  await expect(page.locator('.matrix-table .matrix-cap-sort')).toHaveCount(1);
  await expect(page.locator('.matrix-table tbody tr').first().locator('td')).toHaveCount(4);
  await page.locator('#matrix-clear-filters').click();
  await expect(page.locator('#matrix-focus')).toHaveValue('');
  await expect(page.locator('.matrix-table .matrix-cap-sort')).toHaveCount(66);
  await expect(page.locator('#matrix-tbody [data-basis=inferred]')).toHaveCount(260);
  await page.locator('#timeline-filter-category').selectOption('CAD');
  await page.locator('#release-index [data-release="revit-2027-4-forma-selection"]').click();
  await expect(page.locator('#milestone-revit-2027-4-forma-selection details[open]')).toHaveCount(1);
  await expect(page.locator('#timeline-filter-category')).toHaveValue('');
  await expect(page.locator('#milestone-count')).toHaveText('21');
  await page.locator('#timeline-candidates').check();
  await expect(page.locator('#milestone-count')).toHaveText('273');
  await expect(page.locator('#milestone-list [data-candidate=true] summary .badge-evidence-candidate')).toHaveCount(252);
  await expect(page.locator('#policy-count')).toHaveText('27');
  await page.locator('#policy-candidates').check();
  await expect(page.locator('#policy-count')).toHaveText('123');
  await page.locator('#policy-candidates').uncheck();
  await page.locator('#lang-toggle').click();
  await page.locator('.policy-gantt-label[data-policy-id="miit-software-revenue-14tn"]').click();
  await expect(page.locator('#policy-modal')).toContainText('14,000 CNY bn');
  await expect(page.locator('#policy-modal')).toContainText('15,483.1 CNY bn');
  await expect(page.locator('#policy-modal-body a')).toHaveCount(2);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('CIS: revenue request failure keeps products and keyboard tab navigation available', async ({ page }) => {
  await prepare(page);
  await page.route('**/assets/data/market-stats.json?*', route => route.abort('internetdisconnected'));
  await page.goto('/demos/china-industrial-software/#product=revit');
  await expect(page.locator('#revenue-view')).toContainText('统计暂未载入');
  await expect(page.locator('#modal-title')).toHaveText('Revit');
  await page.locator('#open-tab-overview').press('ArrowRight');
  await expect(page.locator('#open-tab-capabilities')).toBeFocused();
  const featureDoc = page.locator('#tab-capabilities [data-capability-sources] a');
  await expect(featureDoc).toHaveAttribute('href', 'https://www.autodesk.com/products/revit/product-details');
  await expect(featureDoc).toContainText('参数化体量几何');
  await page.keyboard.press('End');
  await expect(page.locator('#tab-milestones')).toContainText('Revit 2027.4');
  await page.keyboard.press('Escape');
  await expect(page.locator('#init-error')).toBeHidden();
});

test('CIS: compact navigation and product comparison restore focus', async ({ page }) => {
  await prepare(page);
  await page.setViewportSize({ width: 390, height: 730 });
  await page.goto('/demos/china-industrial-software/');
  await expect(page.locator('#catalog-tbody tr').first()).toBeVisible();
  const toggle = page.locator('#nav-menu-toggle');
  const menu = page.locator('#mobile-menu');
  await toggle.press('Enter');
  await expect(menu.locator('a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await menu.locator('a[href="#catalog"]').click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeHidden();
  await expect(page.locator('#catalog')).toBeFocused();

  const entry = page.locator('tr[data-product-id="solidworks"] .catalog-open-detail');
  await entry.press('Enter');
  await page.locator('#modal-compare-add').press('Enter');
  await page.keyboard.press('Escape');
  await expect(entry).toBeFocused();
  await page.setViewportSize({ width: 820, height: 440 });
  await toggle.click();
  await page.locator('#nav-compare-btn-mobile').click();
  await expect(page.locator('#compare-modal')).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.setViewportSize({ width: 1152, height: 720 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
