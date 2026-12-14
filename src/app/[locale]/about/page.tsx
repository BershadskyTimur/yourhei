import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { PageShell } from '@/components/PageShell';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { AUTHOR_PATH, contactEmail } from '@/lib/about/author';
import { getMapCounts } from '@/lib/institutions/summaries';
import { ABOUT_DATA_AS_OF, ABOUT_OFFICIAL_SITES_PROGRAMMES, ABOUT_RANKED_INSTITUTIONS, ABOUT_SOURCES, ABOUT_TOTAL_PROGRAMMES } from '@/lib/about/data-sources';
import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { aboutPageLd, organizationLd, personLd, topLevelCrumbs } from '@/lib/seo/structured';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Pages.about' });
  const tSeo = await getTranslations({ locale, namespace: 'Seo' });
  return seoMetadata({ locale, path: '/about', title: tSeo('aboutTitle'), description: trimDescription(t('body')) });
}

/** Who runs the site, why, where the data comes from, how errors are fixed and how the site makes money (the trust page). */
export default async function AboutPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Pages.about');
  const tAuthor = await getTranslations('Author');
  const email = contactEmail();
  const regions = new Intl.DisplayNames([locale], { type: 'region' });
  const num = new Intl.NumberFormat(locale);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${ABOUT_DATA_AS_OF}T00:00:00Z`));
  const mail = (chunks: ReactNode) => <a href={`mailto:${email}`} className="font-semibold text-accent-text underline underline-offset-4">{chunks}</a>;
  const h2 = 'text-xl font-semibold text-text';
  const td = 'border-b border-line px-3 py-2 align-top';

  return (
    <PageShell title={t('title')} banner={locale !== 'ru' && locale !== 'en' ? t('machineNotice') : undefined}>
      <JsonLd data={aboutPageLd('AboutPage', locale, '/about', t('title'), trimDescription(t('body')))} />
      <JsonLd data={organizationLd(email)} />
      <JsonLd data={personLd(locale, tAuthor('name'), tAuthor('role'), tAuthor('bio'), email)} />
      <JsonLd data={topLevelCrumbs(locale, t('title'), '/about')} />
      <p>{t('body')}</p>

      <section aria-labelledby="why-title">
        <h2 id="why-title" className={h2}>{t('whyTitle')}</h2>
        <p className="mt-3 text-base">{t('why')}</p>
      </section>

      <section aria-labelledby="who-title">
        <h2 id="who-title" className={h2}>{t('whoTitle')}</h2>
        <p className="mt-3 text-base">{t('who')}</p>
        <p className="mt-3 text-base">
          <Link href={AUTHOR_PATH} rel="author" className="font-semibold text-accent-text underline underline-offset-4">{t('authorLink')}</Link>
        </p>
      </section>

      <section aria-labelledby="data-title">
        <h2 id="data-title" className={h2}>{t('dataTitle')}</h2>
        <p className="mt-3 text-base">{t('dataIntro')}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="text-muted">
                <th scope="col" className={`${td} font-semibold`}>{t('colSource')}</th>
                <th scope="col" className={`${td} font-semibold`}>{t('colCountry')}</th>
                <th scope="col" className={`${td} text-right font-semibold`}>{t('colProgrammes')}</th>
              </tr>
            </thead>
            <tbody>
              {ABOUT_SOURCES.map((s) => (
                <tr key={s.name}>
                  <td className={td}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.name}</a>
                  </td>
                  <td className={td}>{s.countries.map((c) => regions.of(c) ?? c).join(', ')}</td>
                  <td className={`${td} text-right tabular-nums`}>{num.format(s.programmes)}</td>
                </tr>
              ))}
              <tr>
                <td className={td}>{t('officialSites')}</td>
                <td className={td}>{t('officialSitesWhere')}</td>
                <td className={`${td} text-right tabular-nums`}>{num.format(ABOUT_OFFICIAL_SITES_PROGRAMMES)}</td>
              </tr>
              <tr>
                <td className={td}>{t('rankings')}</td>
                <td className={td}>{t('rankingsWhere', { count: num.format(ABOUT_RANKED_INSTITUTIONS) })}</td>
                <td className={`${td} text-right`}>—</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-base">{t('totals', { institutions: num.format((await getMapCounts()).total), programmes: num.format(ABOUT_TOTAL_PROGRAMMES), date })}</p>
        <p className="mt-3 text-base">{t('dataCheck')}</p>
        <p className="mt-3 text-base">
          <Link href="/methodology" className="font-semibold text-accent-text underline underline-offset-4">{t('methodologyLink')}</Link>
        </p>
      </section>

      <section aria-labelledby="errors-title">
        <h2 id="errors-title" className={h2}>{t('errorsTitle')}</h2>
        <p className="mt-3 text-base">{t.rich('errors', { email, mail })}</p>
        <p className="mt-3 text-base">{t('errorsCabinet')}</p>
      </section>

      <section aria-labelledby="money-title">
        <h2 id="money-title" className={h2}>{t('moneyTitle')}</h2>
        <p className="mt-3 text-base">{t('money')}</p>
      </section>

      <section aria-labelledby="contact-title">
        <h2 id="contact-title" className={h2}>{t('contactTitle')}</h2>
        <p className="mt-3 text-base">{t.rich('contactEmail', { email, mail })}</p>
        <p className="mt-3 text-base">
          <Link href="/contact" className="font-semibold text-accent-text underline underline-offset-4">{t('contactPage')}</Link>
        </p>
      </section>
    </PageShell>
  );
}
