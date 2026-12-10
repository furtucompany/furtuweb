import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('food');

export default function Page() {
  return <SectionPage page="food" />;
}
