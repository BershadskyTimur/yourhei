import { getLocale, getTranslations } from 'next-intl/server';
import { pickLocalized } from '@/lib/institutions/localized';
import type { Money, ProgramDetail, TuitionLine } from '@/lib/institutions/detail';
import { profileDocType } from '@/lib/documents';
import { PriceInMyCurrency } from './PriceInMyCurrency';
import { TrackedLink } from './TrackedLink';
import { mainPrice } from '@/lib/institutions/program-list';
import { visibleDeadlines } from '@/lib/institutions/deadlines';
import { CERTIFICATES, EXAMS, labelFor } from '@/lib/survey/references';
import { sourceOf } from '@/lib/institutions/sources';
import { Link } from '@/i18n/navigation';

const fmtMoney = (m: Money, locale: string): string => {
  if (m.amount === null) return '—';
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: m.currency, maximumFractionDigits: 0 }).format(m.amount);
  } catch {
    return `${m.amount} ${m.currency}`;
  }
};

export function examLabel(id: string, locale: string): string {
  const e = CERTIFICATES.find((c) => c.id === id) ?? EXAMS.find((x) => x.id === id);
  return e ? labelFor(e.label, locale) : id.toUpperCase();
}

const fmtPrice = (l: TuitionLine, locale: string, t: (key: string) => string): string => `${fmtMoney(l, locale)} ${t(`per.${l.period}`)} (${t(`for.${l.appliesTo}`)})`;

/** Where a programme's data comes from: programmes with the same key share one source line. */
export const sourceKey = (p: ProgramDetail): string => (p.byInstitution ? 'institution' : (p.source ?? ''));

/** Whether a programme has any requirement to show. */
export const hasRequirements = (p: ProgramDetail): boolean => p.minScores.length > 0 || p.documents.length > 0 || Boolean(p.entrance);

/**
 * "Source: …, data for …, how we collect data" of a programme: under one card, or once under a list of programmes from one source
 * (`source: false` on a card whose source is shown under the list, `year: false` when the year is shown there too).
 */
export async function ProgramSourceLine({ program, className, source: withSource = true, year: withYear = true }: { program: ProgramDetail; className: string; source?: boolean; year?: boolean }) {
  const t = await getTranslations('Institution');
  const source = withSource ? sourceOf(sourceKey(program)) : undefined;
  const academicYear = withYear ? program.academicYear : null;
  if (!source && !academicYear) return null;
  return (
    <p className={className}>
      {source && (
        <>
          {t('sourceLine', { source: source.name })}
          {source.url && (
            <>
              {' '}
              (<a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{new URL(source.url).hostname.replace(/^www\./, '')}</a>)
            </>
          )}
          {'. '}
        </>
      )}
      {academicYear && <>{t('dataYear', { year: academicYear })}. </>}
      {withSource && <Link href="/methodology" className="underline underline-offset-2">{t('methodologyLinkShort')}</Link>}
    </p>
  );
}

/**
 * One programme: name, basic facts, price, requirements, deadlines and the link to apply. Requirements are left out when there are
 * none (the same "not published yet" under each of 82 programmes was most of the text of an institution page); `sharedSource` leaves
 * out the source (and `sharedYear` the data year) when the page shows it once under the list.
 */
export async function ProgramCard({ program, country, slug, city, sharedSource = false, sharedYear = false }: { program: ProgramDetail; country: string; slug: string; city: Partial<Record<string, string>>; sharedSource?: boolean; sharedYear?: boolean }) {
  const locale = await getLocale();
  const t = await getTranslations('Institution');
  const tCard = await getTranslations('Matches.card');
  const tDocs = await getTranslations('Register.documents.items');
  const tSurvey = await getTranslations('Survey.q.level.options');
  const langNames = new Intl.DisplayNames([locale], { type: 'language' });
  const monthName = (m: string) => new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, Number(m) - 1, 1)));
  const name = pickLocalized(program.names, locale).text;
  const original = program.names.original;
  const docLabel = (d: string) => {
    const key = profileDocType(d);
    return tDocs.has(key as 'passport') ? tDocs(key as 'passport') : d;
  };

  const priceLine = (l: TuitionLine) => fmtPrice(l, locale, t as (key: string) => string);
  const level = tSurvey.has(program.level as 'bachelor') ? tSurvey(program.level as 'bachelor') : program.level;

  const hasReq = hasRequirements(program);
  // a date that has passed is not shown as the deadline
  const today = new Date().toISOString().slice(0, 10);
  const deadlines = visibleDeadlines(program.deadlines).filter((d) => d.date! >= today);

  return (
    <li className="rounded-lg border border-line bg-surface p-5">
      <h3 className="text-lg font-semibold text-text">{name}</h3>
      {program.byInstitution && <p className="mt-0.5 text-xs font-medium text-accent-text">{t('byInstitution')}</p>}
      {original && original !== name && <p className="text-sm text-muted">{original}</p>}
      <p className="mt-1 text-sm text-muted">
        {[
          level,
          program.durationYears ? tCard('years', { count: program.durationYears }) : null,
          program.languages.length ? `${tCard('languages')}: ${program.languages.map((l) => langNames.of(l) ?? l).join(', ')}` : null,
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-semibold text-text">{t('tuitionTitle')}</dt>
          <dd className="mt-1 text-sm">
            {program.free ? (
              t('free')
            ) : program.tuition.length === 0 || program.tuition.every((x) => x.amount === null) ? (
              <span className="text-muted">{tCard('tuitionUnknown')}</span>
            ) : (
              <ul className="space-y-0.5">
                {program.tuition.filter((x) => x.amount !== null).map((x, i) => (
                  <li key={i}>{priceLine(x)}</li>
                ))}
              </ul>
            )}
            {!program.free && program.tuition.some((x) => x.amount !== null) && (
              <PriceInMyCurrency tuition={program.tuition} durationYears={program.durationYears} free={program.free} country={country} city={city} />
            )}
            {program.applicationFee?.amount != null && (
              <p className="mt-1 text-muted">
                {t('applicationFee')}: {fmtMoney(program.applicationFee, locale)}
              </p>
            )}
          </dd>
        </div>

        {hasReq && (
          <div>
            <dt className="text-sm font-semibold text-text">{t('requirementsTitle')}</dt>
            <dd className="mt-1 text-sm">
              <ul className="space-y-0.5">
                {program.minScores.map((s) => (
                  <li key={s.exam}>{t('minScore', { exam: examLabel(s.exam, locale), score: s.min })}</li>
                ))}
                {program.entrance && <li>{t('entranceTitle')}: {program.entrance}</li>}
                {program.documents.length > 0 && <li>{t('documentsTitle')}: {program.documents.map(docLabel).join(', ')}</li>}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      {(program.intakes.length > 0 || deadlines.length > 0) && (
        <p className="mt-3 text-sm">
          {program.intakes.length > 0 && (
            <span>
              <span className="font-semibold">{t('intake')}:</span> {program.intakes.map(monthName).join(', ')}.{' '}
            </span>
          )}
          {deadlines.map((d) => (
            <span key={`${d.intake}-${d.appliesTo}-${d.date}`}>
              <span className="font-semibold">{t('deadline')}:</span>{' '}
              {new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${d.date}T00:00:00Z`))}.{' '}
            </span>
          ))}
        </p>
      )}

      <ProgramSourceLine program={program} source={!sharedSource} year={!sharedYear} className="mt-3 text-xs text-muted" />

      {program.applicationUrl && (
        <TrackedLink href={program.applicationUrl} meta={{ kind: 'program', country, slug }} className="mt-4 inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90">
          {tCard('apply')}
        </TrackedLink>
      )}
    </li>
  );
}

/** A programme as one short line (past the first cards of a large institution): name, price, length, languages, apply link. */
export async function ProgramLine({ program, country, slug, sharedSource = false, sharedYear = false }: { program: ProgramDetail; country: string; slug: string; sharedSource?: boolean; sharedYear?: boolean }) {
  const locale = await getLocale();
  const t = await getTranslations('Institution');
  const tCard = await getTranslations('Matches.card');
  const langNames = new Intl.DisplayNames([locale], { type: 'language' });
  const price = mainPrice(program.tuition);
  const facts = [
    program.free ? t('free') : price ? fmtPrice(price, locale, t as (key: string) => string) : tCard('tuitionUnknown'),
    program.durationYears ? tCard('years', { count: program.durationYears }) : null,
    program.languages.map((l) => langNames.of(l) ?? l).join(', '),
  ].filter(Boolean);
  return (
    <li className="px-4 py-3 text-sm">
      <span className="font-medium text-text">{pickLocalized(program.names, locale).text}</span>
      {program.byInstitution && <span className="block text-xs font-medium text-accent-text">{t('byInstitution')}</span>}
      <span className="block text-muted">{facts.join(' · ')}</span>
      <ProgramSourceLine program={program} source={!sharedSource} year={!sharedYear} className="text-xs text-muted" />
      {program.applicationUrl && (
        <TrackedLink href={program.applicationUrl} meta={{ kind: 'program', country, slug }} className="inline-block py-1 text-accent-text underline underline-offset-4">
          {tCard('apply')}
        </TrackedLink>
      )}
    </li>
  );
}

/** An address without scheme, "www." and a closing slash, to tell whether two links lead to the same page. */
const plainUrl = (u: string): string => u.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

/**
 * Programmes of one level as a table: programme, duration, language, yearly tuition, next deadline and the link to apply. A link is
 * written only when the programme has its own address: forty rows that all lead to the home page of the university are one link
 * (the "Official website" button of the page), not forty. Requirements are not repeated here: the table shows what is known for every row.
 */
export async function ProgramTable({ programs, country, slug, website }: { programs: readonly ProgramDetail[]; country: string; slug: string; website: string | null }) {
  const locale = await getLocale();
  const t = await getTranslations('Institution');
  const tCard = await getTranslations('Matches.card');
  const langNames = new Intl.DisplayNames([locale], { type: 'language' });
  const dateText = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const today = new Date().toISOString().slice(0, 10);
  const own = (p: ProgramDetail): string | null => (p.applicationUrl && (!website || plainUrl(p.applicationUrl) !== plainUrl(website)) ? p.applicationUrl : null);
  const hasLinks = programs.some((p) => own(p) !== null);
  const th = 'border-b border-line p-3 text-start font-semibold text-text';
  const td = 'border-b border-line p-3 align-top';
  return (
    <div className="mt-2 overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className={th}>{t('programsTitle')}</th>
            <th scope="col" className={th}>{t('duration')}</th>
            <th scope="col" className={th}>{tCard('languages')}</th>
            <th scope="col" className={th}>{t('tuitionTitle')}</th>
            <th scope="col" className={th}>{t('deadline')}</th>
            {hasLinks && <th scope="col" className={th}><span className="sr-only">{tCard('apply')}</span></th>}
          </tr>
        </thead>
        <tbody>
          {programs.map((p) => {
            const price = mainPrice(p.tuition);
            const next = visibleDeadlines(p.deadlines).find((d) => d.date! >= today);
            const href = own(p);
            return (
              <tr key={p.id}>
                <th scope="row" className={`${td} text-start font-medium text-text`}>
                  {pickLocalized(p.names, locale).text}
                  {p.byInstitution && <span className="block text-xs font-medium text-accent-text">{t('byInstitution')}</span>}
                </th>
                <td className={td}>{p.durationYears ? tCard('years', { count: p.durationYears }) : '—'}</td>
                <td className={td}>{p.languages.length ? p.languages.map((l) => langNames.of(l) ?? l).join(', ') : '—'}</td>
                <td className={td}>{p.free ? t('free') : price ? fmtPrice(price, locale, t as (key: string) => string) : '—'}</td>
                <td className={td}>{next ? dateText.format(new Date(`${next.date}T00:00:00Z`)) : '—'}</td>
                {hasLinks && (
                  <td className={td}>
                    {href && (
                      <TrackedLink href={href} meta={{ kind: 'program', country, slug }} className="text-accent-text underline underline-offset-4">
                        {tCard('apply')}
                      </TrackedLink>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
