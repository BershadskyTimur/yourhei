import type { TuitionLine } from '../institutions/program-detail';

export interface TuitionRange {
  min: number;
  max: number;
  currency: string;
}

interface Item {
  tuition: TuitionLine[];
  durationYears: number | null;
  /** the academic year the prices are for ("2025/2026", "2026"); optional for callers that only need the range */
  academicYear?: string | null;
  /** the programme names in each language; only typicalYearly reads them (to leave out executive and MBA programmes) */
  names?: Partial<Record<string, string>>;
}

/** Executive and MBA programmes: paid, expensive and few, so they are not the typical price of an institution. */
const EXECUTIVE = /\b(executive|emba|mba)\b|master of business administration/i;
export const isExecutiveProgram = (p: Pick<Item, 'names'>): boolean => Object.values(p.names ?? {}).some((n) => typeof n === 'string' && EXECUTIVE.test(n));

/** An amount in the way the language of the page writes money ("8 000 €", "€8,000"). */
function formatMoney(locale: string, amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

/** "€8,000 – €12,000", or "€8,000" when both ends are equal, written the way the language of the page writes money. */
export function formatTuitionRange(locale: string, r: TuitionRange): string {
  return r.min === r.max ? formatMoney(locale, r.min, r.currency) : `${formatMoney(locale, r.min, r.currency)} – ${formatMoney(locale, r.max, r.currency)}`;
}

/**
 * The yearly price for a page title, short: the one price when both ends are equal, else the lowest with `from` ("from {price}":
 * the text of the language, given by the page), so that the title never claims a price the page does not show.
 */
export function formatTuitionForTitle(locale: string, r: TuitionRange, from: (price: string) => string): string {
  const low = formatMoney(locale, r.min, r.currency);
  return r.min === r.max ? low : from(low);
}

/**
 * The yearly tuition of an institution for a student from abroad, as the cheapest and the dearest price of its programmes, in the
 * currency most programmes use (prices in different currencies are not mixed). Used for the page description, where people who search
 * "<university> tuition" see the real figures. Free programmes and lines without an amount are left out; null when nothing is known.
 */
export function tuitionRange(programs: readonly Item[]): TuitionRange | null {
  const best = pricedLines(programs);
  if (!best) return null;
  const values = best.lines.map((l) => l.yearly);
  return { min: Math.round(Math.min(...values)), max: Math.round(Math.max(...values)), currency: best.currency };
}

/**
 * The typical yearly price of an institution for a student from abroad: the median of its programmes' yearly prices (one line per
 * programme, the currency most programmes use), rounded. The same rule as the country benchmarks (migration 0045), so the two can be
 * compared. Executive and MBA programmes are left out (two Executive MBAs at 21 450 € made Technical University of Munich, which is
 * free for most students, "among the most expensive in Germany"); when nothing else is priced they are used after all. Null when
 * nothing is known.
 */
export function typicalYearly(programs: readonly Item[]): { amount: number; currency: string } | null {
  const ordinary = programs.filter((p) => !isExecutiveProgram(p));
  const best = pricedLines(ordinary) ?? pricedLines(programs);
  if (!best) return null;
  const v = best.lines.map((l) => l.yearly).sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return { amount: Math.round(v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2), currency: best.currency };
}

/**
 * The academic year the prices of `tuitionRange` are for, written short ("2025/26", "2026"): the year most of the priced
 * programmes give. Null when no price is known or no priced programme says its year. Shown next to the price so that a visitor
 * (and the search result) sees which year the figure belongs to.
 */
export function tuitionYear(programs: readonly Item[]): string | null {
  const best = pricedLines(programs);
  if (!best) return null;
  const counts = new Map<string, number>();
  for (const l of best.lines) if (l.academicYear) counts.set(l.academicYear, (counts.get(l.academicYear) ?? 0) + 1);
  let year: string | null = null;
  for (const [y, n] of counts) if (year === null || n > (counts.get(year) ?? 0)) year = y;
  return year === null ? null : shortAcademicYear(year);
}

/** "2025/2026" → "2025/26", "2026-2027" → "2026/27"; a single year ("2026") or anything else is kept as it is. */
export function shortAcademicYear(year: string): string {
  const m = /^(\d{4})\s*[/\-–]\s*(\d{2})(\d{2})$/.exec(year.trim());
  return m ? `${m[1]}/${m[3]}` : year.trim();
}

interface PricedLine {
  yearly: number;
  academicYear: string | null;
}

/** The yearly prices for students from abroad, one per programme, in the currency most programmes use. */
function pricedLines(programs: readonly Item[]): { currency: string; lines: PricedLine[] } | null {
  const byCurrency = new Map<string, PricedLine[]>();
  for (const p of programs) {
    for (const t of p.tuition) {
      if (t.appliesTo === 'eu' || t.appliesTo === 'domestic' || t.amount === null || t.amount <= 0) continue;
      const yearly = t.period === 'year' ? t.amount : t.period === 'semester' ? t.amount * 2 : t.period === 'total' && p.durationYears ? t.amount / Math.max(1, p.durationYears) : null;
      if (yearly === null || !Number.isFinite(yearly) || yearly <= 0) continue;
      byCurrency.set(t.currency, [...(byCurrency.get(t.currency) ?? []), { yearly, academicYear: p.academicYear ?? null }]);
      break; // one line per programme: the first that applies to students from abroad
    }
  }
  let best: [string, PricedLine[]] | null = null;
  for (const entry of byCurrency) if (!best || entry[1].length > best[1].length) best = entry;
  return best ? { currency: best[0], lines: best[1] } : null;
}
