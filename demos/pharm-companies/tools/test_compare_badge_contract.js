#!/usr/bin/env node
'use strict';
/*
 * Regression for the compare badge: i18n applies textContent to every
 * [data-i18n] node. If data-i18n sits on the button that also owns #compare-badge,
 * translation deletes the badge and toggleCompare() throws on a null node.
 * The badge must live on its own node, sibling to a translatable label.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'assets/js/i18n.js'), 'utf8');
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');

// 1) The compare button must not itself carry data-i18n (textContent would drop the badge).
const buttonMatch = html.match(/<button[^>]*id="compare-btn"[^>]*>/);
assert.ok(buttonMatch, 'compare button not found');
const openTag = buttonMatch[0];
assert.equal(/data-i18n/.test(openTag), false,
  'compare button opening tag must not carry data-i18n; it owns the #compare-badge child');
assert.match(html, /id="compare-btn"[^>]*>\s*<span[^>]*data-i18n="navCompare"/,
  'navCompare must live on a dedicated label span directly inside the button');
assert.match(html, /data-i18n="navCompare"[^>]*>对比<\/span>\s*<span id="compare-badge"/,
  'compare badge must be a sibling span after the translatable label');

// 2) Translation writes textContent to [data-i18n] nodes; confirm the mechanism.
assert.match(i18n, /querySelectorAll\('\[data-i18n\]'\)[\s\S]{0,160}\.textContent = v/,
  'i18n still writes textContent to data-i18n nodes (the reason isolation matters)');

// 3) Runtime compare state reads the badge by id and must keep working after language switch.
assert.match(app, /function toggleCompare[\s\S]{0,220}\$\('compare-badge'\)/,
  'toggleCompare still resolves the badge by id');
assert.match(app, /compare-clear[\s\S]{0,240}\$\('compare-badge'\)/,
  'compare-clear still resolves the badge by id');

console.log('OK: compare badge isolated from translation label; toggle/clear keep a live badge node');
