// Builds data/generated/k12-institutions.json: the schools for children (type "school": in the database these are the Australian
// CRICOS schools, K-12) that have published programmes and teach nothing at university level. Their pages carry noindex and the
// sitemap leaves them out (src/lib/seo/institution-index.ts). A school with a place in a world ranking would stay in (none has one).
//   node --env-file=.env.local scripts/build-k12.mjs
// Reads with the publishable key (public data); about 20 KB from the database.
import { readFileSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are needed (.env.local)');
const db = createClient(url, key, { auth: { persistSession: false } });

// the levels that make a school more than a school (the same list as HIGHER_LEVELS in src/lib/seo/institution-index.ts)
const HIGHER = ['bachelor', 'master', 'phd'];

// institutions with published programmes, as the sitemap has them: "country/slug"
const { data: points, error: e1 } = await db.rpc('sitemap_points');
if (e1) throw e1;
const withPrograms = new Set(points.map(([s, c]) => `${c.toLowerCase()}/${s}`));

const { data: schools, error: e2 } = await db.from('institutions').select('id, slug, country').eq('status', 'published').eq('type', 'school');
if (e2) throw e2;

// schools that also have a university-level programme stay out of the list
// (asked in small batches: one query over all programmes of the database is cut off by the time limit of the publishable key)
const hasHigher = new Set();
for (let i = 0; i < schools.length; i += 40) {
  const { data: higher, error: e3 } = await db.from('programs').select('institution_id').eq('status', 'published').in('level', HIGHER).in('institution_id', schools.slice(i, i + 40).map((s) => s.id));
  if (e3) throw e3;
  for (const r of higher) hasHigher.add(r.institution_id);
}

// a ranked institution stays in whatever its type
const ranked = new Set(JSON.parse(readFileSync('data/generated/ranked-institutions.json', 'utf8')).items.map((i) => `${i.c}/${i.s}`));

const items = {};
let count = 0;
for (const s of schools) {
  const id = `${s.country.toLowerCase()}/${s.slug}`;
  if (!withPrograms.has(id) || hasHigher.has(s.id) || ranked.has(id)) continue;
  (items[s.country.toLowerCase()] ??= []).push(s.slug);
  count += 1;
}
for (const list of Object.values(items)) list.sort();

const file = {
  generated: new Date().toISOString().slice(0, 10),
  count,
  rule: 'Published institutions of type "school" with published programmes, none of them at bachelor, master or PhD level, and no place in a world ranking. Their pages carry noindex (src/lib/seo/institution-index.ts, isIndexableInstitution) and are left out of the sitemap. Regenerate with scripts/build-k12.mjs after loading data.',
  items,
};
writeFileSync('data/generated/k12-institutions.json', `${JSON.stringify(file, null, 1)}\n`);
console.log(`${count} schools`, Object.fromEntries(Object.entries(items).map(([c, l]) => [c, l.length])));
