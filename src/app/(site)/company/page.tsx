import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('company');

export default function Page() {
  return <SectionPage page="company" />;
}
