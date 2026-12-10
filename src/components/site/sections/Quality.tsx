import { Head, type SectionProps } from './shared';

export default function Quality({ c, ctx }: SectionProps) {
  if (!(c.quality.visible)) return null;
  return (
    <section className="section section--grey" id="quality">
      <div className="wrap">
        <Head ctx={ctx} k="quality" label={c.quality.label} heading={c.quality.heading} intro={c.quality.intro} />
        {c.quality.pillars.length > 0 && (
          <div className="pillars stagger">
            {c.quality.pillars.map((p, i) => (
              <div key={i}>
                <h3>{p.title}</h3>
                <ul>
                  {p.items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {c.quality.standards.length > 0 && (
          <ul className="standards stagger" aria-label="Standards and frameworks">
            {c.quality.standards.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
