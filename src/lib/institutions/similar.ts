import { createClient } from '@supabase/supabase-js';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';
import { publicReadOptions } from '@/lib/supabase/read-options';
import { pickLocalized } from './localized';
import { str, type Row } from './program-detail';
import { RANKED, type RankedInstitution } from './ranked';

// "Similar institutions" on an institution page: other institutions of the same type in the same country. They are its neighbours in
// the order of the addresses (the next ones after it, then from the start of the list), so that every page links to different pages
// and each institution page is linked from a few others: the way search engines reach the pages that no list puts near the top.
// Only the name in the language of the page, the English name and the city are read (about 1 KB, cached a day with the page).
//
// Hybrid since 01.12.2026 (docs/seo/DEFERRED.md C.1): 3 alphabetical neighbours stay (the small pages keep their incoming links), and
// up to 4 ranked institutions of the same country are added, taken from data/generated/ranked-institutions.json (no database read)
// and only among the pages offered to search engines: for a ranked institution the nearest by world position, for the others a
// different set of the country's ranked ones on each page (chosen by the address), so that the links are spread.

export interface SimilarInstitution {
  slug: string;
  name: string;
  city: string | null;
}

export const SIMILAR_COUNT = 6;
/** Alphabetical neighbours and ranked institutions in the hybrid list. */
export const NEIGHBOUR_COUNT = 3;
export const RANKED_COUNT = 4;

/** A small stable number from an address, to pick a different window of the ranked list on each page. */
function hashOf(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * Up to `count` ranked institutions of the country (codes in any case), never the institution itself. A ranked institution gets the
 * ones nearest to its own world position; an unranked one gets a window of the country's list that depends on its address.
 */
export function pickRanked(list: readonly RankedInstitution[], country: string, slug: string, count = RANKED_COUNT): RankedInstitution[] {
  const cc = country.toLowerCase();
  const own = list.filter((i) => i.c === cc);
  const self = own.find((i) => i.s === slug);
  const others = own.filter((i) => i.s !== slug);
  if (others.length <= count) return others;
  if (self) return [...others].sort((a, b) => Math.abs(a.best - self.best) - Math.abs(b.best - self.best) || a.best - b.best).slice(0, count).sort((a, b) => a.best - b.best);
  const start = hashOf(slug) % others.length;
  return Array.from({ length: count }, (_, k) => others[(start + k) % others.length]).sort((a, b) => a.best - b.best);
}

/** The ranked institutions first (they answer "what else is like this one"), then the alphabetical neighbours, no repeats. */
export function mergeSimilar(ranked: readonly SimilarInstitution[], neighbours: readonly SimilarInstitution[], neighbourCount = NEIGHBOUR_COUNT): SimilarInstitution[] {
  const out = [...ranked];
  for (const n of neighbours) {
    if (out.length >= ranked.length + neighbourCount) break;
    if (!out.some((o) => o.slug === n.slug)) out.push(n);
  }
  return out;
}

/** The next `count` of the list after the institution, then from the start; never the institution itself, no repeats. */
export function pickNeighbours<T extends { slug: string }>(after: readonly T[], fromStart: readonly T[], self: string, count = SIMILAR_COUNT): T[] {
  const out: T[] = [];
  for (const item of [...after, ...fromStart]) {
    if (out.length >= count) break;
    if (item.slug !== self && !out.some((o) => o.slug === item.slug)) out.push(item);
  }
  return out;
}

/** The language field of the names to read: the page language when it is a plain code. */
const field = (locale: string) => (/^[a-z]{2}$/.test(locale) ? locale : 'en');

/** How many alphabetical rows to read so countries where most pages are closed (US) still yield enough indexed neighbours. */
const NEIGHBOUR_FETCH_LIMIT = 80;

export async function getSimilarInstitutions(country: string, type: string, slug: string, locale: string): Promise<SimilarInstitution[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  const supabase = createClient(url, key, publicReadOptions);
  const lang = field(locale);
  const columns = `slug, n:names->>${lang}, en:names->>en, o:names->>original, c:city->>${lang}, ce:city->>en`;
  const base = () => supabase.from('institutions').select(columns).eq('country', country.toUpperCase()).eq('type', type).eq('status', 'published');
  try {
    const after = await base().gt('slug', slug).order('slug').limit(NEIGHBOUR_FETCH_LIMIT);
    if (after.error) return [];
    const toItem = (r: Row): SimilarInstitution | null => {
      const s = str(r.slug);
      if (!s || isListedOutOfIndex(country, s)) return null;
      const names: Record<string, string> = {};
      if (str(r.n)) names[lang] = str(r.n)!;
      if (str(r.en)) names.en = str(r.en)!;
      if (str(r.o)) names.original = str(r.o)!;
      const name = pickLocalized(names, locale).text;
      if (!name || /^n\/?a$/i.test(name)) return null;
      const cities: Record<string, string> = {};
      if (str(r.c)) cities[lang] = str(r.c)!;
      if (str(r.ce)) cities.en = str(r.ce)!;
      const city = pickLocalized(cities, locale).text || null;
      return { slug: s, name, city };
    };
    const list = (data: unknown) => ((data ?? []) as Row[]).map(toItem).filter((x): x is SimilarInstitution => x !== null);
    const afterOpen = list(after.data);
    const fromStart = afterOpen.length < SIMILAR_COUNT ? await base().lt('slug', slug).order('slug').limit(NEIGHBOUR_FETCH_LIMIT) : null;
    const neighbours = pickNeighbours(afterOpen, list(fromStart?.data), slug);
    return mergeSimilar(rankedOf(country, slug, locale), neighbours);
  } catch {
    return rankedOf(country, slug, locale);
  }
}

/** The ranked institutions of the hybrid list with their names in the language of the page (no city: the file does not have it). */
function rankedOf(country: string, slug: string, locale: string): SimilarInstitution[] {
  return pickRanked(RANKED, country, slug).map((i) => ({ slug: i.s, name: pickLocalized(i.names, locale).text || i.s, city: null }));
}
