'use client';

import { useLocale } from 'next-intl';
import { LOCALES } from '@/config/locales';
import { INDEXED_LOCALES } from '@/config/seo';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * Plain links to the same page in the languages offered to search engines (list items of the footer). The language menu of the
 * header is a drop-down that only works in a browser, so without these no link led from one language version to the other
 * (10.12.2026: none from the English pages to the Russian ones, and Google kept the Russian home page out of its results).
 */
export function FooterLanguages() {
  const locale = useLocale();
  const pathname = usePathname();
  return LOCALES.filter((l) => l.code !== locale && (INDEXED_LOCALES as readonly string[]).includes(l.code)).map((l) => (
    <li key={l.code}>
      <Link href={pathname} locale={l.code} lang={l.code} className="inline-block py-2 font-medium underline-offset-4 hover:underline">
        {l.label}
      </Link>
    </li>
  ));
}
