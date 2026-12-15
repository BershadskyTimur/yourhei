import { describe, expect, it } from 'vitest';
import { BENCHMARK_MIN_INSTITUTIONS } from '@/lib/institutions/cost-modules';
import { studyCostCsv, studyCostRows, toUsd } from './study-cost';

describe('study cost research', () => {
  const rows = studyCostRows();
  const by = (c: string) => rows.find((r) => r.country === c);

  it('converts through the euro at the ECB rates', () => {
    expect(toUsd(100, 'USD')).toBe(100);
    expect(toUsd(0, 'EUR')).toBe(0);
    expect(toUsd(100, 'XXX')).toBeNull();
  });

  it('adds a year only where both figures are known: tuition + 12 × the visa minimum', () => {
    const de = by('DE')!;
    expect(de.year!.total).toBe(de.tuition!.median + Math.round(de.living!.cities[0].amount * 12));
    const gb = by('GB')!;
    expect(gb.tuition!.institutions).toBeGreaterThanOrEqual(BENCHMARK_MIN_INSTITUTIONS);
    expect(gb.year!.total).toBe(gb.tuition!.median + Math.round(gb.living!.cities[0].amount * 12));
    expect(by('US')!.year).toBeNull(); // no fixed visa minimum in the data
    expect(by('ES')!.tuition).toBeNull(); // no priced institutions
  });

  it('shows no median for too few institutions, and lists every country once', () => {
    for (const r of rows) if (r.tuition) expect(r.tuition.institutions).toBeGreaterThanOrEqual(BENCHMARK_MIN_INSTITUTIONS);
    expect(by('GE')).toMatchObject({ tuition: null, living: null, year: null });
    expect(by('GE')!.fewInstitutions).toBeLessThan(BENCHMARK_MIN_INSTITUTIONS);
    expect(by('PR')).toBeUndefined();
    expect(rows).toHaveLength(17);
    expect(new Set(rows.map((r) => r.country)).size).toBe(rows.length);
  });

  it('puts the full years first, cheapest first', () => {
    const full = rows.filter((r) => r.year);
    expect(rows.slice(0, full.length)).toEqual(full);
    for (let i = 1; i < full.length; i++) expect(full[i].year!.usd!).toBeGreaterThanOrEqual(full[i - 1].year!.usd!);
  });

  it('writes one CSV line per country after the header', () => {
    const csv = studyCostCsv(rows).trim().split('\n');
    expect(csv).toHaveLength(rows.length + 1);
    expect(csv[0].split(',')).toHaveLength(csv[1].split(',').length);
  });
});
