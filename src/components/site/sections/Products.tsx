import ProductFinder from '../ProductFinder';
import { Head, type SectionProps } from './shared';

export default function Products({ c, products, ctx }: SectionProps) {
  if (!(c.products.visible)) return null;
  return (
    <section className="section section--grey" id="products">
      <div className="wrap">
        <Head ctx={ctx} k="products" label={c.products.label} heading={c.products.heading} intro={c.products.intro} />
        <ProductFinder products={products} text={c.products} />
      </div>
    </section>
  );
}
