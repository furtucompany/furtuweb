// The scroll reveal, as a small inline script that runs while the page is still loading.
// It does not wait for React to hydrate, so content near the top appears straight away
// (on a slow phone, hydration can take seconds). It only uses the Web Animations API, which
// never touches attributes React owns. Elements added later (after navigating to another
// page) are picked up by the MutationObserver. Numbers counting up need React's text nodes
// to be settled, so those are queued for SiteEffects (window.__fc).
// If the site layout first mounts during a client navigation (coming from the admin), React
// does not run inline scripts and warns about it in development. That is safe: the `js` class
// is then missing too, so nothing is hidden waiting for this script.
type Queued = { el: Element; at: number };
declare global {
  interface Window {
    __fc?: Queued[];
  }
}

/** Runs in the browser as an inline script (serialised below), so it must not use imports. */
function reveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const E = 'cubic-bezier(.16, 1, .3, 1)';
  const RISE = [
    { opacity: 0, transform: 'translateY(24px)' },
    { opacity: 1, transform: 'none' },
  ];
  window.__fc = window.__fc || [];

  const show = (el: Element) => {
    let d = 0;
    if (el.classList.contains('stagger')) {
      // a grid: its items arrive one after another
      Array.from(el.children).forEach((c, i) => c.animate(RISE, { duration: 900, delay: Math.min(i, 8) * 70, easing: E, fill: 'forwards' }));
    } else {
      const sibs = Array.from(el.parentElement ? el.parentElement.children : []).filter((c) => c.classList.contains('fade'));
      d = Math.min(Math.max(sibs.indexOf(el), 0), 4) * 80;
      el.animate(RISE, { duration: 1000, delay: d, easing: E, fill: 'forwards' });
    }
    // photos settle from a slight zoom; calendar bars grow; the route line draws itself
    el.querySelectorAll('.company__img img, .tpanel__img img, .way__img img, .split__img img').forEach((img) =>
      img.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 1800, delay: d, easing: E, fill: 'backwards' }),
    );
    el.querySelectorAll('.bar').forEach((b) =>
      b.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1200, delay: d + 300, easing: E, fill: 'forwards' }),
    );
    const line = el.querySelector('.route__line');
    if (line) line.animate([{ transform: 'none' }], { duration: 1600, delay: d + 200, easing: E, fill: 'forwards', pseudoElement: '::before' });
    if (el.querySelector('.stats strong')) {
      window.__fc!.push({ el, at: performance.now() });
      window.dispatchEvent(new Event('furtu:count'));
    }
  };

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        show(e.target);
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  const seen = new WeakSet<Element>();
  const SEL = '.fade, .stagger';
  const watch = (root: ParentNode) =>
    root.querySelectorAll(SEL).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      io.observe(el);
    });
  watch(document);
  new MutationObserver((muts) =>
    muts.forEach((m) =>
      m.addedNodes.forEach((n) => {
        if (n instanceof Element) watch(n.matches(SEL) ? n.parentElement || document : n);
      }),
    ),
  ).observe(document.body, { childList: true, subtree: true });
}

export const REVEAL_SCRIPT = `(${reveal.toString()})();`;
