import { describe, expect, it } from 'vitest';
import type { DeadlineRow } from '@/lib/deadlines/deadlines';
import { deadlineStudy, deadlineStudyCsv } from './deadlines-2027';

const row = (c: string, s: string, d: string, over: Partial<DeadlineRow> = {}): DeadlineRow => ({ c, s, n: s, d, i: '2027-09', a: 'all', l: ['master'], p: 1, ...over });

describe('deadline study', () => {
  const study = deadlineStudy([
    row('SE', 'a', '2027-01-15'),
    row('SE', 'b', '2027-01-15'),
    row('SE', 'a', '2027-01-20'),
    row('DE', 'c', '2027-05-31', { a: 'international' }),
    row('DE', 'c', '2027-07-15'),
    row('DE', 'd', '2027-07-15', { a: 'eu' }),
    row('DE', 'e', '2026-07-15', { i: '2026-09' }),
  ]);

  it('counts institutions, not rows, of the 2027 intakes for students from abroad', () => {
    expect(study.institutions).toBe(3);
    expect(study.countries.map((c) => [c.country, c.institutions])).toEqual([['SE', 2], ['DE', 1]]);
    expect(study.months).toEqual(['2027-01', '2027-05', '2027-07']);
    expect(study.busiestDay).toEqual({ date: '2027-01-15', institutions: 2 });
  });

  it('gives each country its busiest month and its first and last date', () => {
    expect(study.countries[0]).toMatchObject({ peak: { month: '2027-01', institutions: 2 }, first: '2027-01-15', last: '2027-01-20' });
    expect(study.countries[1]).toMatchObject({ peak: { month: '2027-05', institutions: 1 } });
  });

  it('writes one line per country and month', () => {
    expect(deadlineStudyCsv(study).split('\n').slice(0, 3)).toEqual(['country,month,institutions_with_a_date,institutions_in_country', 'SE,2027-01,2,2', 'DE,2027-05,1,1']);
  });

  it('has data on the real calendar', () => {
    expect(deadlineStudy().countries.length).toBeGreaterThanOrEqual(3);
  });
});
