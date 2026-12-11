import Hero from '@/components/site/Hero';
import PageTransition from '@/components/site/PageTransition';
import Sections from '@/components/site/Sections';
import SmartLink from '@/components/site/SmartLink';
import { getSettings, getSiteContent, hiddenAnchors } from '@/lib/data';
import { siteUrl, jsonLd } from '@/lib/utils';

export const metadata = { alternates: { canonical: '/' }, openGraph: { url: '/' } };

// The home page: the opening screen, the announcement, then every section in the order
// set in the admin (Website content). Each section links on to its own page.
export default async function HomePage() {
  const [settings, c] = await Promise.all([getSettings(), getSiteContent()]);
  const hidden = hiddenAnchors(c);
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': siteUrl('/#organization'),
      name: c.general.legalName,
      alternateName: c.general.brand,
      url: siteUrl('/'),
      logo: siteUrl('/icon.svg'),
      email: settings.email || undefined,
      telephone: settings.phone || undefined,
      address: { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'ET' },
      sameAs: [settings.linkedin, settings.facebook, settings.telegram].filter(Boolean),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: c.general.brand,
      url: siteUrl('/'),
      publisher: { '@id': siteUrl('/#organization') },
    },
  ];

  return (
    <PageTransition>
      <main id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
        <Hero content={c.hero} hidden={hidden} trade={c.coffee.tradeName} />

        {c.announcement.visible && c.announcement.text && (
          <aside className="ribbon" aria-label="Announcement">
            <p>
              {c.announcement.text}{' '}
              {c.announcement.linkLabel && (
                <SmartLink className="more" link={c.announcement.link} hidden={hidden} hideEmpty>
                  {c.announcement.linkLabel}
                </SmartLink>
              )}
            </p>
          </aside>
        )}

        <Sections keys={c.page.order} mode="home" />
      </main>
    </PageTransition>
  );
}
