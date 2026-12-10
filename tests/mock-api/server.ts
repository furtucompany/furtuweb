// A tiny stand-in for the Furtu API, so the browser tests run without the real backend.
// It answers the public endpoints the website uses with the starting content, validates the two
// forms the way the API does, and records what the website sent (GET /__mock/requests).
//   npx tsx tests/mock-api/server.ts            (port 4110, or MOCK_API_PORT)
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { BUILT_IN_ORDER } from '../../src/content/blocks';
import { defaults } from '../../src/content/defaults';
import { seedFaqs, seedOrigins, seedProducts, seedSettings, seedTeaGrades } from './fixtures';

const PORT = Number(process.env.MOCK_API_PORT || 4110);
const SECRET = process.env.REVALIDATE_SECRET || 'e2e-revalidate-secret';
const now = new Date('2026-12-01T00:00:00Z').toISOString();

const products = seedProducts.map((p, i) => ({ id: i + 1, description: '', ...p }));
const lists = {
  origins: seedOrigins.map((o, i) => ({ id: i + 1, sortOrder: i, ...o })),
  teaExport: seedTeaGrades.map((t, i) => ({ id: i + 1, sortOrder: i, ...t })).filter((t) => t.direction === 'export'),
  teaImport: seedTeaGrades.map((t, i) => ({ id: i + 1, sortOrder: i, ...t })).filter((t) => t.direction === 'import'),
  faqs: seedFaqs.map((f, i) => ({ id: i + 1, sortOrder: i, published: true, ...f })),
};
const site: Record<string, unknown> = { ...defaults, page: { order: [...BUILT_IN_ORDER], blocks: {} } };
const settings = { ...seedSettings, notifyEmail: '' };

const received: { path: string; body: unknown; auth?: string }[] = [];

function send(res: ServerResponse, status: number, body?: unknown) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

const isEmail = (v: unknown) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const invalid = (fields: Record<string, string>) => ({ error: { code: 'validation_failed', message: 'Please check the highlighted fields.', fields } });

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const path = url.pathname;
  if (req.method === 'OPTIONS') return send(res, 204);

  if (req.method === 'GET') {
    if (path === '/health') return send(res, 200, { status: 'ok' });
    if (path === '/v1/site') return send(res, 200, site);
    if (path === '/v1/products') return send(res, 200, products);
    if (path.startsWith('/v1/products/')) {
      const p = products.find((x) => x.slug === decodeURIComponent(path.slice(13)));
      return p ? send(res, 200, p) : send(res, 404, { error: { code: 'not_found', message: 'Not found' } });
    }
    if (path === '/v1/lists') return send(res, 200, lists);
    if (path === '/v1/settings') return send(res, 200, settings);
    if (path === '/v1/sitemap') return send(res, 200, { content: now, products: products.map((p) => ({ slug: p.slug, at: now })) });
    if (path === '/__mock/requests') return send(res, 200, received);
    return send(res, 404, { error: { code: 'not_found', message: 'Not found' } });
  }

  if (req.method === 'POST') {
    const body = await readBody(req);
    received.push({ path, body, auth: req.headers.authorization });
    if (path === '/v1/enquiries') {
      const thanks = { ok: true, message: defaults.contact.success || 'Thanks. We have your request.' };
      if (body.website) return send(res, 200, thanks);
      const fields: Record<string, string> = {};
      if (!defaults.contact.types.some((t) => t.label === body.intent)) fields.intent = 'Choose what you are interested in.';
      if (!String(body.name ?? '').trim()) fields.name = 'Please add your name.';
      if (!isEmail(body.email)) fields.email = 'Please enter a valid email.';
      if (Object.keys(fields).length) return send(res, 422, invalid(fields));
      return send(res, 201, thanks);
    }
    if (path === '/v1/subscribers') {
      if (!body.website && !isEmail(body.email)) return send(res, 422, { error: { code: 'validation_failed', message: 'Please enter a valid email.' } });
      return send(res, 201, { ok: true, message: 'Thanks, you are subscribed.' });
    }
    // test hook: change one field of a section, as saving in the admin would
    if (path === '/__mock/content') {
      const { section, key, value } = body as { section: string; key: string; value: unknown };
      site[section] = { ...(site[section] as object), [key]: value };
      return send(res, 200, { ok: true });
    }
    if (path === '/v1/reports') {
      if (body.source === 'server' && req.headers.authorization !== `Bearer ${SECRET}`) return send(res, 401, { error: { code: 'unauthorized', message: 'Unauthorized' } });
      return send(res, 204);
    }
  }
  send(res, 404, { error: { code: 'not_found', message: 'Not found' } });
}).listen(PORT, () => console.log(`mock Furtu API on http://localhost:${PORT}`));
