// The table "Where the data comes from" on the about page: the counts of programmes per source on the site, updated after
// the 12.12.2026 deduplication (83 734 exact copies removed: docs/audits/2026-12-10/data-quality.md). A fixed table, not a query:
// the page is read rarely and the numbers change only when a new source is loaded. Update the numbers and AS_OF together.
export const ABOUT_DATA_AS_OF = '2026-12-12';

export interface AboutSourceRow {
  /** the source's own name (not translated) */
  name: string;
  url: string;
  /** the countries it covers (ISO codes, named in the visitor's language) */
  countries: string[];
  programmes: number;
}

export const ABOUT_SOURCES: AboutSourceRow[] = [
  { name: 'College Scorecard (U.S. Department of Education)', url: 'https://collegescorecard.ed.gov/', countries: ['US'], programmes: 82052 },
  { name: 'Discover Uni', url: 'https://discoveruni.gov.uk/', countries: ['GB'], programmes: 29740 },
  { name: 'CRICOS (Australian Government)', url: 'https://cricos.education.gov.au/', countries: ['AU'], programmes: 15882 },
  { name: 'Study in Czechia', url: 'https://studyin.gov.cz/', countries: ['CZ'], programmes: 5245 },
  { name: 'DAAD', url: 'https://www2.daad.de/deutschland/studienangebote/international-programmes/en/', countries: ['DE'], programmes: 2204 },
  { name: 'Study in NL (Nuffic)', url: 'https://www.studyinnl.org/', countries: ['NL'], programmes: 1471 },
  { name: 'Studyinfo (Opintopolku)', url: 'https://opintopolku.fi/', countries: ['FI'], programmes: 1052 },
  { name: 'University Admissions in Sweden', url: 'https://www.universityadmissions.se/', countries: ['SE'], programmes: 1048 },
];

/** Programmes taken from the universities' own websites (Poland, Hungary, Türkiye, the Caucasus, Central Asia and others). */
export const ABOUT_OFFICIAL_SITES_PROGRAMMES = 667;
/** Institutions with a QS, THE or ARWU place from Wikidata. */
export const ABOUT_RANKED_INSTITUTIONS = 617;
export const ABOUT_TOTAL_PROGRAMMES = 139361;
