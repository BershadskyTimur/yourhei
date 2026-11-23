import { describe, expect, it } from 'vitest';
import k12 from '../../../data/generated/k12-institutions.json';
import ranked from '../../../data/generated/ranked-institutions.json';
import { isRanked } from '../institutions/ranked';
import { isIndexableInstitution, isK12School, isListedOutOfIndex, type IndexFacts } from './institution-index';
import { K12_COUNT, isListedK12 } from './k12-institutions';
import { isListedThin } from './thin-institutions';

const price = { min: 10000, max: 20000, currency: 'USD' };
const university: IndexFacts = { type: 'university', levels: ['bachelor', 'master'], programCount: 12, tuition: price, freeCount: 0, deadlines: [] };

describe('isK12School', () => {
  it('a school with only school-level programmes is a school for children', () => {
    expect(isK12School({ type: 'school', levels: ['school'] })).toBe(true);
    expect(isK12School({ type: 'school', levels: ['school', 'college', 'language_course'] })).toBe(true);
  });
  it('a school that teaches at university level is not', () => {
    expect(isK12School({ type: 'school', levels: ['school', 'bachelor'] })).toBe(false);
  });
  it('the type decides, never the name: other types are not schools for children', () => {
    expect(isK12School({ type: 'university', levels: ['master'] })).toBe(false);
    expect(isK12School({ type: 'college', levels: ['college'] })).toBe(false);
    expect(isK12School({ type: 'vocational', levels: ['college'] })).toBe(false);
  });
});

describe('isIndexableInstitution', () => {
  it('a university with a price is offered, with or without deadlines', () => {
    expect(isIndexableInstitution(university)).toBe(true);
    expect(isIndexableInstitution({ ...university, deadlines: ['2027-01-15'] })).toBe(true);
  });
  it('a page without programmes is kept out', () => {
    expect(isIndexableInstitution({ ...university, programCount: 0 })).toBe(false);
  });
  it('a school for children is kept out even with a price', () => {
    expect(isIndexableInstitution({ type: 'school', levels: ['school'], programCount: 3, tuition: price, freeCount: 0, deadlines: [] })).toBe(false);
  });
  it('a school in a world ranking stays in', () => {
    expect(isIndexableInstitution({ type: 'school', levels: ['school'], programCount: 3, tuition: price, freeCount: 0, deadlines: [], ranked: true })).toBe(true);
  });
  it('a thin page (no price, nothing free, no upcoming deadline) is kept out; a free programme or a deadline brings it back', () => {
    const thin = { ...university, tuition: null };
    expect(isIndexableInstitution(thin)).toBe(false);
    expect(isIndexableInstitution({ ...thin, freeCount: 1 })).toBe(true);
    expect(isIndexableInstitution({ ...thin, deadlines: ['2027-01-15'] })).toBe(true);
  });
  it('colleges and vocational institutions are judged like the rest, not closed by their type', () => {
    expect(isIndexableInstitution({ ...university, type: 'college', levels: ['college'] })).toBe(true);
    expect(isIndexableInstitution({ ...university, type: 'vocational', levels: ['college'] })).toBe(true);
  });
});

describe('the list of schools kept out (sitemap)', () => {
  const items = k12.items as Record<string, string[]>;
  it('holds the number of schools the file states, with lower-case country codes and address slugs', () => {
    expect(K12_COUNT).toBe(k12.count);
    expect(Object.values(items).flat().length).toBe(k12.count);
    for (const [country, slugs] of Object.entries(items)) {
      expect(country).toMatch(/^[a-z]{2}$/);
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    }
  });
  it('matches by country code in any case and by the exact slug', () => {
    const [country, slugs] = Object.entries(items)[0];
    expect(isListedK12(country.toUpperCase(), slugs[0])).toBe(true);
    expect(isListedK12(country, `${slugs[0]}x`)).toBe(false);
  });
  it('never lists a ranked institution, so the best-known universities stay in the sitemap', () => {
    for (const i of ranked.items) expect(isListedK12(i.c, i.s)).toBe(false);
  });
  it('keeps out the thin pages and the schools, and leaves the named universities in', () => {
    expect(isListedOutOfIndex('gb', 'university-of-oxford')).toBe(isListedThin('gb', 'university-of-oxford'));
    expect(isListedOutOfIndex('AU', Object.values(items)[0][0])).toBe(true);
    for (const [c, s] of [['us', 'harvard-university'], ['us', 'duke-university'], ['se', 'university-of-gothenburg'], ['nl', 'university-of-twente']]) {
      expect(isListedOutOfIndex(c, s)).toBe(false);
      expect(isRanked(c, s)).toBe(true);
    }
  });
});
