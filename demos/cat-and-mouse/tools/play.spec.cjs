const { test, expect } = require('@playwright/test');
const { offline } = require('../../../tools/browser/offline.cjs');

test.use({ locale: 'zh-CN', colorScheme: 'light' });

const state = page => page.evaluate(() => {
  const { mouse, appearance, paused, behavior } = window.__catMouseDemo.getSnapshot();
  return { x: mouse.x, y: mouse.y, active: mouse.active, appearance, paused, behavior };
});

async function controlSceneClock(page) {
  // Advance the scene deliberately. Recording a continuously drawn canvas can
  // starve input on software renderers before the first assertion completes.
  const start = new Date('2026-06-01T12:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 5000));
}

test('cat and mouse starts with arrows or touch, freezes and restarts with the chosen coat', async ({ page }, info) => {
  await offline(page);
  const touch = info.project.name === 'touch';
  await controlSceneClock(page);
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('lang', 'zh-CN');
  await page.locator('#lang-toggle').click();
  await page.locator('#theme-toggle').click();
  await expect(root).toHaveClass(/dark/);
  await expect(root).toHaveAttribute('lang', 'en');
  await page.locator('a[data-plate="cat-and-mouse"]').click();
  await expect(page).toHaveURL(/cat-and-mouse\/index\.html/);
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('h1')).toHaveText('Cat & Mouse');
  await expect(page.locator('.home-link')).toHaveAttribute('href', '../../index.html#demos');
  if (touch) await page.touchscreen.tap(175, 300);
  else await page.keyboard.press('ArrowRight');
  await page.clock.runFor(64);
  await expect(page.locator('#world')).toBeFocused();
  expect((await state(page)).active).toBe(true);

  await page.keyboard.down('Space');
  await page.keyboard.down('Space'); // repeated keydown must not immediately resume
  await page.keyboard.up('Space');
  const frozen = await state(page);
  expect(frozen.paused).toBe(true);
  if (touch) await page.touchscreen.tap(255, 350);
  else await page.mouse.move(580, 345);
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(160);
  expect(await state(page)).toEqual(frozen);
  await expect(page.locator('.resume-cue')).toBeVisible();

  await page.locator('#appearance-toggle').click();
  const patterns = page.locator('#appearance-pattern-grid');
  await patterns.locator('[aria-checked="true"]').focus();
  for (const pattern of ['bicolor', 'tuxedo']) {
    await page.keyboard.press('ArrowRight');
    const next = patterns.locator('[data-key="' + pattern + '"]');
    await expect(next).toBeFocused();
    await expect(next).toHaveAttribute('aria-checked', 'true');
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#appearance-toggle')).toBeFocused();
  await expect(page.locator('#appearance-panel')).toBeHidden();
  if (touch) await page.locator('#restart-scene').tap();
  else await page.locator('#world').press('r');
  expect(await state(page)).toMatchObject({ paused: true, active: false, behavior: 'prowl',
    appearance: { pattern: 'tuxedo' } });
  await page.keyboard.press('Space');
  expect((await state(page)).paused).toBe(false);
  await page.keyboard.press('ArrowUp');
  await page.clock.runFor(48);
  expect((await state(page)).active).toBe(true);
  await page.keyboard.press('Escape');
  expect((await state(page)).active).toBe(false);

  await page.locator('#language-toggle').click();
  await page.locator('#theme-toggle').click();
  await page.reload();
  await expect(page.locator('h1')).toHaveText('猫鼠之间');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  expect((await state(page)).appearance.pattern).toBe('tuxedo');
});

test('coat picker stays accessible at phone and landscape sizes', async ({ page }) => {
  await offline(page);
  await controlSceneClock(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/demos/cat-and-mouse/');
  const panel = page.locator('#appearance-panel');
  const fur = page.locator('#appearance-fur-length');
  await page.locator('#appearance-toggle').click();
  await page.clock.runFor(20);
  for (const [width, height] of [[320, 568], [568, 320]]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('h1')).toBeInViewport({ ratio: .99 });
    await expect(page.locator('#theme-toggle')).toBeInViewport({ ratio: .99 });
    await expect(panel).toBeInViewport({ ratio: .99 });
    await fur.scrollIntoViewIfNeeded();
    await expect(fur).toBeInViewport({ ratio: .99 });
    await expect(page.locator('#appearance-close')).toBeInViewport({ ratio: .99 });
    await expect(page.locator('#appearance-preview')).toBeVisible();
    expect(await panel.evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  }
  await fur.selectOption('long');
  expect((await state(page)).appearance.furLength).toBe('long');
  await page.locator('#appearance-close').click();
  await expect(panel).toBeHidden();
  await expect(page.locator('#appearance-toggle')).toBeFocused();
  await page.clock.runFor(20);
  expect((await state(page)).paused).toBe(false);
});
