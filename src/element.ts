// <ayan-icon>: one tag for every framework that can render HTML (Angular, Vue, Svelte, Solid, Lit, Qwik, Astro,
// plain pages). It draws into its own light DOM, so it takes the text colour and sizes like text.
import { renderSVG } from './render';
import { backdropHTML } from './backdrop';
import { animate, play, stop, type Trigger } from './play';
import type { IconVariant } from './types';

const CSS = 'ayan-icon{position:relative;display:inline-flex;width:1em;height:1em;vertical-align:-.125em;flex:none}ayan-icon>svg{position:relative;display:block;width:100%;height:100%}';
let n = 0;

const Base = (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) as typeof HTMLElement;

export class AyanIconElement extends Base {
  static observedAttributes = ['name', 'variant', 'trigger', 'color', 'secondary', 'stroke-width', 'size', 'label', 'badge', 'badge-color', 'sound'];
  #off: () => void = () => {};
  #id = `le${(++n).toString(36)}`;

  connectedCallback() {
    if (!document.getElementById('ayan-icon-css')) {
      const s = document.createElement('style'); s.id = 'ayan-icon-css'; s.textContent = CSS; document.head.append(s);
    }
    this.#render();
  }
  disconnectedCallback() { this.#off(); }
  attributeChangedCallback() { if (this.isConnected) this.#render(); }

  /** Play the motion once, as if hovered. */
  play() { play(this); }
  stop() { stop(this); }

  #render() {
    this.#off();
    const name = this.getAttribute('name');
    // an Angular app using `ayanicons/angular` draws this tag itself
    if (!name || this.hasAttribute('data-ay-host')) return;
    const trigger = (this.getAttribute('trigger') as Trigger) || 'hover';
    const variant = (this.getAttribute('variant') as IconVariant) || 'outline';
    const size = this.getAttribute('size');
    if (size) { this.style.width = this.style.height = /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size; }
    const key = [name, variant, trigger === 'none' ? 'none' : 'ready', ...['color', 'secondary', 'stroke-width', 'label', 'badge', 'badge-color'].map((a) => this.getAttribute(a))].join('|');
    // keep markup the server already drew for the same icon, so nothing flashes on load
    if (this.dataset.key !== key || !this.querySelector('svg.ay')) {
      const opts = {
        variant, animate: trigger === 'none' ? 'none' as const : 'ready' as const, id: this.#id,
        color: this.getAttribute('color') ?? undefined, secondary: this.getAttribute('secondary') ?? undefined,
        strokeWidth: this.hasAttribute('stroke-width') ? Number(this.getAttribute('stroke-width')) : undefined,
        title: this.getAttribute('label') ?? undefined,
        badge: this.getAttribute('badge') ?? undefined, badgeColor: this.getAttribute('badge-color') ?? undefined,
      };
      // glass on the web gets a real blur layer under it, cut to the icon's shape
      const glass = variant === 'glass';
      this.innerHTML = (glass ? backdropHTML(name, opts) : '') + renderSVG(name, { ...opts, backdrop: glass });
      this.dataset.key = key;
    }
    // `sound` or sound="on" has this icon heard; sound="off" keeps it silent
    const sound = this.getAttribute('sound');
    if (sound === null) delete this.dataset.aySound; else this.dataset.aySound = sound === 'off' || sound === 'false' ? 'off' : 'on';
    this.#off = animate(this, trigger);
  }
}

/** Registers <ayan-icon> once. Importing this module does it for you. */
export function define(tag = 'ayan-icon') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, class extends AyanIconElement {});
}
define();

declare global {
  interface HTMLElementTagNameMap { 'ayan-icon': AyanIconElement }
}
