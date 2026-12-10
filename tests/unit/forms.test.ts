import { afterEach, describe, expect, it, vi } from 'vitest';
import { submitEnquiry, subscribe } from '@/lib/forms';

const initial = { ok: false, message: '' };
const reply = (status: number, body: unknown) => vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

afterEach(() => vi.unstubAllGlobals());

describe('public forms', () => {
  it('sends the quote form to the API as JSON with the spam-check fields', async () => {
    const fetch = reply(201, { ok: true, message: 'Thanks. We have your request.' });
    vi.stubGlobal('fetch', fetch);
    const fd = new FormData();
    for (const [k, v] of Object.entries({ intent: 'Request a quote', name: 'Abebe', email: 'a@example.com', website: '', started_at: '1700000000000' })) fd.set(k, v);
    const state = await submitEnquiry(initial, fd);
    expect(state).toMatchObject({ ok: true, message: 'Thanks. We have your request.' });
    expect(state.stamp).toBeTypeOf('number');
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('http://localhost:4100/v1/enquiries');
    expect(JSON.parse(init.body)).toEqual({
      intent: 'Request a quote', product: '', quantity: '', name: 'Abebe', company: '', email: 'a@example.com',
      phone: '', country: '', message: '', website: '', startedAt: 1700000000000,
    });
  });

  it('shows the API field errors', async () => {
    vi.stubGlobal('fetch', reply(422, { error: { code: 'validation_failed', message: 'Please check the highlighted fields.', fields: { email: 'Please enter a valid email.' } } }));
    const state = await submitEnquiry(initial, new FormData());
    expect(state).toEqual({ ok: false, message: 'Please check the highlighted fields.', errors: { email: 'Please enter a valid email.' } });
  });

  it('says so when the API cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const fd = new FormData();
    fd.set('email', 'x@example.com');
    const state = await subscribe(initial, fd);
    expect(state.ok).toBe(false);
    expect(state.message).toMatch(/connection/);
  });

  it('subscribes with the footer as the default source', async () => {
    const fetch = reply(201, { ok: true, message: 'Thanks, you are subscribed.' });
    vi.stubGlobal('fetch', fetch);
    const fd = new FormData();
    fd.set('email', ' reader@example.com ');
    expect((await subscribe(initial, fd)).ok).toBe(true);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ email: 'reader@example.com', source: 'footer', website: '' });
  });
});
