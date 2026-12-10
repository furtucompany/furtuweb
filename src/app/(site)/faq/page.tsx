import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('faq');

export default function Page() {
  return <SectionPage page="faq" />;
}
