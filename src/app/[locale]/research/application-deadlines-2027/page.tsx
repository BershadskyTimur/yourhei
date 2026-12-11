import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { JsonLd } from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import { dateBeforeStop } from '@/lib/date-text';
import { routing } from '@/i18n/routing';
import { AUTHOR_LATIN_NAME, AUTHOR_PATH } from '@/lib/about/author';
import { DEADLINE_STUDY_DATA, DEADLINE_STUDY_PATH, DEADLINE_STUDY_PUBLISHED, deadlineStudy } from '@/lib/research/deadlines-2027';
import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { articleLd, authorRef, personLd } from '@/lib/seo/structured';
import { siteUrl } from '@/lib/site-url';

// When applications for 2027 close: counts from the deadline calendar (src/lib/research/deadlines-2027.ts). Written in Russian
// and English; the other languages show the English text and carry "noindex" (src/config/seo.ts).

type Params = Promise<{ locale: string }>;

const th = 'border-b border-line px-3 py-2 text-left text-sm font-semibold text-muted';
const td = 'border-b border-line px-3 py-2 align-top text-base';
const link = 'font-medium text-accent-text underline underline-offset-4';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'DeadlineStudy' });
  return seoMetadata({ locale, path: DEADLINE_STUDY_PATH, title: t('seoTitle'), description: trimDescription(t('description')), type: 'article', published: DEADLINE_STUDY_PUBLISHED, modified: DEADLINE_STUDY_PUBLISHED });
}

export default async function DeadlineStudyPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('DeadlineStudy');
  const tAuthor = await getTranslations('Author');
  const tDeadlines = await getTranslations('Deadlines');
  const author = tAuthor('name');
  const regions = new Intl.DisplayNames([locale], { type: 'region' });
  const country = (c: string) => regions.of(c) ?? c;
  const day = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  const month = (m: string) => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${m}-01T00:00:00Z`));
  const num = new Intl.NumberFormat(locale);

  const study = deadlineStudy();
  const url = `${siteUrl()}/${locale}${DEADLINE_STUDY_PATH}`;
  const csvPath = '/research/application-deadlines-2027.csv';
  const dataset = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: t('title'),
    description: t('description'),
    url,
    inLanguage: locale,
    isAccessibleForFree: true,
    temporalCoverage: '2027',
    dateModified: DEADLINE_STUDY_PUBLISHED,
    spatialCoverage: study.countries.map((c) => ({ '@type': 'Country', name: country(c.country) })),
    creator: authorRef(locale, AUTHOR_LATIN_NAME),
    distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${siteUrl()}${csvPath}` },
  };

  return (
    <article className="mx-auto max-w-5xl px-4 py-12">
      <Breadcrumbs locale={locale} crumbs={[{ name: 'YourHEI', path: '' }, { name: tDeadlines('title'), path: '/deadlines' }, { name: t('seoTitle'), path: DEADLINE_STUDY_PATH }]} />
      <JsonLd data={articleLd({ locale, path: DEADLINE_STUDY_PATH, title: t('seoTitle'), description: t('description'), published: DEADLINE_STUDY_PUBLISHED, modified: DEADLINE_STUDY_PUBLISHED, author: AUTHOR_LATIN_NAME })} />
      <JsonLd data={dataset} />
      <JsonLd data={personLd(locale, AUTHOR_LATIN_NAME, tAuthor('role'), tAuthor('bio'))} />

      <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-text sm:text-4xl [nav+&]:mt-3">{t('title')}</h1>
      <p className="mt-3 text-sm text-muted">
        {t.rich('byline', {
          author: (chunks) => <Link href={AUTHOR_PATH} rel="author" className="font-medium text-text underline underline-offset-4">{chunks}</Link>,
          name: author,
          date: day(DEADLINE_STUDY_PUBLISHED),
        })}
      </p>
      {locale !== 'ru' && locale !== 'en' && <p className="mt-4 rounded-lg border border-line bg-accent-soft px-4 py-3 text-sm font-medium text-text">{t('onlyRuEn')}</p>}
      <p className="mt-4 max-w-3xl text-lg text-muted">{t('description')}</p>

      <section className="mt-8 max-w-3xl" aria-labelledby="findings-title">
        <h2 id="findings-title" className="text-2xl font-semibold text-text">{t('findingsTitle')}</h2>
        <ul className="mt-3 list-disc space-y-2 ps-6 text-lg leading-relaxed">
          {study.busiestDay && <li>{t('findingDay', { date: dateBeforeStop(day(study.busiestDay.date)), count: num.format(study.busiestDay.institutions), total: num.format(study.institutions) })}</li>}
          {study.countries.map((c) => (
            <li key={c.country}>
              {c.first === c.last
                ? t('findingOneDay', { country: country(c.country), count: num.format(c.institutions), date: dateBeforeStop(day(c.first)) })
                : t('findingCountry', { country: country(c.country), count: num.format(c.institutions), month: month(c.peak.month), peak: num.format(c.peak.institutions), last: dateBeforeStop(day(c.last)) })}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="table-title">
        <h2 id="table-title" className="text-2xl font-semibold text-text">{t('tableTitle')}</h2>
        <p className="mt-2 text-base text-muted">{t('tableIntro')}</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface" tabIndex={0} role="region" aria-labelledby="table-title">
          <table className="w-full min-w-[36rem] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>{t('colMonth')}</th>
                {study.countries.map((c) => (
                  <th key={c.country} scope="col" className={th}>
                    <Link href={`/deadlines/${c.country.toLowerCase()}`} className={link}>{country(c.country)}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {study.months.map((m) => (
                <tr key={m}>
                  <th scope="row" className={`${td} whitespace-nowrap text-left font-normal`}>{month(m)}</th>
                  {study.countries.map((c) => (
                    <td key={c.country} className={`${td} ${c.peak.month === m ? 'bg-accent-soft font-semibold' : ''}`}>
                      {c.months[m] ? num.format(c.months[m]) : <span className="text-muted">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className={`${td} text-left`}>{t('rowTotal')}</th>
                {study.countries.map((c) => (
                  <td key={c.country} className={`${td} font-semibold`}>{num.format(c.institutions)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          <a href={csvPath} download className="inline-flex h-12 items-center rounded-lg bg-accent px-6 text-base font-medium text-on-accent hover:opacity-90">{t('csv')}</a>
        </p>
      </section>

      <div className="mt-10 max-w-3xl space-y-10 text-lg leading-relaxed">
        <section aria-labelledby="method-title">
          <h2 id="method-title" className="text-2xl font-semibold text-text">{t('methodTitle')}</h2>
          <div className="mt-3 space-y-3">
            <p>{t('method1', { date: day(DEADLINE_STUDY_DATA) })}</p>
            <p>{t('method2')}</p>
            <p>{t('method3')}</p>
            <p>
              <Link href="/methodology" className={link}>{t('methodologyLink')}</Link>
              {' · '}
              <Link href="/deadlines" className={link}>{t('calendarLink')}</Link>
              {' · '}
              <Link href="/research/study-and-living-costs" className={link}>{t('costLink')}</Link>
            </p>
          </div>
        </section>
        <section aria-labelledby="cite-title">
          <h2 id="cite-title" className="text-2xl font-semibold text-text">{t('citeTitle')}</h2>
          <p className="mt-3 rounded-lg border border-line bg-surface px-4 py-3 text-base">{t('citeText', { title: t('seoTitle'), url })}</p>
        </section>
        <section aria-labelledby="author-title">
          <h2 id="author-title" className="text-2xl font-semibold text-text">{t('authorTitle')}</h2>
          <p className="mt-3 text-base">
            {t.rich('authorText', { author: (chunks) => <Link href={AUTHOR_PATH} rel="author" className={link}>{chunks}</Link>, name: author })}{' '}
            <Link href="/contact" className={link}>{t('contact')}</Link>
          </p>
        </section>
      </div>
    </article>
  );
}
