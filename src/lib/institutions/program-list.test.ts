import { describe, expect, it } from 'vitest';
import type { ProgramDetail } from './program-detail';
import { FULL_CARDS, SHORT_LINES, groupPrograms, uniquePrograms, mainPrice } from './program-list';

const program = (id: string, over: Partial<ProgramDetail> = {}): ProgramDetail => ({
  id, names: { en: `Programme ${id}` }, level: 'bachelor', iscedF: null, languages: ['en'], durationYears: 3, intakes: [], tuition: [], free: false,
  minScores: [], documents: [], entrance: null, deadlines: [], applicationFee: null, applicationUrl: null, academicYear: null, byInstitution: false, source: null,
  ...over,
});
const many = (n: number, level: string, from = 0) => Array.from({ length: n }, (_, i) => program(`${level}${from + i}`, { level }));

describe('uniquePrograms', () => {
  it('keeps one of the programmes that differ only in the row id or the order of a list', () => {
    const a = program('1', { names: { en: 'Law' }, languages: ['en', 'de'] });
    const b = program('2', { names: { en: 'Law' }, languages: ['de', 'en'] });
    expect(uniquePrograms([a, b])).toEqual([a]);
  });

  it('keeps both when anything a visitor could see differs', () => {
    const a = program('1', { names: { en: 'Law' } });
    expect(uniquePrograms([a, program('2', { names: { en: 'Law' }, durationYears: 4 })])).toHaveLength(2);
    expect(uniquePrograms([a, program('3', { names: { en: 'Law' }, applicationUrl: 'https://example.org/b' })])).toHaveLength(2);
  });
});

describe('groupPrograms', () => {
  const today = '2026-12-11';

  it('shows a small institution wholly as cards', () => {
    const [g] = groupPrograms(many(5, 'master'), ['bachelor', 'master'], today);
    expect(g).toMatchObject({ level: 'master', unlisted: 0 });
    expect(g!.cards).toHaveLength(5);
    expect(g!.lines).toHaveLength(0);
  });

  it('shares the cards and the lines between the levels and counts the rest', () => {
    const groups = groupPrograms([...many(1000, 'bachelor'), ...many(4, 'phd')], ['bachelor', 'master', 'phd'], today);
    expect(groups.map((g) => g.level)).toEqual(['bachelor', 'phd']);
    expect(groups[1]!.cards).toHaveLength(4);
    expect(groups[0]!.cards).toHaveLength(FULL_CARDS - 4);
    expect(groups[0]!.lines).toHaveLength(SHORT_LINES);
    expect(groups[0]!.unlisted).toBe(1000 - (FULL_CARDS - 4) - SHORT_LINES);
  });

  it('puts the programmes with a price and a date ahead first', () => {
    const priced = program('p', { tuition: [{ amount: 100, currency: 'EUR', period: 'year', appliesTo: 'all' }] });
    const dated = program('d', { deadlines: [{ intake: '2027-09', appliesTo: 'all', date: '2027-05-01' }] });
    const past = program('old', { deadlines: [{ intake: '2026-09', appliesTo: 'all', date: '2026-05-01' }] });
    const [g] = groupPrograms([past, dated, priced], ['bachelor'], today);
    expect(g!.cards.map((p) => p.id)).toEqual(['p', 'd', 'old']);
  });
});

describe('mainPrice', () => {
  const line = (appliesTo: string, amount: number | null) => ({ amount, currency: 'EUR', period: 'year', appliesTo }) as Parameters<typeof mainPrice>[0][number];
  it('takes the price for students from abroad, not the first line', () => {
    expect(mainPrice([line('eu', 2771), line('international', 15000)])?.amount).toBe(15000);
    expect(mainPrice([line('eu', 2771), line('all', 9000)])?.amount).toBe(9000);
    expect(mainPrice([line('international', null), line('eu', 2771)])?.amount).toBe(2771);
    expect(mainPrice([])).toBeUndefined();
  });
});
