import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageTransition, { ProductPhoto } from '@/components/site/PageTransition';
import QuoteForm from '@/components/site/QuoteForm';
import { TradeName } from '@/components/site/sections/shared';
import { PAGES, pageName } from '@/content/pages';
import { enquiryUseFor } from '@/content/links';
import { getProduct, getProducts, getSiteContent } from '@/lib/data';
import { siteUrl, jsonLd, clipText } from '@/lib/utils';

export async function generateStaticParams() {
  const products = await getProducts();
  // Cache Components needs at least one param at build time
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const [p, site] = await Promise.all([getProduct(slug), getSiteContent()]);
  if (!p) return { title: 'Product not found' };
  const dir = p.direction === 'export' ? 'Export from Ethiopia' : 'Imported for Ethiopia';
  return {
    title: `${p.name} — ${dir}`,
    description: clipText(`${p.summary} ${p.specs.map((s) => `${s.label}: ${s.value}`).join('. ')}`),
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { type: 'website', url: `/products/${p.slug}`, title: `${p.name} · ${site.general.brand}`, description: p.summary, images: p.image ? [p.image] : undefined },
    twitter: { card: 'summary_large_image' },
  };
}

// Every product is prerendered from generateStaticParams, so the page renders whole: no
// loading placeholder that the content would push down. Products added later are rendered
// on their first visit and kept. Everything below the menu depends on the product, so there is
// no shared shell to prefetch: the route may block (a skeleton here measured CLS 0.25).
export const instant = false;

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const { slug } = await params;
  return <ProductContent slug={slug} />;
}

async function ProductContent({ slug }: { slug: string }) {
  const p = await getProduct(slug);
  if (!p) notFound();

  const [all, site] = await Promise.all([getProducts(), getSiteContent()]);
  const copy = site.products;
  const related = all
    .filter((o) => o.id !== p.id && (o.category === p.category || o.direction === p.direction))
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 4);
  const use = enquiryUseFor(p.direction, p.category);
  const hs = p.specs.find((s) => /hs code/i.test(s.label))?.value;

  // Home › Products › Category; the catalog page is left out while it is switched off
  const catalog = site.products.visible !== false;
  const catHref = catalog ? `${PAGES.products.path}?cat=${encodeURIComponent(p.category)}` : null;
  const crumbs = [
    { name: copy.homeLabel || 'Home', href: '/' },
    ...(catalog ? [{ name: pageName(site, 'products'), href: PAGES.products.path }] : []),
    ...(catHref ? [{ name: p.category, href: catHref }] : []),
  ];
  const trail = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [...crumbs, { name: p.name, href: `/products/${p.slug}` }].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: siteUrl(c.href),
    })),
  };

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.summary,
    image: p.image ? (/^https?:\/\//.test(p.image) ? p.image : siteUrl(p.image)) : undefined,
    category: p.category,
    brand: { '@type': 'Organization', name: site.general.brand },
    additionalProperty: p.specs.map((s) => ({ '@type': 'PropertyValue', name: s.label, value: s.value })),
  };

  return (
    <PageTransition>
    <main className="pdp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([ld, trail]) }} />
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.href} className="crumbs__item">
              {i > 0 && <span aria-hidden="true">›</span>}
              <Link href={c.href} data-filter={c.href === catHref ? `cat:${p.category}` : undefined}>{c.name}</Link>
            </span>
          ))}
        </nav>

        <div className="pdp__top">
          <ProductPhoto slug={p.slug}>
            <figure className="pdp__img">
              {p.image && <Image src={p.image} alt={p.imageAlt} width={1200} height={1200} sizes="(max-width: 834px) 100vw, 540px" preload />}
            </figure>
          </ProductPhoto>
          <div className="pdp__body" data-dir={p.direction}>
            <p className="prod__tag">
              <span className="dir">{p.direction === 'export' ? 'Export' : 'Import'}</span>
              {p.category}
              {hs && <span className="pdp__hs">HS {hs}</span>}
            </p>
            <h1>{p.name}</h1>
            <p className="pdp__sum">{p.summary}</p>
            {/* coffee is exported under its trade name: one quiet line */}
            {p.direction === 'export' && /coffee/i.test(p.category) && (
              <TradeName label={site.coffee.tradeLabel} name={site.coffee.tradeName} className="trade trade--pdp" />
            )}
            {p.description && (
              <div className="pdp__desc">
                {p.description.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}
            <dl className="modal__specs">
              {p.specs.map((s, i) => (
                <div key={i}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            {copy.specNote && <p className="modal__note">{copy.specNote}</p>}
            <div className="modal__actions">
              <a className="btn btn--dark" href="#quote" data-intent={use} data-product={p.name}>{copy.quoteButton}</a>
              <a className="btn btn--line" href="#quote" data-intent="samples" data-product={p.name}>{copy.sampleButton}</a>
            </div>
          </div>
        </div>
      </div>

      <section className="section section--grey" id="quote">
        <div className="wrap contact">
          <div className="contact__info">
            <p className="label">{copy.pageLabel}</p>
            <h2>{p.name}</h2>
            <p className="intro">{copy.pageIntro}</p>
          </div>
          <QuoteForm types={site.contact.types} labels={site.contact} defaultUse={use} defaultProduct={p.name} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <header className="head">
              <p className="label">{copy.relatedLabel}</p>
              <h2>{copy.relatedHeading}</h2>
            </header>
            <div className="prods">
              {related.map((r) => (
                <Link key={r.id} className="prod" href={`/products/${r.slug}`} data-dir={r.direction}>
                  <ProductPhoto slug={r.slug}>
                    <div className="prod__img">
                      {r.image && <Image src={r.image} alt={r.imageAlt} width={600} height={450} sizes="(max-width: 600px) 50vw, 280px" />}
                    </div>
                  </ProductPhoto>
                  <p className="prod__tag">
                    <span className="dir">{r.direction === 'export' ? 'Export' : 'Import'}</span>
                    {r.category}
                  </p>
                  <h3>{r.name}</h3>
                  <p className="prod__sum">{r.summary}</p>
                  <span className="prod__more">{copy.detailsLabel}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
    </PageTransition>
  );
}
