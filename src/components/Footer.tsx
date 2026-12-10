import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ConsentSettingsLink } from './ConsentSettingsLink';
import { FooterLanguageLinks } from './FooterLanguageLinks';
import { Logo } from './Logo';

export function Footer() {
  const t = useTranslations('Footer');
  const year = new Date().getFullYear();

  const links = [
    { href: '/about', label: t('about') },
    { href: '/for-institutions', label: t('forInstitutions') },
    { href: '/countries', label: t('countries') },
    { href: '/institutions', label: t('institutions') },
    { href: '/blog', label: t('blog') },
    { href: '/deadlines', label: t('deadlines') },
    { href: '/methodology', label: t('methodology') },
    { href: '/contact', label: t('contacts') },
    { href: '/privacy', label: t('privacy') },
    { href: '/terms', label: t('terms') },
  ] as const;

  return (
    <footer className="band-dark mt-16 bg-footer text-on-footer">
      <div className="gold-rule" aria-hidden="true" />
      <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-10 md:grid-cols-[1fr_auto]">
        <div>
          <Logo size={36} />
          <p className="mt-3 max-w-md text-sm text-footer-muted">{t('tagline')}</p>
        </div>
        <nav aria-label={t('navLabel')}>
          {/* Each link is a finger-sized target: the height comes from the padding of the link, not from a gap between rows. */}
          <ul className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-8">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-2 font-medium underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <ConsentSettingsLink />
            </li>
            <FooterLanguageLinks />
          </ul>
        </nav>
        <p className="text-sm text-footer-muted md:col-span-2">{t('dataCredit')}</p>
        <p className="text-sm text-footer-muted md:col-span-2">{t('rights', { year })}</p>
      </div>
    </footer>
  );
}
