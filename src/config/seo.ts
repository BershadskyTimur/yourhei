// Which languages are offered to search engines (docs/SEO_STRATEGY.md).
// - INDEXED_LOCALES: every page (decision of 24.10.2026: Russian and English, written or read by a person).
// - CONTENT_LOCALES: the languages with machine translations of the content pages (articles, country guides, deadlines, study
//   pages). Visitors get them like ru and en (the articles on the home page, for example). They were offered to search engines on
//   every page except the institution pages and lists from 07.11.2026 (decision of the owner); on 17.11.2026, after Google had dropped
//   half of the site from its index on 10.11, the owner closed them again until a person has read the translations
//   (OFFER_CONTENT_LOCALES). To offer them again, set it to true.
// The other languages stay open to visitors, but carry "noindex" until a person has read the translation. To open a language,
// add its code to one of the lists (nothing else needs to change).
export const INDEXED_LOCALES: readonly string[] = ['ru', 'en'];
export const CONTENT_LOCALES: readonly string[] = ['es', 'zh', 'de', 'fr', 'pl'];
export const OFFER_CONTENT_LOCALES: boolean = false;

/** The languages the blog has its own text in (written by hand, or machine translated and marked as such). */
export const BLOG_LOCALES: readonly string[] = ['ru', 'en', 'zh', 'es', 'fr', 'ka', 'uk', 'tr', 'kk', 'uz', 'az', 'hy', 'ky', 'pl', 'de', 'ar'];

/** The language shown to search engines (and to people from everywhere) when no better version exists: hreflang "x-default". */
export const X_DEFAULT_LOCALE = 'en';

/** The institution pages and the lists of institutions ("/institutions", "/institutions/de/…"). */
const INSTITUTION_PAGES = /^\/institutions(\/|$)/;

/** The languages a page of this path (inside a language: "", "/blog/…", "/institutions/de/…") is offered to search engines in. */
export function indexedLocalesFor(path: string): readonly string[] {
  return INSTITUTION_PAGES.test(path) || !OFFER_CONTENT_LOCALES ? INDEXED_LOCALES : [...INDEXED_LOCALES, ...CONTENT_LOCALES];
}

/** Russian "Study <field> in <country>" pages that Google had in its index (URL Inspection, 10.12.2026): they stay offered. */
export const RU_STUDY_FIELDS_KEPT: ReadonlySet<string> = new Set(['au/042', 'cz/031']);

/** "Study <field> in <country>" inside a language: country code and the narrow ISCED-F code. */
const STUDY_FIELD_PATH = /^\/study\/([a-z]{2})\/(\d{3,4})(?:-|$)/i;

/** Pages that carry "noindex" in every language (the catalogue is an empty frame for a robot: its list is drawn in the browser). */
const NOINDEX_PATHS = /^\/catalog\/?$/;

/**
 * The languages a page is really offered in: the languages of indexedLocalesFor, less the Russian version of a study-field page that
 * is closed (three quarters of its words are English programme names) and none for a page that is closed in every language.
 * Small and free of data files, so that the footer (a browser component) can use it to link only to pages that are offered.
 */
export function offeredLocalesOf(path: string): readonly string[] {
  if (NOINDEX_PATHS.test(path)) return [];
  const field = STUDY_FIELD_PATH.exec(path);
  const all = indexedLocalesFor(path);
  if (!field) return all;
  return RU_STUDY_FIELDS_KEPT.has(`${field[1].toLowerCase()}/${field[2].slice(0, 3)}`) ? all : all.filter((l) => l !== 'ru');
}

/** Whether the content pages of this language are shown to visitors like the indexed ones (whether or not search engines get them). */
export const isContentLocale = (locale: string): boolean => INDEXED_LOCALES.includes(locale) || CONTENT_LOCALES.includes(locale);

/** Whether a page of this path in this language may be indexed (without a path: whether every page may be). */
export const isIndexedLocale = (locale: string, path?: string): boolean => (path === undefined ? INDEXED_LOCALES : indexedLocalesFor(path)).includes(locale);
