<script lang="ts">
  // Svelte 5: a real component. Renders on the server too; the motion wires up after mount.
  import { renderSVG, backdropHTML, animate, type IconName, type IconVariant, type Trigger, type BadgeValue } from 'ayanicons';
  import type { HTMLAttributes } from 'svelte/elements';

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'children'> & {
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
  };
  let { name, variant = 'outline', trigger = 'hover', color, secondary, strokeWidth, badge, badgeColor, size, label, sound, style = '', ...rest }: Props = $props();

  // the same on the server and in the browser, so the icon's masks keep their names through hydration
  const uid = $props.id();
  const id = 's' + uid.replace(/[^a-zA-Z0-9]/g, '');
  let el: HTMLSpanElement;
  const html = $derived.by(() => {
    const o = { variant, animate: trigger === 'none' ? ('none' as const) : ('ready' as const), color, secondary, strokeWidth, badge, badgeColor, title: label, id };
    const glass = variant === 'glass';
    return ((glass ? backdropHTML(name, o) : '') + renderSVG(name, { ...o, backdrop: glass })).replace('<svg xmlns', '<svg style="position:relative;display:block;width:100%;height:100%" xmlns');
  });
  const dim = $derived(size === undefined ? '1em' : typeof size === 'number' ? `${size}px` : size);
  $effect(() => {
    // wired again whenever the drawing, the trigger or the sound changes
    void html; void sound;
    return animate(el, trigger);
  });
</script>

<span
  bind:this={el}
  {...rest}
  data-ay-sound={sound === undefined ? undefined : sound ? 'on' : 'off'}
  style="position:relative;display:inline-flex;width:{dim};height:{dim};flex:none;vertical-align:-0.125em;{style}"
>{@html html}</span>
