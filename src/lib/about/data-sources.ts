// The table "Where the data comes from" on the about page: the counts of programmes per source on the site, taken from the
// database on 26.11.2026 (programmes of published institutions, grouped by requirements.source). A fixed table, not a query:
// the page is read rarely and the numbers change only when a new source is loaded. Update the numbers and AS_OF together.
export const ABOUT_DATA_AS_OF = '2026-11-26';

export interface AboutSourceRow {
  /** the source's own name (not translated) */
  name: string;
  url: string;
  /** the countries it covers (ISO codes, named in the visitor's language) */
  countries: string[];
  programmes: number;
}

export const ABOUT_SOURCES: AboutSourceRow[] = [
  { name: 'College Scorecard (U.S. Department of Education)', url: 'https://collegescorecard.ed.gov/', countries: ['US'], programmes: 134392 },
  { name: 'Discover Uni', url: 'https://discoveruni.gov.uk/', countries: ['GB'], programmes: 54803 },
  { name: 'CRICOS (Australian Government)', url: 'https://cricos.education.gov.au/', countries: ['AU'], programmes: 19010 },
  { name: 'Study in Czechia', url: 'https://studyin.gov.cz/', countries: ['CZ'], programmes: 8445 },
  { name: 'DAAD', url: 'https://www2.daad.de/deutschland/studienangebote/international-programmes/en/', countries: ['DE'], programmes: 2204 },
  { name: 'Study in NL (Nuffic)', url: 'https://www.studyinnl.org/', countries: ['NL'], programmes: 1474 },
  { name: 'Studyinfo (Opintopolku)', url: 'https://opintopolku.fi/', countries: ['FI'], programmes: 1052 },
  { name: 'University Admissions in Sweden', url: 'https://www.universityadmissions.se/', countries: ['SE'], programmes: 1048 },
];

/** Programmes taken from the universities' own websites (Poland, Hungary, Türkiye, the Caucasus, Central Asia and others). */
export const ABOUT_OFFICIAL_SITES_PROGRAMMES = 667;
/** Institutions with a QS, THE or ARWU place from Wikidata. */
export const ABOUT_RANKED_INSTITUTIONS = 617;
export const ABOUT_TOTAL_INSTITUTIONS = 5716;
export const ABOUT_TOTAL_PROGRAMMES = 223095;
