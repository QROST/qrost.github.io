const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

const home = '/demos/makoauto/';
const langButton = (page, lang) => page.locator(`[data-lang-option="${lang}"]`);
const themeButton = page => page.locator('[data-theme-toggle]');

async function expectTheme(page, theme) {
  const dark = theme === 'dark';
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', dark ? '#0E0D0A' : '#F5F0E3');
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', String(dark));
  await expect(themeButton(page)).toHaveAccessibleName(dark ? 'Switch to light mode' : 'Switch to dark mode');
}

test.beforeEach(async ({ page }) => offline(page));

for (const [failure, label] of [
  ['getter', '无法访问存储'], ['read', '读取存储失败'], ['write', '写入存储失败'],
]) {
  test(`Makoauto ${label}时仍可显示首页与 Lookbook 并切换偏好`, async ({ page }) => {
    await page.addInitScript(mode => {
      if (mode === 'getter') {
        Object.defineProperty(window, 'localStorage', {
          get() { throw new DOMException('Storage unavailable', 'SecurityError'); },
        });
      } else if (mode === 'read') {
        Storage.prototype.getItem = () => { throw new DOMException('Read unavailable', 'SecurityError'); };
      } else {
        // 确保只读存储中的旧值不会盖过当前页的新选择。
        localStorage.setItem('pinned_lang', 'es');
        localStorage.setItem('pinned_theme', 'light');
        Storage.prototype.setItem = () => { throw new DOMException('Write unavailable', 'QuotaExceededError'); };
      }
    }, failure);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(home);
    expect(errors).toEqual([]);

    const saved = failure === 'write';
    const initialLang = saved ? 'es' : 'en';
    const root = page.locator('html');
    const navHome = page.locator('[data-topbar] [data-i18n="nav_home"]');
    const storyLinks = page.locator('#stories-grid .story-card');
    const storyRead = storyLinks.first().locator('.read');
    await expect(root).toHaveAttribute('lang', initialLang);
    await expect(langButton(page, initialLang)).toHaveAttribute('aria-pressed', 'true');
    await expect(navHome).toHaveText(saved ? 'Inicio' : 'Home');
    await expect(page.locator('#gallery .gallery-card')).toHaveCount(6);
    await expect(storyLinks).toHaveCount(3);
    await expect(storyLinks.first()).toHaveAttribute('href', /^blog\.html\?slug=/);
    await expect(storyRead).toHaveText(saved ? 'Leer historia →' : 'Read story →');
    await expectTheme(page, saved ? 'light' : 'dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expectTheme(page, 'light');
    await themeButton(page).click();
    await expectTheme(page, 'dark');
    // 分别等候两次系统配色变化，确认手动主题优先。
    for (const colorScheme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    }
    await expectTheme(page, 'dark');

    await langButton(page, 'ja').click();
    await expect(root).toHaveAttribute('lang', 'ja');
    await expect(langButton(page, initialLang)).toHaveAttribute('aria-pressed', 'false');
    await expect(langButton(page, 'ja')).toHaveAttribute('aria-pressed', 'true');
    await expect(navHome).toHaveText('ホーム');
    await expect(storyRead).toHaveText('記事を読む →');
    await langButton(page, 'zh').click();
    await expect(root).toHaveAttribute('lang', 'zh');
    await expect(langButton(page, 'ja')).toHaveAttribute('aria-pressed', 'false');
    await expect(langButton(page, 'zh')).toHaveAttribute('aria-pressed', 'true');
    await expect(navHome).toHaveText('首页');
    await expect(storyRead).toHaveText('阅读全文 →');

    await page.goto(`${home}catalog.html`);
    const sets = page.locator('#lookbook .set-card');
    const firstSet = sets.first().locator('.ctas .primary');
    await expect(root).toHaveAttribute('lang', initialLang);
    await expectTheme(page, 'light');
    await expect(firstSet).toBeVisible();
    await expect(firstSet).toHaveAttribute('href', /^set\.html\?slug=/);
    await expect(firstSet).toHaveText(saved ? 'Ver set' : 'View set');
    await langButton(page, 'zh').click();
    await expect(root).toHaveAttribute('lang', 'zh');
    await expect(firstSet).toHaveText('查看套装');
    await themeButton(page).click();
    await expectTheme(page, 'dark');
    expect(errors).toEqual([]);
  });
}

test('Makoauto 存储可用时语言和主题偏好跨页面保留', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(home);
  await langButton(page, 'de').click();
  await themeButton(page).click();
  expect(await page.evaluate(() => [localStorage.getItem('pinned_lang'), localStorage.getItem('pinned_theme')])).toEqual(['de', 'dark']);

  await page.goto(`${home}faq.html`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(langButton(page, 'de')).toHaveAttribute('aria-pressed', 'true');
  await expectTheme(page, 'dark');
});
