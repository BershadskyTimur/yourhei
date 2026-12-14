import { describe, expect, it } from 'vitest';
import { typicalYearly } from '../seo/tuition-range';
import { BENCHMARK_MIN_INSTITUTIONS, benchmarkOf, compareWithCountry, yearBudget } from './cost-modules';

const line = (amount: number, currency = 'USD', period: 'year' | 'semester' | 'total' = 'year') => ({ appliesTo: 'international' as const, amount, currency, period, note: null });

describe('typicalYearly', () => {
  it('is the median of the programmes’ yearly prices in the main currency', () => {
    expect(typicalYearly([{ tuition: [line(10000)], durationYears: 1 }, { tuition: [line(30000)], durationYears: 1 }, { tuition: [line(20000)], durationYears: 1 }])).toEqual({ amount: 20000, currency: 'USD' });
    expect(typicalYearly([{ tuition: [line(5000, 'EUR', 'semester')], durationYears: 2 }, { tuition: [line(20000, 'EUR', 'total')], durationYears: 2 }])).toEqual({ amount: 10000, currency: 'EUR' });
    expect(typicalYearly([{ tuition: [], durationYears: 1 }])).toBeNull();
  });
});

describe('compareWithCountry (Module A)', () => {
  const us = benchmarkOf('US')!;
  it('says how many times above or below the country median, and the price band', () => {
    const dear = compareWithCountry('us', { amount: us.median * 3, currency: 'USD' })!;
    expect(dear.direction).toBe('above');
    expect(dear.ratio).toBe(3);
    expect(dear.band).toBe(us.median * 3 >= us.p90 ? 'top10' : 'top25');
    const cheap = compareWithCountry('US', { amount: Math.round(us.median / 2), currency: 'USD' })!;
    expect(cheap.direction).toBe('below');
    expect(cheap.ratio).toBe(2);
    expect(compareWithCountry('US', { amount: us.median, currency: 'USD' })!).toMatchObject({ direction: 'same', band: 'middle' });
  });
  it('shows nothing without a price, in another currency, or for a country with few priced institutions', () => {
    expect(compareWithCountry('US', null)).toBeNull();
    expect(compareWithCountry('US', { amount: 10000, currency: 'EUR' })).toBeNull();
    expect(benchmarkOf('GE')).toBeNull();
    expect(BENCHMARK_MIN_INSTITUTIONS).toBeGreaterThanOrEqual(10);
  });
});

describe('yearBudget (Module B)', () => {
  it('adds the visa living money of the country to the price, in the same currency', () => {
    const b = yearBudget('DE', 'Passau', { amount: 3000, currency: 'EUR' })!;
    expect(b.living).toBe(992 * 12);
    expect(b.total).toBe(3000 + 992 * 12);
    expect(b.livingCity).toBeNull();
  });
  it('takes the city figure where the country has several (London), else the first', () => {
    expect(yearBudget('GB', 'London', { amount: 20000, currency: 'GBP' })!.livingCity).toBe('London');
    expect(yearBudget('GB', 'Leeds', { amount: 20000, currency: 'GBP' })!.livingCity).toBe('Outside London');
  });
  it('is not shown for a country without living data (the US) or in another currency', () => {
    expect(yearBudget('US', 'Boston', { amount: 50000, currency: 'USD' })).toBeNull();
    expect(yearBudget('DE', 'Berlin', { amount: 3000, currency: 'USD' })).toBeNull();
  });
});

describe('yearBudget for a free institution', () => {
  it('is the living money alone', () => {
    const b = yearBudget('DE', 'Passau', null, true)!;
    expect(b.tuition).toBe(0);
    expect(b.total).toBe(992 * 12);
    expect(yearBudget('US', 'Boston', null, true)).toBeNull();
  });
});

describe('compareWithCountry for an institution with free degree programmes', () => {
  it('never calls it one of the dearest', () => {
    expect(compareWithCountry('DE', { amount: 21450, currency: 'EUR' })!.band).toBe('top10');
    expect(compareWithCountry('DE', { amount: 21450, currency: 'EUR' }, true)).toBeNull();
    expect(compareWithCountry('DE', { amount: 3000, currency: 'EUR' }, true)!.direction).toBe('below');
  });
});
