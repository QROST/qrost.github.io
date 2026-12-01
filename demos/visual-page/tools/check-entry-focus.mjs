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
  ['visual-page', '../', 'app.js', ['wg-enter'], 'wg-title'],
  ['neon-abyss', '../../neon-abyss/', 'app-club.js', ['leave', 'calmer', 'ep-enter'], 'ep-title'],
]) {
  test(`${name}: mandatory entry trap and dismissible inspector`, async () => {
    const html = load(`${root}index.html`), app = load(root + appFile);
    const markup = section(html, /<body>([\s\S]*?)<!-- This classic watchdog/);
    const entry = section(html, /<script id="entry-focus">([\s\S]*?)<\/script>/);
    const audio = section(html, /<script>\s*(window\.__abyssAudio = [\s\S]*?)<\/script>/);
    const confirmation = name === 'neon-abyss' ? section(app, /\n(function confirmGate\(\) [\s\S]*?\nif \(window\.__abyssAudio && window\.__abyssAudio\.entered\) confirmGate\(\);)/) : '';
    const inspector = section(app, /\n(let _ins = null;[\s\S]*?)\/\/ ---------- 标题/);
    const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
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
        const D = {meta:[{nameEn:'Synthetic star'}]}, sys = [0], ATTRACTORS = [{n:'Test',ode:[]}];
        const ENC = {}, isZh = () => false, encKeyOf = () => '', state = null;
        const _narr = {nowPlaying: () => ''}, nowPlayingLine = () => '';
        const renderer = {domElement: document.createElement('canvas')};
        document.getElementById('scene').append(renderer.domElement);
        const THREE = {Vector2: class {set() {}}, Raycaster: class {
          params = {Points:{}}; setFromCamera() {} intersectObject() {return [{index:0,distanceToRay:0}];}
        }};
        let focusIdx = -1, focusActive = false;
        const camera = {}, pointsObj = {}, posArr = [0,0,0], _starSmooth = {set() {}};
        function beginFocusTransition() {}
      ` + confirmation + '\n' + inspector });
      const focused = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);
      assert.equal(await focused(), heading);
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
      await page.keyboard.press('Space');
      assert.equal(await focused(), 'ins-close');
      await page.keyboard.press('Escape');
      assert.equal(await focused(), 'scene');
      assert.equal(await page.locator('#card').getAttribute('inert'), '');
      await page.keyboard.press('Enter');
      assert.equal(await focused(), 'ins-close');
      await page.keyboard.press('Enter');
      assert.equal(await focused(), 'scene');
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  });
}
