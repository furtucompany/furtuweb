'use client';

import { useSyncExternalStore } from 'react';

// The current time in Ethiopia (EAT, UTC+3), so buyers abroad can see whether the office is open.
// Rendered only in the browser: the server snapshot is empty, then the clock appears and ticks.
const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' });
const now = () => fmt.format(Date.now());
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 10_000);
  return () => clearInterval(id);
};

export default function LocalTime() {
  const time = useSyncExternalStore(subscribe, now, () => '');
  return <time className="clock">{time || ' '}</time>;
}
