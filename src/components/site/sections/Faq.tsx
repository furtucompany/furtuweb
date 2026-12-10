import { Head, type SectionProps } from './shared';

export default function Faq({ c, content, ctx }: SectionProps) {
  if (!(c.faq.visible && content.faqs.length > 0)) return null;
  return (
    <section className="section" id="faq">
      <div className="wrap faq">
        <Head ctx={ctx} k="faq" label={c.faq.label} heading={c.faq.heading} />
        <div className="faq__list stagger">
          {content.faqs.map((f) => (
            <details key={f.id}>
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
