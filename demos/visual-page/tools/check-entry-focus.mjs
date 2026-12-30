import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { chromium } from '@playwright/test';

const load = path => readFileSync(new URL(path, import.meta.url), 'utf8');
function section(source, pattern) {
  const match = source.match(pattern);
  assert.ok(match, `Missing production block: ${pattern}`);
  return match[1];
}

for (const [name, root, appFile, controls, heading] of [
  ['visual-page', '../', 'app.js', ['wg-home', 'wg-lang', 'wg-housing', 'wg-industry', 'wg-pharma', 'wg-cats', 'wg-enter'], 'wg-title'],
  ['neon-abyss', '../../neon-abyss/', 'app-club.js', ['leave', 'calmer', 'ep-enter'], 'ep-title'],
]) {
  test(`${name}: mandatory entry trap and dismissible inspector`, async () => {
    const html = load(`${root}index.html`), app = load(root + appFile);
    const markup = section(html, /<body>([\s\S]*?)<!-- This classic watchdog/);
    const entry = section(html, /<script id="entry-focus">([\s\S]*?)<\/script>/);
    const audio = section(html, /<script>\s*(window\.__abyssAudio = [\s\S]*?)<\/script>/);
    const confirmation = name === 'neon-abyss' ? section(app, /\n(function confirmGate\(\) [\s\S]*?\nif \(window\.__abyssAudio && window\.__abyssAudio\.entered\) confirmGate\(\);)/) : '';
    const visualPanel = name === 'visual-page'
      ? section(app, /\n(function buildPanel\(counts\) \{[\s\S]*?\n\})/) : '';
    const inspector = section(app, /\n(let _ins = null;[\s\S]*?)\/\/ ---------- 标题/);
    const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chromium' });
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('**/*', route => route.abort());
      await page.setContent(markup);
      await page.addStyleTag({ content: load(root + (name === 'neon-abyss' ? 'style-club.css' : 'style.css')) });
      await page.locator('body').evaluate(el => el.classList.add('ui-hidden'));
      await page.evaluate(() => {
        document.querySelector('.ep-leave')?.setAttribute('id', 'leave');
        document.querySelector('.ep-alt')?.setAttribute('id', 'calmer');
        window.audioStarts = 0;
        window.AudioContext = class { constructor() { window.audioStarts++; } resume() {} };
        Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia() { throw new Error('unexpected mic request'); } } });
      });
      await page.addScriptTag({ content: entry + '\n' + audio + '\n' + `
        let gateConfirmed = false;
        const gate = document.querySelector('[data-entry-gate]'), epEnter = document.getElementById('ep-enter');
        function kickAudio() {} function updateMicBtn() {}
        const D = {meta:[{kind:'PRODUCT',id:'sample-42',nameEn:'Synthetic <star>'}]}, sys = [0], ATTRACTORS = [{n:'Test',ode:[]}];
        const ENC = {}, isZh = () => false, encKeyOf = () => '', state = null;
        const _narr = {nowPlaying: () => ''}, nowPlayingLine = () => '';
        const renderer = {domElement: document.createElement('canvas')};
        document.getElementById('scene').append(renderer.domElement);
        let centerHit = true;
        const visArr = [1];
        const THREE = {Vector2: class {set() {}}, Vector3: class {
          fromArray(data, i) { this.x = data[i]; this.y = data[i+1]; this.z = data[i+2]; return this; }
          project() { return this; }
        }, Raycaster: class {
          params = {Points:{}}; setFromCamera() {} intersectObject() {return centerHit ? [{index:0,distanceToRay:0}] : [];}
        }};
        let focusIdx = -1, focusActive = false;
        const grp = [0], groupVis = [true];
        window.testVisibility = on => { groupVis.fill(on); };
        let yaw = 0, pitch = 0, introZoom = true;
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const camera = {fov:56, updateProjectionMatrix() {}}, pointsObj = {}, posArr = [0,0,0], _starSmooth = {set() {}};
        function beginFocusTransition() {}
      ` + confirmation + '\n' + inspector });
      if (visualPanel) await page.addScriptTag({ content: visualPanel + '\n' + `
        const partialLayers = new Set();
        groupVis.splice(0, 1, ...Array(8).fill(true));
        const registerPanelNode = (kind, key, el) => { el.textContent = key; };
        function updateVisibility() {}
        buildPanel([1, 2, 3, 4, 5, 6, 7, 8]);
      ` });
      const focused = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);
      assert.equal(await focused(), heading);
      if (visualPanel) {
        await page.keyboard.press('d');
        assert.equal(await page.locator('#panel').isVisible(), false);
      }
      await page.locator('#home-link').evaluate(el => el.focus());
      assert.equal(await focused(), heading);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await focused(), controls.at(-1));
      await page.keyboard.press('Tab');
      assert.equal(await focused(), controls[0]);
      for (const id of controls.slice(1)) {
        await page.keyboard.press('Tab');
        assert.equal(await focused(), id);
      }
      await page.keyboard.press('Escape');
      assert.equal(await focused(), controls.at(-1));
      assert.equal(await page.evaluate(() => window.__abyssAudio.entered || window.audioStarts !== 0), false);
      await page.keyboard.press('Enter');
      assert.equal(await focused(), 'scene');
      assert.equal(await page.evaluate(() => window.audioStarts), 1);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('+');
      await page.evaluate(() => window.testVisibility(false));
      await page.keyboard.press('Space');
      assert.equal(await focused(), 'scene', 'hidden groups cannot be inspected');
      await page.evaluate(() => window.testVisibility(true));
      await page.keyboard.press('Space');
      assert.equal(await focused(), 'ins-close');
      assert.equal(await page.locator('#ins-name').textContent(), 'Synthetic <star>');
      assert.equal(await page.locator('.ins-source').getAttribute('href'), '../china-industrial-software/#product=sample-42');
      await page.keyboard.press('Escape');
      assert.equal(await focused(), 'scene');
      assert.equal(await page.locator('#card').getAttribute('inert'), '');
      await page.evaluate(() => { centerHit = false; posArr[0] = 2; });
      await page.keyboard.press('Enter');
      assert.equal(await focused(), 'scene', 'off-screen stars cannot be inspected');
      await page.evaluate(() => { posArr[0] = .4; pickStar(0, 0); });
      assert.equal(await focused(), 'scene', 'a pointer miss still clears focus');
      await page.keyboard.press('Enter');
      assert.equal(await focused(), 'ins-close');
      await page.keyboard.press('Enter');
      assert.equal(await focused(), 'scene');
      if (visualPanel) {
        await page.setViewportSize({ width: 320, height: 480 });
        await page.keyboard.press('d');
        assert.equal(await focused(), 'panel-close');
        assert.equal(await page.locator('#panel').isVisible(), true);
        assert.match(await page.locator('#panel output').textContent(), /^36 /);
        await page.keyboard.press('Tab');
        await page.keyboard.press('Space');
        assert.equal(await page.locator('#panel input').first().isChecked(), false);
        assert.match(await page.locator('#panel output').textContent(), /^35 /);
        await page.keyboard.press('Escape');
        assert.equal(await focused(), 'panel-toggle');
        assert.equal(await page.locator('#panel-toggle').getAttribute('aria-expanded'), 'false');
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('#panel').evaluate(el => el.scrollWidth <= el.clientWidth), true);
      }
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  });
}

test('visual-page: cover language, late module and load failure recovery', async () => {
  const html = load('../index.html');
  const mockPage = html.slice(0, html.indexOf('  <!-- china-housing baked globals'))
    .replace(/<link [^>]+>/g, '')
    .replace('</head>', '<style>' + load('../style.css') + '</style></head>')
    .replace(/<script src="\.\.\/china-housing\/assets\/js\/i18n[^>]*><\/script>/,
      '<script>document.documentElement.lang = "zh-CN";</script>') + '</body></html>';
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chromium' });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 660 }, locale: 'en-US', hasTouch: true });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('**/*', route => route.abort());
    await page.setContent(mockPage);
    await page.evaluate(() => {
      window.audioStarts = 0;
      window.AudioContext = class { constructor() { window.audioStarts++; } resume() {} };
    });
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await page.locator('#wg-lang').tap();
    assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
    assert.equal(await page.locator('.wg-records a').count(), 4);
    assert.equal(await page.locator('#welcome-gate').evaluate(g => g.scrollWidth <= g.clientWidth), true);
    assert.equal(await page.evaluate(() => window.audioStarts), 0);
    await page.locator('#wg-enter').tap();
    await page.evaluate(() => window.__abyssModuleFallback('early entry'));
    assert.equal(await page.locator('#load-recovery').isVisible(), true);
    assert.equal(await page.locator('#scene').getAttribute('inert'), '');
    assert.equal(await page.locator('#load-recovery nav a').count(), 4);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'load-recovery');
    await page.evaluate(() => window.__abyssMarkModuleReady());
    assert.equal(await page.locator('#load-recovery').isVisible(), false);
    assert.equal(await page.locator('#scene').getAttribute('inert'), null);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'scene');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
