import rates from '../../../data/reference/ecb-rates.json';
import living from '../../../data/reference/living-costs.json';
import benchmarks from '../../../data/generated/tuition-benchmarks.json';
import { BENCHMARK_MIN_INSTITUTIONS, benchmarkOf, yearBudget, type CountryBenchmark } from '@/lib/institutions/cost-modules';
import { EXCLUDED_COUNTRIES } from '@/lib/seo/index-gate';

// The study cost research page (/research/study-and-living-costs): one table of what a year abroad costs, put together only from
// data the site already has, with nothing estimated:
//  - tuition: the median yearly price for students from abroad of the institutions of a country on YourHEI
//    (data/generated/tuition-benchmarks.json); a country with fewer than BENCHMARK_MIN_INSTITUTIONS priced institutions is listed
//    with "too few institutions" instead of a median (the same rule as the institution pages),
//  - living: the monthly money the country requires a student to prove for the visa (data/reference/living-costs.json),
//  - a year: tuition + 12 × living, only when both are known in the same currency (yearBudget, as on the institution pages),
//  - US dollars: the reference rates of the European Central Bank on one day (data/reference/ecb-rates.json), to rank the countries.

export const RESEARCH_PATH = '/research/study-and-living-costs';
/** When the page was put together (the tuition medians are of this day; the living figures were checked on LIVING_CHECKED). */
export const RESEARCH_PUBLISHED = '2026-12-15';
export const TUITION_BUILT: string = benchmarks.generated;
export const LIVING_CHECKED: string = living.accessed;
export const RATES_DATE: string = rates.date;
export const RATES_SOURCE: string = rates.source;

interface LivingItem {
  country: string;
  currency: string;
  cities: { en: string; amount: number; ru?: string }[];
  year: string;
  url: string;
}

export interface StudyCostRow {
  country: string;
  tuition: (CountryBenchmark & { usd: number | null }) | null;
  /** the number of priced institutions when there are too few for a median (the median is not shown) */
  fewInstitutions: number | null;
  living: { currency: string; cities: { en: string; ru?: string; amount: number }[]; year: string; url: string; usd: number | null } | null;
  /** tuition + 12 × the first living figure (outside London for the United Kingdom) */
  year: { currency: string; total: number; usd: number | null } | null;
}

const PER_EURO = rates.perEuro as Record<string, number>;

/** An amount in US dollars at the ECB rates of RATES_DATE, rounded to a dollar; null for a currency the file does not have. */
export function toUsd(amount: number, currency: string): number | null {
  const from = PER_EURO[currency];
  const usd = PER_EURO.USD;
  if (!from || !usd) return null;
  return Math.round((amount / from) * usd);
}

/** The rows of the table, cheapest first: full years, then countries with the living figure only, then tuition only. */
export function studyCostRows(): StudyCostRow[] {
  const items = living.items as LivingItem[];
  const countries = new Set(
    [...items.map((i) => i.country), ...(benchmarks.items as CountryBenchmark[]).map((b) => b.country)].filter(
      (c) => !EXCLUDED_COUNTRIES.includes(c.toUpperCase()),
    ),
  );
  const rows: StudyCostRow[] = [];
  for (const country of countries) {
    const b = benchmarkOf(country);
    const l = items.find((i) => i.country === country);
    const few = (benchmarks.items as CountryBenchmark[]).find((x) => x.country === country && x.institutions < BENCHMARK_MIN_INSTITUTIONS);
    const budget = b ? yearBudget(country, null, { amount: b.median, currency: b.currency }) : null;
    rows.push({
      country,
      tuition: b ? { ...b, usd: toUsd(b.median, b.currency) } : null,
      fewInstitutions: few ? few.institutions : null,
      living: l ? { currency: l.currency, cities: l.cities.map((c) => ({ en: c.en, ru: c.ru, amount: c.amount })), year: l.year, url: l.url, usd: toUsd(l.cities[0].amount, l.currency) } : null,
      year: budget ? { currency: budget.currency, total: budget.total, usd: toUsd(budget.total, budget.currency) } : null,
    });
  }
  const group = (r: StudyCostRow) => (r.year ? 0 : r.living ? 1 : 2);
  const key = (r: StudyCostRow) => r.year?.usd ?? r.living?.usd ?? r.tuition?.usd ?? Infinity;
  return rows.sort((a, b) => group(a) - group(b) || key(a) - key(b) || a.country.localeCompare(b.country));
}

/** The table as CSV (for journalists and researchers who want to reuse it), amounts in the country's currency and in US dollars. */
export function studyCostCsv(rows: StudyCostRow[]): string {
  const head = ['country', 'tuition_median_year', 'tuition_p25', 'tuition_p75', 'tuition_currency', 'institutions', 'tuition_median_usd', 'visa_living_month', 'visa_living_currency', 'visa_living_month_usd', 'visa_rule_year', 'year_total', 'year_total_usd', 'visa_source'];
  const cell = (v: string | number | null | undefined) => (v === null || v === undefined ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const lines = rows.map((r) =>
    [r.country, r.tuition?.median, r.tuition?.p25, r.tuition?.p75, r.tuition?.currency, r.tuition?.institutions, r.tuition?.usd, r.living?.cities[0].amount, r.living?.currency, r.living?.usd, r.living?.year, r.year?.total, r.year?.usd, r.living?.url].map(cell).join(','),
  );
  return [head.join(','), ...lines].join('\n') + '\n';
}
