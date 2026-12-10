import Image from 'next/image';
import Link from 'next/link';
import { blockAnchor, type Block } from '@/content/blocks';
import { resolveLink } from '@/content/links';
import SmartLink, { Display, Lines } from './SmartLink';

// Renders a section added in the admin (Website content → Add section).
// Every kind reuses the classes of the built-in sections, so it matches the rest of the page.

type Row = Record<string, string>;
type Btn = { label: string; link: string };

const rows = (v: unknown) => (Array.isArray(v) ? (v as Row[]) : []);
const words = (v: unknown) => (Array.isArray(v) ? (v as string[]).filter(Boolean) : []);
const cols = (n: number) => ({ '--n': n }) as React.CSSProperties;

function Paras({ text, className }: { text: unknown; className?: string }) {
  const paras = String(text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!paras.length) return null;
  return (
    <div className={className}>
      {paras.map((p, i) => (
        <p key={i}>
          <Lines text={p} />
        </p>
      ))}
    </div>
  );
}

function Head({ b, intro = true, className = 'head fade' }: { b: Block; intro?: boolean; className?: string }) {
  const label = String(b.label ?? '');
  const heading = String(b.heading ?? '');
  const text = intro ? String(b.intro ?? '') : '';
  if (!label && !heading && !text) return null;
  return (
    <header className={className}>
      {label && <p className="label">{label}</p>}
      {heading && (
        <h2>
          <Display text={heading} />
        </h2>
      )}
      {text && <p className="intro">{text}</p>}
    </header>
  );
}

function Buttons({ items, hidden, dark }: { items: unknown; hidden: string[]; dark: boolean }) {
  const list = (Array.isArray(items) ? (items as Btn[]) : []).filter((x) => x.label && x.link);
  if (!list.length) return null;
  const style = dark ? ['btn btn--white', 'btn btn--ghost'] : ['btn btn--dark', 'btn btn--line'];
  return (
    <div className="btns fade">
      {list.map((x, i) => (
        <SmartLink key={i} className={style[i] ?? style[1]} link={x.link} hidden={hidden} hideEmpty>
          {x.label}
        </SmartLink>
      ))}
    </div>
  );
}

/** A card that is a link when it has somewhere to go */
function Card({ link, hidden, className, children }: { link: string; hidden: string[]; className: string; children: React.ReactNode }) {
  const props = resolveLink(link, hidden);
  if (props?.href.startsWith('/') && !props.target)
    return (
      <Link className={className} {...props}>
        {children}
      </Link>
    );
  return props ? (
    <a className={className} {...props}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}

export default function BlockView({ b, hidden }: { b: Block; hidden: string[] }) {
  const id = blockAnchor(b);
  const dark = b.background === 'dark';

  if (b.type === 'band') {
    if (!b.image) return null;
    return (
      <section className="band" id={id}>
        <Image src={String(b.image)} alt={String(b.alt ?? '')} fill sizes="100vw" />
        <div className="band__shade" />
        <div className="wrap band__text fade">
          {b.title ? <p className="band__title">{String(b.title)}</p> : null}
          {b.sub ? <p className="band__sub">{String(b.sub)}</p> : null}
        </div>
      </section>
    );
  }

  if (b.type === 'banner') {
    return (
      <section className="cta-wrap" id={id}>
        <div className="wrap">
          <div className="cta fade">
            {b.image ? <Image className="cta__bg" src={String(b.image)} alt="" fill sizes="(max-width: 1120px) 100vw, 1040px" /> : null}
            <div>
              <h2>{String(b.heading ?? '')}</h2>
              {b.text ? <p>{String(b.text)}</p> : null}
            </div>
            {b.button ? (
              <SmartLink className="btn btn--white" link={String(b.link ?? '')} hidden={hidden} hideEmpty>
                {String(b.button)}
              </SmartLink>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  let body: React.ReactNode = null;
  switch (b.type) {
    case 'text': {
      const center = b.align === 'center';
      body = (
        <div className={center ? 'block-text block-text--center' : 'block-text'}>
          <Head b={b} intro={false} className="head fade" />
          <Paras text={b.text} className="prose fade" />
          <Buttons items={b.buttons} hidden={hidden} dark={dark} />
        </div>
      );
      break;
    }
    case 'split': {
      const points = words(b.points);
      body = (
        <div className={`split fade${b.side === 'right' ? ' split--right' : ''}`}>
          <figure className="split__img">{b.image ? <Image src={String(b.image)} alt={String(b.alt ?? '')} width={1400} height={1200} sizes="(max-width: 834px) 100vw, 520px" /> : null}</figure>
          <div className="split__body">
            <Head b={b} intro={false} className="head" />
            <Paras text={b.text} className="prose" />
            {points.length > 0 && (
              <ul className="points">
                {points.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            )}
            <Buttons items={b.buttons} hidden={hidden} dark={dark} />
          </div>
        </div>
      );
      break;
    }
    case 'cards': {
      const cards = rows(b.cards);
      const n = Number(b.columns) || 3;
      const photos = cards.some((c) => c.image);
      body = (
        <>
          <Head b={b} />
          {photos ? (
            <div className="tiles tiles--n" style={cols(n)}>
              {cards.map((c, i) => (
                <Card key={i} className="tile fade" link={c.link} hidden={hidden}>
                  <div className="tile__img">{c.image && <Image src={c.image} alt={c.alt} width={600} height={600} sizes="(max-width: 1024px) 50vw, 360px" />}</div>
                  {c.title && <h4>{c.title}</h4>}
                  {c.text && <p>{c.text}</p>}
                </Card>
              ))}
            </div>
          ) : (
            <div className="facts facts--n stagger" style={cols(n)}>
              {cards.map((c, i) => (
                <Card key={i} className="fact" link={c.link} hidden={hidden}>
                  {c.title && <h4>{c.title}</h4>}
                  {c.text && <p>{c.text}</p>}
                </Card>
              ))}
            </div>
          )}
        </>
      );
      break;
    }
    case 'stats': {
      const stats = rows(b.stats);
      body = (
        <>
          <Head b={b} intro={false} />
          {stats.length > 0 && (
            <div className="stats stagger" style={cols(stats.length)}>
              {stats.map((s, i) => (
                <div key={i}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </>
      );
      break;
    }
    case 'steps': {
      const steps = rows(b.steps);
      body = (
        <>
          <Head b={b} />
          {steps.length > 0 && (
            <div className="steps stagger" style={cols(steps.length)}>
              {steps.map((s, i) => (
                <div key={i}>
                  <span>{i + 1}</span>
                  <h4>{s.title}</h4>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          )}
        </>
      );
      break;
    }
    case 'faq': {
      const items = rows(b.items).filter((q) => q.question);
      return (
        <section className={sectionClass(b)} id={id}>
          <div className="wrap faq">
            <Head b={b} intro={false} />
            <div className="faq__list stagger">
              {items.map((q, i) => (
                <details key={i}>
                  <summary>{q.question}</summary>
                  <p>{q.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );
    }
    case 'table': {
      const head = words(b.columns);
      const body_ = rows(b.rows).map((r) => (Array.isArray(r.cells) ? (r.cells as unknown as string[]) : []));
      body = (
        <>
          <Head b={b} />
          <div className="table fade" role="region" aria-label={String(b.heading || 'Table')} tabIndex={0}>
            <table style={{ minWidth: Math.max(head.length, 2) * 150 }}>
              {head.length > 0 && (
                <thead>
                  <tr>
                    {head.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {body_.map((cells, i) => (
                  <tr key={i}>
                    {(head.length ? head : cells).map((_, j) => (
                      <td key={j}>{cells[j] ?? ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {b.note ? <p className="table__note fade">{String(b.note)}</p> : null}
        </>
      );
      break;
    }
    case 'badges': {
      const items = words(b.items);
      body = (
        <>
          <Head b={b} />
          {items.length > 0 && (
            <ul className="standards stagger">
              {items.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          )}
        </>
      );
      break;
    }
    default:
      return null;
  }

  return (
    <section className={sectionClass(b)} id={id}>
      <div className="wrap">{body}</div>
    </section>
  );
}

function sectionClass(b: Block) {
  const bg = b.background === 'grey' ? ' section--grey' : b.background === 'dark' ? ' section--dark' : '';
  return `section block block--${b.type}${bg}`;
}
