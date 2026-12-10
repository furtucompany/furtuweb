'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PublicProduct } from '@/lib/data';
import { enquiryUseFor } from '@/content/links';
import { useBus } from './bus';
import Seg from './Seg';

type Dir = 'all' | 'export' | 'import';

type Text = {
  emptyText: string;
  specNote: string;
  quoteButton: string;
  sampleButton: string;
  allLabel: string;
  exportLabel: string;
  importLabel: string;
  searchPlaceholder: string;
  detailsLabel: string;
  fullSpecLabel: string;
  contactLabel: string;
};

export default function ProductFinder({ products, text: copy }: { products: PublicProduct[]; text: Text }) {
  const [dir, setDir] = useState<Dir>('all');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  // bumps when direction/category change, so newly shown cards replay their entrance
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState<PublicProduct | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastCard = useRef<HTMLElement | null>(null);

  const cats = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products]);
  const hasCat = (c: string, d: Dir) => c === 'All' || products.some((p) => p.category === c && (d === 'all' || p.direction === d));

  const setFilter = (next: { dir?: Dir; cat?: string; q?: string }) => {
    const d = next.dir ?? dir;
    let c = next.cat ?? cat;
    if (!hasCat(c, d)) c = 'All'; // keep the category valid for the chosen direction
    if (d !== dir || c !== cat) setRound((r) => r + 1);
    setDir(d);
    setCat(c);
    if (next.q !== undefined) setQ(next.q);
  };
  useBus('filter', (f) => setFilter(f));
  // /products?cat=Coffee, ?dir=import or ?q=sesame opens already filtered (links from other pages)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const d = sp.get('dir');
    const c = sp.get('cat');
    const query = sp.get('q');
    if (!d && !c && !query) return;
    // the address is only known in the browser, so it is read once after hydration
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilter({ dir: d === 'export' || d === 'import' ? d : 'all', cat: c ?? 'All', q: query ?? '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const text = (p: PublicProduct) =>
    [p.name, p.category, p.direction, p.summary, ...p.specs.flatMap((s) => [s.label, s.value])].join(' ').toLowerCase();
  const needle = q.trim().toLowerCase();
  const visible = (p: PublicProduct) =>
    (dir === 'all' || p.direction === dir) && (cat === 'All' || p.category === cat) && (!needle || text(p).includes(needle));
  const shown = products.filter(visible).length;

  // product detail dialog
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.classList.add('modal-open');
    }
  }, [open]);
  const onClose = () => {
    document.body.classList.remove('modal-open');
    setOpen(null);
    lastCard.current?.querySelector<HTMLElement>('.prod__more')?.focus({ preventScroll: true });
  };
  const onDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside || (e.target as HTMLElement).closest('[data-close], a')) e.currentTarget.close();
  };

  const dirWord = dir === 'all' ? '' : ` ${dir}`;

  return (
    <>
      <div className="finder fade">
        <div className="finder__bar">
          <Seg<Dir>
            label="Trade direction"
            value={dir}
            onChange={(d) => setFilter({ dir: d })}
            options={[
              { value: 'all', label: copy.allLabel },
              { value: 'export', label: copy.exportLabel },
              { value: 'import', label: copy.importLabel },
            ]}
          />
          <label className="search">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M8.5 3a5.5 5.5 0 0 1 4.38 8.83l3.65 3.64-1.06 1.06-3.64-3.65A5.5 5.5 0 1 1 8.5 3Zm0 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
            </svg>
            <input
              type="search"
              placeholder={copy.searchPlaceholder}
              aria-label="Search products"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
        <div className="chips" aria-label="Categories">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={c === cat} disabled={!hasCat(c, dir)} onClick={() => setFilter({ cat: c })}>
              {c === 'All' ? copy.allLabel : c}
            </button>
          ))}
        </div>
        <p className="finder__count" aria-live="polite">
          {shown}
          {dirWord} product{shown === 1 ? '' : 's'}
          {cat !== 'All' ? ` in ${cat}` : ''}
        </p>
      </div>

      <div className="prods" id="prods">
        {products.map((p) => {
          const on = visible(p);
          return (
            <article
              key={on ? `${p.id}-${round}` : p.id}
              className={`prod${on && round > 0 ? ' is-entering' : ''}`}
              data-dir={p.direction}
              data-cat={p.category}
              hidden={!on}
              onClick={(e) => {
                lastCard.current = e.currentTarget;
                setOpen(p);
              }}
            >
              <div className="prod__img">
                {p.image && <Image src={p.image} alt={p.imageAlt} width={600} height={450} sizes="(max-width: 600px) 50vw, (max-width: 1024px) 33vw, 280px" />}
              </div>
              <p className="prod__tag">
                <span className="dir">{p.direction === 'export' ? copy.exportLabel : copy.importLabel}</span>
                {p.category}
              </p>
              <h3>{p.name}</h3>
              <p className="prod__sum">{p.summary}</p>
              <dl className="prod__specs">
                {p.specs.map((s, i) => (
                  <div key={i}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" className="prod__more" aria-label={`Details: ${p.name}`}>
                {copy.detailsLabel}
              </button>
            </article>
          );
        })}
      </div>
      <p className="prods__empty" hidden={shown > 0}>
        {copy.emptyText} {copy.contactLabel && <a href="#contact">{copy.contactLabel}</a>}
      </p>

      <dialog className="modal" ref={dialog} aria-labelledby="modalTitle" onClose={onClose} onClick={onDialogClick}>
        {open && (
          <>
            <button className="modal__close" type="button" aria-label="Close" data-close>
              &#10005;
            </button>
            <div className="modal__img">
              {open.image && <Image src={open.image} alt={open.imageAlt} width={900} height={900} sizes="(max-width: 834px) 100vw, 460px" />}
            </div>
            <div className="modal__body" data-dir={open.direction}>
              <p className="prod__tag">
                <span className="dir">{open.direction === 'export' ? copy.exportLabel : copy.importLabel}</span>
                {open.category}
              </p>
              <h3 id="modalTitle">{open.name}</h3>
              <p className="modal__sum">{open.summary}</p>
              <dl className="modal__specs">
                {open.specs.map((s, i) => (
                  <div key={i}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="modal__note">
                {copy.specNote}{' '}
                <a className="modal__link" href={`/products/${open.slug}`}>{copy.fullSpecLabel}</a>
              </p>
              <div className="modal__actions">
                <a className="btn btn--dark" href="#contact" data-intent={enquiryUseFor(open.direction, open.category)} data-product={open.name}>
                  {copy.quoteButton}
                </a>
                <a className="btn btn--line" href="#contact" data-intent="samples" data-product={open.name}>
                  {copy.sampleButton}
                </a>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
