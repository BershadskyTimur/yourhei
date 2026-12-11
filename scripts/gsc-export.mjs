// Reads Google Search Console through its API (read-only), with the service account key that lives OUTSIDE the project.
// Setup and how to revoke access: docs/seo/GSC_API_SETUP.md. Needs Node 20+, no packages.
//   node scripts/gsc-export.mjs sites                        which properties the robot can see (a quick access check)
//   node scripts/gsc-export.mjs perf [--days 90] [--out dir]  Performance report as CSV files (dates, queries, pages, countries, devices, page+query)
//   node scripts/gsc-export.mjs query --dims date,page [--days 90] [--out dir]   one table with any dimensions (for before/after comparisons)
//   node scripts/gsc-export.mjs inspect <url>... [--file urls.txt] [--out dir]   URL Inspection: is the page indexed, last crawl, canonical
//   node scripts/gsc-export.mjs sitemaps                     submitted sitemaps and their errors
// Settings (both optional): GOOGLE_APPLICATION_CREDENTIALS = path to the key file (default ~/.config/claude-seo/service_account.json),
//                           GSC_PROPERTY = property name (default sc-domain:yourhei.com).
// Exports contain private data: they go to docs/seo/gsc-api-<date>/ and are not committed to git.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { api, inspectUrl, SITE, sleep, toCsv } from './lib/gsc.mjs';

const today = new Date().toISOString().slice(0, 10);

const siteUrl = encodeURIComponent(SITE);

// ---- command line ----
const [cmd, ...rest] = process.argv.slice(2);
const flags = {}; const positional = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[++i]; else positional.push(rest[i]);
}
const outDir = flags.out || `docs/seo/gsc-api-${today}`;

if (cmd === 'sites') {
  const { siteEntry = [] } = await api('GET', 'https://www.googleapis.com/webmasters/v3/sites');
  if (siteEntry.length === 0) console.log('The robot sees no properties: add its address in Search Console -> Settings -> Users and permissions.');
  for (const s of siteEntry) console.log(`${s.siteUrl}  ${s.permissionLevel}`);
} else if (cmd === 'sitemaps') {
  const { sitemap = [] } = await api('GET', `https://www.googleapis.com/webmasters/v3/sites/${siteUrl}/sitemaps`);
  for (const s of sitemap) {
    const sent = (s.contents || []).map((c) => `${c.type}:${c.submitted}`).join(' ');
    console.log(`${s.path}  submitted ${s.lastSubmitted || '-'}  read ${s.lastDownloaded || '-'}  errors ${s.errors}  warnings ${s.warnings}  pending ${s.isPending}  ${sent}`);
  }
} else if (cmd === 'perf') {
  // Search Console counts days in Pacific time and finalises data with a lag of about 2 days.
  const days = Number(flags.days || 90);
  const end = new Date(Date.now() - 2 * 86400000); const start = new Date(end.getTime() - (days - 1) * 86400000);
  const range = { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10), type: 'web', dataState: 'final' };
  const maxRows = Number(flags.limit || 100000);
  mkdirSync(outDir, { recursive: true });
  const reports = { dates: ['date'], queries: ['query'], pages: ['page'], countries: ['country'], devices: ['device'], 'pages-queries': ['page', 'query'] };
  for (const [name, dimensions] of Object.entries(reports)) {
    const rows = [];
    for (let startRow = 0; rows.length < maxRows; startRow += 25000) {
      const { rows: part = [] } = await api('POST', `https://www.googleapis.com/webmasters/v3/sites/${siteUrl}/searchAnalytics/query`, { ...range, dimensions, rowLimit: 25000, startRow });
      rows.push(...part);
      if (part.length < 25000) break;
    }
    writeFileSync(join(outDir, `${name}.csv`), toCsv([...dimensions, 'clicks', 'impressions', 'ctr', 'position'], rows.map((r) => [...r.keys, r.clicks, r.impressions, r.ctr, r.position])));
    const clicks = rows.reduce((a, r) => a + r.clicks, 0); const imps = rows.reduce((a, r) => a + r.impressions, 0);
    console.log(`${name}: ${rows.length} rows (clicks in rows ${clicks}, impressions ${imps}) -> ${join(outDir, name + '.csv')}`);
  }
  console.log(`period ${range.startDate} .. ${range.endDate}. For true site totals use dates.csv: query and page rows leave out anonymised queries.`);
} else if (cmd === 'query') {
  // any combination of dimensions, one CSV, e.g. --dims date,page (page-by-day numbers for before/after comparisons)
  const dims = (flags.dims || '').split(',').filter(Boolean);
  if (dims.length === 0) throw new Error('give --dims, e.g. --dims date,page (allowed: date, query, page, country, device, searchAppearance)');
  const days = Number(flags.days || 90);
  const end = new Date(Date.now() - 2 * 86400000); const start = new Date(end.getTime() - (days - 1) * 86400000);
  const range = { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10), type: 'web', dataState: 'final' };
  mkdirSync(outDir, { recursive: true });
  const rows = [];
  for (let startRow = 0; rows.length < Number(flags.limit || 250000); startRow += 25000) {
    const { rows: part = [] } = await api('POST', `https://www.googleapis.com/webmasters/v3/sites/${siteUrl}/searchAnalytics/query`, { ...range, dimensions: dims, rowLimit: 25000, startRow });
    rows.push(...part);
    if (part.length < 25000) break;
  }
  const file = join(outDir, `${dims.join('-')}.csv`);
  writeFileSync(file, toCsv([...dims, 'clicks', 'impressions', 'ctr', 'position'], rows.map((r) => [...r.keys, r.clicks, r.impressions, r.ctr, r.position])));
  console.log(`${rows.length} rows, ${range.startDate} .. ${range.endDate} -> ${file}`);
} else if (cmd === 'inspect') {
  let urls = positional;
  if (flags.file) urls = [...urls, ...readFileSync(flags.file, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)];
  if (urls.length === 0) throw new Error('give addresses: node scripts/gsc-export.mjs inspect <url> [<url>...] [--file urls.txt]');
  mkdirSync(outDir, { recursive: true });
  const table = []; const raw = [];
  for (const url of urls) {
    const r = await inspectUrl(url);
    raw.push({ url, ...r });
    const i = r.indexStatusResult || {};
    table.push([url, i.verdict, i.coverageState, i.lastCrawlTime, i.googleCanonical, i.userCanonical, i.indexingState, i.pageFetchState, i.robotsTxtState, (i.referringUrls || []).length]);
    console.log(`${url}\n  ${i.verdict} | ${i.coverageState}\n  last crawl ${i.lastCrawlTime || '-'} | fetch ${i.pageFetchState} | indexing ${i.indexingState} | robots ${i.robotsTxtState}\n  Google canonical ${i.googleCanonical || '-'}\n  declared canonical ${i.userCanonical || '-'} | referring pages ${(i.referringUrls || []).length}`);
    await sleep(200); // the limit is 600 requests a minute and 2 000 a day per property
  }
  writeFileSync(join(outDir, `inspect-${today}.json`), JSON.stringify(raw, null, 2));
  writeFileSync(join(outDir, `inspect-${today}.csv`), toCsv(['url', 'verdict', 'coverageState', 'lastCrawlTime', 'googleCanonical', 'userCanonical', 'indexingState', 'pageFetchState', 'robotsTxtState', 'referringUrls'], table));
  console.log(`saved to ${outDir}`);
} else {
  console.log('usage: node scripts/gsc-export.mjs sites | sitemaps | perf [--days 90] [--out dir] | query --dims date,page [--days 90] [--out dir] | inspect <url>... [--file urls.txt] [--out dir]');
}
