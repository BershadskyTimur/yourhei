import { lowValueReason } from './index-gate';
import { isThinInstitution } from './institution-meta';
import { isListedK12 } from './k12-institutions';
import { isListedLowValue } from './low-value-institutions';
import { isProtectedSlug } from './protected-slugs';
import { isListedThin } from './thin-institutions';

// The one rule that says whether an institution page is offered to search engines (index quality gate, decision of 23.11.2026
// after Google dropped most of the site from its results on 10.11). The page uses isIndexableInstitution for its "noindex";
// the sitemap and the lists of the best-known institutions use isListedOutOfIndex, which is the same rule worked out in advance
// in the database (data/generated/thin-institutions.json and k12-institutions.json), so that they need no programme reads.
//
// An institution page is kept out when it:
//  1. has no programmes (nothing to show),
//  2. is a school for children (K-12) that teaches nothing at university level, unless it is in a world ranking,
//  3. is thin: no yearly price for students from abroad, no free programme, no upcoming application date (isThinInstitution),
//  4. is low value (decision of 01.12.2026, index-gate.ts): an unranked school, vocational or language school or foundation provider,
//     a "Pty" college, an unranked college without an upcoming deadline, an unranked US or Australian university without a price
//     and enough programmes.
// A protected page (protected-slugs.ts: pages Google already showed) is offered whenever it has programmes.
// The rest are offered. The type decides about schools, never the words in the name: "Hertie School" and "London Interdisciplinary
// School" are universities.

/** The levels that make an institution more than a school. */
export const HIGHER_LEVELS: readonly string[] = ['bachelor', 'master', 'phd'];

export interface IndexFacts {
  /** the institution type of the database ("university", "college", "school", ...) */
  type: string;
  /** the levels of its published programmes ("bachelor", "school", ...) */
  levels: readonly string[];
  programCount: number;
  /** a known yearly price for students from abroad (the range, as institutionFacts gives it) */
  tuition: unknown;
  freeCount: number;
  /** upcoming application dates */
  deadlines: readonly string[];
  /** the institution has a place in a world ranking (QS, THE, ARWU) */
  ranked?: boolean;
  /** country code and address slug, English name: for the low-value rule and the protected pages (left out in old checks) */
  country?: string;
  slug?: string;
  nameEn?: string | null;
}

/** A school for children (K-12): the type says "school" and no programme is at university level. */
export function isK12School(facts: Pick<IndexFacts, 'type' | 'levels'>): boolean {
  return facts.type === 'school' && !facts.levels.some((l) => HIGHER_LEVELS.includes(l));
}

/** Whether the page of this institution may be indexed. */
export function isIndexableInstitution(facts: IndexFacts): boolean {
  if (facts.programCount === 0) return false;
  if (facts.slug && isProtectedSlug(facts.slug)) return true;
  if (isK12School(facts) && !facts.ranked) return false;
  if (isThinInstitution(facts)) return false;
  if (facts.country === undefined) return true;
  return lowValueReason({ country: facts.country, type: facts.type, nameEn: facts.nameEn, programCount: facts.programCount, hasPrice: facts.tuition !== null, hasDeadline: facts.deadlines.length > 0, ranked: facts.ranked === true }) === null;
}

/** The same rule worked out in advance: the institution is on the list of thin, school or low-value pages (for the sitemap). */
export function isListedOutOfIndex(country: string, slug: string): boolean {
  if (isProtectedSlug(slug)) return false;
  return isListedThin(country, slug) || isListedK12(country, slug) || isListedLowValue(country, slug);
}
