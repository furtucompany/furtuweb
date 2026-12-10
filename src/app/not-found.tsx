import './(site)/site.css';
import NotFoundView from '@/components/site/NotFoundView';
import { getSiteContent, hiddenAnchors } from '@/lib/data';

// Addresses that match no page at all. Same page as the site's own 404, without the menu,
// edited in the admin: Website content → Page not found.
export default async function NotFound() {
  const site = await getSiteContent();
  return <NotFoundView site={site} hidden={hiddenAnchors(site)} withLogo />;
}
