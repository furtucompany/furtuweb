import { DJIBOUTI, ETHIOPIA, MAP_H, MAP_W, NEIGHBOURS, PLACES, ROAD, SEA } from './route-map-data';

// The road to Djibouti as a map: coffee regions feed Melka Nono, the road runs on to the port
// and the sea lane leaves through the Gulf of Aden. The road draws itself as the map scrolls
// into view (scroll-driven CSS, see "Route map" in site.css) and a dot keeps travelling along it.
// Decorative: the stops list next to it carries the same information for screen readers.
// Place names come from the admin (coffee origins, route stops); a name is drawn only when the
// map knows where it is (PLACES in route-map-data.ts).

type Pt = [number, number];

const known = (name: string): Pt | undefined => {
  const key = Object.keys(PLACES).find((k) => name.toLowerCase().includes(k.toLowerCase()));
  return key ? PLACES[key] : undefined;
};

/** a gentle curve from a to b, bowed to one side */
function feeder([x1, y1]: Pt, [x2, y2]: Pt): string {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  return `M${x1} ${y1}Q${(mx - dy * 0.18).toFixed(1)} ${(my + dx * 0.18).toFixed(1)} ${x2} ${y2}`;
}

export default function RouteMap({ origins, start, port }: { origins: string[]; start: string; port: string }) {
  const hub = PLACES['Melka Nono'];
  const dock = PLACES['Djibouti'];
  const regions = origins.map((name) => ({ name, at: known(name) })).filter((o): o is { name: string; at: Pt } => !!o.at);

  return (
    <figure className="rmap" aria-hidden="true">
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice">
        <path className="rmap__near" d={NEIGHBOURS} />
        <path className="rmap__eth" d={ETHIOPIA} />
        <path className="rmap__dji" d={DJIBOUTI} />

        {regions.map((r) => (
          <path key={r.name} className="rmap__feed" d={feeder(r.at, hub)} pathLength={1} />
        ))}
        <path className="rmap__sea" d={SEA} />
        <path className="rmap__road" d={ROAD} pathLength={1} />
        <path id="rmap-path" className="rmap__ghost" d={ROAD + SEA.replace(/^M[^L]+/, '')} />

        {regions.map((r) => (
          <g key={r.name} className="rmap__place rmap__place--origin">
            <circle cx={r.at[0]} cy={r.at[1]} r={4} />
            <text x={r.at[0] - 9} y={r.at[1] + 4} textAnchor="end">{r.name}</text>
          </g>
        ))}
        <g className="rmap__place rmap__place--hub">
          <circle className="rmap__pulse" cx={hub[0]} cy={hub[1]} r={7} />
          <circle cx={hub[0]} cy={hub[1]} r={6} />
          <text x={hub[0] + 12} y={hub[1] + 18}>{start}</text>
        </g>
        <g className="rmap__place rmap__place--port">
          <circle className="rmap__pulse" cx={dock[0]} cy={dock[1]} r={7} />
          <circle cx={dock[0]} cy={dock[1]} r={6} />
          <text x={dock[0] - 4} y={dock[1] - 16} textAnchor="middle">{port}</text>
        </g>

        <circle className="rmap__mover" r={5}>
          <animateMotion dur="7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .25 1">
            <mpath href="#rmap-path" />
          </animateMotion>
        </circle>
      </svg>
    </figure>
  );
}
