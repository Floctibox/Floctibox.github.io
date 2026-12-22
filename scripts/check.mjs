import { readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), dist = path.join(root, 'dist');
const files = { 'index.html': 'en', 'fr/index.html': 'fr', 'night-protocol/index.html': 'en', 'fr/night-protocol/index.html': 'fr' };
const idsOf = html => [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const load = file => readFile(path.join(dist, file), 'utf8');
let checked = 0;
for (const [file, lang] of Object.entries(files)) {
  const html = await load(file), ids = idsOf(html);
  assert.equal(new Set(ids).size, ids.length, `${file}: unique IDs`);
  assert(html.includes(`<html lang="${lang}"`), `${file}: language`);
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, `${file}: one h1`);
  assert(!/undefined|NaN|\[object/.test(html), `${file}: missing value`);
  for (const code of ['en', 'fr', 'x-default']) assert(html.includes(`hreflang="${code}"`));
  for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(link)) continue;
    const [target, hash] = link.split('#');
    let full = path.resolve(dist, path.dirname(file), target || path.basename(file));
    assert(full.startsWith(dist), `${file}: ${link} leaves dist`);
    if ((await stat(full)).isDirectory()) full = path.join(full, 'index.html');
    await stat(full);
    if (hash) assert(idsOf(await readFile(full, 'utf8')).includes(hash), `${file}: missing anchor ${link}`);
    checked++;
  }
}
const home = await load('index.html');
assert(home.indexOf('id="ocr"') < home.indexOf('id="night"') && home.indexOf('id="night"') < home.indexOf('id="sky"') && home.indexOf('id="sky"') < home.indexOf('id="next"'), 'Project order');
const [en, fr] = await Promise.all(['en', 'fr'].map(async l => JSON.parse(await readFile(path.join(root, `content/${l}.json`), 'utf8'))));
const shape = v => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v;
assert.deepEqual(shape(en), shape(fr), 'Translation structures match');
for (const file of ['robots.txt', 'sitemap.xml', '.nojekyll']) await stat(path.join(dist, file));
console.log(`PASS: ${Object.keys(files).length} pages, ${checked} internal links and anchors, matching translations.`);
