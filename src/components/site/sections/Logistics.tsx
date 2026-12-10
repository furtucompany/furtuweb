import Image from 'next/image';
import { MONTHS } from '@/content/defaults';
import RouteMap from '../RouteMap';
import { Head, type SectionProps } from './shared';

// calendar columns: 1 = Sep … 12 = Aug; a bar covers from..to, both included
const column = (month: string) => MONTHS.indexOf(month) + 1;

export default function Logistics({ c, content, ctx }: SectionProps) {
  if (!(c.logistics.visible)) return null;
  const { calendar, route } = c.logistics;
  return (
    <section className="section" id="logistics">
      <div className="wrap">
        <Head ctx={ctx} k="logistics" label={c.logistics.label} heading={c.logistics.heading} />
        {c.logistics.image && (
          <figure className="wide fade">
            <Image src={c.logistics.image} alt={c.logistics.alt} width={2000} height={1064} sizes="(max-width: 1120px) 100vw, 1040px" preload={ctx.main === 'logistics'} />
          </figure>
        )}
        {calendar.visible && (
          <div className="calendar fade" id="calendar">
            <div className="calendar__head">
              <h3>{calendar.title}</h3>
              {calendar.note && <p>{calendar.note}</p>}
            </div>
            <div className="cal" role="table" aria-label={`${calendar.title}, September to August`}>
              <div className="cal__row cal__months" role="row">
                <span role="columnheader" />
                {MONTHS.map((m) => (
                  <span key={m} role="columnheader" data-m={m[0]}>
                    {m}
                  </span>
                ))}
              </div>
              {calendar.rows.map((row, r) => (
                <div className="cal__row" role="row" key={r}>
                  <span className="cal__label" role="rowheader">
                    {row.label}
                  </span>
                  {row.bars.map((b, i) => {
                    const from = column(b.from);
                    const to = Math.max(column(b.to), from);
                    return (
                      <i
                        key={i}
                        className={`bar bar--${b.color}${b.soft ? ' bar--soft' : ''}`}
                        style={{ '--from': from, '--to': to + 1 } as React.CSSProperties}
                        role="cell"
                        aria-label={b.note || `${b.from} to ${b.to}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            {(calendar.keySolid || calendar.keySoft) && (
              <ul className="cal__key">
                {calendar.keySolid && (
                  <li>
                    <i className="bar--coffee" />
                    {calendar.keySolid}
                  </li>
                )}
                {calendar.keySoft && (
                  <li>
                    <i className="bar--coffee bar--soft" />
                    {calendar.keySoft}
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        {route.visible && (
          <div className="route fade">
            <div className="route__top">
              <div className="route__head">
                <h3>{route.title}</h3>
                {route.text && <p>{route.text}</p>}
              </div>
              <RouteMap
                origins={content.origins.map((o) => o.name)}
                start={route.stops[0]?.title || 'Melka Nono'}
                port={route.stops.find((s) => /djibouti/i.test(s.title))?.title.replace(/^port of /i, '') || 'Djibouti'}
              />
            </div>
            {route.stops.length > 0 && (
              <ol className="route__line" style={{ '--n': route.stops.length } as React.CSSProperties}>
                {route.stops.map((s, i) => (
                  <li key={i}>
                    <strong>{s.title}</strong>
                    <span>{s.text}</span>
                  </li>
                ))}
              </ol>
            )}
            <div className="route__dirs">
              {route.exportLine && (
                <p>
                  <span className="route__arrow route__arrow--out" />
                  {route.exportLine}
                </p>
              )}
              {route.importLine && (
                <p>
                  <span className="route__arrow route__arrow--in" />
                  {route.importLine}
                </p>
              )}
            </div>
            {route.incoterms.length > 0 && (
              <ul className="incoterms" aria-label="Trade terms">
                {route.incoterms.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
