// Lighthouse on a few typical pages, mobile profile, one line per page. Run before and after a release and compare:
//   node scripts/lighthouse.mjs                         the live site
//   node scripts/lighthouse.mjs http://localhost:3000   a local production build
// Needs Google Chrome. The first run downloads Lighthouse through npx. Writes seo-data/lighthouse/<date>.json.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const site = (process.argv[2] ?? 'https://www.yourhei.com').replace(/\/$/, '');
const PAGES = ['/ru', '/ru/institutions/us/harvard-university', '/en/institutions/cz/charles-university', '/ru/study/de', '/ru/countries', '/ru/deadlines', '/ru/blog'];
const out = join(tmpdir(), 'yourhei-lighthouse.json');
const results = [];

console.log('| page | speed score | FCP s | LCP s | TBT ms | CLS | KB |');
console.log('|---|---|---|---|---|---|---|');
for (const page of PAGES) {
  try {
    rmSync(out, { force: true });
    try {
      const args = [`${site}${page}`, '--only-categories=performance', '--output=json', `--output-path=${out}`, '--chrome-flags=--headless=new', '--quiet'];
      const options = { stdio: 'ignore', timeout: 240_000 };
      // LIGHTHOUSE_CLI = path to an already installed lighthouse/cli/index.js (then nothing is downloaded)
      if (process.env.LIGHTHOUSE_CLI) execFileSync(process.execPath, [process.env.LIGHTHOUSE_CLI, ...args], options);
      else execFileSync('npx', ['--yes', 'lighthouse@13', ...args], { ...options, shell: process.platform === 'win32' });
    } catch {
      // on Windows Lighthouse may fail while deleting its temporary folder, after the report is already written
    }
    const r = JSON.parse(readFileSync(out, 'utf8'));
    const v = (id) => r.audits[id]?.numericValue ?? null;
    const row = {
      page,
      score: Math.round(r.categories.performance.score * 100),
      fcp: +(v('first-contentful-paint') / 1000).toFixed(1),
      lcp: +(v('largest-contentful-paint') / 1000).toFixed(1),
      tbt: Math.round(v('total-blocking-time')),
      cls: +v('cumulative-layout-shift').toFixed(3),
      kb: Math.round(v('total-byte-weight') / 1024),
    };
    results.push(row);
    console.log(`| ${page} | ${row.score} | ${row.fcp} | ${row.lcp} | ${row.tbt} | ${row.cls} | ${row.kb} |`);
  } catch (e) {
    console.log(`| ${page} | failed: ${e.message.slice(0, 80)} | | | | | |`);
  }
}
mkdirSync('seo-data/lighthouse', { recursive: true });
writeFileSync(`seo-data/lighthouse/${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ site, results }, null, 1));
