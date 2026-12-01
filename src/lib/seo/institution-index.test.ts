import { describe, expect, it } from 'vitest';
import k12 from '../../../data/generated/k12-institutions.json';
import ranked from '../../../data/generated/ranked-institutions.json';
import { isRanked } from '../institutions/ranked';
import gate from '../../../data/generated/index-gate.json';
import { MIN_PROGRAMMES, lowValueReason } from './index-gate';
import { isIndexableInstitution, isK12School, isListedOutOfIndex, type IndexFacts } from './institution-index';
import { LOW_VALUE_COUNT, STUDY_FIELD_MIN, isIndexedStudyField, isListedLowValue } from './low-value-institutions';
import { PROTECTED_SLUGS } from './protected-slugs';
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
  it('without the country (old callers) the low-value rule is not applied', () => {
    expect(isIndexableInstitution({ ...university, type: 'college', levels: ['college'] })).toBe(true);
  });
});

describe('the low-value rule of 01.12.2026', () => {
  const us = { ...university, country: 'US', slug: 'some-university', nameEn: 'Some University', programCount: MIN_PROGRAMMES };
  it('closes unranked schools, vocational and language schools and foundation providers by their type', () => {
    for (const type of ['school', 'vocational', 'language_school', 'foundation']) expect(isIndexableInstitution({ ...us, country: 'AU', type, levels: ['bachelor'] })).toBe(false);
  });
  it('closes "Pty" colleges even with a deadline, and unranked colleges without an upcoming deadline', () => {
    expect(isIndexableInstitution({ ...us, country: 'AU', type: 'college', nameEn: 'Acme Education Pty Ltd', deadlines: ['2027-01-15'] })).toBe(false);
    expect(isIndexableInstitution({ ...us, type: 'college', nameEn: 'Acme College' })).toBe(false);
    expect(isIndexableInstitution({ ...us, country: 'DE', type: 'college', nameEn: 'Acme College', deadlines: ['2027-01-15'] })).toBe(true);
    expect(lowValueReason({ country: 'AU', type: 'college', nameEn: 'Sympathy College', programCount: 9, hasPrice: true, hasDeadline: false, ranked: false })).toBe('college');
  });
  it('keeps an unranked US or Australian university only with a price and enough programmes', () => {
    expect(isIndexableInstitution(us)).toBe(true);
    expect(isIndexableInstitution({ ...us, programCount: MIN_PROGRAMMES - 1 })).toBe(false);
    expect(isIndexableInstitution({ ...us, country: 'AU', programCount: 5 })).toBe(false);
    // a free university without a price is not "with a price"
    expect(isIndexableInstitution({ ...us, tuition: null, freeCount: 3 })).toBe(false);
    // elsewhere a university with a price is offered with few programmes
    expect(isIndexableInstitution({ ...us, country: 'CZ', programCount: 2 })).toBe(true);
  });
  it('never closes a ranked institution by this rule, but a ranked thin page stays out (owner decision of 23.11)', () => {
    expect(isIndexableInstitution({ ...us, programCount: 3, ranked: true })).toBe(true);
    expect(isIndexableInstitution({ ...us, type: 'vocational', ranked: true })).toBe(true);
    expect(isIndexableInstitution({ ...us, tuition: null, ranked: true })).toBe(false);
  });
  it('a protected page is offered whatever its data, but not without programmes', () => {
    for (const slug of PROTECTED_SLUGS) {
      expect(isIndexableInstitution({ ...us, slug, type: 'college', tuition: null, programCount: 1 })).toBe(true);
      expect(isIndexableInstitution({ ...us, slug, programCount: 0 })).toBe(false);
      expect(isListedOutOfIndex('us', slug)).toBe(false);
    }
  });
});

describe('the list of low-value pages (sitemap)', () => {
  const items = gate.items as Record<string, string[]>;
  it('holds the number of institutions the file states and no protected or ranked one', () => {
    expect(LOW_VALUE_COUNT).toBe(gate.count);
    for (const slug of PROTECTED_SLUGS) for (const c of Object.keys(items)) expect(isListedLowValue(c, slug)).toBe(false);
    for (const i of ranked.items) expect(isListedLowValue(i.c, i.s)).toBe(false);
  });
  it('was built with the threshold of the rule', () => {
    expect(gate.minProgrammes).toBe(MIN_PROGRAMMES);
  });
  it('offers only the study pages with enough indexed institutions, and only real study pages', () => {
    expect(STUDY_FIELD_MIN).toBeGreaterThanOrEqual(10);
    expect(isIndexedStudyField('DE', '061')).toBe(true);
    for (const k of gate.studyFields) expect(k).toMatch(/^[a-z]{2}\/\d{3}$/);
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
