// Each icon's sound, played with its motion. Two ways to turn it on: `enableSound()` for every icon on the page, or the
// `sound` option on one icon. Sounds are fetched ahead of time and played through Web Audio, so the first play is as
// tight as the tenth; one that is still loading joins part-way, in step, never late. An icon with a badge also has
// the badge's own small sound, on the frame the badge pops.
import { onPlay } from './play';
import { SOUND_STARTS } from './sound-starts';

// the built package asks for its own version's files: the start times compiled in here belong to those recordings
declare const __AY_VERSION__: string | undefined;

type Player = {
  base: string; on: boolean; armed: boolean; pressed: boolean; ctx: AudioContext | null; out: GainNode | null;
  bytes: Map<string, Promise<ArrayBuffer>>; ready: Map<string, AudioBuffer>; loading: Map<string, Promise<void>>;
  live: Map<string, AudioBufferSourceNode>; lead: Map<string, number>; asks: Map<string, number>;
};
// kept on the page, not in this module: an app can carry more than one copy of this file (the React build has its
// own, and so does each CommonJS entry), and they must all be the one player
const page = globalThis as { __ayanicons_sound?: Player };
const p: Player = (page.__ayanicons_sound ??= {
  base: `https://cdn.jsdelivr.net/npm/ayanicons${typeof __AY_VERSION__ === 'string' ? `@${__AY_VERSION__}` : ''}/dist/sound/`,
  on: false, armed: false, pressed: false, ctx: null, out: null,
  bytes: new Map(), ready: new Map(), loading: new Map(), live: new Map(),
  /** How far into a file its first sound really is, beyond where it was aimed (encoders pad the front). */
  lead: new Map(), asks: new Map(),
});
const PRESSES = ['pointerdown', 'keydown', 'touchend'];
/** A badge's sound: when it is heard (as the badge springs out, in seconds) and how loud beside the icon's own. */
const BADGE = { at: 0.4, gain: 0.55 };
// a badge's file is `badge--plus`: two hyphens, so it is never an icon's name
const badgeOf = (svg: Element) => { const b = svg.getAttribute('data-ay-badge'); return b ? `badge--${b}` : undefined; };

function context() {
  if (p.ctx || typeof window === 'undefined') return p.ctx;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const c = (p.ctx = new Ctx({ latencyHint: 'interactive' }));
  p.out = c.createGain();
  p.out.connect(c.destination);
  // browsers keep audio asleep until the person presses something: wake it on the first press, wherever it lands
  const wake = () => { void c.resume(); };
  for (const e of PRESSES) addEventListener(e, wake, { capture: true, passive: true });
  return c;
}
function onset(b: AudioBuffer) {
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 0.02) return i / b.sampleRate;
  return 0;
}
/** The file itself. Needs no audio, so it can be fetched before the person has pressed anything. */
function fetched(name: string) {
  let f = p.bytes.get(name);
  if (!f) {
    f = fetch(`${p.base}${name}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))));
    f.catch(() => { p.bytes.delete(name); });
    p.bytes.set(name, f);
  }
  return f;
}
function load(name: string) {
  const c = context();
  if (!c || p.ready.has(name)) return Promise.resolve();
  let l = p.loading.get(name);
  if (!l) {
    l = fetched(name)
      .then((bytes) => c.decodeAudioData(bytes))
      .then((b) => { p.ready.set(name, b); p.lead.set(name, Math.min(0.08, Math.max(0, onset(b) - (SOUND_STARTS[name] ?? 0)))); })
      .catch(() => { p.loading.delete(name); p.bytes.delete(name); });
    p.loading.set(name, l);
  }
  return l;
}
const iconsIn = (scope: string) => (typeof document === 'undefined' ? [] : [...new Set([...document.querySelectorAll<SVGElement>(scope)].flatMap((s) => [s.dataset.icon!, badgeOf(s)]).filter((n): n is string => !!n))]);
const inPage = () => iconsIn('svg.ay[data-icon]');
const asked = () => iconsIn('[data-ay-sound="on"] svg.ay[data-icon], svg.ay[data-icon][data-ay-sound="on"]');

/** Where the sound files are served from. Defaults to this version of the package on jsDelivr; point it at your own copy of `ayanicons/dist/sound`. */
export function soundBase(url: string) {
  const next = url.endsWith('/') ? url : `${url}/`;
  // files already fetched from the old place and not yet decoded are asked for again from the new one
  if (next !== p.base) p.bytes.clear();
  p.base = next;
}
/** Fetch and decode sounds ahead of time. With no names, every icon on the page now. */
export function preloadSound(names: string[] = inPage()) { return Promise.all(names.map(load)).then(() => {}); }
/** Volume from 0 to 1. */
export function soundVolume(v: number) { context(); if (p.out) p.out.gain.value = Math.max(0, Math.min(1, v)); }

/** Play one icon's sound from the start. A second call for the same icon restarts it. `after`: seconds to wait first; `gain`: its level, 1 by default. */
export function playSound(name: string, after = 0, gain = 1) {
  const c = context();
  if (!c) return;
  const began = performance.now(), turn = (p.asks.get(name) ?? 0) + 1;
  p.asks.set(name, turn);
  const go = () => {
    const b = p.ready.get(name);
    // only the latest ask for an icon plays: two quick presses while it loads must not start it twice
    if (!b || p.asks.get(name) !== turn || c.state !== 'running') return;
    // still loading or still waking when the motion began: join where the motion has got to
    // `late` is how far past its moment it is; below zero it is still to come, and is booked on the audio clock
    const late = (performance.now() - began) / 1000 - after, from = Math.max(0, late) + (p.lead.get(name) ?? 0);
    if (from >= b.duration) return;
    try { p.live.get(name)?.stop(); } catch { /* already ended */ }
    const s = c.createBufferSource();
    s.buffer = b;
    if (gain === 1) s.connect(p.out!);
    else { const g = c.createGain(); g.gain.value = gain; s.connect(g); g.connect(p.out!); }
    s.start(late < 0 ? c.currentTime - late : 0, from);
    p.live.set(name, s);
    s.onended = () => { if (p.live.get(name) === s) p.live.delete(name); };
  };
  if (c.state === 'running' && p.ready.has(name)) { go(); return; }
  // a press wakes audio a moment after it lands: the click that follows waits for it instead of staying silent
  const awake = c.state === 'running' ? Promise.resolve() : c.resume();
  void Promise.all([awake, load(name)]).then(go, () => {});
}

/**
 * Turn sound on: every icon that plays its motion plays its sound with it. Call it from a press (a "Sound" switch)
 * so the browser lets audio start. `preload`: the names to have ready, default every icon on the page.
 */
export function enableSound(o: { base?: string; preload?: string[]; volume?: number } = {}) {
  if (o.base) soundBase(o.base);
  p.on = true;
  const c = context();
  if (c && c.state !== 'running') void c.resume();
  if (o.volume !== undefined) soundVolume(o.volume);
  return preloadSound(o.preload);
}
export function disableSound() {
  p.on = false;
  p.live.forEach((s) => { try { s.stop(); } catch { /* already ended */ } });
  p.live.clear();
}

/**
 * Gets an icon with the `sound` option ready. The components call it for you. Its file is fetched now; audio itself
 * starts at the person's first press or key, because browsers allow none before that.
 */
export function armSound(name?: string, badge?: string) {
  if (typeof window === 'undefined') return;
  for (const n of [name, badge && `badge--${badge}`]) if (n) void (p.pressed ? load(n) : fetched(n).catch(() => {}));
  if (p.armed) return;
  p.armed = true;
  const press = () => {
    if (p.pressed) return;
    p.pressed = true;
    const c = context();
    if (c && c.state !== 'running') void c.resume();
    void preloadSound(asked());
  };
  if ((navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) press();
  else for (const e of PRESSES) addEventListener(e, press, { capture: true, passive: true, once: true });
}

onPlay((svg) => {
  const name = (svg as SVGElement).dataset.icon;
  if (!name) return;
  // the nearest `data-ay-sound` decides: "off" keeps an icon silent, "on" has it heard without `enableSound()`
  const own = svg.closest('[data-ay-sound]')?.getAttribute('data-ay-sound');
  if (own === 'off' || !(p.on || (own === 'on' && p.pressed))) return;
  playSound(name);
  const badge = badgeOf(svg);
  if (badge) playSound(badge, BADGE.at, BADGE.gain);
});
