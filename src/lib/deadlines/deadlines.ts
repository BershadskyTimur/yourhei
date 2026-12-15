import data from '../../../data/generated/deadlines.json';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';

// The public calendar of application deadlines (/deadlines). The rows are built by scripts/build-deadlines.mjs from the same
// programme data that is loaded into the database; one row = one institution, one date, one intake, who it applies to.

export interface DeadlineRow {
  /** ISO code of the country */
  c: string;
  /** slug of the institution page */
  s: string;
  /** name of the institution */
  n: string;
  /** deadline, ISO date */
  d: string;
  /** intake the deadline is for, "2027-09" */
  i: string | null;
  /** who it applies to: "international", "eu" or "all" */
  a: string;
  /** levels of the programmes with this deadline */
  l: string[];
  /** number of programmes with this deadline */
  p: number;
}

export const ROWS: DeadlineRow[] = (data as unknown as { rows: DeadlineRow[] }).rows.filter((r) => !isListedOutOfIndex(r.c, r.s));
export const DEADLINES_BUILT: string = (data as unknown as { built: string }).built;

export const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

/** The deadlines that have not passed yet (today still counts), in date order. */
export function upcoming(rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): DeadlineRow[] {
  const day = isoDay(today);
  return rows.filter((r) => r.d >= day);
}

/** Countries that have upcoming deadlines, the ones with the most first. */
export function countriesWithDeadlines(rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): { country: string; count: number; institutions: number; next: string }[] {
  const by = new Map<string, DeadlineRow[]>();
  for (const r of upcoming(rows, today)) (by.get(r.c) ?? by.set(r.c, []).get(r.c)!).push(r);
  return [...by.entries()]
    .map(([country, list]) => ({ country, count: list.length, institutions: new Set(list.map((r) => r.s)).size, next: list[0].d }))
    .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));
}

export function ofCountry(country: string, rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): DeadlineRow[] {
  return upcoming(rows, today).filter((r) => r.c === country.toUpperCase());
}

/** The deadlines of the next `days` days, soonest first. */
export function closingSoon(days: number, rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): DeadlineRow[] {
  const end = isoDay(new Date(today.getTime() + days * 86400000));
  return upcoming(rows, today).filter((r) => r.d <= end);
}

/** Groups rows (already in date order) by month: [{ month: "2027-03", rows }]. */
export function byMonth(rows: readonly DeadlineRow[]): { month: string; rows: DeadlineRow[] }[] {
  const out: { month: string; rows: DeadlineRow[] }[] = [];
  for (const r of rows) {
    const month = r.d.slice(0, 7);
    const last = out.at(-1);
    if (last?.month === month) last.rows.push(r);
    else out.push({ month, rows: [r] });
  }
  return out;
}

/**
 * A month page with fewer dates than this is thin (one or two lines, about 100 words: Google left /en/deadlines/fi/2026-12 out on
 * 02.12.2026): it stays open to visitors with "noindex, follow" and is not in the sitemap (decision of 03.12.2026).
 */
export const MONTH_PAGE_MIN = 3;

/** Whether a month page with this many dates is offered to search engines. */
export const isIndexedMonth = (count: number): boolean => count >= MONTH_PAGE_MIN;

/** The months that still have deadlines in a country, with the number of rows in each. */
export function monthsOfCountry(country: string, rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): { month: string; count: number }[] {
  return byMonth(ofCountry(country, rows, today)).map((g) => ({ month: g.month, count: g.rows.length }));
}

/** The deadlines of one country in one month ("2027-03"); the days that have passed are left out. */
export function ofMonth(country: string, month: string, rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): DeadlineRow[] {
  return ofCountry(country, rows, today).filter((r) => r.d.startsWith(month));
}

/** The nearest upcoming deadline of each institution in the countries, soonest first, at most `count` institutions (for the article pages). */
export function nextPerInstitution(countries: readonly string[], count: number, rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): DeadlineRow[] {
  const wanted = new Set(countries.map((c) => c.toUpperCase()));
  const seen = new Set<string>();
  const out: DeadlineRow[] = [];
  for (const r of upcoming(rows, today)) {
    if (out.length >= count) break;
    const key = `${r.c}/${r.s}`;
    if (!wanted.has(r.c) || seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}

/** The years a list of dates covers: "2026–2027", or "2026" when all are in one year; "" for an empty list. */
export function yearsOf(dates: readonly string[]): string {
  const years = dates.map((d) => d.slice(0, 4)).filter((y) => /^\d{4}$/.test(y)).sort();
  if (years.length === 0) return '';
  const first = years[0];
  const last = years[years.length - 1];
  return first === last ? first : `${first}–${last}`;
}

/** The nearest deadline of one institution that is open to students from outside the EU (a date only for EU students left out), or null. */
export function nextDeadlineOf(country: string, slug: string, rows: readonly DeadlineRow[] = ROWS, today: Date = new Date()): string | null {
  const cc = country.toUpperCase();
  let best: string | null = null;
  for (const r of upcoming(rows, today)) if (r.c === cc && r.s === slug && r.a !== 'eu' && (best === null || r.d < best)) best = r.d;
  return best;
}
