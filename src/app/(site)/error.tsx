'use client';

import { useEffect } from 'react';
import { reportError } from '@/components/report';

// Shown if part of a page fails to render. The error is reported to the admin (System page).
export default function SiteError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => reportError(error), [error]);
  return (
    <main className="pdp">
      <div className="wrap notfound">
        <p className="label">Error</p>
        <h1>Something went wrong on this page.</h1>
        <p className="intro">Please try again. If it keeps happening, contact us and we will help straight away.</p>
        <div className="hero__actions">
          <button type="button" className="btn btn--dark" onClick={() => retry()}>Try again</button>
          <a className="btn btn--line" href="/">Home page</a>
        </div>
      </div>
    </main>
  );
}
