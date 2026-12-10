// Where the Furtu API lives.
// NEXT_PUBLIC_API_URL is inlined into the browser bundle at build time (forms, error reports).
// API_URL is read at request time on the server, so a host can point it at an internal address.
const trim = (s: string) => s.replace(/\/$/, '');

// Production builds fall back to the live addresses: AletCloud does not pass app variables to
// the build, so these defaults are what goes into the browser bundle there.
const prod = process.env.NODE_ENV === 'production';
export const DEFAULT_API_URL = prod ? 'https://api.furtu.org' : 'http://localhost:4100';
export const DEFAULT_SITE_URL = prod ? 'https://furtu.org' : 'http://localhost:3000';

export const publicApiUrl = trim(process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL);

export function serverApiUrl() {
  return trim(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL);
}
