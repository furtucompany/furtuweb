// The two public forms post straight from the browser to the Furtu API, which validates them,
// applies rate limits and spam checks, saves them and emails the trade team.
import { publicApiUrl } from '@/lib/env';

export type FormState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<string, string>>;
  // changes on every successful submit so the form can reset itself
  stamp?: number;
};

type ApiError = { error?: { message?: string; fields?: Record<string, string> } };

const OFFLINE = 'We could not send this. Check your connection and try again, or email us directly.';

const field = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === 'string' ? v : '';
};

async function post(path: string, body: Record<string, unknown>): Promise<FormState> {
  let res: Response;
  try {
    res = await fetch(`${publicApiUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return { ok: false, message: OFFLINE };
  }
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string } & ApiError;
  if (res.ok) return { ok: true, message: data.message || 'Thanks.', stamp: Date.now() };
  return { ok: false, message: data.error?.message || OFFLINE, errors: data.error?.fields };
}

const ENQUIRY_FIELDS = ['intent', 'product', 'quantity', 'name', 'company', 'email', 'phone', 'country', 'message'] as const;

export async function submitEnquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  const body: Record<string, unknown> = Object.fromEntries(ENQUIRY_FIELDS.map((k) => [k, field(fd, k)]));
  // spam traps: a hidden field humans never fill, and when the visitor started typing
  body.website = field(fd, 'website');
  body.startedAt = Number(field(fd, 'started_at')) || 0;
  return post('/v1/enquiries', body);
}

export async function subscribe(_prev: FormState, fd: FormData): Promise<FormState> {
  return post('/v1/subscribers', { email: field(fd, 'email').trim(), source: field(fd, 'source') || 'footer', website: field(fd, 'website') });
}
