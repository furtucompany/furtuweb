import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('tea');

export default function Page() {
  return <SectionPage page="tea" />;
}
