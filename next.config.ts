import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV !== 'production';

// The Furtu API (forms and error reports go there straight from the browser) and the object
// storage host that serves photos uploaded in the admin. Both are inlined at build time.
// Production fallback = the live API (AletCloud does not pass app variables to the build).
const api = new URL(process.env.NEXT_PUBLIC_API_URL || (dev ? 'http://localhost:4100' : 'https://api.furtu.org'));
// Only the host is matched (any bucket path on it), as on LENS: a bucket name that didn't match
// the setting exactly made every uploaded image fail there.
const media = new URL(process.env.NEXT_PUBLIC_MEDIA_URL || 'https://s3.aletcloud.com');

// Content-Security-Policy. Pages are prerendered as static HTML, so per-request nonces are not
// possible; Next.js and our two small inline scripts need 'unsafe-inline' for scripts. Everything
// else is locked to this site and the Furtu API: no third-party scripts, frames, plugins or form targets.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${media.origin}`,
  "font-src 'self'",
  `connect-src 'self' ${api.origin}${dev ? ' ws:' : ''}`,
  "frame-src 'none'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
].join('; ');

const nextConfig: NextConfig = {
  // Self-contained server for the Docker image (the Dockerfile sets NEXT_OUTPUT=standalone).
  // Buildpack hosts run `next start`, which needs the regular build output.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: media.protocol.replace(':', '') as 'http' | 'https',
        hostname: media.hostname,
        port: media.port,
        pathname: '/**',
      },
    ],
    // Inside AletCloud the storage host resolves to an internal address, and Next.js refuses to
    // optimise images from private IPs unless this is on (LENS hit this: every upload returned 400).
    // Safe here because remotePatterns limits the optimiser to the storage host.
    dangerouslyAllowLocalIP: true,
    // AVIF first (about 20% smaller than WebP), WebP for older browsers
    formats: ['image/avif', 'image/webp'],
    // optimised copies are kept for 31 days; uploads get new file names, so they never go stale
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          // browsers only honour this over HTTPS, so it is harmless on localhost
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
      {
        // photos that ship with the site
        source: '/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
    ];
  },
  async redirects() {
    // www.furtu.org → furtu.org, so there is one address (the API only allows requests from furtu.org)
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.furtu.org' }],
        destination: 'https://furtu.org/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
