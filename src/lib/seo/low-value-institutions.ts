import data from '../../../data/generated/index-gate.json';

// The institutions closed by the low-value rule (lowValueReason in index-gate.ts), worked out for the whole database by
// scripts/build-index-gate.mjs. The sitemap leaves them out; each page decides its own noindex from its own data with the same rule.
// The file also lists the pages "Study <field> in <country>" that keep enough indexed institutions to be offered.

const OUT = new Set(Object.entries(data.items as Record<string, string[]>).flatMap(([country, slugs]) => slugs.map((slug) => `${country.toLowerCase()}/${slug}`)));
const FIELDS = new Set((data.studyFields as string[]).map((k) => k.toLowerCase()));

/** Whether the institution (country code in any case, address slug) is on the list of low-value pages. */
export function isListedLowValue(country: string, slug: string): boolean {
  return OUT.has(`${country.toLowerCase()}/${slug}`);
}

/** Whether the page "Study <field> in <country>" (narrow ISCED-F code, "061") has enough indexed institutions to be offered. */
export function isIndexedStudyField(country: string, code: string): boolean {
  return FIELDS.has(`${country.toLowerCase()}/${code}`);
}

export const LOW_VALUE_COUNT = OUT.size;
/** The fewest indexed institutions a field page needs. */
export const STUDY_FIELD_MIN = data.studyFieldMin as number;
