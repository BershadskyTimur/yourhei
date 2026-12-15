import { describe, expect, it } from 'vitest';
import { RANKED } from '../institutions/ranked';
import { countriesOfArticle } from '../countries-guide/guides';
import { RANKED_BLOCK_MAX, rankedBlocks } from './article-institutions';

describe('rankedBlocks (ranked universities under a country article)', () => {
  it('lists the best ranked institutions of the article country, at most eight', () => {
    const [us] = rankedBlocks('harvard-ivy-league-tuition-cost', countriesOfArticle('harvard-ivy-league-tuition-cost'), RANKED);
    expect(us.country).toBe('US');
    expect(us.items.length).toBe(RANKED_BLOCK_MAX);
    expect(us.items.every((i) => i.c === 'us')).toBe(true);
    expect(rankedBlocks('germany-how-to-apply-uni-assist', countriesOfArticle('germany-how-to-apply-uni-assist'), RANKED)[0].country).toBe('DE');
    const [gb] = rankedBlocks('ucas-how-to-apply-uk-universities', ['GB'], RANKED);
    expect(gb.country).toBe('GB');
    expect(gb.items.length).toBe(RANKED_BLOCK_MAX);
  });
  it('leaves out the country an article already lists, countries with too few ranked ones, and general articles', () => {
    expect(rankedBlocks('common-app-how-to-apply-us-universities', [], RANKED)).toEqual([]);
    expect(rankedBlocks('spain-how-to-apply', ['ES'], RANKED)).toEqual([]);
    expect(rankedBlocks('how-to-choose-a-country-to-study', [], RANKED)).toEqual([]);
  });
});
