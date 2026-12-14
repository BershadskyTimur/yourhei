// Diagnostic: ranked institutions whose page is closed as "thin" (no price, nothing free, no deadline) - what data each lacks.
//   node --env-file=.env.local scripts/diag-ranked-thin.mjs [country=gb]
// The owner can add verified fees for these and the pages open by themselves (isThinInstitution).
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const cc = (process.argv[2] ?? 'gb').toLowerCase();
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
const thin = JSON.parse(readFileSync('data/generated/thin-institutions.json', 'utf8')).items[cc] ?? [];
const ranked = JSON.parse(readFileSync('data/generated/ranked-institutions.json', 'utf8')).items.filter((i) => i.c === cc);
const today = new Date().toISOString().slice(0, 10);
console.log('| slug | thin | programCount | tuition | deadlines | best rank |\n|---|---|---|---|---|---|');
for (const r of ranked.sort((a, b) => a.best - b.best)) {
  const { data: inst } = await db.from('institutions').select('id').eq('country', cc.toUpperCase()).eq('slug', r.s).maybeSingle();
  if (!inst) { console.log(`| ${r.s} | - | not in database | | | ${r.best} |`); continue; }
  const { data: progs } = await db.from('programs').select('tuition, deadlines').eq('status', 'published').eq('institution_id', inst.id);
  const n = progs?.length ?? 0;
  const priced = (progs ?? []).filter((p) => Array.isArray(p.tuition) && p.tuition.length > 0).length;
  const dl = (progs ?? []).filter((p) => Array.isArray(p.deadlines) && p.deadlines.some((d) => (d?.date ?? '') >= today)).length;
  console.log(`| ${r.s} | ${thin.includes(r.s) ? 'yes' : 'no'} | ${n} | ${priced} | ${dl} | ${r.best} |`);
}
