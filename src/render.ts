import { GLYPHS, FRAMES, COLORS } from './glyphs';
import { FIT } from './fit';
import { GROUPS } from './groups';
import type { Item, Part, Pose, Pt, IconVariant, RenderOptions, Ease, Badge } from './types';
import type { IconName } from './names';
import { offsetPoly, bbox, parsePath, samplePath, insetSampled, band } from './geom';
export { offsetPoly, bbox, parsePath, samplePath };

export const VARIANTS: IconVariant[] = ['outline', 'solid', 'duotone', 'glass'];
export const DURATION = Math.round((FRAMES / 60) * 1000);
/** Easing curves, shared by the CSS and the Lottie export. */
export const EASES: Record<Ease, [number, number, number, number]> = {
  std: [0.6, 0, 0.22, 1], out: [0.22, 1, 0.36, 1], in: [0.55, 0, 0.8, 0.3], inOut: [0.65, 0, 0.35, 1], back: [0.34, 1.5, 0.64, 1], linear: [0, 0, 1, 1],
};
export const EASE = EASES.std;
const GAP = 2;

const f = (v: number) => String(Math.round(v * 1000) / 1000);
const pts = (p: Pt[]) => p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');

// ---------- geometry ----------
export const anchorOf = (s: Item): Pt => {
  if (s.pivot) return s.pivot;
  if (s.origin === 'bottom' && s.type === 'rect') return [s.x + s.w / 2, s.y + s.h];
  if (s.cx !== undefined && s.cy !== undefined) return [s.cx, s.cy];
  if (s.type === 'rect') return [s.x + s.w / 2, s.y + s.h / 2];
  if (s.type === 'circle' || s.type === 'heart') return [s.cx, s.cy];
  const all = s.type === 'group' ? s.parts.flatMap(corners) : corners(s as Part);
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};
function corners(p: Part): Pt[] {
  if (p.type === 'rect') return [[p.x, p.y], [p.x + p.w, p.y + p.h]];
  if (p.type === 'circle') return [[p.cx - p.r, p.cy - p.r], [p.cx + p.r, p.cy + p.r]];
  if (p.type === 'heart') return [[p.cx - p.size / 2, p.cy - p.size / 2], [p.cx + p.size / 2, p.cy + p.size / 2]];
  if (p.type === 'path' || p.type === 'curve') return bbox(p.d);
  return p.pts;
}

/** A rounded heart as cubic segments: vertices with in and out handles. */
export function heart(cx: number, cy: number, size: number) {
  const u = size / 10;
  const v: Pt[] = [[0, 3.6], [-5, -1], [-2.6, -4.2], [0, -2.2], [2.6, -4.2], [5, -1]];
  const i: Pt[] = [[2.2, 1.4], [0, 2.4], [-1.6, 0], [-1, -1.2], [-1.4, 0], [0, -1.8]];
  const o: Pt[] = [[-2.2, 1.4], [0, -1.8], [1.4, 0], [1, -1.2], [1.6, 0], [0, 2.4]];
  const sc = (a: Pt[]): Pt[] => a.map(([x, y]) => [x * u, y * u]);
  return { v: sc(v).map(([x, y]) => [x + cx, y + cy] as Pt), i: sc(i), o: sc(o) };
}
const heartD = (cx: number, cy: number, size: number) => {
  const h = heart(cx, cy, size);
  let d = `M${f(h.v[0][0])} ${f(h.v[0][1])}`;
  for (let n = 0; n < h.v.length; n++) {
    const a = h.v[n], b = h.v[(n + 1) % h.v.length], ao = h.o[n], bi = h.i[(n + 1) % h.v.length];
    d += `C${f(a[0] + ao[0])} ${f(a[1] + ao[1])} ${f(b[0] + bi[0])} ${f(b[1] + bi[1])} ${f(b[0])} ${f(b[1])}`;
  }
  return d + 'Z';
};

/** The same part pulled in by h on every side. */
export function inset(p: Part, h: number): Part {
  if (h <= 0) return p;
  if (p.type === 'rect') return { ...p, x: p.x + h, y: p.y + h, w: Math.max(0.5, p.w - 2 * h), h: Math.max(0.5, p.h - 2 * h), r: Math.max(0, p.r - h) };
  if (p.type === 'circle') return { ...p, r: Math.max(0.5, p.r - h) };
  if (p.type === 'poly') return { ...p, pts: offsetPoly(p.pts, -h) };
  if (p.type === 'path' || p.type === 'heart') {
    const d = p.type === 'path' ? p.d : heartD(p.cx, p.cy, p.size);
    return { type: 'poly', pts: insetSampled(samplePath(d)[0], h), round: 0 };
  }
  return p;
}
/** How much every closed shape's corners are softened, on the 48 grid; curved shapes get a lighter touch. */
const SOFT = 1.6, PATH_SOFT = 0.8, INNER = 0.8;
/**
 * Glass, on the 48 grid: flat frosted glass in the icon's own colour, with crisp details. Nothing is raised: no drop
 * shadow, sheen, glow or rim. Solid pieces sit behind the frost and show softened through it. On the web a real blur of
 * the background sits under each pane.
 */
export const GLASS = {
  /** The frost: the colour lifted toward white, [top left, bottom right], and its opacity [top left, bottom right]. */
  frost: [0.74, 0.6] as [number, number],
  body: [0.96, 0.98] as [number, number],
  /** The frost over a real blur layer: a little clearer, so the blurred background tints it without dulling it on dark. */
  clear: [0.9, 0.94] as [number, number],
  /** The coloured pieces behind, seen softened through the frost. */
  through: 0.85,
};
/** The set's line weight on the 48 grid. */
export const WEIGHT = 3.4;
/**
 * The filled area every style shares: a core shape drawn filled and stroked out by `grow` (plus its own rounding), so
 * straight edges stay put and corners soften. Solid and color fill it; outline and duotone draw a band along its
 * inside edge; the gaps between pieces are cut from it.
 */
const pull = (pts: Pt[], d: number) => (pts.length > 16 ? insetSampled(pts, d) : offsetPoly(pts, -d));
/** Corner softening for a polygon: enough that its outline keeps a round inside corner, unless the shape asks for less. */
const softOf = (q: Part & { type: 'poly' }, c: number, w: number, unit: number) => q.soft !== undefined ? q.soft * unit : Math.max(c, w + INNER * unit - (q.round ?? 0));
function silhouette(q: Part, c: number, w: number, unit: number): { part: Part; grow: number } {
  if (q.type === 'rect') return { part: { ...q, r: Math.max(q.r, Math.min(w + INNER * unit, q.w / 2, q.h / 2)) }, grow: 0 };
  if (q.type === 'poly') { const s = softOf(q, c, w, unit); return { part: { ...q, pts: pull(q.pts, s) }, grow: s }; }
  if (q.type === 'path' || q.type === 'heart') return { part: q, grow: PATH_SOFT * unit };
  return { part: q, grow: 0 };
}
/** The silhouette pulled in by w: what an outline of weight w leaves open. */
function interiorOf(q: Part, w: number, c: number, unit: number): Part | null {
  if (q.type === 'rect') {
    if (q.w - 2 * w < unit || q.h - 2 * w < unit) return null;
    const r = Math.max(q.r, Math.min(w + INNER * unit, q.w / 2, q.h / 2));
    return { ...q, x: q.x + w, y: q.y + w, w: q.w - 2 * w, h: q.h - 2 * w, r: Math.max(0, r - w) };
  }
  if (q.type === 'circle') return q.r - w < unit * 0.6 ? null : { ...q, r: q.r - w };
  if (q.type === 'poly') {
    const s = softOf(q, c, w, unit), e = (q.round ?? 0) + s, ri = INNER * unit * 0.75;
    return e - w >= ri ? { ...q, pts: pull(q.pts, s), round: e - w } : { ...q, pts: pull(q.pts, w - (q.round ?? 0) + ri), round: ri };
  }
  return inset(q, w - PATH_SOFT * unit);
}
/** Dash and gap scaled so a closed ghost's dashes fit a whole number of times. */
function fitDash(q: Part, on: number, off: number): [number, number] {
  const P = q.type === 'circle' ? 2 * Math.PI * q.r : q.type === 'rect' ? 2 * (q.w + q.h) - (8 - 2 * Math.PI) * Math.min(q.r, q.w / 2, q.h / 2) : 0;
  if (!P) return [on, off];
  const n = Math.max(3, Math.round(P / (on + off))), k = P / (n * (on + off));
  return [on * k, off * k];
}
const isDot = (q: Part) => q.type === 'line' && q.pts.length === 2 && Math.hypot(q.pts[1][0] - q.pts[0][0], q.pts[1][1] - q.pts[0][1]) < 0.1;

const shape = (p: Part, a: string) => {
  switch (p.type) {
    case 'rect': return `<rect x="${f(p.x)}" y="${f(p.y)}" width="${f(p.w)}" height="${f(p.h)}" rx="${f(p.r)}"${a}/>`;
    case 'circle': return `<circle cx="${f(p.cx)}" cy="${f(p.cy)}" r="${f(p.r)}"${a}/>`;
    case 'poly': return `<path d="M${pts(p.pts)}Z"${a}/>`;
    case 'line': return `<path d="M${pts(p.pts)}"${a}/>`;
    case 'heart': return `<path d="${heartD(p.cx, p.cy, p.size)}"${a}/>`;
    case 'path': {
      const el = `<path d="${p.d}"${p.fillRule ? ` fill-rule="${p.fillRule}"` : ''}${a}/>`;
      return p.scale && p.c ? `<g transform="translate(${f(p.c[0])} ${f(p.c[1])}) scale(${f(p.scale)}) translate(${f(-p.c[0])} ${f(-p.c[1])})">${el}</g>` : el;
    }
    case 'curve': return `<path d="${p.d}"${a}/>`;
  }
};
const ROUND = ' stroke-linecap="round" stroke-linejoin="round"';
export const isLine = (p: Part) => p.type === 'line' || p.type === 'curve';
export const roundOf = (p: Part) => (p.type === 'poly' ? p.round ?? 0 : 0);

/** Filled, grown by `grow` with round corners. Lines stay lines. */
const fill = (p: Part, col: string, grow = 0) =>
  isLine(p) ? shape(p, ` fill="none" stroke="${col}" stroke-width="${f(p.w)}"${ROUND}`)
    : roundOf(p) + grow ? shape(p, ` fill="${col}" stroke="${col}" stroke-width="${f((roundOf(p) + grow) * 2)}"${ROUND}`)
    : shape(p, ` fill="${col}"`);
/** Black, grown by d: what a shape cuts out of the shapes behind it. */
const cut = (p: Part, d: number) =>
  isLine(p) ? shape(p, ` fill="none" stroke="#000" stroke-width="${f(p.w + 2 * d)}"${ROUND}`)
    : roundOf(p) || d ? shape(p, ` fill="#000" stroke="#000" stroke-width="${f(2 * (roundOf(p) + d))}"${ROUND}`)
    : shape(p, ` fill="#000"`);
const dashed = (p: Part, col: string, w = 2, [on, off]: [number, number] = [3.4, 3.2]) => shape(p, ` fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-dasharray="${f(on)} ${f(off)}"${ROUND}`);

// ---------- motion ----------
const poseAt = (v: Pose) => ({ dx: v.dx ?? 0, dy: v.dy ?? 0, r: v.r ?? 0, o: v.o ?? 1, d: v.d ?? 1, s: (Array.isArray(v.s) ? v.s : [v.s ?? 1, v.s ?? 1]) as Pt });
/** Keyframes with every property filled in, starting at 0 and holding to the last frame. */
export function track(s: Item, variant: IconVariant = 'color') {
  if (!s.k) return null;
  const k = s.k.map(([t, v, e]) => [t, poseAt(v), e ?? 'std'] as [number, ReturnType<typeof poseAt>, Ease]);
  if (k[0][0] !== 0) k.unshift([0, poseAt({ d: k[0][1].d }), 'std']);
  if (k[k.length - 1][0] < FRAMES) k.push([FRAMES, k[k.length - 1][1], 'std']);
  return k;
}
/** Whether an item draws its lines on, and how much is drawn at rest. */
export function drawsAt(s: Item): number | undefined {
  const k = track(s);
  return k && k.some(([, p]) => p.d !== 1) ? k[0][1].d : undefined;
}
const isRest = (p: ReturnType<typeof poseAt>) => !p.dx && !p.dy && !p.r && p.s[0] === 1 && p.s[1] === 1;
const cssT = ([ax, ay]: Pt, p: ReturnType<typeof poseAt>) =>
  `translate(${f(ax + p.dx)}px,${f(ay + p.dy)}px) rotate(${f(p.r)}deg) scale(${f(p.s[0])},${f(p.s[1])}) translate(${f(-ax)}px,${f(-ay)}px)`;
const svgT = ([ax, ay]: Pt, p: ReturnType<typeof poseAt>) =>
  `translate(${f(ax + p.dx)} ${f(ay + p.dy)}) rotate(${f(p.r)}) scale(${f(p.s[0])} ${f(p.s[1])}) translate(${f(-ax)} ${f(-ay)})`;

function css(name: string, cls: string, items: Item[], variant: IconVariant) {
  const bez = (e: Ease) => `cubic-bezier(${EASES[e].join(',')})`;
  let out = '';
  items.forEach((s, j) => {
    const k = track(s, variant);
    if (!k) return;
    const a = anchorOf(s);
    const frames = (prop: (p: NonNullable<typeof k>[number][1]) => string) => k.map(([t, p, e], n) => `${f((t / FRAMES) * 100)}%{${prop(p)}${n < k.length - 1 ? `;animation-timing-function:${bez(e)}` : ''}}`).join('');
    out += `@keyframes ay-${name}-${j}{${frames((p) => `transform:${cssT(a, p)};opacity:${f(p.o)}`)}}`;
    out += `.${cls}:is(.ay-play,.ay-loop) .k${j}{transform-box:view-box;transform-origin:0 0;animation:ay-${name}-${j} ${DURATION}ms both}`;
    out += `.${cls}.ay-loop .k${j}{animation-iteration-count:infinite}`;
    if (drawsAt(s) !== undefined) {
      out += `@keyframes ay-${name}-${j}-d{${frames((p) => `stroke-dashoffset:${f(1 - p.d)}`)}}`;
      out += `.${cls}:is(.ay-play,.ay-loop) .k${j} [pathLength]{animation:ay-${name}-${j}-d ${DURATION}ms both}.${cls}.ay-loop .k${j} [pathLength]{animation-iteration-count:infinite}`;
    }
  });
  return out ? `${out}@media (prefers-reduced-motion:reduce){.${cls} [class^=k],.${cls} [pathLength]{animation:none!important}}` : '';
}

// ---------- styles ----------
export function palette(key: string, style: IconVariant, color?: string, secondary?: string) {
  const one = color ?? 'currentColor';
  if (style === 'color') {
    const c = color ?? COLORS[key] ?? '#2160ff';
    const rgb = hexRgb(c), light = rgb ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 > 0.55 : false;
    return { main: c, tint: secondary ?? mix(c, '#ffffff', light ? 0.35 : 0.5), accent: '#ffffff', ghost: mix(c, '#ffffff', 0.35), bg: '', soft: c };
  }
  if (style === 'glass') {
    const c = color ?? COLORS[key] ?? '#2160ff';
    return { main: c, tint: secondary ?? c, accent: '#ffffff', ghost: mix(c, '#ffffff', 0.3), bg: '', soft: c };
  }
  if (style === 'duotone') {
    // a light hue (yellow, amber) gets a deeper shade for its lines so they hold on white; the fill keeps the true hue
    const c = color ?? COLORS[key] ?? 'currentColor';
    const rgb = hexRgb(c), lum = rgb ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 : 0;
    const line = lum > 0.55 ? mix(c, '#000000', 0.2) : c;
    return { main: line, tint: secondary ?? line, accent: line, ghost: line, bg: '', soft: c };
  }
  return { main: one, tint: secondary ?? one, accent: one, ghost: one, bg: '', soft: one };
}
/** Any 3, 6 or 8 digit hex as [r, g, b], else null. */
export function hexRgb(c: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(c.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((x) => x + x).join('') : m[1].slice(0, 6);
  return h.match(/../g)!.map((x) => parseInt(x, 16)) as [number, number, number];
}
/** c moved toward white by t. Hex is mixed here; any other CSS colour (a name, rgb(), a variable) uses color-mix(). */
/** A detail colour that holds on pale glass: the colour itself, deeper for light hues. */
export function detailInk(c: string) {
  const rgb = hexRgb(c), lum = rgb ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 : 0;
  return lum > 0.55 ? mix(c, '#000000', 0.25) : c;
}
export function mix(c: string, to: string, t: number) {
  const a = hexRgb(c), b = hexRgb(to);
  if (!a || !b) return `color-mix(in srgb, ${c} ${Math.round((1 - t) * 100)}%, ${to})`;
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const attr = (v: string | number) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const ORDER = [...new Set([...Object.values(GROUPS).flat(), ...(Object.keys(GLYPHS) as IconName[])])].filter((n) => n in GLYPHS);
/** Every icon, in the order they are shown: grouped by what they are for (see GROUPS). */
export const names = () => ORDER;
export const isOneColour = (style: IconVariant) => style === 'outline' || style === 'solid' || style === 'duotone';

/** Badges: each one's own colour and its mark, drawn round BADGE.at on the 48 grid. */
export const BADGES: Record<Badge, { own: string; d: string }> = {
  plus: { own: '#14a85c', d: 'M37 32.5V41.5M32.5 37H41.5' },
  minus: { own: '#6b7280', d: 'M32.5 37H41.5' },
  check: { own: '#2160ff', d: 'M32.8 37.2L35.8 40.2L41.4 33.9' },
  x: { own: '#e5384f', d: 'M33.6 33.6L40.4 40.4M40.4 33.6L33.6 40.4' },
  alert: { own: '#e08a00', d: 'M37 32V37.5M37 41.6V41.7' },
  dot: { own: '#e5384f', d: '' },
};
/** The badge sits on the canvas, not on the fitted drawing, so it is the same size and place on every icon. */
export const BADGE = { at: [37, 37] as Pt, r: 9.4, dot: 6.2, gap: 2.2, line: 2.7, pop: [[0, 1], [14, 0.82], [36, 1.12], [56, 1]] as [number, number][], fonts: [12.5, 11, 10, 9.4], pad: 3.4, face: "var(--ay-badge-font,ui-rounded,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif)" };
/** Emoji and other pictures are painted in their own colours, so they are never cut out of the disc. */
const PICTURE = (() => { try { return new RegExp('\\p{Extended_Pictographic}', 'u'); } catch { return /[\u2600-\u27bf\ud83c-\ud83e]/; } })();
/** Text can't be measured where icons are drawn (a server, a build), so a character's width is taken from its kind, in ems of a bold face. */
const widthOf = (c: string) => (c.codePointAt(0)! > 0x2e7f || PICTURE.test(c) ? 1.05 : /[mwMW@%]/.test(c) ? 0.92 : /[iljI.,:;!'|]/.test(c) ? 0.36 : /[A-Z]/.test(c) ? 0.7 : 0.62);
/** How a badge is painted: its colour, and whether its mark is cut out of the disc (in the icon's one colour) or white. */
export function badgeOf(o: RenderOptions, style: IconVariant, main: string) {
  if (o.badge === undefined || o.badge === null || o.badge === '' || (o.badge as unknown) === false) return null;
  const key = String(o.badge).trim();
  if (!key) return null;
  const b = Object.prototype.hasOwnProperty.call(BADGES, key) ? BADGES[key as Badge] : null;
  const [bx, by] = BADGE.at;
  const color = !o.badgeColor ? main : o.badgeColor === 'own' ? (b ?? BADGES.dot).own : o.badgeColor;
  if (b) {
    const r = key === 'dot' ? BADGE.dot : BADGE.r;
    return { kind: key, d: b.d, text: '', font: 0, r, w: 2 * r, cx: bx, cy: by, gap: r + BADGE.gap, color, cut: !o.badgeColor && isOneColour(style) };
  }
  // your own text: the disc grows into a pill as the text gets longer, keeping its right edge where the disc's is
  const chars = Array.from(key), font = BADGE.fonts[Math.min(chars.length, BADGE.fonts.length) - 1];
  const w = Math.max(2 * BADGE.r, +(chars.reduce((n, c) => n + widthOf(c), 0) * font + 2 * BADGE.pad).toFixed(2));
  return { kind: 'text', d: '', text: key, font, r: BADGE.r, w, cx: +(bx + BADGE.r - w / 2).toFixed(2), cy: by, gap: BADGE.r + BADGE.gap, color, cut: !o.badgeColor && isOneColour(style) && !PICTURE.test(key) };
}
/** A badge's outline as a path: a circle, or a pill when it is wider than it is tall. `grow` is added all round. */
export const badgePath = (bd: { cx: number; cy: number; w: number; r: number }, grow = 0) => {
  const r = bd.r + grow, run = f(bd.w - 2 * bd.r);
  return `M${f(bd.cx - bd.w / 2 + bd.r)} ${f(bd.cy - r)}h${run}a${f(r)} ${f(r)} 0 0 1 0 ${f(2 * r)}h-${run}a${f(r)} ${f(r)} 0 0 1 0 ${f(-2 * r)}Z`;
};

/** How one piece is painted. `stroke` with no width uses the part's own line width. */
export type Draw = { part: Part; kind: 'fill' | 'stroke' | 'dash'; color: string; width?: number; opacity?: number; trim?: number; dash?: [number, number]; grow?: number };
/** One item as drawn: its paint, the inside it hides from its own outline, and what it cuts from the items behind it. */
/** `soft` is the strength of the duotone fill, applied once to all of an item's fills so overlapping parts don't double up. */
/** Glass: a body lit by a light fixed to the canvas, an edge highlight inside its rim, and white details floating above. */
export type Glass =
  | { kind: 'body'; fills: Draw[]; color: string; solid: boolean; top: number; bottom: number; left: number; right: number }
  | { kind: 'float'; draws: Draw[]; opacity: number };
export type Unit = { s: Item; j: number; under: Draw[]; soft: number; draws: Draw[]; interior: Part[]; clip?: Part; clipGrow?: number; glass?: Glass; cuts: { part: Part; d: number; trim?: number }[] };

/** The drawing, independent of the output format: the SVG and the Lottie exports are both written from this. */
export function plan(name: string, o: RenderOptions = {}) {
  const items = (GLYPHS as Record<string, Item[]>)[name];
  if (!items) throw new Error(`ayanicons: no icon called "${name}"`);
  // solid in its own colours is the colour drawing: each icon's own hue, white details, a lighter second piece
  if (o.color === 'own') o = { ...o, variant: (o.variant ?? 'outline') === 'solid' ? 'color' : o.variant, color: undefined };
  const style = o.variant ?? 'outline';
  const one = isOneColour(style);
  // outline and duotone are line drawings; duotone lays a soft fill of the same colour under the lines
  const lined = style === 'outline' || style === 'duotone';
  const k = fitOf(name, style, o).k;
  const W = (o.strokeWidth ?? WEIGHT) / k, G = GAP / k, unit = 1 / k;
  /** Every line in the set shares one weight; a dot keeps its own size. */
  const lw = (q: Part): Part => (isLine(q) && !isDot(q) ? { ...q, w: W } as Part : q);
  const p = palette(name, style, o.color && attr(o.color), o.secondary && attr(o.secondary));
  const partsOf = (s: Item): Part[] => (lined && s.outline ? s.outline : s.type === 'group' ? s.parts : [s as Part]);
  // duotone: lines in the colour, a soft tone of the same colour inside (or your secondary at full strength)
  const fillColour = o.secondary ? p.tint : p.soft;
  const soft = (role: 'main' | 'tint') => (o.secondary ? 1 : role === 'tint' ? 0.32 : 0.2);
  const SOFT_LINE = 0.7;

  const units: Unit[] = [];
  const c = SOFT / k;
  items.forEach((s, j) => {
    // a halo only separated two shapes before every style cut its own gaps
    if (s.halo) return;
    const rod = style === 'glass' ? s.glass?.rod : undefined;
    const parts = style === 'glass' && s.glass?.parts ? s.glass.parts
      : rod ? partsOf(s).map((q) => (q.type === 'line' ? band(q.pts, rod * unit) : q.type === 'curve' ? band(q.d, rod * unit) : q)) : partsOf(s);
    const trim = drawsAt(s);
    const t = (q: Part) => (isLine(q) ? trim : undefined);
    const softLine = (q: Part) => (style === 'duotone' && s.duo && !o.secondary && isLine(q) ? SOFT_LINE : undefined);
    const u: Unit = { s, j, under: [], soft: 1, draws: [], interior: [], cuts: [] };
    if (style === 'glass' && s.role !== 'ghost') {
      if (s.glass?.parts && !s.glass.parts.length) return;
      // details in the icon's own colour (deeper for light hues), so they read on frosted glass on light and dark
      const ink = detailInk(p.main);
      // a detail that only exists as a cut (a lens) is the glass itself, so it isn't drawn
      if (s.role === 'accent' && s.outline && !s.outline.length) { units.push(u); return; }
      // a hole (a lens, a gear's hub) is a ring, as in outline, unless it's too small to hold one
      const ring = (q: Part) => s.hole && q.type === 'circle' && q.r - W >= unit;
      if (s.role === 'accent' || s.glass?.detail) u.glass = { kind: 'float', draws: parts.map((q): Draw => (ring(q) ? { part: inset(q, W / 2), kind: 'stroke', color: ink, width: W } : { part: lw(q), kind: 'fill', color: ink, trim: t(q) })), opacity: 1 };
      else {
        const sil = (q: Part) => silhouette(q, c, W, unit);
        const closed = parts.filter((q) => !isLine(q));
        const solid = s.glass?.solid ?? (s.role === 'tint' || !!s.duo || !!s.solid || !closed.length);
        u.glass = {
          kind: 'body',
          solid,
          fills: parts.map((q): Draw => {
            if (isLine(q)) return { part: lw(q), kind: 'stroke', color: '#ffffff', width: (lw(q) as { w: number }).w, trim: t(q) };
            const sv = sil(q);
            return { part: sv.part, kind: 'fill', color: '#ffffff', grow: sv.grow };
          }),
          color: s.role === 'tint' && o.secondary ? p.tint : p.main,
          top: 0, bottom: 0, left: 0, right: 0,
        };
        const b = u.glass as Extract<Glass, { kind: 'body' }>;
        const pad = (d: Draw) => d.grow ?? (d.width ?? 0) / 2;
        const ys = b.fills.flatMap((d) => corners(d.part).map((q) => q[1] + (q[1] > 24 ? 1 : -1) * pad(d)));
        const xs = b.fills.flatMap((d) => corners(d.part).map((q) => q[0] + (q[0] > 24 ? 1 : -1) * pad(d)));
        b.top = Math.min(...ys); b.bottom = Math.max(...ys); b.left = Math.min(...xs); b.right = Math.max(...xs);
      }
      units.push(u);
      return;
    }
    if (s.role === 'ghost') u.draws = parts.map((q) => ({ part: q, kind: 'dash', color: p.ghost, width: 2.6 / k, dash: fitDash(q, 3.6 / k, 3.4 / k), trim: t(q) }));
    else if (s.role === 'accent') {
      if (!one) u.draws = parts.map((q) => ({ part: lw(q), kind: 'fill', color: p.accent, trim: t(q) }));
      else if (lined) u.draws = parts.map((q): Draw => isLine(q) ? { part: lw(q), kind: 'stroke', color: p.accent, width: (lw(q) as { w: number }).w, trim: t(q), opacity: softLine(q) }
        // a hole too small to hold a ring is drawn as a dot, the way the solid style shows it as a hole
        : s.hole && !(q.type === 'circle' && q.r - W < unit) ? { part: inset(q, W / 2), kind: 'stroke', color: p.accent, width: W } : { part: q, kind: 'fill', color: p.accent });
      else u.cuts = parts.map((q) => ({ part: lw(q), d: 0, trim: t(q) }));
    } else {
      const color = s.role === 'tint' ? p.tint : p.main;
      const band = lined && !s.solid;
      const closed = parts.filter((q) => !isLine(q));
      const sil = (q: Part) => silhouette(q, c, W, unit);
      u.draws = parts.map((q): Draw => {
        if (isLine(q)) return band ? { part: lw(q), kind: 'stroke', color, width: (lw(q) as { w: number }).w, trim: t(q), opacity: softLine(q) } : { part: lw(q), kind: 'fill', color, trim: t(q) };
        const sv = sil(q);
        return { part: sv.part, kind: 'fill', color, grow: sv.grow };
      });
      if (band && closed.length === 1 && (closed[0].type === 'path' || closed[0].type === 'heart') && parts.length === 1) {
        // a lone curved shape: a stroke along its own edge, kept inside its softened silhouette, exactly W everywhere
        const g = sil(closed[0]).grow;
        u.draws = [{ part: closed[0], kind: 'stroke', color, width: 2 * (W - g) }];
        u.clip = closed[0];
        u.clipGrow = g;
      } else if (band) {
        // the line runs along the inside edge of the shared silhouette, so an outline is never bigger than its solid
        u.interior = closed.map((q) => interiorOf(q, W, c, unit)).filter((q): q is Part => !!q);
      }
      if (band && style === 'duotone') {
        u.under = closed.map((q) => { const sv = sil(q); return { part: sv.part, kind: 'fill', color: fillColour, grow: sv.grow }; });
        u.soft = soft(s.role as 'main' | 'tint');
      }
      if (s.overlap !== true && !(s.overlap === 'lined' && lined)) u.cuts = parts.map((q) => {
        if (isLine(q)) return { part: lw(q), d: G, trim: t(q) };
        const sv = sil(q);
        return { part: sv.part, d: sv.grow + G };
      });
    }
    units.push(u);
  });
  // glass: solid colour sits behind the frost, so it is drawn first and every pane in front shows it softened
  if (style === 'glass') {
    const back = (u: Unit) => (u.glass?.kind === 'body' && u.glass.solid ? 0 : 1);
    units.sort((a, b) => back(a) - back(b));
  }
  return { variant: style, palette: p, units, fit: fitOf(name, style, o) };
}

/** Where an icon sits: scaled by k around (cx, cy) to the set's keyline. */
export function fitOf(name: string, _variant: IconVariant, o: RenderOptions = {}) {
  const f = (FIT as Record<string, number[]>)[name];
  if (!f || o.fit === false) return { cx: 24, cy: 24, k: 1 };
  const [cx, cy, k] = f;
  return { cx, cy, k };
}

/**
 * The frosted panes of a glass icon, for a real blur layer on the web: each pane's shape on its own (a mask) and its
 * motion written for an HTML box the size of the icon, so the blur moves with the pane on the same clock.
 */
export function glassPanes(name: string, o: RenderOptions = {}) {
  const { units, fit } = plan(name, { ...o, variant: 'glass' });
  const x0 = 24 - fit.k * fit.cx, y0 = 24 - fit.k * fit.cy, z = 48 * fit.k;
  const pc = (v: number) => f((v / 48) * 100);
  const bez = (e: Ease) => `cubic-bezier(${EASES[e].join(',')})`;
  return units.flatMap((u) => {
    const g = u.glass;
    if (!g || g.kind !== 'body' || g.solid) return [];
    const a = anchorOf(u.s);
    const shapes = g.fills.map((d) => (d.kind === 'stroke' ? shape(d.part, ` fill="none" stroke="#000" stroke-width="${f(d.width ?? 0)}"${ROUND}`) : fill(d.part, '#000', d.grow))).join('');
    const turned = u.s.rot ? `<g transform="rotate(${f(u.s.rot)} ${f(a[0])} ${f(a[1])})">${shapes}</g>` : shapes;
    const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><svg x="${f(x0)}" y="${f(y0)}" width="${f(z)}" height="${f(z)}" viewBox="0 0 48 48" overflow="visible">${turned}</svg></svg>`;
    // the anchor and every move on the icon's own canvas, as percentages of the box
    const A: Pt = [x0 + fit.k * a[0], y0 + fit.k * a[1]];
    const t = (p: ReturnType<typeof poseAt>) => `translate(${pc(A[0] + fit.k * p.dx)}%,${pc(A[1] + fit.k * p.dy)}%) rotate(${f(p.r)}deg) scale(${f(p.s[0])},${f(p.s[1])}) translate(${pc(-A[0])}%,${pc(-A[1])}%)`;
    const k = track(u.s, 'glass');
    // --ay-n can't run on the compositor, so the whole animation stays on the main thread and ticks with the SVG's
    const frames = k ? k.map(([at, p, e], n) => `${f((at / FRAMES) * 100)}%{transform:${t(p)};opacity:${f(p.o)};--ay-n:${n}${n < k.length - 1 ? `;animation-timing-function:${bez(e)}` : ''}}`).join('') : '';
    const p0 = k?.[0][1];
    const rest = p0 && (!isRest(p0) || p0.o !== 1) ? `transform:${t(p0)};opacity:${f(p0.o)}` : '';
    return [{ j: u.j, mask, frames, rest }];
  });
}

let counter = 0;

/** One icon as an SVG string. Works anywhere a string of markup does: the DOM, SSR, files, emails. */
export function renderSVG(name: string, o: RenderOptions = {}) {
  const { variant: style, palette: p, units, fit } = plan(name, o);
  const animate = o.animate ?? 'none';
  const id = (o.id ?? `ay${(++counter).toString(36)}`).replace(/[^\w-]/g, '');
  const cls = `ay-${id}`;
  const masks: string[] = [];
  const mask = (mid: string, inner: string) => masks.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64"><rect x="-8" y="-8" width="64" height="64" fill="#fff"/>${inner}</mask>`);

  // wraps a drawing of item j in its motion and its turn at rest
  const place = (s: Item, j: number, inner: string) => {
    const a = anchorOf(s), k = track(s, style);
    const rot = s.rot ? `<g transform="rotate(${f(s.rot)} ${f(a[0])} ${f(a[1])})">${inner}</g>` : inner;
    if (!k) return rot;
    const p0 = k[0][1];
    const attrs = `${animate === 'none' ? '' : ` class="k${j}"`}${isRest(p0) ? '' : ` transform="${svgT(a, p0)}"`}${p0.o !== 1 ? ` opacity="${f(p0.o)}"` : ''}`;
    return attrs ? `<g${attrs}>${rot}</g>` : rot;
  };
  const trimmed = (el: string, trim?: number) => trim === undefined ? el
    : el.replace(/<path /g, `<path pathLength="1" stroke-dasharray="1 1"${trim < 1 ? ` stroke-dashoffset="${f(1 - trim)}"` : ''} `);
  const draw = (d: Draw) => {
    // a dashed line that draws on is revealed by a mask instead (its dashes already use the dash array)
    const el = d.kind === 'dash' ? dashed(d.part, d.color, d.width, d.dash) : trimmed(d.kind === 'stroke' ? shape(d.part, ` fill="none" stroke="${d.color}" stroke-width="${f(d.width ?? (d.part as { w: number }).w)}"${ROUND}`)
      : fill(d.part, d.color, d.grow), d.trim);
    return d.opacity !== undefined ? `<g opacity="${f(d.opacity)}">${el}</g>` : el;
  };
  const paint = (u: Unit) => {
    const under = u.under.length ? `<g opacity="${f(u.soft)}">${u.under.map(draw).join('')}</g>` : '';
    const inner = u.draws.map(draw).join('');
    if (u.clip) {
      const mid = `${id}-i${u.j}`;
      masks.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">${fill(u.clip, '#fff', u.clipGrow)}</mask>`);
      return `${under}<g mask="url(#${mid})">${inner}</g>`;
    }
    if (!u.interior.length) return under + inner;
    const mid = `${id}-o${u.j}`;
    mask(mid, u.interior.map((q) => cut(q, 0)).join(''));
    return `${under}<g mask="url(#${mid})">${inner}</g>`;
  };

  const cutSvg = units.map((u) => (u.cuts.length ? place(u.s, u.j, u.cuts.map((c) => trimmed(cut(c.part, c.d), c.trim)).join('')) : ''));
  let body = '', run: string[] = [], runKey = '';
  const flush = () => {
    if (!run.length) return;
    if (!runKey) body += run.join('');
    else { const mid = `${id}-c${masks.length}`; mask(mid, runKey); body += `<g mask="url(#${mid})">${run.join('')}</g>`; }
    run = [];
  };
  // ---------- glass ----------
  const gdefs: string[] = [];
  const def = (gid: string, markup: string) => { if (!gdefs.some((d) => d.includes(`id="${gid}"`))) gdefs.push(markup); return gid; };
  // the mask's area reaches past the sheets it masks: where the two share an edge, a hairline shows while a piece flips
  const only = (mid: string, inner: string) => masks.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-12" y="-12" width="72" height="72">${inner}</mask>`);
  const sheet = (fillAttr: string, opacity = 1) => `<rect x="-8" y="-8" width="64" height="64" fill="${fillAttr}"${opacity < 1 ? ` opacity="${f(opacity)}"` : ''}/>`;
  const unitK = 1 / fit.k;
  const recolor = (u: Unit, color: string) => place(u.s, u.j, (u.glass as { fills: Draw[] }).fills.map((d) => draw({ ...d, color })).join(''));
  const solidSeen: Unit[] = [];
  const glassSvg = (u: Unit) => {
    const g = u.glass!;
    const soft = (k: string, sd: number) => def(`${id}-${k}`, `<filter id="${id}-${k}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(sd * unitK)}"/></filter>`);
    if (g.kind === 'float') {
      const top = place(u.s, u.j, g.draws.map(draw).join(''));
      return g.opacity < 1 ? `<g opacity="${f(g.opacity)}">${top}</g>` : top;
    }
    const c = g.color;
    const mb = `${id}-gm${u.j}`;
    only(mb, place(u.s, u.j, g.fills.map(draw).join('')));
    const vg = (key: string, stops: [number, string, number][], y1: number, y2: number) => def(`${id}-${key}`, `<linearGradient id="${id}-${key}" gradientUnits="userSpaceOnUse" x1="24" y1="${f(y1)}" x2="24" y2="${f(y2)}">${stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);
    if (g.solid) {
      // a back piece or a line: solid colour
      const body = `<g mask="url(#${mb})">${sheet(`url(#${vg(`vs${u.j}`, [[0, mix(c, '#ffffff', 0.25), 1], [1, mix(c, '#000000', 0.08), 1]], g.top, g.bottom)})`)}</g>`;
      solidSeen.push(u);
      return body;
    }
    // frosted glass, a little lighter at the top left
    const behind = solidSeen.length ? `<g filter="url(#${soft('fb', 1.8)})" opacity="${GLASS.through}">${solidSeen.map((b) => recolor(b, (b.glass as { color: string }).color)).join('')}</g>` : '';
    const body = sheet(`url(#${def(`${id}-hb${u.j}`, `<linearGradient id="${id}-hb${u.j}" gradientUnits="userSpaceOnUse" x1="${f(g.left)}" y1="${f(g.top)}" x2="${f(g.right)}" y2="${f(g.bottom)}"><stop offset="0" stop-color="${mix(c, '#ffffff', GLASS.frost[0])}" stop-opacity="${o.backdrop ? GLASS.clear[0] : GLASS.body[0]}"/><stop offset="1" stop-color="${mix(c, '#ffffff', GLASS.frost[1])}" stop-opacity="${o.backdrop ? GLASS.clear[1] : GLASS.body[1]}"/></linearGradient>`)})`);
    return `<g mask="url(#${mb})">${body}${behind}</g>`;
  };

  units.forEach((u, n) => {
    if (u.glass) { flush(); runKey = ''; body += glassSvg(u); return; }
    if (!u.draws.length) return;
    const later = cutSvg.slice(n + 1).join('');
    if (later !== runKey) { flush(); runKey = later; }
    const drawn = place(u.s, u.j, paint(u));
    if (u.draws.some((d) => d.kind === 'dash' && d.trim !== undefined)) {
      // the dashes are revealed along the line by a solid copy that draws on, moving with them
      const mid = `${id}-t${u.j}`;
      only(mid, place(u.s, u.j, u.draws.map((d) => trimmed(shape(d.part, ` fill="none" stroke="#fff" stroke-width="${f((d.width ?? 2) + 1)}"${ROUND}`), d.trim)).join('')));
      run.push(`<g mask="url(#${mid})">${drawn}</g>`);
    } else run.push(drawn);
  });
  flush();

  // the badge: a gap cut from the whole icon, then a disc that pops when the icon plays
  const bd = badgeOf(o, style, p.main);
  let badge = '', gapId = '';
  if (bd) {
    const round = bd.w === 2 * bd.r;
    gapId = `${id}-bg`;
    mask(gapId, round ? `<circle cx="${bd.cx}" cy="${bd.cy}" r="${f(bd.gap)}" fill="#000"/>` : `<path d="${badgePath(bd, BADGE.gap)}" fill="#000"/>`);
    const line = (col: string) => (bd.d
      ? `<path d="${bd.d}" fill="none" stroke="${col}" stroke-width="${BADGE.line}"${ROUND}/>`
      : bd.text ? `<text x="${bd.cx}" y="${bd.cy}" dy=".36em" text-anchor="middle" font-size="${bd.font}" font-weight="700" fill="${col}" style="font-family:${BADGE.face};user-select:none;-webkit-user-select:none">${esc(bd.text)}</text>` : '');
    let disc = round ? `<circle cx="${bd.cx}" cy="${bd.cy}" r="${f(bd.r)}" fill="${attr(bd.color)}"/>` : `<path d="${badgePath(bd)}" fill="${attr(bd.color)}"/>`;
    if (bd.cut && (bd.d || bd.text)) { mask(`${id}-bm`, line('#000')); disc = `<g mask="url(#${id}-bm)">${disc}</g>`; } else disc += line('#fff');
    badge = `<g${animate === 'none' ? '' : ' class="kb"'}>${disc}</g>`;
  }
  const wrap = (inner: string) => (gapId ? `<g mask="url(#${gapId})">${inner}</g>${badge}` : inner);
  const pop = bd && animate !== 'none'
    ? `@keyframes ay-badge{${BADGE.pop.map(([t, v]) => `${f((t / FRAMES) * 100)}%{transform:scale(${v})}`).join('')}}.${cls}:is(.ay-play,.ay-loop) .kb{transform-box:view-box;transform-origin:${bd.cx}px ${bd.cy}px;animation:ay-badge ${DURATION}ms cubic-bezier(${EASES.std.join(',')}) both}.${cls}.ay-loop .kb{animation-iteration-count:infinite}@media (prefers-reduced-motion:reduce){.${cls} .kb{animation:none!important}}`
    : '';
  const motion = (animate === 'none' ? '' : css(name, cls, (GLYPHS as Record<string, Item[]>)[name], style)) + pop;
  const defs = `${motion ? `<style>${motion}</style>` : ''}${masks.length || gdefs.length ? `<defs>${gdefs.join('')}${masks.join('')}</defs>` : ''}`;
  const size = o.size !== undefined ? ` width="${attr(o.size)}" height="${attr(o.size)}"` : '';
  const a11y = o.title ? ` role="img" aria-label="${attr(o.title)}"` : ' aria-hidden="true" focusable="false"';
  const classes = ['ay', cls, animate === 'loop' ? 'ay-loop' : '', o.class ? attr(o.class) : ''].filter(Boolean).join(' ');
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${size} fill="none" overflow="visible" class="${classes}" data-icon="${name}" data-variant="${style}"${bd ? ` data-ay-badge="${bd.kind}"` : ''}${o.sound === undefined ? '' : ` data-ay-sound="${o.sound ? 'on' : 'off'}"`}${a11y}>${o.title ? `<title>${attr(o.title)}</title>` : ''}`;
  if (fit.k !== 1 || fit.cx !== 24 || fit.cy !== 24) {
    // fitted in a nested viewport, so the motion keeps the same coordinates in every style
    const z = 48 * fit.k;
    return `${head}${defs}${wrap(`<svg x="${f(24 - fit.k * fit.cx)}" y="${f(24 - fit.k * fit.cy)}" width="${f(z)}" height="${f(z)}" viewBox="0 0 48 48" overflow="visible">${body}</svg>`)}</svg>`;
  }
  return `${head}${defs}${wrap(body)}</svg>`;
}
