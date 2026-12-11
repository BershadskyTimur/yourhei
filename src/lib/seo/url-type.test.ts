import { describe, expect, it } from 'vitest';
import { isIndexedState, pageTypeOf, sampleByType, stableHash } from './url-type';

const type = (path: string) => pageTypeOf(`https://www.yourhei.com${path}`).type;

describe('pageTypeOf', () => {
  it('recognises every kind of page of the sitemap', () => {
    expect(type('/ru')).toBe('home');
    expect(type('/en/about')).toBe('info');
    expect(type('/en/catalog')).toBe('info');
    expect(type('/ru/blog')).toBe('blog-index');
    expect(type('/ru/blog/some-article')).toBe('article');
    expect(type('/en/research/study-and-living-costs')).toBe('research');
    expect(type('/ru/authors/timur-bershadsky')).toBe('author');
    expect(type('/en/countries')).toBe('countries-index');
    expect(type('/en/countries/de')).toBe('country-guide');
    expect(type('/ru/deadlines')).toBe('deadlines-index');
    expect(type('/ru/deadlines/nl')).toBe('deadlines-country');
    expect(type('/ru/deadlines/nl/2027-01')).toBe('deadlines-month');
    expect(type('/ru/study/de')).toBe('study-country');
    expect(type('/ru/study/de/041-business-and-administration')).toBe('study-field');
    expect(type('/en/institutions')).toBe('institutions-index');
    expect(type('/en/institutions/de')).toBe('institution-list');
    expect(type('/en/institutions/us/p/2')).toBe('institution-list');
    expect(type('/en/institutions/us/harvard-university')).toBe('institution');
  });

  it('keeps the language and drops the query', () => {
    expect(pageTypeOf('/zh/study/de?x=1')).toEqual({ locale: 'zh', type: 'study-country' });
  });
});

describe('sampleByType', () => {
  const urls = [
    ...Array.from({ length: 400 }, (_, i) => `https://x.com/ru/institutions/us/u${i}`),
    ...Array.from({ length: 400 }, (_, i) => `https://x.com/en/institutions/us/u${i}`),
    ...Array.from({ length: 3 }, (_, i) => `https://x.com/ru/deadlines/${['de', 'nl', 'se'][i]}`),
    'https://x.com/ru',
  ];

  it('takes every page of a small kind and a share of the big ones', () => {
    const sample = sampleByType(urls, 100);
    expect(sample.filter((u) => u.includes('/deadlines/'))).toHaveLength(3);
    expect(sample).toContain('https://x.com/ru');
    const ru = sample.filter((u) => u.includes('/ru/institutions/')).length;
    const en = sample.filter((u) => u.includes('/en/institutions/')).length;
    expect(ru).toBeGreaterThan(20);
    expect(en).toBe(ru);
  });

  it('is the same from run to run, whatever the order of the sitemap', () => {
    expect(sampleByType([...urls].reverse(), 100).sort()).toEqual(sampleByType(urls, 100).sort());
  });

  it('hashes texts to unsigned numbers', () => {
    expect(stableHash('a')).not.toBe(stableHash('b'));
    expect(stableHash('abc')).toBeGreaterThanOrEqual(0);
  });
});

describe('isIndexedState', () => {
  it('tells indexed from not indexed', () => {
    expect(isIndexedState('Submitted and indexed')).toBe(true);
    expect(isIndexedState('Indexed, not submitted in sitemap')).toBe(true);
    expect(isIndexedState('Crawled - currently not indexed')).toBe(false);
    expect(isIndexedState('Discovered - currently not indexed')).toBe(false);
    expect(isIndexedState('URL is unknown to Google')).toBe(false);
    expect(isIndexedState(undefined)).toBe(false);
  });
});
