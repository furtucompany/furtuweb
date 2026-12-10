'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { SiteContent } from '@/content/defaults';
import { useBus } from './bus';
import Seg from './Seg';
import { Lines } from './SmartLink';

type Grade = { id: number; grade: string; type: string; bestFor: string };
type Tab = 'tea-export' | 'tea-import';
type Panel = SiteContent['tea']['exportPanel'];

export default function TeaTabs({
  content,
  teaExport,
  teaImport,
  asPage = false,
  top,
  more,
}: {
  content: SiteContent['tea'];
  teaExport: Grade[];
  teaImport: Grade[];
  /** on the Tea page the heading is the page's h1 */
  asPage?: boolean;
  top?: React.ReactNode;
  more?: React.ReactNode;
}) {
  const [tab, setTab] = useState<Tab>('tea-export');
  useBus('tea', (d) => setTab(d.tab));
  // /tea?tab=tea-import opens on that tab
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab');
    // the address is only known in the browser, so it is read once after hydration
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (t === 'tea-export' || t === 'tea-import') setTab(t);
  }, []);
  const H = asPage ? 'h1' : 'h2';

  const panel = (id: Tab, p: Panel, rows: Grade[], fade: boolean) => (
    <div className={`tpanel${fade ? ' fade' : ''}${tab === id ? ' is-active' : ''}`} id={id} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={tab !== id}>
      <figure className="tpanel__img">{p.image && <Image src={p.image} alt={p.alt} width={900} height={1035} sizes="(max-width: 834px) 100vw, 50vw" preload={asPage && id === 'tea-export'} />}</figure>
      <div className="tpanel__body">
        <h3>{p.title}</h3>
        {p.text && <p>{p.text}</p>}
        {rows.length > 0 && <GradeTable head={[p.col1, p.col2, p.col3]} rows={rows} />}
      </div>
    </div>
  );

  return (
    <>
      <header className={`head head--row${asPage ? ' head--page' : ' fade'}`}>
        <div>
          {top}
          {content.label && <p className="label">{content.label}</p>}
          <H>
            <Lines text={content.heading} />
          </H>
          {content.intro && <p className="intro">{content.intro}</p>}
          {more}
        </div>
        <Seg<Tab>
          dark
          label="Tea trade direction"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'tea-export', label: content.exportPanel.tab, id: 'tab-tea-export', controls: 'tea-export' },
            { value: 'tea-import', label: content.importPanel.tab, id: 'tab-tea-import', controls: 'tea-import' },
          ]}
        />
      </header>
      {panel('tea-export', content.exportPanel, teaExport, true)}
      {panel('tea-import', content.importPanel, teaImport, false)}
    </>
  );
}

function GradeTable({ head, rows }: { head: string[]; rows: Grade[] }) {
  return (
    <div className="gtable">
      <div className="gtable__row gtable__head">
        {head.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      {rows.map((r) => (
        <div className="gtable__row" key={r.id}>
          <span>{r.grade}</span>
          <span>{r.type}</span>
          <span>{r.bestFor}</span>
        </div>
      ))}
    </div>
  );
}
