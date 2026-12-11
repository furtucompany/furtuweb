import Image from 'next/image';
import BeanStory from '../BeanStory';
import { Facts, Head, TradeName, type SectionProps } from './shared';

export default function Coffee({ c, content, ctx }: SectionProps) {
  if (!(c.coffee.visible)) return null;
  return (
    <section className="section section--grey" id="coffee">
      <div className="wrap">
        <Head
          ctx={ctx}
          k="coffee"
          label={c.coffee.label}
          heading={c.coffee.heading}
          intro={c.coffee.intro}
          trade={<TradeName label={c.coffee.tradeLabel} name={c.coffee.tradeName} />}
        />
        {c.coffee.image && (
          <figure className="wide fade">
            <Image src={c.coffee.image} alt={c.coffee.alt} width={2000} height={1270} sizes="(max-width: 1120px) 100vw, 1040px" preload={ctx.main === 'coffee'} />
          </figure>
        )}
        <BeanStory origins={content.origins} labels={c.coffee.table} trade={c.coffee.tradeName} />
        {content.origins.length > 0 && (
          <div className="table fade" id="origins" role="region" aria-label="Coffee origins" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>{c.coffee.table.origin}</th>
                  <th>{c.coffee.table.process}</th>
                  <th>{c.coffee.table.altitude}</th>
                  <th>{c.coffee.table.grades}</th>
                  <th>{c.coffee.table.profile}</th>
                </tr>
              </thead>
              <tbody>
                {content.origins.map((o) => (
                  <tr key={o.id}>
                    <td>{o.name}</td>
                    <td>{o.process}</td>
                    <td>{o.altitude}</td>
                    <td>{o.grades}</td>
                    <td>{o.profile}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Facts items={c.coffee.facts} id="terms" />
      </div>
    </section>
  );
}
