import { describe, expect, it } from 'vitest';
import { ABOUT_SOURCES } from '@/lib/about/data-sources';
import { SOURCES, sourceOf } from './sources';

describe('data sources', () => {
  it('names the source of the Swedish programmes', () => {
    expect(sourceOf('universityadmissions')?.countries).toEqual(['SE']);
  });

  it('has a named source for every source listed on the About page', () => {
    const covered = new Set(Object.values(SOURCES).flatMap((s) => s.countries));
    for (const row of ABOUT_SOURCES) for (const country of row.countries) expect(covered, `${row.name}: ${country}`).toContain(country);
  });
});
