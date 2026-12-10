'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/content/defaults';
import { resolveLink, type LinkProps } from '@/content/links';
import Logo from '../Logo';
import SmartLink from './SmartLink';
import { visibleById } from './dom';

type Menu = 'coffee' | 'tea' | 'food' | 'company';
const MENUS: string[] = ['coffee', 'tea', 'food', 'company'];
type Item = { label: string; to: LinkProps; menu: Menu | null };

/** A menu link: pages on this site navigate in place (prefetched and animated) */
function NavLink({ to, current, children, ...rest }: { to: LinkProps; current?: boolean; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const props = { ...to, ...rest, 'aria-current': current ? ('page' as const) : undefined };
  return to.href.startsWith('/') && !to.target ? <Link {...props}>{children}</Link> : <a {...props}>{children}</a>;
}

export type NavData = {
  brand: string;
  /** logo style and optional uploaded file, from Website content → Company name */
  logo: { style: string; image: string };
  labels: SiteContent['navigation'];
  /** home-page anchors that are switched off */
  hidden: string[];
  washed: string[];
  natural: string[];
  teaExport: string[];
  teaImport: string[];
  exportCats: string[];
  importCats: string[];
};

export default function SiteNav({ brand, logo, labels, hidden, washed, natural, teaExport, teaImport, exportCats, importCats }: NavData) {
  const path = usePathname();
  const on = (id: string) => !hidden.includes(id);
  const here = (href: string) => href.split(/[?#]/)[0] === path;
  const { coffeeMenu, teaMenu, foodMenu, companyMenu } = labels;
  // a menu item whose section is switched off falls back to the first live link in its panel
  const panelLinks: Record<Menu, { link: string }[]> = {
    coffee: coffeeMenu.links,
    tea: teaMenu.links,
    food: foodMenu.links,
    company: [...companyMenu.links, ...companyMenu.links2],
  };
  const items: Item[] = [];
  for (const it of labels.items) {
    const menu = MENUS.includes(it.menu) ? (it.menu as Menu) : null;
    let to = resolveLink(it.link, hidden);
    if (!to && menu) to = panelLinks[menu].map((l) => resolveLink(l.link, hidden)).find(Boolean) ?? null;
    if (to && it.label) items.push({ label: it.label, to, menu });
  }
  const used = new Set(items.map((i) => i.menu));
  const links = (list: { label: string; link: string }[]) =>
    list.map((l, i) => (
      <SmartLink key={i} link={l.link} hidden={hidden} hideEmpty>
        {l.label}
      </SmartLink>
    ));
  const cta = resolveLink(labels.ctaLink, hidden);
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [sheet, setSheet] = useState(false);
  const flyout = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  // transparent over the hero, frosted after (always solid on pages without a hero)
  useEffect(() => {
    const onScroll = () => {
      const hero = visibleById('hero');
      const navH = navRef.current?.offsetHeight ?? 48;
      setSolid(!hero || window.scrollY > hero.offsetHeight - navH - 1);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [path]);

  // a new page: close the menus (adjusted while rendering, as React recommends)
  const [shownPath, setShownPath] = useState(path);
  if (shownPath !== path) {
    setShownPath(path);
    setMenu(null);
    setSheet(false);
  }

  // mobile sheet
  useEffect(() => {
    document.body.classList.toggle('menu-open', sheet);
  }, [sheet]);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 835px)');
    const onMq = (e: MediaQueryListEvent) => e.matches && setSheet(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSheet(false);
        setMenu(null);
      }
    };
    mq.addEventListener('change', onMq);
    document.addEventListener('keydown', onKey);
    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // mega menu height follows the open panel
  useLayoutEffect(() => {
    const el = flyout.current;
    if (!el) return;
    const panel = menu ? el.querySelector<HTMLElement>(`[data-panel="${menu}"]`) : null;
    el.style.height = panel ? `${panel.offsetHeight}px` : '0px';
  }, [menu]);

  // After clicking a menu item the pointer is still on it; its panel stays shut until the
  // pointer leaves, so it does not cover the page that just opened.
  const clicked = useRef<Menu | null>(null);
  const open = useCallback((m: Menu) => {
    window.clearTimeout(closeTimer.current);
    if (clicked.current === m) return;
    clicked.current = null;
    setMenu(m);
  }, []);
  const close = useCallback(() => setMenu(null), []);
  const scheduleClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(close, 180);
  }, [close]);

  const trigger = (m: Menu) => ({
    'data-menu': m,
    'aria-haspopup': true,
    'aria-expanded': menu === m,
    onMouseEnter: () => open(m),
    onFocus: () => open(m),
    onClick: () => {
      clicked.current = m;
      close();
    },
    onMouseLeave: () => {
      if (clicked.current === m) clicked.current = null;
    },
  });

  const cls = ['nav', solid && 'is-solid', menu && 'is-open'].filter(Boolean).join(' ');

  return (
    <>
      <header className={cls} id="nav" ref={navRef} onMouseLeave={scheduleClose}>
        <div className="nav__inner">
          <Link className="brand" href="/" aria-label={`${brand}, home`} onMouseEnter={scheduleClose}>
            <Logo style={logo.style} image={logo.image} name={brand} />
          </Link>
          <nav className="nav__links" aria-label="Primary">
            {items.map((it, i) => (
              <NavLink key={i} to={it.to} current={here(it.to.href)} {...(it.menu ? trigger(it.menu) : { onMouseEnter: scheduleClose })}>
                {it.label}
              </NavLink>
            ))}
          </nav>
          {cta && labels.ctaLabel && (
            <NavLink className="nav__cta" to={cta} onMouseEnter={scheduleClose}>
              {labels.ctaLabel}
            </NavLink>
          )}
          <button
            className="burger"
            aria-label={sheet ? 'Close menu' : 'Open menu'}
            aria-expanded={sheet}
            aria-controls="sheet"
            onClick={() => setSheet((s) => !s)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        className="flyout"
        id="flyout"
        ref={flyout}
        onMouseEnter={() => window.clearTimeout(closeTimer.current)}
        onMouseLeave={scheduleClose}
        onClick={(e) => (e.target as HTMLElement).closest('a') && close()}
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null;
          if (!flyout.current?.contains(to) && !navRef.current?.contains(to)) close();
        }}
      >
        <div className="flyout__inner">
          {used.has('coffee') && (
            <div className={`flyout__panel${menu === 'coffee' ? ' is-active' : ''}`} data-panel="coffee">
              <div className="fcol fcol--main">
                {coffeeMenu.title && <h5>{coffeeMenu.title}</h5>}
                {links(coffeeMenu.links)}
              </div>
              {washed.length > 0 && (
                <div className="fcol">
                  {coffeeMenu.washedTitle && <h5>{coffeeMenu.washedTitle}</h5>}
                  {washed.map((o) => (
                    <SmartLink key={o} link="#origins" hidden={hidden} hideEmpty>{o}</SmartLink>
                  ))}
                </div>
              )}
              <div className="fcol">
                {natural.length > 0 && coffeeMenu.naturalTitle && <h5>{coffeeMenu.naturalTitle}</h5>}
                {natural.map((o) => (
                  <SmartLink key={o} link="#origins" hidden={hidden} hideEmpty>{o}</SmartLink>
                ))}
                {coffeeMenu.allLabel && <SmartLink link="cat:Coffee" hidden={hidden} hideEmpty>{coffeeMenu.allLabel}</SmartLink>}
              </div>
            </div>
          )}
          {used.has('tea') && (
            <div className={`flyout__panel${menu === 'tea' ? ' is-active' : ''}`} data-panel="tea">
              <div className="fcol fcol--main">
                {teaMenu.title && <h5>{teaMenu.title}</h5>}
                {links(teaMenu.links)}
              </div>
              {on('tea') && teaExport.length > 0 && (
                <div className="fcol">
                  {teaMenu.exportTitle && <h5>{teaMenu.exportTitle}</h5>}
                  {teaExport.map((t) => (
                    <SmartLink key={t} link="tab:tea-export" hidden={hidden} hideEmpty>{t}</SmartLink>
                  ))}
                </div>
              )}
              {on('tea') && teaImport.length > 0 && (
                <div className="fcol">
                  {teaMenu.importTitle && <h5>{teaMenu.importTitle}</h5>}
                  {teaImport.map((t) => (
                    <SmartLink key={t} link="tab:tea-import" hidden={hidden} hideEmpty>{t}</SmartLink>
                  ))}
                </div>
              )}
            </div>
          )}
          {used.has('food') && (
            <div className={`flyout__panel${menu === 'food' ? ' is-active' : ''}`} data-panel="food">
              <div className="fcol fcol--main">
                {foodMenu.title && <h5>{foodMenu.title}</h5>}
                {links(foodMenu.links)}
              </div>
              {on('products') && exportCats.length > 0 && (
                <div className="fcol">
                  {foodMenu.exportTitle && <h5>{foodMenu.exportTitle}</h5>}
                  {exportCats.map((c) => (
                    <SmartLink key={c} link={`cat:${c}`} hidden={hidden} hideEmpty>{c}</SmartLink>
                  ))}
                </div>
              )}
              {on('products') && importCats.length > 0 && (
                <div className="fcol">
                  {foodMenu.importTitle && <h5>{foodMenu.importTitle}</h5>}
                  {importCats.map((c) => (
                    <SmartLink key={c} link={`cat:${c}`} hidden={hidden} hideEmpty>{c}</SmartLink>
                  ))}
                </div>
              )}
            </div>
          )}
          {used.has('company') && (
            <div className={`flyout__panel${menu === 'company' ? ' is-active' : ''}`} data-panel="company">
              <div className="fcol fcol--main">
                {companyMenu.title && <h5>{companyMenu.title}</h5>}
                {links(companyMenu.links)}
              </div>
              {companyMenu.links2.length > 0 && (
                <div className="fcol">
                  {companyMenu.title2 && <h5>{companyMenu.title2}</h5>}
                  {links(companyMenu.links2)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className={`flyout-dim${menu ? ' is-on' : ''}`} onClick={close} />

      <div className="sheet" id="sheet" aria-hidden={!sheet} onClick={(e) => (e.target as HTMLElement).closest('a') && setSheet(false)}>
        <nav aria-label="Mobile">
          {items.map((it, i) => (
            <NavLink key={i} to={it.to} current={here(it.to.href)}>
              {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="sheet__quick">
          {labels.quick.map((l, i) => (
            <SmartLink key={i} link={l.link} hidden={hidden} hideEmpty>
              {l.label}
            </SmartLink>
          ))}
        </div>
      </div>
    </>
  );
}
