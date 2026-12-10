import NotFoundView from '@/components/site/NotFoundView';
import { getSiteContent, hiddenAnchors } from '@/lib/data';

// Wording is edited in the admin: Website content → Page not found
export default async function NotFound() {
  const site = await getSiteContent();
  return <NotFoundView site={site} hidden={hiddenAnchors(site)} />;
}
