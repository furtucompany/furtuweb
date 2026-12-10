import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('logistics');

export default function Page() {
  return <SectionPage page="logistics" />;
}
