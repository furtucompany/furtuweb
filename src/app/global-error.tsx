'use client';

import { useEffect } from 'react';
import { reportError } from '@/components/report';

// Last resort, if the page shell itself fails. Plain styles: the site's stylesheet is not loaded here.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => reportError(error), [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', color: '#1d1d1f', display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <title>Something went wrong</title>
        <main style={{ maxWidth: 480, padding: 24 }}>
          <h1 style={{ fontSize: 32, letterSpacing: '-0.02em' }}>Something went wrong.</h1>
          <p style={{ color: '#6e6e73', fontSize: 17, lineHeight: 1.5 }}>Please try again in a moment.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 12, font: 'inherit', padding: '10px 20px', borderRadius: 980, border: 0, background: '#1d1d1f', color: '#fff' }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
