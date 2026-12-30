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

test('首页与 PBCPlanner 双语联系入口保留正确收件人和主题', async ({ page, isMobile }) => {
  const email = 'support@curiousarcs.com';
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  const home = page.locator('footer a[href^="mailto:"]');
  await expect(home).toHaveText(email);
  await expect(home).toHaveAttribute('href', 'mailto:' + email);
  await page.goto('/pbcplanner/support.html#en-email');
  await page.locator('[data-language="zh"]').click();
  await expect(page.locator('#zh-email')).toBeVisible();
  await expect(page.locator('.address')).toHaveText(email);
  await expect(page.locator('.contact .button')).toHaveAttribute('href', 'mailto:' + email + '?subject=PBCPlanner%20Support');
  await expect(page.locator('footer .end [lang="zh-Hans"]').last()).toBeVisible();
  await expect(page.locator('footer a[href*="pebble-beach-2027"]')).toBeVisible();
  await page.locator('footer [data-doc]:visible').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
  for (const lang of ['zh', 'en']) {
    if (lang === 'en') await page.locator('[data-language="en"]').click();
    const link = page.locator('#' + lang + '-contact a');
    await expect(link).toBeVisible();
    await expect(link).toHaveText(email);
    await expect(link).toHaveAttribute('href', 'mailto:' + email + '?subject=PBCPlanner%20Privacy');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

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

test.describe('首页按浏览器语言初始化', () => {
  test.use({ locale: 'zh-CN' });

  test('无存储偏好时中文访客落地中文首页', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('我在实践中记录。');
    await expect(page.locator('#lang-toggle')).toHaveText('EN');
  });

  test('已存储的英文偏好优先于浏览器中文', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('qrost-home-lang', 'en'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('I build and write.');
  });
});

test('页脚更新日期由各模块 manifest 构建期投影', async ({ page }) => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..', '..');
  const fields = ['data_as_of', 'last_verified', 'generated_at', 'build_time'];
  const dates = [];
  for (const entry of fs.readdirSync(path.join(root, 'demos'))) {
    const manifestPath = path.join(root, 'demos', entry, 'assets', 'data', 'manifest.json');
    if (!fs.existsSync(manifestPath)) continue;
    const data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const field of fields) {
      const m = typeof data[field] === 'string' && data[field].match(/^(\d{4})-(\d{2})/);
      if (m && +m[1] >= 2000 && +m[1] <= 2100 && +m[2] >= 1 && +m[2] <= 12) {
        dates.push(`${m[1]}-${m[2]}`);
      }
    }
  }
  const expected = dates.sort().at(-1);
  expect(expected).toBeTruthy();

  await page.goto('/');
  await expect(page.locator('[data-i18n="footerUpdated"]')).toContainText(`Last updated ${expected}.`);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('[data-i18n="footerUpdated"]')).toContainText(`最后更新 ${expected}。`);
});

test('首页三个栏目都可直达，键盘预览覆盖全部项目，线稿不被裁切', async ({ page, isMobile }) => {
  await page.goto('/#generative');
  await expect(page.locator('#plate-label')).toHaveText('Data Abyss');
  await page.locator('nav [href="#research"]').click();
  const cards = page.locator('.card-link');
  await expect(cards).toHaveCount(11);
  for (const card of await cards.all()) {
    await card.focus();
    await expect(page.locator('#plate-label')).toHaveText(await card.locator('h3').innerText());
    const bounds = await page.locator('#drawing').evaluate(el => {
      const box = el.getBBox();
      const { width, height } = el.ownerSVGElement.viewBox.baseVal;
      return [box.x, box.y, width - box.x - box.width, height - box.y - box.height];
    });
    expect(Math.min(...bounds)).toBeGreaterThan(0);
  }
  await page.locator('#lang-toggle').click();
  await expect(page.locator('#plate-label')).toHaveText('猫与鼠标');
  await expect(page.locator('nav [href="#generative"]')).toHaveText('艺术');
  if (isMobile) await page.setViewportSize({width: 320, height: 680});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
