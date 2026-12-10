import { countriesWithDeadlines } from '@/lib/deadlines/deadlines';
import { isOfferedStudyCountry } from '@/lib/seo/offered-pages';
import { combosOfCountry, studyCountries } from '@/lib/study/combos';
import { GUIDES, guideOf } from './guides';

// The countries the site has the most to say about: those with a guide and those whose page "Study in <country>" is offered to
// search engines. The home page and /countries link to what each of them has.

export interface MainCountry {
  /** ISO code, upper case */
  country: string;
  /** which pages the country has */
  guide: boolean;
  study: boolean;
  deadlines: boolean;
}

export function mainCountries(today: Date = new Date()): MainCountry[] {
  const dated = new Set(countriesWithDeadlines(undefined, today).map((c) => c.country));
  const codes = new Set([...GUIDES.map((g) => g.country), ...studyCountries().filter((c) => isOfferedStudyCountry(c, today))]);
  return [...codes].map((country) => ({ country, guide: guideOf(country) !== null, study: combosOfCountry(country).length > 0, deadlines: dated.has(country) }));
}
