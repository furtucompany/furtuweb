import './site.css';
import Footer from '@/components/site/Footer';
import Loader from '@/components/site/Loader';
import SiteEffects from '@/components/site/SiteEffects';
import SiteNav from '@/components/site/SiteNav';
import { REVEAL_SCRIPT } from '@/components/site/reveal-script';
import WhatsAppButton from '@/components/site/WhatsAppButton';
import { cacheLife } from 'next/cache';
import { getContent, getProducts, getSettings, getSiteContent, hiddenAnchors } from '@/lib/data';
import { waLink } from '@/lib/utils';

async function currentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, content, site, products, year] = await Promise.all([getSettings(), getContent(), getSiteContent(), getProducts(), currentYear()]);
  const hidden = hiddenAnchors(site);
  const has = (o: { process: string }, p: string) => o.process.toLowerCase().includes(p);
  // the menu lists follow the catalog: add a product category and it appears here
  const cats = (dir: string, skip: string[]) => [...new Set(products.filter((p) => p.direction === dir && !skip.includes(p.category)).map((p) => p.category))].slice(0, 7);
  return (
    <>
      {/* hide scroll-fade content only when JavaScript is running */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      {/* the branded loading screen, first page of a visit only (see Loader.tsx) */}
      <Loader />
      <SiteNav
        brand={site.general.brand}
        logo={{ style: site.general.logo, image: site.general.logoImage }}
        labels={site.navigation}
        hidden={hidden}
        washed={content.origins.filter((o) => has(o, 'washed')).map((o) => o.name)}
        natural={content.origins.filter((o) => has(o, 'natural')).map((o) => o.name)}
        teaExport={content.teaExport.slice(0, 7).map((t) => t.grade)}
        teaImport={content.teaImport.slice(0, 7).map((t) => t.grade)}
        exportCats={cats('export', ['Coffee', 'Tea'])}
        importCats={cats('import', ['Tea'])}
      />
      {children}
      <Footer content={site} settings={settings} year={year} hidden={hidden} />
      {/* scroll reveal: starts while the page loads, without waiting for hydration */}
      <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
      {settings.whatsapp && <WhatsAppButton href={waLink(settings.whatsapp)} label={site.contact.whatsappLabel} />}
      <SiteEffects />
    </>
  );
}
