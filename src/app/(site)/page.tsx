import type { Metadata } from 'next';
import Hero from '@/components/site/Hero';
import PageTransition from '@/components/site/PageTransition';
import Sections from '@/components/site/Sections';
import SmartLink from '@/components/site/SmartLink';
import { getSettings, getSiteContent, hiddenAnchors } from '@/lib/data';
import { siteUrl, jsonLd } from '@/lib/utils';

// openGraph is replaced as a whole by a page's own, so the home page repeats the site-wide values with its url
export async function generateMetadata(): Promise<Metadata> {
  const { seo, general } = await getSiteContent();
  return {
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: '/',
      siteName: general.brand,
      title: seo.ogTitle || seo.title,
      description: seo.ogDescription || seo.description,
      images: seo.ogImage ? [seo.ogImage] : undefined,
    },
  };
}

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
      // the short name, and the trade name the coffee is exported under
      alternateName: [c.general.brand, c.coffee.tradeName].filter(Boolean),
      url: siteUrl('/'),
      // search engines need a raster logo of at least 112 px
      logo: siteUrl('/brand/furtu-icon-512.png'),
      email: settings.email || undefined,
      telephone: settings.phone || undefined,
      contactPoint:
        settings.email || settings.phone
          ? { '@type': 'ContactPoint', contactType: 'sales', email: settings.email || undefined, telephone: settings.phone || undefined, availableLanguage: ['English'] }
          : undefined,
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
