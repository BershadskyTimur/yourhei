import { describe, expect, it } from 'vitest';
import { GUIDE_ACCESSED } from '@/lib/countries-guide/guides';
import { DEADLINES_BUILT } from '@/lib/deadlines/deadlines';
import { RESEARCH_PATH, RESEARCH_PUBLISHED, TUITION_BUILT } from '@/lib/research/study-cost';
import { COMBOS_BUILT } from '@/lib/study/combos';
import { HUBS_CHANGED, lastmodOf } from './lastmod';

describe('the <lastmod> of a page', () => {
  it('is the date of the data or of the release the page shows', () => {
    for (const hub of ['', '/countries', '/institutions', '/institutions/us', '/study/de']) expect(lastmodOf(hub), hub).toBe(HUBS_CHANGED);
    expect(lastmodOf('/study/de/061-information-and-communication-technologies')).toBe(COMBOS_BUILT);
    expect(lastmodOf('/deadlines')).toBe(DEADLINES_BUILT);
    expect(lastmodOf('/deadlines/nl/2027-01')).toBe(DEADLINES_BUILT);
    expect(lastmodOf('/countries/de')).toBe(GUIDE_ACCESSED);
    expect(lastmodOf(RESEARCH_PATH)).toBe(RESEARCH_PUBLISHED);
    expect(lastmodOf('/institutions/nl/university-of-twente')).toBe(TUITION_BUILT);
  });
  it('is left out where there is no honest date', () => {
    for (const path of ['/about', '/privacy', '/catalog', '/institutions/gu/university-of-guam-us']) expect(lastmodOf(path), path).toBeUndefined();
  });
});
