export type Pt = [number, number];
/** A pose at one keyframe, relative to rest: move, scale (one or x/y), rotate in degrees, opacity. */
/** A pose at one keyframe, relative to rest: move, scale (one or x/y), rotate in degrees, opacity, and how much of a line is drawn (0 to 1). */
export type Pose = { dx?: number; dy?: number; s?: number | Pt; r?: number; o?: number; d?: number };
/**
 * How the move from this keyframe to the next one feels. std: ease in and out, landing soft (the default). out: fast
 * start, long settle. in: slow start, leaving fast (wind-ups, falls). inOut: even. back: overshoots, then settles.
 * linear: steady (spins).
 */
export type Ease = 'std' | 'out' | 'in' | 'inOut' | 'back' | 'linear';
export type Key = [frame: number, pose: Pose, ease?: Ease];

export type Part =
  | { type: 'rect'; x: number; y: number; w: number; h: number; r: number }
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'poly'; pts: Pt[]; round?: number; /** Corner softening for this shape; a sharp tail tip wants less. */ soft?: number }
  | { type: 'line'; pts: Pt[]; w: number }
  | { type: 'heart'; cx: number; cy: number; size: number }
  | { type: 'path'; d: string; fillRule?: 'evenodd'; scale?: number; c?: Pt }
  /** An open stroke along any path, for curves: a dollar sign, a shackle, a wave. */
  | { type: 'curve'; d: string; w: number };

export type Role = 'main' | 'tint' | 'accent' | 'ghost';

export type Item = (Part | { type: 'group'; parts: Part[] }) & {
  role: Role;
  /** Turn the shape at rest, in degrees, around its pivot. */
  rot?: number;
  /** The point it moves, scales and turns around. Defaults to the centre; `origin: 'bottom'` for bars that grow up. */
  pivot?: Pt;
  origin?: 'bottom';
  cx?: number; cy?: number;
  halo?: boolean;
  /** An accent that is a hole (a lens, a keyhole ring): outline draws it as a ring, not a dot. */
  hole?: boolean;
  /** Different parts for the outline style, when the filled shape doesn't read as a line drawing. */
  outline?: Part[];
  /**
   * Glass only. `parts`: different parts when a line drawing doesn't read as glass. `solid`: full colour, behind the
   * frost (an arrow passing into a tray). `detail`: drawn on top in the icon's ink, like an accent (a lens's pupil).
   * `rod`: glass keeps the icon's own shape, so each stroke becomes a rod of frosted glass this wide along the same path.
   */
  glass?: { parts?: Part[]; solid?: boolean; detail?: boolean; rod?: number };
  /** Draw over the shapes behind instead of cutting a gap, so joined parts meet (an arrow's head); 'lined' only in outline and duotone (a calendar's rings). */
  overlap?: boolean | 'lined';
  /** A small flourish drawn filled in every style; at this size an outline would only read as a scribble. */
  solid?: boolean;
  /** In duotone, a line drawn in the soft second tone (an arrow's tray, a phone's ring), so line-only icons have two tones too. */
  duo?: boolean;
  /** An extra that isn't a dashed ghost (a small heart, a sparkle, a coin behind, a pin's ground line). */
  extra?: boolean;
  k?: Key[];
};

/** The styles. `color` is kept as an alias for `solid` with `color: 'own'` (each icon's own colour, white details). */
export type IconVariant = 'outline' | 'solid' | 'duotone' | 'glass' | 'color';

/**
 * `none`: a still icon, no CSS. `ready`: carries its animation and plays when the svg gets the `ay-play` class (the
 * player and the framework components do this for hover, view and click). `loop`: plays forever, also inside an <img>.
 */
export type AnimateMode = 'none' | 'ready' | 'loop';

/** A small mark at the bottom right of any icon: a state (added, done, removed, a warning) or a plain dot. */
export type Badge = 'plus' | 'minus' | 'check' | 'x' | 'alert' | 'dot';
/** A badge: one of the six marks, or your own short text: a count (`3`, `99+`), a letter, a symbol. */
export type BadgeValue = Badge | (string & {}) | number;

export type RenderOptions = {
  variant?: IconVariant;
  animate?: AnimateMode;
  /** Any CSS colour. Outline and solid follow the text colour by default; duotone and glass start from the icon's own colour. With solid, `own` paints each icon in its own colour with white details. */
  color?: string;
  /** Second colour for duotone; defaults to the main colour at 40%. */
  secondary?: string;
  /** A badge at the bottom right, with a gap cut round it: one of the six marks, or your own short text (a count, a letter, a symbol). */
  badge?: BadgeValue;
  /** The badge's colour. Left out, it takes the icon's colour; `own` is the colour that suits the badge (green for plus, red for x); or any CSS colour. */
  badgeColor?: string;
  /** Line weight on the 48 grid for outline. Default 3. */
  strokeWidth?: number;
  /** Width and height attributes; leave out to size with CSS. */
  size?: number | string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** The icon's own sound with its motion: true to hear it, false to keep it silent when `enableSound()` is on. Wire the icon with `animate()`. */
  sound?: boolean;
  /** Keep the raw drawing instead of fitting it to the set's keyline (used to measure). Default true. */
  fit?: boolean;
  /** Glass only: a real blur layer sits behind the icon (the components add it on the web), so the glass is drawn clearer. */
  backdrop?: boolean;
  /** Unique per icon on the page, for its masks. Generated when left out. */
  id?: string;
  class?: string;
};
