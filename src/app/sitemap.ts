import type { MetadataRoute } from 'next';
import { X_DEFAULT_LOCALE } from '@/config/seo';
import { routing } from '@/i18n/routing';
import { indexedLocalesOf } from '@/lib/seo/metadata';
import { articleLocales } from '@/lib/blog/posts';
import { SITEMAP_CHUNK } from '@/lib/institutions/sitemap';
import { getSitemapPoints } from '@/lib/institutions/summaries';
import { GUIDES } from '@/lib/countries-guide/guides';
import { COMBOS, fieldSlug, studyCountries } from '@/lib/study/combos';
import { countriesWithDeadlines, monthsOfCountry } from '@/lib/deadlines/deadlines';
import { publishedArticles } from '@/lib/blog/posts';
import { siteUrl } from '@/lib/site-url';
import { AUTHOR_PATH } from '@/lib/about/author';
import { listCountries, pagesOf } from '@/lib/institutions/country-list';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';

export const revalidate = 86400;

// A sitemap file may hold at most 50 000 addresses (and about 50 MB). Every institution has one address per
// indexed language (see config/seo.ts), so the institutions are split into files of SITEMAP_CHUNK institutions (/sitemap/0.xml, /sitemap/1.xml ...).
// Only institutions that have programmes are listed (see lib/institutions/sitemap.ts).
const STATIC_PAGES = ['', '/catalog', '/scholarships', '/countries', '/for-institutions', '/methodology', '/about', AUTHOR_PATH, '/contact', '/privacy', '/terms'];

/** The lists "institutions of a country": /institutions/<country>, then /institutions/<country>/p/2 … */
function listPages(items: { slug: string; country: string }[]): string[] {
  return listCountries(items).flatMap((c) => Array.from({ length: pagesOf(c.count) }, (_, i) => `/institutions/${c.country.toLowerCase()}${i > 0 ? `/p/${i + 1}` : ''}`));
}

export async function generateSitemaps() {
  const items = await getSitemapPoints();
  return Array.from({ length: Math.max(1, Math.ceil(items.length / SITEMAP_CHUNK)) }, (_, id) => ({ id }));
}

/** Every page in the languages offered to search engines, with links between the language versions (hreflang). */
export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  const base = siteUrl();
  const alternates = (locales: readonly string[], path: string) => ({ languages: { ...Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])), 'x-default': `${base}/${X_DEFAULT_LOCALE}${path}` } });
  const items = await getSitemapPoints();
  const slice = items.slice(id * SITEMAP_CHUNK, (id + 1) * SITEMAP_CHUNK);
  const pages: { path: string; lastModified?: string; only?: readonly string[] }[] = [
    ...(id === 0
      ? [
          ...[...STATIC_PAGES, '/blog', '/deadlines', '/checklist', '/institutions', ...listPages(items), ...countriesWithDeadlines().flatMap((c) => [`/deadlines/${c.country.toLowerCase()}`, ...monthsOfCountry(c.country).map((m) => `/deadlines/${c.country.toLowerCase()}/${m.month}`)]), ...GUIDES.map((g) => `/countries/${g.country.toLowerCase()}`), ...studyCountries().map((c) => `/study/${c.toLowerCase()}`), ...COMBOS.map((c) => `/study/${c.country.toLowerCase()}/${fieldSlug(c.code)}`)].map((path) => ({ path })),
          ...publishedArticles().map((a) => ({ path: `/blog/${a.slug}`, lastModified: a.updated, only: articleLocales(a, routing.locales) })),
        ]
      : []),
    // thin pages and pages of schools for children carry noindex: the sitemap lists only the pages offered to search engines
    ...slice.filter((i) => !isListedOutOfIndex(i.country, i.slug)).map((i) => ({ path: `/institutions/${i.country.toLowerCase()}/${i.slug}` })),
  ];
  // every page in each language it is offered in (institution pages: ru/en only; an article: only where it is translated)
  return pages.flatMap(({ path, lastModified, only }) => {
    const locales = indexedLocalesOf(path, only);
    return locales.map((l) => ({ url: `${base}/${l}${path}`, alternates: alternates(locales, path), ...(lastModified ? { lastModified } : {}) }));
  });
}
