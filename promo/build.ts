// Builds the trailer's page, cue sheet and truth ledger from the icon set itself.
// Fifth cut: walls of icons at a readable size, the four styles sweeping across a wall, badges in use, spatial sound,
// all 663 streaming past, the name; the last frame is the first. The only soundtrack is the icons' own recordings,
// each one whole and alone, so every sound can be heard: no two overlap, except a badge on its own icon.
// Run from the repo root: npx tsx promo/build.ts
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { renderSVG, names, DURATION } from '../src/render';
import { COLORS } from '../src/glyphs';
import { SOUND_STARTS } from '../src/sound-starts';
import type { RenderOptions } from '../src/types';

const OUT = 'promo';
mkdirSync(`${OUT}/media/sound`, { recursive: true });
copyFileSync('web/node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2', `${OUT}/media/inter.woff2`);

const LEN = DURATION / 1000;                       // one icon's motion, in seconds
const first = (n: string) => SOUND_STARTS[n] ?? 0; // when the icon's first sound falls inside its motion
const INK = '#1b1a18', INK2 = '#66625d', NIGHT = '#121110', BLUE = '#2160ff';
const colour = (n: string) => COLORS[n] ?? COLORS[n.replace(/-(dashed|ring|burst|trail|sparkle|drop|file)$/, '')] ?? INK;
const ALL = names();
const known = (list: string[]) => { for (const x of list) if (!ALL.includes(x)) throw new Error(`no icon called ${x}`); return list; };

// ---------- sound ----------
type Cue = { file: string; at: number; peak: number; length?: number; fade?: number; gain: number };
const cues: Cue[] = [];
const copied = new Set<string>(), heard = new Set<string>();
const file = (n: string) => { if (!copied.has(n)) { copyFileSync(`sound/${n}.mp3`, `${OUT}/media/sound/${n}.mp3`); copied.add(n); } heard.add(n); return `media/sound/${n}.mp3`; };
/** The icon's whole sound, laid from the start of its motion so that its first hit lands on `hit`. Returns the motion's start. */
const sound = (n: string, hit: number, gain: number, length?: number) => { const at = +(hit - first(n)).toFixed(3); cues.push({ file: file(n), at, peak: 0, gain, ...(length ? { length } : {}) }); return at; };
/** Where a recording is heard inside its file, in seconds: from its first to its last moment within 30 dB of its loudest. */
const spans = new Map<string, [number, number]>();
const audible = (f: string): [number, number] => {
  if (!spans.has(f)) {
    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `${OUT}/${f}`, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
    const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), e: number[] = [];
    for (let i = 0; i + 80 <= x.length; i += 80) { let q = 0; for (let k = i; k < i + 80; k++) q += x[k] ** 2; e.push(Math.sqrt(q / 80)); }
    const floor = Math.max(...e) * 10 ** (-30 / 20), on = e.findIndex((v) => v > floor), off = e.length - 1 - [...e].reverse().findIndex((v) => v > floor);
    spans.set(f, [on / 100, (off + 1) / 100]);
    // how loud it sounds once the mixer has brought its peak to full scale: its loudest twentieth of a second against its peak sample
    let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v));
    let best = 0; for (let i = 0; i + 5 <= e.length; i++) best = Math.max(best, Math.sqrt((e[i] ** 2 + e[i + 1] ** 2 + e[i + 2] ** 2 + e[i + 3] ** 2 + e[i + 4] ** 2) / 5));
    bodies.set(f, best / (pk + 1e-9));
  }
  return spans.get(f)!;
};
const bodies = new Map<string, number>();

/** An icon's recording as the film draws it, sixty readings a second: how loud each side is (0 to 1) and where it sits from left (-1) to right (1). */
const FX: Record<string, { l: number[]; r: number[]; pan: number[] }> = {};
function measure(name: string) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `sound/${name}.mp3`, '-ac', '2', '-ar', '6000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), L: number[] = [], R: number[] = [];
  for (let i = 0; i + 200 <= x.length; i += 200) {
    let l = 0, r = 0;
    for (let k = i; k < i + 200; k += 2) { l += x[k] ** 2; r += x[k + 1] ** 2; }
    L.push(Math.sqrt(l / 100)); R.push(Math.sqrt(r / 100));
  }
  const top = Math.max(...L, ...R, 1e-6);
  let hl = 0, hr = 0, at = 0;
  FX[name] = {
    l: L.map((v) => +(hl = Math.max(Math.sqrt(v / top), hl * 0.84)).toFixed(3)),   // quick to rise, slower to fall, like a meter
    r: R.map((v) => +(hr = Math.max(Math.sqrt(v / top), hr * 0.84)).toFixed(3)),
    pan: L.map((l, i) => +(at = l + R[i] < top * 0.12 ? at : at + ((R[i] - l) / (R[i] + l) - at) * 0.5).toFixed(3)),
  };
  // before the sound begins it is already where it will begin
  const f = FX[name], k = L.findIndex((l, i) => l + R[i] >= top * 0.12);
  for (let i = 0; i < k; i++) f.pan[i] = f.pan[k];
}

// ---------- icons ----------
let n = 0;
type Win = [number, number];
/** One icon on screen for the given spans of time, its motion starting at each of `plays`. Keyframes are renamed per instance. */
const inst = (name: string, o: RenderOptions, win: Win[], plays: number[], enter: 'cut' | 'roll' | 'pop' = 'cut', extra = '') => {
  const id = `f${++n}`;
  const svg = renderSVG(name, { ...o, animate: 'ready', id }).replaceAll(`ay-${name}-`, `ay-${id}-`).replace('class="ay ', 'class="ay ay-play ');
  return `<span class="ic" data-w="${win.map(([a, b]) => `${a.toFixed(3)}-${b.toFixed(3)}`).join(';')}" data-p="${plays.map((p) => p.toFixed(3)).join(',')}" data-e="${enter}"${extra}>${svg}</span>`;
};
// ---------- when each part begins: every sound in it is heard whole, one after another ----------
const TOUR = known(['camera', 'car', 'umbrella', 'butterfly', 'gamepad', 'music', 'map', 'bird', 'cake', 'alarm', 'coffee', 'heart']);
const TOUR_A = 2.2, STEP = 0.62, TOUR_B = TOUR_A + TOUR.length * STEP;
const F1 = TOUR_B + 0.45;                 // the wall turns over
const WALL_END = F1 + 5.9, BADGE_END = WALL_END + 3.1, SP_END = BADGE_END + 6.6, RIV_A = SP_END, END_A = RIV_A + 4;
const FILM = +(END_A + 5).toFixed(3), LOOP = END_A + 3.6;

// ---------- 0 to 7.9s: the wall. One icon close up, then thirty-two; the wall turns over twice; then the four styles sweep across it ----------
const COLS = 8, ROWS = 4, CELL = 240;
const PAGES = [
  known(['camera', 'rocket', 'gift', 'trophy', 'music', 'lightbulb', 'coin', 'heart', 'plane', 'car', 'bicycle', 'bell', 'gamepad', 'headphones', 'pizza', 'coffee', 'sun', 'cloud-rain', 'umbrella', 'globe', 'compass', 'map', 'calendar', 'alarm', 'paw', 'leaf', 'flower', 'butterfly', 'fish', 'bird', 'cake', 'ice-cream']),
  known(['mail', 'chat', 'phone', 'user', 'smile', 'megaphone', 'robot', 'rss', 'cart', 'bag', 'store', 'wallet', 'credit-card', 'piggy-bank', 'ticket', 'package', 'folder', 'document', 'image', 'video', 'palette', 'brush', 'pen-nib', 'scissors', 'database', 'server', 'cpu', 'code', 'terminal', 'bug', 'flask', 'plug']),
  known(['train', 'bus', 'ship', 'taxi', 'helicopter', 'sailboat', 'hot-air-balloon', 'suitcase', 'hammer', 'wrench', 'toolbox', 'key', 'lock', 'shield', 'crown', 'gem', 'burger', 'donut', 'wine', 'beer', 'cheese', 'apple', 'candle', 'dice', 'planet', 'rainbow', 'snowman', 'volcano', 'palm-tree', 'campfire', 'mushroom', 'tulip']),
];
const HERO = 11, HC = HERO % COLS, HR = Math.floor(HERO / COLS);   // the bell: the film opens and ends close on it
const flip = (k: number, c: number, r: number) => [F1, F1 + 0.75][k] + (c + r) * 0.035;
const sweep = (k: number, c: number) => F1 + 2 + k + c * 0.0625;   // outline, solid, duotone, glass: a column every thirty-second note
const heroStart = sound(PAGES[0][HERO], 0.5, 0.55);
// the rest of the first wall plays outward from the bell as the camera pulls back
const ring = PAGES[0].map((_, i) => i).filter((i) => i !== HERO).sort((a, b) => Math.hypot(a % COLS - HC, Math.floor(a / COLS) - HR) - Math.hypot(b % COLS - HC, Math.floor(b / COLS) - HR));
const rippleAt = (i: number) => 1.0 + ring.indexOf(i) * (1 / 31);
// then, one at a time, a dozen of them play again and are heard, crossing the wall from left to right
const tourHit = new Map(TOUR.map((name, j) => [PAGES[0].indexOf(name), TOUR_A + j * STEP]));
const tourStart = new Map([...tourHit].map(([i, hit]) => [i, sound(PAGES[0][i], hit, 0.6)]));
const cells: string[] = [];
for (let i = 0; i < COLS * ROWS; i++) {
  const c = i % COLS, r = Math.floor(i / COLS), f1 = flip(0, c, r), f2 = flip(1, c, r), [o, s, d, g] = [0, 1, 2, 3].map((k) => sweep(k, c));
  const [a, b, x] = PAGES.map((p) => p[i]);
  cells.push(`<div class="cell" style="left:${c * CELL}px;top:${r * CELL}px"${tourHit.has(i) ? ` data-hit="${tourHit.get(i)!.toFixed(3)}"` : ''}>`
    + inst(a, { variant: 'color' }, [[0, f1], [LOOP, FILM + 1]], [i === HERO ? heroStart : rippleAt(i), ...(tourStart.has(i) ? [tourStart.get(i)!] : [])])
    + inst(b, { variant: 'color' }, [[f1, f2]], [f1], 'roll')
    + inst(x, { variant: 'color' }, [[f2, o], [s, d]], [f2, s], 'roll')
    + inst(x, { variant: 'outline', color: INK }, [[o, s]], [o], 'pop')
    + inst(x, { variant: 'duotone' }, [[d, g]], [d], 'pop')
    + inst(x, { variant: 'glass' }, [[g, WALL_END]], [g], 'pop')
    + `</div>`);
}
// each turn of the wall and each style is heard once, whole: the sound of one icon it brings, in the corner where it starts
[[0, 2], [1, 1]].forEach(([k, i]) => { const x = PAGES[k + 1][i]; sound(x, flip(k, i % COLS, Math.floor(i / COLS)) + first(x), 0.6); });
[0, 1, 2, 3].forEach((k) => { const x = PAGES[2][COLS * k]; sound(x, sweep(k, 0) + first(x), 0.6); });
const wallHTML = `<section class="scene" id="wall" data-a="0" data-b="${WALL_END}"><div class="win"><div class="grid" style="transform-origin:${(HC + 0.5) * CELL}px ${(HR + 0.5) * CELL}px">${cells.join('')}</div></div></section>`;

// ---------- 7.9 to 11s: badges. Eight icons in use; four already carry one, and a badge arrives on each of the others in turn, heard ----------
const BADGES: [string, string | number, number | null][] = [['bell', 1, WALL_END + 0.1], ['calendar', 'dot', null], ['cart', 'check', WALL_END + 0.85], ['folder', 'x', null], ['chat', 'new', null], ['mail', '99+', WALL_END + 1.6], ['shield', 'alert', null], ['user', 'plus', WALL_END + 2.35]];
const badgeCols = BADGES.map(([name, mark, hit], k) => {
  const pos = `left:${220 + (k % 4) * 400}px;top:${k < 4 ? 110 : 500}px`;
  if (hit === null) return `<div class="big b" style="${pos}">${inst(name, { variant: 'color', badge: mark, badgeColor: 'own' }, [[WALL_END, BADGE_END]], [])}</div>`;
  const start = sound(name, hit, 0.55);
  // as in the package: the badge's sound comes 0.4s into the motion, quieter than the icon's own
  const kind = typeof mark === 'number' || !['plus', 'minus', 'check', 'x', 'alert', 'dot'].includes(String(mark)) ? 'text' : String(mark);
  copyFileSync(`sound/badge--${kind}.mp3`, `${OUT}/media/sound/badge--${kind}.mp3`);
  cues.push({ file: `media/sound/badge--${kind}.mp3`, at: +(start + 0.4).toFixed(3), peak: 0, gain: 0.42 });
  return `<div class="big b" style="${pos}">${inst(name, { variant: 'color' }, [[WALL_END, start]], [])}${inst(name, { variant: 'color', badge: mark, badgeColor: 'own' }, [[start, BADGE_END]], [start])}</div>`;
});
const badgeHTML = `<section class="scene" id="badges" data-a="${WALL_END}" data-b="${BADGE_END}">${badgeCols.join('')}</section>`;

// ---------- in the dark: a listener inside a sphere of points. The headphones' own clicks land in one ear, then the other;
// then two recordings travel round the front of the listener. Each point lights with the level that has reached it from the sound,
// travelling outward, the left points with the left channel and the right points with the right ----------
const LISTENER = 'headphones', TRAVELLERS = known(['signature', 'share']);
const SPH = { cx: 960, cy: 490, R: 400, orbit: 450, below: 150, D: 1900, v: 2200 };
const lStart = sound(LISTENER, BADGE_END + 1.0, 0.8);
measure(LISTENER);
const travel = TRAVELLERS.map((name, k) => { const start = sound(name, BADGE_END + [3.0, 4.9][k], 0.85); measure(name); return { name, start }; });
const spatialHTML = `<section class="scene dark" id="spatial" data-a="${BADGE_END}" data-b="${SP_END}">
<canvas id="dots" width="1920" height="1080"></canvas>
<div class="listener" data-fx="${LISTENER}" data-start="${lStart}" data-c="${colour(LISTENER)}">${inst(LISTENER, { variant: 'color' }, [[BADGE_END, SP_END]], [lStart])}</div>
${travel.map(({ name, start }) => `<div class="tr" data-fx="${name}" data-start="${start}" data-c="${colour(name)}">${inst(name, { variant: 'color' }, [[BADGE_END, SP_END]], [start])}</div>`).join('')}
</section>`;

// ---------- 15 to 19.6s: all of them. Five rows stream past in turn directions and settle; the count runs up with them ----------
const PER = Math.ceil(ALL.length / 5), PITCH = 190, STRIP = PER * PITCH, TRAVEL = (PER - 10) * PITCH, RIV_SETTLE = RIV_A + 3, RIV_B = RIV_A + 4.6;
const LAND = 'party';
const pool = ALL.filter((x) => x !== LAND);
const rowsOf = [0, 1, 2, 3, 4].map((r) => Array.from({ length: PER }, (_, i) => pool[(r * PER + i) % pool.length]));
// rows 0, 2, 4 end on their right-hand end, rows 1, 3 on their left: the icon in the middle of the middle row at the end is the party popper
const endFirst = (r: number) => (r % 2 === 0 ? PER - 10 : 0);
rowsOf[2][endFirst(2) + 5] = LAND;
const landStart = sound(LAND, RIV_SETTLE, 0.75);
const rows = rowsOf.map((list, r) => `<div class="river" data-r="${r}" style="top:${44 + r * 176}px;width:${STRIP}px">` + list.map((name, i) => {
  const still = i >= endFirst(r) && i <= endFirst(r) + 9, x = 30 + i * PITCH;
  // only the icons that come to rest on screen need to move; the rest pass as pictures
  const start = name === LAND ? landStart : RIV_SETTLE + 0.25 + Math.hypot(i - endFirst(r) - 4.5, (r - 2) * 1.2) * 0.07;
  return still ? `<span class="rv" style="left:${x}px">${inst(name, { variant: 'color' }, [[RIV_A, RIV_B + 0.1]], [start])}</span>` : `<span class="rv" style="left:${x}px">${renderSVG(name, { variant: 'color', id: `r${r}_${i}` })}</span>`;
}).join('') + `</div>`);
// the rush is heard once, as wind, where the rows are fastest
sound('wind', RIV_A + 1.2, 0.5);
const riverHTML = `<section class="scene" id="rivers" data-a="${RIV_A}" data-b="${RIV_B}"><div class="win2">${rows.join('')}</div></section>`;

// ---------- 19 to 22.9s: the name, with the four icons of the site's headline; then back to the bell ----------
const flourish = known(['send-trail', 'heart-burst', 'bell-ring', 'coins']);
const encore = flourish.map((name, i) => { const hit = END_A + 0.5 + i * 0.25; if (i === 0) sound(name, hit, 0.6); return `<span class="e" data-hit="${hit}">${inst(name, { variant: 'color' }, [[END_A, FILM]], [hit - first(name)])}</span>`; });
const mark = (s: number) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><rect width="48" height="48" rx="12" fill="${BLUE}"/><g fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;
const endHTML = `<section class="scene clear" id="end" data-a="${END_A}" data-b="${LOOP + 0.35}"><div class="in"><div class="again">${encore.join('')}</div><div class="brand">${mark(170)}<span>ayanicons</span></div><p class="url">icons.ayangabryl.com</p></div></section>`;

// the caption under the picture: what is being shown, in a word or two
const CAPS: [number, string][] = [[0, ''], [F1 + 2, 'Outline'], [F1 + 3, 'Solid'], [F1 + 4, 'Duotone'], [F1 + 5, 'Glass'], [WALL_END, 'Badges'], [BADGE_END, 'Spatial sound'], [RIV_A, '<b id="num">0</b> icons'], [END_A, '']];

const css = `
@font-face{font-family:Inter;src:url(media/inter.woff2) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#000;overflow:hidden}
body{font-family:Inter,system-ui,sans-serif;font-weight:500;font-feature-settings:"cv11","ss03";-webkit-font-smoothing:antialiased;color:${INK}}
#stage{position:absolute;width:1920px;height:1080px;transform-origin:0 0;overflow:hidden;background:#fff}
.scene{position:absolute;inset:0;visibility:hidden;background:#fff}
.scene.dark{background:${NIGHT}}
.scene.clear{background:transparent}
.ic{position:absolute;inset:0;display:flex;visibility:hidden}
.ic svg{width:100%;height:100%;display:block}
/* every icon is held on the frame the film asks for: paused, and moved through its motion by a delay */
#stage svg.ay *{animation-play-state:paused!important;animation-delay:var(--ad,0s)!important}

.win{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden}
.grid{position:absolute;left:0;top:0;width:1920px;height:${ROWS * CELL}px}
.cell{position:absolute;width:${CELL}px;height:${CELL}px}
.cell .ic{inset:40px}

.big{position:absolute;top:290px;width:320px;height:320px}
.big.b{width:280px;height:280px}
.dark .big{top:200px}
#dots{position:absolute;inset:0;width:1920px;height:1080px}
.listener{position:absolute;left:${SPH.cx - 120}px;top:${SPH.cy - 120}px;width:240px;height:240px}
.tr{position:absolute;left:0;top:0;width:150px;height:150px;opacity:0;transform-origin:75px 75px}
.win2{position:absolute;left:0;top:0;width:1920px;height:960px;overflow:hidden}
.river{position:absolute;left:0;height:150px}
.rv{position:absolute;top:0;width:150px;height:150px}
.rv>svg{width:100%;height:100%;display:block}
.rv .ic{visibility:visible}

#end .in{position:absolute;inset:0}
#end .again{position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center;gap:54px}
#end .e{position:relative;width:140px;height:140px}
#end .brand{position:absolute;left:0;right:0;top:390px;display:flex;justify-content:center;align-items:center;gap:46px;font-size:216px;letter-spacing:-.05em;line-height:1}
#end .url{position:absolute;left:0;right:0;top:700px;text-align:center;font-size:50px;letter-spacing:-.02em;color:${INK2}}

#cap{position:absolute;left:64px;bottom:0;height:120px;display:flex;align-items:center;font-size:84px;letter-spacing:-.045em;transform-origin:0 50%;white-space:nowrap}
#cap b{font-weight:500;font-variant-numeric:tabular-nums;display:inline-block;min-width:2.05em;margin-right:.18em}
#bug{position:absolute;right:64px;bottom:0;height:120px;display:flex;align-items:center;gap:14px;font-size:40px;letter-spacing:-.03em;color:${INK2}}

#hud{position:fixed;left:0;right:0;bottom:0;display:flex;gap:14px;align-items:center;padding:12px 18px;background:rgba(0,0,0,.6);color:#aaa;font:13px ui-monospace,Menlo,monospace;z-index:10}
#hud input{flex:1}
#hud button{background:#222;color:#ddd;border:0;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer}
body.render #hud{display:none}
`;

const js = `
const FILM = {duration: ${FILM}, width: 1920, height: 1080, bpm: 120};
window.__film = FILM;
const LEN = ${LEN}, LOOP = ${LOOP}, CAPS = ${JSON.stringify(CAPS)}, FX = ${JSON.stringify(FX)};
const TOUR_A = ${TOUR_A}, TOUR_B = ${TOUR_B}, STEP = ${STEP}, RIV_A = ${RIV_A}, RIV_SETTLE = ${RIV_SETTLE}, TRAVEL = ${TRAVEL}, TOTAL = ${ALL.length}, END_A = ${END_A}, NIGHT_A = ${BADGE_END}, NIGHT_B = ${SP_END};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = { out5: p => 1 - (1 - p) ** 5, out: p => 1 - (1 - p) ** 3, in: p => p ** 3, inOut: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2 };

const scenes = $$('.scene').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, on: false }));
const SC = new Map(scenes.map(s => [s.el, s]));
const ICONS = $$('.ic').map(el => ({ el, svg: el.firstElementChild, scene: SC.get(el.closest('.scene')), enter: el.dataset.e,
  w: el.dataset.w.split(';').map(x => x.split('-').map(Number)), p: el.dataset.p ? el.dataset.p.split(',').map(Number) : [] }));
const grid = $('#wall .grid'), wall = SC.get($('#wall'));
const cap = $('#cap'), bug = $('#bug');
const SPH = ${JSON.stringify(SPH)};
const LIS = { fx: $('#spatial .listener').dataset.fx, start: +$('#spatial .listener').dataset.start, c: $('#spatial .listener').dataset.c };
const TR = $$('#spatial .tr').map(el => ({ el, fx: el.dataset.fx, start: +el.dataset.start, c: el.dataset.c }));
const TOURC = $$('#wall .cell[data-hit]').map(el => ({ el, hit: +el.dataset.hit })), CELLS = $$('#wall .cell');
const cv = $('#dots'), g2 = cv.getContext('2d');
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
for (const s of [LIS, ...TR]) s.rgb = rgb(s.c);
/** Points spread evenly over a sphere. */
const PTS = Array.from({ length: 2400 }, (_, i) => { const y = 1 - 2 * (i + .5) / 2400, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)); return [Math.cos(a) * r * SPH.R, y * SPH.R, Math.sin(a) * r * SPH.R]; });
/** Where a sound at balance p sits: the listener's own clicks at its ears; a travelling sound on the front of a ring below and around it. */
const place = (s, p) => s === LIS ? [p * 135, 0, 0] : [SPH.orbit * Math.sin(p * Math.PI / 2), SPH.below, SPH.orbit * Math.cos(p * Math.PI / 2)];
const proj = ([x, y, z]) => { const k = SPH.D / (SPH.D - z); return [SPH.cx + x * k, SPH.cy + y * k, k]; };
function dots(t) {
  g2.clearRect(0, 0, 1920, 1080);
  const turn = (t - NIGHT_A) * .2, tilt = -.38, ct = Math.cos(turn), st = Math.sin(turn), cx = Math.cos(tilt), sx = Math.sin(tilt);
  const fade = E.out(prog(t, NIGHT_A, NIGHT_A + .5)) * (1 - E.in(prog(t, NIGHT_B - .35, NIGHT_B)));
  // where each sound is, and how loud it has been, a frame at a time
  const src = [];
  for (const s of [LIS, ...TR]) { const f = FX[s.fx], i = Math.floor((t - s.start) * 60); if (i < -30 || i > f.l.length + 90) continue; src.push({ s, f, at: place(s, at(f.pan, i)) }); }
  const list = PTS.map(([x, y, z]) => { const x1 = x * ct + z * st, z1 = -x * st + z * ct, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx; return [x1, y1, z2]; }).sort((a, b) => a[2] - b[2]);
  for (const q of list) {
    const [px, py, k] = proj(q), depth = (q[2] / SPH.R + 1) / 2, u = clamp((q[0] / SPH.R + 1) / 2);
    let lit = 0, R = 0, G = 0, B = 0;
    for (const { s, f, at: o } of src) {
      const d = Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]), i = Math.floor((t - d / SPH.v - s.start) * 60);
      if (i < 0 || i >= f.l.length) continue;
      const lv = 2.2 * (at(f.l, i) * (1 - u) + at(f.r, i) * u) ** 1.5 / (1 + (d / 380) ** 2);
      lit += lv; R += lv * s.rgb[0]; G += lv * s.rgb[1]; B += lv * s.rgb[2];
    }
    const a = (.12 + .4 * depth + Math.min(1, lit) * .6) * fade;
    const w = Math.min(1, lit * 1.6), cr = lit ? R / lit : 225, cg = lit ? G / lit : 232, cb = lit ? B / lit : 255;
    g2.fillStyle = 'rgba(' + Math.round(225 + (cr - 225) * w) + ',' + Math.round(232 + (cg - 232) * w) + ',' + Math.round(255 + (cb - 255) * w) + ',' + a.toFixed(3) + ')';
    g2.beginPath(); g2.arc(px, py, (1.9 + 2.4 * Math.min(1, lit)) * k, 0, 6.2832); g2.fill();
  }
  // each travelling sound: its icon where the sound is, a soft light under it, and the path it has taken
  for (const s of TR) {
    const f = FX[s.fx], i = Math.floor((t - s.start) * 60), n = f.pan.length;
    const vis = E.out(prog(t, s.start - .5, s.start - .1)) * (1 - E.in(prog(t, s.start + n / 60 + .1, s.start + n / 60 + .5))) * fade;
    const [x, y, k] = proj(place(s, at(f.pan, i))), lv = i >= 0 && i < n ? Math.max(f.l[i], f.r[i]) : 0;
    s.el.style.opacity = vis.toFixed(3);
    s.el.style.transform = 'translate(' + (x - 75).toFixed(1) + 'px,' + (y - 75).toFixed(1) + 'px) scale(' + (k * .95).toFixed(3) + ')';
    if (vis > 0) {
      const gr = g2.createRadialGradient(x, y, 0, x, y, 120 * k);
      gr.addColorStop(0, 'rgba(' + s.rgb.join(',') + ',' + (.1 + .3 * lv) * vis + ')'); gr.addColorStop(1, 'rgba(' + s.rgb.join(',') + ',0)');
      g2.fillStyle = gr; g2.beginPath(); g2.arc(x, y, 120 * k, 0, 6.2832); g2.fill();
      g2.strokeStyle = 'rgba(' + s.rgb.join(',') + ',' + (.55 * vis) + ')'; g2.lineWidth = 3; g2.lineCap = 'round'; g2.beginPath();
      for (let j = 0; j <= Math.min(Math.max(i, 0), n - 1); j++) { const [a, b] = proj(place(s, f.pan[j])); j ? g2.lineTo(a, b) : g2.moveTo(a, b); }
      g2.stroke();
    }
  }
}
const rivers = $$('.river').map(el => ({ el, r: +el.dataset.r })), blur = $('#hbv');
const endIn = $('#end .in'), again = $$('#end .e').map(el => ({ el, hit: +el.dataset.hit })), brand = $('#end .brand'), url = $('#end .url');
const at = (a, i) => a[Math.max(0, Math.min(a.length - 1, i))] || 0;

function render(t) {
  const back = t >= LOOP;   // the wall returns, close on the bell, for the loop
  for (const s of scenes) { s.on = (t >= s.a && t < s.b) || (s === wall && back); s.el.style.visibility = s.on ? 'visible' : 'hidden'; }

  // every icon on screen: there or not, on the frame of its motion that this moment calls for, and arriving the way its scene asks
  for (const ic of ICONS) {
    if (!ic.scene.on) continue;
    let since = -1; for (const [a, b] of ic.w) if (t >= a && t < b) since = t - a;
    ic.el.style.visibility = since < 0 ? 'hidden' : 'inherit';
    if (since < 0) continue;
    let start = -1; for (const p of ic.p) if (p <= t) start = p;
    const local = start < 0 ? 0 : t - start;
    ic.svg.style.setProperty('--ad', local <= 0 || local >= LEN ? '0s' : (-local).toFixed(4) + 's');
    if (ic.enter === 'roll') { const p = E.out5(prog(since, 0, .22)); ic.el.style.opacity = p; ic.el.style.transform = 'translateY(' + ((1 - p) * 70) + 'px)'; }
    else if (ic.enter === 'pop') { const p = E.out5(prog(since, 0, .2)); ic.el.style.opacity = Math.min(1, since / .05); ic.el.style.transform = 'scale(' + (.78 + .22 * p) + ')'; }
  }

  // the wall's camera: close on one icon, then all thirty-two; and the same move backwards at the very end
  if (wall.on) {
    const p = back ? 1 - E.inOut(prog(t, LOOP + .25, FILM.duration - .1)) : E.inOut(prog(t, .9, 1.9)), s = 3.4 + (1 - 3.4) * p;
    grid.style.transform = 'translate(' + (120 * (1 - p)) + 'px,' + (120 * (1 - p)) + 'px) scale(' + s + ')';
    wall.el.style.opacity = back ? E.out(prog(t, LOOP + .1, LOOP + .4)) : 1;
  }

  // the caption: a word or two under the picture, landing with each change
  let ci = 0; for (let i = 0; i < CAPS.length; i++) if (CAPS[i][0] <= t) ci = i;
  if (cap.dataset.i !== String(ci)) { cap.innerHTML = CAPS[ci][1]; cap.dataset.i = String(ci); }
  const night = t >= NIGHT_A && t < NIGHT_B;
  cap.style.color = night ? '#fff' : '${INK}'; bug.style.color = night ? 'rgba(255,255,255,.7)' : '${INK2}';
  cap.style.transform = 'scale(' + (1 + .1 * (1 - E.out5(prog(t, CAPS[ci][0], CAPS[ci][0] + .35)))) + ')';
  bug.style.opacity = t >= END_A ? 1 - prog(t, END_A, END_A + .3) : prog(t, 1.5, 1.9);

  if (t >= NIGHT_A && t < NIGHT_B) dots(t);

  // the tour: the rest of the wall steps back while each icon in turn plays and is heard
  if (wall.on) {
    const dim = E.out(prog(t, TOUR_A - .4, TOUR_A - .1)) * (1 - E.out(prog(t, TOUR_B, TOUR_B + .35)));
    for (const c of CELLS) { c.style.opacity = dim ? (1 - .62 * dim).toFixed(3) : ''; c.style.transform = ''; }
    if (dim) for (const c of TOURC) {
      const on = t >= c.hit - .12 && t < c.hit - .12 + STEP;
      if (!on) continue;
      const up = E.out5(prog(t, c.hit - .12, c.hit + .05)) * (1 - E.inOut(prog(t, c.hit + .25, c.hit - .12 + STEP)));
      c.el.style.opacity = (1 - .62 * dim + .62 * dim * Math.max(up, .0001)).toFixed(3); c.el.style.transform = 'scale(' + (1 + .14 * up * dim).toFixed(3) + ')';
    }
  }

  // the rows: a rush that eases to rest; then they part for the name
  const rp = prog(t, RIV_A, RIV_SETTLE), re = E.inOut(rp), speed = Math.abs(E.inOut(prog(t + 1 / 120, RIV_A, RIV_SETTLE)) - E.inOut(prog(t - 1 / 120, RIV_A, RIV_SETTLE))) * TRAVEL;   // pixels a frame
  blur.setAttribute('stdDeviation', Math.min(46, speed * .45).toFixed(1) + ' 0');
  const part = E.inOut(prog(t, END_A, END_A + .55));
  for (const rv of rivers) {
    const x = rv.r % 2 === 0 ? -TRAVEL * re : -TRAVEL * (1 - re), away = rv.r < 2 ? -1 : rv.r > 2 ? 1 : 0;
    rv.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (away * part * 760) + 'px)';
    rv.el.style.opacity = away === 0 ? 1 - part : 1;
    rv.el.style.filter = speed > 1.5 ? 'url(#hb)' : 'none';
  }
  const num = $('#num'); if (num) num.textContent = Math.round(TOTAL * re);

  // the name; then it leaves for the loop
  if (t >= END_A) {
    for (const a of again) { const p = E.out5(prog(t, a.hit - .08, a.hit + .18)); a.el.style.opacity = t >= a.hit - .08 ? 1 : 0; a.el.style.transform = 'scale(' + (.6 + .4 * p) + ')'; }
    brand.style.opacity = t >= END_A + .5 ? 1 : 0; brand.style.transform = 'scale(' + (1 + .1 * (1 - E.out5(prog(t, END_A + .5, END_A + .9)))) + ')';
    { const p = E.out5(prog(t, END_A + 1.3, END_A + 1.8)); url.style.opacity = p; url.style.transform = 'translateY(' + ((1 - p) * 20) + 'px)'; }
    const q = E.in(prog(t, LOOP, LOOP + .3));
    endIn.style.opacity = 1 - q; endIn.style.transform = 'translateY(' + (-q * 160) + 'px)';
  }
}

function fit() { const s = Math.min(innerWidth / FILM.width, innerHeight / FILM.height), st = $('#stage');
  st.style.transform = 'scale(' + s + ')'; st.style.left = (innerWidth - FILM.width * s) / 2 + 'px'; st.style.top = (innerHeight - FILM.height * s) / 2 + 'px'; }
const RENDER = new URLSearchParams(location.search).has('render');
if (RENDER) document.body.classList.add('render');
addEventListener('resize', fit); fit();
$('#scrub').max = FILM.duration;
let playing = !RENDER, t0 = performance.now(), cur = 0;
const audio = RENDER ? null : new Audio('mix.m4a');
function go(t) { cur = t; render(t); $('#scrub').value = t; $('#time').textContent = t.toFixed(2); }
window.__seek = t => { render(t); return true; };
window.__ready = document.fonts.ready;
function tick(now) { if (playing) { cur = ((now - t0) / 1000) % FILM.duration; go(cur); } requestAnimationFrame(tick); }
$('#play').onclick = () => { playing = !playing; $('#play').textContent = playing ? 'Pause' : 'Play'; t0 = performance.now() - cur * 1000;
  if (audio) { if (playing) { audio.currentTime = cur; audio.play().catch(() => {}); } else audio.pause(); } };
$('#scrub').oninput = e => { playing = false; audio?.pause(); $('#play').textContent = 'Play'; go(+e.target.value); };
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); $('#play').click(); } });
window.__ready.then(() => { t0 = performance.now(); if (!RENDER) requestAnimationFrame(tick); else render(0); });
`;

const defs = `<svg width="0" height="0" style="position:absolute"><filter id="hb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur id="hbv" stdDeviation="0 0"/></filter></svg>`;
writeFileSync(`${OUT}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ayanicons trailer</title><style>${css}</style></head><body>${defs}<div id="stage">${badgeHTML}${spatialHTML}${riverHTML}${wallHTML}${endHTML}<p id="cap"></p><div id="bug">${mark(44)}ayanicons</div></div><div id="hud"><button id="play">Pause</button><input id="scrub" type="range" min="0" step="0.01"><span id="time">0.00</span></div><script>${js}</script></body></html>\n`);

// level the sounds by how loud they sound, not by their peaks, so a soft one is not lost after a loud one
{
  for (const c of cues) audible(c.file);
  const sorted = cues.map((c) => bodies.get(c.file)!).sort((a, b) => a - b), ref = sorted[Math.floor(sorted.length / 2)];
  for (const c of cues) c.gain = +(c.gain * Math.max(0.55, Math.min(2, (ref / bodies.get(c.file)!) ** 0.8))).toFixed(3);
}
// every sound whole and alone: none starts until the one before has finished, except a badge's pop over its own icon
{
  const heardAt = cues.map((c) => { const [a, b] = audible(c.file); return { c, a: c.at + a, b: c.at + b }; }).sort((x, y) => x.a - y.a);
  for (let i = 1; i < heardAt.length; i++) {
    const p = heardAt[i - 1], q = heardAt[i];
    if (q.a < p.b + 0.08 && !q.c.file.includes('badge--') && !p.c.file.includes('badge--')) throw new Error(`${q.c.file} at ${q.a.toFixed(2)}s starts before ${p.c.file} ends at ${p.b.toFixed(2)}s`);
  }
  console.log(heardAt.map((h) => `${h.a.toFixed(2)}-${h.b.toFixed(2)} ${h.c.file.replace('media/sound/', '')}`).join('\n'));
}
writeFileSync(`${OUT}/cues.json`, JSON.stringify({ duration: FILM, bpm: 120, video: 'film.silent.mp4', out: 'film.mp4', sfx: cues.sort((a, b) => a.at - b.at), sfx_duck_db: 0, loudness: { lufs: -19.2, true_peak: -1.5 } }, null, 1));

const shownOnWall = new Set(PAGES.flat()).size;
writeFileSync(`${OUT}/claims.json`, JSON.stringify([
  { time: 0.5, text: 'Each icon moves as shown', kind: 'measured', source: 'renderSVG() from src/render.ts, the package\'s own drawing and keyframes, seeked frame by frame; nothing is redrawn for the film' },
  { time: F1 + 2, text: 'Outline, Solid, Duotone, Glass', kind: 'quoted', source: 'VARIANTS in src/render.ts; Glass is shown without the web\'s blur layer, as in the SVG files' },
  { time: WALL_END + 0.1, text: 'Badges: a count, a tick, a plus, 99+', kind: 'measured', source: 'renderSVG() with the badge option at ayanicons 0.1.10, with the package\'s own badge sounds placed 0.4s into the motion as src/sound.ts does' },
  { time: BADGE_END + 1, text: 'Spatial sound. A travelling icon is drawn where its sound sits between left and right, on the front of a ring around the listener; each point of the sphere lights with the level of the channel on its side, delayed by its distance from the sound', kind: 'measured', source: 'the left and right levels of that icon\'s own file, read sixty times a second; scripts/sounds.ts gives every hit a place or a sweep between the speakers. It is stereo placement inside each recording, not positioning by where an icon is on a page' },
  { time: RIV_A + 3, text: `${ALL.length} icons`, kind: 'measured', source: `names().length in src/render.ts at ayanicons 0.1.10; all of them are in the five rows that stream past (${shownOnWall} more are shown on the walls)` },
  { time: END_A + 0.5, text: 'ayanicons, icons.ayangabryl.com', kind: 'quoted', source: 'the package name and the live site' },
  { time: 0, text: 'No music and no voice', kind: 'measured', source: `cues.json: its ${cues.length} cues are icons\' own files from sound/ and the package\'s badge sounds, some cut short. Icons heard: ${[...heard].sort().join(', ')}` },
], null, 1));
console.log(`trailer page written: ${shownOnWall} icons on the walls, ${ALL.length} in the rows, ${cues.length} sound cues from ${heard.size} icons`);
