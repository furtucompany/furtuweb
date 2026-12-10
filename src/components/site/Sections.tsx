import { Fragment } from 'react';
import BlockView from './BlockView';
import { pageName } from '@/content/pages';
import { getContent, getProducts, getSettings, getSiteContent, hiddenAnchors } from '@/lib/data';
import Band from './sections/Band';
import Coffee from './sections/Coffee';
import Company from './sections/Company';
import Contact from './sections/Contact';
import Faq from './sections/Faq';
import Food from './sections/Food';
import Logistics from './sections/Logistics';
import Products from './sections/Products';
import Quality from './sections/Quality';
import Samples from './sections/Samples';
import Tea from './sections/Tea';
import Trade from './sections/Trade';
import type { Ctx, SectionProps } from './sections/shared';

// The sections of the website, shared by the home page (in the order set in the admin) and the
// section pages (/coffee, /tea…). Each built-in section is its own file in ./sections; sections
// added in the admin are drawn by BlockView. Every word and photo comes from the admin.

export type { Ctx };

const BUILT_IN: Record<string, (p: SectionProps) => React.ReactNode> = {
  trade: Trade,
  coffee: Coffee,
  band: Band,
  tea: Tea,
  food: Food,
  products: Products,
  logistics: Logistics,
  quality: Quality,
  samples: Samples,
  company: Company,
  faq: Faq,
  contact: Contact,
};

/** Renders the given sections in order: built-in ones by key, sections added in the admin by id */
export default async function Sections({ keys, mode, main }: { keys: string[]; mode: 'home' | 'page'; main?: string }) {
  const [products, content, settings, c] = await Promise.all([getProducts(), getContent(), getSettings(), getSiteContent()]);
  const counts: Record<string, number> = {
    '{products}': products.length,
    '{origins}': content.origins.length,
    '{teaGrades}': content.teaExport.flatMap((t) => t.grade.split(',')).length,
  };
  const props: SectionProps = {
    c,
    content,
    products,
    settings,
    hidden: hiddenAnchors(c),
    ctx: { mode, main, moreLabel: c.navigation.moreLabel, homeLabel: c.products.homeLabel, name: (k) => pageName(c, k) },
    stat: (v) => v.replace(/\{(products|origins|teaGrades)\}/g, (m) => String(counts[m])).replace(/ /g, '\u00a0'),
  };

  return keys.map((key) => {
    const block = c.page.blocks[key];
    const View = BUILT_IN[key];
    return <Fragment key={key}>{block ? block.visible && <BlockView b={block} hidden={props.hidden} /> : View && <View {...props} />}</Fragment>;
  });
}
