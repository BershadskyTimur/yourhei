import { livingMinimum, type LivingMinimum } from '@/lib/countries-guide/guides';
import { ROWS, nextPerInstitution, ofCountry, type DeadlineRow } from '@/lib/deadlines/deadlines';
import { benchmarkOf, yearBudget, type CountryBenchmark, type YearBudget } from '@/lib/institutions/cost-modules';
import { RANKED, ofCountry as rankedOfCountry, type RankedInstitution } from '@/lib/institutions/ranked';

// What the pages "Study in <country>" and /countries say about a country, put together only from files of the project (no
// database read): the typical price, the living money of the study visa, a year of both, the application dates and the
// institutions from world rankings. A figure the files do not have is simply not shown.

/** How many institutions with the nearest dates, and how many ranked ones, the study page links to. */
const NEXT_DATES = 8;
const RANKED_SHOWN = 12;

export interface CountryFacts {
  benchmark: CountryBenchmark | null;
  living: LivingMinimum | null;
  budget: YearBudget | null;
  /** all upcoming dates open to students from abroad, soonest first */
  dates: DeadlineRow[];
  /** the nearest date of each of the first institutions */
  next: DeadlineRow[];
  ranked: RankedInstitution[];
}

export function countryFacts(country: string, today: Date = new Date()): CountryFacts {
  const cc = country.toUpperCase();
  const benchmark = benchmarkOf(cc);
  // a date only for citizens of the EU is of no use to the reader of this site
  const abroad = ROWS.filter((r) => r.a !== 'eu');
  return {
    benchmark,
    living: livingMinimum(cc),
    budget: benchmark ? yearBudget(cc, null, { amount: benchmark.median, currency: benchmark.currency }) : null,
    dates: ofCountry(cc, abroad, today),
    next: nextPerInstitution([cc], NEXT_DATES, abroad, today),
    ranked: rankedOfCountry(RANKED, cc, RANKED_SHOWN),
  };
}
