import Image from 'next/image';
import { Lines } from '../SmartLink';
import { Head, type SectionProps } from './shared';

export default function Company({ c, ctx }: SectionProps) {
  if (!(c.company.visible)) return null;
  return (
    <section className="section section--grey" id="company">
      <div className="wrap">
        <Head ctx={ctx} k="company" label={c.company.label} heading={c.company.heading} />
        <div className="company fade">
          <figure className="company__img">
            {c.company.image && <Image src={c.company.image} alt={c.company.alt} width={2000} height={1288} sizes="(max-width: 834px) 100vw, 520px" preload={ctx.main === 'company'} />}
          </figure>
          <dl className="profile">
            {c.company.profile.map((p, i) => (
              <div key={i}>
                <dt>{p.term}</dt>
                <dd>
                  <Lines text={p.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
