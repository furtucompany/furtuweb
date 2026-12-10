import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PAGES, pageName, type PageKey } from '@/content/pages';
import { isSectionOn } from '@/content/visibility';
import { getContent, getSiteContent, type Site } from '@/lib/data';
import { siteUrl } from '@/lib/utils';
import PageTransition from './PageTransition';
import Sections from './Sections';

// One template for the section pages (/coffee, /tea, /food…). Titles and descriptions for
// Google are edited in the admin: Website content → Search & sharing → Each page on Google.


/** The photo used when the page is shared */
function shareImage(c: Site, page: PageKey): string {
  const pick: Partial<Record<PageKey, string>> = {
    coffee: c.coffee.image,
    tea: c.tea.exportPanel.image,
    food: c.food.importBlock.image,
    logistics: c.logistics.image,
    quality: c.samples.image,
    company: c.company.image,
  };
  return pick[page] || c.seo.ogImage;
}

export async function sectionMetadata(page: PageKey): Promise<Metadata> {
  const c = await getSiteContent();
  if (!isSectionOn(c, page)) return { title: 'Page not found', robots: { index: false } };
  const meta = c.seo.pages[page];
  const title = meta.title || pageName(c, page);
  const image = shareImage(c, page);
  return {
    title,
    description: meta.description || undefined,
    alternates: { canonical: PAGES[page].path },
    openGraph: { type: 'website', url: PAGES[page].path, title: `${title} · ${c.general.brand}`, description: meta.description || undefined, images: image ? [image] : undefined },
    twitter: { card: 'summary_large_image', title: `${title} · ${c.general.brand}`, description: meta.description || undefined, images: image ? [image] : undefined },
  };
}

export default async function SectionPage({ page }: { page: PageKey }) {
  const [c, content] = await Promise.all([getSiteContent(), getContent()]);
  if (!isSectionOn(c, page)) notFound();
  const def = PAGES[page];

  const ld: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: c.products.homeLabel || 'Home', item: siteUrl('/') },
        { '@type': 'ListItem', position: 2, name: pageName(c, page), item: siteUrl(def.path) },
      ],
    },
  ];
  if (page === 'faq' && content.faqs.length) {
    ld.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: content.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    });
  }

  return (
    <PageTransition>
      <main className="page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <Sections keys={def.sections} mode="page" main={page} />
      </main>
    </PageTransition>
  );
}
