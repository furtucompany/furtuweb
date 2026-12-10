import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { TAGS } from '@/lib/data';

/**
 * Called by the Furtu API when staff save something in the admin:
 *   POST /api/revalidate  Authorization: Bearer <REVALIDATE_SECRET>  { "tags": ["products"] }
 * The tags expire at once and every prerendered page is refreshed, so the next visitor sees the change.
 */
const ALLOWED = new Set<string>(Object.values(TAGS));

function authorized(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !header?.startsWith('Bearer ')) return false;
  const given = Buffer.from(header.slice(7));
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get('authorization'))) {
    return Response.json({ error: { code: 'unauthorized', message: 'Unauthorized' } }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = Array.isArray(body?.tags) ? body.tags.filter((t): t is string => typeof t === 'string') : [];
  if (tags.length === 0 || tags.some((t) => !ALLOWED.has(t))) {
    return Response.json(
      { error: { code: 'bad_request', message: `tags must be a non-empty subset of: ${[...ALLOWED].join(', ')}` } },
      { status: 400 },
    );
  }
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  revalidatePath('/', 'layout');
  return Response.json({ revalidated: tags });
}
