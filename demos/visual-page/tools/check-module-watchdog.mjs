#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const demos = [
  { name: 'visual-page', root: path.resolve(here, '..'), app: 'app.js' },
  { name: 'neon-abyss', root: path.resolve(here, '../../neon-abyss'), app: 'app-club.js' },
];

function element(text = '') {
  const classes = new Set();
  const attrs = new Map();
  return {
    textContent: text,
    hidden: true,
    classList: {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      contains: (name) => classes.has(name),
    },
    setAttribute: (name, value) => attrs.set(name, String(value)),
    removeAttribute: (name) => attrs.delete(name),
    _classes: classes,
    _attrs: attrs,
  };
}

function extractWatchdog(html) {
  const match = html.match(/<script id="module-watchdog">([\s\S]*?)<\/script>/);
  if (!match) throw new Error('module-watchdog classic script is missing');
  return match[1];
}

function bootWatchdog(source) {
  const loading = element('original loading');
  const gateError = element();
  let timeoutCallback = null;
  let cleared = false;
  const window = { __ABYSS_MODULE_TIMEOUT_MS: 25 };
  const sandbox = {
    window,
    Number,
    document: { getElementById: (id) => id === 'loading' ? loading : id === 'module-error' ? gateError : null },
    setTimeout: (callback) => { timeoutCallback = callback; return 7; },
    clearTimeout: (id) => { if (id === 7) cleared = true; },
  };
  vm.runInNewContext(source, sandbox);
  return { window, loading, gateError, timeout: () => timeoutCallback(), wasCleared: () => cleared };
}

for (const demo of demos) {
  const html = fs.readFileSync(path.join(demo.root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(demo.root, demo.app), 'utf8');
  if (!/rel="modulepreload"[^>]+onerror="[^"]*__abyssModuleFallback/.test(html)) {
    throw new Error(`${demo.name}: modulepreload failure is not wired to the watchdog`);
  }
  if (!/type="module"[^>]+onerror="[^"]*__abyssModuleFallback/.test(html)) {
    throw new Error(`${demo.name}: application-module failure is not wired to the watchdog`);
  }
  if (!/window\.__abyssMarkModuleReady\(\)/.test(app)) {
    throw new Error(`${demo.name}: application module never disarms the watchdog`);
  }

  const source = extractWatchdog(html);
  const direct = bootWatchdog(source);
  direct.window.__abyssModuleFallback('fault-injection');
  if (direct.gateError.hidden || !direct.loading._classes.has('load-failed')) {
    throw new Error(`${demo.name}: direct module failure is not visible at both layers`);
  }
  if (direct.loading._attrs.get('role') !== 'alert' || !/failed to load/.test(direct.loading.textContent)) {
    throw new Error(`${demo.name}: loading fallback is not an accessible error`);
  }
  direct.window.__abyssMarkModuleReady();
  if (!direct.gateError.hidden || direct.loading._classes.has('load-failed') || direct.loading.textContent !== 'original loading' || !direct.wasCleared()) {
    throw new Error(`${demo.name}: late module success does not cleanly disarm/restore the watchdog`);
  }

  const timed = bootWatchdog(source);
  timed.timeout();
  if (timed.gateError.hidden || !timed.loading._classes.has('load-failed')) {
    throw new Error(`${demo.name}: timeout fault injection did not become visible`);
  }
  const rendererInit = app.match(/let renderer;([\s\S]*?)renderer\.setSize/)?.[1];
  if (!rendererInit) throw new Error(`${demo.name}: renderer startup block missing`);
  const webglLoading = element('original loading'), webglGate = element();
  let rendererFailed = false;
  try {
    vm.runInNewContext(rendererInit, {
      IS_MOBILE: false,
      THREE: { WebGLRenderer: class { constructor() { throw new Error('WebGL fault injection'); } } },
      document: { getElementById: id => id === 'loading' ? webglLoading : id === 'module-error' ? webglGate : null },
    });
  } catch (error) {
    if (error.message !== 'WebGL fault injection') throw error;
    rendererFailed = true;
  }
  if (!rendererFailed || webglGate.hidden || !/WebGL not available/.test(webglGate.textContent)
      || webglGate.textContent !== webglLoading.textContent) {
    throw new Error(`${demo.name}: WebGL failure is hidden by the entry gate`);
  }
  console.log(`OK: ${demo.name} pre-module error + timeout watchdog + visible WebGL failure`);
}

const visualRoot = demos[0].root;
const visualApp = fs.readFileSync(path.join(visualRoot, 'app.js'), 'utf8');
const visualCss = fs.readFileSync(path.join(visualRoot, 'style.css'), 'utf8');
if (!/visualTime \+= dt \* \(reduceMotion \? 0\.05 : 1\)/.test(visualApp)
    || !/!reduceMotion && !dragging/.test(visualApp)
    || !/@media \(prefers-reduced-motion: reduce\)[\s\S]*#grain[\s\S]*animation: none/.test(visualCss)) {
  throw new Error('visual-page: reduced-motion does not suppress continuous movement layers');
}
// Exercise the shipped listener with synthetic sensor samples, without WebGL.
const handlers = {};
const media = { matches: false, addEventListener: (key, fn) => { handlers[key] = fn; } };
const motion = vm.createContext({
  matchMedia: query => { assert.equal(query, '(prefers-reduced-motion: reduce)'); return media; },
  addEventListener: (key, fn) => { handlers[key] = fn; },
  gyroOn: false, introZoom: true, focusOnset: .3,
});
const read = code => vm.runInContext(code, motion);
read(visualApp.slice(visualApp.indexOf('const motionPreference ='), visualApp.indexOf('const DEBUG =')));
read(visualApp.slice(visualApp.indexOf('const GYRO_DZ ='), visualApp.indexOf('// ---------- 声音 / 律动')));
const turn = alpha => handlers.deviceorientation({ alpha, beta: 0 });
turn(10); turn(20);
assert.ok(read('gyroOn && gyroDYaw > 0'));
media.matches = true; handlers.change(); turn(120); turn(160);
assert.ok(read('!gyroOn && gyroDYaw === 0 && !introZoom && focusOnset === -1 && motionScale() === .05'));
media.matches = false; handlers.change(); turn(230);
assert.ok(read('gyroOn && gyroDYaw === 0 && !introZoom && motionScale() === .5'));
turn(240);
assert.ok(read('gyroDYaw > 0'));
console.log('OK: visual-page live reduced motion, no gyro drift or stale motion on resume');
