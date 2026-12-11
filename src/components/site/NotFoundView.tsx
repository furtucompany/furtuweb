import Link from 'next/link';
import type { SiteContent } from '@/content/defaults';
import Logo, { BEAN, BEAN_LEFT, BEAN_RIGHT } from '../Logo';
import SmartLink, { Display } from './SmartLink';

// The 404 page, shared by the site's own not-found page and the app-wide one.
// Wording is edited in the admin: Website content → Page not found. The quick links follow the top menu.

// The logo's two-colour bean as the 0 of "404", with two orbits (in the text colour, set in site.css) that swing slowly.
// Each orbit's front half is cut through the bean (mask) and its back half is hidden behind it.
// The bean is drawn at 78% of its 100-unit grid, so its outline is the ellipse 23.4 × 31.2 leaning 24°.
const RINGS = [-14, 30];
const BOX = { x: -42, y: -33, w: 84, h: 66 };
function OrbitingEmblem() {
  const box = { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h };
  return (
    <svg className="lost__emblem" viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} aria-hidden="true" focusable="false">
      <defs>
        <mask id="lost-bean" maskUnits="userSpaceOnUse" {...box}>
          <path d={BEAN} transform="scale(0.78)" fill="#fff" fillRule="evenodd" />
          {RINGS.map((r, i) => (
            <g key={r} className={`lost__orb lost__orb--${i + 1}`}>
              <path d="M-40 0A40 11 0 0 0 40 0" transform={`rotate(${r})`} fill="none" stroke="#000" strokeWidth="1.6" />
            </g>
          ))}
        </mask>
        <mask id="lost-behind" maskUnits="userSpaceOnUse" {...box}>
          <rect {...box} fill="#fff" />
          <ellipse rx="23.4" ry="31.2" transform="rotate(24)" fill="#000" />
        </mask>
      </defs>
      <g mask="url(#lost-bean)">
        <g transform="scale(0.78)">
          <path d={BEAN_LEFT} style={{ fill: 'var(--ink, #f2eee6)' }} />
          <path d={BEAN_RIGHT} style={{ fill: 'var(--logo-right, #a0683d)' }} />
        </g>
      </g>
      <g mask="url(#lost-behind)" fill="none" stroke="currentColor" strokeWidth="1.6">
        {RINGS.map((r, i) => (
          <g key={r} className={`lost__orb lost__orb--${i + 1}`}>
            <ellipse rx="40" ry="11" transform={`rotate(${r})`} />
          </g>
        ))}
      </g>
    </svg>
  );
}

export default function NotFoundView({ site, hidden, withLogo = false }: { site: SiteContent; hidden: string[]; withLogo?: boolean }) {
  const { heading, text, buttons, linksTitle } = site.notFound;
  const links = site.navigation.items;
  return (
    <main className="lost">
      {withLogo && (
        <Link className="brand lost__brand" href="/" aria-label={`${site.general.brand}, home`}>
          <Logo style={site.general.logo} image={site.general.logoImage} name={site.general.brand} />
        </Link>
      )}
      <div className="lost__inner">
        <p className="lost__code">
          <span aria-hidden="true">4</span>
          <OrbitingEmblem />
          <span aria-hidden="true">4</span>
          <span className="lost__sr">Error 404</span>
        </p>
        <h1>
          <Display text={heading} />
        </h1>
        {text && <p className="lost__text">{text}</p>}
        {buttons.length > 0 && (
          <div className="lost__actions">
            {buttons.map((b, i) => (
              <SmartLink key={i} className={i === 0 ? 'btn btn--dark' : 'btn btn--line'} link={b.link} hidden={hidden} hideEmpty>
                {b.label}
              </SmartLink>
            ))}
          </div>
        )}
        {linksTitle && links.length > 0 && (
          <nav className="lost__links" aria-label={linksTitle}>
            <p>{linksTitle}</p>
            <div>
              {links.map((l, i) => (
                <SmartLink key={i} link={l.link} hidden={hidden} hideEmpty>
                  {l.label}
                </SmartLink>
              ))}
            </div>
          </nav>
        )}
      </div>
    </main>
  );
}
