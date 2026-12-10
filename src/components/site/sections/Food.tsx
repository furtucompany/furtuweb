import Image from 'next/image';
import SmartLink from '../SmartLink';
import { Facts, Head, type SectionProps } from './shared';

export default function Food({ c, hidden, ctx }: SectionProps) {
  if (!(c.food.visible)) return null;
  const { exportBlock, importBlock, supplier } = c.food;
  return (
    <section className="section" id="food">
      <div className="wrap">
        <Head ctx={ctx} k="food" label={c.food.label} heading={c.food.heading} intro={c.food.intro} />

        {exportBlock.tiles.length > 0 && (
          <>
            <div className="subhead fade" id="food-export">
              <div>
                <p className="way__dir">
                  {exportBlock.direction} <span aria-hidden="true">&#8599;</span>
                </p>
                <h3>{exportBlock.title}</h3>
              </div>
              {exportBlock.linkLabel && (
                <SmartLink className="more" link="dir:export" hidden={hidden} hideEmpty>
                  {exportBlock.linkLabel}
                </SmartLink>
              )}
            </div>
            <div className="tiles">
              {exportBlock.tiles.map((t, i) => (
                <SmartLink key={i} className="tile fade" link={t.link} hidden={hidden}>
                  <div className="tile__img">
                    {t.image && <Image src={t.image} alt={t.alt} width={600} height={600} sizes="(max-width: 1024px) 50vw, 260px" />}
                  </div>
                  <h4>{t.title}</h4>
                  <p>{t.text}</p>
                </SmartLink>
              ))}
            </div>
            <Facts items={exportBlock.facts} />
          </>
        )}

        <div className={`subhead${exportBlock.tiles.length > 0 ? ' subhead--gap' : ''} fade`} id="food-import">
          <div>
            <p className="way__dir">
              {importBlock.direction} <span aria-hidden="true">&#8601;</span>
            </p>
            <h3>{importBlock.title}</h3>
          </div>
          {importBlock.linkLabel && (
            <SmartLink className="more" link="dir:import" hidden={hidden} hideEmpty>
              {importBlock.linkLabel}
            </SmartLink>
          )}
        </div>
        {importBlock.image && (
          <figure className="wide wide--short fade">
            <Image src={importBlock.image} alt={importBlock.alt} width={2000} height={1333} sizes="(max-width: 1120px) 100vw, 1040px" />
          </figure>
        )}
        {importBlock.catalog.length > 0 && (
          <div className="catalog stagger" id="catalog">
            {importBlock.catalog.map((t, i) => (
              <SmartLink key={i} className="cat" link={t.link} hidden={hidden}>
                <h4>{t.title}</h4>
                <p>{t.text}</p>
              </SmartLink>
            ))}
          </div>
        )}
        {importBlock.serve.length > 0 && (
          <div className="serve fade">
            <h4>{importBlock.serveTitle}</h4>
            <ul>
              {importBlock.serve.map((s, i) => (
                <li key={i}>
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {importBlock.steps.length > 0 && (
          <div className="steps stagger" id="steps" style={{ '--n': importBlock.steps.length } as React.CSSProperties}>
            {importBlock.steps.map((s, i) => (
              <div key={i}>
                <span>{i + 1}</span>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        )}
        {supplier.visible && (
          <div className="supply fade" id="supply">
            <div>
              <h3>{supplier.title}</h3>
              <p>{supplier.text}</p>
            </div>
            {supplier.button && (
              <a className="btn btn--dark" href="#contact" data-intent="supplier">
                {supplier.button}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
