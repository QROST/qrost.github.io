'use strict';

const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

const archive = '/demos/pebble-beach-2026/';
test.use({ locale: 'zh-CN', reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => offline(page));

test('archive bookmarks reveal the relevant parking map and reopen a folded chapter', async ({ page, isMobile }) => {
  const panel = name => page.locator('#parking-panel-' + name);
  const tab = name => page.locator('#parking-tab-' + name);
  await page.goto(archive + '#parking-traffic-map');
  await expect(panel('official')).toBeVisible();
  await expect(tab('official')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#parking-traffic-map')).toBeInViewport();
  await page.goto(archive + '#parking-tab-geographic');
  await expect(tab('geographic')).toHaveAttribute('aria-selected', 'true');
  await expect(panel('geographic')).toBeVisible();
  await expect(panel('official')).toBeHidden();
  await page.goto(archive + '#parking-panel-official');
  await expect(panel('official')).toBeVisible();
  await expect(tab('official')).toHaveAttribute('tabindex', '0');

  await page.goto(archive + '#tour-0813');
  const tour = page.locator('#tour-0813 > [data-temporal-details]');
  await expect(tour).toHaveJSProperty('open', true);
  await tour.locator('summary').first().click();
  await expect(tour).toHaveJSProperty('open', false);
  if (isMobile) await page.locator('#section-nav-toggle').click();
  await page.locator('#tour-nav-link').click();
  await expect(tour).toHaveJSProperty('open', true);
  await expect(page.locator('#tour-0813')).toBeFocused();
});

test('the archive menu closes on dismissal, focus exit and a wider layout', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(archive);
  const toggle = page.locator('#section-nav-toggle');
  const menu = page.locator('#primary-nav-links');
  await toggle.click();
  await expect(menu.locator('a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(menu).toBeHidden();
  await toggle.click();
  await page.locator('.hero h1').click();
  await expect(menu).toBeHidden();
  await toggle.click();
  await page.locator('#back-to-top').focus();
  await expect(menu).toBeHidden();
  await toggle.click();
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 1152, height: 780 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 320, height: 780 });
  await expect(menu).toBeHidden();
});

test.describe('archive without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('navigation and the official diagram work without empty controls', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    await page.goto(archive);
    await expect(page.locator('#primary-nav-links a:visible')).toHaveCount(7);
    await expect(page.locator('.site-nav')).toHaveCSS('position', 'static');
    await expect(page.locator('#lang-toggle, #theme-toggle, .filter-panel, .commute-tool').filter({ visible: true })).toHaveCount(0);
    await page.locator('#primary-nav-links a[href="#parking-traffic"]').click();
    await expect(page.locator('#parking-traffic')).toBeInViewport();
    await expect(page.locator('#parking-traffic-map img')).toBeVisible();
    await expect(page.locator('#parking-traffic-map a')).toHaveAttribute('href', /\.pdf$/);
  });
});
