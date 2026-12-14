// Finds Russian (Cyrillic) text in the English ('en') keys of institutions and programmes, with the public key (read only).
//   node --env-file=.env.local scripts/audit-en-cyrillic.mjs
// The fix for the database is scripts/sql/fix-en-cyrillic.sql (run in the Supabase SQL Editor). The site ignores such values anyway.
import { createClient } from '@supabase/supabase-js';

const CYR = /[А-Яа-яЁё]/;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
const hits = { 'institutions.names': [], 'institutions.city': [] };
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from('institutions').select('slug, country, names, city').eq('status', 'published').order('id').range(from, from + 999);
  if (error) throw error;
  for (const i of data) {
    if (CYR.test(i.names?.en ?? '')) hits['institutions.names'].push(`${i.country}/${i.slug}: ${i.names.en}`);
    if (CYR.test(i.city?.en ?? '')) hits['institutions.city'].push(`${i.country}/${i.slug}: ${i.city.en}`);
  }
  if (data.length < 1000) break;
}
for (const [k, list] of Object.entries(hits)) {
  console.log(`${k}: ${list.length}`);
  for (const l of list.slice(0, 40)) console.log('  ', l);
}
