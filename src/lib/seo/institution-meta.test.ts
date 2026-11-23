import { describe, expect, it } from 'vitest';
import { composeDescription, institutionTitleCandidates, isThinInstitution, nameWithOriginal } from './institution-meta';
import { fitTitle } from './metadata';

// The Russian templates of messages/ru.json (Seo), filled the way next-intl fills them.
const RU: Record<string, string> = {
  institutionTitleFee: '{name}: стоимость обучения {year}',
  institutionTitleFeeShort: '{name}: стоимость {year}',
  institutionTitleFeeDeadlines: '{name}: стоимость {price}/год, дедлайны',
  institutionTitleFeePrice: '{name}: стоимость обучения {price}/год',
  institutionTitleFeePriceShort: '{name}: стоимость {price}/год',
  institutionTitleDeadlines: '{name}: поступление и дедлайны',
  institutionTitleFree: '{name}: бесплатное обучение и поступление',
  institutionTitleProgrammes: '{name}, {place}: программы и поступление',
  institutionTitleProgrammesShort: '{name}: программы и поступление',
  institutionTitleProgrammesShortest: '{name}: программы',
};
const t = (key: string, values: Record<string, string | number> = {}) => RU[key].replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

describe('nameWithOriginal', () => {
  it('adds the original name when it differs', () => {
    expect(nameWithOriginal('Университет Бентли', 'Bentley University')).toBe('Университет Бентли (Bentley University)');
  });
  it('leaves it out when it is the same name or already inside', () => {
    expect(nameWithOriginal('Thomas University', 'Thomas University')).toBeNull();
    expect(nameWithOriginal('HWR Berlin', 'hwr-berlin')).toBeNull();
    expect(nameWithOriginal('Беннингтонский колледж', null)).toBeNull();
  });
  it('takes only the first of a list of names', () => {
    expect(nameWithOriginal('Колледж Хиллс', 'Hills College; Hurstville School')).toBe('Колледж Хиллс (Hills College)');
  });
});

describe('institutionTitleCandidates', () => {
  it('with a price: the year of the prices, the original name first', () => {
    const list = institutionTitleCandidates(t, { name: 'Университет Бентли', original: 'Bentley University', place: 'Уолтем', fee: true, year: '2025/26' });
    expect(list[0]).toBe('Университет Бентли (Bentley University): стоимость обучения 2025/26');
    expect(fitTitle(list)).toBe('Университет Бентли (Bentley University): стоимость 2025/26');
  });
  it('without a price: never promises the price', () => {
    const list = institutionTitleCandidates(t, { name: 'William James College', original: 'William James College', place: 'Ньютон', fee: false, year: null });
    expect(list.every((s) => !s.includes('стоимость'))).toBe(true);
    expect(fitTitle(list)).toBe('William James College, Ньютон: программы и поступление');
  });
  it('a price without a known year leaves no gap', () => {
    expect(institutionTitleCandidates(t, { name: 'X College', original: null, place: '', fee: true, year: null })[0]).toBe('X College: стоимость обучения');
  });
  it('a long name falls back to the shortest form', () => {
    const name = 'Technical University of Applied Sciences Würzburg-Schweinfurt';
    expect(fitTitle(institutionTitleCandidates(t, { name, original: name, place: 'Würzburg', fee: false, year: null }))).toBe(`${name}: программы`);
  });
});

describe('institutionTitleCandidates with the country, the price and the deadlines (23.11.2026)', () => {
  const base = { original: null, place: 'Кембридж', fee: true, year: '2025/26' };
  const title = (input: Parameters<typeof institutionTitleCandidates>[1]) => fitTitle(institutionTitleCandidates(t, input));

  it('a price and an upcoming date: the country, the price and "дедлайны" when they fit in 60 characters', () => {
    expect(title({ ...base, name: 'Университет Лунда', country: 'Швеция', price: '5 000 €', hasDeadline: true })).toBe('Университет Лунда (Швеция): стоимость 5 000 €/год, дедлайны');
    expect(title({ ...base, name: 'Дьюкский университет', country: 'США', price: '63 450 $', hasDeadline: true })).toBe('Дьюкский университет (США): стоимость 63 450 $/год, дедлайны');
  });
  it('what does not fit drops out in turn: first the country, then the date, then "обучения"', () => {
    const harvard = title({ ...base, name: 'Гарвардский университет', country: 'США', price: '61 676 $', hasDeadline: true });
    expect(harvard).toBe('Гарвардский университет: стоимость 61 676 $/год, дедлайны');
    expect(title({ ...base, name: 'Гарвардский университет', country: 'США', price: '61 676 $' })).toBe('Гарвардский университет: стоимость обучения 61 676 $/год');
    expect(title({ ...base, name: 'Гётеборгский университет', country: 'Швеция', price: 'от 97 000 SEK' })).toBe('Гётеборгский университет: стоимость от 97 000 SEK/год');
  });
  it('every title that carries a price fits in 60 characters', () => {
    for (const name of ['Дьюкский университет', 'Университет Твенте', 'Массачусетский технологический институт']) {
      for (const hasDeadline of [true, false]) {
        const s = title({ ...base, name, country: 'Нидерланды', price: 'от 16 900 €', hasDeadline });
        if (s.includes('€')) expect(s.length).toBeLessThanOrEqual(60);
      }
    }
  });
  it('a price without a date never says "дедлайны"', () => {
    const list = institutionTitleCandidates(t, { ...base, name: 'X College', country: 'США', price: '10 000 $', hasDeadline: false });
    expect(list.every((s) => !s.includes('дедлайн'))).toBe(true);
  });
  it('a very long name keeps its name and falls back to the year form', () => {
    const name = 'Technical University of Applied Sciences Würzburg-Schweinfurt';
    expect(title({ ...base, name, original: name, country: 'Германия', price: '3 000 €', hasDeadline: true })).toBe(`${name}: стоимость ${base.year}`);
  });
  it('without a price: free, or a date, or the programmes; never the price', () => {
    const nofee = { ...base, fee: false, year: null, price: null };
    expect(title({ ...nofee, name: 'Университет Пассау', country: 'Германия', free: true })).toBe('Университет Пассау: бесплатное обучение и поступление');
    expect(title({ ...nofee, name: 'Пассау', country: 'ФРГ', free: true })).toBe('Пассау (ФРГ): бесплатное обучение и поступление');
    expect(title({ ...nofee, name: 'Университет Пассау', country: 'Германия', hasDeadline: true })).toBe('Университет Пассау (Германия): поступление и дедлайны');
    expect(title({ ...nofee, name: 'Университет Пассау', country: 'Германия' })).toBe('Университет Пассау, Кембридж: программы и поступление');
    expect(institutionTitleCandidates(t, { ...nofee, name: 'X', country: 'Германия', hasDeadline: true }).every((s) => !s.includes('стоимость'))).toBe(true);
  });
  it('the old calls (no country, no price) give the same titles as before', () => {
    expect(institutionTitleCandidates(t, { name: 'Университет Бентли', original: 'Bentley University', place: 'Уолтем', fee: true, year: '2025/26' })[0]).toBe('Университет Бентли (Bentley University): стоимость обучения 2025/26');
  });
});

describe('composeDescription', () => {
  it('adds the next sentences while they fit, skipping one that does not', () => {
    expect(composeDescription(['a'.repeat(100), 'b'.repeat(60), 'c'.repeat(40), null, 'd'.repeat(5)], 155)).toBe(`${'a'.repeat(100)} ${'c'.repeat(40)} ${'d'.repeat(5)}`);
  });
  it('keeps the first sentence even when it is long, and drops empty ones', () => {
    expect(composeDescription([false, 'x'.repeat(200), ''], 155)).toBe('x'.repeat(200));
    expect(composeDescription([])).toBe('');
  });
});

describe('isThinInstitution', () => {
  const price = { min: 10000, max: 20000, currency: 'USD' };
  it('a page with no price, nothing free and no upcoming deadline is thin', () => {
    expect(isThinInstitution({ tuition: null, freeCount: 0, deadlines: [] })).toBe(true);
  });
  it('a price, a free programme or an upcoming deadline is enough to offer the page', () => {
    expect(isThinInstitution({ tuition: price, freeCount: 0, deadlines: [] })).toBe(false);
    expect(isThinInstitution({ tuition: null, freeCount: 1, deadlines: [] })).toBe(false);
    expect(isThinInstitution({ tuition: null, freeCount: 0, deadlines: ['2027-01-15'] })).toBe(false);
  });
});
