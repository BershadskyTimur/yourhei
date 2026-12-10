import { describe, expect, it } from 'vitest';
import { countryFacts } from './country-facts';

const day = new Date('2026-12-10T00:00:00Z');

describe('what the site knows about a country', () => {
  it('gives Germany a price, visa money, a year of both, dates and ranked universities', () => {
    const f = countryFacts('de', day);
    expect(f.benchmark?.currency).toBe('EUR');
    expect(f.living?.currency).toBe('EUR');
    expect(f.budget?.total).toBe(f.benchmark!.median + Math.round(f.living!.amount * 12));
    expect(f.next.length).toBeGreaterThan(0);
    expect(f.ranked.length).toBeGreaterThan(0);
  });
  it('shows no date that has passed or is only for citizens of the EU', () => {
    const f = countryFacts('NL', day);
    for (const r of [...f.dates, ...f.next]) {
      expect(r.d >= '2026-12-10').toBe(true);
      expect(r.a).not.toBe('eu');
    }
  });
  it('leaves out what the files do not have', () => {
    const f = countryFacts('US', day);
    expect(f.living).toBeNull();
    expect(f.budget).toBeNull();
    const none = countryFacts('GU', day);
    expect([none.benchmark, none.living, none.budget, none.dates.length, none.ranked.length]).toEqual([null, null, null, 0, 0]);
  });
});
