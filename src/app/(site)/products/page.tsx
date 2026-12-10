import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('products');

export default function Page() {
  return <SectionPage page="products" />;
}
