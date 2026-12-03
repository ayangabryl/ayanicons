// Vue 3: a real component, so nothing has to be told to the compiler. Renders on the server too; the motion wires up
// after mount.
import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, useId, watch, type PropType } from 'vue';
import { renderSVG } from './render';
import { backdropHTML } from './backdrop';
import { animate, type Trigger } from './play';
import type { IconName } from './names';
import type { IconVariant, Badge, BadgeValue } from './types';

export const AyanIcon = defineComponent({
  name: 'AyanIcon',
  props: {
    name: { type: String as PropType<IconName>, required: true },
    variant: { type: String as PropType<IconVariant>, default: 'outline' },
    /** When it moves. Default hover (and keyboard focus) on the nearest link or button. */
    trigger: { type: String as PropType<Trigger>, default: 'hover' },
    color: String,
    secondary: String,
    strokeWidth: Number,
    /** A badge at the bottom right: plus, minus, check, x, alert or dot, or your own short text (a count, a letter, a symbol). */
    badge: [String, Number] as PropType<BadgeValue>,
    /** Left out, the badge takes the icon's colour; `own` suits the badge; or any CSS colour. */
    badgeColor: String,
    /** Number in px or any CSS length. Default 1em, so it follows the font size. */
    size: [Number, String],
    /** Accessible name. Leave out when the icon sits next to text that says the same. */
    label: String,
    /** The icon's own sound with its motion. `false` keeps it silent when `enableSound()` is on. */
    sound: { type: Boolean, default: undefined },
  },
  setup(props) {
    const id = 'v' + useId().replace(/[^a-zA-Z0-9]/g, '');
    const el = ref<HTMLElement | null>(null);
    const html = computed(() => {
      const o = { variant: props.variant, animate: props.trigger === 'none' ? ('none' as const) : ('ready' as const), color: props.color, secondary: props.secondary, strokeWidth: props.strokeWidth, badge: props.badge, badgeColor: props.badgeColor, title: props.label, id };
      const glass = props.variant === 'glass';
      return ((glass ? backdropHTML(props.name, o) : '') + renderSVG(props.name, { ...o, backdrop: glass })).replace('<svg xmlns', '<svg style="position:relative;display:block;width:100%;height:100%" xmlns');
    });
    let off = () => {};
    const wire = () => { off(); if (el.value) off = animate(el.value, props.trigger); };
    onMounted(wire);
    watch([html, () => props.trigger, () => props.sound], wire, { flush: 'post' });
    onBeforeUnmount(() => off());
    return () => {
      const dim = props.size === undefined ? '1em' : typeof props.size === 'number' ? `${props.size}px` : props.size;
      return h('span', {
        ref: el,
        'data-ay-sound': props.sound === undefined ? undefined : props.sound ? 'on' : 'off',
        style: { position: 'relative', display: 'inline-flex', width: dim, height: dim, flex: 'none', verticalAlign: '-0.125em' },
        innerHTML: html.value,
      });
    };
  },
});
export { AyanIcon as Icon };
export type { Trigger, IconVariant, IconName, Badge, BadgeValue };
