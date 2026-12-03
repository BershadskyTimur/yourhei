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
import { GUIDES } from '@/lib/countries-guide/guides';
import { RESEARCH_PATH } from '@/lib/research/study-cost';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Countries' });
  const tSeo = await getTranslations({ locale, namespace: 'Seo' });
  return seoMetadata({ locale, path: '/countries', title: tSeo('countriesTitle'), description: trimDescription(t('listIntro')) });
}

export default async function CountriesPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Countries');
  const tResearch = await getTranslations('Research');
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const collator = new Intl.Collator(locale);
  const list = GUIDES.map((g) => ({ code: g.country, name: names.of(g.country) ?? g.country })).sort((a, b) => collator.compare(a.name, b.name));
  return (
    <PageShell title={t('listTitle')}>
      <JsonLd data={topLevelCrumbs(locale, t('listTitle'), '/countries')} />
      <p>{t('listIntro')}</p>
      <p>
        <Link href={RESEARCH_PATH} className="font-semibold text-accent-text underline underline-offset-4">{tResearch('hubLink')}</Link>
      </p>
      <ul className="grid gap-3 text-base sm:grid-cols-2">
        {list.map((c) => (
          <li key={c.code}>
            <Link href={`/countries/${c.code.toLowerCase()}`} className="block rounded-lg border border-line bg-surface px-4 py-3 font-semibold text-text hover:bg-surface-strong">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
