import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('quality');

export default function Page() {
  return <SectionPage page="quality" />;
}
