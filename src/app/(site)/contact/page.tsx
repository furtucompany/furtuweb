import SectionPage, { sectionMetadata } from '@/components/site/SectionPage';

export const generateMetadata = () => sectionMetadata('contact');

export default function Page() {
  return <SectionPage page="contact" />;
}
