import data from '../../../data/generated/thin-institutions.json';

// The institutions whose pages are thin (no price for students from abroad, nothing free, no upcoming deadline: see
// isThinInstitution in institution-meta.ts), worked out in the database by scripts/sql/thin-institutions.sql. The sitemap leaves
// them out, so that it lists only the pages that are offered to search engines. Each page decides its own noindex from its
// programmes; this list only keeps the sitemap in step without reading every programme of every institution.
//
// "expiring" are the institutions offered only because of an application date ahead (no price and nothing free, or an unranked
// college, see index-gate.ts). The day after that date their page turns to noindex by itself, so the sitemap drops them on the same
// day instead of waiting for the next run of the script.

const THIN = new Set(Object.entries(data.items as Record<string, string[]>).flatMap(([country, slugs]) => slugs.map((slug) => `${country.toLowerCase()}/${slug}`)));

const EXPIRING = new Map<string, string>(
  Object.entries(data.expiring as unknown as Record<string, Record<string, string>>).flatMap(([country, slugs]) =>
    Object.entries(slugs).map(([slug, date]) => [`${country.toLowerCase()}/${slug}`, date] as const),
  ),
);

/**
 * Whether the institution (country code in any case, address slug) is on the list of thin pages, or its last application date has
 * passed (`today` is an ISO date, "2026-12-10").
 */
export function isListedThin(country: string, slug: string, today: string = new Date().toISOString().slice(0, 10)): boolean {
  const key = `${country.toLowerCase()}/${slug}`;
  if (THIN.has(key)) return true;
  const last = EXPIRING.get(key);
  return last !== undefined && last < today;
}

/** How many institutions are on the list (for the checks). */
export const THIN_COUNT = THIN.size;
