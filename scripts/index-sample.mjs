// How much of the site Google has indexed, by kind of page. Takes a stable sample of the addresses in the sitemaps and asks
// URL Inspection about each one (read-only; quota 2 000 a day, this uses about 300). Run once a week by hand:
//   node scripts/index-sample.mjs                      sample of about 300 addresses
//   node scripts/index-sample.mjs --size 150           a smaller sample
//   node scripts/index-sample.mjs --urls list.txt      exactly these addresses
//   node scripts/index-sample.mjs --dry                only show the sample, no inspection
// Writes seo-data/index-sample/<date>.csv (one line per address) and adds the share per kind to seo-data/index-sample/summary.csv.
// seo-data/ is not in git: the answers are private data. If the run stops half way, run it again: addresses already asked today
// are not asked again. How to read the result: docs/seo/MONITORING.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inspectUrl, sleep, toCsv } from './lib/gsc.mjs';
import { isIndexedState, pageTypeOf, sampleByType } from '../src/lib/seo/url-type.ts';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const site = flag('site', 'https://www.yourhei.com').replace(/\/$/, '');
const size = Number(flag('size', 300));
const outDir = flag('out', 'seo-data/index-sample');
const date = new Date().toISOString().slice(0, 10);
const CONCURRENCY = 4;

const text = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'yourhei-index-sample' } });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
};
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&'));

async function sitemapUrls() {
  const index = locs(await text(`${site}/sitemap.xml`));
  const all = [];
  for (const sitemap of index) all.push(...locs(await text(sitemap.replace(/^https?:\/\/[^/]+/, site))));
  return [...new Set(all)];
}

const urlsFile = flag('urls');
const all = urlsFile ? readFileSync(urlsFile, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : await sitemapUrls();
const sample = urlsFile ? all : sampleByType(all, size);
console.log(`${all.length} addresses, ${sample.length} sampled`);
if (args.includes('--dry')) {
  for (const url of sample) console.log(url);
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
const file = join(outDir, `${date}.csv`);
const HEAD = ['url', 'type', 'locale', 'indexed', 'coverageState', 'verdict', 'lastCrawlTime', 'googleCanonical', 'userCanonical', 'referringUrls'];
const jsonFile = join(outDir, `${date}.json`);
const done = existsSync(jsonFile) ? JSON.parse(readFileSync(jsonFile, 'utf8')) : {};

const rowOf = (url) => {
  const r = done[url];
  const i = r?.indexStatusResult ?? {};
  const { type, locale } = pageTypeOf(url);
  return [url, type, locale, isIndexedState(i.coverageState) ? 1 : 0, i.coverageState, i.verdict, i.lastCrawlTime, i.googleCanonical, i.userCanonical, (i.referringUrls ?? []).length];
};
const save = () => {
  writeFileSync(jsonFile, JSON.stringify(done, null, 1));
  writeFileSync(file, toCsv(HEAD, sample.filter((u) => done[u]).map(rowOf)));
};

const queue = sample.filter((url) => !done[url]);
console.log(`${sample.length - queue.length} already asked today, ${queue.length} to ask`);
let failed = 0;
let asked = 0;
async function worker() {
  for (let url = queue.shift(); url; url = queue.shift()) {
    try {
      done[url] = await inspectUrl(url);
    } catch (e) {
      failed++;
      console.error(`${url}: ${e.message}`);
      if (/quota|429/i.test(e.message)) queue.length = 0; // out of quota: stop, keep what we have
    }
    if (++asked % 25 === 0) {
      save();
      console.log(`${asked} asked`);
    }
    await sleep(150);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
save();

// ---- share per kind of page, with the change since the last run ----
const rows = sample.filter((u) => done[u]).map(rowOf);
const groups = new Map();
for (const r of rows) {
  const key = r[1] === 'institution' ? `institution (${r[2]})` : r[1];
  const g = groups.get(key) ?? { sampled: 0, indexed: 0, states: {} };
  g.sampled++;
  g.indexed += r[3];
  g.states[r[4]] = (g.states[r[4]] ?? 0) + 1;
  groups.set(key, g);
}
const summaryFile = join(outDir, 'summary.csv');
const SUMMARY_HEAD = ['date', 'type', 'sampled', 'indexed', 'share'];
const old = existsSync(summaryFile) ? readFileSync(summaryFile, 'utf8').trim().split('\n').slice(1).map((l) => l.split(',')) : [];
const earlier = old.filter((l) => l[0] < date);
const last = (type) => earlier.filter((l) => l[1] === type).at(-1);
const total = { sampled: rows.length, indexed: rows.reduce((a, r) => a + r[3], 0) };
const lines = [...[...groups].sort(([a], [b]) => a.localeCompare(b)), ['all', total]].map(([type, g]) => [date, type, g.sampled, g.indexed, (g.indexed / Math.max(1, g.sampled)).toFixed(3)]);
writeFileSync(summaryFile, toCsv(SUMMARY_HEAD, [...old.filter((l) => l[0] !== date), ...lines]));

console.log(`\n| kind of page | sampled | indexed | share | before |`);
console.log('|---|---|---|---|---|');
for (const [, type, sampled, indexed, share] of lines) {
  const before = last(type);
  console.log(`| ${type} | ${sampled} | ${indexed} | ${Math.round(share * 100)}% | ${before ? `${Math.round(Number(before[4]) * 100)}% (${before[0]})` : '—'} |`);
}
const states = {};
for (const r of rows) states[r[4]] = (states[r[4]] ?? 0) + 1;
console.log('\nStates:', Object.entries(states).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s}: ${n}`).join('; '));
console.log(`saved to ${file} and ${summaryFile}${failed ? `; ${failed} addresses failed` : ''}`);
