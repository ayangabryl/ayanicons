// Builds the trailer's page, cue sheet and truth ledger from the icon set itself.
// One giant icon and one giant word per shot; the only soundtrack is the icons' own recordings; the last frame is the first.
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

type Cue = { file: string; at: number; peak: number; from?: number; length?: number; fade?: number; gain: number };
const cues: Cue[] = [];
const used = new Set<string>();
const file = (n: string) => { if (!used.has(n)) { copyFileSync(`sound/${n}.mp3`, `${OUT}/media/sound/${n}.mp3`); used.add(n); } return `media/sound/${n}.mp3`; };
/** The icon's whole sound, laid from the start of its motion so that its first hit lands on `hit`. Returns the motion's start. */
const sound = (n: string, hit: number, gain: number, length?: number) => { const at = +(hit - first(n)).toFixed(3); cues.push({ file: file(n), at, peak: 0, gain, ...(length ? { length } : {}) }); return at; };
/** Only the first hit of an icon's sound, starting on `hit`: for a fast run. */
const tick = (n: string, hit: number, gain: number, length: number) => {
  const out = `media/sound/tick-${n}-${Math.round(length * 1000)}.wav`;
  if (!used.has(out)) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', first(n).toFixed(3), '-t', length.toFixed(3), '-i', `sound/${n}.mp3`, `${OUT}/${out}`]); used.add(out); ticked.add(n); }
  cues.push({ file: out, at: +hit.toFixed(4), peak: 0, fade: 0.004, gain });
};
const ticked = new Set<string>();

/** An icon's recording as the film draws it, sixty readings a second: how loud it is (0 to 1) and where it sits from left (-1) to right (1). */
const FX: Record<string, { lv: number[]; pan: number[] }> = {};
function measure(name: string) {
  if (FX[name]) return name;
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `sound/${name}.mp3`, '-ac', '2', '-ar', '6000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), lv: number[] = [], pan: number[] = [];
  for (let i = 0; i + 200 <= x.length; i += 200) {
    let l = 0, r = 0;
    for (let k = i; k < i + 200; k += 2) { l += x[k] ** 2; r += x[k + 1] ** 2; }
    l = Math.sqrt(l / 100); r = Math.sqrt(r / 100);
    lv.push(l + r); pan.push(l + r > 1e-4 ? (r - l) / (r + l) : NaN);
  }
  const top = Math.max(...lv, 1e-6);
  let held = 0, at = 0;
  FX[name] = {
    lv: lv.map((v) => +(held = Math.max(Math.sqrt(v / top), held * 0.84)).toFixed(3)),   // quick to rise, slower to fall, like a meter
    pan: pan.map((p, i) => +(at = Number.isNaN(p) || lv[i] < top * 0.06 ? at : at + (p - at) * 0.5).toFixed(3)),
  };
  return name;
}

let n = 0;
/** One icon, ready to be seeked to any moment of its motion. Keyframes are renamed per instance. */
const icon = (name: string, o: RenderOptions, start: number) => {
  const id = `f${++n}`;
  const svg = renderSVG(name, { ...o, animate: 'ready', id }).replaceAll(`ay-${name}-`, `ay-${id}-`).replace('class="ay ', 'class="ay ay-play ');
  return `<span class="ic" data-start="${start.toFixed(3)}">${svg}</span>`;
};
const tint = (hex: string, a: number) => `color-mix(in srgb, ${hex} ${Math.round(a * 100)}%, transparent)`;

// ---------- shots: one giant word, one giant icon ----------
type Shot = { a: number; word: string; size: number; wordAt: number; name: string; o: RenderOptions; start: number; cut: number; dark?: boolean; stereo?: boolean };
const shots: Shot[] = [];

// 0 to 4s: the site's headline as four cuts. Each icon is on screen a moment before its beat and hits on it; its word lands with the hit
// the bell rings long, so it sits a little lower under the coins that follow
([['Send.', 'send-trail', 0.7], ['Like.', 'heart-burst', 0.7], ['Ring.', 'bell-ring', 0.5], ['Pay.', 'coins', 0.7]] as const).forEach(([word, name, gain], k) => {
  const hit = 0.5 + k, start = sound(name, hit, gain);
  shots.push({ a: k === 0 ? 0 : start - 0.06, word, size: 330, wordAt: hit, name, o: { variant: 'color' }, start, cut: 9 });
});

// 4.5 to 8.5s: one icon stuttered through the four styles, a hit every half second, then a second icon
const STYLES: [string, RenderOptions][] = [['Outline', { variant: 'outline', color: INK }], ['Solid', { variant: 'solid', color: 'own' }], ['Duotone', { variant: 'duotone' }], ['Glass', { variant: 'glass' }]];
['gift', 'trash'].forEach((name, i) => STYLES.forEach(([word, o], j) => {
  const hit = 4.5 + (i * 4 + j) * 0.5, start = sound(name, hit, 0.62, 0.47);   // cut before the next one starts
  shots.push({ a: start - 0.02, word, size: 230, wordAt: hit, name, o, start, cut: 0.47 });
}));

// 9 to 12.9s, in the dark: four icons whose own recordings travel between the speakers; a dot shows where each sound is
['shooting-star', 'truck', 'signature', 'share'].forEach((name, k) => {
  const hit = 9 + k, start = sound(name, hit, 0.8);
  shots.push({ a: start - 0.06, word: 'Spatial<br>sound.', size: 230, wordAt: 9, name, o: { variant: 'color' }, start, cut: 9, dark: true, stereo: true });
});

const COUNT_A = 12.92, END_A = 16.3, FILM = 20, LOOP = 19.45;
const shotHTML = shots.map((s, k) => {
  const b = shots[k + 1]?.a ?? COUNT_A, c = colour(s.name);
  measure(s.name);
  return `<section class="shot${s.dark ? ' dark' : ''}${s.stereo ? ' sp' : ''}" data-a="${s.a.toFixed(3)}" data-b="${b.toFixed(3)}" data-word="${s.wordAt}" data-fx="${s.name}" data-cut="${s.cut.toFixed(3)}">`
    + `<div class="halo" style="background:${tint(c, s.dark ? 0.26 : 0.15)}"></div>${icon(s.name, s.o, s.start)}<p class="word" style="font-size:${s.size}px">${s.word}</p>`
    + (s.stereo ? `<div class="stereo"><i></i><b class="dot" style="background:${c}"></b><span>L</span><span>R</span></div>` : '') + `</section>`;
});

// ---------- 12.9 to 16.3s: every icon, one after another in the same large slot, as the number runs up to them ----------
const OPEN = ['camera', 'hammer', 'dice', 'wine', 'bolt', 'tooth', 'coin', 'lock'], LAST = 'party';
const order = [...OPEN, ...names().filter((x) => !OPEN.includes(x) && x !== LAST), LAST];
const RAMP = (order.length - 8 - 12) / 1.5 ** 3;
/** How many icons have been shown by time t: eight on the sixteenth notes, then faster and faster to the last on 15.5s. */
const shown = (t: number) => (t < 13 ? 1 : t < 14 ? 1 + Math.floor((t - 13) / 0.125) : Math.min(order.length, 8 + Math.floor(8 * (t - 14) + RAMP * (t - 14) ** 3)));
OPEN.forEach((name, i) => tick(name, 13 + i * 0.125, 0.34, 0.12));
// the run speeds up with the slot: each tick is the first sound of the icon on screen at that moment
for (let k = 0; k < 21; k++) { const t = 14 + k * 0.0625; tick(order[shown(t) - 1], t, +(0.14 + k * 0.008).toFixed(3), 0.07); }
const landing = sound(LAST, 15.5, 0.8);
measure(LAST);
const slot = order.map((name, i) => {
  const live = i < 8 || name === LAST, id = `s${i}`, start = name === LAST ? landing : 13 + i * 0.125 - first(name);
  const svg = live ? renderSVG(name, { variant: 'color', animate: 'ready', id }).replaceAll(`ay-${name}-`, `ay-${id}-`).replace('class="ay ', 'class="ay ay-play ') : renderSVG(name, { variant: 'color', id });
  return { h: svg, c: colour(name), ...(live ? { s: +start.toFixed(3) } : {}) };
});
const countHTML = `<section class="scene" id="count"><div class="halo"></div><span class="ic" id="slot"></span><p class="word" id="num">1</p><p class="unit">icons</p></section>`;

// ---------- 16.3 to 20s: the name; then the first shot slides back in, so the film ends on its own first frame ----------
const mark = `<svg viewBox="0 0 48 48" width="170" height="170"><rect width="48" height="48" rx="12" fill="${BLUE}"/><g fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;
const encore = (['send-trail', 'heart-burst', 'bell-ring', 'coins'] as const).map((name, i) => { const hit = 16.5 + i * 0.25; tick(name, hit, 0.4, 0.22); return `<span data-hit="${hit}">${icon(name, { variant: 'color' }, hit - first(name))}</span>`; });
const endHTML = `<section class="scene" id="end"><div class="in"><div class="again">${encore.join('')}</div><div class="brand">${mark}<span>ayanicons</span></div><p class="url">icons.ayangabryl.com</p></div></section>`;

const css = `
@font-face{font-family:Inter;src:url(media/inter.woff2) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#000;overflow:hidden}
body{font-family:Inter,system-ui,sans-serif;font-weight:500;font-feature-settings:"cv11","ss03";-webkit-font-smoothing:antialiased;color:${INK}}
#stage{position:absolute;width:1920px;height:1080px;transform-origin:0 0;overflow:hidden;background:#fff}
.shot,.scene{position:absolute;inset:0;visibility:hidden;background:#fff}
.shot.dark{background:${NIGHT};color:#fff}
.ic{position:absolute;left:1110px;top:230px;width:620px;height:620px;display:flex}
.ic svg{width:100%;height:100%;display:block}
.halo{position:absolute;left:1020px;top:140px;width:800px;height:800px;border-radius:50%}
.word{position:absolute;left:150px;top:0;height:1080px;display:flex;align-items:center;font-weight:500;letter-spacing:-.05em;line-height:.98;transform-origin:0 50%;white-space:nowrap}
/* every icon is held on the frame the film asks for: paused, and moved through its motion by a delay */
#stage svg.ay *{animation-play-state:paused!important;animation-delay:var(--ad,0s)!important}

.sp .ic{top:150px}
.sp .halo{top:60px}
.stereo{position:absolute;left:1110px;top:856px;width:620px;height:120px;font-size:46px;color:rgba(255,255,255,.7)}
.stereo i{position:absolute;left:0;right:0;top:19px;height:6px;border-radius:3px;background:rgba(255,255,255,.24)}
.stereo .dot{position:absolute;left:288px;top:0;width:44px;height:44px;border-radius:50%}
.stereo span{position:absolute;top:58px}
.stereo span:last-child{right:0}

#count .halo{background:${tint(INK, 0.1)}}
#count #num{font-size:420px;font-variant-numeric:tabular-nums;letter-spacing:-.06em;top:-80px}
#count .unit{position:absolute;left:162px;top:690px;font-size:130px;letter-spacing:-.045em;color:${INK2}}

#end .in{position:absolute;inset:0}
#end .again{position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center;gap:54px}
#end .again > span{position:relative;width:140px;height:140px}
#end .again .ic{position:absolute;inset:0;width:auto;height:auto}
#end .brand{position:absolute;left:0;right:0;top:390px;display:flex;justify-content:center;align-items:center;gap:46px;font-size:216px;letter-spacing:-.05em;line-height:1}
#end .url{position:absolute;left:0;right:0;top:700px;text-align:center;font-size:50px;letter-spacing:-.02em;color:${INK2}}

#hud{position:fixed;left:0;right:0;bottom:0;display:flex;gap:14px;align-items:center;padding:12px 18px;background:rgba(0,0,0,.6);color:#aaa;font:13px ui-monospace,Menlo,monospace;z-index:10}
#hud input{flex:1}
#hud button{background:#222;color:#ddd;border:0;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer}
body.render #hud{display:none}
`;

const js = `
const FILM = {duration: ${FILM}, width: 1920, height: 1080, bpm: 120};
window.__film = FILM;
const LEN = ${LEN}, COUNT_A = ${COUNT_A}, END_A = ${END_A}, LOOP = ${LOOP}, RAMP = ${RAMP};
const FX = ${JSON.stringify(FX)};
const SLOT = ${JSON.stringify(slot)};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = { out5: p => 1 - (1 - p) ** 5, out: p => 1 - (1 - p) ** 3, in: p => p ** 3 };
const seek = (ic, local) => ic.firstElementChild.style.setProperty('--ad', local <= 0 || local >= LEN ? '0s' : (-local).toFixed(4) + 's');
const level = (fx, local, cut) => local < 0 || local >= cut ? 0 : (FX[fx].lv[Math.min(FX[fx].lv.length - 1, Math.floor(local * 60))] || 0);
// a word lands with its hit: there at once, a touch large, and settling
const slam = (el, t, at) => { el.style.opacity = t >= at ? 1 : 0; el.style.transform = 'scale(' + (1 + .12 * (1 - E.out5(prog(t, at, at + .4)))) + ')'; };
const pulse = (halo, lv) => { halo.style.transform = 'scale(' + (.78 + .36 * lv).toFixed(4) + ')'; };

const SHOTS = $$('.shot').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, wordAt: +el.dataset.word, fx: el.dataset.fx, cut: +el.dataset.cut, ic: $('.ic', el), start: +$('.ic', el).dataset.start, word: $('.word', el), halo: $('.halo', el), dot: $('.dot', el) }));
const count = $('#count'), slot = $('#slot'), num = $('#num'), chalo = $('#count .halo');
const end = $('#end'), endIn = $('#end .in'), again = $$('#end .again > span').map(el => ({ el, hit: +el.dataset.hit, ic: $('.ic', el) })), brand = $('#end .brand'), url = $('#end .url');
const shown = t => t < 13 ? 1 : t < 14 ? 1 + Math.floor((t - 13) / .125) : Math.min(SLOT.length, 8 + Math.floor(8 * (t - 14) + RAMP * (t - 14) ** 3));
let slotAt = -1;

function render(t) {
  SHOTS.forEach((s, k) => {
    // the first shot comes back at the very end, without its word: the film's last frame is its first
    const back = k === 0 && t >= LOOP, on = (t >= s.a && t < s.b) || back;
    s.el.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    const local = back ? 0 : t - s.start, lv = back ? 0 : level(s.fx, local, s.cut);
    seek(s.ic, local); pulse(s.halo, lv);
    if (back) { s.word.style.opacity = 0; const p = E.out5(prog(t, LOOP + .24, LOOP + .52)); s.ic.style.opacity = s.halo.style.opacity = p; s.ic.style.transform = 'translateY(' + ((1 - p) * 220) + 'px)'; }
    else { slam(s.word, t, s.wordAt); s.ic.style.opacity = s.halo.style.opacity = 1; s.ic.style.transform = 'none'; }
    if (s.dot) { const a = FX[s.fx].pan, p = local < 0 ? a[0] : a[Math.min(a.length - 1, Math.floor(local * 60))]; s.dot.style.transform = 'translateX(' + (p * 288).toFixed(2) + 'px) scale(' + (.75 + .6 * lv).toFixed(3) + ')'; s.dot.style.opacity = .45 + .55 * Math.min(1, lv * 2); }
  });

  // the slot: the number is how many icons have been through it
  const onCount = t >= COUNT_A && t < END_A;
  count.style.visibility = onCount ? 'visible' : 'hidden';
  if (onCount) {
    const i = shown(t), it = SLOT[i - 1];
    if (i !== slotAt) { slot.innerHTML = it.h; slotAt = i; }
    if (it.s !== undefined) seek(slot, t - it.s);
    num.textContent = i;
    const beat = t >= 13 && t < 14 ? 1 - ((t - 13) / .125) % 1 : 0, landed = i === SLOT.length;
    const lv = landed ? level('party', t - it.s, 9) : .3 + .5 * beat * beat;
    chalo.style.background = 'color-mix(in srgb, ' + it.c + ' 15%, transparent)'; pulse(chalo, lv);
    slot.style.transform = 'scale(' + (1 + .07 * beat * beat) + ')';
    const pop = landed ? Math.max(0, 1 - (t - 15.5) / .45) : 0;
    num.style.transform = 'scale(' + (1 + .09 * pop * pop) + ')'; num.style.opacity = 1;
  } else slotAt = -1;

  // the name, then away for the loop
  const onEnd = t >= END_A;
  end.style.visibility = onEnd ? 'visible' : 'hidden';
  end.style.background = t >= LOOP ? 'transparent' : '#fff';   // the first shot shows through as the name leaves
  if (onEnd) {
    for (const a of again) { const st = +a.ic.dataset.start; seek(a.ic, t - st); const p = E.out5(prog(t, st - .05, st + .2)); a.el.style.opacity = t >= st - .05 ? 1 : 0; a.el.style.transform = 'scale(' + (.6 + .4 * p) + ')'; }
    slam(brand, t, 16.5); brand.style.transformOrigin = '50% 50%';
    { const p = E.out5(prog(t, 17.3, 17.8)); url.style.opacity = p; url.style.transform = 'translateY(' + ((1 - p) * 20) + 'px)'; }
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

writeFileSync(`${OUT}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ayanicons trailer</title><style>${css}</style></head><body><div id="stage">${shotHTML.join('')}${countHTML}${endHTML}</div><div id="hud"><button id="play">Pause</button><input id="scrub" type="range" min="0" step="0.01"><span id="time">0.00</span></div><script>${js}</script></body></html>\n`);

writeFileSync(`${OUT}/cues.json`, JSON.stringify({ duration: FILM, bpm: 120, video: 'film.silent.mp4', out: 'film.mp4', sfx: cues.sort((a, b) => a.at - b.at), sfx_duck_db: 0, loudness: { lufs: -14, true_peak: -1.5 } }, null, 1));

const sounds = [...new Set([...used].filter((u) => !u.includes('/')).concat([...ticked]))].sort();
writeFileSync(`${OUT}/claims.json`, JSON.stringify([
  { time: 0.5, text: 'Send. Like. Ring. Pay.', kind: 'copy', source: 'the four verbs of the headline of icons.ayangabryl.com (web/src/components/Hero.astro)' },
  { time: 0.5, text: 'Each icon moves as shown', kind: 'measured', source: 'renderSVG() from src/render.ts, the package\'s own drawing and keyframes, seeked frame by frame; nothing is redrawn for the film' },
  { time: 0.5, text: 'The disc behind each icon swells with its sound', kind: 'measured', source: 'the level of that icon\'s own file in sound/, read sixty times a second by promo/build.ts' },
  { time: 4.5, text: 'Outline. Solid. Duotone. Glass.', kind: 'quoted', source: 'VARIANTS in src/render.ts; Glass is shown without the web\'s blur layer, as in the SVG files' },
  { time: 9, text: 'Spatial sound. The dot shows where each sound sits between left and right', kind: 'measured', source: 'the left and right balance of that icon\'s own file, read sixty times a second; scripts/sounds.ts gives every hit a place or a sweep between the speakers, and 148 icons\' scores carry a sweep. It is stereo placement inside each recording, not positioning by where an icon is on a page' },
  { time: 15.5, text: `${order.length}`, kind: 'measured', source: 'names().length in src/render.ts at ayanicons 0.1.10; every one passes through the slot, in the set\'s order after eight chosen to open and with the party popper kept for last' },
  { time: 16.5, text: 'ayanicons, icons.ayangabryl.com', kind: 'quoted', source: 'the package name and the live site' },
  { time: 0, text: 'No music and no voice', kind: 'measured', source: `cues.json: its ${cues.length} cues are these icons\' own files from sound/, some cut short: ${sounds.join(', ')}` },
], null, 1));
console.log(`trailer page written: ${shots.length} shots, ${order.length} icons through the slot, ${cues.length} sound cues from ${sounds.length} icons`);
