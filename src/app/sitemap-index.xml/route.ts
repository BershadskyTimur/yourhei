import { SITEMAP_IDS } from '@/lib/institutions/sitemap';
import { siteUrl } from '@/lib/site-url';

// /sitemap.xml (rewritten here in next.config.ts) answers 200 with an index of the three sitemaps of app/sitemap.ts, so that a
// search engine that only knows /sitemap.xml finds all three (until 01.12.2026 it was a redirect to /sitemap/0.xml, which now holds
// only the editorial pages).
export const revalidate = 86400;

export function GET() {
  const base = siteUrl();
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(SITEMAP_IDS)
    .map((id) => `  <sitemap><loc>${base}/sitemap/${id}.xml</loc></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
