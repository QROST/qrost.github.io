// Optional local rebuild of selected archive plates. Other sources and crops are in CREDITS.md.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
mkdirSync('tmp', {recursive: true});
const work = mkdtempSync('tmp/plates-');
function only(items) {
  if (items.length !== 1) throw new Error('Expected one local reference deck');
  return join('source', items[0]);
}
const pdf = only(readdirSync('source').filter(name => name.endsWith('.pdf')));
const png = only(readdirSync('source').filter(name => statSync(join('source',name)).isDirectory()));

// Only this reviewed page is reproduced in full. A renumbered deck needs another review.
const workflow = join(png, 'slide_9.png');
const reviewed = '8daa7d121fbc6ecdd2c99ea6d453b66782ba68b26ecf6487ead436a66c057a59';
if (createHash('sha256').update(readFileSync(workflow)).digest('hex') !== reviewed) {
  throw new Error('Review the full cAI page before updating its checksum');
}

function crop(file, name, filter, quality = 79) {
  const out = 'assets/img/works/' + name + '.webp';
  execFileSync('cwebp', ['-quiet', '-q', String(quality), '-m', '6', ...filter.map(String), file, '-o', out]);
  console.log(out, statSync(out).size);
}

// Embedded photographs preserve detail and avoid composited footers and titles.
for (const [page, plates] of [
  [1, ['studio-cover', 1470]],
  [11, ['facade-original', 1200]], [15, ['facade-stone', 1360]], [16, ['facade-carving', 1360]],
  [32, [['tower-source', 680], ['tower-relief', 780], ['tower-transfer', 1078]]],
  [44, ['cave-front', 1350]], [46, ['cave-shell', 1250]], [47, ['cave-side', 1250]],
  [60, [['aerial-paint', 960], ['aerial-source', 1100]]], [61, ['hall-room', 1460]],
  [70, ['scan-front', 1280]], [77, ['hall-middle', 1300]], [78, ['hall-last', 1300]],
  [115, ['timber-open', 820]]
]) {
  const prefix = join(work, String(page));
  execFileSync('pdfimages', ['-f',String(page),'-l',String(page),'-j',pdf,prefix]);
  const group = Array.isArray(plates[0]) ? plates : [plates];
  group.forEach(([name, width], i) => crop(prefix + '-00' + i + '.jpg', name, ['-resize',width,0]));
}

// Keep the three columns and return arrow readable at the original 1600 × 900.
crop(workflow, 'cai-workflow', ['-sharp_yuv'], 95);

// Remaining PNG references use reviewed rectangles only. Coordinates are x, y, w, h.
// The block studies exclude the app chrome, prompts, credits balance and client material.
for (const [page, name, x, y, w, h] of [
  [4,'brick',130,300,360,172], [4,'sprout',958,304,362,170],
  [28,'blocks-proposal',604,284,256,228],
  [28,'blocks-variation',870,330,128,126], [28,'blocks-curve',870,468,128,124]
]) {
  const file = join(png, 'slide_' + page + '.png');
  const size = execFileSync('ffprobe', ['-v','error','-show_entries','stream=width,height','-of','csv=p=0',file], {encoding:'utf8'});
  if (size.trim() !== '1600,900') throw new Error('Review crop coordinates before proceeding');
  crop(file, name, ['-crop',x,y,w,h], 87);
}
