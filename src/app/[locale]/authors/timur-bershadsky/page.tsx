import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { PageShell } from '@/components/PageShell';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { AUTHOR_PATH, contactEmail } from '@/lib/about/author';
import { bodyOf, publishedArticles } from '@/lib/blog/posts';
import { seoMetadata, trimDescription } from '@/lib/seo/metadata';
import { personLd } from '@/lib/seo/structured';

// The list of articles grows on their publication days, like the blog: rebuilt every hour.
export const revalidate = 3600;

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Author' });
  return seoMetadata({ locale, path: AUTHOR_PATH, title: t('seoTitle'), description: trimDescription(t('bio')) });
}

/** The founder's page: who he is, what he is responsible for, and the articles he signs. */
export default async function AuthorPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Author');
  const tAbout = await getTranslations('Pages.about');
  const email = contactEmail();
  const articles = publishedArticles();
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  const mail = (chunks: ReactNode) => <a href={`mailto:${email}`} className="font-semibold text-accent-text underline underline-offset-4">{chunks}</a>;

  return (
    <PageShell title={t('name')} banner={locale !== 'ru' && locale !== 'en' ? tAbout('machineNotice') : undefined} trail={<Breadcrumbs locale={locale} crumbs={[{ name: 'YourHEI', path: '' }, { name: tAbout('title'), path: '/about' }, { name: t('name'), path: AUTHOR_PATH }]} />}>
      <JsonLd data={personLd(locale, t('name'), t('role'), t('bio'), email)} />
      <p className="font-medium text-text">{t('role')}</p>
      <p>{t('bio')}</p>
      <p className="text-base">{t('bioWork')}</p>
      <p className="text-base">{t.rich('contact', { email, mail })}</p>

      <section aria-labelledby="articles-title">
        <h2 id="articles-title" className="text-xl font-semibold text-text">{t('articlesTitle')}</h2>
        <ul className="mt-3 space-y-3 text-base">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`} className="font-semibold text-accent-text underline underline-offset-4">{bodyOf(a, locale).title}</Link>
              <span className="text-sm text-muted"> · <time dateTime={a.published}>{date.format(new Date(`${a.published}T00:00:00Z`))}</time></span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-base">
        <Link href="/about" className="font-semibold text-accent-text underline underline-offset-4">{t('aboutLink')}</Link>
      </p>
    </PageShell>
  );
}
