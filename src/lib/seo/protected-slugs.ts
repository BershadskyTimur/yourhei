// Institution pages that already brought clicks or top-20 impressions in Search Console (export of 01.12.2026). Their pages are
// never closed with noindex by the index quality gate, whatever their data: losing a page Google already shows costs more than
// keeping one thin page. Only a page without any programme is kept out (it has nothing to show).
//
// No imports here: scripts/build-index-gate.mjs reads this file directly with Node.

export const PROTECTED_SLUGS: readonly string[] = [
  'duke-university',
  'harvard-university',
  'university-of-gothenburg',
  'university-of-twente',
  'bentley-university',
  'technical-university-of-munich',
  'karolinska-institutet',
  'sodertorn-university',
  'american-university-of-armenia',
  'bilkent-university',
  'university-of-turku',
  'jagiellonian-university',
  'heaton-institute-of-technology',
  'southern-illinois-university-edwardsville',
  'goldstone-college',
  'malmo-university',
  'linkoping-university',
  'orebro-university',
  'stockholm-university',
  'amsterdam-university-of-applied-sciences',
  'rotterdam-university-of-applied-sciences',
  'university-of-massachusetts-amherst',
  'thomas-jefferson-university',
  'fisher-college',
  'university-of-kansas',
  'california-institute-of-technology',
  'emory-university',
  'baylor-university',
];

const PROTECTED = new Set(PROTECTED_SLUGS);

/** Whether the page of the institution with this address slug is protected from noindex. */
export function isProtectedSlug(slug: string): boolean {
  return PROTECTED.has(slug);
}
