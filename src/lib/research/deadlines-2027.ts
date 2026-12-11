import type { DeadlineRow } from '@/lib/deadlines/deadlines';
import snapshot from '../../../data/research/deadlines-2027.json';

// The study "when applications for 2027 close" (/research/application-deadlines-2027): a snapshot counted from the deadline
// calendar of the site, with nothing estimated. Only intakes of 2027 and only the dates that apply to students from abroad
// ("international" or everybody). The dates are a copy kept in data/research (the calendar drops passed dates at each rebuild). Published as counts per country and month: the single dates stay on the calendar pages.

export const DEADLINE_STUDY_PATH = '/research/application-deadlines-2027';
export const DEADLINE_STUDY_PUBLISHED = '2026-12-11';
export const DEADLINE_STUDY_DATA: string = snapshot.built;
type StudyRow = Pick<DeadlineRow, 'c' | 's' | 'd' | 'i' | 'a'>;
const SNAPSHOT = snapshot.rows as StudyRow[];

export interface DeadlineStudyCountry {
  country: string;
  /** institutions with at least one date */
  institutions: number;
  /** institutions with a date in this month ("2027-01") */
  months: Record<string, number>;
  /** the month in which the most institutions have a date (the earliest of equals) */
  peak: { month: string; institutions: number };
  first: string;
  last: string;
}

export interface DeadlineStudy {
  countries: DeadlineStudyCountry[];
  /** every month that has a date, in order */
  months: string[];
  institutions: number;
  /** the single day on which the most institutions have a date */
  busiestDay: { date: string; institutions: number } | null;
}

const forStudentsFromAbroad = (r: StudyRow) => r.a === 'international' || r.a === 'all';
const distinct = (rows: readonly StudyRow[]) => new Set(rows.map((r) => `${r.c}/${r.s}`)).size;

function groupBy(rows: readonly StudyRow[], key: (r: StudyRow) => string): [string, StudyRow[]][] {
  const by = new Map<string, StudyRow[]>();
  for (const r of rows) (by.get(key(r)) ?? by.set(key(r), []).get(key(r))!).push(r);
  return [...by.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function deadlineStudy(all: readonly StudyRow[] = SNAPSHOT): DeadlineStudy {
  const rows = all.filter((r) => r.i?.startsWith('2027') && forStudentsFromAbroad(r));
  const countries = groupBy(rows, (r) => r.c)
    .map(([country, list]) => {
      const months = Object.fromEntries(groupBy(list, (r) => r.d.slice(0, 7)).map(([month, inMonth]) => [month, distinct(inMonth)]));
      const [month, institutions] = Object.entries(months).reduce((best, m) => (m[1] > best[1] ? m : best));
      const dates = list.map((r) => r.d).sort();
      return { country, institutions: distinct(list), months, peak: { month, institutions }, first: dates[0]!, last: dates[dates.length - 1]! };
    })
    .sort((a, b) => b.institutions - a.institutions || a.country.localeCompare(b.country));
  const busiest = groupBy(rows, (r) => r.d).reduce<DeadlineStudy['busiestDay']>((best, [date, list]) => {
    const n = distinct(list);
    return !best || n > best.institutions ? { date, institutions: n } : best;
  }, null);
  return { countries, months: groupBy(rows, (r) => r.d.slice(0, 7)).map(([m]) => m), institutions: distinct(rows), busiestDay: busiest };
}

/** The counts as CSV: one line per country and month. */
export function deadlineStudyCsv(study: DeadlineStudy): string {
  const lines = study.countries.flatMap((c) => study.months.filter((m) => c.months[m]).map((m) => `${c.country},${m},${c.months[m]},${c.institutions}`));
  return ['country,month,institutions_with_a_date,institutions_in_country', ...lines].join('\n') + '\n';
}
