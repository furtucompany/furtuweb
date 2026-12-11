'use client';

import { useEffect, useRef, useState } from 'react';
import Bean3D from './Bean3D';

// The 3D jute coffee sack (see coffee-sack-scene.ts): sewn shut in the coffee story, opened with
// the beans showing in the hero. three.js is only fetched when it is needed: for the story, when
// the story comes within a screen or so of view; for the hero, the code is fetched as soon as the
// hero is on the page (so it is ready when needed) but the sack is only built once the page has
// finished loading, so it never holds up the first paint. If the device cannot draw WebGL, the
// layered CSS bean stands in.
const scene = () => import('./coffee-sack-scene');

export default function CoffeeSack({
  variant = 'story',
  origins = [],
  originLabel = '',
  trade = '',
}: {
  variant?: 'story' | 'hero';
  origins?: string[];
  originLabel?: string;
  /** the coffee trade name, printed small on the sack */
  trade?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  // one string, so the sack is only rebuilt when the names really change
  const names = origins.join('\n');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    let timer = 0;
    // the hero: start downloading three.js now, while the photo and fonts finish loading
    // (only when the sack box is actually shown: short phones without scroll timelines never draw it)
    if (variant === 'hero' && el.offsetParent !== null) scene().catch(() => {});
    const load = () => {
      scene()
        .then(({ mountSack }) => {
          if (cancelled) return;
          stop = mountSack(el, { variant, origins: names ? names.split('\n') : [], originLabel, trade });
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    // a short pause after load so the first moments stay smooth; none while the Furtu loader still
    // covers the page (it only animates transforms and opacity, so building the sack cannot stutter it)
    const later = () => {
      timer = window.setTimeout(load, document.documentElement.matches('.ld-on:not(.ld-done)') ? 0 : 300);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (variant !== 'hero') return load();
        // the hero is on screen from the start: wait for the page to finish loading first
        if (document.readyState === 'complete') later();
        else window.addEventListener('load', later, { once: true });
      },
      { rootMargin: '100% 0px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener('load', later);
      window.clearTimeout(timer);
      stop?.();
    };
  }, [variant, names, originLabel, trade]);

  return (
    <div ref={ref} className={`sack sack--${variant}`}>
      {failed && <Bean3D uid={`sack-${variant}`} className={variant === 'hero' ? 'bean3d--in-sack' : 'bean3d--story'} />}
    </div>
  );
}
