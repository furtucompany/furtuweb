import { expect, test } from '@playwright/test';

const PAGES = ['/', '/coffee', '/food', '/products', '/logistics', '/quality', '/company', '/faq', '/contact'];

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} has one h1, its own title, a canonical URL and valid structured data`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/\S/);
      const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
      expect(new URL(canonical!).pathname).toBe(path);
      expect(await page.locator('meta[name=description]').getAttribute('content')).toBeTruthy();
      for (const ld of await page.locator('script[type="application/ld+json"]').allTextContents()) expect(() => JSON.parse(ld)).not.toThrow();
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }
});

test('the menu opens pages without reloading, and pages animate in', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));
  if (isMobile) {
    await page.getByRole('button', { name: /menu/i }).click();
    await page.locator('.sheet nav a[href="/coffee"]').click();
  } else {
    await page.locator('.nav__links a[href="/coffee"]').click();
  }
  await expect(page).toHaveURL(/\/coffee$/);
  // Next.js keeps the previous page in the document, hidden, so Back is instant
  await expect(page.locator('h1:visible')).toHaveCount(1);
  expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1); // same document: client-side navigation
  await page.locator('.crumbs a', { hasText: /home/i }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('a category link opens the catalog already filtered', async ({ page }) => {
  await page.goto('/products?cat=Coffee');
  await expect(page.locator('.chips [aria-pressed=true]')).toHaveText('Coffee');
  await expect(page.locator('.chips [aria-pressed=true]')).toBeVisible();
  await expect(page.locator('.prod:visible')).not.toHaveCount(0);
  for (const tag of await page.locator('.prod:visible .prod__tag').allTextContents()) expect(tag).toContain('Coffee');
});

test('the tea page is switched off: 404 and out of the sitemap', async ({ page, request }) => {
  const res = await page.goto('/tea');
  expect(res?.status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/tea</loc>');
});

test('an enquiry link fills in the form', async ({ page }) => {
  await page.goto('/contact?type=samples&product=Limu%2C%20washed');
  await expect(page.locator('select[name=intent]')).toHaveValue(/sample/i);
  await expect(page.locator('input[name=product]')).toHaveValue('Limu, washed');
});

test('the quote form validates, then sends', async ({ page, request }) => {
  await page.goto('/contact');
  const form = page.locator('form.form');
  await form.getByRole('button', { name: /send|request|submit/i }).click();
  await expect(page.locator('.form__note')).toContainText(/check/i);
  await form.locator('input[name=name]').fill('Test Buyer');
  await form.locator('input[name=email]').fill('buyer@example.com');
  await form.locator('input[name=company]').fill('Example GmbH');
  await page.waitForTimeout(2600); // the form ignores submissions faster than a human could type
  await form.getByRole('button', { name: /send|request|submit/i }).click();
  await expect(page.locator('.form__note.ok')).toBeVisible();
  // the API received the enquiry with the spam-check fields
  const sent = (await (await request.get('http://localhost:4110/__mock/requests')).json()) as { path: string; body: Record<string, unknown> }[];
  const enquiry = sent.reverse().find((r) => r.path === '/v1/enquiries' && r.body.name === 'Test Buyer');
  expect(enquiry?.body).toMatchObject({ email: 'buyer@example.com', company: 'Example GmbH', website: '' });
  expect(Number(enquiry?.body.startedAt)).toBeGreaterThan(0);
});

test('scroll animations end with everything visible', async ({ page }) => {
  await page.goto('/');
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(1600);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('.fade, .stagger > *')].filter((e) => Number(getComputedStyle(e).opacity) < 0.99).length);
  expect(hidden).toBe(0);
});

test('search engines get a sitemap, robots rules and security headers', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const p of PAGES.slice(1)) expect(sitemap).toContain(`${p}</loc>`);
  expect(sitemap).toContain('/products/');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Disallow: \/admin/);
  const res = await request.get('/');
  const h = res.headers();
  expect(h['content-security-policy']).toContain("frame-ancestors 'self'");
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['x-powered-by']).toBeUndefined();
});

test('unknown addresses get the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
});

test('health check answers', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ status: 'ok' });
});

test('the newsletter form subscribes through the API', async ({ page, request }) => {
  await page.goto('/');
  const form = page.locator('form.news');
  await form.locator('input[name=email]').fill('reader@example.com');
  await form.getByRole('button', { name: /subscribe/i }).click();
  await expect(form.locator('.news__note')).toHaveText(/subscribed/i);
  const sent = (await (await request.get('http://localhost:4110/__mock/requests')).json()) as { path: string; body: { email?: string } }[];
  expect(sent.some((r) => r.path === '/v1/subscribers' && r.body.email === 'reader@example.com')).toBe(true);
});

test('the cache refresh endpoint needs the shared secret', async ({ request }) => {
  expect((await request.post('/api/revalidate', { data: { tags: ['content'] } })).status()).toBe(401);
  const bad = await request.post('/api/revalidate', { data: { tags: ['nope'] }, headers: { authorization: 'Bearer e2e-revalidate-secret' } });
  expect(bad.status()).toBe(400);
  const ok = await request.post('/api/revalidate', { data: { tags: ['content', 'products'] }, headers: { authorization: 'Bearer e2e-revalidate-secret' } });
  expect(await ok.json()).toEqual({ revalidated: ['content', 'products'] });
});

test('a change saved in the admin shows once the API refreshes the cache', async ({ page, request }) => {
  const heading = `Fresh from the API ${Date.now()}`;
  await page.goto('/'); // rendered and cached
  await request.post('http://localhost:4110/__mock/content', { data: { section: 'hero', key: 'heading', value: heading } });
  await page.goto('/');
  await expect(page.locator('h1')).not.toContainText(heading); // still served from the cache
  const ok = await request.post('/api/revalidate', { data: { tags: ['content'] }, headers: { authorization: 'Bearer e2e-revalidate-secret' } });
  expect(ok.status()).toBe(200);
  await page.goto('/');
  await expect(page.locator('h1')).toContainText(heading);
});
