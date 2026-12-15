// The low-value part of the index quality gate (decision of 01.12.2026, after the Search Console export of that day: 90% of the
// pages Google left out were Australian schools and private colleges, unranked US colleges, and unranked US and Australian
// universities with little data). These pages stay open to visitors (200), but carry "noindex, follow" and are left out of the
// sitemap. An institution with a place in a world ranking and a protected page (protected-slugs.ts) are never closed here.
//
// No imports here: scripts/build-index-gate.mjs reads this file directly with Node and applies the very same rule to the whole
// database, so the sitemap (data/generated/index-gate.json) and the pages' own noindex stay in step.

/** Types that are never offered to search engines (schools for children, vocational and language schools, foundation providers). */
export const CLOSED_TYPES: readonly string[] = ['school', 'vocational', 'language_school', 'foundation'];

/**
 * Unincorporated US territories (Puerto Rico, Guam, Northern Mariana Islands, American Samoa, US Virgin Islands). College
 * Scorecard lists their schools as US institutions, but they are not offered: a page with a US price and no territory rules
 * is a poor answer for a student from abroad. Closed whatever the ranking; only a protected slug stays open.
 */
export const EXCLUDED_COUNTRIES: readonly string[] = ['PR', 'GU', 'MP', 'AS', 'VI'];

/** Research institutes without admission to ordinary degree programmes (the name in English or original). */
export const RESEARCH_ONLY_NAME = /\b(max[- ]planck[- ](?:institute|zentrum|school)|fraunhofer[- ]institute|leibniz[- ]institute|helmholtz[- ](?:cent(?:re|er)|zentrum)|deutsches[- ]elektronen[- ]synchrotron|dkfz|german[- ]cancer[- ]research|diw[- ]berlin|german[- ]institute[- ]for[- ]economic[- ]research|institute[- ]of[- ]molecular[- ]biology)\b/i;

/** The countries whose unranked universities must show a price and at least MIN_PROGRAMMES programmes to be offered. */
export const STRICT_COUNTRIES: readonly string[] = ['US', 'AU'];

/**
 * How many programmes an unranked US or Australian university needs (with a known price) to be offered. College Scorecard lists
 * tens of programmes for almost every US institution, so 5 kept about 1 820 of them (about 5 000 sitemap addresses) and 60 about 820
 * (about 3 000 addresses). The owner chose 100 on 01.12.2026, and 50 on 12.12.2026 when the exact copies of programmes were removed from the database (an institution of the US has at most about 65 different programmes, so 100 could not be reached any more) (about 70 of them, about 1 400 addresses) so that Google re-judges a small
 * strong core first; the plan is to lower it to 60, then 20, once Search Console shows 70-80% of the sitemaps indexed. Change it here
 * only, then run scripts/build-index-gate.mjs and scripts/sql/study-fields.sql (the number is written there too).
 */
export const MIN_PROGRAMMES = 50;

export interface GateFacts {
  /** country code (any case) */
  country: string;
  /** institution type of the database */
  type: string;
  /** the English name (a "Pty Ltd" company name marks an Australian private provider) */
  nameEn: string | null | undefined;
  programCount: number;
  /** a yearly price for students from abroad is known */
  hasPrice: boolean;
  /** an application date from today on is known */
  hasDeadline: boolean;
  ranked: boolean;
}

export type LowValueReason = 'territory' | 'research' | 'type' | 'pty' | 'college' | 'university';

/** Why the page is kept out as low value, or null when this rule does not close it. */
export function lowValueReason(f: GateFacts): LowValueReason | null {
  if (EXCLUDED_COUNTRIES.includes(f.country.toUpperCase())) return 'territory';
  if (RESEARCH_ONLY_NAME.test(f.nameEn ?? '')) return 'research';
  if (f.ranked) return null;
  if (CLOSED_TYPES.includes(f.type)) return 'type';
  if (f.type === 'college' && /\bpty\b/i.test(f.nameEn ?? '')) return 'pty';
  if (f.type === 'college' && !f.hasDeadline) return 'college';
  if (f.type === 'university' && STRICT_COUNTRIES.includes(f.country.toUpperCase()) && !(f.hasPrice && f.programCount >= MIN_PROGRAMMES)) return 'university';
  return null;
}
