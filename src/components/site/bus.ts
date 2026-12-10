'use client';

import { useEffect, useRef } from 'react';

// Tiny event bus so plain links anywhere on the page (data-filter, data-tab, data-intent)
// can drive the product finder, the tea tabs and the quote form.
export type BusEvents = {
  filter: { dir?: 'all' | 'export' | 'import'; cat?: string; q?: string };
  tea: { tab: 'tea-export' | 'tea-import' };
  intent: { intent: string; product?: string };
};

export function emit<K extends keyof BusEvents>(name: K, detail: BusEvents[K]) {
  window.dispatchEvent(new CustomEvent(`furtu:${name}`, { detail }));
}

export function useBus<K extends keyof BusEvents>(name: K, handler: (d: BusEvents[K]) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    const fn = (e: Event) => ref.current((e as CustomEvent<BusEvents[K]>).detail);
    window.addEventListener(`furtu:${name}`, fn);
    return () => window.removeEventListener(`furtu:${name}`, fn);
  }, [name]);
}
