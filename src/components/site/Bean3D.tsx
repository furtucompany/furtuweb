import { BEAN } from '@/components/Logo';

// The bean mark in 3D: the official bean shape stacked into a solid slab (front and back in
// brand orange, the sides a deeper orange). In the hero it turns slowly on its own and tilts
// away as you scroll past; in the coffee story it turns with the scroll (see "3D bean" in
// site.css). Pure CSS 3D: no WebGL, no script. The shape is defined once per bean and reused by
// every layer; `uid` keeps the ids unique when two beans are on one page. Decorative.
const LAYERS = 36;

export default function Bean3D({ uid = 'hero', className = '' }: { uid?: string; className?: string }) {
  const shape = `bean3d-shape-${uid}`;
  const sheen = `bean3d-sheen-${uid}`;
  return (
    <div className={`bean3d${className ? ` ${className}` : ''}`} aria-hidden="true">
      <svg className="bean3d__defs" width="0" height="0" focusable="false">
        <defs>
          <path id={shape} d={BEAN} fillRule="evenodd" />
          <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffb85c" />
            <stop offset=".45" stopColor="#f7901e" />
            <stop offset="1" stopColor="#e07a0c" />
          </linearGradient>
        </defs>
      </svg>
      <div className="bean3d__tilt">
        <div className="bean3d__scroll">
          <div className="bean3d__spin">
            {Array.from({ length: LAYERS }, (_, i) => {
              const face = i === 0 || i === LAYERS - 1;
              return (
                <svg
                  key={i}
                  className="bean3d__layer"
                  viewBox="-33 -40 66 80"
                  style={{ '--z': i - (LAYERS - 1) / 2, ...(face ? { fill: `url(#${sheen})` } : {}) } as React.CSSProperties}
                >
                  <use href={`#${shape}`} />
                </svg>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
