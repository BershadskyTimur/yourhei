import { LOCALE_CODES } from '@/config/locales';
import { livingMinimum } from '@/lib/countries-guide/guides';
import { countriesWithDeadlines } from '@/lib/deadlines/deadlines';
import { benchmarkOf } from '@/lib/institutions/cost-modules';
import { RANKED, ofCountry } from '@/lib/institutions/ranked';
import { isListedOutOfIndex } from './institution-index';

// Which hub pages are offered to search engines. One rule for the page ("noindex") and for the sitemap, like the institution
// rule in institution-index.ts. Decision of 10.12.2026 (docs/seo/INDEX_DIAGNOSIS_2026-12-10.md): Google had crawled most
// pages and left them out, so for the time being fewer and stronger pages are offered. The closed ones stay open to visitors
// with "noindex, follow".

/** Russian "Study <field> in <country>" pages that Google had in its index (URL Inspection, 10.12.2026): they stay offered. */
const RU_FIELDS_KEPT: ReadonlySet<string> = new Set(['au/042', 'cz/031']);

/**
 * The languages a field page may be offered in, when not all of its language versions are (undefined = all). The Russian
 * versions are closed: three quarters of their words are English programme names, and none brought a click in 90 days.
 */
export function studyFieldLocales(country: string, code: string): readonly string[] | undefined {
  if (RU_FIELDS_KEPT.has(`${country.toLowerCase()}/${code}`)) return undefined;
  return LOCALE_CODES.filter((l) => l !== 'ru');
}

/** A list of a country's institutions is offered only with this many institution pages that are offered themselves. */
export const MIN_OFFERED_LIST = 10;

/** How many institutions of a country (code in any case) have a page offered to search engines. */
export function offeredCount(points: readonly { slug: string; country: string }[], country: string): number {
  const cc = country.toUpperCase();
  return points.filter((p) => p.country.toUpperCase() === cc && !isListedOutOfIndex(cc, p.slug)).length;
}

export const isOfferedList = (offered: number): boolean => offered >= MIN_OFFERED_LIST;

/** A ranking section needs this many institutions to count as something the page has. */
const MIN_RANKED = 3;

/**
 * Whether the page "Study in <country>" has enough of its own to be offered: at least two of a typical price, the living money
 * of the study visa, an upcoming application date and institutions from world rankings.
 */
export function isOfferedStudyCountry(country: string, today: Date = new Date()): boolean {
  const cc = country.toUpperCase();
  const has = [
    benchmarkOf(cc) !== null,
    livingMinimum(cc) !== null,
    countriesWithDeadlines(undefined, today).some((c) => c.country === cc),
    ofCountry(RANKED, cc, MIN_RANKED).length >= MIN_RANKED,
  ];
  return has.filter(Boolean).length >= 2;
}
