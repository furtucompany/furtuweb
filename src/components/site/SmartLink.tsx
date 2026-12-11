import Link from 'next/link';
import { Fragment } from 'react';
import { resolveLink } from '@/content/links';

// Renders a link chosen in the admin ("#faq", "cat:Pulses", "intent:samples", a URL…).
// Pages on this site open with a client-side navigation (prefetched, animated); other
// addresses are plain links. When the target is switched off or empty, the text is kept
// but not linked (or dropped with hideEmpty).
export default function SmartLink({
  link,
  hidden,
  className,
  product,
  hideEmpty,
  children,
}: {
  link: string;
  hidden?: readonly string[];
  className?: string;
  product?: string;
  hideEmpty?: boolean;
  children: React.ReactNode;
}) {
  const props = resolveLink(link, hidden);
  if (!props) return hideEmpty ? null : <span className={className}>{children}</span>;
  if (props.href.startsWith('/') && !props.target) {
    return (
      <Link className={className} {...props} data-product={product}>
        {children}
      </Link>
    );
  }
  return (
    <a className={className} {...props} data-product={product}>
      {children}
    </a>
  );
}

/** Text with the line breaks an editor typed */
/** a big headline: the admin's line breaks kept, and a closing full stop picked out in the light brand green */
export function Display({ text }: { text: string }) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const stop = i === lines.length - 1 && /[.!?]$/.test(line);
    return (
      <span key={i} className="dline">
        {stop ? line.slice(0, -1) : line}
        {stop && <span className="dstop">{line.slice(-1)}</span>}
      </span>
    );
  });
}

export function Lines({ text }: { text: string }) {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}
