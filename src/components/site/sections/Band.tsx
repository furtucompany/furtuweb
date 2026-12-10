import Image from 'next/image';
import type { SectionProps } from './shared';

export default function Band({ c }: SectionProps) {
  if (!(c.band.visible && c.band.image)) return null;
  return (
    <section className="band">
      <Image src={c.band.image} alt={c.band.alt} fill sizes="100vw" />
      <div className="band__shade" />
      <div className="wrap band__text fade">
        <p className="band__title">{c.band.title}</p>
        {c.band.sub && <p className="band__sub">{c.band.sub}</p>}
      </div>
    </section>
  );
}
