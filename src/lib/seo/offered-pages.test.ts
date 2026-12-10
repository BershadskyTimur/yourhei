import { describe, expect, it } from 'vitest';
import { pageSlugs } from '@/lib/institutions/country-list';
import thin from '../../../data/generated/thin-institutions.json';
import { MIN_OFFERED_LIST, isOfferedList, isOfferedStudyCountry, offeredCount, studyFieldLocales } from './offered-pages';

describe('field pages in Russian', () => {
  it('are closed, in every other language nothing changes', () => {
    const locales = studyFieldLocales('DE', '061')!;
    expect(locales).not.toContain('ru');
    expect(locales).toContain('en');
    expect(locales).toContain('ka');
  });
  it('stay open for the two Google had in its index', () => {
    expect(studyFieldLocales('AU', '042')).toBeUndefined();
    expect(studyFieldLocales('cz', '031')).toBeUndefined();
  });
});

describe('lists of a country', () => {
  const closed = (thin.items as Record<string, string[]>).au.slice(0, 3).map((slug) => ({ slug, country: 'AU' }));
  const open = Array.from({ length: MIN_OFFERED_LIST }, (_, i) => ({ slug: `zz-open-${i}`, country: 'AU' }));

  it('count only the institutions with an offered page', () => {
    expect(offeredCount([...closed, ...open], 'au')).toBe(MIN_OFFERED_LIST);
    expect(isOfferedList(MIN_OFFERED_LIST)).toBe(true);
    expect(isOfferedList(MIN_OFFERED_LIST - 1)).toBe(false);
  });
  it('put the offered pages first, then the closed ones', () => {
    const page = pageSlugs([...closed, ...open], 'AU', 1);
    expect(page.slugs.slice(0, MIN_OFFERED_LIST)).toEqual(open.map((p) => p.slug).sort());
    expect(page.slugs.slice(MIN_OFFERED_LIST)).toEqual(closed.map((p) => p.slug).sort());
    expect(page.offered).toBe(MIN_OFFERED_LIST);
    expect(page.total).toBe(MIN_OFFERED_LIST + 3);
  });
});

describe('the page "Study in <country>"', () => {
  const day = new Date('2026-12-10T00:00:00Z');
  it('is offered where the site has prices, visa money, dates or rankings', () => {
    for (const cc of ['AU', 'DE', 'FI', 'NL', 'SE', 'US', 'CZ']) expect(isOfferedStudyCountry(cc, day), cc).toBe(true);
  });
  it('is closed where it has almost nothing but the list of fields', () => {
    // GB: its ranked universities have no page offered to search (no price, no date), so only the visa money is left
    for (const cc of ['GB', 'GU', 'PR', 'TR']) expect(isOfferedStudyCountry(cc, day), cc).toBe(false);
  });
});
