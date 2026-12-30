#!/usr/bin/env node
// A real DOM for the production overlay. No WebGL, audio, microphone or network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('index.html').split('<!-- Shared bundled')[0].replace(/<link [^>]*>/g, '');
const source = read('app-club.js');
function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, 'Missing production section ' + start);
  return source.slice(a, b);
}

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 }, hasTouch: true });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => route.abort());
  await page.setContent(html + '</body></html>');
  await page.addStyleTag({ content: read('style-club.css') });
  await page.evaluate(() => {
    window.AudioContext = class { resume() {} };
    window.__abyssModuleFallback('webgl');
  });
  const enter = page.locator('#ep-enter');
  assert.match(await enter.textContent(), /Retry/);
  assert.equal(await page.locator('#fallback-sources a:visible').count(), 4);
  await page.locator('#ep-title').focus();
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator('#fallback-sources a:last-child').evaluate(el => el.matches(':focus')), true);
  await page.evaluate(() => window.__abyssMarkModuleReady());
  assert.equal(await page.locator('#fallback-sources a:visible').count(), 0);
  assert.equal(await page.evaluate(() => window.__abyssAudio.entered), false);
  assert.match(await enter.textContent(), /Enter/);
  // Exercise the actual overlay and media-query listener, isolating rendering.
  const stub = `
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let motionScale = .5, reduceMotion = motionPreference.matches, manualStill = false;
    let micCapture = null, introZoom, focusOnset, gyroPrevA, gyroPrevB, gyroSmYaw, gyroSmPitch, gyroDYaw, gyroDPitch, gyroOn;
    const grp = [0, 0, 1, 6, 7], groupVis = new Array(8).fill(true);
    const beamObj = {}, trailObj = {}, latticeObj = {};
    const failedLoads = new Set(['one layer']);
    const whisperEl = document.createElement('div');
    let focusActive = true, focusIdx = 0, muted = false;
    function updateVisibility() {}
    function closeInspector() { focusActive = false; focusIdx = -1; }
    function disableMic() { micCapture = null; }
    function kickAudio() {} function toggleMode() { muted = !muted; }
    function updateModeBtn() {} function updateTipText() {} function refreshAudioState() {}
    function updateMicBtn() {} function refreshWhisper() {} function openInspector() {}
  `;
  await page.addScriptTag({ content: [
    read('i18n.js').replace(/^export /gm, ''), stub,
    section('// ---------- 标题', "addEventListener('resize',"),
    section('const panel = document.getElementById(\'panel\');', '// ---------- boot'),
    "document.getElementById('loading').classList.add('gone');",
    'buildPanel(); applyUi();',
  ].join('\n') });
  await enter.tap();
  await page.locator('#epilepsy-gate').waitFor({ state: 'detached' });
  const toggler = page.locator('#panel-toggle'), panel = page.locator('#panel');
  const strobe = page.locator('#strobe-toggle');
  assert.equal(await strobe.getAttribute('aria-pressed'), 'false');
  assert.equal(await page.evaluate(() => formatKeywords({kind:'CITY', raw:{ comfort: 80 }})), '80d');
  await toggler.tap();
  assert.equal(await panel.isVisible(), true);
  assert.match(await page.locator('#layer-summary').textContent(), /5 \/ 5 .*Partial/);
  assert.equal(await page.locator('#cb-panelKernels').isDisabled(), true);
  await page.locator('#cb-panelCities').uncheck();
  assert.match(await page.locator('#layer-summary').textContent(), /3 \/ 5/);
  assert.equal(await page.evaluate(() => focusActive || groupVis[0]), false);
  await page.locator('#cb-panelSound').uncheck();
  assert.equal(await page.evaluate(() => muted), true);
  await page.keyboard.press('Escape');
  assert.equal(await panel.isVisible(), false);
  assert.equal(await toggler.evaluate(el => document.activeElement === el), true);
  await page.locator('#language').tap();
  await page.keyboard.press('d');
  assert.equal(await page.locator('#panel-heading').textContent(), '数据图层');
  assert.match(await page.locator('#layer-summary').textContent(), /3 \/ 5.*部分/);
  await page.keyboard.press('d');
  await strobe.tap();
  assert.equal(await strobe.getAttribute('aria-pressed'), 'true');
  // No graphics displayed. Count accepted onsets instead of flashing the screen.
  assert.deepEqual(await page.evaluate(() => {
    let now = 0;
    const times = [];
    Object.defineProperty(performance, 'now', { value: () => now, configurable: true });
    const flashes = document.getElementById('strobe');
    flashes.hidden = true;
    for (now = 0; now <= 1000; now += 50) {
      sampleFlash(true);
      if (flashes.classList.contains('strobe-on')) times.push(now);
      clearFlash();
      sampleFlash(false);
    }
    delete performance.now;
    return times;
  }), [0, 450, 900]);
  await page.evaluate(() => { micCapture = {}; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.getElementById('strobe-toggle').disabled);
  assert.equal(await strobe.getAttribute('aria-pressed'), 'false');
  assert.equal(await page.evaluate(() => motionScale), 0);
  assert.equal(await page.evaluate(() => micCapture), null);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => !document.getElementById('strobe-toggle').disabled);
  assert.equal(await strobe.getAttribute('aria-pressed'), 'false');
  await toggler.tap();
  await page.locator('#cb-panelStill').check();
  assert.equal(await strobe.isDisabled(), true);
  for (const [width, height] of [[320, 568], [667, 320], [1280, 802]]) {
    await page.setViewportSize({ width, height });
    assert.equal(await panel.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().bottom <= innerHeight + 1), true);
    await page.locator('#source-pages a:last-child').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('#source-pages a:last-child').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight + 1), true);
  }
  assert.deepEqual(errors, []);
  console.log('PASS · Neon Abyss · retry, focus, touch, visible counts, hidden layers, EN/中文, pause and strobe cooldown');
} finally {
  await browser.close();
}
