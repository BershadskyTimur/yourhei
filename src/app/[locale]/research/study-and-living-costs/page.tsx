import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { AUTHOR_LATIN_NAME, AUTHOR_PATH } from '@/lib/about/author';
import { guideOf } from '@/lib/countries-guide/guides';
import { LIVING_CHECKED, RATES_DATE, RATES_SOURCE, RESEARCH_PATH, RESEARCH_PUBLISHED, TUITION_BUILT, studyCostRows, type StudyCostRow } from '@/lib/research/study-cost';
import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { articleLd, authorRef, personLd } from '@/lib/seo/structured';
import { siteUrl } from '@/lib/site-url';

// The study cost research page: one table built only from data the site already has (src/lib/research/study-cost.ts).
// Written in Russian and English; the other languages show the English text and carry "noindex" (src/config/seo.ts).

type Params = Promise<{ locale: string }>;

const th = 'border-b border-line px-3 py-2 text-left text-sm font-semibold text-muted';
const td = 'border-b border-line px-3 py-2 align-top text-base';
const link = 'font-medium text-accent-text underline underline-offset-4';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Research' });
  return seoMetadata({ locale, path: RESEARCH_PATH, title: t('seoTitle'), description: trimDescription(t('description')), type: 'article', published: RESEARCH_PUBLISHED, modified: RESEARCH_PUBLISHED });
}

export default async function StudyCostPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Research');
  const tAuthor = await getTranslations('Author');
  const tCountries = await getTranslations('Countries');
  const lang = locale === 'ru' ? 'ru' : 'en';
  const author = tAuthor('name');
  const regions = new Intl.DisplayNames([locale], { type: 'region' });
  const country = (c: string) => regions.of(c) ?? c;
  const date = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  const num = new Intl.NumberFormat(locale);
  // the visa amounts keep their cents (the official figure, 1 130,77 €); everything else is rounded to a unit
  const money = (amount: number, currency: string, cents = false) => new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: cents ? 2 : 0 }).format(amount);
  const usd = (v: number | null) => (v === null ? null : money(v, 'USD'));
  const noData = <span className="whitespace-nowrap text-muted">{t('noData')}</span>;
  const cityName = (c: { en: string; ru?: string }) => (lang === 'ru' && c.ru) || c.en;

  const rows = studyCostRows();
  const full = rows.filter((r) => r.year);
  const withLiving = rows.filter((r) => r.living).sort((a, b) => (a.living!.usd ?? 0) - (b.living!.usd ?? 0));
  const cheapest = full[0];
  const dearest = full[full.length - 1];
  const lowLiving = withLiving[0];
  const highLiving = withLiving[withLiving.length - 1];

  const url = `${siteUrl()}/${locale}${RESEARCH_PATH}`;
  const csv = '/research/study-and-living-costs.csv';
  const withUsd = (amount: number, currency: string, inUsd: number | null, cents = false) => (
    <>
      <span className="whitespace-nowrap">{money(amount, currency, cents)}</span>
      {currency !== 'USD' && inUsd !== null && <span className="block text-sm text-muted">{t('inUsd', { usd: money(inUsd, 'USD') })}</span>}
    </>
  );
  const livingCell = (r: StudyCostRow) =>
    r.living
      ? r.living.cities.map((c, i) => (
          <span key={c.en} className="block">
            {r.living!.cities.length > 1 && <span className="text-sm text-muted">{cityName(c)}: </span>}
            {i === 0 ? withUsd(c.amount, r.living!.currency, r.living!.usd, true) : <span className="whitespace-nowrap">{money(c.amount, r.living!.currency, true)}</span>}
          </span>
        ))
      : noData;

  const dataset = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: t('title'),
    description: t('description'),
    url,
    inLanguage: locale,
    isAccessibleForFree: true,
    temporalCoverage: '2026/2027',
    dateModified: RESEARCH_PUBLISHED,
    spatialCoverage: rows.map((r) => ({ '@type': 'Country', name: regions.of(r.country) ?? r.country })),
    creator: authorRef(locale, AUTHOR_LATIN_NAME),
    distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${siteUrl()}${csv}` },
    variableMeasured: [t('colTuition'), t('colLiving'), t('colYear')],
  };

  return (
    <article className="mx-auto max-w-5xl px-4 py-12">
      <Breadcrumbs locale={locale} crumbs={[{ name: 'YourHEI', path: '' }, { name: tCountries('listTitle'), path: '/countries' }, { name: t('seoTitle'), path: RESEARCH_PATH }]} />
      <JsonLd data={articleLd({ locale, path: RESEARCH_PATH, title: t('seoTitle'), description: t('description'), published: RESEARCH_PUBLISHED, modified: RESEARCH_PUBLISHED, author: AUTHOR_LATIN_NAME })} />
      <JsonLd data={dataset} />
      <JsonLd data={personLd(locale, AUTHOR_LATIN_NAME, tAuthor('role'), tAuthor('bio'))} />

      <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-text sm:text-4xl [nav+&]:mt-3">{t('title')}</h1>
      <p className="mt-3 text-sm text-muted">
        {t.rich('byline', {
          author: (chunks) => <Link href={AUTHOR_PATH} rel="author" className="font-medium text-text underline underline-offset-4">{chunks}</Link>,
          name: author,
          date: date(RESEARCH_PUBLISHED),
        })}
      </p>
      {lang === 'en' && locale !== 'en' && <p className="mt-4 rounded-lg border border-line bg-accent-soft px-4 py-3 text-sm font-medium text-text">{t('onlyRuEn')}</p>}
      <p className="mt-4 max-w-3xl text-lg text-muted">{t('description')}</p>

      <section className="mt-8 max-w-3xl" aria-labelledby="findings-title">
        <h2 id="findings-title" className="text-2xl font-semibold text-text">{t('findingsTitle')}</h2>
        <ul className="mt-3 list-disc space-y-2 ps-6 text-lg leading-relaxed">
          {cheapest && <li>{t('findingCheapest', { count: full.length, country: country(cheapest.country), usd: usd(cheapest.year!.usd) ?? '' })}</li>}
          {dearest && dearest !== cheapest && <li>{t('findingDearest', { country: country(dearest.country), usd: usd(dearest.year!.usd) ?? '' })}</li>}
          {lowLiving && highLiving && (
            <li>{t('findingLiving', { low: usd(lowLiving.living!.usd) ?? '', lowCountry: country(lowLiving.country), high: usd(highLiving.living!.usd) ?? '', highCountry: country(highLiving.country) })}</li>
          )}
          <li>{t('findingUs')}</li>
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="year-title">
        <h2 id="year-title" className="text-2xl font-semibold text-text">{t('yearTitle')}</h2>
        <p className="mt-2 text-base text-muted">{t('yearIntro')}</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[36rem] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>#</th>
                <th scope="col" className={th}>{t('colCountry')}</th>
                <th scope="col" className={th}>{t('colTuition')}</th>
                <th scope="col" className={th}>{t('colLiving')}</th>
                <th scope="col" className={th}>{t('colYear')}</th>
              </tr>
            </thead>
            <tbody>
              {full.map((r, i) => (
                <tr key={r.country}>
                  <td className={td}>{num.format(i + 1)}</td>
                  <th scope="row" className={`${td} text-left font-normal`}>{country(r.country)}</th>
                  <td className={td}>{withUsd(r.tuition!.median, r.tuition!.currency, r.tuition!.usd)}</td>
                  <td className={td}>{withUsd(r.living!.cities[0].amount, r.living!.currency, r.living!.usd, true)}</td>
                  <td className={`${td} font-semibold`}>{withUsd(r.year!.total, r.year!.currency, r.year!.usd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="all-title">
        <h2 id="all-title" className="text-2xl font-semibold text-text">{t('allTitle')}</h2>
        <p className="mt-2 text-base text-muted">{t('allIntro')}</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[52rem] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>{t('colCountry')}</th>
                <th scope="col" className={th}>{t('colTuition')}</th>
                <th scope="col" className={th}>{t('colRange')}</th>
                <th scope="col" className={th}>{t('colInstitutions')}</th>
                <th scope="col" className={th}>{t('colLiving')}</th>
                <th scope="col" className={th}>{t('colRule')}</th>
                <th scope="col" className={th}>{t('colGuide')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.country}>
                  <th scope="row" className={`${td} text-left font-normal`}>{country(r.country)}</th>
                  <td className={td}>{r.tuition ? withUsd(r.tuition.median, r.tuition.currency, r.tuition.usd) : r.fewInstitutions !== null ? <span className="text-muted">{t('fewInstitutions')}</span> : noData}</td>
                  <td className={`${td} whitespace-nowrap`}>{r.tuition ? `${money(r.tuition.p25, r.tuition.currency)} – ${money(r.tuition.p75, r.tuition.currency)}` : noData}</td>
                  <td className={td}>{r.tuition ? num.format(r.tuition.institutions) : r.fewInstitutions !== null ? num.format(r.fewInstitutions) : noData}</td>
                  <td className={td}>{livingCell(r)}</td>
                  <td className={`${td} whitespace-nowrap`}>{r.living ? r.living.year : noData}</td>
                  <td className={td}>
                    {guideOf(r.country) && <Link href={`/countries/${r.country.toLowerCase()}`} className={`${link} block`}>{t('guide')}</Link>}
                    {(r.tuition || r.fewInstitutions !== null) && <Link href={`/institutions/${r.country.toLowerCase()}`} className={`${link} block`}>{t('list')}</Link>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          <a href={csv} download className="inline-flex h-12 items-center rounded-lg bg-accent px-6 text-base font-medium text-on-accent hover:opacity-90">{t('csv')}</a>
        </p>
        <p className="mt-3 max-w-3xl text-sm text-muted">{t('usdNote', { date: date(RATES_DATE) })}</p>
      </section>

      <div className="mt-10 max-w-3xl space-y-10 text-lg leading-relaxed">
        <section aria-labelledby="method-title">
          <h2 id="method-title" className="text-2xl font-semibold text-text">{t('methodTitle')}</h2>
          <div className="mt-3 space-y-3">
            <p>{t('method1')}</p>
            <p>{t('method2')}</p>
            <p>{t('method3')}</p>
            <p>{t('method4')}</p>
            <p>{t('method5', { tuitionDate: date(TUITION_BUILT), livingDate: date(LIVING_CHECKED) })}</p>
          </div>
        </section>

        <section aria-labelledby="limits-title">
          <h2 id="limits-title" className="text-2xl font-semibold text-text">{t('limitsTitle')}</h2>
          <ul className="mt-3 list-disc space-y-2 ps-6">
            <li>{t('limit1')}</li>
            <li>{t('limit2')}</li>
            <li>{t('limit3')}</li>
            <li>{t('limit4')}</li>
          </ul>
        </section>

        <section aria-labelledby="sources-title">
          <h2 id="sources-title" className="text-2xl font-semibold text-text">{t('sourcesTitle')}</h2>
          <ul className="mt-3 space-y-2 text-base">
            <li>
              {t('sourcesTuition')} <Link href="/methodology" className={link}>{t('methodologyLink')}</Link>
            </li>
            <li>
              <a href={RATES_SOURCE} target="_blank" rel="noopener noreferrer" className={link}>{t('sourcesRates')}</a>, {date(RATES_DATE)}
            </li>
            <li>
              {t('sourcesVisa')}
              <ul className="mt-2 list-disc space-y-1 ps-6">
                {rows.filter((r) => r.living).map((r) => (
                  <li key={r.country}>
                    <a href={r.living!.url} target="_blank" rel="noopener noreferrer" className={link}>{country(r.country)}</a>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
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
