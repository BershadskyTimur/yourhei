// Builds the "items" of data/generated/index-gate.json: the institutions closed by the low-value rule of 01.12.2026
// (lowValueReason in src/lib/seo/index-gate.ts, read here directly so that the rule is written once). Their pages carry
// "noindex, follow" and the sitemap leaves them out (src/lib/seo/institution-index.ts). The "studyFields" part of the file is
// written by scripts/sql/study-fields.sql (see there); this script keeps it as it is.
//   node --env-file=.env.local scripts/build-index-gate.mjs
// Run after build-ranked.mjs, build-k12.mjs and thin-institutions.sql (it uses their files). Reads with the publishable key
// (public data): the list of institutions (about 600 KB), the deadlines of the colleges and, for each unranked US or Australian
// university, only the number of its programmes (a count without rows).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { MIN_PROGRAMMES, STRICT_COUNTRIES, lowValueReason } from '../src/lib/seo/index-gate.ts';
import { isProtectedSlug } from '../src/lib/seo/protected-slugs.ts';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are needed (.env.local)');
const db = createClient(url, key, { auth: { persistSession: false } });

const listed = (file) => new Set(Object.entries(JSON.parse(readFileSync(file, 'utf8')).items).flatMap(([c, slugs]) => slugs.map((s) => `${c.toLowerCase()}/${s}`)));
const thin = listed('data/generated/thin-institutions.json');
const ranked = new Set(JSON.parse(readFileSync('data/generated/ranked-institutions.json', 'utf8')).items.map((i) => `${i.c}/${i.s}`));

// institutions with published programmes, as the sitemap has them: [slug, country]
const { data: points, error: e1 } = await db.rpc('sitemap_points');
if (e1) throw e1;
const withPrograms = new Set(points.map(([s, c]) => `${c.toLowerCase()}/${s}`));

// every published institution, a thousand at a time (the most one answer gives)
const institutions = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from('institutions').select('id, slug, country, type, en:names->>en, original:names->>original').eq('status', 'published').order('id').range(from, from + 999);
  if (error) throw error;
  institutions.push(...data);
  if (data.length < 1000) break;
}
const candidates = institutions.filter((i) => withPrograms.has(`${i.country.toLowerCase()}/${i.slug}`) && !isProtectedSlug(i.slug));
const id = (i) => `${i.country.toLowerCase()}/${i.slug}`;

// colleges with an application date from today on (the same test as the page: a dated intake, the date not passed)
const today = new Date().toISOString().slice(0, 10);
const withDeadline = new Set();
const colleges = candidates.filter((i) => i.type === 'college' && !ranked.has(id(i)));
for (let k = 0; k < colleges.length; k += 40) {
  const { data, error } = await db.from('programs').select('institution_id, deadlines').eq('status', 'published').not('deadlines', 'is', null).not('deadlines', 'eq', '[]').in('institution_id', colleges.slice(k, k + 40).map((i) => i.id));
  if (error) throw error;
  for (const r of data) if (Array.isArray(r.deadlines) && r.deadlines.some((d) => d && d.intake && (d.date ?? '') >= today)) withDeadline.add(r.institution_id);
}

// the number of programmes (and whether any has tuition) of each unranked US or Australian university that is not thin
const programCount = new Map();
const withPrice = new Set();
const strict = candidates.filter((i) => i.type === 'university' && STRICT_COUNTRIES.includes(i.country.toUpperCase()) && !ranked.has(id(i)) && !thin.has(id(i)));
for (let k = 0; k < strict.length; k += 10) {
  await Promise.all(
    strict.slice(k, k + 10).map(async (i) => {
      const [all, priced] = await Promise.all([
        db.from('programs').select('id', { count: 'exact', head: true }).eq('status', 'published').eq('institution_id', i.id),
        db.from('programs').select('id', { count: 'exact', head: true }).eq('status', 'published').eq('institution_id', i.id).not('tuition', 'is', null).not('tuition', 'eq', '[]'),
      ]);
      if (all.error) throw all.error;
      if (priced.error) throw priced.error;
      programCount.set(i.id, all.count ?? 0);
      if ((priced.count ?? 0) > 0) withPrice.add(i.id);
    }),
  );
}

const items = {};
const reasons = {};
let count = 0;
for (const i of candidates) {
  const reason = lowValueReason({
    country: i.country,
    type: i.type,
    nameEn: i.en ?? i.original,
    programCount: programCount.get(i.id) ?? 0,
    hasPrice: STRICT_COUNTRIES.includes(i.country.toUpperCase()) && i.type === 'university' && !ranked.has(id(i)) ? withPrice.has(i.id) : !thin.has(id(i)),
    hasDeadline: withDeadline.has(i.id),
    ranked: ranked.has(id(i)),
  });
  if (!reason) continue;
  (items[i.country.toLowerCase()] ??= []).push(i.slug);
  reasons[reason] = (reasons[reason] ?? 0) + 1;
  count += 1;
}
for (const list of Object.values(items)) list.sort();

const old = existsSync('data/generated/index-gate.json') ? JSON.parse(readFileSync('data/generated/index-gate.json', 'utf8')) : {};
const file = {
  generated: today,
  count,
  minProgrammes: MIN_PROGRAMMES,
  reasons,
  rule: 'Published institutions with programmes closed by lowValueReason (src/lib/seo/index-gate.ts): institutions in US territories (PR, GU, MP, AS, VI) and research-only institutes (Max Planck and similar), unranked schools, vocational and language schools and foundation providers, "Pty" colleges, unranked colleges without an upcoming deadline, unranked US and Australian universities without a price and enough programmes. Protected slugs are never listed. Their pages carry noindex, follow and are left out of the sitemap. Regenerate with scripts/build-index-gate.mjs after loading data.',
  studyFieldMin: old.studyFieldMin ?? 10,
  studyFields: old.studyFields ?? [],
  items,
};
writeFileSync('data/generated/index-gate.json', `${JSON.stringify(file, null, 1)}\n`);
console.log(`${count} institutions closed`, reasons, Object.fromEntries(Object.entries(items).map(([c, l]) => [c, l.length])));
