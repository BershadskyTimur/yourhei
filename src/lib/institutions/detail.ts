import { createClient } from '@supabase/supabase-js';
import { publicReadOptions } from '@/lib/supabase/read-options';
import { safeHttpUrl } from '../safe-url';
import { getMapInstitutions } from './get';
import { withoutBorrowedGraduatePrice } from './plain-programs';
import { arr, num, oneOf, rec, str, texts, toProgramDetail, type ProgramDetail, type Row } from './program-detail';
import { uniquePrograms } from './program-list';
import { isInstitutionType, type InstitutionType, type LocalizedText } from './types';

export type { Money, ProgramDetail, TuitionLine } from './program-detail';

// The full card of one institution (server side): base data, published programmes, rankings, scholarships.
// Programmes and scholarships are read through the public key, so the database only returns published rows.

export interface InstitutionDetail {
  id: string | null;
  slug: string;
  type: InstitutionType;
  country: string;
  city: LocalizedText;
  names: LocalizedText;
  website: string | null;
  foundedYear: number | null;
  /** the Wikidata item ("Q49112") from external_ids: lets search engines tie the page to the one real institution */
  wikidataId: string | null;
  ownership: 'public' | 'private' | null;
  dormitory: boolean | null;
  features: string[];
  description: LocalizedText;
  verifiedAt: string | null;
  /** published programmes, copies that look the same kept once (program-list.ts) */
  programs: ProgramDetail[];
  /** programme rows with the copies: the index rule counts these, like the lists worked out in the database */
  programRows: number;
  rankings: { name: string; year: number; position: string; sourceUrl: string | null }[];
  scholarships: { names: LocalizedText; covers: string | null; url: string | null }[];
  /** published student reviews (newest first, at most 20) and the average of all published ones */
  reviews: { rating: number; relation: string; body: string; createdAt: string | null }[];
  reviewSummary: { count: number; rating: number } | null;
}

const COLUMNS = `id, slug, type, country, city, names, website, external_ids, ownership, founded_year, dormitory, features, description, verified_at, status,
  programs (id, names, level, isced_f, languages, duration_years, intakes, tuition, free, requirements, deadlines, application_fee, application_url, academic_year, status),
  rankings (name, year, position, scope, source_url),
  scholarships (names, covers, url, status)`;

/** "Q49112" or null: anything else in the column is ignored. */
export function wikidataIdOf(v: unknown): string | null {
  return typeof v === 'string' && /^Q[1-9]\d{0,12}$/.test(v.trim()) ? v.trim() : null;
}

/** The card of one institution, or null when it does not exist. */
export async function getInstitutionDetail(country: string, slug: string): Promise<InstitutionDetail | null> {
  const cc = country.toUpperCase();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    // No database configured: only the local sample data (name, city, website).
    const { items } = await getMapInstitutions();
    const i = items.find((x) => x.country === cc && x.slug === slug);
    return i
      ? { id: null, slug: i.slug, type: i.type, country: i.country, city: i.city, names: i.names, website: safeHttpUrl(i.website), foundedYear: i.foundedYear, wikidataId: null, ownership: null, dormitory: null, features: [], description: {}, verifiedAt: null, programs: [], programRows: 0, rankings: [], scholarships: [], reviews: [], reviewSummary: null }
      : null;
  }

  const supabase = createClient(url, key, publicReadOptions);
  const { data, error } = await supabase.from('institutions').select(COLUMNS).eq('country', cc).eq('slug', slug).maybeSingle();
  if (error) {
    console.error('[institution] Supabase error:', error.message);
    return null;
  }
  if (!data) return null;
  const r = data as unknown as Row;
  const type = str(r.type);
  if (!type || !isInstitutionType(type)) return null;
  const id = str(r.id);
  // the two review reads at once, not one after the other (each waits ~0.2 s for the database while a search engine waits for the page)
  const [reviewRows, summaryRow] = id
    ? await Promise.all([
        supabase.from('reviews').select('rating, relation, body, created_at').eq('institution_id', id).eq('status', 'published').order('created_at', { ascending: false }).limit(20),
        supabase.from('review_summary').select('reviews, rating').eq('institution_id', id).maybeSingle(),
      ])
    : [null, null];
  const published = (rows: unknown) => arr(rows).map(rec).filter((x) => x.status === undefined || x.status === 'published');
  // the Scorecard price is the undergraduate one: not shown for its master's and doctoral programmes (plain-programs.ts)
  const rows = withoutBorrowedGraduatePrice(published(r.programs).flatMap((p) => toProgramDetail(p) ?? []));
  return {
    id: str(r.id),
    slug,
    type,
    country: cc,
    city: texts(r.city),
    names: texts(r.names),
    website: safeHttpUrl(r.website),
    foundedYear: num(r.founded_year),
    wikidataId: wikidataIdOf(rec(r.external_ids).wikidata),
    ownership: oneOf(r.ownership, ['public', 'private'] as const),
    dormitory: typeof r.dormitory === 'boolean' ? r.dormitory : null,
    features: arr(r.features).filter((f): f is string => typeof f === 'string'),
    description: texts(r.description),
    verifiedAt: r.status === 'published' ? str(r.verified_at) : null,
    programs: uniquePrograms(rows),
    programRows: rows.length,
    rankings: arr(r.rankings).flatMap((x) => {
      const k = rec(x);
      return str(k.name) && num(k.year) !== null && str(k.position) ? [{ name: k.name as string, year: num(k.year) as number, position: k.position as string, sourceUrl: safeHttpUrl(k.source_url) }] : [];
    }),
    scholarships: published(r.scholarships).map((s) => ({ names: texts(s.names), covers: str(s.covers), url: safeHttpUrl(s.url) })),
    // before migration 0011 the table does not exist: the section is then simply empty
    reviews: reviewRows?.error ? [] : arr(reviewRows?.data).flatMap((x) => {
      const k = rec(x);
      const rating = num(k.rating);
      return rating !== null && str(k.body) ? [{ rating, relation: str(k.relation) ?? 'student', body: k.body as string, createdAt: str(k.created_at) }] : [];
    }),
    reviewSummary: summaryRow?.error || !summaryRow?.data ? null : num(rec(summaryRow.data).reviews) ? { count: num(rec(summaryRow.data).reviews) as number, rating: num(rec(summaryRow.data).rating) as number } : null,
  };
}
