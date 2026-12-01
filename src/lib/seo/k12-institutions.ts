import data from '../../../data/generated/k12-institutions.json';

// The schools for children (K-12) that have pages on the site: type "school", published programmes, nothing at university level
// (worked out in the database by scripts/build-k12.mjs). A visitor who wants a university does not look for them, and their pages
// are the same table of fees under another name, so they carry noindex and the sitemap leaves them out. Each page decides its own
// noindex from its type and levels (isIndexableInstitution in institution-index.ts); this list only keeps the sitemap in step
// without reading every programme of every institution.

const K12 = new Set(Object.entries(data.items as Record<string, string[]>).flatMap(([country, slugs]) => slugs.map((slug) => `${country.toLowerCase()}/${slug}`)));

/** Whether the institution (country code in any case, address slug) is on the list of schools kept out of search. */
export function isListedK12(country: string, slug: string): boolean {
  return K12.has(`${country.toLowerCase()}/${slug}`);
}

/** How many schools are on the list (for the checks). */
export const K12_COUNT = K12.size;
