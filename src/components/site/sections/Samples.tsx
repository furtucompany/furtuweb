import Image from 'next/image';
import { Display } from '../SmartLink';
import type { SectionProps } from './shared';

export default function Samples({ c }: SectionProps) {
  if (!(c.samples.visible)) return null;
  return (
    <section className="cta-wrap" id="samples">
      <div className="wrap">
        <div className="cta fade">
          {c.samples.image && <Image className="cta__bg" src={c.samples.image} alt="" fill sizes="(max-width: 1120px) 100vw, 1040px" />}
          <div>
            <h2>
              <Display text={c.samples.heading} />
            </h2>
            {c.samples.text && <p>{c.samples.text}</p>}
          </div>
          {c.samples.button && (
            <a className="btn btn--white" href="#contact" data-intent="samples">
              {c.samples.button}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
