import { createClient } from '@supabase/supabase-js';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';
import { publicReadOptions } from '@/lib/supabase/read-options';
import { pickLocalized } from './localized';
import { str, type Row } from './program-detail';
import { RANKED, type RankedInstitution } from './ranked';

// "Similar institutions" on an institution page: other institutions of the same type in the same country. They are its neighbours in
// the order of the addresses (the next ones after it, then from the start of the list), so that every page links to different pages
// and each institution page is linked from a few others: the way search engines reach the pages that no list puts near the top.
// Only the name in the language of the page, the English name and the city are read.
//
// Since 18.12.2026 the whole list of the country and type is read in pages of LIST_PAGE_ROWS rows, with addresses that do not depend on
// the institution, so the week-long data cache answers every page of that country, type and language from the same few reads. Before,
// each page asked for the 80 rows after its own address (and often the 80 from the start), about 13 KB a page that no cache could share:
// most of the Supabase egress (YourHEI task of 12.12.2026), and a crawler walking the US pages spent about 55 MB an hour.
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

/**
 * The rows after the institution and the rows before it, in the order of the list. When the institution is not in the list (closed or
 * not published) every row with a later address comes after it and the whole list counts as the start.
 */
export function splitAround<T extends { slug: string }>(list: readonly T[], slug: string): { after: T[]; fromStart: T[] } {
  const at = list.findIndex((r) => r.slug === slug);
  if (at < 0) return { after: list.filter((r) => r.slug > slug), fromStart: [...list] };
  return { after: list.slice(at + 1), fromStart: list.slice(0, at) };
}

/** The language field of the names to read: the page language when it is a plain code. */
const field = (locale: string) => (/^[a-z]{2}$/.test(locale) ? locale : 'en');

/** Rows per read of the country list: the API answers at most 1000 rows at a time (US universities: 3 reads, about 375 KB). */
const LIST_PAGE_ROWS = 1000;
/** A stop for the loop: no country and type has more than this many pages of rows. */
const LIST_MAX_PAGES = 10;

export async function getSimilarInstitutions(country: string, type: string, slug: string, locale: string): Promise<SimilarInstitution[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  const supabase = createClient(url, key, publicReadOptions);
  const lang = field(locale);
  const columns = `slug, n:names->>${lang}, en:names->>en, o:names->>original, c:city->>${lang}, ce:city->>en`;
  const base = () => supabase.from('institutions').select(columns).eq('country', country.toUpperCase()).eq('type', type).eq('status', 'published');
  try {
    const rows: Row[] = [];
    for (let page = 0; page < LIST_MAX_PAGES; page++) {
      const from = page * LIST_PAGE_ROWS;
      const read = await base().order('slug').range(from, from + LIST_PAGE_ROWS - 1);
      if (read.error) return [];
      const data = (read.data ?? []) as unknown as Row[];
      rows.push(...data);
      if (data.length < LIST_PAGE_ROWS) break;
    }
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
    // split around the institution in the full list (it can be closed itself), then keep only the pages offered to search engines
    const { after, fromStart } = splitAround(rows.map((r) => ({ slug: str(r.slug) ?? '', r })), slug);
    const open = (part: readonly { r: Row }[]) => part.map((x) => toItem(x.r)).filter((x): x is SimilarInstitution => x !== null);
    const neighbours = pickNeighbours(open(after), open(fromStart), slug);
    return mergeSimilar(rankedOf(country, slug, locale), neighbours);
  } catch {
    return rankedOf(country, slug, locale);
  }
}

/** The ranked institutions of the hybrid list with their names in the language of the page (no city: the file does not have it). */
function rankedOf(country: string, slug: string, locale: string): SimilarInstitution[] {
  return pickRanked(RANKED, country, slug).map((i) => ({ slug: i.s, name: pickLocalized(i.names, locale).text || i.s, city: null }));
}
