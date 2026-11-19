// "Before / after" report on Search Console numbers: which page types, languages and countries lost impressions, and how many pages still show up.
// Needs the tables made by scripts/gsc-export.mjs:
//   node scripts/gsc-export.mjs query --dims date,page    --out docs/seo/gsc-api-<date>
//   node scripts/gsc-export.mjs query --dims date,country --out docs/seo/gsc-api-<date>
//   node scripts/gsc-drop-report.mjs docs/seo/gsc-api-<date> [--peak 2026-11-01,2026-11-09] [--after 2026-11-11,2026-11-17]
// Defaults compare the days before the drop of 10.11.2026 with the days after it. Numbers are per day.
import { readFileSync } from 'node:fs';
import { parseCsv } from './csv.mjs';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/gsc-drop-report.mjs <folder with date-page.csv> [--peak a,b] [--after a,b]');
const opt = (name, def) => { const i = process.argv.indexOf(`--${name}`); return (i > 0 ? process.argv[i + 1] : def).split(','); };
const PEAK = opt('peak', '2026-11-01,2026-11-09');
const AFTER = opt('after', '2026-11-11,2026-11-17');
const load = (n) => parseCsv(readFileSync(`${dir}/${n}.csv`, 'utf8')).map((r) => ({ ...r, clicks: +r.clicks, impressions: +r.impressions, position: +r.position }));
const inR = (d, [a, b]) => d >= a && d <= b;
const days = ([a, b]) => (new Date(b) - new Date(a)) / 86400000 + 1;
const pct = (a, b) => (a === 0 ? (b === 0 ? '0%' : 'new') : `${Math.round(((b - a) / a) * 100)}%`);
const f1 = (x) => String(Math.round(x * 10) / 10);

function classify(url) {
  const parts = new URL(url).pathname.split('/').filter(Boolean);
  let loc = 'none';
  if (parts[0] && /^[a-z]{2}$/.test(parts[0])) loc = parts.shift();
  let cls;
  if (!parts.length) cls = 'home';
  else if (parts[0] === 'institutions') cls = parts.length >= 3 ? 'institution' : parts.length === 2 ? 'country list' : 'institutions index';
  else cls = parts[0] + (parts.length > 1 ? '/page' : ' index');
  return { loc, cls, country: parts[0] === 'institutions' && parts.length >= 3 ? parts[1] : null };
}
const rows = load('date-page').map((r) => ({ ...r, ...classify(r.page) }));

function summarize(items, keyFn) {
  const g = new Map();
  for (const r of items) {
    const k = keyFn(r); if (k == null) continue;
    const e = g.get(k) || { peak: { imp: 0, clk: 0, pos: 0, pages: new Set() }, after: { imp: 0, clk: 0, pos: 0, pages: new Set() } };
    for (const [name, rng] of [['peak', PEAK], ['after', AFTER]]) {
      if (!inR(r.date, rng)) continue;
      e[name].imp += r.impressions; e[name].clk += r.clicks; e[name].pos += r.position * r.impressions; e[name].pages.add(r.page);
    }
    g.set(k, e);
  }
  return [...g.entries()].map(([k, e]) => ({
    k, impPeak: e.peak.imp / days(PEAK), impAfter: e.after.imp / days(AFTER), clkPeak: e.peak.clk, clkAfter: e.after.clk,
    posPeak: e.peak.imp ? e.peak.pos / e.peak.imp : 0, posAfter: e.after.imp ? e.after.pos / e.after.imp : 0, pagesPeak: e.peak.pages.size, pagesAfter: e.after.pages.size,
  })).sort((a, b) => b.impPeak - a.impPeak);
}
function print(title, list, limit = 15) {
  console.log(`\n== ${title}   (impressions per day: before ${PEAK.join('..')} vs after ${AFTER.join('..')}; clicks are period totals)`);
  console.log('group'.padEnd(26), 'imp/day before', 'after', 'change', '| clicks b/a', '| position b/a', '| pages with imp b/a');
  for (const s of list.slice(0, limit)) console.log(String(s.k).padEnd(26), f1(s.impPeak).padStart(14), f1(s.impAfter).padStart(6), pct(s.impPeak, s.impAfter).padStart(7), '|', `${s.clkPeak}/${s.clkAfter}`.padStart(10), '|', `${f1(s.posPeak)}/${f1(s.posAfter)}`.padStart(13), '|', `${s.pagesPeak}/${s.pagesAfter}`);
}
print('By page type', summarize(rows, (r) => r.cls));
print('Institution pages by country of the institution', summarize(rows, (r) => (r.cls === 'institution' ? r.country : null)), 12);
print('By language of the page', summarize(rows, (r) => r.loc), 8);

console.log('\n== Distinct pages with impressions per day');
const byDay = new Map();
for (const r of rows) {
  const e = byDay.get(r.date) || { all: new Set(), inst: new Set(), imp: 0 };
  e.all.add(r.page); if (r.cls === 'institution') e.inst.add(r.page); e.imp += r.impressions; byDay.set(r.date, e);
}
for (const [d, e] of [...byDay.entries()].sort().slice(-24)) console.log(d, 'pages', String(e.all.size).padStart(5), 'institution', String(e.inst.size).padStart(5), 'impressions', e.imp);

console.log('\n== Survival: of the pages that had impressions before, share that still has any after');
const before = new Map(); const later = new Set();
for (const r of rows) { if (inR(r.date, PEAK)) before.set(r.page, r.cls); if (inR(r.date, AFTER)) later.add(r.page); }
const surv = new Map();
for (const [p, cls] of before) { const s = surv.get(cls) || { n: 0, kept: 0 }; s.n++; if (later.has(p)) s.kept++; surv.set(cls, s); }
for (const [k, s] of [...surv.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 8)) console.log(k.padEnd(22), `${s.kept}/${s.n}`.padStart(10), `${Math.round((s.kept / s.n) * 100)}%`);
console.log('ALL'.padEnd(22), `${[...before.keys()].filter((p) => later.has(p)).length}/${before.size}`.padStart(10));

console.log('\n== Countries of searchers (impressions per day, before -> after)');
const cg = new Map();
for (const r of load('date-country')) { const e = cg.get(r.country) || { a: 0, b: 0 }; if (inR(r.date, PEAK)) e.a += r.impressions; if (inR(r.date, AFTER)) e.b += r.impressions; cg.set(r.country, e); }
for (const [c, e] of [...cg.entries()].sort((a, b) => b[1].a - a[1].a).slice(0, 10)) console.log(c.padEnd(5), f1(e.a / days(PEAK)).padStart(7), '->', f1(e.b / days(AFTER)).padStart(6), pct(e.a / days(PEAK), e.b / days(AFTER)));
