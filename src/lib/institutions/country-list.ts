import { createClient } from '@supabase/supabase-js';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';
import { publicReadOptions } from '@/lib/supabase/read-options';
import { str, texts, type Row } from './program-detail';
import { getSitemapCountryCounts, getSitemapPoints } from './summaries';
import type { LocalizedText } from './types';

// The lists "institutions of a country" (/institutions/<country>, /institutions/<country>/p/<n>): plain links to every
// institution page that is offered to search engines, so that each one can be reached from the site and not only from the
// sitemap (07.11.2026: 4 270 of 5 713 institution pages had no link at all). The list is the one of the sitemap
// (institutions with programmes), so the two always agree; only the names and cities of one page are read from the database.

/** Institutions on one page of the list. */
export const LIST_PAGE = 200;
/** A country gets its list only from this many institutions: a page of one or two links is too thin to offer. */
export const MIN_LIST = 3;

export interface Point {
  slug: string;
  country: string;
}

/** The countries that have a list, with how many institutions each has, most first (ties by code). */
export function listCountries(points: readonly Point[]): { country: string; count: number }[] {
  return listFromCounts(points.map((p) => [p.country, 1]));
}

/** The same from counts by country ([country, count], a country may appear more than once). */
export function listFromCounts(counts: readonly (readonly [string, number])[]): { country: string; count: number }[] {
  const by = new Map<string, number>();
  for (const [country, n] of counts) by.set(country.toUpperCase(), (by.get(country.toUpperCase()) ?? 0) + n);
  return [...by.entries()]
    .filter(([, n]) => n >= MIN_LIST)
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));
}

/** The countries whose institutions are too few for a list of their own (fewer than MIN_LIST), by code. */
export function smallCountries(counts: readonly (readonly [string, number])[]): string[] {
  const by = new Map<string, number>();
  for (const [country, n] of counts) by.set(country.toUpperCase(), (by.get(country.toUpperCase()) ?? 0) + n);
  return [...by.entries()].filter(([, n]) => n > 0 && n < MIN_LIST).map(([country]) => country).sort();
}

/** How many pages a list of `count` institutions has. */
export const pagesOf = (count: number): number => Math.max(1, Math.ceil(count / LIST_PAGE));

/** How many institutions of each country are offered to search engines (the rest of a list carries "noindex"). */
export function openByCountry(points: readonly Point[], closed: (country: string, slug: string) => boolean = isListedOutOfIndex): Map<string, number> {
  const open = new Map<string, number>();
  for (const p of points) {
    if (!closed(p.country, p.slug)) open.set(p.country.toUpperCase(), (open.get(p.country.toUpperCase()) ?? 0) + 1);
  }
  return open;
}

/**
 * The slugs on page `page` (1-based) of a country's list, with the size of the whole list and how many of them are offered to
 * search engines. Those come first, so that the first pages lead to the pages with the most data (10.12.2026: page 1 of the United
 * States led to 25 offered pages and 175 closed ones); each part is in the order of the address (close to the English name, and
 * stable from one day to the next). Empty when the country has no list or the page is past the end.
 */
export function pageSlugs(
  points: readonly Point[],
  country: string,
  page: number,
  closed: (country: string, slug: string) => boolean = isListedOutOfIndex,
): { slugs: string[]; total: number; open: number } {
  const cc = country.toUpperCase();
  const mine = points.filter((p) => p.country.toUpperCase() === cc).map((p) => p.slug).sort();
  const offered = mine.filter((s) => !closed(cc, s));
  const all = [...offered, ...mine.filter((s) => closed(cc, s))];
  const counts = { total: all.length, open: offered.length };
  if (all.length < MIN_LIST || !Number.isInteger(page) || page < 1) return { slugs: [], ...counts };
  return { slugs: all.slice((page - 1) * LIST_PAGE, page * LIST_PAGE), ...counts };
}

export interface ListedInstitution {
  slug: string;
  names: LocalizedText;
  city: LocalizedText;
}

export interface CountryListPage {
  items: ListedInstitution[];
  total: number;
  /** how many of the institutions are offered to search engines (they are listed first) */
  open: number;
  pages: number;
}

/** The countries with a list (for the index page and the links from institution, guide and study pages). */
export async function getListCountries(): Promise<{ country: string; count: number }[]> {
  return listFromCounts(await getSitemapCountryCounts());
}

/**
 * One page of a country's list. `null` = no such page (no list, or past the end): "not found".
 * Throws when the database cannot be read, so that a failure is not cached as an empty page.
 */
export async function getCountryListPage(country: string, page: number): Promise<CountryListPage | null> {
  const { slugs, total, open } = pageSlugs(await getSitemapPoints(), country, page);
  if (slugs.length === 0) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('institution list: the database is not configured');
  const supabase = createClient(url, key, publicReadOptions);
  const { data, error } = await supabase.from('institutions').select('slug, names, city').eq('country', country.toUpperCase()).in('slug', slugs);
  if (error || !Array.isArray(data)) throw new Error(`institution list: the database could not be read (${error?.message ?? 'no data'})`);
  const bySlug = new Map((data as Row[]).filter((r) => str(r.slug)).map((r) => [r.slug as string, { slug: r.slug as string, names: texts(r.names), city: texts(r.city) }]));
  // the order of the list, not of the database answer; a slug the database no longer has is left out
  const items = slugs.flatMap((s) => (bySlug.has(s) ? [bySlug.get(s)!] : []));
  return { items, total, open, pages: pagesOf(total) };
}

/**
 * The institutions of the countries without a list: the index of the lists links to them directly, so that no institution page is
 * left without a single link. Only a few rows are read. Throws when the database cannot be read, like getCountryListPage.
 */
export async function getUnlistedInstitutions(): Promise<{ slug: string; country: string; names: LocalizedText }[]> {
  const countries = smallCountries(await getSitemapCountryCounts());
  if (countries.length === 0) return [];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('institution list: the database is not configured');
  const supabase = createClient(url, key, publicReadOptions);
  // programs!inner keeps only institutions with a published programme (the ones the sitemap lists); one programme id is enough
  const { data, error } = await supabase
    .from('institutions')
    .select('slug, country, names, programs!inner(id)')
    .in('country', countries)
    .eq('programs.status', 'published')
    .limit(1, { referencedTable: 'programs' });
  if (error || !Array.isArray(data)) throw new Error(`institution list: the database could not be read (${error?.message ?? 'no data'})`);
  return (data as Row[]).flatMap((r) => (str(r.slug) && str(r.country) ? [{ slug: r.slug as string, country: (r.country as string).toUpperCase(), names: texts(r.names) }] : []));
}
