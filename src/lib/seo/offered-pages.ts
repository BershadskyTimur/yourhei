import { LOCALE_CODES } from '@/config/locales';
import { INDEXED_LOCALES, RU_STUDY_FIELDS_KEPT } from '@/config/seo';
import { isIndexedStudyField } from './low-value-institutions';
import { livingMinimum } from '@/lib/countries-guide/guides';
import { countriesWithDeadlines } from '@/lib/deadlines/deadlines';
import { benchmarkOf } from '@/lib/institutions/cost-modules';
import { RANKED, ofCountry } from '@/lib/institutions/ranked';
import { isListedOutOfIndex } from './institution-index';

// Which hub pages are offered to search engines. One rule for the page ("noindex") and for the sitemap, like the institution
// rule in institution-index.ts. Decision of 10.12.2026 (docs/seo/INDEX_DIAGNOSIS_2026-12-10.md): Google had crawled most
// pages and left them out, so for the time being fewer and stronger pages are offered. The closed ones stay open to visitors
// with "noindex, follow".

/**
 * The languages a field page may be offered in, when not all of its language versions are (undefined = all). The Russian
 * versions are closed: three quarters of their words are English programme names, and none brought a click in 90 days.
 */
export function studyFieldLocales(country: string, code: string): readonly string[] | undefined {
  if (RU_STUDY_FIELDS_KEPT.has(`${country.toLowerCase()}/${code}`)) return undefined;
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

/**
 * Whether a link from a page in `locale` to "Study <field> in <country>" leads to a page that is offered to search engines in that
 * language. A page in a language search engines do not get anyway (the other languages) may link anywhere. The pages that are
 * closed stay open to visitors (the list of fields on a hub shows them without a link).
 */
export function isOfferedStudyField(country: string, code: string, locale: string): boolean {
  if (!INDEXED_LOCALES.includes(locale)) return true;
  return isIndexedStudyField(country, code) && (studyFieldLocales(country, code)?.includes(locale) ?? true);
}
