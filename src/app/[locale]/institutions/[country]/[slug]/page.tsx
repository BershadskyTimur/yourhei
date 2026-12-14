import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { dateBeforeStop } from '@/lib/date-text';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ProgramCard, ProgramLine, ProgramSourceLine, examLabel, hasRequirements, sourceKey } from '@/components/ProgramCard';
import { ReportError } from '@/components/ReportError';
import { ReviewForm } from '@/components/ReviewForm';
import { TrackedLink } from '@/components/TrackedLink';
import { ClaimInstitution } from '@/components/cabinet/ClaimInstitution';
import { SideAds } from '@/components/SideAds';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { TypeDot } from '@/components/TypeDot';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { articleSlugsOf, guideOf } from '@/lib/countries-guide/guides';
import { getInstitutionDetail } from '@/lib/institutions/detail';
import { getSimilarInstitutions } from '@/lib/institutions/similar';
import { sourceOf } from '@/lib/institutions/sources';
import { countriesWithDeadlines, monthsOfCountry } from '@/lib/deadlines/deadlines';
import { bodyOf, getArticle } from '@/lib/blog/posts';
import { pickLocalized, pickText } from '@/lib/institutions/localized';
import { JsonLd } from '@/components/JsonLd';
import { fitTitle, seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { hasPrices, institutionFacts, levelRows } from '@/lib/seo/institution-faq';
import { countryLabel, placeIn, seoCity } from '@/lib/seo/place';
import { getListCountries } from '@/lib/institutions/country-list';
import { formatTuitionForTitle, formatTuitionRange, tuitionYear, typicalYearly } from '@/lib/seo/tuition-range';
import { compareWithCountry, yearBudget, type PriceBand } from '@/lib/institutions/cost-modules';
import { ConvertedYearly } from '@/components/ConvertedYearly';
import { composeDescription, institutionTitleCandidates } from '@/lib/seo/institution-meta';
import { groupPrograms } from '@/lib/institutions/program-list';
import { isPlainProgram, withoutLevelSuffix } from '@/lib/institutions/plain-programs';
import { isIndexableInstitution } from '@/lib/seo/institution-index';
import { isRanked } from '@/lib/institutions/ranked';
import { faqPageLd, institutionLd, type FaqEntry } from '@/lib/seo/structured';
import { comboOf, fieldSlug, studyCountries } from '@/lib/study/combos';
import { iscedEntry, labelFor } from '@/lib/survey/references';
import { ClientMessages } from '@/i18n/ClientMessages';

// The data of one institution changes rarely; a page is rebuilt at most once a week (bots visit thousands of these pages,
// and since 30.11.2026 Supabase counts every rebuild read against the 5 GB monthly egress of the free plan).
export const revalidate = 604800;

// No institution page is built in advance (there are thousands), but with this line each page is built on the first visit,
// kept in the page cache and rebuilt once a week (revalidate above), instead of being built again for every visitor.
export function generateStaticParams() {
  return [];
}

type Params = Promise<{ locale: string; country: string; slug: string }>;

const LEVEL_ORDER = ['school', 'college', 'foundation', 'bachelor', 'master', 'phd', 'language_course'];
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const BAND_KEYS: Record<PriceBand, 'bandTop10' | 'bandTop25' | 'bandMiddle' | 'bandLow25' | 'bandLow10'> = { top10: 'bandTop10', top25: 'bandTop25', middle: 'bandMiddle', low25: 'bandLow25', low10: 'bandLow10' };

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, country, slug } = await params;
  const institution = await getInstitutionDetail(country, slug);
  if (!institution || !hasLocale(routing.locales, locale)) return { title: undefined };
  const t = await getTranslations({ locale, namespace: 'Seo' });
  const tLevel = await getTranslations({ locale, namespace: 'Survey.q.level.options' });
  const name = pickLocalized(institution.names, locale).text;
  const city = seoCity(pickLocalized(institution.city, locale).text);
  const countryName = new Intl.DisplayNames([locale], { type: 'region' }).of(institution.country) ?? institution.country;
  const levelNames = LEVEL_ORDER.filter((l) => institution.programs.some((p) => p.level === l)).map((l) => tLevel(l as 'bachelor'));
  // ru and en write the levels in the middle of a sentence ("уровни: бакалавриат"); other languages keep their own case (German
  // nouns), and so do short forms ("PhD")
  const lower = (l: string) => (/^\p{Lu}[\p{Ll}'’-]*(?=\s|$)/u.test(l) ? l[0].toLocaleLowerCase(locale) + l.slice(1) : l);
  const levels = (locale === 'ru' || locale === 'en' ? levelNames.map(lower) : levelNames).join(', ');
  const countryText = countryLabel(locale, institution.country, countryName ?? institution.country);
  const place = [city, countryText].filter(Boolean).join(', ');
  // The facts the page itself shows (price for students from abroad with the year it is for, next deadline, languages):
  // the title promises only what is known (SEO audit of 9 Nov 2026), the description says the figures.
  const info = institutionFacts(institution.programs, LEVEL_ORDER, new Date().toISOString().slice(0, 10));
  const year = info.tuition ? tuitionYear(institution.programs) : null;
  const count = institution.programs.length;
  const allFree = count > 0 && info.freeCount === count;
  const langNames = new Intl.DisplayNames([locale], { type: 'language' });
  const first = info.tuition
    ? t('institutionDescriptionFee', { name, place, range: formatTuitionRange(locale, info.tuition), year: year ?? '' }).replace(' ()', '').replace('（）', '')
    : t(allFree ? 'institutionDescriptionFree' : 'institutionDescriptionNoFee', { name, place, count, levels });
  const description = composeDescription([
    first,
    // a date that ends with a dot ("21 января 2027 г.") does not get a second one
    info.deadlines[0] && t('institutionDescriptionDeadline', { date: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${info.deadlines[0]}T00:00:00Z`)) }).replace(/\.\.$/, '.'),
    info.tuition && t('institutionDescriptionProgrammes', { count, levels }),
    info.languages.length > 0 && t('institutionDescriptionLanguages', { languages: info.languages.slice(0, 3).map((l) => langNames.of(l) ?? l).join(', ') }),
    institution.website && t('institutionDescriptionSite'),
  ]);
  return seoMetadata({
    locale,
    path: `/institutions/${country}/${slug}`,
    // people search "<institution> стоимость / fees": the title names the year of the prices, and without prices does not promise them
    title: fitTitle(
      institutionTitleCandidates((key, values) => t(key as 'institutionTitleFee', values), {
        name,
        original: institution.names.original,
        place: city || countryText,
        fee: info.tuition !== null,
        year,
        country: countryText,
        // the lowest yearly price ("от 29 480 AUD"), or the one price; the title says only what the page shows
        price: info.tuition ? formatTuitionForTitle(locale, info.tuition, (price) => t('priceFrom', { price })) : null,
        hasDeadline: info.deadlines.length > 0,
        free: allFree,
      }),
    ),
    description: trimDescription(description),
    // A page without programmes, a school for children (K-12), or a page without any price, free programme or upcoming deadline is
    // kept out of the search results (visitors can still open it). See isIndexableInstitution.
    noindex: !isIndexableInstitution({
      type: institution.type,
      levels: institution.programs.map((p) => p.level),
      programCount: institution.programRows,
      tuition: info.tuition,
      freeCount: info.freeCount,
      deadlines: info.deadlines,
      ranked: isRanked(country, slug),
      country: institution.country,
      slug: institution.slug,
      nameEn: institution.names.en,
    }),
  });
}

/** A group of at least four programmes that differ only in the name. */
const isPlainGroup = (items: readonly Parameters<typeof isPlainProgram>[0][]) => items.length >= 4 && items.every(isPlainProgram);

export default async function InstitutionPage({ params }: { params: Params }) {
  const { locale, country, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // The list of countries that have an institution list does not depend on the institution: it is read at the same time as the
  // institution instead of after it (a page built for the first time waits for each database read in turn). The empty catch only
  // keeps a failure from being reported as unhandled when the page ends early (not found); the await below still sees it.
  const listCountries = getListCountries();
  listCountries.catch(() => {});
  const institution = await getInstitutionDetail(country, slug);
  if (!institution) notFound();
  // Similar institutions need the type of this one; they are read while the rest of the page is prepared.
  const similarInstitutions = getSimilarInstitutions(institution.country, institution.type, institution.slug, locale);

  const t = await getTranslations('Institution');
  const tFaq = await getTranslations('Institution.faq');
  const tTypes = await getTranslations('Types');
  const tReviews = await getTranslations('Reviews');
  const tCardApply = await getTranslations('Matches.card');
  const tSurvey = await getTranslations('Survey.q.level.options');
  const name = pickLocalized(institution.names, locale).text;
  const original = institution.names.original;
  const city = seoCity(pickLocalized(institution.city, locale).text); // never a county in place of the city
  const countryName = new Intl.DisplayNames([locale], { type: 'region' }).of(institution.country);
  const description = pickText(institution.description, locale);

  // one source line under the list when every programme has the same source (with the year when that is the same too) (and one note when none has requirements),
  // instead of the same lines under each card
  const sharedSource = institution.programs.length > 1 && new Set(institution.programs.map(sourceKey)).size === 1;
  const sharedYear = sharedSource && new Set(institution.programs.map((p) => p.academicYear ?? '')).size === 1;
  const noneHasRequirements = institution.programs.length > 0 && !institution.programs.some(hasRequirements);
  const byLevel = groupPrograms(institution.programs, LEVEL_ORDER, new Date().toISOString().slice(0, 10));
  const unlisted = byLevel.reduce((sum, g) => sum + g.unlisted, 0);
  const checked = institution.verifiedAt
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(institution.verifiedAt))
    : null;
  const facts: [string, string][] = [];
  if (institution.ownership) facts.push([t('ownership'), t(institution.ownership)]);
  if (institution.dormitory !== null) facts.push([t('dormitory'), institution.dormitory ? t('dormitoryYes') : t('dormitoryNo')]);
  const features = institution.features.filter((f) => t.has(`features.${f}` as 'features.exchange'));

  // Structured data for search engines (an institution with its place, site and Wikidata item).
  const structured = institutionLd({ type: institution.type, name, original, website: institution.website, country: institution.country, city, foundedYear: institution.foundedYear, wikidataId: institution.wikidataId, pagePath: `/${locale}/institutions/${country}/${slug}`, description: description.text });

  const levelLabel = (level: string) => (tSurvey.has(level as 'bachelor') ? tSurvey(level as 'bachelor') : level);
  // The price table and the questions are made from the programmes read above (no further database reads).
  const priceRows = levelRows(institution.programs, LEVEL_ORDER);
  const info = institutionFacts(institution.programs, LEVEL_ORDER, new Date().toISOString().slice(0, 10));
  const numberText = new Intl.NumberFormat(locale);
  const dateText = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  const langNames = new Intl.DisplayNames([locale], { type: 'language' });
  // Only the questions whose answer is known; the same texts go to the structured data.
  const faq: FaqEntry[] = [];
  if (info.tuition) {
    faq.push({ question: tFaq('tuitionQ', { name }), answer: [tFaq('tuitionA', { range: formatTuitionRange(locale, info.tuition) }), info.freeCount > 0 ? tFaq('freeNote', { count: info.freeCount }) : ''].filter(Boolean).join(' ') });
  } else if (info.programCount > 0 && info.freeCount === info.programCount) {
    faq.push({ question: tFaq('tuitionQ', { name }), answer: tFaq('allFree') });
  }
  if (info.deadlines.length > 0) {
    faq.push({ question: tFaq('deadlinesQ', { name }), answer: tFaq('deadlinesA', { dates: info.deadlines.map((d) => dateText.format(new Date(`${d}T00:00:00Z`))).join(', ') }) });
  }
  if (info.programCount > 0) {
    faq.push({ question: tFaq('programsQ', { name }), answer: tFaq('programsA', { programs: t('programsCount', { count: info.programCount }), levels: info.levels.map(levelLabel).join(', ') }) });
  }
  if (info.languages.length > 0) {
    faq.push({ question: tFaq('languagesQ', { name }), answer: tFaq('languagesA', { languages: info.languages.map((l) => langNames.of(l) ?? l).join(', ') }) });
  }
  if (info.scores.length > 0) {
    const scores = info.scores.map((s) => (s.min === s.max ? tFaq('scoreOne', { exam: examLabel(s.exam, locale), min: numberText.format(s.min) }) : tFaq('scoreRange', { exam: examLabel(s.exam, locale), min: numberText.format(s.min), max: numberText.format(s.max) })));
    faq.push({ question: tFaq('scoresQ', { name }), answer: tFaq('scoresA', { scores: scores.join('; ') }) });
  }
  if (institution.dormitory !== null) {
    faq.push({ question: tFaq('dormitoryQ', { name }), answer: institution.dormitory ? tFaq('dormitoryYes') : tFaq('dormitoryNo') });
  }
  // One question alone only repeats the programme list: the block needs at least two.
  const showFaq = faq.length >= 2;

  // The fields this institution teaches that have a page "Study <field> in <country>": a way on to the other institutions
  // of the country (and for search engines a link from every institution page to the field pages).
  const fieldCount = new Map<string, number>();
  for (const p of institution.programs) {
    const code = p.iscedF?.slice(0, 3);
    if (code && comboOf(institution.country, code) && iscedEntry(code)) fieldCount.set(code, (fieldCount.get(code) ?? 0) + 1);
  }
  const fieldLinks = [...fieldCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const hasGuide = guideOf(institution.country) !== null;
  // the list of all institutions of the country (only countries with enough institutions have one)
  const hasList = (await listCountries).some((c) => c.country === institution.country.toUpperCase());
  const tList = await getTranslations('InstitutionsList');
  const tDeadlines = await getTranslations('Deadlines');
  const cc = institution.country.toLowerCase();
  const place = placeIn(locale, institution.country, countryName ?? institution.country);

  // "At a glance": the price for students from abroad with the year it is for and its source, the next deadline, the programmes and
  // languages. Everything comes from the programmes already read; a fact that is not known says so instead of a number.
  const year = info.tuition ? tuitionYear(institution.programs) : null;
  const allFree = info.programCount > 0 && info.freeCount === info.programCount;
  const sourceCounts = new Map<string, number>();
  for (const p of institution.programs) if (p.source && p.tuition.length > 0) sourceCounts.set(p.source, (sourceCounts.get(p.source) ?? 0) + 1);
  const priceSource = sourceOf([...sourceCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null);
  const nextDeadline = info.deadlines[0] ?? null;
  // the month page of the deadline calendar exists only for a month that has dates in the calendar
  const deadlineMonth = nextDeadline && monthsOfCountry(institution.country).some((m) => m.month === nextDeadline.slice(0, 7)) ? nextDeadline.slice(0, 7) : null;
  const hasDeadlines = countriesWithDeadlines().some((c) => c.country === institution.country.toUpperCase());

  // links on: the country's deadline calendar, the articles about the country, institutions of the same type nearby in the list
  const articles = articleSlugsOf(institution.country)
    .map((s) => getArticle(s))
    .filter((a) => a !== null)
    .slice(0, 4)
    .map((a) => ({ slug: a.slug, title: bodyOf(a, locale).title }));
  const similar = await similarInstitutions;

  // Module A (price compared with the country) and Module B (a rough budget for a year): worked out from the programmes already read
  // and two small files (country benchmarks, visa living money); no database read, nothing shown when a figure is missing.
  const tCost = await getTranslations('InstitutionCost');
  const tCatalog = await getTranslations('Catalog');
  const typical = typicalYearly(institution.programs);
  const bench = compareWithCountry(institution.country, typical);
  const budget = yearBudget(institution.country, institution.city.en, typical, typical === null && info.programCount > 0 && info.freeCount === info.programCount);
  const money = (amount: number, currency: string) => formatTuitionRange(locale, { min: amount, max: amount, currency });

  return (
    <ClientMessages namespaces={['Institution', 'Catalog', 'ReportError', 'Reviews', 'Cabinet.claim', 'Register.errors']}>
      <SideAds>
        <JsonLd data={structured} />
        {showFaq && <JsonLd data={faqPageLd(faq)} />}
        <article className="mx-auto max-w-3xl py-12">
          <Breadcrumbs
            locale={locale}
            crumbs={[
              { name: 'YourHEI', path: '' },
              { name: tList('indexTitle'), path: '/institutions' },
              ...(hasList
                ? [{ name: countryName ?? institution.country, path: `/institutions/${institution.country.toLowerCase()}` }]
                : studyCountries().includes(institution.country)
                  ? [{ name: countryName ?? institution.country, path: `/study/${institution.country.toLowerCase()}` }]
                  : []),
              { name, path: `/institutions/${country}/${slug}` },
            ]}
          />
          <p className="[nav+&]:mt-4 flex items-center gap-3 text-sm font-medium uppercase tracking-wide text-muted">
            <TypeDot type={institution.type} />
            {tTypes(institution.type)}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text">{name}</h1>
          {original && original !== name && <p className="mt-1 text-lg text-muted">{original}</p>}
          <p className="mt-3 text-lg">{[city, countryName].filter(Boolean).join(', ')}</p>
          {guideOf(institution.country) && (
            <p className="mt-1 text-sm">
              <Link href={`/countries/${institution.country.toLowerCase()}`} className="font-medium text-accent-text underline underline-offset-4">
                {t('countryGuide', { country: countryName ?? institution.country })}
              </Link>
            </p>
          )}
          {institution.foundedYear && <p className="mt-1 text-muted">{t('founded', { year: institution.foundedYear })}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {institution.website && (
              <TrackedLink href={institution.website} meta={{ kind: 'website', country: institution.country, slug: institution.slug }} className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90">
                {t('officialSite')}
              </TrackedLink>
            )}
            <FavoriteButton institutionId={institution.id} />
          </div>

          {info.programCount > 0 && (
            <section className="mt-8" aria-labelledby="answer-title">
              <h2 id="answer-title" className="text-xl font-semibold text-text">{t('answerTitle')}</h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-line bg-surface px-4 py-3">
                  <dt className="text-sm text-muted">{t('answerTuition')}</dt>
                  <dd className="font-medium">{info.tuition ? formatTuitionRange(locale, info.tuition) : allFree ? t('free') : t('answerUnknown')}</dd>
                  {info.tuition && year && <dd className="text-sm text-muted">{t('dataYear', { year })}</dd>}
                  {info.tuition && priceSource && (
                    <dd className="text-sm text-muted">
                      {priceSource.url ? (
                        <a href={priceSource.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t('sourceLine', { source: priceSource.name })}</a>
                      ) : (
                        t('sourceLine', { source: priceSource.name })
                      )}
                    </dd>
                  )}
                </div>
                <div className="rounded-lg border border-line bg-surface px-4 py-3">
                  <dt className="text-sm text-muted">{t('answerDeadline')}</dt>
                  <dd className="font-medium">{nextDeadline ? dateText.format(new Date(`${nextDeadline}T00:00:00Z`)) : t('answerUnknown')}</dd>
                  {deadlineMonth ? (
                    <dd className="text-sm">
                      <Link href={`/deadlines/${cc}/${deadlineMonth}`} className="text-accent-text underline underline-offset-4">{t('answerDeadlineMonth')}</Link>
                    </dd>
                  ) : (
                    hasDeadlines && (
                      <dd className="text-sm">
                        <Link href={`/deadlines/${cc}`} className="text-accent-text underline underline-offset-4">{tDeadlines('countryTitle', { country: countryName ?? institution.country })}</Link>
                      </dd>
                    )
                  )}
                </div>
                <div className="rounded-lg border border-line bg-surface px-4 py-3">
                  <dt className="text-sm text-muted">{t('programsTitle')}</dt>
                  <dd className="font-medium">{t('programsCount', { count: info.programCount })}</dd>
                  <dd className="text-sm text-muted">{info.levels.map(levelLabel).join(', ')}</dd>
                </div>
                {info.languages.length > 0 && (
                  <div className="rounded-lg border border-line bg-surface px-4 py-3">
                    <dt className="text-sm text-muted">{t('answerLanguages')}</dt>
                    <dd className="font-medium">{info.languages.map((l) => langNames.of(l) ?? l).join(', ')}</dd>
                  </div>
                )}
              </dl>
              {checked && <p className="mt-3 text-sm text-muted">{t('checked', { date: dateBeforeStop(checked) })}</p>}
            </section>
          )}

          {description.text && <p className="mt-6 text-lg leading-relaxed">{description.text}</p>}

          {(facts.length > 0 || features.length > 0) && (
            <section className="mt-8" aria-labelledby="facts-title">
              <h2 id="facts-title" className="text-xl font-semibold text-text">{t('factsTitle')}</h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                {facts.map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-line bg-surface px-4 py-3">
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
                {features.length > 0 && (
                  <div className="rounded-lg border border-line bg-surface px-4 py-3">
                    <dt className="text-sm text-muted">{t('featuresTitle')}</dt>
                    <dd className="font-medium">{features.map((f) => t(`features.${f}` as 'features.exchange')).join(', ')}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {hasPrices(priceRows) && (
            <section className="mt-10" aria-labelledby="price-title">
              <h2 id="price-title" className="text-xl font-semibold text-text">{t('priceTitle')}</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[20rem] border-collapse text-sm">
                  <thead>
                    <tr>
                      <th scope="col" className="border-b border-line p-3 text-start font-semibold text-text">{t('priceLevel')}</th>
                      <th scope="col" className="border-b border-line p-3 text-start font-semibold text-text">{t('pricePrograms')}</th>
                      <th scope="col" className="border-b border-line p-3 text-start font-semibold text-text">{t('priceYear')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {priceRows.map((r) => (
                      <tr key={r.level} className="align-top">
                        <th scope="row" className="border-b border-line p-3 text-start font-medium text-muted">{levelLabel(r.level)}</th>
                        <td className="border-b border-line p-3">{numberText.format(r.programs)}</td>
                        <td className="border-b border-line p-3">{r.free ? t('free') : r.tuition ? formatTuitionRange(locale, r.tuition) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {bench && typical && (
            <section className="mt-10" aria-labelledby="bench-title">
              <h2 id="bench-title" className="text-xl font-semibold text-text">{tCost('benchTitle')}</h2>
              <p className="mt-3">
                {tCost(bench.direction === 'above' ? 'benchAbove' : bench.direction === 'below' ? 'benchBelow' : 'benchSame', { price: money(typical.amount, typical.currency), median: money(bench.benchmark.median, bench.benchmark.currency), ratio: bench.ratio })}{' '}
                {tCost(BAND_KEYS[bench.band])}
              </p>
              <p className="mt-2 text-sm text-muted">{tCost('benchNote', { count: bench.benchmark.institutions })}</p>
            </section>
          )}

          {budget && (
            <section className="mt-10" aria-labelledby="budget-title">
              <h2 id="budget-title" className="text-xl font-semibold text-text">{tCost('budgetTitle')}</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[20rem] border-collapse text-sm">
                  <tbody>
                    <tr className="align-top">
                      <th scope="row" className="border-b border-line p-3 text-start font-medium text-muted">{tCost(budget.tuition === 0 ? 'budgetFree' : 'budgetTuition')}</th>
                      <td className="border-b border-line p-3 text-end tabular-nums">{budget.tuition === 0 ? t('free') : money(budget.tuition, budget.currency)}</td>
                    </tr>
                    <tr className="align-top">
                      <th scope="row" className="border-b border-line p-3 text-start font-medium text-muted">
                        {tCost('budgetLiving', { year: budget.livingYear })}
                        {budget.livingCity && <span className="font-normal"> · {budget.livingCity}</span>}
                      </th>
                      <td className="border-b border-line p-3 text-end tabular-nums">{money(budget.living, budget.currency)}</td>
                    </tr>
                    <tr className="align-top">
                      <th scope="row" className="p-3 text-start font-semibold text-text">{tCost('budgetTotal')}</th>
                      <td className="p-3 text-end font-semibold tabular-nums">
                        {money(budget.total, budget.currency)}
                        <ConvertedYearly amount={budget.total} currency={budget.currency} />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm text-muted">
                {tCatalog('livingNote')}{' '}
                <a href={budget.livingUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t('sourceLine', { source: new URL(budget.livingUrl).hostname.replace(/^www\./, '') })}</a>
              </p>
            </section>
          )}

          <section className="mt-10" aria-labelledby="programs-title">
            <h2 id="programs-title" className="text-xl font-semibold text-text">
              {t('programsTitle')}
              {institution.programs.length > 0 && <span className="ms-2 text-base font-normal text-muted">{t('programsCount', { count: institution.programs.length })}</span>}
            </h2>
            {byLevel.length === 0 ? (
              <p className="mt-3 rounded-lg border border-line bg-accent-soft px-4 py-3">{t('noPrograms')}</p>
            ) : (
              byLevel.map((g) => (
                <div key={g.level} className="mt-5">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">{levelLabel(g.level)}</h3>
                  {isPlainGroup([...g.cards, ...g.lines]) ? (
                    // Programmes that differ only in the name (College Scorecard): one plain list instead of cards that repeat the same price and button
                    <>
                      <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                        {[...g.cards, ...g.lines].map((p) => (
                          <li key={p.id} className="text-text">{withoutLevelSuffix(pickLocalized(p.names, locale).text)}</li>
                        ))}
                      </ul>
                      {[...g.cards, ...g.lines].find((p) => p.applicationUrl) && (
                        <TrackedLink href={[...g.cards, ...g.lines].find((p) => p.applicationUrl)!.applicationUrl!} meta={{ kind: 'program', country: institution.country, slug: institution.slug }} className="mt-3 inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90">
                          {tCardApply('apply')}
                        </TrackedLink>
                      )}
                    </>
                  ) : (
                    <>
                  <ul className="mt-2 space-y-4">
                        {g.cards.map((p) => (
                          <ProgramCard key={p.id} program={p} country={institution.country} slug={institution.slug} city={institution.city} sharedSource={sharedSource} sharedYear={sharedYear} />
                        ))}
                      </ul>
                      {g.lines.length > 0 && (
                        <details className="mt-3">
                          <summary className="cursor-pointer py-1 text-sm font-medium text-accent-text">{t('morePrograms', { count: g.lines.length })}</summary>
                          <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-surface">
                            {g.lines.map((p) => (
                              <ProgramLine key={p.id} program={p} country={institution.country} slug={institution.slug} sharedSource={sharedSource} sharedYear={sharedYear} />
                            ))}
                          </ul>
                        </details>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
            {unlisted > 0 && <p className="mt-4 text-sm text-muted">{t('unlistedPrograms', { count: unlisted })}</p>}
            {(noneHasRequirements || sharedSource) && (
              <div className="mt-4 space-y-1 text-sm text-muted">
                {noneHasRequirements && <p>{t('noRequirements')}</p>}
                {sharedSource && <ProgramSourceLine program={institution.programs[0]} year={sharedYear} className="text-xs" />}
              </div>
            )}
          </section>

          {showFaq && (
            <section className="mt-10" aria-labelledby="faq-title">
              <h2 id="faq-title" className="text-xl font-semibold text-text">{tFaq('title')}</h2>
              <div className="mt-3 space-y-4">
                {faq.map((e) => (
                  <div key={e.question}>
                    <h3 className="text-lg font-semibold text-text">{e.question}</h3>
                    <p className="mt-1">{e.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(fieldLinks.length > 0 || hasGuide || hasList || hasDeadlines || articles.length > 0) && (
            <section className="mt-10" aria-labelledby="more-title">
              <h2 id="more-title" className="text-xl font-semibold text-text">{t('moreTitle')}</h2>
              {fieldLinks.length > 0 && (
                <>
                  <h3 className="mt-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('moreFields')}</h3>
                  <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                    {fieldLinks.map(([code]) => (
                      <li key={code}>
                        <Link href={`/study/${institution.country.toLowerCase()}/${fieldSlug(code)}`} className="text-accent-text underline underline-offset-4">
                          {labelFor(iscedEntry(code)!, locale)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {hasDeadlines && (
                <>
                  <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-muted">{t('moreDeadlines')}</h3>
                  <p className="mt-2">
                    <Link href={`/deadlines/${cc}`} className="text-accent-text underline underline-offset-4">{tDeadlines('countryTitle', { country: countryName ?? institution.country })}</Link>
                  </p>
                </>
              )}
              {articles.length > 0 && (
                <>
                  <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-muted">{t('moreArticles')}</h3>
                  <ul className="mt-2 space-y-1">
                    {articles.map((a) => (
                      <li key={a.slug}>
                        <Link href={`/blog/${a.slug}`} className="text-accent-text underline underline-offset-4">{a.title}</Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {hasList && (
                <p className="mt-3">
                  <Link href={`/institutions/${institution.country.toLowerCase()}`} className="font-medium text-accent-text underline underline-offset-4">
                    {tList('allInCountry', { place: placeIn(locale, institution.country, countryName ?? institution.country) })}
                  </Link>
                </p>
              )}
              {hasGuide && (
                <p className="mt-3">
                  <Link href={`/countries/${institution.country.toLowerCase()}`} className="font-medium text-accent-text underline underline-offset-4">{t('moreGuide')}</Link>
                </p>
              )}
            </section>
          )}

          {similar.length > 0 && (
            <section className="mt-10" aria-labelledby="similar-title">
              <h2 id="similar-title" className="text-xl font-semibold text-text">{t('similarTitle', { place })}</h2>
              <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {similar.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/institutions/${cc}/${i.slug}`} className="text-accent-text underline underline-offset-4">{i.name}</Link>
                    {i.city && <span className="text-sm text-muted"> · {i.city}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {institution.rankings.length > 0 && (
            <section className="mt-10" aria-labelledby="rankings-title">
              <h2 id="rankings-title" className="text-xl font-semibold text-text">{t('rankingsTitle')}</h2>
              <ul className="mt-3 space-y-1">
                {institution.rankings.map((r) => (
                  <li key={`${r.name}-${r.year}`}>{t('rankingLine', { name: r.name, year: r.year, position: r.position })}</li>
                ))}
              </ul>
              {institution.rankings.some((r) => r.sourceUrl?.startsWith('https://www.wikidata.org/')) && (
                <p className="mt-2 text-sm text-muted">
                  {t('rankingsSource')}{' '}
                  <a href={institution.rankings.find((r) => r.sourceUrl)!.sourceUrl!} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    Wikidata
                  </a>
                </p>
              )}
            </section>
          )}

          {institution.scholarships.length > 0 && (
            <section className="mt-10" aria-labelledby="scholarships-title">
              <h2 id="scholarships-title" className="text-xl font-semibold text-text">{t('scholarshipsTitle')}</h2>
              <ul className="mt-3 space-y-2">
                {institution.scholarships.map((s, i) => (
                  <li key={i}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-text underline underline-offset-4">{pickLocalized(s.names, locale).text}</a>
                    ) : (
                      <span className="font-medium">{pickLocalized(s.names, locale).text}</span>
                    )}
                    {s.covers && t.has(`covers.${s.covers}` as 'covers.full') && <span className="text-muted"> — {t(`covers.${s.covers}` as 'covers.full')}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10" aria-labelledby="reviews-title">
            <h2 id="reviews-title" className="text-xl font-semibold text-text">
              {tReviews('title')}
              {institution.reviewSummary && (
                <span className="ms-2 text-base font-normal text-muted">{tReviews('summary', { rating: institution.reviewSummary.rating.toFixed(1), count: institution.reviewSummary.count })}</span>
              )}
            </h2>
            {institution.reviews.length === 0 ? (
              <p className="mt-3 text-muted">{tReviews('none')}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {institution.reviews.map((r, i) => (
                  <li key={i} className="rounded-lg border border-line bg-surface p-4">
                    <p className="text-sm text-muted">
                      <span className="text-accent-text" aria-label={tReviews('stars', { count: r.rating })}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                      {' · '}
                      {tReviews.has(`relations.${r.relation}` as 'relations.student') ? tReviews(`relations.${r.relation}` as 'relations.student') : r.relation}
                      {r.createdAt ? ` · ${new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(r.createdAt))}` : ''}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{r.body}</p>
                  </li>
                ))}
              </ul>
            )}
            <ReviewForm institutionId={institution.id} />
          </section>

          <ClaimInstitution institutionId={institution.id} />

          {institution.programs.length === 0 && <p className="mt-6 text-muted">{t('comingSoon')}</p>}

          <footer className="mt-10 space-y-1 border-t border-line pt-4 text-sm text-muted">
            {checked && <p>{t('checked', { date: dateBeforeStop(checked) })}</p>}
            <p>{t('disclaimer')}</p>
            <div>
              <ReportError
                label={t('report')}
                mailto={CONTACT ? `mailto:${CONTACT}?subject=${encodeURIComponent(`${name} (${institution.country}/${institution.slug})`)}` : undefined}
              />
            </div>
          </footer>

          <p className="mt-8">
            <Link href="/" className="font-semibold text-accent-text underline underline-offset-4">
              {t('back')}
            </Link>
          </p>
        </article>
      </SideAds>
    </ClientMessages>
  );
}
