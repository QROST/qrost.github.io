#!/usr/bin/env node
'use strict';
/*
 * Regression for detail-level claims loading. The production app.js keeps a
 * single per-subject load record now; a pending request for subject A must
 * not block subject B, and a late success/failure from A must not repaint or
 * corrupt the detail currently open for B. We execute the real
 * loadClaimsForDetail source in a VM with a controllable deferred loader.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');

// Extract exactly the loadClaimsForDetail function from the shipped source.
const start = source.indexOf('  function loadClaimsForDetail() {');
assert.notEqual(start, -1, 'loadClaimsForDetail not found in app.js');
const end = source.indexOf('\n  function openDetail(', start);
assert.notEqual(end, -1, 'openDetail boundary not found after loadClaimsForDetail');
const fnSource = source.slice(start, end);

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

function harness() {
  const state = {
    detailRelationId: null,
    detailEntityId: null,
    claimsById: {},
    claimsBySubject: {},
  };
  const requests = [];
  const repaints = [];
  const loader = {
    loadClaimsForSubject(subjectId) {
      const d = deferred();
      requests.push({ subjectId, ...d });
      return d.promise;
    },
  };
  const sandbox = {
    state,
    loader,
    console: { error() {} },
    rerenderCurrentDetail() {
      repaints.push(state.detailRelationId || state.detailEntityId);
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(fnSource + '\nthis.loadClaimsForDetail = loadClaimsForDetail;', sandbox);
  return { state, requests, repaints, load: sandbox.loadClaimsForDetail };
}

function openEntity(h, id) {
  h.state.detailRelationId = null;
  h.state.detailEntityId = id;
  h.load();
}

const flush = () => new Promise(resolve => setImmediate(resolve));

(async () => {
  // 1) A pending request for A must not block a later-opened subject B.
  {
    const h = harness();
    openEntity(h, 'personA');
    assert.equal(h.requests.length, 1, 'A should start one request');
    assert.equal(h.requests[0].subjectId, 'personA');
    assert.equal(h.state.claimsBySubject.personA.status, 'loading');

    openEntity(h, 'personB');
    assert.equal(h.requests.length, 2, 'B must start its own request even while A is pending');
    assert.equal(h.requests[1].subjectId, 'personB');
    assert.equal(h.state.claimsBySubject.personB.status, 'loading');
    assert.equal(h.state.claimsBySubject.personA.status, 'loading', 'A stays in flight independently');
  }

  // 2) A late success from A populates the shared claim cache but must not
  //    repaint or mark B as loaded while B is still the active detail.
  {
    const h = harness();
    openEntity(h, 'personA');
    const aReq = h.requests[0];
    openEntity(h, 'personB');
    const repaintsBefore = h.repaints.length;

    aReq.resolve([{ id: 'claimA', subject: 'personA' }]);
    await flush();
    assert.equal(h.state.claimsById.claimA.subject, 'personA', 'A claims still cached');
    assert.equal(h.state.claimsBySubject.personA.status, 'loaded');
    assert.equal(h.state.claimsBySubject.personB.status, 'loading', 'B status untouched by A success');
    assert.equal(h.repaints.length, repaintsBefore, 'A late success must not repaint the active B detail');
  }

  // 3) A late rejection from A must not poison B's status or error.
  {
    const h = harness();
    openEntity(h, 'personA');
    const aReq = h.requests[0];
    openEntity(h, 'personB');
    aReq.reject(new Error('A failed'));
    await flush();
    assert.equal(h.state.claimsBySubject.personA.status, 'failed');
    assert.equal(h.state.claimsBySubject.personB.status, 'loading', 'B untouched by A rejection');
    assert.equal(h.state.claimsBySubject.personB.error, '');
  }

  // 4) B's own response still repaints B and marks B loaded.
  {
    const h = harness();
    openEntity(h, 'personA');
    openEntity(h, 'personB');
    const bReq = h.requests[1];
    const repaintsBefore = h.repaints.length;
    bReq.resolve([{ id: 'claimB', subject: 'personB' }]);
    await flush();
    assert.equal(h.state.claimsBySubject.personB.status, 'loaded');
    assert.equal(h.state.claimsById.claimB.subject, 'personB');
    assert.equal(h.repaints.length, repaintsBefore + 1, 'B response repaints exactly once');
    assert.equal(h.repaints[h.repaints.length - 1], 'personB', 'repaint is for the active subject');
  }

  // 5) Reopening a loaded subject does not issue a duplicate request.
  {
    const h = harness();
    openEntity(h, 'personA');
    h.requests[0].resolve([{ id: 'claimA' }]);
    await flush();
    openEntity(h, 'personA');
    assert.equal(h.requests.length, 1, 'loaded subject is not re-fetched');
  }

  // 6) The retry path only resets the active subject's record.
  {
    const h = harness();
    openEntity(h, 'personA');
    openEntity(h, 'personB');
    const bState = h.state.claimsBySubject.personB;
    bState.status = 'failed';
    bState.error = 'boom';
    // Mirror the retry handler: reset only the active subject, then reload.
    const subjectId = h.state.detailRelationId || h.state.detailEntityId;
    const load = subjectId && h.state.claimsBySubject[subjectId];
    if (load) { load.status = 'idle'; load.error = ''; load.promise = null; }
    assert.equal(h.state.claimsBySubject.personB.status, 'idle');
    assert.equal(h.state.claimsBySubject.personA.status, 'loading', 'other subject untouched by retry');
    h.load();
    assert.equal(h.requests.length, 3, 'retry issues a fresh request for B');
    assert.equal(h.requests[2].subjectId, 'personB');
  }

  // Structural guards: no global claimsPromise/claimsStatus fields remain, and
  // the retry handler resets only the active subject's per-subject record.
  assert.equal(/state\.claimsPromise|state\.claimsStatus|state\.claimsSubject|state\.claimsError/.test(source), false,
    'global claims state fields must be removed from app.js');
  assert.match(source, /subjectId && state\.claimsBySubject\[subjectId\]/,
    'retry handler must target the active subject only');

  console.log('OK: per-subject claims loading — no cross-detail block, no late repaint/poison, retry isolated');
})().catch(error => { console.error(error); process.exit(1); });
