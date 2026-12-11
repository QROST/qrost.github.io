#!/usr/bin/env node
'use strict';
/*
 * A <footer> is a page-level landmark. The milestone timeline renders 269
 * cards, so using <footer> inside each card produced 270 footer landmarks and
 * made screen readers announce every card as the end of the page. The card
 * foot must be a plain <div>; only the site-wide footer in index.html remains.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const start = app.indexOf('  function renderMilestoneCards(');
assert.notEqual(start, -1, 'renderMilestoneCards not found');
const end = app.indexOf('\n  function parsePolicyYm', start);
assert.notEqual(end, -1, 'renderMilestoneCards boundary not found');
const renderFn = app.slice(start, end);

assert.equal(/<\/?footer\b/.test(renderFn), false,
  'milestone card template must not use <footer> (a page-level landmark)');
assert.match(renderFn, /<div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-2">/,
  'card foot must be a plain div keeping the existing classes');

const siteFooters = (html.match(/<footer\b/g) || []).length;
assert.equal(siteFooters, 1, 'index.html must contain exactly one site-level <footer>');

console.log('OK: milestone card foot is a div; only one site-level footer landmark remains');
