// The rules every icon must keep, checked by machine before anyone looks at a sheet: it has a colour, a use, a group
// and a sound; its motion ends where it began and is more than a press; every sound lands on a moment of its motion.
// Args: names (comma separated) or nothing for all. Exits 1 if any listed icon breaks a rule.
import { readFileSync } from 'node:fs';
import { GLYPHS, COLORS, FRAMES } from '../src/glyphs';
import { USES } from '../src/guide';
import { GROUPS } from '../src/groups';
import { names } from '../src/render';
import type { Item, Key, Part, Pose } from '../src/types';

const list = (process.argv[2]?.split(',') ?? names()) as string[];
const scores = JSON.parse(readFileSync('sound/scores.json', 'utf8')) as Record<string, { at: number[]; src: string[] }>;
const grouped = new Set(Object.values(GROUPS).flat() as string[]);
const near = (a: number, b: number) => Math.abs(a - b) < 0.011;
const kinds = (p: Pose) => [p.dx || p.dy ? 'move' : '', p.r ? 'turn' : '', p.o !== undefined && p.o !== 1 ? 'fade' : '', p.d !== undefined && p.d !== 1 ? 'draw' : '', Array.isArray(p.s) ? 'squash' : p.s !== undefined && p.s !== 1 ? 'scale' : ''].filter(Boolean);
const partsOf = (i: Item): Part[] => (i.type === 'group' ? i.parts : [i as Part]);
let failed = 0;
for (const n of list) {
  const items = (GLYPHS as Record<string, Item[]>)[n], flags: string[] = [];
  if (!items) { console.log(`${n}: no drawing`); failed++; continue; }
  if (!COLORS[n]) flags.push('no colour');
  if (!(USES as Record<string, string>)[n]) flags.push('no use');
  if (!grouped.has(n)) flags.push('no group');
  const moving = items.filter((i) => i.k?.length);
  if (!moving.length) flags.push('nothing moves');
  const used = new Set<string>(), frames = new Set<number>();
  let last = 0;
  for (const i of moving) {
    const k = i.k as Key[], first = k[0][1], end = k[k.length - 1][1];
    k.forEach(([t, p]) => { if (t > 0) frames.add(t); kinds(p).forEach((x) => used.add(x)); });
    last = Math.max(last, k[k.length - 1][0]);
    if (k.some(([t], j) => j > 0 && t <= k[j - 1][0])) flags.push('keyframes out of order');
    // it ends as it began: in place, at size, as visible and as drawn; a turn may end on a symmetry of the shape
    if (!near(end.dx ?? 0, first.dx ?? 0) || !near(end.dy ?? 0, first.dy ?? 0)) flags.push('ends out of place');
    if (JSON.stringify(end.s ?? 1) !== JSON.stringify(first.s ?? 1)) flags.push('ends at another size');
    if (!near(end.o ?? 1, first.o ?? 1)) flags.push('ends faded');
    if (!near(end.d ?? 1, first.d ?? 1)) flags.push('ends half drawn');
    const turn = (end.r ?? 0) - (first.r ?? 0);
    if (turn % 45 !== 0 && turn % 36 !== 0 && turn % 30 !== 0) flags.push(`ends turned ${turn}`);
  }
  if (last > FRAMES) flags.push(`runs to frame ${last}, past ${FRAMES}`);
  if (moving.length && last < 20) flags.push(`over by frame ${last}: too brief to read`);
  // a press-and-spring says nothing about the thing: something must move, turn, draw, fade or squash
  if (moving.length && [...used].every((x) => x === 'scale')) flags.push('only scales: a generic press');
  for (const i of items) for (const p of partsOf(i)) {
    if ((p.type === 'line' || p.type === 'curve') && p.w < 2.2) flags.push(`a ${p.w} line: too thin at 20px`);
    if (p.type === 'circle' && p.r < 1.6 && !i.hole) flags.push(`a dot of radius ${p.r}: too small at 20px`);
  }
  // glass keeps the icon's shape: a drawing made only of strokes needs a glass form, or it is a few thin threads
  const strokesOnly = items.every((i) => partsOf(i).every((p) => p.type === 'line' || p.type === 'curve'));
  if (strokesOnly && !items.some((i) => i.glass)) flags.push('only strokes and no glass form');
  const sc = scores[n];
  if (!sc?.at.length) flags.push('no sound');
  else {
    for (const at of sc.at) if (![...frames].some((f) => Math.abs(f - at) <= 1)) flags.push(`a sound at frame ${at} where no part starts, turns or lands`);
    if (Math.max(...sc.at) > last) flags.push('a sound after the motion ends');
    if (!sc.src.some((s) => s === n || s.startsWith(`${n}.`))) flags.push('no recording of its own');
  }
  const uniq = [...new Set(flags)];
  if (uniq.length) { failed++; console.log(`${n}: ${uniq.join('; ')}`); }
}
console.log(`${list.length} icons linted, ${failed} with problems`);
process.exit(failed ? 1 : 0);
