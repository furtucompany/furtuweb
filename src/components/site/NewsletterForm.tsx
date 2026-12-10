'use client';

import { useActionState, useEffect, useRef } from 'react';
import { subscribe, type FormState } from '@/lib/forms';

const initial: FormState = { ok: false, message: '' };

export default function NewsletterForm({ title, text, placeholder }: { title: string; text: string; placeholder: string }) {
  const [state, action, pending] = useActionState(subscribe, initial);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state.stamp, state.ok]);

  return (
    <form className="news" ref={form} action={action}>
      {title && <h4>{title}</h4>}
      {text && <p>{text}</p>}
      <div className="news__row">
        <input type="email" name="email" placeholder={placeholder} aria-label={placeholder || 'Email address'} required />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <button type="submit" aria-label="Subscribe" disabled={pending}>
          &#8594;
        </button>
      </div>
      <p className="news__note" role="status" aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}
