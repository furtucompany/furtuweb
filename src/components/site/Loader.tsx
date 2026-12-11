import { BEAN_LEFT, BEAN_RIGHT, WORD } from '../Logo';

// The Furtu loader: on the first page of a visit, the logo (dark-background version) assembles on
// the page colour while the photo and fonts arrive: the two halves of the bean slide together
// along the crease, the wordmark is uncovered left to right and a thin line fills underneath.
// Everything is inline (markup, styles, script), so it paints with the first frame and costs no
// extra request. The page itself renders underneath as usual; the loader only covers it, never
// replaces it, and lets clicks through.
//   Shown: once per browser session (sessionStorage), only when JavaScript runs (the script below
//     switches it on), never to visitors who prefer reduced motion.
//   Hidden: as soon as the fonts are ready and the hero photo is decoded (but not before MIN, so the
//     animation reads), and in any case after CAP: the stylesheet fades it out by itself at CAP
//     even if the script fails afterwards.
// Decorative: aria-hidden, no text; screen readers go straight to the page.

const KEY = 'furtu-loader';
const MIN = 700; // ms
const CAP = 1800; // ms

// Runs before the loader is parsed, so a returning visitor never sees it flash.
const SCRIPT = `(function(){var d=document.documentElement,k='${KEY}';try{if(sessionStorage.getItem(k)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;sessionStorage.setItem(k,'1')}catch(e){return}
d.classList.add('ld-on');var t=Date.now(),off=function(){d.classList.add('ld-done')},hide=function(){setTimeout(off,Math.max(0,${MIN}-(Date.now()-t)))};setTimeout(off,${CAP});
var ready=function(){requestAnimationFrame(function(){var w=[document.fonts?document.fonts.ready:0],i=document.querySelector('#hero img');if(i&&i.decode)w.push(i.decode().catch(function(){}));Promise.all(w).then(hide,hide)})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready()})()`;

// Only transforms and opacity are animated, so the motion stays smooth while the page hydrates.
// The lockup is three stacked SVGs sharing Logo.tsx's viewBox (left half, right half, word).
const CSS = `
.ld{display:none}
.ld-on .ld{display:grid;place-items:center;position:fixed;inset:0;z-index:100;background:#0e0f0d;pointer-events:none;animation:ld-out .4s ease ${CAP}ms forwards}
/* a transition (not a second animation) starts from wherever the cap fade has got to, so an overlay
   that is already gone stays gone even if the script's timer fires late */
.ld-on.ld-done .ld{animation:none;opacity:0;visibility:hidden;transition:opacity .4s ease,visibility 0s linear .4s}
@keyframes ld-out{to{opacity:0;visibility:hidden}}
.ld__in{display:grid;justify-items:center;gap:clamp(22px,4vw,30px)}
.ld__lockup{position:relative;width:clamp(190px,40vw,280px);aspect-ratio:267/62}
.ld__lockup svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform-origin:9.7% 50%}
.ld__a{fill:#f2eee6;animation:ld-a .9s cubic-bezier(.16,1,.3,1) .05s both}
.ld__b{fill:#a0683d;animation:ld-b .9s cubic-bezier(.16,1,.3,1) .05s both}
@keyframes ld-a{from{opacity:0;transform:translate(-5.5%,-9%) rotate(-8deg)}}
@keyframes ld-b{from{opacity:0;transform:translate(5.5%,9%) rotate(8deg)}}
.ld__w path{fill:none;stroke:#f2eee6;stroke-width:10}
.ld__wipe{position:absolute;top:-10%;bottom:-10%;left:24%;width:100%;background:linear-gradient(90deg,rgba(14,15,13,0),#0e0f0d 8%);animation:ld-wipe .75s cubic-bezier(.65,0,.35,1) .3s both}
@keyframes ld-wipe{to{transform:translateX(100%)}}
.ld__bar{width:clamp(90px,16vw,120px);height:2px;border-radius:2px;background:rgba(242,238,230,.12);overflow:hidden}
.ld__bar i{display:block;height:100%;background:#7cc49a;transform-origin:left;animation:ld-bar ${CAP}ms cubic-bezier(.2,.7,.3,1) both}
@keyframes ld-bar{from{transform:scaleX(0)}to{transform:scaleX(.94)}}
@media (prefers-reduced-motion:reduce){.ld-on .ld{display:none}}
`;

const VB = '-86 -1.5 267 62';
const BEAN_AT = 'translate(-60 29.5) scale(0.8)';

export default function Loader() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="ld" aria-hidden="true">
        <div className="ld__in">
          <div className="ld__lockup">
            <svg className="ld__a" viewBox={VB} focusable="false">
              <path transform={BEAN_AT} d={BEAN_LEFT} />
            </svg>
            <svg className="ld__b" viewBox={VB} focusable="false">
              <path transform={BEAN_AT} d={BEAN_RIGHT} />
            </svg>
            <svg className="ld__w" viewBox={VB} focusable="false">
              <path d={WORD} />
            </svg>
            <i className="ld__wipe" />
          </div>
          <span className="ld__bar">
            <i />
          </span>
        </div>
      </div>
    </>
  );
}
