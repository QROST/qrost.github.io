const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

async function prepare(page, lang = 'zh') {
  await offline(page);
  await page.addInitScript(value => localStorage.setItem('china-auto-lang', value), lang);
  await page.goto('/demos/china-auto/');
  await expect(page.locator('#foot-build')).toContainText(/\S/);
  return {
    search: page.locator('#global-search'),
    list: page.locator('#search-results'),
    status: page.locator('#search-status'),
  };
}

async function expectActive(search, option) {
  const id = await option.getAttribute('id');
  expect(id).toBeTruthy();
  await expect(search).toHaveAttribute('aria-activedescendant', id);
  await expect(option).toHaveAttribute('aria-selected', 'true');
  await expect(search).toBeFocused();
}

async function expectCollapsed(search, list) {
  await expect(search).toHaveAttribute('aria-expanded', 'false');
  await expect(search).not.toHaveAttribute('aria-activedescendant');
  await expect(list).toBeHidden();
}

test('china-auto: keyboard search keeps focus and reveals the active option', async ({ page }) => {
  const { search, list } = await prepare(page);
  const options = list.getByRole('option');
  await search.fill('g');
  await expect(search).toHaveRole('combobox');
  await expect(list).toHaveAccessibleName('搜索建议');
  await expect(search).toHaveAttribute('aria-controls', 'search-results');
  await expect(search).toHaveAttribute('aria-expanded', 'true');
  await expect(options).toHaveCount(12);
  await expectActive(search, options.first());

  await page.keyboard.press('ArrowDown');
  await expectActive(search, options.nth(1));
  await expect(options.first()).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('ArrowUp');
  await expectActive(search, options.first());
  await page.keyboard.press('Escape');
  await expectCollapsed(search, list);
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('g');

  await page.keyboard.press('ArrowUp');
  await expectActive(search, options.last());
  expect(await options.last().evaluate(option => {
    const popup = option.closest('[role="listbox"]').getBoundingClientRect();
    const active = option.getBoundingClientRect();
    return active.top >= popup.top && active.bottom <= popup.bottom;
  })).toBe(true);
  await page.keyboard.press('Tab');
  await expect(page.locator('#lang-toggle')).toBeFocused();
  await expectCollapsed(search, list);
  await page.keyboard.press('Shift+Tab');
  await expect(search).toBeFocused();
  await expect(list).toBeVisible();

  await search.fill('shang');
  await expect(options.first()).toContainText('上海');
  await page.keyboard.press('Enter');
  const city = page.getByRole('dialog', { name: '上海', exact: true });
  await expect(city).toBeVisible();
  await expectCollapsed(search, list);
  await expect(city.locator('[data-close-city]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(city).toBeHidden();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('shang');
  await expectCollapsed(search, list);

  await page.keyboard.press('ArrowDown');
  await expectActive(search, options.first());
});

test('china-auto: IME confirmation never opens a detail dialog', async ({ page }) => {
  const { search, list } = await prepare(page);
  const dialogs = page.getByRole('dialog');
  await search.fill('biyadi');
  await expect(list).toBeVisible();

  const composingEnterAllowed = await search.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    el.value = '比亚迪';
    el.dispatchEvent(new InputEvent('input', {
      bubbles: true, data: '比亚迪', inputType: 'insertCompositionText', isComposing: true,
    }));
    return el.dispatchEvent(new KeyboardEvent('keydown', {
      bubbles: true, cancelable: true, key: 'Enter', isComposing: true,
    }));
  });
  expect(composingEnterAllowed).toBe(true);
  await expect(dialogs).toHaveCount(0);
  await expectCollapsed(search, list);
  await expect(search).toBeFocused();

  const commitEnterAllowed = await search.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '比亚迪' }));
    return el.dispatchEvent(new KeyboardEvent('keydown', {
      bubbles: true, cancelable: true, key: 'Enter', keyCode: 229,
    }));
  });
  expect(commitEnterAllowed).toBe(true);
  await expect(dialogs).toHaveCount(0);
  await expect(list.getByRole('option').first()).toContainText('比亚迪');
  await expect(search).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: /比亚迪/ })).toBeVisible();
});

test('china-auto: pointer and touch still select pinyin matches in English', async ({ page, hasTouch }) => {
  const { search, list, status } = await prepare(page, 'en');
  await expect(search).toHaveAccessibleName(/Search cities or companies/);
  await search.fill('999999999');
  await expect(status).toHaveRole('status');
  await expect(status).toHaveText('No matches');
  await expectCollapsed(search, list);
  await page.keyboard.press('Escape');
  await expect(status).toBeEmpty();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('999999999');

  await search.fill('biyadi');
  await expect(list).toHaveAccessibleName('Search suggestions');
  const byd = list.getByRole('option', { name: /^BYD\b/ });
  if (hasTouch) await byd.tap(); else await byd.click();
  const org = page.getByRole('dialog', { name: 'BYD', exact: true });
  await expect(org).toBeVisible();
  const close = org.getByRole('button', { name: 'Close dialog', exact: true });
  if (hasTouch) await close.tap(); else await close.click();
  await expect(org).toBeHidden();
  await expect(search).toBeFocused();
  await expectCollapsed(search, list);

  if (hasTouch) await search.tap(); else await search.click();
  await expect(byd).toBeVisible();
});
