import { describe, expect, it } from 'vitest';
import { isListedOutOfIndex } from '@/lib/seo/institution-index';
import { RANKED } from './ranked';
import { NEIGHBOUR_COUNT, RANKED_COUNT, mergeSimilar, pickNeighbours, pickRanked, splitAround } from './similar';

const items = (...slugs: string[]) => slugs.map((slug) => ({ slug }));

describe('pickNeighbours', () => {
  it('takes the next ones after the institution first', () => {
    expect(pickNeighbours(items('d', 'e'), items('a', 'b'), 'c', 3).map((i) => i.slug)).toEqual(['d', 'e', 'a']);
  });
  it('never the institution itself, no repeats, at most the count', () => {
    expect(pickNeighbours(items('c', 'd'), items('d', 'a', 'b'), 'c', 2).map((i) => i.slug)).toEqual(['d', 'a']);
    expect(pickNeighbours([], [], 'c')).toEqual([]);
  });
});

describe('splitAround (one shared list read since 18.12.2026)', () => {
  const slugs = (xs: { slug: string }[]) => xs.map((i) => i.slug);
  it('gives the rows after the institution and the rows before it', () => {
    const { after, fromStart } = splitAround(items('a', 'b', 'c', 'd', 'e'), 'c');
    expect(slugs(after)).toEqual(['d', 'e']);
    expect(slugs(fromStart)).toEqual(['a', 'b']);
  });
  it('gives the same neighbours as the old reads after and from the start', () => {
    const { after, fromStart } = splitAround(items('a', 'b', 'c', 'd'), 'c');
    expect(pickNeighbours(after, fromStart, 'c', 3).map((i) => i.slug)).toEqual(['d', 'a', 'b']);
  });
  it('when the institution is not in the list, takes the later addresses and the whole list as the start', () => {
    const { after, fromStart } = splitAround(items('a', 'b', 'd'), 'c');
    expect(slugs(after)).toEqual(['d']);
    expect(slugs(fromStart)).toEqual(['a', 'b', 'd']);
  });
});

describe('the hybrid list (01.12.2026)', () => {
  const r = (s: string, best: number, c = 'us') => ({ c, s, best, names: { en: s } });
  const list = [r('a', 1), r('b', 5), r('c', 10), r('d', 20), r('e', 40), r('f', 80), r('x', 3, 'de')];
  it('gives a ranked institution the ranked ones nearest to its position, best first, never itself or another country', () => {
    expect(pickRanked(list, 'US', 'd').map((i) => i.s)).toEqual(['a', 'b', 'c', 'e']);
    expect(pickRanked(list, 'us', 'a', 2).map((i) => i.s)).toEqual(['b', 'c']);
  });
  it('gives an unranked one a window of the country list that depends on its address, the same every time', () => {
    const one = pickRanked(list, 'us', 'some-college');
    expect(one).toHaveLength(RANKED_COUNT);
    expect(pickRanked(list, 'us', 'some-college')).toEqual(one);
    expect(one.every((i) => i.c === 'us')).toBe(true);
    expect(new Set(['p', 'q', 'r', 's', 't', 'u'].map((s) => pickRanked(list, 'us', s).map((i) => i.s).join())).size).toBeGreaterThan(1);
  });
  it('puts the ranked ones first and keeps three alphabetical neighbours, without repeats', () => {
    const s = (slug: string) => ({ slug, name: slug, city: null });
    expect(mergeSimilar([s('a'), s('b')], [s('b'), s('n1'), s('n2'), s('n3'), s('n4')]).map((i) => i.slug)).toEqual(['a', 'b', 'n1', 'n2', 'n3']);
    expect(NEIGHBOUR_COUNT).toBe(3);
  });
  it('only uses ranked pages offered to search engines', () => {
    for (const i of RANKED) expect(isListedOutOfIndex(i.c, i.s)).toBe(false);
  });
});
