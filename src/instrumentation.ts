import type { Instrumentation } from 'next';

// Runs once when the server starts. Pages were prerendered at build time without the API (see
// lib/data.ts), so expire every cached read as soon as the server is up: the first visitors then
// get pages rendered from the API, not the starting content.
export async function register() {
  const building = process.env.NEXT_PHASE === 'phase-production-build';
  if (process.env.NEXT_RUNTIME !== 'nodejs' || building || process.env.NODE_ENV !== 'production') return;
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    console.warn('[furtu] REVALIDATE_SECRET is not set: pages refresh one request after start, and admin changes will not show until the cache expires.');
    return;
  }
  // the port `next start` / the standalone server listen on (npm start sets PORT=3100)
  const self = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const warm = async (attempt = 1): Promise<void> => {
    try {
      const res = await fetch(`${self}/api/revalidate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
        body: JSON.stringify({ tags: ['products', 'content', 'settings'] }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // render the main pages once, so they are ready before the first visitor
      for (const p of ['/', '/products', '/coffee', '/tea', '/food', '/logistics', '/quality', '/company', '/faq', '/contact']) {
        await fetch(self + p, { signal: AbortSignal.timeout(20000) }).catch(() => {});
      }
      console.log('[furtu] cache refreshed from the API after start');
    } catch (e) {
      if (attempt < 30) setTimeout(() => void warm(attempt + 1), 1000);
      else console.warn('[furtu] could not refresh the cache after start', e);
    }
  };
  setTimeout(() => void warm(), 500);
}

// Every server error: sent to the API for the admin's System page
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { recordError } = await import('./lib/errors');
  const e = err instanceof Error ? err : new Error(String(err));
  const digest = typeof err === 'object' && err && 'digest' in err ? ` (digest ${String(err.digest)})` : '';
  await recordError({
    source: 'server',
    message: e.message + digest,
    detail: `${request.method} ${context.routeType} ${context.routePath}\n${e.stack ?? ''}`,
    path: request.path,
  });
};
