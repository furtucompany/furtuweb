'use client';

import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { submitEnquiry, type FormState } from '@/lib/forms';
import { typeForUse, type EnquiryType } from '@/content/links';
import { useBus } from './bus';

const initial: FormState = { ok: false, message: '' };

type Labels = { button: string; productPlaceholder: string; quantityPlaceholder: string; form: Record<'intent' | 'product' | 'quantity' | 'name' | 'company' | 'email' | 'phone' | 'country' | 'message', string> };

export default function QuoteForm({
  types,
  labels,
  defaultUse,
  defaultProduct = '',
}: {
  /** enquiry types from the admin (Contact & quote form) */
  types: EnquiryType[];
  labels: Labels;
  defaultUse?: string;
  defaultProduct?: string;
}) {
  const defaultIntent = typeForUse(types, defaultUse)?.label ?? '';
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const [intent, setIntent] = useState(defaultIntent);
  const [product, setProduct] = useState(defaultProduct);
  const [flash, setFlash] = useState(0);
  const [seenStamp, setSeenStamp] = useState<number | undefined>();
  const form = useRef<HTMLFormElement>(null);
  const startedAt = useRef<HTMLInputElement>(null);

  // when the visitor started filling in the form (bots submit instantly)
  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, []);

  // links with data-intent (an enquiry use, e.g. "samples") prefill the form and flash it
  useBus('intent', (d) => {
    const match = types.find((t) => t.use === d.intent);
    if (match) setIntent(match.label);
    if (d.product) setProduct(d.product);
    setFlash((f) => f + 1);
  });

  // /contact?type=samples&product=Yirgacheffe arrives with the form already filled in
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const match = types.find((t) => t.use === sp.get('type'));
    const prod = sp.get('product');
    // the address is only known in the browser, so it is read once after hydration
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (match) setIntent(match.label);
     
    if (prod) setProduct(prod.slice(0, 120));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // clear the form after a successful send
  if (state.ok && state.stamp && state.stamp !== seenStamp) {
    setSeenStamp(state.stamp);
    setProduct(defaultProduct);
    setIntent(defaultIntent);
  }
  useEffect(() => {
    if (!state.ok || !state.stamp) return;
    form.current?.reset();
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, [state.ok, state.stamp]);

  const err = (k: string) => state.errors?.[k];
  const field = (k: string) => `f${k === 'intent' || k === 'message' ? ' f--full' : ''}${err(k) ? ' is-invalid' : ''}`;

  return (
    <form
      ref={form}
      className={`form fade${flash ? ' is-flash' : ''}`}
      action={action}
      noValidate
      onAnimationEnd={() => setFlash(0)}
      // submit manually so a validation error doesn't wipe what the visitor typed
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <label className={field('intent')}>
        <span>{labels.form.intent}</span>
        <select name="intent" value={intent} onChange={(e) => setIntent(e.target.value)}>
          {types.map((t) => (
            <option key={t.label}>{t.label}</option>
          ))}
        </select>
      </label>
      <label className={field('product')}>
        <span>{labels.form.product}</span>
        <input name="product" placeholder={labels.productPlaceholder} value={product} onChange={(e) => setProduct(e.target.value)} />
      </label>
      <label className={field('quantity')}>
        <span>{labels.form.quantity}</span>
        <input name="quantity" placeholder={labels.quantityPlaceholder} />
      </label>
      <label className={field('name')}>
        <span>{labels.form.name}</span>
        <input name="name" autoComplete="name" required aria-invalid={!!err('name')} />
      </label>
      <label className={field('company')}>
        <span>{labels.form.company}</span>
        <input name="company" autoComplete="organization" />
      </label>
      <label className={field('email')}>
        <span>{labels.form.email}</span>
        <input name="email" type="email" autoComplete="email" required aria-invalid={!!err('email')} />
      </label>
      <label className={field('phone')}>
        <span>{labels.form.phone}</span>
        <input name="phone" type="tel" autoComplete="tel" />
      </label>
      <label className={field('country')}>
        <span>{labels.form.country}</span>
        <input name="country" autoComplete="country-name" />
      </label>
      <label className={field('message')}>
        <span>{labels.form.message}</span>
        <textarea name="message" rows={4} />
      </label>
      {/* spam traps */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      {/* not React-managed (no defaultValue): a re-render would wipe the time set below */}
      <input type="hidden" name="started_at" ref={startedAt} />
      <div className="f--full form__foot">
        <button className="btn btn--dark" type="submit" disabled={pending}>
          {pending ? 'Sending…' : labels.button}
        </button>
        <p className={`form__note${state.ok ? ' ok' : ''}`} role="status" aria-live="polite">
          {state.message}
        </p>
      </div>
    </form>
  );
}
