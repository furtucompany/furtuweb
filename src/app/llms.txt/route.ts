import { connection } from 'next/server';
import { getContent, getProducts, getSettings, getSiteContent } from '@/lib/data';
import { isSectionOn } from '@/content/visibility';
import { phoneList, siteUrl, waDisplay, waLink } from '@/lib/utils';

// /llms.txt: a plain summary of the company for AI assistants and answer engines (llmstxt.org).
// Built from the same content the admin edits, so it stays in step with the website.
export async function GET() {
  await connection();
  const [c, settings, products, lists] = await Promise.all([getSiteContent(), getSettings(), getProducts(), getContent()]);
  const line = (s: string) => s.replace(/\s+/g, ' ').trim();
  const exp = products.filter((p) => p.direction === 'export');
  const imp = products.filter((p) => p.direction === 'import');
  const list = (ps: typeof products) => ps.map((p) => `- [${p.name}](${siteUrl(`/products/${p.slug}`)}): ${line(p.summary)}`).join('\n');
  const out = [
    `# ${c.general.brand}`,
    '',
    `> ${line(c.seo.description)}`,
    '',
    `${c.general.legalName} is an Ethiopian company${c.coffee.tradeName ? `; its green coffee is exported under the trade name ${c.coffee.tradeName}` : ''}. ` +
      'It sells Ethiopian Arabica green coffee to importers and roasters abroad in full-container lots, shipped through the port of Djibouti, and imports food staples for the Ethiopian market.',
    '',
    '## Contact',
    settings.email ? `- Email: ${settings.email}` : '',
    phoneList(settings.phone).length ? `- Phone: ${phoneList(settings.phone).join(', ')}` : '',
    settings.whatsapp ? `- WhatsApp: ${waDisplay(settings.whatsapp)} (${waLink(settings.whatsapp)})` : '',
    settings.address ? `- Address: ${line(settings.address)}` : '',
    `- Quote and sample requests: ${siteUrl('/contact')}`,
    '',
    exp.length ? `## Coffee export\n${list(exp)}` : '',
    lists.origins.length ? `\n### Origins\n${lists.origins.map((o) => `- ${o.name}: ${[o.process, o.altitude, o.grades].filter(Boolean).join(', ')}. ${line(o.profile)}`).join('\n')}` : '',
    imp.length ? `\n## Food import\n${list(imp)}` : '',
    '',
    '## Pages',
    // only pages that are switched on in the admin (a switched-off page returns 404)
    ...(
      [
        ['coffee', 'Coffee', 'origins, processing, grades and terms'],
        ['logistics', 'Export & shipping', 'from inquiry to shipment, documents'],
        ['quality', 'Quality & grading', 'how Ethiopian export coffee is graded'],
        ['faq', 'Buyer FAQ', 'samples, minimum order, payment, shipping'],
        ['company', 'Company', 'history and team'],
      ] as const
    )
      .filter(([k]) => isSectionOn(c, k))
      .map(([k, label, what]) => `- [${label}](${siteUrl(`/${k}`)}): ${what}`),
    '',
    lists.faqs.filter((f) => f.published).length
      ? `## Buyer FAQ\n${lists.faqs.filter((f) => f.published).map((f) => `- **${line(f.question)}** ${line(f.answer)}`).join('\n')}`
      : '',
  ]
    .filter((l, i, a) => !(l === '' && a[i - 1] === ''))
    .join('\n');
  return new Response(`${out.trim()}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
