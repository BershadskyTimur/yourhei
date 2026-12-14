import benchmarks from '../../../data/generated/tuition-benchmarks.json';
import living from '../../../data/reference/living-costs.json';

// Two figures of the institution page worked out from data the site already has (decision of 01.12.2026, "information gain"):
//  A. how the institution's typical yearly price compares with the other institutions of its country on YourHEI,
//  B. a rough budget for one year: that price plus the living money the country requires for a student visa.
// Nothing is estimated beyond these sources: a block is not shown when a figure is missing or the currencies differ.

export interface CountryBenchmark {
  country: string;
  currency: string;
  institutions: number;
  p10: number;
  p25: number;
  median: number;
  p75: number;
  p90: number;
}

/** A country needs this many priced institutions for its median to say something. */
export const BENCHMARK_MIN_INSTITUTIONS = 15;

const BENCHMARKS = new Map((benchmarks.items as CountryBenchmark[]).map((b) => [b.country, b]));

export function benchmarkOf(country: string): CountryBenchmark | null {
  const b = BENCHMARKS.get(country.toUpperCase());
  return b && b.institutions >= BENCHMARK_MIN_INSTITUTIONS ? b : null;
}

/** Where a price falls among the institutions of the country. */
export type PriceBand = 'top10' | 'top25' | 'middle' | 'low25' | 'low10';

export interface BenchmarkResult {
  benchmark: CountryBenchmark;
  /** price ÷ median, rounded to one decimal */
  ratio: number;
  /** above, below or about the median (within 5%) */
  direction: 'above' | 'below' | 'same';
  band: PriceBand;
}

/**
 * `hasFreeDegree`: the institution also has a free bachelor's or master's programme. Such an institution is never shown as one of
 * the dearest of its country because of a few paid programmes (no comparison above the median is made).
 */
export function compareWithCountry(country: string, price: { amount: number; currency: string } | null, hasFreeDegree = false): BenchmarkResult | null {
  const b = benchmarkOf(country);
  if (!b || !price || price.currency !== b.currency || price.amount <= 0 || b.median <= 0) return null;
  const raw = price.amount / b.median;
  const direction = raw > 1.05 ? 'above' : raw < 0.95 ? 'below' : 'same';
  // below the median the page says "N times cheaper": median ÷ price
  const ratio = Math.round((direction === 'below' ? b.median / price.amount : raw) * 10) / 10;
  if (hasFreeDegree && direction === 'above') return null;
  const band: PriceBand = price.amount >= b.p90 ? 'top10' : price.amount >= b.p75 ? 'top25' : price.amount <= b.p10 ? 'low10' : price.amount <= b.p25 ? 'low25' : 'middle';
  return { benchmark: b, ratio, direction, band };
}

interface LivingItem {
  country: string;
  currency: string;
  cities: { en: string; amount: number }[];
  year: string;
  url: string;
}

export interface YearBudget {
  currency: string;
  tuition: number;
  living: number;
  total: number;
  /** the year of the living figure and its official page */
  livingYear: string;
  livingUrl: string;
  /** the city the living figure is for, when the country has more than one ("London") */
  livingCity: string | null;
}

/**
 * Tuition + the yearly living money the country requires for a study visa, when both are known in the same currency. `free`: every
 * programme is free (public universities in Germany), so the budget is the living money alone.
 */
export function yearBudget(country: string, city: string | null | undefined, known: { amount: number; currency: string } | null, free = false): YearBudget | null {
  const item = (living.items as LivingItem[]).find((i) => i.country === country.toUpperCase());
  const price = free ? { amount: 0, currency: item?.currency ?? '' } : known;
  if (!item || !price || price.currency !== item.currency || item.cities.length === 0) return null;
  const wanted = (city ?? '').toLowerCase();
  const here = item.cities.find((c) => c.en.toLowerCase() === wanted) ?? item.cities[0];
  const yearly = Math.round(here.amount * 12);
  return {
    currency: item.currency,
    tuition: price.amount,
    living: yearly,
    total: price.amount + yearly,
    livingYear: item.year,
    livingUrl: item.url,
    livingCity: item.cities.length > 1 ? here.en : null,
  };
}
