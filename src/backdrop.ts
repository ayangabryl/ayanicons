// Real glass on the web: under the icon, one layer per frosted pane blurs whatever is behind it, cut to that pane's
// shape. Each layer moves with its pane from the same class change, so the blur never trails the glass.
import { glassPanes, badgeOf, badgePath, BADGE, DURATION } from './render';
import type { RenderOptions } from './types';

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const PANE = 'position:absolute;inset:0;transform-origin:0 0;-webkit-backdrop-filter:blur(var(--ay-blur,7cqw)) saturate(1.7);backdrop-filter:blur(var(--ay-blur,7cqw)) saturate(1.7);-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat';
let n = 0;

/** The blur layer as markup, placed just before the icon's svg inside a positioned host. Empty when nothing is frosted. */
export function backdropHTML(name: string, o: RenderOptions = {}) {
  const panes = glassPanes(name, o);
  if (!panes.length) return '';
  const bd = badgeOf(o, 'glass', '');
  const cut = bd ? uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill-rule="evenodd" d="M0 0H48V48H0Z${badgePath(bd, BADGE.gap)}"/></svg>`) : '';
  const hole = bd ? `;-webkit-mask-image:${cut};mask-image:${cut};-webkit-mask-size:100% 100%;mask-size:100% 100%` : '';
  const cls = `ay-bd-${(o.id ?? `x${(++n).toString(36)}`).replace(/[^\w-]/g, '')}`;
  const motion = panes.map((p) => (p.frames
    ? `@keyframes ${cls}-${p.j}{${p.frames}}.${cls}:has(~svg:is(.ay-play,.ay-loop))>.b${p.j}{animation:${cls}-${p.j} ${DURATION}ms both}.${cls}:has(~svg.ay-loop)>.b${p.j}{animation-iteration-count:infinite}`
    : '')).join('');
  const css = `.${cls}{position:absolute;inset:0;pointer-events:none;container-type:size${hole}}.${cls}>span{${PANE}}${motion}@media (prefers-reduced-motion:reduce){.${cls}>span{animation:none!important}}`;
  return `<span class="ay-backdrop ${cls}" aria-hidden="true"><style>${css}</style>${panes.map((p) => {
    const m = uri(p.mask);
    return `<span class="b${p.j}" style='${p.rest ? `${p.rest};` : ''}-webkit-mask-image:${m};mask-image:${m}'></span>`;
  }).join('')}</span>`;
}
