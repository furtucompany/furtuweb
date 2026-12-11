'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/content/defaults';
import CoffeeSack from './CoffeeSack';
import SmartLink, { Display } from './SmartLink';

export default function Hero({ content, hidden, trade = '' }: { content: SiteContent['hero']; hidden: string[]; trade?: string }) {
  const slides = content.slides.filter((s) => s.image);
  const details = content.details.filter((d) => d.title || d.text);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // only the first photo loads with the page; the others follow once it has settled
  const [later, setLater] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const current = slides.length ? index % slides.length : 0;

  // pause while the hero is off screen or the tab is hidden, and once it is pinned and the
  // headline has cleared for the sack (the photo then stays put behind it)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let offscreen = false;
    let held = false;
    const update = () => setPaused(offscreen || held || document.hidden);
    const onScroll = () => {
      const pin = el.parentElement;
      const now = !!pin && pin.offsetHeight > el.offsetHeight + 20 && window.scrollY > window.innerHeight * 0.3;
      if (now !== held) {
        held = now;
        update();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      offscreen = !e.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => setLater(true), { timeout: 2500 });
      else timer = setTimeout(() => setLater(true), 1200);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);

  const go = (n: number) => setIndex((n + slides.length) % slides.length);

  // the wrapper is what holds the hero pinned while the sack comes close (large screens only, see site.css)
  return (
    <div className="hero-pin" id="hero" style={{ '--details': details.length } as React.CSSProperties}>
      <section className={`hero${paused ? ' is-paused' : ''}`} ref={ref} aria-roledescription="carousel" aria-label={content.kicker || 'Highlights'}>
        <div className="hero__slides">
          {slides.map((s, i) => (i === 0 || i === current || later) && (
            <Image key={i} className={`slide${i === current ? ' is-active' : ''}`} src={s.image} alt={s.alt} fill sizes="100vw" preload={i === 0} fetchPriority={i === 0 ? 'high' : undefined} quality={75} />
          ))}
        </div>
        <div className="hero__shade" />
        {content.detailsWord && (
          <div className="hero__word" aria-hidden="true">
            {content.detailsWord}
          </div>
        )}
        <div className="hero__sack">
          <CoffeeSack variant="hero" trade={trade} />
        </div>
        {details.length > 0 && (
          <div className="hero__details">
            <div className="hero__dhead">
              {content.detailsLabel && <p className="hero__mono">{content.detailsLabel}</p>}
              {content.detailsHeading && (
                <p className="hero__display">
                  <Display text={content.detailsHeading} />
                </p>
              )}
            </div>
            {/* one detail at a time, in the same place, as the page scrolls */}
            <ol className="hero__dlist">
              {details.map((d, i) => (
                <li key={i} style={{ '--i': i } as React.CSSProperties}>
                  <span className="hero__mono">
                    {String(i + 1).padStart(2, '0')}
                    {d.title && <> — {d.title}</>}
                  </span>
                  {d.text && <p>{d.text}</p>}
                  <span className="hero__count" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')} / {String(details.length).padStart(2, '0')}
                  </span>
                </li>
              ))}
            </ol>
            <ol className="hero__rail" aria-hidden="true">
              {details.map((_, i) => (
                <li key={i} style={{ '--i': i } as React.CSSProperties}>
                  {String(i + 1).padStart(2, '0')}
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="hero__inner">
          {content.kicker && <p className="hero__kicker">{content.kicker}</p>}
          <h1>
            <Display text={content.heading} />
          </h1>
          {content.sub && <p className="hero__sub">{content.sub}</p>}
          <div className="hero__actions">
            {content.primaryLabel && (
              <SmartLink className="btn btn--white" link={content.primaryLink} hidden={hidden} hideEmpty>
                {content.primaryLabel}
              </SmartLink>
            )}
            {content.secondaryLabel && (
              <SmartLink className="btn btn--ghost" link={content.secondaryLink} hidden={hidden} hideEmpty>
                {content.secondaryLabel}
              </SmartLink>
            )}
          </div>
          {slides.length > 1 && (
            <div className="hero__tabs" role="tablist" aria-label="Product lines" style={{ '--n': slides.length } as React.CSSProperties}>
              {slides.map((s, i) => (
                <button key={i} type="button" className={`htab${i === current ? ' is-active' : ''}`} role="tab" aria-selected={i === current} onClick={() => go(i)}>
                  {/* the progress bar's animation drives the timing; when it ends, advance */}
                  <span className="htab__bar">
                    <i onAnimationEnd={() => i === current && go(current + 1)} />
                  </span>
                  <strong>{s.title}</strong>
                  <span>{s.sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
