// What kind of page an address of the site is. Used by the weekly index-sample script (scripts/index-sample.mjs), which
// reports the share of indexed pages per kind, and by its tests. No imports: the script reads this file directly with Node.

export const PAGE_TYPES = [
  'home',
  'info',
  'blog-index',
  'article',
  'research',
  'author',
  'countries-index',
  'country-guide',
  'deadlines-index',
  'deadlines-country',
  'deadlines-month',
  'study-country',
  'study-field',
  'institutions-index',
  'institution-list',
  'institution',
  'other',
] as const;

export type PageType = (typeof PAGE_TYPES)[number];

/** Pages about the site itself, and the tools that are not one of the kinds above. */
const INFO = new Set(['about', 'methodology', 'contact', 'privacy', 'terms', 'catalog', 'scholarships', 'checklist', 'for-institutions']);

/** The language and the kind of page of an address ("https://www.yourhei.com/ru/study/de" or "/ru/study/de"). */
export function pageTypeOf(url: string): { locale: string; type: PageType } {
  const path = url.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0];
  const [locale = '', section, a, b] = path.split('/').filter(Boolean);
  return { locale, type: typeOf(section, a, b) };
}

function typeOf(section: string | undefined, a: string | undefined, b: string | undefined): PageType {
  if (section === undefined) return 'home';
  if (INFO.has(section)) return 'info';
  if (section === 'blog') return a ? 'article' : 'blog-index';
  if (section === 'research') return 'research';
  if (section === 'authors') return 'author';
  if (section === 'countries') return a ? 'country-guide' : 'countries-index';
  if (section === 'deadlines') return b ? 'deadlines-month' : a ? 'deadlines-country' : 'deadlines-index';
  if (section === 'study') return b ? 'study-field' : a ? 'study-country' : 'other';
  if (section === 'institutions') return !a ? 'institutions-index' : !b || b === 'p' ? 'institution-list' : 'institution';
  return 'other';
}

/** A stable number for a text (FNV-1a), so that the same addresses are sampled from one week to the next. */
export function stableHash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/**
 * A sample of the addresses: every kind of page gets a share of `size` proportional to the square root of its count (so that
 * small kinds are not lost among a thousand institution pages), and at least `min` pages when it has them. Within a kind the
 * addresses with the smallest stable hash are taken, so the sample stays the same while the sitemap does.
 */
export function sampleByType(urls: readonly string[], size: number, min = 5): string[] {
  const groups = new Map<string, string[]>();
  for (const url of urls) {
    const { locale, type } = pageTypeOf(url);
    const key = type === 'institution' ? `${type}:${locale}` : type;
    const list = groups.get(key);
    if (list) list.push(url);
    else groups.set(key, [url]);
  }
  const weights = [...groups.values()].map((g) => Math.sqrt(g.length));
  const total = weights.reduce((a, b) => a + b, 0);
  return [...groups.values()].flatMap((group, i) => {
    const wanted = Math.max(min, Math.round((size * weights[i]) / total));
    return [...group].sort((a, b) => stableHash(a) - stableHash(b)).slice(0, wanted);
  });
}

/** Whether a URL Inspection coverage state means "this page is in the index". */
export function isIndexedState(coverageState: string | undefined): boolean {
  const s = (coverageState ?? '').toLowerCase();
  return s.includes('indexed') && !s.includes('not indexed');
}
