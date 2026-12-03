// Angular: a standalone component, so no schema is needed. Add `AyanIcon` to a component's `imports`.
import { ChangeDetectionStrategy, Component, ElementRef, Input, type AfterViewInit, type OnChanges, type OnDestroy } from '@angular/core';
import { renderSVG, backdropHTML, animate, type IconName, type IconVariant, type Trigger, type Badge, type BadgeValue } from 'ayanicons';

let n = 0;
function num(v: unknown): number | undefined { return v === undefined || v === null || v === '' ? undefined : Number(v); }
// `sound` on its own is on; `sound="off"` and `[sound]="false"` keep the icon silent
function heard(v: unknown): boolean | undefined { return v === undefined || v === null ? undefined : !(v === false || v === 'off' || v === 'false'); }

@Component({
  selector: 'ayan-icon',
  standalone: true,
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // the icon is drawn by the component, not by a template, so there is nothing to hydrate; `data-ay-host` tells the
  // <ayan-icon> custom element, if a page loads that too, to leave this one alone
  host: { ngSkipHydration: 'true', 'data-ay-host': 'angular', style: 'position:relative;display:inline-flex;flex:none;vertical-align:-0.125em' },
})
export class AyanIcon implements OnChanges, AfterViewInit, OnDestroy {
  @Input({ required: true }) name!: IconName;
  @Input() variant: IconVariant = 'outline';
  /** When it moves. Default hover (and keyboard focus) on the nearest link or button. */
  @Input() trigger: Trigger = 'hover';
  @Input() color?: string;
  @Input() secondary?: string;
  @Input({ transform: num }) strokeWidth?: number;
  /** A badge at the bottom right: plus, minus, check, x, alert or dot, or your own short text (a count, a letter, a symbol). */
  @Input() badge?: BadgeValue;
  /** Left out, the badge takes the icon's colour; `own` suits the badge; or any CSS colour. */
  @Input() badgeColor?: string;
  /** Number in px or any CSS length. Default 1em, so it follows the font size. */
  @Input() size?: number | string;
  /** Accessible name. Leave out when the icon sits next to text that says the same. */
  @Input() label?: string;
  /** The icon's own sound with its motion. `false` keeps it silent when `enableSound()` is on. */
  @Input({ transform: heard }) sound?: boolean;

  // the same two options under the names the <ayan-icon> tag uses in plain HTML, so markup moves over unchanged
  @Input('stroke-width') set strokeWidthAttr(v: unknown) { this.strokeWidth = num(v); }
  @Input('badge-color') set badgeColorAttr(v: string | undefined) { this.badgeColor = v; }

  private readonly id = `g${(++n).toString(36)}`;
  private off: () => void = () => {};
  private placed = false;

  constructor(private readonly el: ElementRef<HTMLElement>) {}

  ngOnChanges() { this.draw(); if (this.placed) this.wire(); }
  // wired once the icon is in the page, so it can find the link or button around it
  ngAfterViewInit() { this.placed = true; this.wire(); }
  ngOnDestroy() { this.off(); }

  private draw() {
    const host = this.el.nativeElement, size = this.size;
    const o = { variant: this.variant, animate: this.trigger === 'none' ? ('none' as const) : ('ready' as const), color: this.color, secondary: this.secondary, strokeWidth: this.strokeWidth, badge: this.badge, badgeColor: this.badgeColor, title: this.label, id: this.id };
    const glass = this.variant === 'glass';
    host.innerHTML = ((glass ? backdropHTML(this.name, o) : '') + renderSVG(this.name, { ...o, backdrop: glass })).replace('<svg xmlns', '<svg style="position:relative;display:block;width:100%;height:100%" xmlns');
    const dim = size === undefined || size === null || size === '' ? '1em' : typeof size === 'number' || /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size;
    host.style.width = host.style.height = dim;
    if (this.sound === undefined) host.removeAttribute('data-ay-sound'); else host.setAttribute('data-ay-sound', this.sound ? 'on' : 'off');
  }
  private wire() { this.off(); this.off = animate(this.el.nativeElement, this.trigger); }
}
export { AyanIcon as Icon };
export type { IconName, IconVariant, Trigger, Badge, BadgeValue };
