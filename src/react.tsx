// React (and Next, Remix, Preact with compat). Renders on the server too; the motion wires up after mount.
import { useEffect, useId, useMemo, useRef, type CSSProperties, type HTMLAttributes } from 'react';
import { renderSVG } from './render';
import { backdropHTML } from './backdrop';
import { animate as wire, type Trigger } from './play';
import type { IconName } from './names';
import type { IconVariant, BadgeValue } from './types';

export type AyanIconProps = Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'children'> & {
  name: IconName;
  variant?: IconVariant;
  /** When it moves. Default hover (and keyboard focus) on the nearest link or button. */
  trigger?: Trigger;
  color?: string;
  secondary?: string;
  strokeWidth?: number;
  /** A badge at the bottom right: plus, minus, check, x, alert or dot, or your own short text (a count, a letter, a symbol). */
  badge?: BadgeValue;
  /** Left out, the badge takes the icon's colour; `own` suits the badge; or any CSS colour. */
  badgeColor?: string;
  /** Number in px or any CSS length. Default 1em, so it follows the font size. */
  size?: number | string;
  /** Accessible name. Leave out when the icon sits next to text that says the same. */
  label?: string;
  /** The icon's own sound with its motion. `false` keeps it silent when `enableSound()` is on. */
  sound?: boolean;
  style?: CSSProperties;
};

export function AyanIcon({ name, variant = 'outline', trigger = 'hover', color, secondary, strokeWidth, badge, badgeColor, size, label, sound, style, ...rest }: AyanIconProps) {
  const id = 'r' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const ref = useRef<HTMLSpanElement>(null);
  const html = useMemo(
    () => {
      const o = { variant, animate: trigger === 'none' ? ('none' as const) : ('ready' as const), color, secondary, strokeWidth, badge, badgeColor, title: label, id };
      const glass = variant === 'glass';
      return (glass ? backdropHTML(name, o) : '') + renderSVG(name, { ...o, backdrop: glass });
    },
    [name, variant, trigger === 'none', color, secondary, strokeWidth, badge, badgeColor, label, id],
  );
  useEffect(() => (ref.current ? wire(ref.current, trigger) : undefined), [html, trigger, sound]);
  const dim = size === undefined ? '1em' : typeof size === 'number' ? `${size}px` : size;
  return (
    <span
      ref={ref}
      data-ay-sound={sound === undefined ? undefined : sound ? 'on' : 'off'}
      {...rest}
      style={{ position: 'relative', display: 'inline-flex', width: dim, height: dim, flex: 'none', verticalAlign: '-0.125em', ...style }}
      dangerouslySetInnerHTML={{ __html: html.replace('<svg xmlns', '<svg style="position:relative;display:block;width:100%;height:100%" xmlns') }}
    />
  );
}
export { AyanIcon as Icon };
export type { Trigger, IconVariant, IconName };
