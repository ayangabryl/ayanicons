// Plays an icon's motion. The icon carries its own CSS keyframes; playing is adding a class, so this stays tiny and
// works the same in every framework.
import { DURATION } from './render';

/** When the icon moves. `hover` also plays on keyboard focus, `view` once when it scrolls into view. */
export type Trigger = 'hover' | 'view' | 'click' | 'loop' | 'none';
export const TRIGGERS: Trigger[] = ['hover', 'view', 'click', 'loop', 'none'];

const timers = new WeakMap<Element, number>();
// kept on the page, not in this module: the React build and the element build each carry their own copy of this file,
// and all of them must reach the one listener
const hook = globalThis as { __ayanicons_play?: ((svg: Element) => void) | null };
/** Called each time an icon starts to play. The sound module listens here, so sound costs nothing unless it is imported. */
export function onPlay(fn: ((svg: Element) => void) | null) { hook.__ayanicons_play = fn; }
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgOf = (el: Element) => (el.matches('svg.ay') ? el : el.querySelector('svg.ay'));

/** Play once from the start. Calling it mid-play lets the current play finish. `quiet` plays without its sound. */
export function play(el: Element, quiet = false) {
  const svg = svgOf(el);
  if (!svg || reduced() || timers.has(svg) || svg.classList.contains('ay-loop')) return;
  svg.classList.add('ay-play');
  if (!quiet) hook.__ayanicons_play?.(svg);
  timers.set(svg, window.setTimeout(() => { svg.classList.remove('ay-play'); timers.delete(svg); }, DURATION + 40));
}
/** Play again from the start, even mid-play: every press of a clicked icon answers. */
export function replay(el: Element) {
  const svg = svgOf(el);
  if (!svg || reduced() || svg.classList.contains('ay-loop')) return;
  stop(svg);
  void svg.getBoundingClientRect();
  play(svg);
}
/** Stop and return to rest. */
export function stop(el: Element) {
  const svg = svgOf(el);
  if (!svg) return;
  clearTimeout(timers.get(svg)); timers.delete(svg);
  svg.classList.remove('ay-play', 'ay-loop');
}

/** The element a hover or click is read from: the nearest link, button or label around the icon, else the icon. */
export const hitArea = (el: Element) => el.closest('a, button, [role="button"], label, summary, [data-ay-hit]') ?? el;

/** Wire an icon to a trigger. Returns a cleanup function. Safe to call on the server: it does nothing there. */
export function animate(el: Element, trigger: Trigger = 'hover', target: Element = hitArea(el)): () => void {
  if (typeof window === 'undefined') return () => {};
  const svg = svgOf(el);
  if (!svg || trigger === 'none') return () => {};
  // the `sound` option: the sound code is only loaded by an icon that asks for it
  if (svg.closest('[data-ay-sound="on"]')) void import('./sound').then((m) => m.armSound(svg.getAttribute('data-icon') ?? undefined, svg.getAttribute('data-ay-badge') ?? undefined), () => {});
  if (trigger === 'loop') { if (!reduced()) svg.classList.add('ay-loop'); return () => svg.classList.remove('ay-loop'); }
  if (trigger === 'view') {
    if (typeof IntersectionObserver === 'undefined') return () => {};
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play(el); io.disconnect(); } }), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }
  // every hover and every click answers: coming back to an icon while it is still moving starts it again
  const go = () => replay(el);
  const events = trigger === 'click' ? ['click'] : ['pointerenter', 'focusin'];
  events.forEach((e) => target.addEventListener(e, go));
  return () => events.forEach((e) => target.removeEventListener(e, go));
}

/** Wire every `[data-ay-trigger]` icon under root. For plain HTML and server-rendered pages. Returns a cleanup. */
export function autoAnimate(root: ParentNode = document) {
  const offs = [...root.querySelectorAll<HTMLElement>('[data-ay-trigger]')].map((el) => animate(el, (el.dataset.ayTrigger as Trigger) || 'hover'));
  return () => offs.forEach((f) => f());
}
