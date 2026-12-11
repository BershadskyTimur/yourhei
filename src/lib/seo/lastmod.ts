import { GUIDE_ACCESSED, livingMinimum } from '@/lib/countries-guide/guides';
import { DEADLINES_BUILT } from '@/lib/deadlines/deadlines';
import { benchmarkOf } from '@/lib/institutions/cost-modules';
import { DEADLINE_STUDY_PATH, DEADLINE_STUDY_PUBLISHED } from '@/lib/research/deadlines-2027';
import { RESEARCH_PATH, RESEARCH_PUBLISHED, TUITION_BUILT } from '@/lib/research/study-cost';
import { COMBOS_BUILT } from '@/lib/study/combos';

// <lastmod> of the sitemap: only the day on which something a visitor can see on the page last changed. A page we cannot date
// honestly gets none, because Google stops believing the dates of a site that moves them without a change. The database dates are
// those of the data load and are not used.

/**
 * The day the home page, /countries, /institutions, the country lists and the "Study in <country>" pages got their present content.
 * Set it to the day of the next release that changes them.
 */
export const HUBS_CHANGED = '2026-12-11';

const HUBS = /^(|\/countries|\/institutions|\/institutions\/[a-z]{2}|\/study\/[a-z]{2})$/;

export function lastmodOf(path: string): string | undefined {
  if (HUBS.test(path)) return HUBS_CHANGED;
  if (path === RESEARCH_PATH) return RESEARCH_PUBLISHED;
  if (path === DEADLINE_STUDY_PATH) return DEADLINE_STUDY_PUBLISHED;
  if (path.startsWith('/study/')) return COMBOS_BUILT;
  if (path === '/deadlines' || path.startsWith('/deadlines/')) return DEADLINES_BUILT;
  if (/^\/countries\/[a-z]{2}$/.test(path)) return GUIDE_ACCESSED;
  // an institution: the comparison of its price with the country and the budget for a year, where the country has the figures
  const country = /^\/institutions\/([a-z]{2})\/[^/]+$/.exec(path)?.[1];
  if (country) return benchmarkOf(country) || livingMinimum(country) ? TUITION_BUILT : undefined;
  return undefined;
}
