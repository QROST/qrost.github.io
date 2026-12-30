#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

import { stampHousingScripts } from './housing-scripts.mjs';

const checkOnly = process.argv.includes('--check');
const root = new URL('../', import.meta.url);
const cssURL = new URL('assets/css/tailwind-built.css', root);
const indexURL = new URL('index.html', root);
const cssVersion = createHash('sha256')
  .update(await readFile(cssURL))
  .digest('hex')
  .slice(0, 10);

const source = await readFile(indexURL, 'utf8');
let cssMatches = 0;
let stamped = source.replace(
  /(href="assets\/css\/tailwind-built\.css)(?:\?v=[^"]*)?(")/g,
  (_match, path, quote) => {
    cssMatches += 1;
    return `${path}?v=${cssVersion}${quote}`;
  },
);
stamped = stampHousingScripts(stamped);

if (cssMatches !== 1) throw new Error(`expected one Tailwind CSS reference, found ${cssMatches}`);
if (checkOnly && stamped !== source) throw new Error('CSS or local asset cache token is stale; run npm run build:css');
if (!checkOnly && stamped !== source) await writeFile(indexURL, stamped);

console.log(`PASS: tailwind-built.css=${cssVersion} scripts by file${checkOnly ? ' (checked)' : ' (stamped)'}`);
