import { readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
let checked = 0;
for (const locale of ['en', 'fr']) {
 const file = locale === 'en' ? 'index.html' : 'fr/index.html';
 const html = await readFile(path.join(dist, file), 'utf8');
 const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(new Set(ids).size, ids.length, `${locale}: unique IDs`);
 assert(html.includes(`<html lang="${locale}">`));
 assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
 assert(html.indexOf('id="ocr"') < html.indexOf('id="night"'));
 assert(html.indexOf('id="night"') < html.indexOf('id="sky"'));
 assert(!html.includes('undefined') && !html.includes('href="#"'));
 assert(html.includes('hreflang="x-default"'));
 for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^(https?:|mailto:|data:)/.test(href)) continue;
  if (href.startsWith('#')) { assert(ids.includes(href.slice(1)), `Missing anchor ${href}`); }
  else {
   const target = path.resolve(dist, path.dirname(file), href);
   assert(target.startsWith(dist), 'Local resource must stay inside dist');
   const info = await stat(target);
   if (info.isDirectory()) await stat(path.join(target,'index.html'));
  }
  checked++;
 }
 const content = JSON.parse(await readFile(path.join(root, 'content', `${locale}.json`), 'utf8'));
 assert(content.projects.length >= 3);
 assert.equal(content.nav.length, 5);
}
const en = JSON.parse(await readFile(path.join(root, 'content/en.json'), 'utf8'));
const fr = JSON.parse(await readFile(path.join(root, 'content/fr.json'), 'utf8'));
function shape(value) { if (Array.isArray(value)) return value.map(shape); if(value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,shape(v)])); return typeof value; }
assert.deepEqual(shape(en),shape(fr), 'Translation structures match');
for (const file of ['robots.txt','sitemap.xml','.nojekyll']) await stat(path.join(dist,file));
console.log(`PASS: both locales, semantic headings, project order, translation parity, ${checked} internal links/resources, SEO files.`);
