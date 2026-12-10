import Image from 'next/image';
import SmartLink from '../SmartLink';
import { type SiteContent } from '@/content/defaults';
import { Head, type SectionProps } from './shared';

function TradeCard({ card, arrow, hidden, ratio }: { card: SiteContent['trade']['exportCard']; arrow: string; hidden: string[]; ratio: number }) {
  return (
    <article className="way fade">
      <div className="way__img">
        {card.image && <Image src={card.image} alt={card.alt} width={1400} height={ratio} sizes="(max-width: 834px) 100vw, 540px" />}
      </div>
      <div className="way__body">
        <p className="way__dir">
          {card.direction} <span aria-hidden="true">{arrow}</span>
        </p>
        <h3>{card.title}</h3>
        <ul className="way__list">
          {card.pills.map((p, i) => (
            <li key={i}>
              <SmartLink link={p.link} hidden={hidden}>
                {p.label}
              </SmartLink>
            </li>
          ))}
        </ul>
        {card.forText && <p className="way__for">{card.forText}</p>}
        <div className="way__links">
          {card.links.map((l, i) => (
            <SmartLink key={i} className="more" link={l.link} hidden={hidden} hideEmpty>
              {l.label}
            </SmartLink>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Trade({ c, hidden, ctx, stat }: SectionProps) {
  if (!(c.trade.visible)) return null;
  return (
    <section className="section" id="trade">
      <div className="wrap">
        <Head ctx={ctx} k="trade" label={c.trade.label} heading={c.trade.heading} />
        <div className="ways">
          <TradeCard card={c.trade.exportCard} arrow="&#8599;" hidden={hidden} ratio={787} />
          <TradeCard card={c.trade.importCard} arrow="&#8601;" hidden={hidden} ratio={933} />
        </div>
        {c.trade.stats.length > 0 && (
          <div className="stats stagger" aria-label={`${c.general.brand} at a glance`} style={{ '--n': c.trade.stats.length } as React.CSSProperties}>
            {c.trade.stats.map((s, i) => (
              <div key={i}>
                <strong>{stat(s.value)}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
