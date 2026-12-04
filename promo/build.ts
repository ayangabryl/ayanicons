// Builds the trailer's page, cue sheet and truth ledger from the icon set itself.
// Third cut: walls of icons at a readable size, the four styles sweeping across a wall, badges in use, spatial sound,
// all 663 streaming past, the name; the last frame is the first. The only soundtrack is the icons' own recordings.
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
/** An icon's recording, decoded: left and right, 44,100 readings a second. */
const pcm = new Map<string, Float32Array>();
const decoded = (n: string) => {
  if (!pcm.has(n)) { const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `sound/${n}.mp3`, '-ac', '2', '-ar', '44100', '-f', 'f32le', '-'], { maxBuffer: 1 << 27 }); pcm.set(n, new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))); }
  return pcm.get(n)!;
};
/**
 * Only the first hit of an icon's sound, starting on `hit`, as its own short file so the mixer levels the hit itself.
 * The cut is made here, sample by sample, from where the sound really begins: it is aimed at `first`, but a recording
 * can start a few hundredths later, and a seek into an MP3 is not exact enough for a hit this short.
 */
const tick = (n: string, hit: number, gain: number, length: number) => {
  const out = `media/sound/tick-${n}-${Math.round(length * 1000)}.wav`;
  if (!copied.has(out)) {
    const x = decoded(n), SR = 44100, frames = x.length / 2;
    let top = 0; for (const v of x) top = Math.max(top, Math.abs(v));
    let i = Math.max(0, Math.round((first(n) - 0.04) * SR)); const from = i;
    while (i < frames && Math.max(Math.abs(x[2 * i]), Math.abs(x[2 * i + 1])) < top * 0.08) i++;
    if (i >= frames || (i - from) / SR > 0.3) i = Math.round(first(n) * SR);
    i = Math.max(0, i - Math.round(0.002 * SR));
    const len = Math.min(frames - i, Math.round(length * SR)), data = Buffer.alloc(len * 4), head = Buffer.alloc(44);
    for (let k = 0; k < len * 2; k++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[2 * i + k])) * 32767), k * 2);
    head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22);
    head.writeUInt32LE(SR, 24); head.writeUInt32LE(SR * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(data.length, 40);
    writeFileSync(`${OUT}/${out}`, Buffer.concat([head, data]));
    copied.add(out);
  }
  heard.add(n);
  cues.push({ file: out, at: +hit.toFixed(4), peak: 0, fade: 0.003, gain });
};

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
const FILM = 24, LOOP = 22.6;

// ---------- 0 to 7.9s: the wall. One icon close up, then thirty-two; the wall turns over twice; then the four styles sweep across it ----------
const COLS = 8, ROWS = 4, CELL = 240;
const PAGES = [
  known(['camera', 'rocket', 'gift', 'trophy', 'music', 'lightbulb', 'coin', 'heart', 'plane', 'car', 'bicycle', 'bell', 'gamepad', 'headphones', 'pizza', 'coffee', 'sun', 'cloud-rain', 'umbrella', 'globe', 'compass', 'map', 'calendar', 'alarm', 'paw', 'leaf', 'flower', 'butterfly', 'fish', 'bird', 'cake', 'ice-cream']),
  known(['mail', 'chat', 'phone', 'user', 'smile', 'megaphone', 'robot', 'rss', 'cart', 'bag', 'store', 'wallet', 'credit-card', 'piggy-bank', 'ticket', 'package', 'folder', 'document', 'image', 'video', 'palette', 'brush', 'pen-nib', 'scissors', 'database', 'server', 'cpu', 'code', 'terminal', 'bug', 'flask', 'plug']),
  known(['train', 'bus', 'ship', 'taxi', 'helicopter', 'sailboat', 'hot-air-balloon', 'suitcase', 'hammer', 'wrench', 'toolbox', 'key', 'lock', 'shield', 'crown', 'gem', 'burger', 'donut', 'wine', 'beer', 'cheese', 'apple', 'candle', 'dice', 'planet', 'rainbow', 'snowman', 'volcano', 'palm-tree', 'campfire', 'mushroom', 'tulip']),
];
const HERO = 11, HC = HERO % COLS, HR = Math.floor(HERO / COLS);   // the bell: the film opens and ends close on it
const WALL_END = 7.9;
const flip = (k: number, c: number, r: number) => [2.0, 2.75][k] + (c + r) * 0.035;
const sweep = (k: number, c: number) => 4 + k + c * 0.0625;   // outline, solid, duotone, glass: a column every thirty-second note
const heroStart = sound(PAGES[0][HERO], 0.5, 0.7);
// the rest of the first wall plays outward from the bell as the camera pulls back
const ring = PAGES[0].map((_, i) => i).filter((i) => i !== HERO).sort((a, b) => Math.hypot(a % COLS - HC, Math.floor(a / COLS) - HR) - Math.hypot(b % COLS - HC, Math.floor(b / COLS) - HR));
const rippleAt = (i: number) => 1.0 + ring.indexOf(i) * (1 / 31);
for (let j = 0; j < 8; j++) { const i = ring[Math.round(j * 31 / 8)]; tick(PAGES[0][i], 1.0 + j * 0.125, 0.2 + j * 0.012, 0.11); }
const cells: string[] = [];
for (let i = 0; i < COLS * ROWS; i++) {
  const c = i % COLS, r = Math.floor(i / COLS), f1 = flip(0, c, r), f2 = flip(1, c, r), [o, s, d, g] = [0, 1, 2, 3].map((k) => sweep(k, c));
  const [a, b, x] = PAGES.map((p) => p[i]);
  cells.push(`<div class="cell" style="left:${c * CELL}px;top:${r * CELL}px">`
    + inst(a, { variant: 'color' }, [[0, f1], [LOOP, FILM + 1]], [i === HERO ? heroStart : rippleAt(i)])
    + inst(b, { variant: 'color' }, [[f1, f2]], [f1], 'roll')
    + inst(x, { variant: 'color' }, [[f2, o], [s, d]], [f2, s], 'roll')
    + inst(x, { variant: 'outline', color: INK }, [[o, s]], [o], 'pop')
    + inst(x, { variant: 'duotone' }, [[d, g]], [d], 'pop')
    + inst(x, { variant: 'glass' }, [[g, WALL_END]], [g], 'pop')
    + `</div>`);
}
// each turn of the wall and each sweep is heard as a short run of the icons it brings
[0, 1].forEach((k) => { for (let j = 0; j < 6; j++) tick(PAGES[k + 1][j * 5 + 1], [2.0, 2.75][k] + j * 0.0625, 0.2 + j * 0.02, 0.09); });
[0, 1, 2, 3].forEach((k) => { for (let c = 0; c < COLS; c++) tick(PAGES[2][COLS * ((k + c) % ROWS) + c], sweep(k, c), 0.2 + c * 0.014, 0.09); });
const wallHTML = `<section class="scene" id="wall" data-a="0" data-b="${WALL_END}"><div class="win"><div class="grid" style="transform-origin:${(HC + 0.5) * CELL}px ${(HR + 0.5) * CELL}px">${cells.join('')}</div></div></section>`;

// ---------- 7.9 to 11s: badges. Four icons in use; a badge arrives on one of them every half second, with the badge's own sound ----------
const BADGES: [string, (string | number)[]][] = [['bell', [1, 2, 3]], ['cart', ['check']], ['user', ['plus']], ['mail', ['99+']], ['calendar', ['dot']], ['folder', ['x']], ['chat', ['new']], ['shield', ['alert']]];
const EVENTS: [number, number, number][] = [[8.0, 0, 0], [8.25, 4, 0], [8.5, 1, 0], [8.75, 5, 0], [9.0, 0, 1], [9.25, 6, 0], [9.5, 2, 0], [9.75, 7, 0], [10.0, 0, 2], [10.5, 3, 0]];   // time, icon, which badge
const BADGE_END = 11;
const badgeCols = BADGES.map(([name, marks], k) => {
  const mine = EVENTS.filter((e) => e[1] === k).map((e) => ({ hit: e[0], start: +(e[0] - first(name)).toFixed(3), mark: marks[e[2]] }));
  let html = inst(name, { variant: 'color' }, [[WALL_END, mine[0].start]], []);
  mine.forEach((m, j) => {
    sound(name, m.hit, 0.55, 0.5);
    // as in the package: the badge's sound comes 0.4s into the motion, quieter than the icon's own
    const kind = typeof m.mark === 'number' || !['plus', 'minus', 'check', 'x', 'alert', 'dot'].includes(String(m.mark)) ? 'text' : String(m.mark);
    copyFileSync(`sound/badge--${kind}.mp3`, `${OUT}/media/sound/badge--${kind}.mp3`);
    cues.push({ file: `media/sound/badge--${kind}.mp3`, at: +(m.start + 0.4).toFixed(3), peak: 0, gain: 0.42 });
    html += inst(name, { variant: 'color', badge: m.mark, badgeColor: 'own' }, [[m.start, mine[j + 1]?.start ?? BADGE_END]], [m.start]);
  });
  return `<div class="big b" style="left:${220 + (k % 4) * 400}px;top:${k < 4 ? 110 : 500}px">${html}</div>`;
});
const badgeHTML = `<section class="scene" id="badges" data-a="${WALL_END}" data-b="${BADGE_END}">${badgeCols.join('')}</section>`;

// ---------- 11 to 15s, in the dark: four icons whose own recordings travel between the speakers ----------
const SPATIAL = known(['shooting-star', 'truck', 'signature', 'share']), SP_END = 15;
const spatialCols = SPATIAL.map((name, k) => {
  const hit = 11.5 + k, start = sound(name, hit, 0.8);
  measure(name);
  return `<div class="big" style="left:${170 + k * 420}px" data-fx="${name}" data-start="${start}" data-c="${colour(name)}">${inst(name, { variant: 'color' }, [[BADGE_END, SP_END]], [start])}</div>`;
});
const spatialHTML = `<section class="scene dark" id="spatial" data-a="${BADGE_END}" data-b="${SP_END}"><div class="edge l"></div><div class="edge r"></div>${spatialCols.join('')}<div class="stereo"><i></i><b class="dot"></b><span>L</span><span>R</span></div></section>`;

// ---------- 15 to 19.6s: all of them. Five rows stream past in turn directions and settle; the count runs up with them ----------
const PER = Math.ceil(ALL.length / 5), PITCH = 190, STRIP = PER * PITCH, TRAVEL = (PER - 10) * PITCH, RIV_A = SP_END, RIV_SETTLE = 18, RIV_B = 19.6;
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
// the rush is heard as a run of first hits, thick where the rows are fastest
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
for (let k = 1, last = -1; k <= 30; k++) {
  let lo = 0, hi = 1; for (let j = 0; j < 30; j++) { const m = (lo + hi) / 2; if (ease(m) < k / 31) lo = m; else hi = m; }
  const t = RIV_A + lo * (RIV_SETTLE - RIV_A - 0.15); if (t - last < 0.045) continue; last = t;
  tick(pool[(k * 21) % pool.length], t, 0.15 + 0.1 * Math.sin(Math.PI * lo), 0.07);
}
const riverHTML = `<section class="scene" id="rivers" data-a="${RIV_A}" data-b="${RIV_B}"><div class="win2">${rows.join('')}</div></section>`;

// ---------- 19 to 22.9s: the name, with the four icons of the site's headline; then back to the bell ----------
const END_A = 19, flourish = known(['send-trail', 'heart-burst', 'bell-ring', 'coins']);
const encore = flourish.map((name, i) => { const hit = 19.5 + i * 0.25; tick(name, hit, 0.4, 0.22); return `<span class="e" data-hit="${hit}">${inst(name, { variant: 'color' }, [[END_A, FILM]], [hit - first(name)])}</span>`; });
const mark = (s: number) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><rect width="48" height="48" rx="12" fill="${BLUE}"/><g fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;
const endHTML = `<section class="scene clear" id="end" data-a="${END_A}" data-b="${LOOP + 0.35}"><div class="in"><div class="again">${encore.join('')}</div><div class="brand">${mark(170)}<span>ayanicons</span></div><p class="url">icons.ayangabryl.com</p></div></section>`;

// the caption under the picture: what is being shown, in a word or two
const CAPS: [number, string][] = [[0, ''], [4, 'Outline'], [5, 'Solid'], [6, 'Duotone'], [7, 'Glass'], [WALL_END, 'Badges'], [BADGE_END, 'Spatial sound'], [RIV_A, '<b id="num">0</b> icons'], [END_A, '']];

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
.edge{position:absolute;top:0;bottom:120px;width:420px;opacity:0}
.edge.l{left:0}
.edge.r{right:0}
.stereo{position:absolute;left:170px;top:640px;width:1580px;height:140px;font-size:52px;letter-spacing:-.02em;color:rgba(255,255,255,.72)}
.stereo i{position:absolute;left:0;right:0;top:25px;height:6px;border-radius:3px;background:rgba(255,255,255,.22)}
.stereo .dot{position:absolute;left:762px;top:0;width:56px;height:56px;border-radius:50%}
.stereo span{position:absolute;top:76px}
.stereo span:last-child{right:0}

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
const RIV_A = ${RIV_A}, RIV_SETTLE = ${RIV_SETTLE}, TRAVEL = ${TRAVEL}, TOTAL = ${ALL.length}, END_A = ${END_A}, NIGHT_A = ${BADGE_END}, NIGHT_B = ${SP_END};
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
const SP = $$('#spatial .big').map(el => ({ el, fx: el.dataset.fx, start: +el.dataset.start, c: el.dataset.c })), dot = $('#spatial .dot'), edgeL = $('#spatial .edge.l'), edgeR = $('#spatial .edge.r');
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

  // spatial sound: the playing icon is lit, the dot is where its sound is, and each side of the frame glows with that side's level
  let live = null; for (const s of SP) if (t >= s.start) live = s;
  for (const s of SP) s.el.style.opacity = s === live ? 1 : t >= s.start ? .55 : .3;
  if (live) {
    const i = Math.floor((t - live.start) * 60), f = FX[live.fx], l = at(f.l, i), r = at(f.r, i), lv = Math.max(l, r);
    dot.style.background = live.c; dot.style.transform = 'translateX(' + (at(f.pan, i) * 762).toFixed(1) + 'px) scale(' + (.7 + .5 * lv).toFixed(3) + ')'; dot.style.opacity = .5 + .5 * Math.min(1, lv * 2);
    edgeL.style.background = 'linear-gradient(90deg,' + live.c + ',transparent)'; edgeR.style.background = 'linear-gradient(270deg,' + live.c + ',transparent)';
    edgeL.style.opacity = (.75 * l).toFixed(3); edgeR.style.opacity = (.75 * r).toFixed(3);
  } else { dot.style.opacity = .3; edgeL.style.opacity = edgeR.style.opacity = 0; }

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
    brand.style.opacity = t >= 19.5 ? 1 : 0; brand.style.transform = 'scale(' + (1 + .1 * (1 - E.out5(prog(t, 19.5, 19.9)))) + ')';
    { const p = E.out5(prog(t, 20.3, 20.8)); url.style.opacity = p; url.style.transform = 'translateY(' + ((1 - p) * 20) + 'px)'; }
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

writeFileSync(`${OUT}/cues.json`, JSON.stringify({ duration: FILM, bpm: 120, video: 'film.silent.mp4', out: 'film.mp4', sfx: cues.sort((a, b) => a.at - b.at), sfx_duck_db: 0, loudness: { lufs: -14, true_peak: -1.5 } }, null, 1));

const shownOnWall = new Set(PAGES.flat()).size;
writeFileSync(`${OUT}/claims.json`, JSON.stringify([
  { time: 0.5, text: 'Each icon moves as shown', kind: 'measured', source: 'renderSVG() from src/render.ts, the package\'s own drawing and keyframes, seeked frame by frame; nothing is redrawn for the film' },
  { time: 4, text: 'Outline, Solid, Duotone, Glass', kind: 'quoted', source: 'VARIANTS in src/render.ts; Glass is shown without the web\'s blur layer, as in the SVG files' },
  { time: 8, text: 'Badges: a count, a tick, a plus, 99+', kind: 'measured', source: 'renderSVG() with the badge option at ayanicons 0.1.10, with the package\'s own badge sounds placed 0.4s into the motion as src/sound.ts does' },
  { time: 11.5, text: 'Spatial sound. The dot shows where each sound sits between left and right, and each side of the frame glows with that side\'s level', kind: 'measured', source: 'the left and right levels of that icon\'s own file, read sixty times a second; scripts/sounds.ts gives every hit a place or a sweep between the speakers. It is stereo placement inside each recording, not positioning by where an icon is on a page' },
  { time: 18, text: `${ALL.length} icons`, kind: 'measured', source: `names().length in src/render.ts at ayanicons 0.1.10; all of them are in the five rows that stream past (${shownOnWall} more are shown on the walls)` },
  { time: 19.5, text: 'ayanicons, icons.ayangabryl.com', kind: 'quoted', source: 'the package name and the live site' },
  { time: 0, text: 'No music and no voice', kind: 'measured', source: `cues.json: its ${cues.length} cues are icons\' own files from sound/ and the package\'s badge sounds, some cut short. Icons heard: ${[...heard].sort().join(', ')}` },
], null, 1));
console.log(`trailer page written: ${shownOnWall} icons on the walls, ${ALL.length} in the rows, ${cues.length} sound cues from ${heard.size} icons`);
