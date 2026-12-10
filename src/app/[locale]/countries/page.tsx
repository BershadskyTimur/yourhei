import { JsonLd } from '@/components/JsonLd';
import { topLevelCrumbs } from '@/lib/seo/structured';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/PageShell';
import { Link } from '@/i18n/navigation';
import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { routing } from '@/i18n/routing';
import { mainCountries, type MainCountry } from '@/lib/countries-guide/main-countries';
import { getListCountries } from '@/lib/institutions/country-list';
import { RESEARCH_PATH } from '@/lib/research/study-cost';
import { countryFacts } from '@/lib/study/country-facts';

// The cards show the nearest application date, which passes: rebuilt once a day.
export const revalidate = 86400;

type Params = Promise<{ locale: string }>;

const link = 'font-semibold text-accent-text underline underline-offset-4';
const cardLink = 'py-1 text-accent-text underline underline-offset-4';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Countries' });
  const tSeo = await getTranslations({ locale, namespace: 'Seo' });
  return seoMetadata({ locale, path: '/countries', title: tSeo('countriesTitle'), description: trimDescription(t('listIntro')) });
}

/** The countries with their main figures: first those with a guide, then the others the site has programmes and institutions for. */
export default async function CountriesPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Countries');
  const tHome = await getTranslations('Home');
  const tResearch = await getTranslations('Research');
  const tFooter = await getTranslations('Footer');
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const collator = new Intl.Collator(locale);
  const money = (amount: number, currency: string, cents = false) => new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: cents ? 2 : 0 }).format(amount);
  const dateText = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  const withList = new Set((await getListCountries()).map((c) => c.country));
  const all = mainCountries()
    .map((c) => ({ ...c, name: names.of(c.country) ?? c.country }))
    .sort((a, b) => collator.compare(a.name, b.name));

  const cards = (countries: (MainCountry & { name: string })[]) => (
    <ul className="grid gap-3 text-base sm:grid-cols-2">
      {countries.map((c) => {
        const cc = c.country.toLowerCase();
        const { benchmark, living, dates } = countryFacts(c.country);
        const facts = [
          benchmark && t('cardTuition', { amount: money(benchmark.median, benchmark.currency) }),
          living && t('cardLiving', { amount: money(living.amount, living.currency, true) }),
          dates.length > 0 && t('cardDeadline', { date: dateText.format(new Date(`${dates[0].d}T00:00:00Z`)) }),
        ].filter((f): f is string => Boolean(f));
        return (
          <li key={c.country} className="rounded-lg border border-line bg-surface px-4 py-3">
            <h3 className="font-semibold text-text">
              <Link href={c.guide ? `/countries/${cc}` : `/study/${cc}`} className={link}>{c.name}</Link>
            </h3>
            {facts.map((f) => (
              <p key={f} className="mt-1 text-sm text-muted">{f}</p>
            ))}
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {withList.has(c.country) && <Link href={`/institutions/${cc}`} className={cardLink}>{tResearch('list')}</Link>}
              {c.study && <Link href={`/study/${cc}`} className={cardLink}>{tHome('byCountry.fields')}</Link>}
              {c.deadlines && <Link href={`/deadlines/${cc}`} className={cardLink}>{tFooter('deadlines')}</Link>}
            </p>
          </li>
        );
      })}
    </ul>
  );

  const others = all.filter((c) => !c.guide);
  return (
    <PageShell title={t('listTitle')}>
      <JsonLd data={topLevelCrumbs(locale, t('listTitle'), '/countries')} />
      <p>{t('listIntro')}</p>
      <p>
        <Link href={RESEARCH_PATH} className={link}>{tResearch('hubLink')}</Link>
      </p>
      {cards(all.filter((c) => c.guide))}
      {others.length > 0 && (
        <section aria-labelledby="more-countries-title" className="pt-4">
          <h2 id="more-countries-title" className="mb-3 text-xl font-semibold text-text">{t('moreCountries')}</h2>
          {cards(others)}
        </section>
      )}
    </PageShell>
  );
}
