'use client';

import { useEffect, useState } from 'react';
import { WhatsAppIcon } from './icons';
import { visibleById } from './dom';

export default function WhatsAppButton({ href, label }: { href: string; label: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const hero = visibleById('hero');
      setOn(!hero || window.scrollY > hero.offsetHeight * 0.6);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <a className={`wa${on ? ' is-on' : ''}`} href={href} target="_blank" rel="noopener" aria-label={/whatsapp/i.test(label) ? label : `${label} (WhatsApp)`}>
      <WhatsAppIcon />
      <span>{label}</span>
    </a>
  );
}
