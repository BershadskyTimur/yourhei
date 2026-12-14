import { describe, expect, it } from 'vitest';
import { isPlainProgram, withoutBorrowedGraduatePrice, withoutLevelSuffix } from './plain-programs';

const price = [{ amount: 67250, currency: 'USD', period: 'year' as const, appliesTo: 'international' as const }];
const p = (source: string | null, level: string) => ({ source, level, tuition: price });

describe('withoutBorrowedGraduatePrice', () => {
  it('drops the undergraduate Scorecard price from master and doctoral programmes', () => {
    const out = withoutBorrowedGraduatePrice([p('scorecard', 'bachelor'), p('scorecard', 'master'), p('scorecard', 'phd')]);
    expect(out.map((x) => x.tuition.length)).toEqual([1, 0, 0]);
  });
  it('keeps the price of a college programme and of every other source', () => {
    const out = withoutBorrowedGraduatePrice([p('scorecard', 'college'), p('cricos', 'master'), p(null, 'phd')]);
    expect(out.map((x) => x.tuition.length)).toEqual([1, 1, 1]);
  });
  it('does not change the list it was given', () => {
    const list = [p('scorecard', 'master')];
    withoutBorrowedGraduatePrice(list);
    expect(list[0].tuition).toHaveLength(1);
  });
});

describe('isPlainProgram', () => {
  const plain = { byInstitution: false, durationYears: null, intakes: [], deadlines: [], minScores: [], documents: [], entrance: null, applicationFee: null };
  it('is true for a programme with only a name', () => expect(isPlainProgram(plain)).toBe(true));
  it('is false when there is anything to show', () => {
    expect(isPlainProgram({ ...plain, durationYears: 4 })).toBe(false);
    expect(isPlainProgram({ ...plain, intakes: ['9'] })).toBe(false);
    expect(isPlainProgram({ ...plain, minScores: [{ exam: 'ielts', min: 6.5 }] })).toBe(false);
    expect(isPlainProgram({ ...plain, byInstitution: true })).toBe(false);
  });
});

describe('withoutLevelSuffix', () => {
  it('cuts the level the heading already says', () => {
    expect(withoutLevelSuffix("Economics, Bachelor's degree")).toBe('Economics');
    expect(withoutLevelSuffix("Computer and Information Sciences, General, Bachelor's degree")).toBe('Computer and Information Sciences, General');
    expect(withoutLevelSuffix('Law, Doctoral degree - professional practice')).toBe('Law');
  });
  it('leaves other names alone', () => {
    expect(withoutLevelSuffix('Computer Science')).toBe('Computer Science');
    expect(withoutLevelSuffix("Bachelor's degree")).toBe("Bachelor's degree");
  });
});
