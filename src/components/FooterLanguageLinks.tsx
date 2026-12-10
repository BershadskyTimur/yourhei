'use client';

import { useLocale } from 'next-intl';
import { LOCALES } from '@/config/locales';
import { INDEXED_LOCALES } from '@/config/seo';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * Plain links to the same page in the languages offered to search engines. The language list in the header is a menu a robot
 * cannot follow: until 10.12.2026 no English page linked to any Russian one, and the other way round.
 */
export function FooterLanguageLinks() {
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <>
      {LOCALES.filter((l) => INDEXED_LOCALES.includes(l.code) && l.code !== locale).map((l) => (
        <li key={l.code}>
          <Link href={pathname} locale={l.code} hrefLang={l.code} lang={l.code} className="inline-block py-2 font-medium underline-offset-4 hover:underline">
            {l.label}
          </Link>
        </li>
      ))}
    </>
  );
}
