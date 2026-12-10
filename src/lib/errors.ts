// Sends server errors to the Furtu API, which records them for the admin's System page.
// Never throws: reporting an error must not cause another. No 'server-only' import, because
// instrumentation.ts uses it.
import { serverApiUrl } from '@/lib/env';

export type ErrorReport = { source: 'server' | 'browser'; message: string; detail?: string; path?: string };

export async function recordError(r: ErrorReport) {
  const message = (r.message || 'Unknown error').slice(0, 500);
  console.error(JSON.stringify({ level: 'error', source: r.source, message, path: r.path }));
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return;
  try {
    await fetch(`${serverApiUrl()}/v1/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
      body: JSON.stringify({ source: r.source, message, stack: (r.detail || '').slice(0, 4000), path: (r.path || '').slice(0, 200) }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    /* the API is unreachable; the log line above is enough */
  }
}
