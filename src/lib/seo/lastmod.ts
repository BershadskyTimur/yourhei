import { GUIDE_ACCESSED } from '@/lib/countries-guide/guides';
import { DEADLINES_BUILT } from '@/lib/deadlines/deadlines';
import { DEADLINE_STUDY_PATH, DEADLINE_STUDY_PUBLISHED } from '@/lib/research/deadlines-2027';
import { RESEARCH_PATH, RESEARCH_PUBLISHED } from '@/lib/research/study-cost';
import { COMBOS_BUILT } from '@/lib/study/combos';

// <lastmod> of the sitemap: only the day on which something a visitor can see on the page last changed. A page we cannot date
// honestly gets none, because Google stops believing the dates of a site that moves them without a change. The database dates are
// those of the data load and are not used.

/**
 * The day the home page, /countries, /institutions, the country lists and the "Study in <country>" pages got their present content.
 * Set it to the day of the next release that changes them.
 */
export const HUBS_CHANGED = '2026-12-15';

const HUBS = /^(|\/countries|\/institutions|\/institutions\/[a-z]{2}|\/study\/[a-z]{2})$/;

export function lastmodOf(path: string): string | undefined {
  if (HUBS.test(path)) return HUBS_CHANGED;
  if (path === RESEARCH_PATH) return RESEARCH_PUBLISHED;
  if (path === DEADLINE_STUDY_PATH) return DEADLINE_STUDY_PUBLISHED;
  if (path.startsWith('/study/')) return COMBOS_BUILT;
  if (path === '/deadlines' || path.startsWith('/deadlines/')) return DEADLINES_BUILT;
  if (/^\/countries\/[a-z]{2}$/.test(path)) return GUIDE_ACCESSED;
  // an institution page gets no date: the one honest date, the day its own data changed, is not read from the database (a read of every
  // institution costs more traffic than the free plan has), and a date shared by 600 pages (the day the benchmarks were built) says
  // nothing about any of them (14.12.2026). Google then judges the page by its own crawl.
  return undefined;
}
