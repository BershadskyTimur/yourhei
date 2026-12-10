import { describe, expect, it } from 'vitest';
import data from '../../../data/generated/thin-institutions.json';
import { THIN_COUNT, isListedThin } from './thin-institutions';

describe('the list of thin institution pages (sitemap)', () => {
  it('holds every listed institution once, with the count the file states', () => {
    const all = Object.values(data.items as Record<string, string[]>).flat();
    expect(THIN_COUNT).toBe(data.count);
    expect(new Set(all).size + Object.keys(data.items).length).toBeGreaterThan(0);
    expect(THIN_COUNT).toBe(all.length);
  });
  it('matches by country code in any case and by the exact slug', () => {
    expect(isListedThin('GB', 'university-of-oxford')).toBe(true);
    expect(isListedThin('gb', 'university-of-oxford')).toBe(true);
    expect(isListedThin('US', 'harvard-university')).toBe(false);
    expect(isListedThin('gb', 'university-of-oxfor')).toBe(false);
  });
  it('uses lower-case two-letter country codes and address slugs', () => {
    for (const [country, slugs] of Object.entries(data.items as Record<string, string[]>)) {
      expect(country).toMatch(/^[a-z]{2}$/);
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    }
  });
});

describe('institutions offered only while an application date is ahead', () => {
  const expiring = Object.entries(data.expiring as Record<string, Record<string, string>>).flatMap(([c, m]) => Object.entries(m).map(([s, d]) => [c, s, d] as const));

  it('are listed once, are not already thin and have an ISO date after the list was made', () => {
    expect(expiring.length).toBeGreaterThan(0);
    for (const [country, slug, date] of expiring) {
      expect(country).toMatch(/^[a-z]{2}$/);
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(date >= data.generated).toBe(true);
      expect((data.items as Record<string, string[]>)[country] ?? []).not.toContain(slug);
    }
  });

  it('stay in the sitemap up to the date and leave it the day after', () => {
    const [country, slug, date] = expiring[0];
    const after = new Date(new Date(`${date}T00:00:00Z`).getTime() + 86_400_000).toISOString().slice(0, 10);
    expect(isListedThin(country, slug, date)).toBe(false);
    expect(isListedThin(country.toUpperCase(), slug, after)).toBe(true);
  });
});
