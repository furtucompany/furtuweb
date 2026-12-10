import { publicApiUrl } from '@/lib/env';

// Sends a browser error to the Furtu API (shown in the admin under System). At most a few per page.
// Sent as text/plain so the cross-origin beacon needs no CORS preflight; the body is JSON.
let sent = 0;
export function reportError(error: unknown) {
  if (sent >= 5 || typeof window === 'undefined') return;
  sent++;
  const e = error instanceof Error ? error : new Error(String(error));
  const body = JSON.stringify({ message: e.message.slice(0, 500), stack: (e.stack || '').slice(0, 3000), path: location.pathname });
  const url = `${publicApiUrl}/v1/reports`;
  if (!navigator.sendBeacon?.(url, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) {
    fetch(url, { method: 'POST', body, keepalive: true, mode: 'cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }).catch(() => {});
  }
}
