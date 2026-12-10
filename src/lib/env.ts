// Where the Furtu API lives.
// NEXT_PUBLIC_API_URL is inlined into the browser bundle at build time (forms, error reports).
// API_URL is read at request time on the server, so a host can point it at an internal address.
const trim = (s: string) => s.replace(/\/$/, '');

export const publicApiUrl = trim(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4100');

export function serverApiUrl() {
  return trim(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4100');
}
