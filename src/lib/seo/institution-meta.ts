// The title and the description of an institution page in the search results. The rule (SEO audit of 9 Nov 2026): the title
// promises only what the page has. With a known price it says "tuition <year of the prices>"; without one it says "programmes and
// how to apply" and never "tuition". The texts come from messages/<language>.json (namespace Seo); here they are only put together.

/** A message of the Seo namespace with its values (the page passes next-intl's `t`). */
export type SeoText = (key: string, values?: Record<string, string | number>) => string;

/** The original name next to the name in the language of the page, when it says something more: "Университет Бентли (Bentley University)". */
export function nameWithOriginal(name: string, original: string | null | undefined): string | null {
  const first = (original ?? '').split(';')[0].trim();
  if (!first) return null;
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  if (plain(first) === plain(name) || plain(name).includes(plain(first))) return null;
  return `${name} (${first})`;
}

export interface TitleInput {
  name: string;
  original: string | null | undefined;
  /** the city, or the country when the city is not known */
  place: string;
  /** a yearly price for students from abroad is known */
  fee: boolean;
  /** the short academic year of the prices ("2025/26"); null when the programmes do not say it */
  year: string | null;
  /** the country as the page writes it ("США"): the first titles are "{name} ({country}): …"; left out when empty or missing */
  country?: string;
  /** the yearly price for the title ("61 676 $", "от 29 480 AUD"); only given when `fee` is true. Without it the titles carry the year only */
  price?: string | null;
  /** an upcoming application date is known (the page shows it): the title may say "дедлайны" */
  hasDeadline?: boolean;
  /** every programme is free: the title may say "бесплатное обучение" */
  free?: boolean;
}

/**
 * The titles to try, the most complete first; `fitTitle` keeps the first that fits in 60 characters. The name with the original
 * name (people search both) in the full and the short form, then the name alone. With a price (23.11.2026: people search
 * "<institution> стоимость", and a figure and a date in the title are what they compare): "стоимость {price}/год, дедлайны" when
 * a date is known, then "стоимость обучения {price}/год", then "стоимость {price}/год", the country first and dropped first when
 * the title is too long; then the older forms with the year of the prices, "стоимость обучения {year}" and "стоимость {year}".
 * Without a price: "бесплатное обучение" (everything free), "поступление и дедлайны" (a date is known),
 * "программы и поступление" with the place, then without it, at last "{name}: программы". A title never promises what the page
 * does not have (SEO audit of 9 Nov 2026).
 */
export function institutionTitleCandidates(t: SeoText, input: TitleInput): string[] {
  const full = nameWithOriginal(input.name, input.original);
  const names = full ? [full, input.name] : [input.name];
  const withCountry = input.country ? `${input.name} (${input.country})` : null;
  // the name with the country first, then the name with its original, then the name alone
  const subjects = [...(withCountry ? [withCountry] : []), ...names];
  // a missing year leaves no gap ("стоимость обучения" instead of "стоимость обучения ")
  const text = (key: string, values: Record<string, string>) => t(key, values).replace(/\s+/g, ' ').trim();
  if (input.fee) {
    const year = input.year ?? '';
    const price = input.price ?? '';
    const rich = price
      ? [
          ...(input.hasDeadline ? [...(withCountry ? [text('institutionTitleFeeDeadlines', { name: withCountry, price })] : []), text('institutionTitleFeeDeadlines', { name: input.name, price })] : []),
          ...subjects.map((name) => text('institutionTitleFeePrice', { name, price })),
          // for a long name: "стоимость" instead of "стоимость обучения"
          ...names.map((name) => text('institutionTitleFeePriceShort', { name, price })),
        ]
      : [];
    return [...rich, ...names.flatMap((name) => [text('institutionTitleFee', { name, year }), text('institutionTitleFeeShort', { name, year })])];
  }
  const own = input.free ? 'institutionTitleFree' : input.hasDeadline ? 'institutionTitleDeadlines' : null;
  return [
    ...(own ? subjects.map((name) => text(own, { name })) : []),
    ...names.flatMap((name) => [...(input.place ? [text('institutionTitleProgrammes', { name, place: input.place })] : []), text('institutionTitleProgrammesShort', { name })]),
    text('institutionTitleProgrammesShortest', { name: input.name }),
  ];
}

/**
 * A thin institution page (decision of the owner, 17.11.2026, after Google dropped half of the site from its index on 10.11.2026):
 * no known yearly price for students from abroad, no free programme and no upcoming application date. Such a page only lists
 * programme names and says "fees not confirmed yet", so it is kept out of the search results (visitors can still open it) and out
 * of the sitemap (data/generated/thin-institutions.json is the same rule worked out in the database). It is offered again as soon
 * as the institution gets a price or a deadline.
 */
export function isThinInstitution(facts: { tuition: unknown; freeCount: number; deadlines: readonly string[] }): boolean {
  return facts.tuition === null && facts.freeCount === 0 && facts.deadlines.length === 0;
}

/** The length a description is filled up to: search engines show about 155-160 characters. */
export const DESCRIPTION_TARGET = 155;

/**
 * A description from sentences, the most important first: the first one always, each next one only while the whole stays within
 * `max` characters (a sentence that does not fit is skipped, a shorter one after it may still fit). Empty sentences are left out.
 */
export function composeDescription(sentences: readonly (string | null | undefined | false)[], max = DESCRIPTION_TARGET): string {
  const [first, ...rest] = sentences.filter((s): s is string => typeof s === 'string' && s.trim() !== '').map((s) => s.trim());
  if (first === undefined) return '';
  let text = first;
  for (const s of rest) if (text.length + 1 + s.length <= max) text = `${text} ${s}`;
  return text;
}
