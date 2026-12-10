import { getTranslations } from 'next-intl/server';
import { JsonLd } from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import { breadcrumbList, type Crumb } from '@/lib/seo/structured';

/**
 * The trail of a page: the markup for search engines and, for people, plain links to the pages above it. The page itself is the
 * last crumb and is not repeated (its heading stands right below). A page directly under the home page shows nothing: the logo
 * already goes there.
 */
export async function Breadcrumbs({ locale, crumbs }: { locale: string; crumbs: Crumb[] }) {
  const t = await getTranslations({ locale, namespace: 'Common' });
  const above = crumbs.slice(0, -1);
  return (
    <>
      <JsonLd data={breadcrumbList(locale, crumbs)} />
      {above.length > 1 && (
        <nav aria-label={t('breadcrumbs')} className="text-sm leading-normal">
          <ol className="flex flex-wrap items-center gap-x-2">
            {above.map((c, i) => (
              <li key={c.path} className="flex items-center gap-x-2">
                {i > 0 && <span aria-hidden="true" className="text-muted">/</span>}
                <Link href={c.path || '/'} className="inline-block py-1 font-semibold text-accent-text underline underline-offset-4">
                  {c.name}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}
