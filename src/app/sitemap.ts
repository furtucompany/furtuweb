import type { MetadataRoute } from 'next';
import { PAGES, type PageKey } from '@/content/pages';
import { isSectionOn } from '@/content/visibility';
import { getLastEdits, getSiteContent } from '@/lib/data';
import { siteUrl } from '@/lib/utils';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [c, edits] = await Promise.all([getSiteContent(), getLastEdits()]);
  const site = edits.content ?? undefined;
  const newestProduct = edits.products.reduce<Date | undefined>((a, p) => (p.at && (!a || p.at > a) ? p.at : a), undefined);
  const latest = [site, newestProduct].filter(Boolean).sort((a, b) => +b! - +a!)[0];
  // a page whose section is switched off in the admin is not listed (it returns 404)
  const on = (k: PageKey) => isSectionOn(c, k);
  const pages = (Object.keys(PAGES) as PageKey[]).filter(on);
  return [
    { url: siteUrl('/'), lastModified: latest, changeFrequency: 'weekly', priority: 1 },
    ...pages.map((k) => ({
      url: siteUrl(PAGES[k].path),
      lastModified: k === 'products' ? latest : site,
      changeFrequency: 'monthly' as const,
      priority: k === 'contact' ? 0.6 : 0.8,
    })),
    // product pages stay online even when the catalog section is switched off
    ...edits.products.map((p) => ({ url: siteUrl(`/products/${p.slug}`), lastModified: p.at ?? undefined, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
