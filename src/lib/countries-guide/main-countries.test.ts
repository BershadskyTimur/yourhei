import { describe, expect, it } from 'vitest';
import { mainCountries } from './main-countries';

describe('main countries', () => {
  const all = mainCountries(new Date('2026-12-10T00:00:00Z'));
  const of = (cc: string) => all.find((c) => c.country === cc);

  it('are those with a guide or with an offered "Study in" page, each once', () => {
    expect(new Set(all.map((c) => c.country)).size).toBe(all.length);
    for (const cc of ['DE', 'GB', 'NL', 'FI', 'CZ', 'PL', 'TR', 'US', 'AU', 'SE']) expect(of(cc), cc).toBeDefined();
    for (const cc of ['GU', 'PR']) expect(of(cc), cc).toBeUndefined();
  });
  it('say which pages each has', () => {
    expect(of('DE')).toEqual({ country: 'DE', guide: true, study: true, deadlines: true });
    expect(of('US')).toEqual({ country: 'US', guide: false, study: true, deadlines: false });
    expect(of('PL')?.study).toBe(false);
  });
});
