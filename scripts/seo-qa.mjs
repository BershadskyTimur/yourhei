// SEO check of a running site, as Googlebot sees it (docs/SEO_QA_PLAYBOOK.md). Read-only: it only downloads public pages.
//   node scripts/seo-qa.mjs                         the live site (https://www.yourhei.com)
//   node scripts/seo-qa.mjs http://localhost:3210   a local "npm run build && npx next start -p 3210" before pushing
// Ends with exit code 1 when a check fails, so it can stop a release.
import { readFileSync } from 'node:fs';

const BASE = (process.argv[2] || 'https://www.yourhei.com').replace(/\/$/, '');
const UA = 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
let failed = 0;
const ok = (good, text) => {
  console.log(`${good ? 'OK  ' : 'FAIL'} ${text}`);
  if (!good) failed += 1;
};
const get = async (path, redirect = 'follow') => {
  const started = Date.now();
  const res = await fetch(path.startsWith('http') ? path : `${BASE}${path}`, { headers: { 'User-Agent': UA }, redirect });
  return { res, body: redirect === 'manual' ? '' : await res.text(), ms: Date.now() - started };
};
const robotsOf = (html) => /<meta name="robots" content="([^"]*)"/.exec(html)?.[1] ?? '';
const canonicalOf = (html) => /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1] ?? '';

// the lists of institutions kept out of search (the same files the site uses)
const listed = (file) => new Set(Object.entries(JSON.parse(readFileSync(file, 'utf8')).items).flatMap(([c, s]) => s.map((slug) => `${c}/${slug}`)));
const OUT = new Set([...listed('data/generated/index-gate.json'), ...listed('data/generated/k12-institutions.json'), ...listed('data/generated/thin-institutions.json')]);
const PROTECTED = new Set([...readFileSync('src/lib/seo/protected-slugs.ts', 'utf8').matchAll(/^\s+'([a-z0-9-]+)',$/gm)].map((m) => m[1]));

// 1. robots.txt and the sitemaps
const robots = await get('/robots.txt');
ok(robots.res.status === 200, `robots.txt answers ${robots.res.status}`);
ok([0, 1, 2].every((i) => robots.body.includes(`/sitemap/${i}.xml`)), 'robots.txt names /sitemap/0.xml, 1.xml and 2.xml');
// the group of all crawlers ("User-Agent: *") runs to the next blank line; it must not say "Disallow: /"
const everyone = /User-Agent:\s*\*\s*\n([\s\S]*?)(?:\n\s*\n|$)/i.exec(robots.body)?.[1] ?? '';
ok(everyone !== '' && !/^Disallow:\s*\/\s*$/im.test(everyone), 'robots.txt does not close the site for every crawler');
const index = await get('/sitemap.xml');
ok(index.res.status === 200 && (index.body.match(/<sitemap>/g) ?? []).length === 3, `/sitemap.xml answers ${index.res.status} with an index of 3 sitemaps`);

const urls = [];
for (const id of [0, 1, 2]) {
  const map = await get(`/sitemap/${id}.xml`);
  const locs = [...map.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  ok(map.res.status === 200 && locs.length > 0, `/sitemap/${id}.xml answers ${map.res.status}, ${locs.length} addresses`);
  const today = new Date().toISOString().slice(0, 10);
  const dates = [...map.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1].slice(0, 10));
  ok(dates.every((d) => d <= today && (id === 0 || d >= '2026-12-01')), `/sitemap/${id}.xml: ${dates.length} <lastmod>, none ahead of today and no load date for institutions`);
  urls.push(...locs);
}
ok(urls.length >= 1000 && urls.length <= 3500, `${urls.length} addresses in all (the strong core is about 1 500-3 500)`);
const paths = urls.map((u) => new URL(u).pathname);
ok(!paths.some((p) => /\/p\/\d+$/.test(p)), 'no list page 2+ (/p/2) in the sitemaps');
ok(!paths.some((p) => /\/(login|register|forgot-password|reset-password|profile|survey|matches|favorites|compare|cabinet|admin|shared)(\/|$)/.test(p)) && !urls.some((u) => u.includes('?')), 'no sign-in, private page or address with parameters');
const leaked = paths.map((p) => /^\/(?:ru|en)\/institutions\/([a-z]{2})\/([^/]+)$/.exec(p)).filter((m) => m && OUT.has(`${m[1]}/${m[2]}`) && !PROTECTED.has(m[2]));
ok(leaked.length === 0, `no school, vocational, Pty, unranked college or thin page in the sitemaps${leaked.length ? `: ${leaked.slice(0, 5).map((m) => m[0]).join(', ')}` : ''}`);

// 2. a sample of the sitemap pages: 200, no noindex, canonical on itself
const sample = [...new Set([...urls.slice(0, 10), ...urls.filter((_, i) => i % Math.max(1, Math.floor(urls.length / 20)) === 0)])].slice(0, 30);
let slow = 0;
for (const u of sample) {
  const target = u.replace(/^https?:\/\/[^/]+/, BASE);
  const page = await get(target);
  if (page.ms > 3000) slow += 1;
  const good = page.res.status === 200 && !robotsOf(page.body).includes('noindex') && canonicalOf(page.body).endsWith(new URL(u).pathname);
  ok(good, `${new URL(u).pathname}: ${page.res.status}, robots "${robotsOf(page.body)}", ${page.ms} ms`);
}
ok(slow === 0, `${sample.length - slow} of ${sample.length} sample pages answered within 3 s`);

// 3. pages that must stay closed or right
const closed = async (path, want) => {
  const page = await get(path);
  ok(page.res.status === 200 && robotsOf(page.body) === want, `${path}: ${page.res.status}, robots "${robotsOf(page.body)}" (want "${want}")`);
  return page;
};
const login = await closed('/ru/login?next=/institutions/us/harvard-university', 'noindex, nofollow');
ok(canonicalOf(login.body).endsWith('/ru/login'), 'sign-in canonical is /ru/login without parameters');
await closed('/ru/institutions/us/p/2', 'noindex, follow');
const k12 = [...listed('data/generated/k12-institutions.json')][0];
if (k12) await closed(`/en/institutions/${k12}`, 'noindex, follow');
const harvard = await get('/ru/institutions/us/harvard-university');
ok(!robotsOf(harvard.body).includes('noindex') && !/href="[^"]*\/login\?next=/.test(harvard.body), 'Harvard is open and has no <a href=".../login?next=..."> link');

// the hubs closed on 10.12.2026 (src/lib/seo/offered-pages.ts)
await closed('/ru/institutions/gb', 'noindex, follow');
await closed('/ru/study/gb', 'noindex, follow');
await closed('/ru/study/de/061-information-and-communication-technologies', 'noindex, follow');

// the other offered language is a plain link, and a page two levels deep shows its trail
const deep = await get('/ru/institutions/us/harvard-university');
ok(deep.body.includes('href="/en/institutions/us/harvard-university"'), 'a Russian page links to its English version');
ok(/<nav aria-label="[^"]*"[^>]*><ol/.test(deep.body), 'an institution page shows its breadcrumbs');

// 4. trust pages
const about = await get('/ru/about');
ok(about.body.includes('support@yourhei.com') && !about.body.includes('gmail.com'), '/ru/about shows support@yourhei.com and no gmail.com');
ok(about.body.includes('/authors/timur-bershadsky'), '/ru/about links to the author page');
const article = await get('/ru/blog/stipendium-hungaricum-how-to-apply');
ok(/"author":\{"@type":"Person"/.test(article.body), 'articles carry the author as a Person (JSON-LD)');

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
