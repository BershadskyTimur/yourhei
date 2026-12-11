// Server speed and weight of one page of every kind: time to the first byte (twice: the first request may build the page,
// the second comes from the cache), HTML size decoded and compressed, and the cache headers. Only reads pages.
//   node scripts/measure-pages.mjs                          the live site
//   node scripts/measure-pages.mjs http://localhost:3002    a local production build
//   node scripts/measure-pages.mjs <origin> --out file.json
import { writeFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';

const args = process.argv.slice(2);
const origin = (args.find((a) => /^https?:/.test(a)) ?? 'https://www.yourhei.com').replace(/\/$/, '');
const outAt = args.indexOf('--out');
const out = outAt === -1 ? null : args[outAt + 1];

export const PAGES = [
  ['home', '/ru'],
  ['home-en', '/en'],
  ['catalog', '/ru/catalog'],
  ['countries', '/en/countries'],
  ['country-guide', '/ru/countries/de'],
  ['deadlines', '/ru/deadlines'],
  ['deadlines-country', '/ru/deadlines/de'],
  ['deadlines-month', '/en/deadlines/nl/2027-01'],
  ['study-country', '/ru/study/de'],
  ['study-field', '/en/study/nl/041-business-and-administration'],
  ['institutions-index', '/ru/institutions'],
  ['institution-list', '/en/institutions/de'],
  ['institution-big', '/ru/institutions/us/harvard-university'],
  ['institution-eu', '/en/institutions/nl/university-of-twente'],
  ['institution-de', '/ru/institutions/de/technical-university-of-munich'],
  ['article', '/ru/blog/stipendium-hungaricum-how-to-apply'],
  ['research', '/en/research/study-and-living-costs'],
  ['about', '/ru/about'],
  ['methodology', '/ru/methodology'],
];

function get(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const started = performance.now();
    const req = lib.get(url, { headers: { 'Accept-Encoding': 'br, gzip', 'User-Agent': 'Mozilla/5.0 (compatible; yourhei-measure)' } }, (res) => {
      const ttfb = performance.now() - started;
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks);
        const enc = res.headers['content-encoding'];
        const body = enc === 'br' ? brotliDecompressSync(raw) : enc === 'gzip' ? gunzipSync(raw) : raw;
        resolve({ status: res.statusCode, ttfb, total: performance.now() - started, wire: raw.length, html: body, headers: res.headers });
      });
    });
    req.on('error', reject);
    req.setTimeout(60000, () => req.destroy(new Error(`timeout: ${url}`)));
  });
}

const results = [];
console.log(`${origin}\n| page | status | TTFB 1st | TTFB 2nd | HTML KB | wire KB | RSC data KB | DOM tags | cache 1st→2nd |`);
console.log('|---|---|---|---|---|---|---|---|---|');
for (const [name, path] of PAGES) {
  const first = await get(origin + path);
  const second = await get(origin + path);
  const html = second.html.toString('utf8');
  const rsc = [...html.matchAll(/<script>self\.__next_f\.push\(([\s\S]*?)\)<\/script>/g)].reduce((a, m) => a + Buffer.byteLength(m[1]), 0);
  const tags = (html.replace(/<script[\s\S]*?<\/script>/g, '').match(/<[a-z]/g) ?? []).length;
  const cache = (r) => r.headers['x-nextjs-cache'] ?? r.headers['x-opennext-cache'] ?? r.headers['cf-cache-status'] ?? '-';
  const row = { name, path, status: second.status, ttfb1: Math.round(first.ttfb), ttfb2: Math.round(second.ttfb), htmlKb: Math.round(Buffer.byteLength(html) / 1024), wireKb: Math.round(second.wire / 1024), rscKb: Math.round(rsc / 1024), tags, cache1: cache(first), cache2: cache(second), cacheControl: second.headers['cache-control'] ?? null };
  results.push(row);
  console.log(`| ${path} | ${row.status} | ${row.ttfb1} ms | ${row.ttfb2} ms | ${row.htmlKb} | ${row.wireKb} | ${row.rscKb} | ${row.tags} | ${row.cache1}→${row.cache2} |`);
}
if (out) writeFileSync(out, JSON.stringify({ origin, at: new Date().toISOString(), results }, null, 1));
