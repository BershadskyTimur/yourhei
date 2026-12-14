import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { placeIn } from '@/lib/seo/place';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/PageShell';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { JsonLd } from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { COUNTRY_CODES } from '@/lib/countries';
import { guideOf } from '@/lib/countries-guide/guides';
import { combosOfCountry, fieldSlug } from '@/lib/study/combos';
import { countryFacts } from '@/lib/study/country-facts';
import { getListCountries } from '@/lib/institutions/country-list';
import { pickLocalized } from '@/lib/institutions/localized';
import { RESEARCH_PATH } from '@/lib/research/study-cost';
import { isOfferedStudyCountry, isOfferedStudyField } from '@/lib/seo/offered-pages';
import { faqPageLd, type FaqEntry } from '@/lib/seo/structured';
import { iscedEntry, labelFor } from '@/lib/survey/references';

export const revalidate = 86400;

// Without this line the page was built again for every visitor (Cache-Control: no-store, checked 08.11.2026): now each
// country is built on the first visit and kept for a day, like the field pages under it.
export function generateStaticParams() {
  return [];
}

type Params = Promise<{ locale: string; country: string }>;

const link = 'font-semibold text-accent-text underline underline-offset-4';
const listLink = 'py-1 text-accent-text underline underline-offset-4';
const heading = 'text-xl font-semibold text-text';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, country } = await params;
  const code = country.toUpperCase();
  if (!hasLocale(routing.locales, locale) || !COUNTRY_CODES.has(code) || combosOfCountry(code).length === 0) return {};
  const t = await getTranslations({ locale, namespace: 'Study' });
  const name = new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code;
  const combos = combosOfCountry(code);
  const fields = combos.length;
  const programmes = combos.reduce((n, c) => n + c.programmes, 0);
  return seoMetadata({ locale, path: `/study/${country.toLowerCase()}`, title: t('hubTitle', { country: name, place: placeIn(locale, code, name) }), description: trimDescription((await getTranslations({ locale, namespace: 'Seo' }))('studyHubDescription', { fields, programmes, place: placeIn(locale, code, name) })), noindex: !isOfferedStudyCountry(code) });
}

/** Studying in a country: what it costs, the next application dates, the best-known institutions and the fields of study. */
export default async function StudyCountryPage({ params }: { params: Params }) {
  const { locale, country } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const code = country.toUpperCase();
  const combos = combosOfCountry(code);
  if (!COUNTRY_CODES.has(code) || combos.length === 0) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Study');
  const tHome = await getTranslations('Home');
  const tList = await getTranslations('InstitutionsList');
  const tCountries = await getTranslations('Countries');
  const tResearch = await getTranslations('Research');
  const name = new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code;
  const place = placeIn(locale, code, name);
  const cc = code.toLowerCase();
  const collator = new Intl.Collator(locale);
  const fields = combos
    .map((c) => ({ ...c, label: labelFor(iscedEntry(c.code) ?? { en: c.code }, locale) }))
    .sort((a, b) => b.programmes - a.programmes || collator.compare(a.label, b.label));
  const programmes = combos.reduce((n, c) => n + c.programmes, 0);
  const hasList = (await getListCountries()).some((c) => c.country === code);
  const hasGuide = guideOf(code) !== null;

  const { benchmark, living, budget, dates, next, ranked } = countryFacts(code);
  const num = new Intl.NumberFormat(locale);
  // the visa amounts keep their cents (the official figure, 1 130,77 €), as on the research page
  const money = (amount: number, currency: string, cents = false) => new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: cents ? 2 : 0 }).format(amount);
  const dateText = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  const day = (iso: string) => dateText.format(new Date(`${iso}T00:00:00Z`));

  // the figures as questions and answers: the same words for people and in the markup
  const faq: (FaqEntry & { source?: string })[] = [];
  if (benchmark) faq.push({ question: t('qTuition', { place }), answer: t('aTuition', { count: num.format(benchmark.institutions), median: money(benchmark.median, benchmark.currency), p25: money(benchmark.p25, benchmark.currency), p75: money(benchmark.p75, benchmark.currency) }) });
  if (living) faq.push({ question: t('qLiving', { place }), answer: t('aLiving', { amount: money(living.amount, living.currency, true), year: living.year }), source: living.url });
  if (budget) faq.push({ question: t('qBudget', { place }), answer: t('aBudget', { total: money(budget.total, budget.currency) }) });
  if (dates.length > 0) faq.push({ question: t('qDeadline', { place }), answer: t('aDeadline', { date: day(dates[0].d), count: num.format(dates.length) }) });

  const title = t('hubTitle', { country: name, place });
  // the country above this page: its list of institutions, or its guide
  const countryPath = hasList ? `/institutions/${cc}` : hasGuide ? `/countries/${cc}` : null;
  const crumbs = [{ name: 'YourHEI', path: '' }, ...(countryPath ? [{ name, path: countryPath }] : []), { name: title, path: `/study/${cc}` }];

  return (
    <PageShell title={title} trail={<Breadcrumbs locale={locale} crumbs={crumbs} />}>
      <p>{t('hubIntro', { fields: combos.length, programmes })}</p>

      {faq.length > 0 && (
        <section aria-labelledby="facts-title" className="pt-4">
          {faq.length > 1 && <JsonLd data={faqPageLd(faq)} />}
          <h2 id="facts-title" className={heading}>{t('factsTitle')}</h2>
          <div className="mt-3 space-y-4 text-base">
            {faq.map((e) => (
              <div key={e.question}>
                <h3 className="text-lg font-semibold text-text">{e.question}</h3>
                <p className="mt-1">{e.answer}</p>
                {e.source && (
                  <p className="mt-1">
                    <a href={e.source} target="_blank" rel="noopener noreferrer" className={link}>{tCountries('officialPage')}</a>
                  </p>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-base">
            <Link href={RESEARCH_PATH} className={link}>{tResearch('hubLink')}</Link>
          </p>
        </section>
      )}

      {next.length > 0 && (
        <section aria-labelledby="dates-title" className="pt-4">
          <h2 id="dates-title" className={heading}>{tCountries('deadlinesLink', { country: name, place })}</h2>
          <ul className="mt-3 space-y-2 text-base">
            {next.map((r) => (
              <li key={r.s}>
                <Link href={`/institutions/${cc}/${r.s}`} className={listLink}>{r.n}</Link>
                <span className="text-muted"> · {day(r.d)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-base">
            <Link href={`/deadlines/${cc}`} className={link}>{tCountries('deadlinesLink', { country: name, place })}</Link>
          </p>
        </section>
      )}

      {ranked.length > 0 && (
        <section aria-labelledby="ranked-title" className="pt-4">
          <h2 id="ranked-title" className={heading}>{tList('rankedTitle')}</h2>
          <p className="mt-2 text-base text-muted">{tList('rankedIntro')}</p>
          <ul className="mt-3 grid gap-x-6 gap-y-2 text-base sm:grid-cols-2">
            {ranked.map((i) => (
              <li key={i.s}>
                <Link href={`/institutions/${i.c}/${i.s}`} className={listLink}>{pickLocalized(i.names, locale).text}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="fields-title" className="pt-4">
        <h2 id="fields-title" className={heading}>{tHome('byCountry.fields')}</h2>
        <ul className="mt-3 grid gap-3 text-base sm:grid-cols-2">
          {fields.map((f) => (
            <li key={f.code}>
              {/* a field page that is closed with "noindex" in this language is listed without a link */}
              {isOfferedStudyField(code, f.code, locale) ? (
                <Link href={`/study/${cc}/${fieldSlug(f.code)}`} className="block rounded-lg border border-line bg-surface px-4 py-3 hover:bg-surface-strong">
                  <span className="font-semibold text-text">{f.label}</span>
                  <span className="block text-sm text-muted">{t('programmesCount', { count: f.programmes })}</span>
                </Link>
              ) : (
                <div className="block rounded-lg border border-line bg-surface px-4 py-3">
                  <span className="font-semibold text-text">{f.label}</span>
                  <span className="block text-sm text-muted">{t('programmesCount', { count: f.programmes })}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {(hasList || hasGuide) && (
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-base">
          {hasList && <Link href={`/institutions/${cc}`} className={link}>{tList('allInCountry', { place })}</Link>}
          {hasGuide && <Link href={`/countries/${cc}`} className={link}>{tCountries('pageTitle', { country: name, place })}</Link>}
        </p>
      )}
    </PageShell>
  );
}
