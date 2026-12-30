'use strict';

const { test, expect } = require('@playwright/test');

const guide = '/demos/pebble-beach-2027/';
test.use({ reducedMotion: 'reduce', locale: 'zh-CN' });

test('Pebble Beach daily schedule, ticket sources and class list remain usable across languages', async ({ page, isMobile }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(guide);
  const rows = page.locator('[data-event]:visible');
  const button = day => page.locator('[data-day="' + day + '"]');
  await expect(rows).toHaveCount(8);
  await expect(page.locator('.admission')).toContainText('$695');
  await expect(page.locator('.rates li')).toHaveCount(9);
  await expect(page.locator('.rates a').first()).toHaveAttribute('href', /general-admission-tickets\/$/);
  for (const [day, count] of [[11, 2], [12, 6], [13, 5], [14, 5], [15, 4]]) {
    await button(day).click();
    await expect(button(day)).toHaveAttribute('aria-pressed', 'true');
    expect(page.url()).toContain('#day-' + day);
    await expect(rows).toHaveCount(count);
    await expect(page.locator('summary .slot.selected:visible')).toHaveCount(count);
  }
  await page.reload();
  await expect(rows).toHaveCount(4);
  await expect(rows.first()).toHaveAttribute('data-event', 'concours-delegance');
  await rows.first().locator('summary').click();
  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(button(15)).toHaveAttribute('aria-pressed', 'true');
  await expect(rows.first().locator('.event-detail')).toContainText('13:30');
  await expect(rows.first().locator('.event-detail')).toBeVisible();
  if (isMobile) await page.locator('#section-nav-toggle').click();
  await page.locator('#primary-nav-links a[href="#status"]').click();
  await expect(button('all')).toHaveAttribute('aria-pressed', 'true');
  await expect(rows).toHaveCount(8);
  await expect(page.locator('#module-tickets a[href="https://tickets.pebblebeachconcours.net/support"]')).toContainText('Resend tickets');
  await button(11).click();
  await expect(rows).toHaveCount(2);
  await button('all').click();
  await expect(rows).toHaveCount(8);
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.locator('#class-list summary').click();
  await expect(page.locator('#class-list dt:visible')).toHaveCount(23);
  if (isMobile) {
    await page.locator('#section-nav-toggle').click();
    await expect(page.locator('#primary-nav-links')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#section-nav-toggle')).toBeFocused();
    await page.locator('#section-nav-toggle').click();
  }
  await page.locator('#primary-nav-links a[href="#visit"]').click();
  await expect(page.locator('#visit h2')).toBeInViewport();
  await page.goto(guide + '#module-commute');
  await expect(page.locator('#module-commute .facts')).toBeVisible();
  await expect(page.locator('#module-commute .facts')).toContainText('2026');
  await expect(page.locator('#archive a')).toHaveAttribute('href', '../pebble-beach-2026/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('Pebble Beach static fallback preserves local hours, costs and last-year warnings', async ({ browser, baseURL, isMobile }) => {
  const viewport = isMobile ? { width: 360, height: 780 } : { width: 1152, height: 800 };
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport });
  try {
    const page = await context.newPage();
    await page.goto(guide);
    await expect(page.locator('[data-event]:visible')).toHaveCount(8);
    await expect(page.locator('.rates li')).toHaveCount(9);
    if (isMobile) await expect(page.locator('.filter')).toBeHidden();
    else await expect(page.locator('[data-day="12"]')).toBeDisabled();
    await page.locator('#event-tour-delegance summary').click();
    await expect(page.locator('#event-tour-delegance .event-detail')).toContainText('09:30');
    await page.locator('#module-parking summary').click();
    await expect(page.locator('#module-parking .needs')).toContainText('2026');
  } finally {
    await context.close();
  }
});

test('Explicit home preferences are defaults until the visitor chooses a guide preference', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('qrost-home-lang', 'en');
    localStorage.setItem('qrost-home-theme', 'dark');
  });
  await page.goto(guide + '#module-grid');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('#visit h2')).toBeInViewport();
  await page.locator('#lang-toggle').click();
  await page.locator('#theme-toggle').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});
