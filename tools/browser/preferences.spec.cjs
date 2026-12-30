const { test, expect } = require('@playwright/test');
const { offline } = require('./offline.cjs');

const dark = /\bdark\b/;
test.use({ colorScheme: 'dark', reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => offline(page));

async function stored(page, keys) {
  return page.evaluate(list => list.map(key => localStorage.getItem(key)), keys);
}

// These pages used to start in opposite, fixed languages. Check their rendered
// controls as well as the document language, without seeding any preferences.
for (const [topic, locale, language, button, keys] of [
  ['china-housing', 'en-US', 'en', '中', ['housing-lang', 'housing-theme']],
  ['wfoe-china', 'zh-CN', 'zh-CN', 'EN', ['china-biz-lang', 'wfoe-china-theme']],
]) {
  test.describe(topic, () => {
    test.use({ locale });
    test('first visit follows browser language and theme without saving either', async ({ page }) => {
      await page.goto('/demos/' + topic + '/', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.locator('html')).toHaveClass(dark);
      await expect(page.locator('#lang-toggle')).toHaveText(button);
      expect(await stored(page, [...keys, 'qrost-home-lang', 'qrost-home-theme'])).toEqual([null, null, null, null]);
    });
  });
}

test.describe('Pebble Beach', () => {
  test.use({ locale: 'zh-CN' });
  test('archive inherits guide choices until the reader chooses separate archive settings', async ({ page }) => {
    const archive = ['qrost-pebble-2026-lang', 'qrost-pebble-2026-theme'];
    const guide = ['qrost-pebble-guide-lang', 'qrost-pebble-guide-theme'];
    const home = ['qrost-home-lang', 'qrost-home-theme'];
    await page.addInitScript(() => {
      localStorage.setItem('qrost-home-lang', 'zh');
      localStorage.setItem('qrost-home-theme', 'dark');
    });
    await page.goto('/demos/pebble-beach-2027/');
    await page.locator('#lang-toggle').click();
    await page.locator('#theme-toggle').click();
    expect(await stored(page, [...guide, ...home])).toEqual(['en', 'light', 'zh', 'dark']);

    await page.locator('#archive a').click();
    await expect(page).toHaveURL(/\/demos\/pebble-beach-2026\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).not.toHaveClass(dark);
    await expect(page.locator('#lang-toggle')).toHaveText('中');
    expect(await stored(page, archive)).toEqual([null, null]);

    await page.locator('#lang-toggle').click();
    await page.locator('#theme-toggle').click();
    expect(await stored(page, [...archive, ...guide, ...home])).toEqual(['zh', 'dark', 'en', 'light', 'zh', 'dark']);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('html')).toHaveClass(dark);
    await expect(page.locator('#lang-toggle')).toHaveText('EN');
  });
});
