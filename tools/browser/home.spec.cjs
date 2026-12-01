const { test, expect } = require('@playwright/test');
const { offline } = require('./offline.cjs');

const themeKey = 'qrost-home-theme';
const darkClass = /\bdark\b/;

async function changeSystemTheme(page, colorScheme) {
  await page.emulateMedia({ colorScheme });
  // 等浏览器派发媒体查询变化，再断言固定主题没有变化。
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

test.beforeEach(async ({ page }) => offline(page));

test('首页连续跟随系统主题并更新双语控件名称', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const root = page.locator('html');
  const theme = page.locator('#theme-toggle');
  const language = page.locator('#lang-toggle');
  await expect(root).toHaveAttribute('lang', 'en');
  await expect(root).not.toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('Switch to dark mode');
  await expect(theme).toHaveAttribute('title', 'Dark mode');

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('Switch to light mode');
  await expect(theme).toHaveAttribute('title', 'Light mode');

  await page.getByRole('button', { name: 'Switch to 中文' }).click();
  await expect(root).toHaveAttribute('lang', 'zh-CN');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('我在实践中记录。');
  await expect(language).toHaveText('EN');
  await expect(language).toHaveAccessibleName('切换到英文（EN）');
  await expect(theme).toHaveAccessibleName('切换浅色模式');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).not.toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('切换深色模式');
  await expect(theme).toHaveAttribute('title', '深色模式');
  expect(await page.evaluate(key => localStorage.getItem(key), themeKey)).toBeNull();

  await language.click();
  await expect(root).toHaveAttribute('lang', 'en');
  await expect(language).toHaveText('中');
  await expect(language).toHaveAccessibleName('Switch to 中文');
  await expect(theme).toHaveAccessibleName('Switch to dark mode');
});

test('首页显式主题与语言保留在重载后，优先于系统主题', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const root = page.locator('html');
  const theme = page.locator('#theme-toggle');
  await page.locator('#lang-toggle').click();
  await theme.click();
  await expect(root).toHaveClass(darkClass);
  expect(await page.evaluate(key => localStorage.getItem(key), themeKey)).toBe('dark');

  await page.reload();
  await expect(root).toHaveAttribute('lang', 'zh-CN');
  await expect(root).toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('切换浅色模式');
  await changeSystemTheme(page, 'dark');
  await changeSystemTheme(page, 'light');
  await expect(root).toHaveClass(darkClass);

  await theme.click();
  await expect(root).not.toHaveClass(darkClass);
  expect(await page.evaluate(key => localStorage.getItem(key), themeKey)).toBe('light');
  await changeSystemTheme(page, 'dark');
  await expect(root).not.toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('切换深色模式');
  await page.reload();
  await expect(root).not.toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('切换深色模式');
});

test('非固定主题值不会阻止首屏及运行时跟随系统', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, 'auto'), themeKey);
  await page.emulateMedia({ colorScheme: 'dark' });
  const runtimeScript = '**/assets/js/home-i18n.js?*';
  await page.route(runtimeScript, route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveClass(darkClass);

  await page.unroute(runtimeScript);
  await page.reload();
  await expect(page.locator('#theme-toggle')).toHaveAccessibleName('Switch to light mode');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).not.toHaveClass(darkClass);
  expect(await page.evaluate(key => localStorage.getItem(key), themeKey)).toBe('auto');
});

test('存储不可用时仍可跟随系统和在当前页切换主题', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Storage disabled', 'SecurityError'); },
  }));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const root = page.locator('html');
  const theme = page.locator('#theme-toggle');
  await expect(root).toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('Switch to light mode');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).not.toHaveClass(darkClass);

  await theme.click();
  await expect(root).toHaveClass(darkClass);
  await changeSystemTheme(page, 'dark');
  await changeSystemTheme(page, 'light');
  await expect(root).toHaveClass(darkClass);
  await expect(theme).toHaveAccessibleName('Switch to light mode');
});
