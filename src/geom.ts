import type { Part } from './types';
// Plain geometry shared by the renderer and the glyph definitions.
import type { Pt } from './types';

/** Every edge of a polygon moved out by d (in when negative), corners meeting at the miter, kept from spiking. */
export function offsetPoly(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  const area = pts.reduce((a, [x, y], i) => a + x * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * y, 0);
  const side = area > 0 ? 1 : -1;
  const unit = ([x, y]: Pt): Pt => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  return pts.map(([x, y], i) => {
    const [px, py] = pts[(i + n - 1) % n], [nx, ny] = pts[(i + 1) % n];
    const e1 = unit([x - px, y - py]), e2 = unit([nx - x, ny - y]);
    const n1: Pt = [e1[1] * side, -e1[0] * side], n2: Pt = [e2[1] * side, -e2[0] * side];
    const b = unit([n1[0] + n2[0], n1[1] + n2[1]]), cos = Math.max(0.25, b[0] * n1[0] + b[1] * n1[1]);
    return [x + (b[0] * d) / cos, y + (b[1] * d) / cos] as Pt;
  });
}

/** Bounds of a path from its points; good enough for pivots and insets. */
export function bbox(d: string): [Pt, Pt] {
  const xs: number[] = [], ys: number[] = [];
  for (const sp of parsePath(d)) for (const [x, y] of sp.v) { xs.push(x); ys.push(y); }
  return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
}

/** SVG path data (M L H V C S Q Z, absolute or relative) as cubic subpaths: vertices with in and out handles. */
export function parsePath(d: string) {
  const out: { v: Pt[]; i: Pt[]; o: Pt[]; c: boolean }[] = [];
  const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g) ?? [];
  let n = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, last: Pt | null = null;
  let cur: (typeof out)[number] | null = null;
  const num = () => Number(tok[n++]);
  const start = (px: number, py: number) => { cur = { v: [[px, py]], i: [[0, 0]], o: [[0, 0]], c: false }; out.push(cur); sx = px; sy = py; };
  const to = (c1: Pt, c2: Pt, p: Pt) => {
    const k = cur!; k.o[k.o.length - 1] = [c1[0] - x, c1[1] - y];
    k.v.push(p); k.i.push([c2[0] - p[0], c2[1] - p[1]]); k.o.push([0, 0]);
    x = p[0]; y = p[1];
  };
  while (n < tok.length) {
    if (/[a-zA-Z]/.test(tok[n])) cmd = tok[n++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'Z') { const k = cur!; k.c = true; if (k.v.length > 1 && Math.abs(x - sx) < 1e-6 && Math.abs(y - sy) < 1e-6) { k.i[0] = k.i.pop()!; k.v.pop(); k.o.pop(); } x = sx; y = sy; last = null; continue; }
    if (C === 'M') { x = num() + ox; y = num() + oy; start(x, y); cmd = rel ? 'l' : 'L'; last = null; continue; }
    if (C === 'L') { const p: Pt = [num() + ox, num() + oy]; to([x, y], p, p); last = null; continue; }
    if (C === 'H') { const p: Pt = [num() + ox, y]; to([x, y], p, p); last = null; continue; }
    if (C === 'V') { const p: Pt = [x, num() + oy]; to([x, y], p, p); last = null; continue; }
    if (C === 'C') { const c1: Pt = [num() + ox, num() + oy], c2: Pt = [num() + ox, num() + oy], p: Pt = [num() + ox, num() + oy]; to(c1, c2, p); last = c2; continue; }
    if (C === 'S') { const c1: Pt = last ? [2 * x - last[0], 2 * y - last[1]] : [x, y]; const c2: Pt = [num() + ox, num() + oy], p: Pt = [num() + ox, num() + oy]; to(c1, c2, p); last = c2; continue; }
    if (C === 'Q') { const q: Pt = [num() + ox, num() + oy], p: Pt = [num() + ox, num() + oy]; to([x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y)], [p[0] + (2 / 3) * (q[0] - p[0]), p[1] + (2 / 3) * (q[1] - p[1])], p); last = null; continue; }
    throw new Error(`ayanicons: path command ${cmd} is not supported`);
  }
  return out;
}


/** A path's closed subpaths as dense polygons (n points per curve), for offsets. */
export function samplePath(d: string, n = 10): Pt[][] {
  return parsePath(d).filter((sp) => sp.c).map((sp) => {
    const out: Pt[] = [];
    const L = sp.v.length;
    for (let i = 0; i < L; i++) {
      const a = sp.v[i], b = sp.v[(i + 1) % L], c1: Pt = [a[0] + sp.o[i][0], a[1] + sp.o[i][1]], c2: Pt = [b[0] + sp.i[(i + 1) % L][0], b[1] + sp.i[(i + 1) % L][1]];
      const straight = sp.o[i][0] === 0 && sp.o[i][1] === 0 && sp.i[(i + 1) % L][0] === 0 && sp.i[(i + 1) % L][1] === 0;
      const steps = straight ? 1 : n;
      for (let k = 0; k < steps; k++) {
        const t = k / steps, u = 1 - t;
        out.push([u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]]);
      }
    }
    return out;
  });
}

/** A dense polygon pulled in by d, with the little loops a tight curve would leave folded away. */
export function insetSampled(pts: Pt[], d: number): Pt[] {
  let src = pts.slice(), off = offsetPoly(src, -d);
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (let i = 0; i < off.length && off.length > 3; i++) {
      const j = (i + 1) % off.length;
      const e: Pt = [off[j][0] - off[i][0], off[j][1] - off[i][1]], o: Pt = [src[j][0] - src[i][0], src[j][1] - src[i][1]];
      if (e[0] * o[0] + e[1] * o[1] < 0) {
        off[i] = [(off[i][0] + off[j][0]) / 2, (off[i][1] + off[j][1]) / 2];
        src[i] = [(src[i][0] + src[j][0]) / 2, (src[i][1] + src[j][1]) / 2];
        off.splice(j, 1); src.splice(j, 1); changed = true;
      }
    }
    if (!changed) break;
  }
  return off;
}

/**
 * Glass keeps an icon's own shape: a stroke becomes a rod of frosted glass along the same path. This is that rod, a
 * closed band `w` wide with round ends, from a path (`d`) or a run of points.
 */
export const band = (src: string | Pt[], w: number): Part => {
  const d = typeof src === 'string' ? src : `M${src.map(([x, y]) => `${x} ${y}`).join('L')}`;
  const sp = parsePath(d)[0], raw: Pt[] = [];
  for (let i = 0; i < sp.v.length - 1; i++) {
    const a = sp.v[i], b = sp.v[i + 1], c1: Pt = [a[0] + sp.o[i][0], a[1] + sp.o[i][1]], c2: Pt = [b[0] + sp.i[i + 1][0], b[1] + sp.i[i + 1][1]];
    const steps = sp.o[i][0] || sp.o[i][1] || sp.i[i + 1][0] || sp.i[i + 1][1] ? 10 : 1;
    for (let k = 0; k < steps; k++) { const t = k / steps, u = 1 - t; raw.push([u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]]); }
  }
  raw.push(sp.v[sp.v.length - 1]);
  const p = raw.filter(([x, y], i, a) => !i || Math.hypot(x - a[i - 1][0], y - a[i - 1][1]) > 0.05);
  const n = p.length, h = w / 2, L: Pt[] = [], Rr: Pt[] = [];
  const dir = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < n; i++) {
    const a = dir(p[Math.max(0, i - 1)], p[i]), b = dir(p[i], p[Math.min(n - 1, i + 1)]);
    const t = i === 0 ? b : i === n - 1 ? a : dir([0, 0], [a[0] + b[0], a[1] + b[1]]);
    // at a corner the band keeps its width (up to a limit, so a sharp turn doesn't spike)
    const k = h / Math.max(0.5, i === 0 || i === n - 1 ? 1 : a[0] * t[0] + a[1] * t[1]);
    L.push([p[i][0] - t[1] * k, p[i][1] + t[0] * k]); Rr.push([p[i][0] + t[1] * k, p[i][1] - t[0] * k]);
  }
  const cap = (c: Pt, from: Pt): Pt[] => { const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]); return [1, 2, 3, 4, 5].map((i) => [c[0] + h * Math.cos(a0 - (Math.PI * i) / 6), c[1] + h * Math.sin(a0 - (Math.PI * i) / 6)] as Pt); };
  const pts = [...L, ...cap(p[n - 1], L[n - 1]), ...Rr.reverse(), ...cap(p[0], Rr[0])].map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)] as Pt);
  return { type: 'poly', pts, round: 0, soft: 0 };
};

