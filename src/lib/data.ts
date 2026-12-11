import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { defaults, type SiteContent } from '@/content/defaults';
import { blockAnchor, BUILT_IN_ORDER, type Block } from '@/content/blocks';
import { SECTION_ANCHORS } from '@/content/links';
import { isSectionOn } from '@/content/visibility';
import { serverApiUrl } from '@/lib/env';

// Public, cached reads from the Furtu API (same shapes the old database layer returned).
// The API calls POST /api/revalidate with these tags when staff save something, so pages stay
// prerendered and fast but show a change on the very next visit.
export const TAGS = { products: 'products', content: 'content', settings: 'settings' } as const;

export type PublicProduct = {
  id: number;
  slug: string;
  name: string;
  direction: 'export' | 'import';
  category: string;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  specs: { label: string; value: string }[];
};

export type Origin = { id: number; name: string; process: string; altitude: string; grades: string; profile: string; sortOrder: number };
export type TeaGrade = { id: number; direction: 'export' | 'import'; grade: string; type: string; bestFor: string; sortOrder: number };
export type Faq = { id: number; question: string; answer: string; sortOrder: number; published: boolean };
export type Lists = { origins: Origin[]; teaExport: TeaGrade[]; teaImport: TeaGrade[]; faqs: Faq[] };

/** Contact details and social links (admin → Settings). Missing keys fall back to these. */
export const DEFAULT_SETTINGS = {
  email: 'furtuexport@gmail.com',
  phone: '+251 98 999 9328, +251 91 003 3485, +251 91 189 4111',
  whatsapp: '251989999328',
  address: 'Melka Nono, Shagar City, Oromia, Ethiopia',
  hours: '',
  notifyEmail: '',
  linkedin: '',
  facebook: '',
  telegram: '',
} as Record<string, string>;
export type SiteSettings = typeof DEFAULT_SETTINGS;

/** The home page: which sections show in what order, and the sections added in the admin */
export type PageLayout = { order: string[]; blocks: Record<string, Block> };
export type Site = SiteContent & { page: PageLayout };

export class ApiUnavailableError extends Error {
  constructor(path: string, detail: unknown) {
    super(`Furtu API request failed: ${path} (${detail instanceof Error ? detail.message : String(detail)})`);
    this.name = 'ApiUnavailableError';
  }
}

/*
 * The build never contacts the API (CI and Docker builds work anywhere). While building, each read
 * returns the starting content instead and marks itself stale after one second, so the first real
 * request regenerates the page from the API. instrumentation.ts also expires everything as soon as
 * the server starts, so visitors don't see the starting content.
 */
const building = () => process.env.NEXT_PHASE === 'phase-production-build';

async function read<T>(path: string, fallback: T, opts: { allow404?: boolean } = {}): Promise<T> {
  if (building()) {
    cacheLife({ revalidate: 1, expire: 60 * 60 * 24 * 365 });
    return fallback;
  }
  cacheLife('days');
  let res: Response;
  try {
    res = await fetch(`${serverApiUrl()}${path}`, {
      cache: 'no-store',
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    throw new ApiUnavailableError(path, err);
  }
  if (res.status === 404 && opts.allow404) return fallback;
  if (!res.ok) throw new ApiUnavailableError(path, `HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function getProducts(): Promise<PublicProduct[]> {
  'use cache';
  cacheTag(TAGS.products);
  return read<PublicProduct[]>('/v1/products', []);
}

export async function getProduct(slug: string): Promise<PublicProduct | null> {
  'use cache';
  cacheTag(TAGS.products);
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  return read<PublicProduct | null>(`/v1/products/${slug}`, null, { allow404: true });
}

export async function getContent(): Promise<Lists> {
  'use cache';
  cacheTag(TAGS.content);
  return read<Lists>('/v1/lists', { origins: [], teaExport: [], teaImport: [], faqs: [] });
}

export async function getSettings(): Promise<SiteSettings> {
  'use cache';
  cacheTag(TAGS.settings);
  const saved = await read<Partial<SiteSettings>>('/v1/settings', {});
  const out = { ...DEFAULT_SETTINGS };
  for (const k of Object.keys(out)) if (typeof saved[k] === 'string') out[k] = saved[k];
  return out;
}

/** All the editable page text, photos and lists (see src/content), merged with the defaults by the API */
export async function getSiteContent(): Promise<Site> {
  'use cache';
  cacheTag(TAGS.content);
  return read<Site>('/v1/site', { ...defaults, page: { order: [...BUILT_IN_ORDER], blocks: {} } });
}

/** When the content and each product were last saved, for the sitemap */
export async function getLastEdits(): Promise<{ content: Date | null; products: { slug: string; at: Date | null }[] }> {
  'use cache';
  cacheTag(TAGS.products, TAGS.content);
  type Raw = { content: string | null; products: { slug: string; at: string | null }[] } | null;
  const raw = await read<Raw>('/v1/sitemap', null, { allow404: true });
  const date = (s: string | null | undefined) => (s ? new Date(s) : null);
  if (raw) return { content: date(raw.content), products: raw.products.map((p) => ({ slug: p.slug, at: date(p.at) })) };
  // an API without /v1/sitemap: list the products without dates
  return { content: null, products: (await getProducts()).map((p) => ({ slug: p.slug, at: null })) };
}

/** Home-page anchors that are switched off, so menus and links can skip them */
export function hiddenAnchors(c: SiteContent & { page?: PageLayout }): string[] {
  const out: string[] = [];
  for (const [key, anchors] of Object.entries(SECTION_ANCHORS)) {
    if (!isSectionOn(c, key)) out.push(...anchors);
  }
  if (!c.food.supplier.visible) out.push('supply');
  if (!c.logistics.calendar.visible) out.push('calendar');
  for (const b of Object.values(c.page?.blocks ?? {})) if (!b.visible) out.push(blockAnchor(b));
  return [...new Set(out)];
}
