import { JsonLd } from '@/components/JsonLd';
import { isContentLocale } from '@/config/seo';
import { bodyOf, isInLanguage, publishedArticles } from '@/lib/blog/posts';
import { organizationLd, websiteLd } from '@/lib/seo/structured';
import { seoMetadata } from '@/lib/seo/metadata';
import { hasLocale } from 'next-intl';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { preconnect } from 'react-dom';
import { AdSlot } from '@/components/AdSlot';
import { HeroSample } from '@/components/HeroSample';
import { InstitutionExplorer } from '@/components/InstitutionExplorer';
import { GlobeIcon, MapIcon, ShieldIcon, SparkIcon } from '@/components/icons';
import { LOCALES } from '@/config/locales';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getMapCounts } from '@/lib/institutions/summaries';
import { pickLocalized } from '@/lib/institutions/localized';
import { RANKED, mixed } from '@/lib/institutions/ranked';
import { getListCountries } from '@/lib/institutions/country-list';
import { ADS_CONNECTED } from '@/config/ads';
import { EXCLUDED_COUNTRIES } from '@/lib/seo/index-gate';
import { mainCountries } from '@/lib/countries-guide/main-countries';
import { RESEARCH_PATH } from '@/lib/research/study-cost';
import { ClientMessages } from '@/i18n/ClientMessages';

// The home page is rebuilt at most twice a day (the counts on it change slowly); every rebuild reads the database.
export const revalidate = 43200;

const primary =
  'inline-flex h-14 items-center justify-center rounded-lg bg-accent px-8 text-base font-medium text-on-accent hover:opacity-90';
const sectionTitle = 'text-3xl font-medium tracking-tight text-text sm:text-4xl';
const textLink = 'py-1 text-accent-text underline underline-offset-4';
/** Articles Google had already shown in searches (Search Console, 90 days to 08.12.2026): linked from the home page whatever their age. */
const SEEN_ARTICLES = [
  'stipendium-hungaricum-how-to-apply',
  'erasmus-mundus-joint-masters-how-to-apply',
  'netherlands-application-deadlines-studielink',
  'germany-how-to-apply-uni-assist',
  'finland-how-to-apply-studyinfo',
  'poland-recognition-of-certificate-and-diploma-nawa',
  'work-during-studies-rules-by-country',
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Meta' });
  return seoMetadata({ locale, path: '', title: t('title'), description: t('description') });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // The map will ask this server for its style and tiles: open the connection while the page is still loading.
  preconnect('https://tiles.openfreemap.org', { crossOrigin: 'anonymous' });
  const t = await getTranslations('Home');
  // Only numbers go into the page (read by a small database function); the map loads the list itself from
  // /api/map-list (cached, compact), so the home page stays small.
  const counts = await getMapCounts();
  const error = counts.error;

  // Institutions per country, biggest first, for the "where you can study" chips.
  const regionNames = new Intl.DisplayNames([locale], { type: 'region' });
  const countries = Object.entries(counts.countries).filter(([code]) => !EXCLUDED_COUNTRIES.includes(code.toUpperCase())).sort((a, b) => b[1] - a[1]);

  const steps = [
    { title: t('how.step1Title'), text: t('how.step1Text') },
    { title: t('how.step2Title'), text: t('how.step2Text') },
    { title: t('how.step3Title'), text: t('how.step3Text') },
  ];
  const features = [
    { icon: <MapIcon />, title: t('why.f1Title'), text: t('why.f1Text') },
    { icon: <SparkIcon />, title: t('why.f2Title'), text: t('why.f2Text') },
    { icon: <ShieldIcon />, title: t('why.f3Title'), text: t('why.f3Text') },
    { icon: <GlobeIcon />, title: t('why.f4Title'), text: t('why.f4Text', { languages: LOCALES.length }) },
  ];

  const tMeta = await getTranslations('Meta');
  const tBlog = await getTranslations('Blog');
  const tDeadlines = await getTranslations('Deadlines');
  const tChecklist = await getTranslations('Checklist');
  const tList = await getTranslations('InstitutionsList');
  const tResearch = await getTranslations('Research');
  const tFooter = await getTranslations('Footer');
  const articles = isContentLocale(locale) ? publishedArticles().filter((a) => isInLanguage(a, locale)) : [];
  const newest = articles.slice(0, 2);
  const seen = SEEN_ARTICLES.flatMap((slug) => articles.filter((a) => a.slug === slug && !newest.includes(a)));
  // the countries with a list of institutions (a small read): their chips and cards link to it
  const withList = new Set((await getListCountries()).map((c) => c.country));
  const collator = new Intl.Collator(locale);
  const byCountry = mainCountries()
    .map((c) => ({ ...c, name: regionNames.of(c.country) ?? c.country, list: withList.has(c.country) }))
    .sort((a, b) => collator.compare(a.name, b.name));
  // links to the best-known institutions (world rankings), at most 6 of one country: from the home page straight to them
  const ranked = mixed(RANKED, 24, 6);
  return (
    <ClientMessages namespaces={['Home.map', 'Types', 'Catalog']}>
      <>
        <JsonLd data={organizationLd(process.env.NEXT_PUBLIC_CONTACT_EMAIL)} />
        <JsonLd data={websiteLd(locale, tMeta('description'))} />
        <section className="hero-bg">
          <div className="mx-auto grid max-w-[1500px] items-center gap-12 px-4 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-20 lg:py-24">
            <div>
              <p className="text-base font-medium text-accent-text">{t('hero.badge')}</p>
              <h1 className="mt-4 max-w-4xl text-4xl font-normal leading-[1.05] tracking-[-0.03em] text-text sm:text-6xl lg:text-7xl">
                {t('map.title')}
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                {t('hero.subtitle', { count: new Intl.NumberFormat(locale).format(counts.total) })}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link href="/register" className={primary}>{t('how.cta')}</Link>
                <a href="#map" className="border-b border-gold pb-1 text-lg font-medium text-text hover:opacity-80">
                  {t('hero.ctaMap')}
                </a>
              </div>
              <ul className="mt-12 flex max-w-xl flex-wrap gap-x-10 gap-y-3 border-t border-line pt-5 text-base text-muted">
                {[
                  t('stats.institutions', { count: counts.total }),
                  t('stats.countries', { count: countries.length }),
                  t('stats.languages', { count: LOCALES.length }),
                  t('stats.free'),
                ].map((s) => (
                  <li key={s} className="font-serif text-lg text-text">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <HeroSample />
          </div>
        </section>

        {/* On wide screens the map takes the middle three fifths and an ad column stands on each side. */}
        <div className="map-stage">
          <div className="ads-home-grid mx-auto grid max-w-[1800px] gap-6 px-4">
            {ADS_CONNECTED && (
              <div data-ad-column className="hidden xl:block">
                <div className="sticky top-24 pt-16"><AdSlot kind="rail" /></div>
              </div>
            )}
            <InstitutionExplorer typeCounts={counts.types} loadError={error} />
            {ADS_CONNECTED && (
              <div data-ad-column className="hidden xl:block">
                <div className="sticky top-24 pt-16"><AdSlot kind="rail" /></div>
              </div>
            )}
          </div>
          {ADS_CONNECTED && (
            <div data-ad-column className="mx-auto max-w-[1500px] px-4 pb-8 pt-6 xl:hidden">
              <AdSlot kind="banner" />
            </div>
          )}
        </div>

        <section aria-labelledby="why-title" className="mx-auto mt-24 max-w-[1500px] px-4">
          <h2 id="why-title" className={sectionTitle}>{t('why.title')}</h2>
          <ul className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <li key={f.title} className="border-t border-text pt-5">
                <span className="text-gold-text">{f.icon}</span>
                <h3 className="mt-4 text-xl font-medium">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-title" className="mx-auto mt-24 max-w-[1500px] px-4">
          <h2 id="how-title" className={sectionTitle}>{t('how.title')}</h2>
          <ol className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-3">
            {steps.map((s, idx) => (
              <li key={s.title} className="border-t border-text pt-5">
                <span aria-hidden="true" className="font-serif text-5xl font-normal text-gold-text">
                  {idx + 1}
                </span>
                <h3 className="mt-4 text-xl font-medium">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="resources-title" className="mx-auto mt-24 max-w-[1500px] px-4">
          <h2 id="resources-title" className={sectionTitle}>{t('resources.title')}</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {newest.map((a) => (
              <li key={a.slug}>
                <Link href={`/blog/${a.slug}`} className="block h-full rounded-lg border border-line bg-surface p-5 hover:bg-surface-strong">
                  <span className="text-sm font-medium text-gold-text">{tBlog('title')}</span>
                  <span className="mt-2 block text-lg font-semibold leading-snug text-text">{bodyOf(a, locale).title}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href={RESEARCH_PATH} className="block h-full rounded-lg border border-line bg-surface p-5 hover:bg-surface-strong">
                <span className="text-lg font-semibold leading-snug text-text">{tResearch('hubLink')}</span>
              </Link>
            </li>
            <li>
              <Link href="/deadlines" className="block h-full rounded-lg border border-line bg-surface p-5 hover:bg-surface-strong">
                <span className="text-lg font-semibold text-text">{tDeadlines('title')}</span>
                <span className="mt-2 block text-muted">{tDeadlines('intro')}</span>
              </Link>
            </li>
            <li>
              <Link href="/checklist" className="block h-full rounded-lg border border-line bg-surface p-5 hover:bg-surface-strong">
                <span className="text-lg font-semibold text-text">{tChecklist('title')}</span>
                <span className="mt-2 block text-muted">{tChecklist('intro')}</span>
              </Link>
            </li>
          </ul>
          {seen.length > 0 && (
            <ul className="mt-6 grid gap-x-6 gap-y-2 text-base sm:grid-cols-2">
              {seen.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className={textLink}>{bodyOf(a, locale).title}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="by-country-title" className="mx-auto mt-24 max-w-[1500px] px-4">
          <h2 id="by-country-title" className={sectionTitle}>{t('byCountry.title')}</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {byCountry.map((c) => {
              const code = c.country.toLowerCase();
              return (
                <li key={c.country} className="rounded-lg border border-line bg-surface p-5">
                  <h3 className="text-lg font-semibold text-text">{c.name}</h3>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-base">
                    {c.list && <li><Link href={`/institutions/${code}`} className={textLink}>{tResearch('list')}</Link></li>}
                    {c.study && <li><Link href={`/study/${code}`} className={textLink}>{t('byCountry.fields')}</Link></li>}
                    {c.deadlines && <li><Link href={`/deadlines/${code}`} className={textLink}>{tFooter('deadlines')}</Link></li>}
                    {c.guide && <li><Link href={`/countries/${code}`} className={textLink}>{tResearch('guide')}</Link></li>}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>

        {ranked.length > 0 && (
          <section aria-labelledby="ranked-title" className="mx-auto mt-24 max-w-[1500px] px-4">
            <h2 id="ranked-title" className={sectionTitle}>{tList('rankedTitle')}</h2>
            <p className="mt-4 text-lg text-muted">{tList('rankedIntro')}</p>
            <ul className="mt-8 grid gap-x-6 gap-y-2 text-base sm:grid-cols-2 lg:grid-cols-3">
              {ranked.map((i) => (
                <li key={`${i.c}/${i.s}`}>
                  <Link href={`/institutions/${i.c}/${i.s}`} className="py-1 text-accent-text underline underline-offset-4">
                    {pickLocalized(i.names, locale).text}
                  </Link>
                  <span className="text-muted"> · {regionNames.of(i.c.toUpperCase()) ?? i.c.toUpperCase()}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-base">
              <Link href="/institutions" className="font-semibold text-accent-text underline underline-offset-4">{tList('indexTitle')}</Link>
            </p>
          </section>
        )}

        {countries.length > 0 && (
          <section aria-labelledby="countries-title" className="mx-auto mt-24 max-w-[1500px] px-4">
            <h2 id="countries-title" className={sectionTitle}>{t('countries.title')}</h2>
            <p className="mt-4 text-lg text-muted">{t('countries.text')}</p>
            {/* The look of the chips is set once on the list: with classes on each of the ~230 chips the page carried 30 KB more. */}
          <ul className="mt-8 flex flex-wrap gap-2 [&>li]:rounded-lg [&>li]:border [&>li]:border-line [&>li]:bg-surface [&>li]:px-3 [&>li]:py-1.5 [&>li]:text-sm [&_span]:ms-2 [&_span]:text-xs [&_span]:text-muted [&>li>a]:-mx-3 [&>li>a]:-my-1.5 [&>li>a]:block [&>li>a]:px-3 [&>li>a]:py-1.5 [&>li>a]:text-accent-text [&>li>a]:underline [&>li>a]:underline-offset-4">
              {countries.map(([code, count]) => (
                <li key={code}>
                  {withList.has(code) ? (
                    <Link href={`/institutions/${code.toLowerCase()}`}>
                      {regionNames.of(code) ?? code}
                      <span>{count}</span>
                    </Link>
                  ) : (
                    <>
                      {regionNames.of(code) ?? code}
                      <span>{count}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="band-dark mx-4 mt-24 overflow-hidden rounded-lg border border-line xl:mx-auto xl:max-w-[1500px]">
          <div className="flex flex-col items-start gap-6 px-6 py-12 sm:px-12 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-normal tracking-tight text-text sm:text-4xl">{t('cta.title')}</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">{t('cta.text')}</p>
            </div>
            <Link href="/register" className={primary}>{t('how.cta')}</Link>
          </div>
        </section>
      </>
    </ClientMessages>
  );
}
