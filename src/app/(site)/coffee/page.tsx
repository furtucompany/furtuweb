import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('coffee');

export default function Page() {
  return <SectionPage page="coffee" />;
}
