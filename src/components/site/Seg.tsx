'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

type Option<V extends string> = { value: V; label: string; id?: string; controls?: string };

// Apple-style segmented control with a sliding pill; behaves as a tab list.
export default function Seg<V extends string>({
  options,
  value,
  onChange,
  label,
  dark,
}: {
  options: Option<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  dark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  const place = useCallback(() => {
    const on = ref.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!on || !pill.current) return;
    pill.current.style.width = `${on.offsetWidth}px`;
    pill.current.style.transform = `translateX(${on.offsetLeft - 3}px)`;
  }, []);

  useLayoutEffect(place, [value, place]);
  useEffect(() => {
    const ro = new ResizeObserver(place);
    if (ref.current) ro.observe(ref.current);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [place]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = options.findIndex((o) => o.value === value);
    const next = options[(i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length];
    onChange(next.value);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus());
  };

  return (
    <div ref={ref} className={`seg${dark ? ' seg--dark' : ''}`} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      <span ref={pill} className="seg__pill" aria-hidden="true" />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          id={o.id}
          aria-controls={o.controls}
          aria-selected={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
