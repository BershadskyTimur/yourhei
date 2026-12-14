import type { MetadataRoute } from 'next';
import { X_DEFAULT_LOCALE } from '@/config/seo';
import { routing } from '@/i18n/routing';
import { indexedLocalesOf } from '@/lib/seo/metadata';
import { articleLocales } from '@/lib/blog/posts';
import { getSitemapPoints } from '@/lib/institutions/summaries';
import { GUIDES } from '@/lib/countries-guide/guides';
import { COMBOS, fieldSlug, studyCountries } from '@/lib/study/combos';
import { countriesWithDeadlines, isIndexedMonth, monthsOfCountry } from '@/lib/deadlines/deadlines';
import { publishedArticles } from '@/lib/blog/posts';
import { siteUrl } from '@/lib/site-url';
import { AUTHOR_PATH } from '@/lib/about/author';
import { listCountries } from '@/lib/institutions/country-list';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';
import { lastmodOf } from '@/lib/seo/lastmod';
import { isIndexedStudyField } from '@/lib/seo/low-value-institutions';
import { SITEMAP_IDS } from '@/lib/institutions/sitemap';
import { isOfferedList, isOfferedStudyCountry, offeredCount, studyFieldLocales } from '@/lib/seo/offered-pages';
import { DEADLINE_STUDY_PATH } from '@/lib/research/deadlines-2027';
import { RESEARCH_PATH } from '@/lib/research/study-cost';

export const revalidate = 86400;

// Three sitemaps (decision of 01.12.2026), so that Search Console shows how much of each kind of page is indexed:
//   /sitemap/0.xml  editorial pages and hubs (home, about, methodology, author, articles, country guides, deadlines, scholarships,
//                   the first page of each country's list, the study pages that are offered),
//   /sitemap/1.xml  the Russian pages of the institutions offered to search engines,
//   /sitemap/2.xml  the English ones.
// Pages with "noindex" are never listed: thin, school and low-value institutions (institution-index.ts), pages 2, 3 … of the
// lists, study pages of a field with too few indexed institutions, and the hubs of offered-pages.ts. <lastmod> is the day of the
// last change a visitor would see (lastmod.ts); the database dates are those of the data load and are not used.
// (not /catalog, which carries "noindex", nor the utility and legal pages /contact, /privacy, /terms: decision of 14.12.2026)
const STATIC_PAGES = ['', '/scholarships', '/countries', '/for-institutions', '/methodology', '/about', AUTHOR_PATH];

export async function generateSitemaps() {
  return Object.values(SITEMAP_IDS).map((id) => ({ id }));
}

type Entry = { path: string; lastModified?: string; only?: readonly string[] };

/** The editorial pages and hubs, in every language they are offered in. */
function editorialPages(items: { slug: string; country: string }[]): Entry[] {
  const lists = listCountries(items).filter((c) => isOfferedList(offeredCount(items, c.country))).map((c) => `/institutions/${c.country.toLowerCase()}`);
  const deadlines = countriesWithDeadlines().flatMap((c) => [`/deadlines/${c.country.toLowerCase()}`, ...monthsOfCountry(c.country).filter((m) => isIndexedMonth(m.count)).map((m) => `/deadlines/${c.country.toLowerCase()}/${m.month}`)]);
  const study = studyCountries().filter((c) => isOfferedStudyCountry(c)).map((c) => `/study/${c.toLowerCase()}`);
  const fields = COMBOS.filter((c) => isIndexedStudyField(c.country, c.code)).map((c) => ({ path: `/study/${c.country.toLowerCase()}/${fieldSlug(c.code)}`, only: studyFieldLocales(c.country, c.code) }));
  return [
    ...[...STATIC_PAGES, RESEARCH_PATH, DEADLINE_STUDY_PATH, '/blog', '/deadlines', '/checklist', '/institutions', ...lists, ...deadlines, ...GUIDES.map((g) => `/countries/${g.country.toLowerCase()}`), ...study].map((path) => ({ path })),
    ...fields,
    ...publishedArticles().map((a) => ({ path: `/blog/${a.slug}`, lastModified: a.updated, only: articleLocales(a, routing.locales) })),
  ];
}

/** Every page in the languages offered to search engines, with links between the language versions (hreflang). */
export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  const base = siteUrl();
  const alternates = (locales: readonly string[], path: string) => ({ languages: { ...Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])), 'x-default': `${base}/${X_DEFAULT_LOCALE}${path}` } });
  const items = await getSitemapPoints();
  const pages: Entry[] = id === SITEMAP_IDS.editorial ? editorialPages(items) : items.filter((i) => !isListedOutOfIndex(i.country, i.slug)).map((i) => ({ path: `/institutions/${i.country.toLowerCase()}/${i.slug}` }));
  // the institution sitemaps hold one language each; the hreflang links still name both versions
  const language = id === SITEMAP_IDS.ru ? 'ru' : id === SITEMAP_IDS.en ? 'en' : null;
  return pages.flatMap(({ path, lastModified: own, only }) => {
    const locales = indexedLocalesOf(path, only);
    // an article carries its own date; the other pages get the date of what they show
    const lastModified = own ?? lastmodOf(path);
    return locales.filter((l) => language === null || l === language).map((l) => ({ url: `${base}/${l}${path}`, alternates: alternates(locales, path), ...(lastModified ? { lastModified } : {}) }));
  });
}
