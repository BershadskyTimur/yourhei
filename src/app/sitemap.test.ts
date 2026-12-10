import { describe, expect, it, vi } from 'vitest';
import gate from '../../data/generated/index-gate.json';
import k12 from '../../data/generated/k12-institutions.json';
import thin from '../../data/generated/thin-institutions.json';
import { PROTECTED_SLUGS } from '@/lib/seo/protected-slugs';
import { COMBOS, fieldSlug } from '@/lib/study/combos';
import { isIndexedStudyField } from '@/lib/seo/low-value-institutions';
import { isOfferedList, isOfferedStudyCountry, offeredCount, studyFieldLocales } from '@/lib/seo/offered-pages';
import { studyCountries } from '@/lib/study/combos';

// The guard of docs/SEO_QA_PLAYBOOK.md: whatever changes, the sitemaps must never again list the pages kept out of search
// (schools, vocational and language schools, Pty and unranked colleges, thin pages, list pages 2+, sign-in, thin study pages).
// The database is replaced by every institution of the generated lists plus a few that must stay in.

const pairs = (file: { items: Record<string, string[]> }) => Object.entries(file.items).flatMap(([c, slugs]) => slugs.map((slug) => ({ slug, country: c.toUpperCase() })));
const OUT = [...pairs(gate), ...pairs(k12), ...pairs(thin)].filter((p) => !PROTECTED_SLUGS.includes(p.slug));
const IN = [
  { slug: 'harvard-university', country: 'US' },
  { slug: 'duke-university', country: 'US' },
  { slug: 'university-of-twente', country: 'NL' },
  { slug: 'goldstone-college', country: 'AU' },
];

vi.mock('@/lib/institutions/summaries', () => ({ getSitemapPoints: async () => [...IN, ...OUT] }));

const { default: sitemap, generateSitemaps } = await import('./sitemap');
const urlsOf = async (id: number) => (await sitemap({ id: Promise.resolve(String(id)) })).map((e) => e.url);
const all = (await Promise.all([0, 1, 2].map(urlsOf))).flat();

describe('the sitemaps (SEO QA guard)', () => {
  it('are exactly three: editorial and hubs, Russian institutions, English institutions', async () => {
    expect(await generateSitemaps()).toEqual([{ id: 0 }, { id: 1 }, { id: 2 }]);
    expect((await urlsOf(1)).every((u) => u.includes('/ru/institutions/'))).toBe(true);
    expect((await urlsOf(2)).every((u) => u.includes('/en/institutions/'))).toBe(true);
    expect((await urlsOf(0)).some((u) => /\/institutions\/[a-z]{2}\/[^/]+$/.test(u) && !/\/institutions\/[a-z]{2}$/.test(u))).toBe(false);
  });
  it('never list a page kept out of search (schools, vocational, Pty and unranked colleges, thin pages)', () => {
    const listed = new Set(all.map((u) => u.replace(/^https?:\/\/[^/]+\/(ru|en)/, '')));
    const leaked = OUT.filter((p) => listed.has(`/institutions/${p.country.toLowerCase()}/${p.slug}`));
    expect(leaked).toEqual([]);
  });
  it('keep the protected and the best-known pages', () => {
    for (const p of IN) for (const l of ['ru', 'en']) expect(all.some((u) => u.endsWith(`/${l}/institutions/${p.country.toLowerCase()}/${p.slug}`))).toBe(true);
  });
  it('never list list pages 2+, sign-in, sign-up, private pages or addresses with parameters', () => {
    for (const u of all) {
      expect(u).not.toMatch(/\/p\/\d+$/);
      expect(u).not.toMatch(/\/(login|register|forgot-password|reset-password|profile|survey|matches|favorites|compare|cabinet|admin|shared)(\/|$|\?)/);
      expect(u).not.toContain('?');
    }
  });
  it('list only the study field pages that are offered', () => {
    for (const c of COMBOS) {
      const path = `/study/${c.country.toLowerCase()}/${fieldSlug(c.code)}`;
      expect(all.some((u) => u.endsWith(path))).toBe(isIndexedStudyField(c.country, c.code));
    }
  });
  it('list the Russian version of a field page only where it is offered', () => {
    for (const c of COMBOS) {
      const path = `/ru/study/${c.country.toLowerCase()}/${fieldSlug(c.code)}`;
      expect(all.some((u) => u.endsWith(path)), path).toBe(isIndexedStudyField(c.country, c.code) && studyFieldLocales(c.country, c.code) === undefined);
    }
  });
  it('list a country only where its hubs are offered (list of institutions, "Study in <country>")', () => {
    for (const cc of new Set([...IN, ...OUT].map((p) => p.country))) {
      expect(all.some((u) => u.endsWith(`/en/institutions/${cc.toLowerCase()}`)), cc).toBe(isOfferedList(offeredCount([...IN, ...OUT], cc)));
    }
    for (const cc of studyCountries()) expect(all.some((u) => u.endsWith(`/en/study/${cc.toLowerCase()}`)), cc).toBe(isOfferedStudyCountry(cc));
  });
  it('give only real <lastmod> dates: never ahead of today, and not the load dates of October for institutions', async () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const id of [0, 1, 2]) for (const e of await sitemap({ id: Promise.resolve(String(id)) })) {
      if (e.lastModified === undefined) continue;
      const date = String(e.lastModified);
      expect(date, e.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(date <= today, e.url).toBe(true);
      if (id !== 0) expect(date >= '2026-12-01', e.url).toBe(true);
    }
  });
  it('stay within the strong core (about 1 500-3 500 addresses)', () => {
    expect(all.length).toBeLessThan(3500);
  });
});
