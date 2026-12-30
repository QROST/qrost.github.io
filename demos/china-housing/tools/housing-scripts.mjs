// Both data-art pages load four Housing scripts directly. Fingerprint each
// actual file so an unrelated UI edit leaves the other pages' caches intact.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const shared = ['js/i18n.js', 'data/listings.js', 'data/enriched.js', 'data/hazards.js'];

export function stampHousingScripts(html, sibling = false) {
  const pattern = sibling
    ? /src="\.\.\/china-housing\/assets\/((?:js|data)\/[\w.-]+\.js)(?:\?v=[^"]*)?"/g
    : /src="assets\/((?:js|data)\/[\w.-]+\.js)(?:\?v=[^"]*)?"/g;
  const prefix = sibling ? '../china-housing/' : '';
  const seen = new Set();
  const output = html.replace(pattern, (_, name) => {
    if (seen.has(name)) throw new Error('Duplicate Housing script ' + name);
    seen.add(name);
    const bytes = readFileSync(new URL('assets/' + name, root));
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
    return 'src="' + prefix + 'assets/' + name + '?v=' + version + '"';
  });
  for (const name of shared) {
    if (!seen.has(name)) throw new Error('Missing Housing script ' + name);
  }
  if (!sibling && !seen.has('js/app.js')) throw new Error('Missing Housing app');
  return output;
}
