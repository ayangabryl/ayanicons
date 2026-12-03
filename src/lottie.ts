// The same drawing as Lottie JSON, for players that don't run CSS: lottie-ios, lottie-android, Flutter's lottie,
// lottie-react-native and lottie-web. Gaps and holes become inverted alpha mattes; an outline's inside becomes a mask.
import { FRAMES } from './glyphs';
import { plan, anchorOf, track, heart, parsePath, isLine, roundOf, hexRgb, mix, EASES, GLASS, BADGE, BADGES, badgeOf, type Draw, type Unit } from './render';
import type { Item, Part, Pt, RenderOptions, IconVariant } from './types';

type V = { v: Pt[]; i: Pt[]; o: Pt[]; c: boolean };
const st = (k: unknown) => ({ a: 0, k });
const K = 0.5523;

/** Lottie needs numbers: hex or rgb(); color-mix() from a hex base is worked out here. */
function rgba(c: string): number[] {
  // lines with no colour chosen follow the text colour on the web; in Lottie they start black, ready to recolour
  if (c === 'currentColor') return [0, 0, 0, 1];
  const hex = hexRgb(c);
  if (hex) return [...hex.map((v) => v / 255), 1];
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(c.trim());
  if (rgb) return [+rgb[1] / 255, +rgb[2] / 255, +rgb[3] / 255, 1];
  throw new Error(`ayanicons: Lottie needs a hex or rgb() colour, got "${c}"`);
}

const rectPath = (x: number, y: number, w: number, h: number, r: number): V => {
  r = Math.min(r, w / 2, h / 2);
  const k = r * K;
  const v: Pt[] = [[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]];
  const i: Pt[] = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
  const o: Pt[] = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]];
  return { v, i, o, c: true };
};
const circlePath = (cx: number, cy: number, r: number): V => {
  const k = r * K;
  return { v: [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], i: [[-k, 0], [0, -k], [k, 0], [0, k]], o: [[k, 0], [0, k], [-k, 0], [0, -k]], c: true };
};

/** Any part as bezier paths, in its own coordinates. */
function paths(p: Part): V[] {
  switch (p.type) {
    case 'rect': return [rectPath(p.x, p.y, p.w, p.h, p.r)];
    case 'circle': return [circlePath(p.cx, p.cy, p.r)];
    case 'poly': case 'line': return [{ v: p.pts, i: p.pts.map(() => [0, 0]), o: p.pts.map(() => [0, 0]), c: p.type === 'poly' }];
    case 'heart': { const h = heart(p.cx, p.cy, p.size); return [{ v: h.v, i: h.i, o: h.o, c: true }]; }
    case 'curve': return parsePath(p.d);
    case 'path': {
      const sp = parsePath(p.d);
      if (!p.scale || !p.c) return sp;
      const [cx, cy] = p.c, k = p.scale;
      return sp.map((s) => ({ ...s, v: s.v.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k] as Pt), i: s.i.map(([x, y]) => [x * k, y * k] as Pt), o: s.o.map(([x, y]) => [x * k, y * k] as Pt) }));
    }
  }
}
const rotate = (vp: V, deg: number, [ax, ay]: Pt): V => {
  if (!deg) return vp;
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  const r = ([x, y]: Pt): Pt => [x * c - y * s, x * s + y * c];
  return { ...vp, v: vp.v.map(([x, y]) => { const [rx, ry] = r([x - ax, y - ay]); return [rx + ax, ry + ay] as Pt; }), i: vp.i.map(r), o: vp.o.map(r) };
};
/** A polygon pushed out by d along its corner bisectors: the filled area of a poly drawn with rounded joins. */
function grow(pts: Pt[], d: number): V {
  const n = pts.length, ccw = pts.reduce((a, [x, y], i) => a + x * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * y, 0) < 0 ? -1 : 1;
  const out: Pt[] = pts.flatMap(([x, y], i) => {
    const [px, py] = pts[(i + n - 1) % n], [nx, ny] = pts[(i + 1) % n];
    const e1 = norm([x - px, y - py]), e2 = norm([nx - x, ny - y]);
    const n1: Pt = [e1[1] * ccw, -e1[0] * ccw], n2: Pt = [e2[1] * ccw, -e2[0] * ccw];
    const b = norm([n1[0] + n2[0], n1[1] + n2[1]]), cos = b[0] * n1[0] + b[1] * n1[1];
    // an outer corner is an arc of radius d: each edge moves out by d, joined through the bisector; an inner corner meets at the miter
    if ((e1[0] * e2[1] - e1[1] * e2[0]) * ccw > 0) return [[x + n1[0] * d, y + n1[1] * d], [x + b[0] * d, y + b[1] * d], [x + n2[0] * d, y + n2[1] * d]] as Pt[];
    const k = d / Math.max(0.35, cos);
    return [[x + b[0] * k, y + b[1] * k]] as Pt[];
  });
  return { v: out, i: out.map(() => [0, 0]), o: out.map(() => [0, 0]), c: true };
}
const norm = ([x, y]: Pt): Pt => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const sh = (vp: V, nm = 'path') => ({ ty: 'sh', nm, ks: st(vp) });

const fillItem = (color: number[], opacity = 1, rule = 1, nm = 'fill') => ({ ty: 'fl', nm, c: st(color), o: st(opacity * 100), r: rule });
const strokeItem = (color: number[], w: number, opacity = 1, dash: false | [number, number] = false, nm = 'stroke') => ({
  ty: 'st', nm, c: st(color), o: st(opacity * 100), w: st(w), lc: 2, lj: 2, ml: 4,
  ...(dash ? { d: [{ n: 'd', nm: 'dash', v: st(dash[0]) }, { n: 'g', nm: 'gap', v: st(dash[1]) }, { n: 'o', nm: 'offset', v: st(0) }] } : {}),
});
const tr = (extra: Record<string, unknown> = {}) => ({ ty: 'tr', nm: 'transform', p: st([0, 0]), a: st([0, 0]), s: st([100, 100]), r: st(0), o: st(100), sk: st(0), sa: st(0), ...extra });

/** The shape items that paint one part the way a Draw says. */
function drawItems(d: Draw, name: string, s: Item) {
  const p = d.part, c = rgba(d.color), op = d.opacity ?? 1;
  const geo: unknown[] = [...paths(p).map((vp) => sh(vp)), ...(d.trim !== undefined ? [trimItem(s)] : [])];
  if (d.kind === 'dash') return [...geo, strokeItem(c, d.width ?? 2, op, d.dash ?? [3.4, 3.2], name)];
  if (d.kind === 'stroke') return [...geo, strokeItem(c, d.width ?? (p as { w: number }).w, op, false, name)];
  if (isLine(p)) return [...geo, strokeItem(c, (p as { w: number }).w, op, false, name)];
  const rule = p.type === 'path' && p.fillRule === 'evenodd' ? 2 : 1;
  const r = roundOf(p) + (d.grow ?? 0);
  return [...geo, ...(r ? [strokeItem(c, r * 2, op, false, name)] : []), fillItem(c, op, rule, name)];
}
function cutItems(p: Part, d: number, s: Item, trim?: number) {
  const black = [0, 0, 0, 1], geo: unknown[] = [...paths(p).map((vp) => sh(vp)), ...(trim !== undefined ? [trimItem(s)] : [])];
  if (isLine(p)) return [...geo, strokeItem(black, (p as { w: number }).w + 2 * d)];
  const w = 2 * (roundOf(p) + d);
  return [...geo, ...(w ? [strokeItem(black, w)] : []), fillItem(black, 1, p.type === 'path' && p.fillRule === 'evenodd' ? 2 : 1)];
}

/** Animated transform properties around the item's pivot, in Lottie's shape. */
function motion(s: Item, variant?: IconVariant) {
  const [ax, ay] = anchorOf(s), k = track(s, variant);
  const ease = (e: keyof typeof EASES) => { const c = EASES[e]; return { o: { x: [c[0]], y: [c[1]] }, i: { x: [c[2]], y: [c[3]] } }; };
  const prop = (pick: (p: NonNullable<ReturnType<typeof track>>[number][1]) => number | number[], rest: number | number[]) => {
    if (!k) return st(rest);
    const vals = k.map(([t, p, e]) => [t, pick(p), e] as const);
    if (vals.every(([, v]) => JSON.stringify(v) === JSON.stringify(vals[0][1]))) return st(vals[0][1]);
    return { a: 1, k: vals.map(([t, v, e], n) => ({ t, s: Array.isArray(v) ? v : [v], ...(n < vals.length - 1 ? ease(e) : {}) })) };
  };
  return {
    a: st([ax, ay]),
    p: prop((p) => [ax + p.dx, ay + p.dy], [ax, ay]),
    s: prop((p) => [p.s[0] * 100, p.s[1] * 100], [100, 100]),
    r: prop((p) => p.r, 0),
    o: prop((p) => p.o * 100, 100),
    d: prop((p) => p.d * 100, 100),
  };
}
/** Trim path that draws a line on, following the item's d track. */
const trimItem = (s: Item) => ({ ty: 'tm', nm: 'draw', s: st(0), e: motion(s).d, o: st(0), m: 1 });
const rotGroup = (s: Item, it: unknown[], nm: string) => {
  const a = anchorOf(s);
  return { ty: 'gr', nm, it: [...it, tr(s.rot ? { a: st(a), p: st(a), r: st(s.rot) } : {})] };
};

/** One icon as a Lottie animation (Bodymovin JSON), 84 frames at 60fps on a 96 by 96 canvas. */
export function renderLottie(name: string, o: Omit<RenderOptions, 'animate' | 'id' | 'class' | 'size' | 'title'> = {}) {
  const { variant: style, palette: pal, units, fit } = plan(name, o);
  const layers: Record<string, unknown>[] = [];
  let ind = 1;
  const base = (nm: string, parent: number) => ({ ddd: 0, ind: ++ind, ty: 4, nm, sr: 1, ao: 0, ip: 0, op: FRAMES, st: 0, bm: 0, parent });
  layers.push({ ddd: 0, ind: 1, ty: 3, nm: 'root', sr: 1, ao: 0, ip: 0, op: FRAMES, st: 0, bm: 0, ks: { o: st(100), r: st(0), p: st([48, 48, 0]), a: st([fit.cx, fit.cy, 0]), s: st([200 * fit.k, 200 * fit.k, 100]) } });
  const parent = 1;

  // a layer, with the gaps every later shape cuts from it as an inverted matte right above it
  const push = (paint: Record<string, unknown>, n: number) => {
    const later = units.slice(n + 1).filter((c) => c.cuts.length);
    if (!later.length) { layers.push(paint); return; }
    paint.tt = 2;
    layers.push(paint);
    layers.push({
      ...base(`gaps-${paint.nm}`, parent), td: 1,
      ks: { o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) },
      shapes: later.map((c) => ({ ty: 'gr', nm: `cut-${c.j}`, it: [...c.cuts.map((q, m) => rotGroup(c.s, cutItems(q.part, q.d, c.s, q.trim), `shape-${m}`)), tr(motion(c.s, style))] })).reverse(),
    });
  };
  // lottie-web sizes a layer's mask and matte to the layer's geometry, without strokes; a clear frame keeps a
  // straight line or a ring from being clipped. Other players ignore it.
  const frame = () => ({ ty: 'gr', nm: 'bounds', it: [sh(rectPath(-8, -8, 64, 64, 0)), fillItem([0, 0, 0, 1], 0), tr()] });

  // ---------- glass: a light fixed to the canvas, shown through each moving shape as an alpha matte ----------
  const unitK = 1 / fit.k;
  const still = { o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) };
  const matte = (nm: string, u: Unit, draws: Draw[], extra: Record<string, unknown> = {}) => {
    const { d: _d, ...ks } = motion(u.s, style);
    return { ...base(nm, parent), td: 1, ks: to3d(ks), shapes: [...draws.map((d, m) => rotGroup(u.s, drawItems(d, 'matte', u.s), `part-${m}`)).reverse(), frame()], ...extra };
  };
  const spread = (d: Draw, by: number): Draw => (d.kind === 'stroke' ? { ...d, width: (d.width ?? 0) + 2 * by } : { ...d, grow: (d.grow ?? 0) + by });
  const solidSeen: Unit[] = [];
  const glassLayers = (u: Unit) => {
    const g = u.glass!;
    const { d: _d, ...ks } = motion(u.s, style);
    if (g.kind === 'float') {
      layers.push({ ...base(`detail-${u.j}`, parent), ks: to3d({ ...ks, o: fade(ks.o, g.opacity) }), shapes: g.draws.map((d, m) => rotGroup(u.s, drawItems(d, 'accent', u.s), `part-${m}`)).reverse() });
      return;
    }
    const c = g.color;
    const grad = (from: Pt, to: Pt, stops: [number, string, number][], t: 1 | 2 = 1) => ({
      ty: 'gf', nm: 'light', o: st(100), r: 1, t, s: st(from), e: st(to),
      g: { p: stops.length, k: st([...stops.flatMap(([o, col]) => [o, ...rgba(col).slice(0, 3)]), ...stops.flatMap(([o, , al]) => [o, al])]) },
    });
    const rect = () => sh(rectPath(-8, -8, 64, 64, 0));
    const group = (nm: string, it: unknown[]) => ({ ty: 'gr', nm, it: [...it, tr()] });
    const sheet = (nm: string, it: unknown[]) => {
      layers.push({ ...base(`${nm}-${u.j}`, parent), tt: 1, ks: { ...still }, shapes: it });
      layers.push(matte(`${nm}-shape-${u.j}`, u, g.fills));
    };
    if (g.solid) {
      sheet('glass', [group('full', [rect(), grad([24, g.top], [24, g.bottom], [[0, mix(c, '#ffffff', 0.25), 1], [1, mix(c, '#000000', 0.08), 1]])])]);
      solidSeen.push(u);
      return;
    }
    const body = group('body', [rect(), grad([g.left, g.top], [g.right, g.bottom], [[0, mix(c, '#ffffff', GLASS.frost[0]), GLASS.body[0]], [1, mix(c, '#ffffff', GLASS.frost[1]), GLASS.body[1]]])]);
    sheet('glass', [body]);
    // the colour behind, seen through the frost: each solid piece again inside this pane, a wider faint copy standing in for the blur
    for (const b of solidSeen) {
      const q = b.glass as Extract<NonNullable<Unit['glass']>, { kind: 'body' }>;
      const { d: _bd, ...bks } = motion(b.s, style);
      const copies: Draw[] = [...q.fills.map((d) => ({ ...spread(d, 1.4 * unitK), color: q.color, opacity: 0.45 })), ...q.fills.map((d) => ({ ...d, color: q.color, opacity: 0.6 }))];
      layers.push({ ...base(`through-${u.j}-${b.j}`, parent), tt: 1, ks: to3d({ ...bks, o: fade(bks.o, GLASS.through) }), shapes: [...copies.map((d, m) => rotGroup(b.s, drawItems(d, 'through', b.s), `part-${m}`)).reverse(), frame()] });
      layers.push(matte(`through-shape-${u.j}-${b.j}`, u, g.fills));
    }
  };

  units.forEach((u, n) => {
    if (u.glass) { glassLayers(u); return; }
    const a = anchorOf(u.s);
    const role = u.s.role === 'tint' ? 'secondary' : u.s.role === 'accent' ? 'accent' : u.s.role === 'ghost' ? 'ghost' : 'primary';
    const { d: _d, ...ks } = motion(u.s, style);
    const later = units.slice(n + 1).some((c) => c.cuts.length);
    if (u.under.length) {
      // one layer at the fill's strength, so where the parts overlap the tone doesn't double
      const fillLayer: Record<string, unknown> = { ...base(`fill-${u.j}`, parent), ks: to3d({ ...ks, o: fade(ks.o, u.soft) }), shapes: u.under.map((d, m) => rotGroup(u.s, drawItems(d, 'soft', u.s), `fill-${m}`)).reverse() };
      if (later) (fillLayer.shapes as unknown[]).push(frame());
      push(fillLayer, n);
    }
    if (!u.draws.length) return;
    const paint: Record<string, unknown> = {
      ...base(`${u.s.role}-${u.j}`, parent),
      ks: to3d(ks),
      shapes: u.draws.map((d, m) => rotGroup(u.s, drawItems(d, role, u.s), `part-${m}`)).reverse(),
    };
    if (u.interior.length || u.clip || later) (paint.shapes as unknown[]).push(frame());
    if (u.clip) {
      // a lone curved shape: its edge stroke kept to its own inside
      paint.hasMask = true;
      paint.masksProperties = paths(u.clip).map((vp) => ({ inv: false, mode: 'a', pt: st(rotate({ ...vp, c: true }, u.s.rot ?? 0, a)), o: st(100), x: st(u.clipGrow ?? 0), nm: 'inside' }));
    } else if (u.interior.length) {
      paint.hasMask = true;
      paint.masksProperties = [
        { inv: false, mode: 'a', pt: st(rectPath(-8, -8, 64, 64, 0)), o: st(100), x: st(0), nm: 'all' },
        ...u.interior.flatMap((q) => (q.type === 'poly' && q.round ? [grow(q.pts, q.round)] : paths(q)).map((vp) => ({ inv: false, mode: 's', pt: st(rotate({ ...vp, c: true }, u.s.rot ?? 0, a)), o: st(100), x: st(0), nm: 'inside' }))),
      ];
    }
    push(paint, n);
  });

  const file = { v: '5.7.4', fr: 60, ip: 0, op: FRAMES, w: 96, h: 96, nm: `${name}-${style}`, ddd: 0 };
  const bd = badgeOf(o, style, pal.main);
  if (!bd) return { ...file, assets: [], layers: layers.reverse() };
  // a Lottie file carries no fonts, so it can't hold text that reads the same on every player
  if (bd.text) throw new Error(`ayanicons: a text badge ("${bd.text}") can't be drawn in a Lottie file; use one of ${Object.keys(BADGES).join(', ')}`);

  // with a badge the icon becomes one layer, so a single matte cuts the badge's gap from all of it
  let n = 0;
  const layer = (nm: string, extra: Record<string, unknown>) => ({ ddd: 0, ind: ++n, sr: 1, ao: 0, ip: 0, op: FRAMES, st: 0, bm: 0, nm, ...extra });
  const [bx, by] = BADGE.at;
  const flat = { o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) };
  const ease = { o: { x: [EASES.std[0]], y: [EASES.std[1]] }, i: { x: [EASES.std[2]], y: [EASES.std[3]] } };
  const pop = { o: st(100), r: st(0), p: st([bx, by, 0]), a: st([bx, by, 0]), s: { a: 1, k: BADGE.pop.map(([t, v], i) => ({ t, s: [v * 100, v * 100, 100], ...(i < BADGE.pop.length - 1 ? ease : {}) })) } };
  const disc = (r: number, color: number[], nm: string) => ({ ty: 'gr', nm, it: [sh(circlePath(bx, by, r)), fillItem(color, 1, 1, nm), tr()] });
  const mark = (color: number[]) => ({ ty: 'gr', nm: 'mark', it: [...parsePath(bd.d).map((vp) => sh(vp)), strokeItem(color, BADGE.line, 1, false, 'mark'), tr()] });
  const rootLayer = layer('badge-root', { ty: 3, ks: { ...flat, s: st([200, 200, 100]) } });
  const on = { ty: 4, parent: rootLayer.ind };
  const top: Record<string, unknown>[] = [];
  const cut = bd.cut && !!bd.d;
  if (cut) top.push(layer('badge-mark', { ...on, td: 1, ks: pop, shapes: [mark([0, 0, 0, 1]), frame()] }));
  else if (bd.d) top.push(layer('badge-mark', { ...on, ks: pop, shapes: [mark([1, 1, 1, 1])] }));
  top.push(layer('badge', { ...on, ...(cut ? { tt: 2 } : {}), ks: pop, shapes: [disc(bd.r, rgba(bd.color), 'primary'), ...(cut ? [frame()] : [])] }));
  top.push(layer('badge-gap', { ...on, td: 1, ks: flat, shapes: [disc(bd.gap, [0, 0, 0, 1], 'gap'), frame()] }));
  top.push(layer('icon', { ty: 0, refId: 'icon', tt: 2, w: 96, h: 96, ks: flat }));
  top.push(rootLayer);
  return { ...file, assets: [{ id: 'icon', nm: 'icon', fr: 60, layers: layers.reverse() }], layers: top };
}
/** A layer's opacity track multiplied by k. */
function fade(o: { a: number; k: unknown }, k: number) {
  return o.a ? { a: 1, k: (o.k as { s: number[] }[]).map((f) => ({ ...f, s: f.s.map((v) => v * k) })) } : { a: 0, k: (o.k as number) * k };
}
// layer transforms take three numbers for anchor, position and scale
function to3d(m: Omit<ReturnType<typeof motion>, 'd'>) {
  type P = { a: number; k: unknown };
  const fix = (prop: P, z: number): P => prop.a
    ? { a: 1, k: (prop.k as { s: number[] }[]).map((f) => ({ ...f, s: [...f.s, z] })) }
    : { a: 0, k: [...(prop.k as number[]), z] };
  return { ...m, a: fix(m.a, 0), p: fix(m.p, 0), s: fix(m.s, 100) };
}
