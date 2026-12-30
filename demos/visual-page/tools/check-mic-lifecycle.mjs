#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const demos = [
  { name: 'visual-page', path: '../app.js', mic: 'enable', cancel: /tap to cancel/, active: /Mic rhythm/ },
  { name: 'neon-abyss', path: '../../neon-abyss/app-club.js', mic: 'mic-enable', cancel: /Cancel mic/, active: /Stop mic/ },
];

function element() {
  const listeners = new Map();
  const classes = new Set();
  return {
    textContent: '',
    addEventListener: (type, fn) => listeners.set(type, fn),
    dispatch: (type) => listeners.get(type)?.(),
    setAttribute() {},
    classList: {
      add: (name) => classes.add(name),
      contains: (name) => classes.has(name),
      toggle: (name, force) => force ? classes.add(name) : classes.delete(name),
    },
  };
}

function fakeStream() {
  const tracks = [0, 1].map(() => ({ stops: 0, stop() { this.stops++; } }));
  return { tracks, getTracks: () => tracks };
}

function rig(demo, gateConfirmed = true) {
  const app = readFileSync(new URL(demo.path, import.meta.url), 'utf8');
  const block = app.match(/\/\/ ---------- 声音 \/ 律动 双模式 ----------([\s\S]*?)\/\/ ---------- 焦点详情探查/);
  assert.ok(block, 'audio controller block not found');
  const labels = readFileSync(new URL(demo.path.replace(/app(?:-club)?\.js$/, 'i18n.js'), import.meta.url), 'utf8');
  const requests = [], sources = [], analysers = [];
  const controls = Object.fromEntries(['enable', 'mic-enable', 'tip-text'].map(id => [id, element()]));
  const document = Object.assign(element(), { body: element(), hidden: false, getElementById: id => controls[id] });
  const page = element();
  const audioSession = { type: '' };
  let graphFailure = false;
  const audioCtx = {
    state: 'running', addEventListener() {},
    createAnalyser() {
      const analyser = { disconnects: 0, frequencyBinCount: 128, disconnect() { this.disconnects++; } };
      analysers.push(analyser);
      return analyser;
    },
    createMediaStreamSource(stream) {
      const source = {
        stream, disconnects: 0,
        connect(analyser) { this.analyser = analyser; if (graphFailure) throw new Error('synthetic connect failure'); },
        disconnect() { this.disconnects++; this.analyser = null; },
      };
      sources.push(source);
      return source;
    },
  };
  const sonifier = { muted: false, start() {}, setMuted(b) { this.muted = b; }, enableFeltPianoSamples() {}, setPageHidden() {} };
  const sandbox = vm.createContext({
    document, window: {}, addEventListener: page.addEventListener,
    audioCtx, musicDNA: {}, sonifier, gateConfirmed, reduceMotion: false,
    navigator: { platform: '', audioSession, mediaDevices: { getUserMedia() {
      return new Promise((resolve, reject) => requests.push({ resolve, reject }));
    } } },
  });
  vm.runInContext(labels.replace(/^export /gm, '') + '\n' + block[1], sandbox, { filename: demo.path });
  const call = (code) => vm.runInContext(code, sandbox);
  call('kickAudio()');
  const music = () => controls.enable.dispatch('click');
  const neon = demo.mic !== 'enable';
  if (neon) music(); // enter Neon’s muted state; requesting the mic is a separate user action.
  return {
    muteMusic: () => call('musicEnabled = false; refreshAudioState()'),
    neon, requests, sources, analysers, audioSession, sonifier, music, tip: controls['tip-text'],
    button: controls[demo.mic], mic: () => controls[demo.mic].dispatch('click'),
    pagehide: () => page.dispatch('pagehide'), pageshow: () => page.dispatch('pageshow'),
    visibility: (hidden) => { document.hidden = hidden; document.dispatch('visibilitychange'); },
    setLang: (lang) => { call(`lang = ${JSON.stringify(lang)}`); call(neon ? 'updateMicBtn()' : 'updateModeBtn()'); },
    failConnect: (shouldFail) => { graphFailure = shouldFail; },
    replaceCtx: () => call('audioCtx = { state: "running" }'),
  };
}

const stops = stream => stream.tracks.map(track => track.stops);

for (const demo of demos) {
  test(`${demo.name}: return to music cancels late permission without building a graph`, async () => {
    const r = rig(demo);
    const pending = r.mic();
    assert.match(r.button.textContent, demo.cancel);
    r.music();
    assert.equal(r.sonifier.muted, false);
    assert.equal(r.audioSession.type, 'playback');
    const stale = fakeStream();
    r.requests[0].resolve(stale);
    await pending;
    assert.deepEqual(stops(stale), [1, 1]);
    assert.equal(r.sources.length, 0);
    assert.equal(r.analysers.length, 0);
    assert.equal(r.sonifier.muted, false);
    assert.equal(r.audioSession.type, 'playback');
    if (r.neon) assert.equal(r.button.classList.contains('mic-hidden'), true);
  });

  test(`${demo.name}: toggle cancels pending; stale success/rejection cannot replace reopened mic`, async () => {
    const r = rig(demo);
    const first = r.mic();
    r.mic();
    assert.equal(r.requests.length, 1, 'cancel is not another permission request');
    const second = r.mic();
    r.mic();
    const current = r.mic();
    const stale = fakeStream();
    r.requests[0].resolve(stale);
    await first;
    assert.deepEqual(stops(stale), [1, 1]);
    assert.match(r.button.textContent, demo.cancel);
    assert.equal(r.audioSession.type, 'play-and-record');
    const active = fakeStream();
    r.requests[2].resolve(active);
    await current;
    r.requests[1].reject(new Error('synthetic stale denial'));
    await second;
    assert.deepEqual(stops(active), [0, 0]);
    assert.deepEqual(r.sources.map(source => source.stream), [active]);
    assert.match(r.button.textContent, demo.active);
    assert.equal(r.tip.textContent, '');
    assert.equal(r.audioSession.type, 'play-and-record');
    assert.equal(r.sonifier.muted, true);
    r.music();
    assert.deepEqual(stops(active), [1, 1]);
    assert.equal(r.sources[0].disconnects, 1);
    assert.equal(r.analysers[0].disconnects, 1);
    assert.equal(r.sonifier.muted, false);
    assert.equal(r.audioSession.type, 'playback');
  });

  test(`${demo.name}: current denial and partial graph failure clean up and permit retry`, async () => {
    const r = rig(demo);
    const denied = r.mic();
    r.requests[0].reject(new Error('synthetic denial'));
    await denied;
    assert.equal(r.sonifier.muted, r.neon);
    assert.equal(r.audioSession.type, 'playback');
    assert.match(r.tip.textContent, /microphone access denied or unavailable/i);
    r.failConnect(true);
    const retry = r.mic();
    assert.equal(r.tip.textContent, '');
    const stream = fakeStream();
    r.requests[1].resolve(stream);
    await retry;
    assert.deepEqual(stops(stream), [1, 1]);
    assert.equal(r.sources[0].disconnects, 1);
    assert.equal(r.analysers[0].disconnects, 1);
    assert.equal(r.audioSession.type, 'playback');
    assert.equal(r.sonifier.muted, r.neon);
    r.failConnect(false);
    const afterFailure = r.mic();
    const recovered = fakeStream();
    r.requests[2].resolve(recovered);
    await afterFailure;
    assert.match(r.button.textContent, demo.active);
    assert.equal(r.tip.textContent, '');
    r.mic();
    assert.deepEqual(stops(recovered), [1, 1]);
  });

  test(`${demo.name}: visibility preserves consent intent; pagehide clears pending and active capture`, async () => {
    const r = rig(demo);
    const pending = r.mic();
    r.setLang('zh');
    assert.match(r.button.textContent, /取消/);
    r.visibility(true);
    r.audioSession.type = 'ambient'; // emulate an interruption resetting the iOS session.
    r.visibility(false);
    assert.equal(r.audioSession.type, 'play-and-record');
    r.pagehide();
    r.pageshow();
    r.visibility(false);
    assert.equal(r.requests.length, 1, 'return does not request the mic automatically');
    assert.equal(r.audioSession.type, 'playback');
    assert.doesNotMatch(r.button.textContent, /取消|停用/);
    const old = fakeStream();
    r.requests[0].resolve(old);
    await pending;
    assert.deepEqual(stops(old), [1, 1]);
    const reopened = r.mic();
    const active = fakeStream();
    r.requests[1].resolve(active);
    await reopened;
    r.visibility(true);
    r.visibility(false);
    assert.deepEqual(stops(active), [0, 0]);
    r.pagehide();
    r.pageshow();
    assert.deepEqual(stops(active), [1, 1]);
    assert.equal(r.sources[0].disconnects, 1);
    assert.equal(r.analysers[0].disconnects, 1);
    assert.equal(r.requests.length, 2);
    assert.equal(r.sonifier.muted, r.neon);
    assert.equal(r.audioSession.type, 'playback');
    assert.doesNotMatch(r.button.textContent, /取消|停用/);
  });

  test(`${demo.name}: context replacement while permission is pending releases the stream`, async () => {
    const r = rig(demo);
    const pending = r.mic();
    r.replaceCtx();
    const stream = fakeStream();
    r.requests[0].resolve(stream);
    await pending;
    assert.deepEqual(stops(stream), [1, 1]);
    assert.equal(r.sources.length, 0);
    assert.equal(r.sonifier.muted, r.neon);
    assert.equal(r.audioSession.type, 'playback');
  });
}

test('neon-abyss: the mic action requires the warning gate and muted playback', async () => {
  const gated = rig(demos[1], false);
  await gated.mic();
  assert.equal(gated.requests.length, 0);
  const playing = rig(demos[1]);
  playing.music();
  await playing.mic();
  assert.equal(playing.requests.length, 0);
});

test('visual-page: a panel mute survives microphone permission failure and cancellation', async () => {
  const r = rig(demos.find(d => d.name === 'visual-page'));
  r.muteMusic();
  assert.equal(r.sonifier.muted, true);
  const request = r.mic();
  r.requests[0].reject(new Error('synthetic denial'));
  await request;
  assert.equal(r.sonifier.muted, true);
  const retry = r.mic();
  r.mic();
  const stale = fakeStream();
  r.requests[1].resolve(stale);
  await retry;
  assert.deepEqual(stops(stale), [1, 1]);
  assert.equal(r.sonifier.muted, true);
});
