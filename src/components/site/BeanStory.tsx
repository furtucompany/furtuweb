import CoffeeSack from './CoffeeSack';

// The coffee story: a scroll-pinned scene. A 3D jute coffee sack with the logo on it (CoffeeSack)
// stands on a turning floor in the middle of the screen while you scroll through the origins,
// swaying from side to side and turnable by dragging; the card beside it changes and a segment of
// the floor ring lights up for each origin. Everything is scroll-driven CSS (see
// "Coffee story" in site.css); browsers without scroll timelines, and visitors who prefer less
// motion, do not get the story at all, because the origins table below holds the same facts.
// For the same reason it is hidden from screen readers.

type Origin = { id: number; name: string; process: string; altitude: string; grades: string; profile: string };
type Labels = { origin: string; process: string; altitude: string; grades: string; profile: string };

const TWO = (n: number) => String(n).padStart(2, '0');
const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
/** how far (in steps) a card change reaches either side of the line between two origins */
const SEAM = 0.1;

/** keyframes for the bean: it sways one way during an origin and back during the next */
function swayKeyframes(n: number): string {
  const stops: string[] = [];
  for (let i = 0; i <= n; i++) {
    const right = i % 2 === 1;
    stops.push(`${pct(i / n)} { transform: rotateY(${right ? 30 : -30}deg) rotateX(${right ? -4 : 6}deg); animation-timing-function: ease-in-out; }`);
  }
  return `@keyframes story-turn { ${stops.join(' ')} }`;
}

/** the turning floor: a pool of light and a ring of segments, one per origin, lit as you pass them */
function Floor({ n }: { n: number }) {
  const th = 360 / n, r = 104, gap = Math.min(4, th / 6);
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  };
  const arc = (k: number) => {
    const c = 90 + k * th;
    return `M${pt(c - th / 2 + gap)}A${r} ${r} 0 0 1 ${pt(c + th / 2 - gap)}`;
  };
  return (
    <div className="story__floor">
      <svg
        className="story__gyre"
        viewBox="-120 -120 240 240"
        style={{ '--g0': `${th / 2}deg`, '--g1': `${-(n - 0.5) * th}deg` } as React.CSSProperties}
      >
        <defs>
          <radialGradient id="story-pool">
            {/* warm brown light in the middle, fading out through a hint of the brand green */}
            <stop offset="0" stopColor="#a0683d" stopOpacity=".5" />
            <stop offset=".55" stopColor="#2f6b45" stopOpacity=".18" />
            <stop offset="1" stopColor="#0c4a27" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="74" fill="url(#story-pool)" />
        <circle className="story__ring" r="62" />
        <circle className="story__ring story__ring--ticks" r="84" />
        <circle className="story__ring" r="116" />
        {Array.from({ length: n }, (_, k) => (
          <g key={k}>
            <path className="story__arc" d={arc(k)} />
            <path
              className="story__arc story__arc--fill"
              d={arc(k)}
              pathLength={1}
              style={{ animationRange: `contain ${pct(k / n)} contain ${pct((k + 1) / n)}` } as React.CSSProperties}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function BeanStory({ origins, labels, trade = '' }: { origins: Origin[]; labels: Labels; trade?: string }) {
  const n = origins.length;
  if (n < 2) return null;
  const range = (i: number) => `contain ${pct(i / n)} contain ${pct((i + 1) / n)}`;
  // an origin's own slice plus SEAM either side: the old card leaves in the first half of the
  // seam and the new one arrives in the second half (see the story-step keyframes)
  const wide = (i: number) => `contain ${pct((i - SEAM) / n)} contain ${pct((i + 1 + SEAM) / n)}`;
  const cls = (i: number) => `story__step${i === 0 ? ' story__step--first' : ''}${i === n - 1 ? ' story__step--last' : ''}`;
  return (
    <div className="story" style={{ '--n': n } as React.CSSProperties} aria-hidden="true">
      <style>{swayKeyframes(n)}</style>
      <div className="story__stage">
        <div className="story__visual">
          <Floor n={n} />
          <div className="story__bean">
            <CoffeeSack origins={origins.map((o) => o.name)} originLabel={labels.origin} trade={trade} />
          </div>
        </div>
        <ol className="story__steps">
          {origins.map((o, i) => (
            <li key={o.id} className={cls(i)} style={{ animationRange: wide(i) } as React.CSSProperties}>
              <p className="story__count">
                {TWO(i + 1)} <span>/ {TWO(n)}</span>
              </p>
              <p className="story__name">{o.name}</p>
              <dl className="story__facts">
                {([['process', o.process], ['altitude', o.altitude], ['grades', o.grades], ['profile', o.profile]] as const).map(
                  ([k, v]) =>
                    v && (
                      <div key={k}>
                        <dt>{labels[k]}</dt>
                        <dd>{v}</dd>
                      </div>
                    ),
                )}
              </dl>
            </li>
          ))}
        </ol>
        <div className="story__bar">
          {origins.map((o, i) => (
            <i key={o.id} style={{ animationRange: range(i) } as React.CSSProperties} />
          ))}
        </div>
      </div>
    </div>
  );
}
