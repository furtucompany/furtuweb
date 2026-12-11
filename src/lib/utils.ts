import { DEFAULT_SITE_URL } from './env';
export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function siteUrl(p = '') {
  return `${(process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '')}${p}`;
}

export function waLink(number: string) {
  return `https://wa.me/${number.replace(/\D/g, '')}`;
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** JSON for an inline <script type="application/ld+json">: escapes "<" so text saved in the admin can't close the tag. */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Shortens text for a meta description (search results show about 155–160 characters), at a word break */
export function clipText(text: string, max = 158) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 30)).replace(/[\s,;:.\-–—]+$/, '')}…`;
}
