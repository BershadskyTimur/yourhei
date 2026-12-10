// Visits every address of the sitemaps once after a release, so that Googlebot and the first visitor get a page that is already
// built (a release empties the page cache). It only downloads public pages. Each first visit reads the database: see the cost in
// PROGRESS.md before running it on the whole site.
//   node scripts/warm-cache.mjs                                the live site
//   node scripts/warm-cache.mjs http://localhost:3210 --limit 20
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const BASE = (args.find((a) => a.startsWith('http')) ?? 'https://www.yourhei.com').replace(/\/$/, '');
const limit = option('--limit', Infinity);
const parallel = option('--parallel', 2);
const headers = { 'User-Agent': 'yourhei-warm-cache' };

const paths = [];
for (const id of [0, 1, 2]) {
  const map = await fetch(`${BASE}/sitemap/${id}.xml`, { headers });
  if (!map.ok) throw new Error(`/sitemap/${id}.xml answers ${map.status}`);
  paths.push(...[...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
}
const queue = paths.slice(0, limit);
console.log(`${queue.length} of ${paths.length} addresses, ${parallel} at a time`);

const times = [];
const failed = [];
let next = 0;
await Promise.all(
  Array.from({ length: parallel }, async () => {
    while (next < queue.length) {
      const path = queue[next++];
      const started = performance.now();
      try {
        const res = await fetch(`${BASE}${path}`, { headers });
        times.push(performance.now() - started); // the time to the first byte
        await res.arrayBuffer();
        if (!res.ok) failed.push(`${res.status} ${path}`);
      } catch (e) {
        failed.push(`${e.message} ${path}`);
      }
      if (times.length % 200 === 0) console.log(`  ${times.length} done`);
    }
  }),
);

times.sort((a, b) => a - b);
const at = (share) => Math.round(times[Math.min(times.length - 1, Math.floor(times.length * share))] ?? 0);
console.log(`first byte: half within ${at(0.5)} ms, 9 of 10 within ${at(0.9)} ms, slower than 500 ms: ${times.filter((t) => t > 500).length}`);
console.log(failed.length ? `${failed.length} failed:\n${failed.slice(0, 20).join('\n')}` : 'all answered 200');
process.exit(failed.length ? 1 : 0);
