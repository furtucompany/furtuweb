import Link from 'next/link';
import { Display } from '../SmartLink';
import { PAGES, pageOfSection, type PageKey } from '@/content/pages';
import type { getContent, getProducts, getSettings, Site } from '@/lib/data';

// Pieces shared by the sections of the website (see ../Sections.tsx)

/** Where a section is being drawn: on the home page, or on its own page (main = that page) */
export type Ctx = { mode: 'home' | 'page'; main?: string; moreLabel: string; homeLabel: string; name: (k: PageKey) => string };

/** Everything a section needs, fetched once by <Sections> */
export type SectionProps = {
  c: Site;
  content: Awaited<ReturnType<typeof getContent>>;
  products: Awaited<ReturnType<typeof getProducts>>;
  settings: Awaited<ReturnType<typeof getSettings>>;
  /** anchors of switched-off sections, so links to them are dropped */
  hidden: string[];
  ctx: Ctx;
  /** fills {products}, {origins} and {teaGrades} in a stat with the live count */
  stat: (value: string) => string;
};

type Fact = { title: string; text: string };

/** "Home › Coffee", shown above the heading of a page */
export function Crumbs({ ctx, title }: { ctx: Ctx; title: string }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link href="/">{ctx.homeLabel}</Link>
      <span aria-hidden="true">›</span>
      <span aria-current="page">{title}</span>
    </nav>
  );
}

/** "Learn more ›" under a section on the home page, opening its own page */
export function More({ ctx, k }: { ctx: Ctx; k: string }) {
  const page = pageOfSection(k);
  if (ctx.mode !== 'home' || !page || !ctx.moreLabel) return null;
  return (
    <Link className="more head__more" href={PAGES[page].path}>
      {ctx.moreLabel}
    </Link>
  );
}

// On its own page a section's heading is the page's <h1>; on the home page it is an <h2>
// with a link to that page.
/** the name a line of products is traded under (the coffee's): a small, quiet line, never a heading */
export function TradeName({ label, name, className = 'trade' }: { label?: string; name?: string; className?: string }) {
  if (!name) return null;
  return (
    <p className={className}>
      {label && <span className="trade__label">{label}</span>}
      <span>{name}</span>
    </p>
  );
}

export function Head({ ctx, k, label, heading, intro, trade }: { ctx: Ctx; k: string; label?: string; heading: string; intro?: string; trade?: React.ReactNode }) {
  const isMain = ctx.mode === 'page' && ctx.main === k;
  const H = isMain ? 'h1' : 'h2';
  return (
    <header className={isMain ? 'head head--page' : 'head fade'}>
      {isMain && <Crumbs ctx={ctx} title={k in PAGES ? ctx.name(k as PageKey) : (label ?? '')} />}
      {label && <p className="label">{label}</p>}
      <H>
        <Display text={heading} />
      </H>
      {intro && <p className="intro">{intro}</p>}
      {trade}
      <More ctx={ctx} k={k} />
    </header>
  );
}

export function Facts({ items, className = 'facts stagger', id }: { items: Fact[]; className?: string; id?: string }) {
  if (!items.length) return null;
  return (
    <div className={className} id={id}>
      {items.map((f, i) => (
        <div key={i}>
          <h4>{f.title}</h4>
          <p>{f.text}</p>
        </div>
      ))}
    </div>
  );
}
