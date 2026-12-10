'use client';

import { useEffect } from 'react';
import { reportError } from '../report';
import { emit } from './bus';
import { visibleById } from './dom';

type Action = { filter?: string; tab?: string; intent?: string; product?: string };

function run(a: Action) {
  if (a.filter) {
    const [key, val] = a.filter.split(':');
    emit('filter', key === 'dir' ? { dir: val as 'export' | 'import', cat: 'All', q: '' } : { dir: 'all', cat: val, q: '' });
  }
  if (a.tab === 'tea-export' || a.tab === 'tea-import') emit('tea', { tab: a.tab });
  if (a.intent) emit('intent', { intent: a.intent, product: a.product });
}

// "22", "30+", "1,750 m": count the number up from zero, keeping what is around it.
// Only the text node's value changes, so React's own node stays in place.
function countUp(el: HTMLElement) {
  const node = el.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const text = node.nodeValue ?? '';
  const m = text.match(/^(\D*)(\d[\d,]*)([\s\S]*)$/);
  if (!m) return;
  const end = Number(m[2].replace(/,/g, ''));
  if (!Number.isFinite(end) || end < 2) return;
  const grouped = m[2].includes(',');
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min((now - start) / 1400, 1);
    const v = Math.round(end * (1 - Math.pow(1 - t, 4)));
    node.nodeValue = m[1] + (grouped ? v.toLocaleString('en-US') : String(v)) + m[3];
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export default function SiteEffects() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The scroll reveal itself runs from an inline script (reveal-script.ts) before hydration.
    // Numbers count up from here, once React's text nodes are settled. A block revealed long
    // before hydration keeps its final number instead of jumping back to zero.
    const count = () => {
      const queue = window.__fc ?? [];
      window.__fc = [];
      const now = performance.now();
      queue.forEach((q) => now - q.at < 400 && q.el.querySelectorAll<HTMLElement>('.stats strong').forEach(countUp));
    };
    if (!reduced) count();
    window.addEventListener('furtu:count', count);

    // Links normally open their page. Two cases stay on the current page instead:
    // the quote form is already here (enquiry links), or the link points at this very page
    // (a filter on /products, a tea tab on /tea, an anchor). Runs in the capture phase,
    // before Next.js handles the click.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
      if (!a || a.target === '_blank' || a.closest('.seg')) return;
      const url = new URL(a.href);
      if (url.origin !== window.location.origin) return;
      const { filter, tab, intent, product } = a.dataset;
      const same = url.pathname === window.location.pathname;
      const form = intent ? visibleById('contact') || visibleById('quote') : null;
      let target: HTMLElement | null = form;
      if (!target && same) {
        if (filter) target = visibleById('products');
        else if (tab) target = visibleById('tea');
        else if (url.hash) target = visibleById(decodeURIComponent(url.hash.slice(1)));
        else if (!url.search) target = document.body; // a link to the page you are on: back to the top
      }
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      run({ filter, tab, intent, product });
      const behavior = reduced ? 'auto' : 'smooth';
      if (target === document.body) window.scrollTo({ top: 0, behavior });
      else target.scrollIntoView({ behavior, block: 'start' });
      if (same && !form) window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    };
    document.addEventListener('click', onClick, true);

    // script errors in visitors' browsers are reported to the admin (System page)
    const onError = (e: ErrorEvent) => e.error && reportError(e.error);
    const onRejection = (e: PromiseRejectionEvent) => reportError(e.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);

    return () => {
      window.removeEventListener('furtu:count', count);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return null;
}
