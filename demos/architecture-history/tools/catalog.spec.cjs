const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');
const { places } = require('../assets/data/places.json');

test('architecture-history catalog starts each page at the first record', async ({ page }) => {
  await offline(page);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/demos/architecture-history/#catalog');
  const previous = page.locator('#catalog-prev');
  const next = page.locator('#catalog-next');
  const status = page.locator('#catalog-page-status');
  const records = page.locator('#catalog [data-open-entity]:visible');
  const ids = () => records.evaluateAll(items => items.map(item => item.dataset.openEntity));
  await expect(records).toHaveCount(100);
  await expect(page.locator('#init-error')).toBeHidden();
  await page.locator('[data-entity-filter="place"]').click();
  await expect(previous).toBeDisabled();
  const firstPage = await ids();
  const seen = [...firstPage];
  for (let offset = 100; offset < places.length; offset += 100) {
    await records.last().scrollIntoViewIfNeeded();
    await next.click();
    const end = Math.min(places.length, offset + 100);
    await expect(status).toContainText(`${offset + 1}–${end}`);
    await expect(records.first()).toBeInViewport();
    seen.push(...await ids());
  }
  await expect(next).toBeDisabled();
  expect(seen.sort()).toEqual(places.map(place => place.id).sort());
  for (let pageNumber = Math.ceil(places.length / 100); pageNumber > 1; pageNumber--) {
    await previous.click();
  }
  await expect(previous).toBeDisabled();
  await expect(records.first()).toBeInViewport();
  expect(await ids()).toEqual(firstPage);
  await next.press('Enter');
  await expect(records.first()).toBeFocused();
  await expect(records.first()).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(records.nth(1)).toBeFocused();

  const table = page.locator('.catalog-table-wrap');
  if (await table.isVisible()) {
    await records.last().scrollIntoViewIfNeeded();
    await page.locator('.catalog-table [data-sort="name"]').click();
    await expect(previous).toBeDisabled();
    await expect(records.first()).toBeInViewport();
    await next.click();
    await records.last().scrollIntoViewIfNeeded();
    expect(await table.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  }
  await page.locator('[data-entity-filter="all"]').click();
  expect(await table.evaluate(node => node.scrollTop)).toBe(0);
  await expect(previous).toBeDisabled();
  await expect(status).toContainText('1–100');

  await records.first().press('Enter');
  const detail = page.locator('#detail-modal');
  await expect(detail).toBeVisible();
  for (const keys of ['Control+k', 'Meta+k']) {
    await page.keyboard.press(keys);
    expect(await detail.evaluate(node => node.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(records.first()).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#catalog-search')).toBeFocused();
  expect(errors).toEqual([]);
});
