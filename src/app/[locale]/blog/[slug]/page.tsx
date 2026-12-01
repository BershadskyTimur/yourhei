import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { BlogBody } from '@/components/blog/BlogBody';
import { JsonLd } from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { articleLang, articleLocales, bodyOf, getArticle, publishedArticles, readingMinutes, relatedArticles, sectionsOf } from '@/lib/blog/posts';
import { countriesOfArticle } from '@/lib/countries-guide/guides';
import { ARTICLE_INSTITUTIONS, rankedBlocks } from '@/lib/blog/article-institutions';
import { RANKED } from '@/lib/institutions/ranked';
import { nextPerInstitution } from '@/lib/deadlines/deadlines';
import { countryLabel, placeIn } from '@/lib/seo/place';
import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { studyCountries } from '@/lib/study/combos';
import { articleLd, breadcrumbList } from '@/lib/seo/structured';
import { AUTHOR_PATH } from '@/lib/about/author';

// Articles appear on their publication day: a page is built on the first visit and rebuilt every hour.
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = getArticle(slug);
  if (!hasLocale(routing.locales, locale) || !article) return {};
  const body = bodyOf(article, locale);
  // a language that shows the English text in place of a translation is not offered to search engines (it would copy /en)
  // search engines cut a title after ~60 characters and a description after ~160: a shorter title of its own, a description cut at a sentence
  return seoMetadata({ locale, path: `/blog/${slug}`, title: body.seoTitle ?? body.title, description: trimDescription(body.description), type: 'article', published: article.published, modified: article.updated, locales: articleLocales(article, routing.locales) });
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const article = getArticle(slug);
  if (!article) notFound();
  setRequestLocale(locale);

  const t = await getTranslations('Blog');
  const body = bodyOf(article, locale);
  const lang = articleLang(article, locale);
  const published = new Set(publishedArticles().map((a) => a.slug));
  const sections = sectionsOf(body.blocks);
  const related = relatedArticles(slug);
  // the countries the article is about: a way on to their guide and to the programmes there
  const regionNames = new Intl.DisplayNames([locale], { type: 'region' });
  const withStudyPage = studyCountries();
  // and to the list of its institutions (the way search engines reach the institution pages from an article). A country with a study
  // page has institutions with programmes, so it has a list too (checked 08.11.2026: 11 of 11); this asks the database nothing, as the
  // article is rebuilt every hour in every language.
  const tList = await getTranslations('InstitutionsList');
  const countries = countriesOfArticle(slug).map((cc) => ({ cc, name: countryLabel(locale, cc, regionNames.of(cc) ?? cc), study: withStudyPage.includes(cc) }));
  // the nearest deadline of a few institutions of the article's countries (the calendar file, not the database): from an article to
  // the institution pages and the country calendar; for an article whose country has no calendar, its own list of institutions
  const tDeadlines = await getTranslations('Deadlines');
  const soon = nextPerInstitution(countriesOfArticle(slug), 6);
  const soonCountries = [...new Set(soon.map((r) => r.c))];
  const own = ARTICLE_INSTITUTIONS[slug] ?? null;
  const ownPlace = own ? placeIn(locale, own.country, countryLabel(locale, own.country, regionNames.of(own.country) ?? own.country)) : '';
  // the ranked institutions of the article's country (offered to search engines, best first; a file, no database read)
  const rankedOfArticle = rankedBlocks(slug, countriesOfArticle(slug), RANKED).map((b) => ({ ...b, place: placeIn(locale, b.country, countryLabel(locale, b.country, regionNames.of(b.country) ?? b.country)) }));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  const day = (iso: string) => date.format(new Date(`${iso}T00:00:00Z`));

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <JsonLd data={articleLd({ locale, path: `/blog/${slug}`, title: body.title, description: body.description, published: article.published, modified: article.updated, author: t('author') })} />
      <JsonLd data={breadcrumbList(locale, [{ name: 'YourHEI', path: '' }, { name: t('title'), path: '/blog' }, { name: body.title, path: `/blog/${slug}` }])} />

      <p className="text-sm">
        <Link href="/blog" className="font-semibold text-accent-text underline underline-offset-4">← {t('backToList')}</Link>
      </p>
      <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl">{body.title}</h1>
      <p className="mt-4 text-sm text-muted">
        <Link href={AUTHOR_PATH} rel="author" className="font-medium text-text underline underline-offset-4">{t('author')}</Link>
        <span aria-hidden="true"> · </span>
        <time dateTime={article.published}>{t('published', { date: day(article.published) })}</time>
        {article.updated !== article.published && (
          <>
            <span aria-hidden="true"> · </span>
            <time dateTime={article.updated}>{t('updated', { date: day(article.updated) })}</time>
          </>
        )}
        <span aria-hidden="true"> · </span>
        {t('readMinutes', { count: readingMinutes(body.blocks) })}
      </p>
      {locale !== 'ru' && locale !== 'en' && <p className="mt-4 rounded-lg border border-line bg-accent-soft px-4 py-3 text-sm font-medium text-text">{lang === 'en' ? t('onlyRuEn') : t('machineTranslated')}</p>}

      {sections.length >= 3 && (
        <nav aria-label={t('toc')} className="mt-6 rounded-lg border border-line bg-surface p-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t('toc')}</p>
          <ol className="mt-2 space-y-1 text-base">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} lang={lang} className="underline-offset-4 hover:underline">{s.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div lang={lang} className="mt-8 space-y-5 text-lg leading-relaxed">
        <BlogBody blocks={body.blocks} lang={lang} published={published} />
      </div>

      <p className="mt-10 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">{t('disclaimer')}</p>

      {countries.length > 0 && (
        <section className="mt-12" aria-labelledby="countries-title">
          <h2 id="countries-title" className="text-xl font-semibold text-text">{t('countriesTitle')}</h2>
          <ul className="mt-3 space-y-2">
            {countries.map((c) => (
              <li key={c.cc} className="flex flex-wrap gap-x-4 gap-y-1">
                <Link href={`/countries/${c.cc.toLowerCase()}`} className="font-semibold text-accent-text underline underline-offset-4">{t('countryGuideLink', { country: c.name })}</Link>
                {c.study && <Link href={`/study/${c.cc.toLowerCase()}`} className="font-semibold text-accent-text underline underline-offset-4">{t('countryStudyLink', { country: c.name })}</Link>}
                {c.study && <Link href={`/institutions/${c.cc.toLowerCase()}`} className="font-semibold text-accent-text underline underline-offset-4">{tList('allInCountry', { place: placeIn(locale, c.cc, c.name) })}</Link>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {soon.length > 0 && (
        <section className="mt-12" aria-labelledby="deadlines-title">
          <h2 id="deadlines-title" className="text-xl font-semibold text-text">{t('deadlinesTitle')}</h2>
          <ul className="mt-3 space-y-2">
            {soon.map((r) => (
              <li key={`${r.c}/${r.s}`}>
                <Link href={`/institutions/${r.c.toLowerCase()}/${r.s}`} className="font-semibold text-accent-text underline underline-offset-4">{r.n}</Link>
                <span className="text-muted"> — {day(r.d)}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-3 space-y-1">
            {soonCountries.map((cc) => (
              <li key={cc}>
                <Link href={`/deadlines/${cc.toLowerCase()}`} className="font-semibold text-accent-text underline underline-offset-4">{tDeadlines('countryTitle', { country: countryLabel(locale, cc, regionNames.of(cc) ?? cc) })}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {own && (
        <section className="mt-12" aria-labelledby="institutions-title">
          <h2 id="institutions-title" className="text-xl font-semibold text-text">{t('institutionsTitle', { place: ownPlace })}</h2>
          <ul className="mt-3 space-y-2">
            {own.items.map((i) => (
              <li key={i.slug}>
                <Link href={`/institutions/${own.country.toLowerCase()}/${i.slug}`} className="font-semibold text-accent-text underline underline-offset-4">{(locale === 'ru' && i.names.ru) || i.names.en}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {rankedOfArticle.map((b) => (
        <section key={b.country} className="mt-12" aria-labelledby={`ranked-${b.country}`}>
          <h2 id={`ranked-${b.country}`} className="text-xl font-semibold text-text">{t('rankedTitle', { place: b.place })}</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {b.items.map((i) => (
              <li key={i.s}>
                <Link href={`/institutions/${i.c}/${i.s}`} className="font-semibold text-accent-text underline underline-offset-4">{(i.names[locale] ?? i.names.en ?? i.s).split(';')[0].trim()}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {related.length > 0 && (
        <section className="mt-12" aria-labelledby="related-title">
          <h2 id="related-title" className="text-xl font-semibold text-text">{t('related')}</h2>
          <ul className="mt-3 space-y-2">
            {related.map((a) => (
              <li key={a.slug}>
                <Link href={`/blog/${a.slug}`} className="font-semibold text-accent-text underline underline-offset-4">{bodyOf(a, locale).title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
