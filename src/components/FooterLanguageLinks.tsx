'use client';

import { useLocale } from 'next-intl';
import { LOCALES } from '@/config/locales';
import { offeredLocalesOf } from '@/config/seo';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * Plain links to the same page in the languages offered to search engines (not to a version that is closed with "noindex"). The language list in the header is a menu a robot
 * cannot follow: until 10.12.2026 no English page linked to any Russian one, and the other way round.
 */
export function FooterLanguageLinks() {
  const locale = useLocale();
  const pathname = usePathname();
  // only a language the page is really offered in: no link to a version that carries "noindex"
  const offered = offeredLocalesOf(pathname);
  return (
    <>
      {LOCALES.filter((l) => offered.includes(l.code) && l.code !== locale).map((l) => (
        <li key={l.code}>
          <Link href={pathname} locale={l.code} hrefLang={l.code} lang={l.code} className="inline-block py-2 font-medium underline-offset-4 hover:underline">
            {l.label}
          </Link>
        </li>
      ))}
    </>
  );
}
