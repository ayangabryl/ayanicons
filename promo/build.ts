// Builds the promo film's page, cue sheet and truth ledger from the icon set itself.
// Run from the repo root: npx tsx promo/build.ts
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { renderSVG, names, DURATION } from '../src/render';
import { SOUND_STARTS } from '../src/sound-starts';
import type { RenderOptions } from '../src/types';

const OUT = 'promo';
mkdirSync(`${OUT}/media/sound`, { recursive: true });
copyFileSync('web/node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2', `${OUT}/media/inter.woff2`);

const LEN = DURATION / 1000;                       // one icon's motion, in seconds
const first = (n: string) => SOUND_STARTS[n] ?? 0; // when the icon's first sound falls inside its motion
const INK = '#1b1a18', INK2 = '#66625d', BLUE = '#2160ff';

type Cue = { file: string; at: number; peak: number; from?: number; length?: number; gain: number };
const cues: Cue[] = [];
const used = new Set<string>();
const file = (n: string) => { if (!used.has(n)) { copyFileSync(`sound/${n}.mp3`, `${OUT}/media/sound/${n}.mp3`); used.add(n); } return `media/sound/${n}.mp3`; };
/** The icon's whole sound, laid from the start of its motion so that its first hit lands on `hit`. Returns the motion's start. */
const sound = (n: string, hit: number, gain: number, length?: number) => { const at = +(hit - first(n)).toFixed(3); cues.push({ file: file(n), at, peak: 0, gain, ...(length ? { length } : {}) }); return at; };
/** Only the first hit of an icon's sound, starting on `hit`: for a fast run. */
const tick = (n: string, hit: number, gain: number, length: number) => cues.push({ file: file(n), at: hit, peak: first(n), from: first(n), length, gain });

let n = 0;
/** One icon, ready to be seeked: `plays` are the film times its motion starts. Keyframes are renamed per instance. */
const icon = (name: string, o: RenderOptions, plays: number[], cls = '', data = '') => {
  const id = `f${++n}`;
  const svg = renderSVG(name, { ...o, animate: 'ready', id }).replaceAll(`ay-${name}-`, `ay-${id}-`).replace('class="ay ', 'class="ay ay-play ');
  return `<span class="ic ${cls}" data-plays="${plays.map((p) => p.toFixed(3)).join(',')}"${data}>${svg}</span>`;
};

// ---------- 0 to 4s: the claim, built a word at a time; each icon plays as its word lands ----------
// the bell rings long: it sits a little lower so the coins that follow are heard over it
const WORDS: [string, string, number, number][] = [['send,', 'send-trail', 0.5, 0.7], ['like,', 'heart-burst', 1.0, 0.7], ['ring', 'bell-ring', 1.5, 0.45], ['pay.', 'coins', 2.0, 0.7]];
const groups: string[] = [`<span class="g" data-in="0.05">Icons that</span> `];
WORDS.forEach(([w, name, hit, gain], i) => {
  const at = sound(name, hit, gain);
  if (i === 2) groups.push('<br>');
  if (i === 3) groups.push(`<span class="g" data-in="1.72">and</span> `);
  groups.push(`<span class="g w" data-in="${(at - 0.12).toFixed(3)}">${icon(name, { variant: 'color' }, [at])}${w}</span> `);
});
const s1 = `<section class="scene" id="s1" data-a="0" data-b="4"><h1>${groups.join('')}</h1></section>`;

// ---------- 4 to 8s: one icon in the four styles; a new icon rolls in for every downbeat ----------
const STYLES: [string, RenderOptions][] = [['Outline', { variant: 'outline', color: INK }], ['Solid', { variant: 'solid', color: 'own' }], ['Duotone', { variant: 'duotone' }], ['Glass', { variant: 'glass' }]];
const SETS = ['lightbulb', 'trash', 'rocket', 'gift'];
const sets = SETS.map((name, k) => {
  const at = sound(name, 4 + k, 0.7, 0.95);   // the four styles move together, so the icon is heard once
  return `<div class="set" data-hit="${4 + k}">${STYLES.map(([, o]) => `<div class="col">${icon(name, o, [at])}</div>`).join('')}</div>`;
});
const s2 = `<section class="scene" id="s2" data-a="4" data-b="8">${sets.join('')}<div class="labels">${STYLES.map(([l]) => `<span>${l}</span>`).join('')}</div></section>`;

// ---------- 8 to 16s: one world. Eight icons played like a pattern, then the camera pulls back from them to the whole set ----------
// icons whose sound is one hit, each cut before the next beat so every step is heard on its own
const ROW = ['hammer', 'dice', 'wine', 'tooth', 'beer', 'gamepad', 'droplet', 'ice-cream'];
const COLS = 39, CELL = 44, ROW_AT = 8, COL_AT = 15;   // the eight sit in the middle row of the grid
const rest = names().filter((x) => !ROW.includes(x));
const ALL = [...rest.slice(0, ROW_AT * COLS + COL_AT), ...ROW, ...rest.slice(ROW_AT * COLS + COL_AT)];
const ROWS = Math.ceil(ALL.length / COLS);
const cx = COL_AT + ROW.length / 2 - 0.5, cy = ROW_AT;
const grid = ALL.map((name, i) => {
  const c = i % COLS, r = Math.floor(i / COLS), k = ROW.indexOf(name), far = Math.hypot(c - cx, (r - cy) * 1.4);
  const wave = [12.35 + far * 0.055, 14.35 + (c + r) * 0.028];
  if (k < 0) return icon(name, { variant: 'color' }, wave, '', ` data-far="${far.toFixed(2)}"`);
  const hit = 8 + k * 0.5;
  return icon(name, { variant: 'color' }, [sound(name, hit, 0.7, first(name) + 0.46), ...wave], 'step', ` data-far="${far.toFixed(2)}" data-hit="${hit}"`);
});
// a run that gathers, a breath, the hit as the count lands, then a run that falls away with the second wave
['pin', 'bolt', 'tv', 'camera', 'fire', 'rocket', 'key', 'mic', 'radio', 'phone', 'wrench', 'candle', 'water-bottle', 'volume'].forEach((name, k) => tick(name, 12 + k * 0.125, +(0.1 + k * 0.012).toFixed(3), 0.2));
tick('party', 14, 0.7, 0.7);
['umbrella', 'paperclip', 'bookmark', 'flag', 'book', 'bag', 'save', 'copy'].forEach((name, k) => tick(name, 14.5 + k * 0.125, +(0.2 - k * 0.018).toFixed(3), 0.2));
const s3 = `<section class="scene" id="s3" data-a="8" data-b="16"><div class="win"><div class="grid" style="--cols:${COLS}">${grid.join('')}</div></div><p class="cap">Every icon has its own sound.</p><p class="count"><b id="num">8</b> animated icons</p></section>`;

// ---------- 16 to 20s: the line that reframes what was heard, and where to get it ----------
const mark = `<svg viewBox="0 0 48 48" width="92" height="92"><rect width="48" height="48" rx="12" fill="${BLUE}"/><g fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;
const encore = WORDS.map(([, name], i) => icon(name, { variant: 'color' }, [sound(name, 16 + i * 0.5, i === 2 ? 0.3 : 0.42)]));
const s5 = `<section class="scene" id="s5" data-a="16" data-b="20.01"><div class="again">${encore.join('')}</div><p class="line">Every sound in this film is an icon.</p><div class="get"><span class="brand">${mark}ayanicons</span><span class="pill">npm i ayanicons</span><span class="url">icons.ayangabryl.com</span></div></section>`;

const css = `
@font-face{font-family:Inter;src:url(media/inter.woff2) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#000;overflow:hidden}
body{font-family:Inter,system-ui,sans-serif;font-weight:500;letter-spacing:-.011em;font-feature-settings:"cv11","ss03";-webkit-font-smoothing:antialiased;color:${INK}}
#stage{position:absolute;width:1920px;height:1080px;transform-origin:0 0;overflow:hidden;background:#fff}
.scene{position:absolute;inset:0;visibility:hidden}
.ic{display:inline-flex;flex:none}
.ic svg{width:100%;height:100%;display:block}
/* every icon is held on the frame the film asks for: paused, and moved through its motion by a delay */
#stage svg.ay *{animation-play-state:paused!important;animation-delay:var(--ad,0s)!important}

#s1 h1{position:absolute;left:0;right:0;top:353px;text-align:center;font-size:164px;line-height:1.14;letter-spacing:-.04em;font-weight:500;white-space:nowrap}
#s1 .g{display:inline-block}
#s1 .w{display:inline-flex;align-items:center;gap:.16em}
#s1 .w .ic{width:1em;height:1em;translate:0 .02em}

#s2 .set{position:absolute;left:120px;top:270px;display:flex;gap:60px}
#s2 .col,#s2 .col .ic{width:375px;height:375px}
#s2 .labels{position:absolute;left:120px;top:700px;display:flex;gap:60px;font-size:60px;letter-spacing:-.02em;color:${INK2}}
#s2 .labels span{width:375px;text-align:center}

#s3 .win{position:absolute;left:0;top:0;width:1920px;height:842px;overflow:hidden}
#s3 .grid{position:absolute;left:102px;top:58px;width:${COLS * CELL}px;display:grid;grid-template-columns:repeat(var(--cols),${CELL}px);transform-origin:${(cx + 0.5) * CELL}px ${(cy + 0.5) * CELL}px}
#s3 .grid .ic{position:relative;width:${CELL}px;height:${CELL}px;padding:6px}
#s3 .cap{position:absolute;left:0;right:0;top:214px;text-align:center;font-size:124px;letter-spacing:-.04em;line-height:1.1}
#s3 .count{position:absolute;left:0;right:0;top:838px;text-align:center;font-size:84px;line-height:220px;color:${INK};letter-spacing:-.03em;white-space:nowrap}
#s3 .count b{display:inline-block;min-width:3.05ch;text-align:right;font-weight:500;font-size:204px;letter-spacing:-.05em;font-variant-numeric:tabular-nums;margin-right:.1em;vertical-align:-.06em}

#s5 .again{position:absolute;left:0;right:0;top:150px;display:flex;justify-content:center;gap:56px}
#s5 .again .ic{width:150px;height:150px}
#s5 .line{position:absolute;left:0;right:0;top:386px;text-align:center;font-size:112px;letter-spacing:-.04em;line-height:1.1}
#s5 .get{position:absolute;left:0;right:0;top:680px;display:flex;justify-content:center;align-items:center;gap:56px;font-size:60px;letter-spacing:-.03em}
#s5 .brand{display:inline-flex;align-items:center;gap:22px;font-size:76px;letter-spacing:-.04em}
#s5 .pill{background:${INK};color:#fff;border-radius:999px;padding:26px 54px;font:500 52px ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:0}

#hud{position:fixed;left:0;right:0;bottom:0;display:flex;gap:14px;align-items:center;padding:12px 18px;background:rgba(0,0,0,.6);color:#aaa;font:13px ui-monospace,Menlo,monospace;z-index:10}
#hud input{flex:1}
#hud button{background:#222;color:#ddd;border:0;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer}
body.render #hud{display:none}
`;

const js = `
const FILM = {duration: 20, width: 1920, height: 1080, bpm: 120};
window.__film = FILM;
const LEN = ${LEN}, TOTAL = ${ALL.length}, PUSH = .3;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = { out5: p => 1 - (1 - p) ** 5, out: p => 1 - (1 - p) ** 3, inOut: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2 };
const rise = (el, t, start, dur = .4, dy = 28) => { const p = E.out5(prog(t, start, start + dur)); el.style.opacity = p; el.style.transform = 'translateY(' + ((1 - p) * dy) + 'px)'; };

const scenes = $$('.scene').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, on: false }));
const SCENE = new Map(scenes.map(sc => [sc.el, sc]));
const ICONS = $$('.ic').map(el => ({ el, svg: el.firstElementChild, plays: el.dataset.plays.split(',').map(Number), scene: SCENE.get(el.closest('.scene')), far: el.dataset.far === undefined ? null : +el.dataset.far, hit: el.dataset.hit === undefined ? null : +el.dataset.hit }));
const groups = $$('#s1 .g').map(el => [el, +el.dataset.in]);
const sets = $$('#s2 .set').map(el => [el, +el.dataset.hit]);
const grid = $('#s3 .grid'), num = $('#num'), count = $('#s3 .count'), cap = $('#s3 .cap');
const CELLS = ICONS.filter(ic => ic.far !== null);
// the camera on the grid: close on the eight in the middle, then all of it
const CLOSE = { s: 4.9, x: 22, y: 196 };

function render(t) {
  // one move carries the film from scene to scene: on each bar line the frame pushes up, and the next scene is in place on the downbeat
  for (const sc of scenes) {
    const yin = sc.a === 0 ? 0 : 1 - E.inOut(prog(t, sc.a - PUSH, sc.a)), yout = sc.b >= FILM.duration ? 0 : E.inOut(prog(t, sc.b - PUSH, sc.b));
    sc.on = t >= sc.a - PUSH && t < sc.b;
    sc.el.style.visibility = sc.on ? 'visible' : 'hidden';
    sc.el.style.transform = 'translateY(' + ((yin - yout) * FILM.height) + 'px)';
  }
  // every icon on screen is put on the frame of its motion that this moment calls for
  for (const ic of ICONS) {
    if (!ic.scene.on) continue;
    let start = -1; for (const p of ic.plays) if (p <= t) start = p;
    const local = start < 0 ? 0 : t - start;
    ic.svg.style.setProperty('--ad', local <= 0 || local >= LEN ? '0s' : (-local).toFixed(4) + 's');
  }
  for (const [el, at] of groups) rise(el, t, at, .38, 34);
  // the four styles: each new icon rolls up into place just before its downbeat
  for (let i = 0; i < sets.length; i++) {
    const [el, hit] = sets[i], next = sets[i + 1]?.[1] ?? 99;
    const into = i === 0 ? 1 : E.out5(prog(t, hit - .24, hit - .02)), away = E.out(prog(t, next - .24, next - .06));
    el.style.visibility = (i === 0 || t >= hit - .24) && t < next - .06 ? 'inherit' : 'hidden';
    el.style.opacity = into * (1 - away); el.style.transform = 'translateY(' + ((1 - into) * 150 - away * 150) + 'px)';
  }
  // the grid world
  const p = E.inOut(prog(t, 12, 14)), scale = CLOSE.s + (1 - CLOSE.s) * p;
  const speed = Math.abs(E.inOut(prog(t + 1 / 120, 12, 14)) - E.inOut(prog(t - 1 / 120, 12, 14))) * 60;   // share of the move per second
  grid.style.transform = 'translate(' + (CLOSE.x * (1 - p)) + 'px,' + (CLOSE.y * (1 - p)) + 'px) scale(' + scale + ')';
  grid.style.filter = speed > .02 ? 'blur(' + Math.min(2.4, speed * 1.5).toFixed(2) + 'px)' : 'none';
  for (const ic of CELLS) {
    let o, s = 1;
    if (ic.hit !== null) {   // one of the eight: dim until its beat, a large pop on it
      const lit = E.out(prog(t, ic.hit - .14, ic.hit)), pulse = t < ic.hit ? 0 : Math.max(0, 1 - (t - ic.hit) / .36);
      o = .36 + .64 * lit; s = 1 + .7 * pulse * pulse;
    } else o = E.out(prog(t, 12.02 + ic.far * .03, 12.3 + ic.far * .03));   // the rest arrive outward from the eight as the camera leaves
    // the waves: a pop that travels across the grid, large enough to read when the icons are small
    for (let k = ic.hit === null ? 0 : 1; k < ic.plays.length; k++) { const d = t - ic.plays[k]; if (d > 0 && d < .5) s = Math.max(s, 1 + .5 * Math.sin(Math.PI * d / .5) ** 2); }
    ic.el.style.opacity = o; ic.el.style.transform = s === 1 ? 'none' : 'scale(' + s.toFixed(3) + ')'; ic.el.style.zIndex = s > 1 ? 2 : 0;
  }
  { const a = E.out5(prog(t, 7.9, 8.3)), b = E.out(prog(t, 12, 12.28)); cap.style.opacity = a * (1 - b); cap.style.transform = 'translateY(' + ((1 - a) * 30 - b * 170) + 'px)'; }
  rise(count, t, 12.45, .5, 40);
  num.textContent = Math.round(8 + (TOTAL - 8) * prog(t, 12.5, 14));   // eight are on screen when the count appears
  { const pop = t < 14 ? 0 : Math.max(0, 1 - (t - 14) / .4); num.style.transform = 'scale(' + (1 + .1 * pop * pop) + ')'; }
  // the end card
  rise($('#s5 .get'), t, 16.02, .3, 20);
}

function fit() { const s = Math.min(innerWidth / FILM.width, innerHeight / FILM.height), st = $('#stage');
  st.style.transform = 'scale(' + s + ')'; st.style.left = (innerWidth - FILM.width * s) / 2 + 'px'; st.style.top = (innerHeight - FILM.height * s) / 2 + 'px'; }
const RENDER = new URLSearchParams(location.search).has('render');
if (RENDER) document.body.classList.add('render');
addEventListener('resize', fit); fit();
$('#scrub').max = FILM.duration;
let playing = !RENDER, t0 = performance.now(), cur = 0;
const audio = RENDER ? null : new Audio('mix.m4a');
function seek(t) { cur = t; render(t); $('#scrub').value = t; $('#time').textContent = t.toFixed(2); }
window.__seek = t => { render(t); return true; };
window.__ready = document.fonts.ready;
function tick(now) { if (playing) { cur = ((now - t0) / 1000) % FILM.duration; seek(cur); } requestAnimationFrame(tick); }
$('#play').onclick = () => { playing = !playing; $('#play').textContent = playing ? 'Pause' : 'Play'; t0 = performance.now() - cur * 1000;
  if (audio) { if (playing) { audio.currentTime = cur; audio.play().catch(() => {}); } else audio.pause(); } };
$('#scrub').oninput = e => { playing = false; audio?.pause(); $('#play').textContent = 'Play'; seek(+e.target.value); };
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); $('#play').click(); } });
window.__ready.then(() => { t0 = performance.now(); if (!RENDER) requestAnimationFrame(tick); else render(0); });
`;

writeFileSync(`${OUT}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ayanicons: every icon has its own sound</title><style>${css}</style></head><body><div id="stage">${s1}${s2}${s3}${s5}</div><div id="hud"><button id="play">Pause</button><input id="scrub" type="range" min="0" step="0.01"><span id="time">0.00</span></div><script>${js}</script></body></html>\n`);

writeFileSync(`${OUT}/cues.json`, JSON.stringify({ duration: 20, bpm: 120, video: 'film.silent.mp4', out: 'film.mp4', sfx: cues.sort((a, b) => a.at - b.at), sfx_duck_db: 0, loudness: { lufs: -14, true_peak: -1.5 } }, null, 1));

const sounds = [...used].sort();
writeFileSync(`${OUT}/claims.json`, JSON.stringify([
  { time: 0.5, text: 'Icons that send, like, ring and pay.', kind: 'copy', source: 'the headline of icons.ayangabryl.com (web/src/components/Hero.astro)' },
  { time: 0.5, text: 'Each icon moves as shown', kind: 'measured', source: 'renderSVG() from src/render.ts, the package\'s own drawing and keyframes, seeked frame by frame; nothing is redrawn for the film' },
  { time: 4, text: 'Outline, Solid, Duotone, Glass', kind: 'quoted', source: 'VARIANTS in src/render.ts; Glass is shown without the web\'s blur layer, as in the SVG files' },
  { time: 8, text: 'Every icon has its own sound.', kind: 'measured', source: `sound/scores.json: ${ALL.length} icons, one mixed recording each; scripts/sounds.ts refuses two icons outside one family sharing a lead recording` },
  { time: 14, text: `${ALL.length} animated icons`, kind: 'measured', source: 'names().length in src/render.ts at ayanicons 0.1.10; all are drawn in the grid (the eight played first are moved to its middle row)' },
  { time: 16, text: 'Every sound in this film is an icon.', kind: 'measured', source: `cues.json holds no music and no voice; its ${cues.length} cues are these icons\' own files from sound/, some cut short: ${sounds.join(', ')}` },
  { time: 16.5, text: 'npm i ayanicons', kind: 'quoted', source: 'https://www.npmjs.com/package/ayanicons' },
  { time: 16.5, text: 'icons.ayangabryl.com', kind: 'quoted', source: 'the live site' },
], null, 1));
console.log(`film page written: ${ALL.length} icons in the grid (${COLS} by ${ROWS}), ${cues.length} sound cues from ${sounds.length} icons`);
