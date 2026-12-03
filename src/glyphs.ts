// The icon set. Every icon is drawn once on a 48 grid, in draw order (first is at the back), and every style and
// both animation formats are generated from this one definition.
//
// Roles: main (the object), tint (a second, lighter piece), accent (details on the object), ghost (a dashed outline
// of the next state). A halo accent only separates two shapes in the colour styles; the one-colour styles leave a gap
// around every shape anyway. Keyframes: [frame, { dx, dy, s, r, o, d }, ease] around the shape's pivot, 60 frames a
// second; the ease shapes the move to the next keyframe.
//
// Motion is directed, not decorated: a small wind-up before a big move, fast out and a soft landing, parts that lag a
// beat behind the body, a settle instead of a stop, and every loop ending where it began.
import type { Item, Key, Pose, Pt, Part } from './types';
import { samplePath, insetSampled, band } from './geom';

export const FRAMES = 84;

/** Each icon's own colour, used by the glyph and tile styles. */
export const COLORS: Record<string, string> = {
  'video-message': '#14c36a', 'social-post': '#ec4592', image: '#ff6b1a', presentation: '#2160ff', briefcase: '#8338ec',
  mail: '#ff4f5e', checklist: '#ff6b1a', document: '#2160ff', 'person-chat': '#0aa5b8', 'price-tag': '#12a150',
  location: '#0aa5b8', clock: '#f29a00', 'pen-nib': '#5a5cf0',
  coin: '#f2b400', bell: '#ff8a00', heart: '#ff3b5c', star: '#ffb800', search: '#2160ff', home: '#14c36a', settings: '#6b6f80',
  user: '#8338ec', chat: '#0aa5b8', send: '#2160ff', check: '#14c36a', trash: '#ff4f5e', download: '#2160ff', upload: '#8338ec',
  lock: '#5a5cf0', calendar: '#ff4f5e', camera: '#6b6f80', sparkles: '#a855f7', phone: '#14c36a', link: '#2160ff',
  'credit-card': '#0f9d8a', plus: '#2160ff', 'arrow-right': '#2160ff', refresh: '#0aa5b8', eye: '#5a5cf0', sun: '#f29a00',
  bolt: '#ffb800', gift: '#ec4592', folder: '#2f7cf6', cart: '#ff6b1a',
  'arrow-left': '#2160ff', 'arrow-up': '#2160ff', 'arrow-down': '#2160ff', 'chevron-right': '#2160ff', 'chevron-down': '#2160ff',
  'chevron-left': '#2160ff', 'chevron-up': '#2160ff', menu: '#6b6f80', close: '#ff4f5e', more: '#6b6f80', minus: '#ff4f5e',
  filter: '#8338ec', edit: '#f29a00', copy: '#0aa5b8', 'external-link': '#2160ff', info: '#2160ff',
  users: '#8338ec', building: '#5a5cf0', 'chart-bar': '#2160ff', 'chart-line': '#14c36a', table: '#0aa5b8', inbox: '#2160ff', target: '#ff4f5e', invoice: '#0f9d8a',
  wallet: '#8a5a2b', database: '#5a5cf0', globe: '#0aa5b8', shield: '#14c36a', flag: '#ff4f5e', bookmark: '#f29a00', 'pie-chart': '#ec4592', sliders: '#6b6f80',
  play: '#2160ff', pause: '#2160ff', volume: '#8338ec', 'volume-off': '#6b6f80', mic: '#ff4f5e', wifi: '#2160ff', battery: '#14c36a', map: '#12a150', 'qr-code': '#5a5cf0',
  smartphone: '#6b6f80', laptop: '#6b6f80', video: '#ff4f5e', music: '#ec4592', headphones: '#8338ec', share: '#0aa5b8', cloud: '#2f7cf6', moon: '#5a5cf0',
  bag: '#ec4592', store: '#ff6b1a', percent: '#12a150', truck: '#2160ff', package: '#b07a3b', archive: '#8a5a2b', ticket: '#8338ec', clipboard: '#0aa5b8',
  paperclip: '#6b6f80', printer: '#6b6f80', calculator: '#5a5cf0', key: '#f2b400', bank: '#5a5cf0', crown: '#ffb800', trophy: '#f29a00', lightbulb: '#ffb800',
  alarm: '#ff4f5e', hourglass: '#f29a00', stopwatch: '#5a5cf0', 'cloud-rain': '#2f7cf6', snowflake: '#0aa5b8', wind: '#6b6f80', umbrella: '#8338ec', thermometer: '#ff4f5e',
  compass: '#ff6b1a', plane: '#2160ff', car: '#ff3b5c', coffee: '#8a5a2b', utensils: '#6b6f80', fire: '#ff6b1a', droplet: '#2f7cf6', leaf: '#12a150',
  code: '#5a5cf0', terminal: '#6b6f80', bug: '#12a150', 'git-branch': '#ff6b1a', layers: '#2160ff', grid: '#8338ec', list: '#6b6f80', toggle: '#14c36a', cursor: '#5a5cf0',
  loader: '#6b6f80', plug: '#f29a00', cpu: '#0aa5b8', server: '#5a5cf0', rocket: '#ff4f5e', flask: '#a855f7', 'magic-wand': '#a855f7', 'eye-off': '#6b6f80',
  'thumbs-up': '#2160ff', 'thumbs-down': '#ff4f5e', smile: '#ffb800', sad: '#5a5cf0', 'at-sign': '#0aa5b8', hash: '#8338ec', megaphone: '#ff6b1a', rss: '#ff8a00', reply: '#2160ff', forward: '#2160ff',
  party: '#ec4592', balloon: '#ff3b5c', medal: '#f29a00', 'id-card': '#0f9d8a', quote: '#6b6f80', pin: '#ff4f5e', note: '#f2b400', news: '#6b6f80', book: '#2f7cf6',
  undo: '#6b6f80', redo: '#6b6f80', save: '#2160ff', crop: '#6b6f80', 'zoom-in': '#2160ff', 'zoom-out': '#2160ff', expand: '#0aa5b8', collapse: '#0aa5b8', unlock: '#14c36a', sort: '#8338ec',
  swap: '#0aa5b8', move: '#5a5cf0', scissors: '#ff4f5e', eraser: '#ec4592', palette: '#a855f7', brush: '#ff6b1a', text: '#6b6f80', 'align-left': '#6b6f80', 'log-in': '#14c36a', 'log-out': '#ff4f5e',
  activity: '#ff3b5c', pill: '#0aa5b8', bandage: '#f29a00', medical: '#ff4f5e', 'graduation-cap': '#5a5cf0', ruler: '#f2b400', dumbbell: '#6b6f80', ball: '#ff6b1a', bicycle: '#14c36a', anchor: '#2160ff', tree: '#12a150',
  mountain: '#0aa5b8', bed: '#8338ec', door: '#8a5a2b', monitor: '#6b6f80', gamepad: '#8338ec', keyboard: '#6b6f80', mouse: '#6b6f80', watch: '#2160ff', radio: '#ff6b1a', glasses: '#5a5cf0',
  layout: '#5a5cf0', sidebar: '#5a5cf0', kanban: '#8338ec', browser: '#2160ff', fingerprint: '#ff4f5e', scan: '#0aa5b8', barcode: '#6b6f80', contactless: '#0f9d8a', bluetooth: '#2160ff', signal: '#14c36a', cast: '#2160ff',
  power: '#14c36a', 'bell-off': '#6b6f80', 'mic-off': '#6b6f80', help: '#8338ec', alert: '#f29a00', ban: '#ff4f5e', error: '#ff3b5c', gauge: '#ff6b1a', robot: '#0aa5b8', infinity: '#a855f7',
  'trending-up': '#14c36a', 'trending-down': '#ff4f5e', history: '#6b6f80', voicemail: '#8338ec', cash: '#12a150', scale: '#5a5cf0', accessibility: '#2160ff', gem: '#0aa5b8', lifebuoy: '#ff4f5e', feather: '#5a5cf0', dice: '#ff3b5c',
  locate: '#2160ff', navigation: '#2160ff', route: '#14c36a', sofa: '#8338ec', lamp: '#f2b400', flower: '#ec4592', paw: '#8a5a2b', apple: '#ff3b5c', pizza: '#ff8a00', cake: '#ec4592',
  'arrow-up-right': '#2160ff', 'arrow-up-left': '#2160ff', 'arrow-down-right': '#2160ff', 'arrow-down-left': '#2160ff', 'chevrons-right': '#2160ff', 'chevrons-left': '#2160ff', 'chevrons-up': '#2160ff', 'chevrons-down': '#2160ff', 'chevrons-up-down': '#5a5cf0',
  'corner-down-right': '#5a5cf0', 'corner-up-left': '#5a5cf0', 'rotate-cw': '#0aa5b8', 'rotate-ccw': '#0aa5b8', repeat: '#8338ec', shuffle: '#8338ec', maximize: '#0aa5b8', minimize: '#0aa5b8', 'arrow-to-top': '#2160ff', 'arrow-to-bottom': '#2160ff',
  merge: '#14c36a', split: '#ff8a00', 'turn-right': '#2160ff', 'turn-left': '#2160ff', enter: '#6b6f80', signpost: '#12a150',
  add: '#2160ff', remove: '#ff4f5e', tick: '#14c36a', 'plus-square': '#14c36a', 'check-double': '#2160ff', 'select-all': '#5a5cf0', grip: '#6b6f80', duplicate: '#0aa5b8', paste: '#0aa5b8', highlighter: '#f2b400',
  export: '#8338ec', import: '#2160ff', 'star-half': '#ffb400', 'star-off': '#ffb400', bookmarks: '#f29a00', 'pin-off': '#ff4f5e', pointer: '#5a5cf0', tap: '#2160ff', swipe: '#2160ff', pinch: '#2160ff',
  'long-press': '#2160ff', resize: '#0aa5b8', 'flip-horizontal': '#8338ec', 'flip-vertical': '#8338ec', restore: '#14c36a',
  dashboard: '#2160ff', 'panel-right': '#5a5cf0', 'panel-bottom': '#5a5cf0', columns: '#0aa5b8', rows: '#0aa5b8', tabs: '#2160ff', window: '#5a5cf0', windows: '#5a5cf0', modal: '#8338ec', tooltip: '#5a5cf0',
  dropdown: '#2160ff', accordion: '#0aa5b8', carousel: '#ec4592', checkbox: '#14c36a', 'radio-button': '#2160ff', 'input-field': '#5a5cf0', 'text-cursor': '#2160ff', button: '#2160ff', 'progress-bar': '#14c36a', breadcrumb: '#0aa5b8',
  pagination: '#2160ff', 'more-vertical': '#6b6f80', apps: '#5a5cf0', widget: '#ff8a00', command: '#5a5cf0',
  bold: '#5a5cf0', italic: '#5a5cf0', underline: '#2160ff', strikethrough: '#ff4f5e', heading: '#5a5cf0', paragraph: '#8338ec', 'align-center': '#0aa5b8', 'align-right': '#0aa5b8', 'align-justify': '#0aa5b8', 'list-ordered': '#2160ff',
  indent: '#0aa5b8', outdent: '#0aa5b8', unlink: '#ff4f5e', 'font-size': '#8338ec', 'text-color': '#ec4592', superscript: '#5a5cf0', subscript: '#5a5cf0', 'line-height': '#0aa5b8', 'spell-check': '#14c36a', translate: '#2160ff',
  font: '#8338ec', 'letter-case': '#8338ec', 'clear-format': '#ff4f5e', divider: '#0aa5b8', 'word-wrap': '#2160ff',
  'shield-plus': '#14c36a', 'shield-alert': '#f29a00', 'shield-off': '#ff4f5e', verified: '#2160ff', award: '#f2b400', ribbon: '#ec4592', 'progress-circle': '#2160ff', pending: '#f29a00', 'sync-off': '#ff4f5e',
  'cloud-check': '#14c36a', 'cloud-off': '#5a5cf0', 'cloud-upload': '#8338ec', 'cloud-download': '#2160ff', 'wifi-off': '#ff4f5e', 'battery-low': '#ff4f5e', 'battery-charging': '#14c36a', radar: '#12a150', siren: '#ff3b5c',
  'alert-circle': '#f29a00', 'stop-sign': '#ff3b5c', snooze: '#5a5cf0', notification: '#ff3b5c', contrast: '#5a5cf0', 'finish-flag': '#6b6f80', beacon: '#ff3b5c',
  'user-circle': '#2160ff', 'user-cog': '#5a5cf0', 'user-shield': '#14c36a', 'user-star': '#f2b400', 'user-heart': '#ff3b5c', 'user-edit': '#0aa5b8', 'user-lock': '#8338ec', 'user-search': '#2160ff', 'user-voice': '#ec4592',
  'user-off': '#ff4f5e', 'user-clock': '#f29a00', 'user-question': '#5a5cf0', team: '#2160ff', family: '#ec4592', contacts: '#0aa5b8', 'id-badge': '#2160ff', 'org-chart': '#5a5cf0', 'hand-wave': '#ffb400', 'hand-raised': '#ffb400',
  fist: '#f29a00', ear: '#ec4592', brain: '#ec4592', footprints: '#8a5a2b', baby: '#ffb400', wheelchair: '#2160ff',
  'chat-text': '#0aa5b8', 'chat-question': '#5a5cf0', 'chat-off': '#0aa5b8', 'chat-heart': '#ec4592', 'voice-message': '#8338ec', sticker: '#ffb400', 'mail-open': '#ff4f5e', newsletter: '#ff4f5e', mailbox: '#2160ff', 'reply-all': '#5a5cf0',
  outbox: '#8338ec', drafts: '#f29a00', sms: '#14c36a', 'phone-forward': '#14c36a', 'phone-off': '#ff4f5e', 'phone-incoming': '#14c36a', 'phone-outgoing': '#2160ff', 'phone-missed': '#ff4f5e', 'video-off': '#ff4f5e', 'screen-share': '#2160ff',
  broadcast: '#ff3b5c', podcast: '#8338ec', laugh: '#ffb400', poll: '#2160ff', thread: '#0aa5b8',
  file: '#2160ff', 'file-code': '#5a5cf0', 'file-image': '#14c36a', 'file-video': '#ff4f5e', 'file-audio': '#8338ec', 'file-zip': '#f29a00', 'file-search': '#2160ff', 'file-lock': '#5a5cf0', 'file-user': '#0aa5b8',
  'folder-open': '#2f7cf6', 'folder-lock': '#2f7cf6', 'folder-search': '#2f7cf6', 'folder-user': '#2f7cf6', folders: '#2f7cf6', notebook: '#ec4592', 'book-closed': '#8338ec', library: '#8a5a2b', binder: '#0aa5b8', scroll: '#f29a00',
  'clipboard-check': '#14c36a', 'clipboard-list': '#0aa5b8', signature: '#5a5cf0', stamp: '#ff4f5e', certificate: '#f2b400', 'file-chart': '#2160ff',
  braces: '#5a5cf0', brackets: '#5a5cf0', 'git-commit': '#ff6b1a', 'git-merge': '#8338ec', 'git-pull-request': '#14c36a', webhook: '#ec4592', function: '#8338ec', variable: '#0aa5b8', binary: '#14c36a', network: '#2160ff',
  workflow: '#5a5cf0', regex: '#ff4f5e', 'chart-area': '#2160ff', 'chart-donut': '#8338ec', 'chart-scatter': '#0aa5b8', candlestick: '#14c36a', funnel: '#f29a00', container: '#2160ff', spreadsheet: '#12a150', backup: '#5a5cf0',
  'hard-drive': '#6b6f80', memory: '#12a150', usb: '#2160ff', cookie: '#b8792e', api: '#8338ec',
  dollar: '#12a150', euro: '#2160ff', pound: '#8338ec', yen: '#ff4f5e', bitcoin: '#f7931a', 'piggy-bank': '#ec4592', safe: '#5a5cf0', refund: '#0aa5b8', exchange: '#f2b400', coupon: '#ff6b1a', tags: '#12a150',
  discount: '#ff4f5e', atm: '#2160ff', basket: '#ff6b1a', 'box-open': '#b8792e', boxes: '#b8792e', warehouse: '#5a5cf0', 'return-box': '#b8792e', 'gift-card': '#ec4592', 'card-reader': '#5a5cf0', 'cash-register': '#12a150',
  subscription: '#8338ec', 'money-bag': '#12a150', gavel: '#8a5a2b', deposit: '#f2b400',
  'calendar-range': '#ff4f5e', 'calendar-clock': '#ff4f5e', 'calendar-day': '#ff4f5e', 'world-clock': '#2160ff', timer: '#f29a00', sunrise: '#f29a00', sunset: '#ff6b1a', directions: '#f2b400', parking: '#2160ff', 'gas-station': '#ff4f5e',
  'ev-charger': '#14c36a', hospital: '#ff4f5e', school: '#f29a00', hotel: '#5a5cf0', factory: '#6b6f80', city: '#5a5cf0', church: '#8338ec', tent: '#12a150', beach: '#0aa5b8', bridge: '#ff4f5e', lighthouse: '#ff4f5e',
  castle: '#6b6f80', windmill: '#8a5a2b', 'traffic-light': '#6b6f80', road: '#5a5cf0',
  train: '#2160ff', bus: '#f29a00', ship: '#0aa5b8', taxi: '#f2b400', scooter: '#14c36a', motorcycle: '#ff4f5e', helicopter: '#5a5cf0', tram: '#12a150', sailboat: '#2160ff', 'hot-air-balloon': '#ff6b1a',
  suitcase: '#8338ec', backpack: '#ff4f5e', passport: '#5a5cf0', 'steering-wheel': '#6b6f80', tire: '#6b6f80', helmet: '#ff6b1a', satellite: '#5a5cf0', drone: '#6b6f80', van: '#0aa5b8', tractor: '#12a150',
  ambulance: '#ff4f5e', forklift: '#f29a00', crane: '#f2b400', skateboard: '#ec4592', parachute: '#ff4f5e',
  'skip-forward': '#8338ec', 'skip-back': '#8338ec', 'fast-forward': '#8338ec', rewind: '#8338ec', stop: '#ff4f5e', record: '#ff3b5c', playlist: '#8338ec', equalizer: '#14c36a', waveform: '#ec4592', vinyl: '#6b6f80', cassette: '#f29a00',
  film: '#5a5cf0', clapperboard: '#6b6f80', tv: '#5a5cf0', projector: '#0aa5b8', speaker: '#6b6f80', 'camera-off': '#ff4f5e', headset: '#2160ff', aperture: '#5a5cf0', images: '#14c36a', webcam: '#6b6f80', tablet: '#5a5cf0',
  router: '#2160ff', 'sim-card': '#f2b400', 'vr-headset': '#8338ec',
  circle: '#2160ff', square: '#14c36a', triangle: '#f29a00', hexagon: '#8338ec', pentagon: '#0aa5b8', rhombus: '#ec4592', shapes: '#5a5cf0', cube: '#0aa5b8', sphere: '#ff4f5e', cylinder: '#14c36a',
  pyramid: '#f2b400', vector: '#2160ff', bezier: '#8338ec', eyedropper: '#ec4592', swatches: '#ff6b1a', gradient: '#5a5cf0', opacity: '#2160ff', blur: '#0aa5b8', 'corner-radius': '#8338ec', distribute: '#14c36a',
  component: '#8338ec', group: '#5a5cf0', 'bring-front': '#2160ff', 'send-back': '#2160ff', lasso: '#f29a00',
  'cloud-sun': '#f29a00', 'cloud-moon': '#5a5cf0', 'cloud-snow': '#0aa5b8', 'cloud-lightning': '#8338ec', 'cloud-fog': '#6b6f80', rainbow: '#ec4592', tornado: '#5a5cf0', snowman: '#0aa5b8', 'shooting-star': '#f2b400',
  planet: '#f29a00', wave: '#2160ff', volcano: '#ff4f5e', cactus: '#12a150', 'palm-tree': '#12a150', 'pine-tree': '#12a150', mushroom: '#ff4f5e', sprout: '#14c36a', clover: '#12a150', tulip: '#ec4592', campfire: '#ff6b1a',
  butterfly: '#8338ec', bee: '#f2b400', fish: '#0aa5b8', bird: '#2160ff', shell: '#ec4592',
  'heart-pulse': '#ff3b5c', stethoscope: '#0aa5b8', syringe: '#2160ff', tooth: '#0aa5b8', lungs: '#ec4592', dna: '#8338ec', microscope: '#5a5cf0', virus: '#14c36a', mask: '#0aa5b8', 'weight-scale': '#5a5cf0', blood: '#ff3b5c',
  'hospital-bed': '#2160ff', running: '#ff6b1a', 'water-bottle': '#2160ff', burger: '#f29a00', 'ice-cream': '#ec4592', donut: '#ec4592', wine: '#c2185b', beer: '#f2b400', hammer: '#2160ff', wrench: '#5a5cf0',
  screwdriver: '#ff6b1a', toolbox: '#ff4f5e', candle: '#f2b400', cheese: '#f2b400',
};
// a twin wears its icon's colour (filled in below, once TWINS is known)

/** A full heart, w wide, centred on cx, cy. */
const heartD = (cx: number, cy: number, w: number) => {
  const k = w / 38, P = (x: number, y: number) => `${+(cx + (x - 24) * k).toFixed(2)} ${+(cy + (y - 24.25) * k).toFixed(2)}`;
  return `M${P(24, 41)}C${P(22.8, 41)} ${P(21.6, 40.6)} ${P(20.7, 39.8)}C${P(13.2, 33.4)} ${P(5, 26.6)} ${P(5, 17.8)}C${P(5, 12.1)} ${P(9.4, 7.5)} ${P(15, 7.5)}C${P(18.6, 7.5)} ${P(21.9, 9.4)} ${P(24, 12.3)}C${P(26.1, 9.4)} ${P(29.4, 7.5)} ${P(33, 7.5)}C${P(38.6, 7.5)} ${P(43, 12.1)} ${P(43, 17.8)}C${P(43, 26.6)} ${P(34.8, 33.4)} ${P(27.3, 39.8)}C${P(26.4, 40.6)} ${P(25.2, 41)} ${P(24, 41)}Z`;
};
/** A point at distance r from (cx, cy), angle th degrees counter-clockwise from the right. */
const at3 = (cx: number, cy: number, r: number, th: number): Pt => [+(cx + r * Math.cos((th * Math.PI) / 180)).toFixed(2), +(cy - r * Math.sin((th * Math.PI) / 180)).toFixed(2)];
const rad = (a: number) => (a * Math.PI) / 180;
const at = (cx: number, cy: number, r: number, a: number): Pt => [cx + r * Math.cos(rad(a - 90)), cy + r * Math.sin(rad(a - 90))];
/** A star with n points, outer and inner radius. */
const starPts = (cx: number, cy: number, n: number, R: number, r: number): Pt[] =>
  Array.from({ length: n * 2 }, (_, i) => at(cx, cy, i % 2 ? r : R, (i * 180) / n));
/** A gear as one path: n flat-topped teeth between root r and tip R (tip and base in degrees), every corner filleted, the roots following the circle. */
const gearD = (cx: number, cy: number, n: number, R: number, r: number, tip: number, base: number, rt: number, rr: number) => {
  const c: [Pt, number][] = [], s = 360 / n, f = (v: number) => +v.toFixed(2);
  for (let t = 0; t < n; t++) {
    const a = t * s;
    c.push([at(cx, cy, r, a - base / 2), rr], [at(cx, cy, R, a - tip / 2), rt], [at(cx, cy, R, a + tip / 2), rt], [at(cx, cy, r, a + base / 2), rr]);
    for (const i of [1, 2]) c.push([at(cx, cy, r, a + base / 2 + ((s - base) * i) / 3), 0]);
  }
  const u = (p: Pt, q: Pt): Pt => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  return c.map(([p, rad], i) => {
    const m = i ? 'L' : 'M';
    if (!rad) return `${m}${f(p[0])} ${f(p[1])}`;
    const a = u(p, c[(i + c.length - 1) % c.length][0]), b = u(p, c[(i + 1) % c.length][0]);
    const th = Math.acos(a[0] * b[0] + a[1] * b[1]), t = rad / Math.tan(th / 2), h = (4 / 3) * Math.tan((Math.PI - th) / 4) * rad;
    const p1 = [p[0] + a[0] * t, p[1] + a[1] * t], p2 = [p[0] + b[0] * t, p[1] + b[1] * t];
    return `${m}${f(p1[0])} ${f(p1[1])}C${f(p1[0] - a[0] * h)} ${f(p1[1] - a[1] * h)} ${f(p2[0] - b[0] * h)} ${f(p2[1] - b[1] * h)} ${f(p2[0])} ${f(p2[1])}`;
  }).join('') + 'Z';
};
/** A four-pointed sparkle with concave sides. */
const sparkle = (cx: number, cy: number, R: number) => {
  const q = R * 0.1, h = R * 0.56;
  return `M${cx} ${cy - R}C${cx + q} ${cy - R + h} ${cx + R - h} ${cy - q} ${cx + R} ${cy}C${cx + R - h} ${cy + q} ${cx + q} ${cy + R - h} ${cx} ${cy + R}C${cx - q} ${cy + R - h} ${cx - R + h} ${cy + q} ${cx - R} ${cy}C${cx - R + h} ${cy - q} ${cx - q} ${cy - R + h} ${cx} ${cy - R}Z`;
};

/** A circle as four cubic arcs, for paths that need one (a ring cut from a shape). */
const circleD = (cx: number, cy: number, r: number) => {
  const k = r * 0.5523;
  return `M${cx} ${cy - r}C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}Z`;
};
/** A line that wipes away at the start, then draws itself on from `from`, over `len` frames. */
const drawOn = (from: number, len = 14): Key[] => [[0, { d: 1 }, 'linear'], [3, { d: 0, o: 0 }], [from, { d: 0, o: 0 }, 'linear'], [from + 1, { d: 0.04 }, 'out'], [from + len, { d: 1 }]];
/** The same keyframes a few frames later, with each move scaled: a part that follows the body a beat behind. */
const lag = (k: Key[], by: number, amp = 1): Key[] => k.map(([t, p, e]) => [t + by, Object.fromEntries(Object.entries(p).map(([n, v]) => [n, n === 'r' || n === 'dx' || n === 'dy' ? (v as number) * amp : v])) as Pose, e]);

// ---------- shared moves ----------
const coinHop: Key[] = [[0, {}, 'in'], [6, { dy: 1.2, s: [1.08, 0.9] }, 'out'], [13, { dy: -3.5, s: [0.04, 1.02] }, 'linear'], [20, { dy: -5 }, 'linear'], [27, { dy: -3.5, s: [0.04, 1] }, 'in'], [34, { dy: 0.8, s: [1.1, 0.9] }, 'out'], [42, { dy: -0.4, s: [0.98, 1.02] }, 'inOut'], [50, {}]];
const coinEdge: Key[] = [[0, { o: 0 }, 'in'], [6, { dy: 1.2, o: 0 }, 'out'], [11, { dy: -3, o: 0 }], [13, { dy: -3.5 }], [15, { dy: -4, o: 0 }], [25, { dy: -4, o: 0 }], [27, { dy: -3.5 }], [29, { dy: -3, o: 0 }, 'in'], [34, { dy: 0.8, o: 0 }], [50, { o: 0 }]];
const bellSwing: Key[] = [[0, {}, 'in'], [4, { r: -4 }, 'out'], [12, { r: 15 }, 'inOut'], [22, { r: -11 }, 'inOut'], [31, { r: 7 }, 'inOut'], [39, { r: -3.5 }, 'inOut'], [46, { r: 1.5 }, 'inOut'], [52, {}]];
const heartBeat: Key[] = [[0, {}, 'in'], [5, { s: 0.9 }, 'out'], [11, { s: 1.18 }, 'inOut'], [17, { s: 0.96 }, 'out'], [23, { s: 1.1 }, 'inOut'], [36, {}]];
const lensScan: Key[] = [[0, {}, 'inOut'], [10, { dx: -2, dy: -2, r: -6 }, 'inOut'], [20, { dx: 2, dy: -2.5, r: 4 }, 'inOut'], [30, { dx: 2, dy: 1.5, r: 6 }, 'inOut'], [40, { dx: -1, dy: 1 }, 'inOut'], [48, {}]];
const planeFly: Key[] = [[0, {}, 'in'], [8, { dx: -3, dy: 3, s: 0.94, r: -4 }, 'in'], [20, { dx: 16, dy: -16, s: 0.8, o: 0 }], [21, { dx: -14, dy: 14, s: 0.85, o: 0 }, 'out'], [40, { dx: 0.6, dy: -0.6 }, 'inOut'], [48, {}]];
const lidLift: Key[] = [[0, {}, 'in'], [5, { r: 2, dy: 0.4 }, 'out'], [16, { r: -12, dy: -1.5 }, 'inOut'], [30, { r: -12, dy: -1.5 }, 'in'], [38, { r: 1.5, dy: 0.3 }, 'out'], [44, { r: -0.6 }, 'inOut'], [50, {}]];
const binSettle: Key[] = [[30, {}, 'in'], [38, { s: [1.04, 0.96] }, 'out'], [48, {}]];
const drop: Key[] = [[0, {}, 'in'], [6, { dy: -2 }, 'in'], [16, { dy: 10, o: 0 }], [17, { dy: -11, o: 0 }, 'out'], [30, { dy: 1 }, 'inOut'], [38, {}]];
const rise: Key[] = [[0, {}, 'in'], [6, { dy: 2 }, 'in'], [16, { dy: -10, o: 0 }], [17, { dy: 11, o: 0 }, 'out'], [30, { dy: -1 }, 'inOut'], [38, {}]];
const shackle: Key[] = [[0, {}, 'out'], [10, { dy: -3 }], [18, { dy: -3, r: 20 }, 'inOut'], [36, { dy: -3, r: 20 }, 'inOut'], [44, { dy: -3 }, 'in'], [50, { dy: 0.5 }, 'out'], [56, {}]];
const ring: Key[] = [[0, {}, 'inOut'], [4, { r: -12 }, 'inOut'], [8, { r: 12 }, 'inOut'], [12, { r: -12 }, 'inOut'], [16, { r: 10 }, 'inOut'], [20, { r: -7 }, 'inOut'], [24, { r: 4 }, 'inOut'], [28, {}]];
const cardTilt: Key[] = [[0, {}, 'in'], [6, { dy: 1, r: 1 }, 'out'], [18, { dy: -3.5, r: -5 }, 'inOut'], [30, { dy: 0.6, r: 1.2 }, 'inOut'], [40, {}]];
/** The eye closes: the almond fades as it narrows and a closed lid shows for a moment; nothing thins to a hairline. */
const blink: Key[] = [[0, {}, 'in'], [4, { s: [1, 0.5], o: 0 }], [10, { s: [1, 0.5], o: 0 }, 'out'], [16, { s: [1, 1.03] }, 'inOut'], [20, {}]];
const lidShow: Key[] = [[0, { o: 0 }], [3, { o: 0 }], [5, {}], [9, {}], [11, { o: 0 }]];
const look: Key[] = [[0, {}, 'in'], [4, { o: 0 }], [10, { o: 0 }, 'out'], [15, {}], [20, {}, 'inOut'], [30, { dx: -3.25 }], [38, { dx: -3.25 }, 'inOut'], [48, { dx: 3.25 }], [54, { dx: 3.25 }, 'inOut'], [64, {}]];
const giftLid: Key[] = [[0, {}, 'in'], [6, { dy: 1.4 }, 'out'], [16, { dy: -5.6, r: -6 }, 'inOut'], [26, { dy: -4.9, r: 4.5 }, 'in'], [34, { dy: 0.4 }, 'out'], [42, {}]];
const giftBox: Key[] = [[0, {}, 'in'], [6, { s: [1.05, 0.92] }, 'out'], [14, {}], [30, {}, 'in'], [36, { s: [1.04, 0.95] }, 'out'], [46, {}]];
const cartRoll: Key[] = [[0, {}, 'in'], [6, { dx: -2, r: -3 }, 'out'], [18, { dx: 3, r: 4 }, 'inOut'], [30, { dx: -0.6, r: -1 }, 'inOut'], [38, {}]];
const flapOpen: Key[] = [[0, {}, 'out'], [12, { s: [1, 0.86] }], [34, { s: [1, 0.86] }, 'in'], [42, { s: [1.01, 1.02] }, 'out'], [50, {}]];
const bubblePop: Key[] = [[0, {}, 'in'], [6, { s: [1.05, 0.94] }, 'out'], [16, { s: [0.96, 1.07], dy: -1.5 }, 'inOut'], [28, { s: [1.02, 0.98] }, 'inOut'], [38, {}]];
/** A piece behind that slides a little and back, without fading. */
const pageDrift = (dx: number, dy: number, at = 18): Key[] => [[0, {}, 'in'], [6, { dx: -dx * 0.2, dy: -dy * 0.2 }, 'out'], [at, { dx, dy }, 'inOut'], [at + 26, {}]];
const pageNudge: Key[] = [[0, {}, 'in'], [6, { dy: 1 }, 'out'], [16, { dy: -1.5 }, 'inOut'], [30, {}]];
const badge: Key[] = [[0, {}, 'in'], [8, { s: 0.7 }, 'back'], [24, {}]];
const swingTag: Key[] = [[0, {}, 'in'], [5, { r: 4 }, 'out'], [14, { r: -16 }, 'inOut'], [24, { r: 11 }, 'inOut'], [33, { r: -6 }, 'inOut'], [41, { r: 3 }, 'inOut'], [48, {}]];
const pinDrop: Key[] = [[0, {}, 'in'], [5, { s: [1.06, 0.92] }, 'out'], [16, { dy: -3.5, s: [0.96, 1.05] }, 'in'], [24, { dy: 0.4, s: [1.07, 0.93] }, 'out'], [32, { dy: -0.8, s: [0.98, 1.02] }, 'inOut'], [40, {}]];
const nibWrite: Key[] = [[0, {}, 'in'], [6, { r: 4 }, 'out'], [18, { r: -14, dx: -2, dy: -1 }, 'inOut'], [32, { r: 6, dx: 2 }, 'inOut'], [44, {}]];
const caseLift: Key[] = [[0, {}, 'in'], [6, { dy: 1, s: [1.04, 0.95] }, 'out'], [18, { dy: -4, r: -6, s: [0.98, 1.03] }, 'in'], [28, { dy: 0.6, r: 2, s: [1.04, 0.96] }, 'out'], [38, { r: -0.8 }, 'inOut'], [46, {}]];
const envelope: Key[] = [[4, {}, 'in'], [8, { s: [1.03, 0.97] }, 'out'], [18, {}], [48, {}, 'in'], [52, { s: [1.03, 0.96] }, 'out'], [62, {}]];
const tilt: Key[] = [[0, {}, 'in'], [6, { r: 2, dy: 0.5 }, 'out'], [16, { r: -6, dy: -1.5 }, 'inOut'], [28, { r: 3 }, 'inOut'], [38, {}]];
const dayPop = (t: number): Key[] => [[t, {}, 'in'], [t + 5, { s: 0.3 }, 'back'], [t + 16, {}]];
const rowFill = (t: number): Key[] => [[t - 6, {}, 'in'], [t, { s: [0.1, 1] }, 'out'], [t + 16, {}]];
const barGrow = (t: number): Key[] => [[t, {}, 'in'], [t + 8, { s: [1, 0.2] }, 'back'], [t + 24, {}]];
const dotWave = (i: number, base = 4): Key[] => [[base + 5 * i, {}, 'inOut'], [base + 5 * i + 6, { dy: -3 }, 'inOut'], [base + 5 * i + 12, {}], [base + 30 + 5 * i, {}, 'inOut'], [base + 36 + 5 * i, { dy: -3 }, 'inOut'], [base + 42 + 5 * i, {}]];
const replyDots = (i: number): Key[] => [[4, {}, 'in'], [10, { s: 0.6 }, 'back'], [22 + 3 * i, {}, 'out'], [28 + 3 * i, { dy: -1 }, 'inOut'], [36 + 3 * i, {}]];
/** Glass forms for line icons. A thick arc as one closed shape with round ends: centred on radius r, w wide, clockwise from a0 to a1 (0 at the top). */
const arcBand = (cx: number, cy: number, r: number, w: number, a0: number, a1: number): Pt[] => {
  const n = Math.ceil((a1 - a0) / 6), pts: Pt[] = [];
  const [ex, ey] = at(cx, cy, r, a1), [sx, sy] = at(cx, cy, r, a0);
  for (let i = 0; i <= n; i++) pts.push(at(cx, cy, r + w / 2, a0 + ((a1 - a0) * i) / n));
  for (let i = 1; i < 8; i++) pts.push(at(ex, ey, w / 2, a1 + (180 * i) / 8));
  for (let i = 0; i <= n; i++) pts.push(at(cx, cy, r - w / 2, a1 - ((a1 - a0) * i) / n));
  for (let i = 1; i < 8; i++) pts.push(at(sx, sy, w / 2, a0 + 180 + (180 * i) / 8));
  return pts.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)] as Pt);
};
/** A chain link: a capsule ring, horizontal, centred at (cx, cy), `len` long, outer radius R, `t` thick (an even-odd path). */
const ringD = (cx: number, cy: number, len: number, R: number, t: number) => {
  const loop = (r: number) => {
    const pts: Pt[] = [], a = cx - len / 2 + R, b = cx + len / 2 - R;
    for (let i = 0; i <= 12; i++) { const th = -Math.PI / 2 + (Math.PI * i) / 12; pts.push([b + r * Math.cos(th), cy + r * Math.sin(th)]); }
    for (let i = 0; i <= 12; i++) { const th = Math.PI / 2 + (Math.PI * i) / 12; pts.push([a + r * Math.cos(th), cy + r * Math.sin(th)]); }
    return `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;
  };
  return loop(R) + loop(R - t);
};
const arrowShoot: Key[] = [[0, {}, 'inOut'], [6, { dx: -3 }, 'in'], [16, { dx: 16, o: 0 }], [17, { dx: -14, o: 0 }, 'out'], [32, { dx: 1 }, 'inOut'], [40, {}]];
const spin: Key[] = [[0, {}, 'in'], [8, { r: -30 }, 'out'], [38, { r: 372 }, 'inOut'], [46, { r: 360 }]];
const linkPull = (dir: 1 | -1): Key[] => [[0, {}, 'in'], [6, { dx: 0.8 * dir, dy: -0.8 * dir }, 'out'], [16, { dx: -2.8 * dir, dy: 2.8 * dir }, 'in'], [26, { dx: 0.6 * dir, dy: -0.6 * dir }, 'out'], [34, {}]];

/** A speech bubble with its tail drawn as one shape, so the outline runs round both without a seam. */
const BUBBLE = 'M13 9H33C37.4 9 41 12.6 41 17V27C41 31.4 37.4 35 33 35H21L13.9 40.8C12.2 42.2 9.8 40.8 10.1 38.6L10.6 34.4C7.4 33.1 5 30.3 5 27V17C5 12.6 8.6 9 13 9Z';
/** A bell whose sides run in one curve from the dome to a rounded rim; no shoulder, no knob. */
const BELL = 'M24 7C17.1 7 12.9 12.4 12.9 19C12.9 25.8 11.2 29.4 9.4 31.3C8.1 32.7 9 35 10.9 35H37.1C39 35 39.9 32.7 38.6 31.3C36.8 29.4 35.1 25.8 35.1 19C35.1 12.4 30.9 7 24 7Z';
const PIN = 'M24 42.5C22.6 42.5 21.3 41.9 20.4 40.8C15.9 35.3 11 27.7 11 19.5C11 12.3 16.8 6.5 24 6.5S37 12.3 37 19.5C37 27.7 32.1 35.3 27.6 40.8C26.7 41.9 25.4 42.5 24 42.5Z';
const EYE = 'M4 24C8.5 15.5 15.8 11 24 11C32.2 11 39.5 15.5 44 24C39.5 32.5 32.2 37 24 37C15.8 37 8.5 32.5 4 24Z';
/** A house in one outline: rounded ridge and eaves, soft feet; no chimney. */
const HOUSE = 'M14 41C11.24 41 9 38.76 9 36V23.11C9 22.4 9.3 21.73 9.83 21.26L21.66 10.61C22.99 9.41 25.01 9.41 26.34 10.61L38.17 21.26C38.7 21.73 39 22.4 39 23.11V36C39 38.76 36.76 41 34 41Z';
/** A paper plane, mirror-symmetric about its 45-degree spine, every tip rounded. */
const PLANE = 'M36.08 9.04C38.2 8.19 40.31 10.3 39.46 12.42L29.58 37.06C28.76 39.1 25.84 39.05 25.09 36.98L21.69 27.53C21.57 27.19 21.31 26.93 20.97 26.81L11.52 23.41C9.45 22.66 9.4 19.74 11.44 18.92Z';
const BIN = 'M11.68 19.46C11.58 18.41 12.41 17.5 13.47 17.5H34.53C35.59 17.5 36.42 18.41 36.32 19.46L34.67 37.41C34.46 39.73 32.52 41.5 30.19 41.5H17.81C15.48 41.5 13.54 39.73 13.33 37.41Z';
const bubbleSay: Key[] = [[0, {}, 'in'], [5, { s: [1.04, 0.95] }, 'out'], [14, { s: [0.97, 1.05] }, 'inOut'], [24, {}]];

// ---------- pointing: one drawing, turned to face each way, with its motion turned the same way ----------
const turnPt = (deg: number) => ([x, y]: Pt): Pt => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [+(24 + (x - 24) * c - (y - 24) * s).toFixed(2), +(24 + (x - 24) * s + (y - 24) * c).toFixed(2)]; };
/** Keyframes that move along x, aimed at an angle instead (0 is right, 90 is down). */
const aim = (k: Key[], deg: number): Key[] => k.map(([t, p, e]) => { const { dx, ...rest } = p; return [t, dx === undefined ? rest : { ...rest, dx: +(dx * Math.cos(rad(deg))).toFixed(2), dy: +(dx * Math.sin(rad(deg))).toFixed(2) }, e] as Key; });
/** The arrow that shoots off and slides back in from behind, facing `deg`. */
const arrowTo = (deg: number): Item[] => {
  const t = turnPt(deg), k = aim(arrowShoot, deg);
  return [
    { role: 'main', type: 'line', pts: [[11, 24], [36, 24]].map((p) => t(p as Pt)), w: 3.8, glass: { solid: true, parts: [{ type: 'line', pts: [[8, 24], [33, 24]].map((p) => t(p as Pt)), w: 4.4 }] }, k },
    { role: 'main', overlap: true, type: 'line', pts: [[27, 13], [38, 24], [27, 35]].map((p) => t(p as Pt)), w: 3.8, glass: { parts: [{ type: 'poly', pts: [[22.5, 10.5], [41, 24], [22.5, 37.5], [27.5, 24]].map((p) => t(p as Pt)), round: 2.6 }] }, k },
  ];
};
const nudge: Key[] = [[0, {}, 'in'], [5, { dx: -2.5 }, 'out'], [13, { dx: 5 }, 'inOut'], [21, { dx: 0.5 }, 'in'], [27, { dx: 3 }, 'out'], [38, {}]];
/** A chevron that leans back and nudges the way it points. */
const chevronTo = (deg: number): Item[] => {
  const t = turnPt(deg);
  return [{ role: 'main', type: 'line', pts: [[18, 11.5], [30.5, 24], [18, 36.5]].map((p) => t(p as Pt)), w: 3.8, glass: { parts: [{ type: 'poly', pts: [[15.5, 9], [33.5, 24], [15.5, 39], [21.5, 24]].map((p) => t(p as Pt)), round: 2.6 }] }, k: aim(nudge, deg) }];
};
const slideIn = (i: number): Key[] => [[3 * i, {}, 'in'], [3 * i + 7, { s: [0.3, 1] }, 'back'], [3 * i + 17, { s: [1.08, 1] }, 'inOut'], [3 * i + 25, {}]];
const hop = (i: number): Key[] => [[4 + 4 * i, {}, 'inOut'], [10 + 4 * i, { dy: -5 }, 'inOut'], [16 + 4 * i, {}]];
const quarterTurn: Key[] = [[0, {}, 'in'], [6, { r: -15, s: 0.88 }, 'out'], [26, { r: 100, s: 1.06 }, 'inOut'], [36, { r: 90 }]];
const press: Key[] = [[0, {}, 'in'], [6, { s: 0.92 }, 'out'], [18, { s: 1.05 }, 'inOut'], [28, {}]];
const shootOut: Key[] = [[0, {}, 'in'], [6, { dx: -2, dy: 2 }, 'in'], [16, { dx: 9, dy: -9, o: 0 }], [17, { dx: -8, dy: 8, o: 0 }, 'out'], [30, { dx: 0.6, dy: -0.6 }, 'inOut'], [38, {}]];
const pencilWrite: Key[] = [[0, {}, 'in'], [6, { r: 4 }, 'out'], [14, { r: -8, dx: -1.5 }, 'inOut'], [30, { r: 5, dx: 3 }, 'inOut'], [42, {}]];

const shoulders: Key[] = [[0, {}, 'in'], [6, { s: [1.06, 0.92] }, 'out'], [16, { s: [0.97, 1.04] }, 'inOut'], [26, {}]];
const headBob: Key[] = [[0, {}, 'in'], [7, { dy: 1.5 }, 'out'], [17, { dy: -3 }, 'inOut'], [28, { dy: 0.5 }, 'inOut'], [36, {}]];
const settle: Key[] = [[0, {}, 'in'], [6, { s: [1.03, 0.96] }, 'out'], [16, { s: [0.99, 1.02] }, 'inOut'], [26, {}]];
const SPEAKER = 'M7 19.5C7 18.1 8.1 17 9.5 17H14L21.6 10.7C23.2 9.4 25.5 10.5 25.5 12.6V35.4C25.5 37.5 23.2 38.6 21.6 37.3L14 31H9.5C8.1 31 7 29.9 7 28.5Z';
const speakerPulse: Key[] = [[0, {}, 'in'], [6, { s: 0.94 }, 'out'], [16, { s: 1.05 }, 'inOut'], [28, {}]];
const buzz: Key[] = [[0, {}, 'inOut'], [4, { r: -5 }, 'inOut'], [8, { r: 5 }, 'inOut'], [12, { r: -4 }, 'inOut'], [16, { r: 3 }, 'inOut'], [20, {}, 'inOut'], [26, { r: -3 }, 'inOut'], [30, { r: 3 }, 'inOut'], [34, {}]];
const sway: Key[] = [[0, {}, 'in'], [6, { r: -6 }, 'out'], [16, { r: 8, dy: -1.5 }, 'inOut'], [26, { r: -3 }, 'inOut'], [34, {}]];
const pulse = (t: number): Key[] => [[t, {}, 'in'], [t + 5, { s: 1.14 }, 'out'], [t + 14, {}]];
const unfold: Key[] = [[0, {}, 'in'], [9, { s: [0.62, 1.02] }, 'out'], [22, { s: [1.05, 0.99] }, 'inOut'], [30, { s: [0.98, 1] }, 'inOut'], [36, {}]];
/** The longest unbroken run of the points that pass `keep`, in order, on a closed loop. */
const run = (pts: Pt[], keep: (p: Pt) => boolean): Pt[] => { const n = pts.length, i0 = pts.findIndex((p, i) => keep(p) && !keep(pts[(i + n - 1) % n])); return Array.from({ length: n }, (_, i) => pts[(i0 + i) % n]).filter(keep); };
/** A crescent: one disc with a second, offset disc bitten out of it. */
const crescent = (o: Pt, R: number, c: Pt, r: number): Pt[] => {
  const ring = (m: Pt, q: number) => Array.from({ length: 90 }, (_, i) => at(m[0], m[1], q, i * 4));
  const outer = run(ring(o, R), ([x, y]) => Math.hypot(x - c[0], y - c[1]) > r + 0.01);
  const inner = run(ring(c, r), ([x, y]) => Math.hypot(x - o[0], y - o[1]) < R - 0.01);
  const end = outer[outer.length - 1], near = (p: Pt) => Math.hypot(p[0] - end[0], p[1] - end[1]);
  return [...outer, ...(near(inner[0]) < near(inner[inner.length - 1]) ? inner : [...inner].reverse())].map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)] as Pt);
};
/** One corner square of a QR code: the frame and the block inside it. */
const qrCorner = (x: number, y: number, t: number): Item[] => [
  { role: 'main', type: 'rect', x, y, w: 15, h: 15, r: 4.2, k: dayPop(t) },
  { role: 'accent', type: 'rect', x: x + 5, y: y + 5, w: 5, h: 5, r: 1.4, k: dayPop(t) },
];
const carry: Key[] = [[0, {}, 'in'], [6, { r: 5 }, 'out'], [16, { r: -9, dx: -1 }, 'inOut'], [26, { r: 6 }, 'inOut'], [34, { r: -2.5 }, 'inOut'], [42, {}]];
const drive: Key[] = [[0, {}, 'in'], [6, { dx: -2.5, r: -2 }, 'out'], [18, { dx: 3.5, r: 1.5 }, 'inOut'], [28, { dx: -0.6, r: -0.5 }, 'inOut'], [36, {}]];
const touchDown: Key[] = [[0, {}, 'in'], [6, { dy: -6 }, 'out'], [14, { dy: 1.5, s: [1.06, 0.92] }, 'in'], [22, { dy: -1, s: [0.98, 1.03] }, 'inOut'], [30, {}]];
const keyTurn: Key[] = [[0, {}, 'in'], [6, { r: 8 }, 'out'], [16, { r: -28 }, 'inOut'], [30, { r: -28 }, 'in'], [38, { r: 3 }, 'out'], [46, {}]];
const hoist: Key[] = [[0, {}, 'in'], [6, { dy: 1.5, s: [1.04, 0.96] }, 'out'], [18, { dy: -4, r: -4 }, 'inOut'], [28, { dy: -4, r: 4 }, 'inOut'], [38, { dy: 0.5 }, 'in'], [44, {}]];
const rattle: Key[] = [[4, {}, 'inOut'], [8, { dx: -0.7 }, 'inOut'], [12, { dx: 0.7 }, 'inOut'], [16, { dx: -0.7 }, 'inOut'], [20, { dx: 0.7 }, 'inOut'], [24, {}]];
const column = (t: number): Key[] => [[t, {}, 'in'], [t + 6, { s: [1, 0.3] }, 'back'], [t + 18, {}]];
const coronate: Key[] = [[0, {}, 'in'], [6, { dy: -6, r: -8 }, 'out'], [16, { dy: 1, r: 4, s: [1.05, 0.94] }, 'in'], [24, { dy: -0.5, r: -1 }, 'inOut'], [32, {}]];
const flip: Key[] = [[0, {}, 'in'], [8, { r: -12 }, 'out'], [30, { r: 192 }, 'inOut'], [40, { r: 180 }]];
const fallDrop = (t: number): Key[] => [[t, {}, 'in'], [t + 10, { dy: 6, o: 0 }], [t + 11, { dy: -4, o: 0 }, 'out'], [t + 20, {}]];
const steam = (t: number): Key[] => [[t, {}, 'inOut'], [t + 12, { dy: -5, o: 0 }], [t + 13, { dy: 3, o: 0 }, 'out'], [t + 24, {}]];
const suspension: Key[] = [[0, {}, 'in'], [6, { dy: 1.5, s: [1.03, 0.95] }, 'out'], [14, { dy: -2.5 }, 'in'], [22, { dy: 0.8, s: [1.02, 0.97] }, 'out'], [30, {}]];
const flicker: Key[] = [[0, {}, 'inOut'], [6, { s: [1.08, 0.9] }, 'inOut'], [12, { s: [0.92, 1.12] }, 'inOut'], [18, { s: [1.05, 0.95] }, 'inOut'], [24, { s: [0.96, 1.06] }, 'inOut'], [32, {}]];
const leafSway: Key[] = [[0, {}, 'in'], [8, { r: -8 }, 'out'], [20, { r: 10 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]];
const takeOff: Key[] = [[0, {}, 'in'], [6, { dy: 2, s: 0.95 }, 'in'], [18, { dy: -9, s: 1.1, o: 0 }], [19, { dy: 10, s: 0.9, o: 0 }, 'out'], [34, { dy: -1 }, 'inOut'], [42, {}]];
const stack = (t: number): Key[] => [[t, {}, 'in'], [t + 6, { dy: -4 }, 'out'], [t + 14, { dy: 1.2 }, 'in'], [t + 22, {}]];
const scuttle: Key[] = [[0, {}, 'inOut'], [4, { dy: -1, r: -5 }, 'inOut'], [8, { r: 5 }, 'inOut'], [12, { dy: -1.5, r: -5 }, 'inOut'], [16, { r: 4 }, 'inOut'], [22, {}]];
const plugIn: Key[] = [[0, {}, 'in'], [8, { dy: 4 }, 'out'], [16, { dy: -2.5, s: [1.03, 0.96] }, 'in'], [22, { dy: 0.5 }, 'out'], [30, {}]];
const launch: Key[] = [[0, {}, 'inOut'], [4, { dx: -0.6 }, 'inOut'], [7, { dx: 0.6 }, 'inOut'], [10, { dx: -0.6 }, 'inOut'], [13, { dx: 0.4, dy: 1 }, 'in'], [26, { dy: -14, o: 0 }], [27, { dy: 12, o: 0 }, 'out'], [42, { dy: -1 }, 'inOut'], [50, {}]];
const swirl: Key[] = [[0, {}, 'in'], [6, { r: -8 }, 'out'], [16, { r: 8 }, 'inOut'], [26, { r: -3 }, 'inOut'], [34, {}]];
const led = (t: number): Key[] => [[t, {}, 'linear'], [t + 2, { o: 0.15 }, 'linear'], [t + 6, {}, 'linear'], [t + 8, { o: 0.15 }, 'linear'], [t + 12, {}]];
const twinkle = (t: number): Key[] => [[t, {}, 'in'], [t + 6, { s: 0.2 }, 'back'], [t + 18, { r: 90 }]];
const bubbleUp = (t: number): Key[] => [[t, {}, 'in'], [t + 12, { dy: -5, o: 0 }], [t + 13, { o: 0 }, 'out'], [t + 22, {}]];
/** A spinner's spokes: the bright one runs once round, each spoke fading behind it. */
const spoke = (i: number): Key[] => { const grade = [1, 0.8, 0.62, 0.46, 0.34, 0.26, 0.22, 0.22]; return Array.from({ length: 9 }, (_, n) => [4 * n, { o: grade[(((n - i) % 8) + 8) % 8] }, 'linear'] as Key); };
const thumbUp: Key[] = [[0, {}, 'in'], [6, { r: 8, dy: 1 }, 'out'], [16, { r: -12, dy: -3 }, 'inOut'], [24, { r: 3 }, 'inOut'], [30, { r: -5, dy: -1 }, 'inOut'], [38, {}]];
const thumbDown: Key[] = [[0, {}, 'in'], [6, { r: -8, dy: -1 }, 'out'], [16, { r: 12, dy: 3 }, 'inOut'], [24, { r: -3 }, 'inOut'], [30, { r: 5, dy: 1 }, 'inOut'], [38, {}]];
const kick: Key[] = [[0, {}, 'in'], [6, { r: 4 }, 'in'], [10, { r: -7, dx: -1.5 }, 'out'], [18, { r: 2 }, 'inOut'], [26, {}]];
const float: Key[] = [[0, {}, 'inOut'], [10, { dy: -3, r: -6 }, 'inOut'], [22, { dy: -1, r: 6 }, 'inOut'], [34, { dy: -2, r: -2 }, 'inOut'], [44, {}]];
const pendulum: Key[] = [[0, {}, 'in'], [6, { r: 4 }, 'out'], [16, { r: -10 }, 'inOut'], [26, { r: 7 }, 'inOut'], [34, { r: -3 }, 'inOut'], [42, {}]];
const quoteHop = (t: number): Key[] => [[t, {}, 'in'], [t + 6, { dy: 2, s: [1.05, 0.94] }, 'out'], [t + 14, { dy: -4, r: -5 }, 'in'], [t + 22, { dy: 0.5 }, 'out'], [t + 28, {}]];
/** A piece of confetti: it starts back at the popper's mouth, too small to see, and bursts out to its place. */
const burst = (x: number, y: number, t: number): Key[] => [[0, {}, 'linear'], [3, { dx: (22 - x) * 0.8, dy: (27 - y) * 0.8, s: 0 }], [t, { dx: (22 - x) * 0.8, dy: (27 - y) * 0.8, s: 0 }, 'out'], [t + 12, { s: 1.25 }, 'inOut'], [t + 20, {}]];
const jab: Key[] = [[0, {}, 'in'], [6, { dx: 2 }, 'out'], [16, { dx: -4.5 }, 'in'], [24, { dx: 1 }, 'out'], [32, {}]];
const pushIn: Key[] = [[0, {}, 'in'], [6, { dy: -4 }, 'in'], [14, { dy: 2, s: [1.04, 0.95] }, 'out'], [20, { dy: -0.5 }, 'inOut'], [28, {}]];
const windBack: Key[] = [[0, {}, 'in'], [6, { r: 10 }, 'out'], [18, { r: -28 }, 'inOut'], [28, { r: 4 }, 'inOut'], [36, {}]];
const windOn: Key[] = [[0, {}, 'in'], [6, { r: -10 }, 'out'], [18, { r: 28 }, 'inOut'], [28, { r: -4 }, 'inOut'], [36, {}]];
const snip = (dir: 1 | -1): Key[] => [[0, {}, 'in'], [6, { r: -9 * dir }, 'out'], [12, { r: 3 * dir }, 'in'], [18, { r: -7 * dir }, 'out'], [24, { r: 2 * dir }, 'in'], [32, {}]];
const rub: Key[] = [[0, {}, 'inOut'], [6, { dx: 3 }, 'inOut'], [12, { dx: -3 }, 'inOut'], [18, { dx: 3 }, 'inOut'], [24, { dx: -2 }, 'inOut'], [32, {}]];
const stroke: Key[] = [[0, {}, 'in'], [6, { r: 6 }, 'out'], [18, { r: -14, dx: 3 }, 'inOut'], [28, { r: 3 }, 'inOut'], [36, {}]];
const alignIn = (i: number): Key[] => [[3 * i, {}, 'in'], [3 * i + 6, { dx: 5 }, 'out'], [3 * i + 16, { dx: -1 }, 'inOut'], [3 * i + 24, {}]];
const stepIn: Key[] = [[0, {}, 'in'], [6, { dx: -4 }, 'out'], [16, { dx: 3.5 }, 'in'], [24, { dx: -0.6 }, 'out'], [32, {}]];
const stepOut: Key[] = [[0, {}, 'in'], [6, { dx: -2 }, 'in'], [16, { dx: 8, o: 0 }], [17, { dx: -7, o: 0 }, 'out'], [30, { dx: 0.6 }, 'inOut'], [38, {}]];
const apart = (dx: number, dy: number): Key[] => [[0, {}, 'in'], [6, { dx: -dx * 0.4, dy: -dy * 0.4 }, 'out'], [16, { dx, dy }, 'inOut'], [26, { dx: -dx * 0.15, dy: -dy * 0.15 }, 'inOut'], [34, {}]];
const zoom = (to: number): Key[] => [[0, {}, 'in'], [6, { s: 2 - to > 1 ? 1.04 : 0.96 }, 'out'], [18, { s: to }, 'inOut'], [28, { s: 1 + (1 - to) * 0.15 }, 'inOut'], [36, {}]];
const LENS: Part[] = [{ type: 'circle', cx: 21, cy: 21, r: 13 }, { type: 'line', pts: [[31.5, 31.5], [39, 39]], w: 3.6 }];
const tumble: Key[] = [[0, {}, 'in'], [6, { r: -14 }, 'out'], [20, { r: 28, dy: -2.5 }, 'inOut'], [30, { r: -6 }, 'inOut'], [38, {}]];
const stick: Key[] = [[0, {}, 'in'], [8, { s: 0.84, r: -8 }, 'out'], [18, { s: 1.06, r: 3 }, 'inOut'], [28, {}]];
const toss: Key[] = [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [18, { dy: -6, r: -10 }, 'inOut'], [30, { dy: 1, r: 2 }, 'in'], [38, {}]];
const curl: Key[] = [[0, {}, 'in'], [6, { dy: 2, r: 4 }, 'out'], [18, { dy: -5, r: -14 }, 'inOut'], [30, { dy: 1, r: 3 }, 'in'], [38, {}]];
const bounce: Key[] = [[0, {}, 'in'], [5, { s: [1.08, 0.9] }, 'out'], [14, { dy: -7, s: [0.96, 1.04] }, 'in'], [22, { dy: 0.5, s: [1.1, 0.88] }, 'out'], [29, { dy: -3 }, 'in'], [35, { s: [1.04, 0.95] }, 'out'], [42, {}]];
const ride: Key[] = [[0, {}, 'in'], [6, { dx: -2 }, 'out'], [16, { dx: 2, r: -12 }, 'inOut'], [26, { dx: 3, r: 2 }, 'in'], [34, {}]];
const dropSwing: Key[] = [[0, {}, 'in'], [6, { dy: -4 }, 'in'], [14, { dy: 2.5, r: 6 }, 'out'], [24, { r: -5 }, 'inOut'], [32, { r: 2 }, 'inOut'], [40, {}]];
const swingOpen: Key[] = [[6, {}, 'inOut'], [18, { s: [0.5, 1] }], [32, { s: [0.5, 1] }, 'back'], [44, {}]];
const steer: Key[] = [[0, {}, 'in'], [6, { r: -9 }, 'out'], [14, { r: 9 }, 'inOut'], [22, { r: -6 }, 'inOut'], [30, { r: 3 }, 'inOut'], [38, {}]];
const glide: Key[] = [[0, {}, 'in'], [8, { dx: -3.5, r: -6 }, 'out'], [20, { dx: 3.5, r: 6 }, 'inOut'], [34, {}]];
const putOn: Key[] = [[0, {}, 'in'], [6, { dy: -5, r: -6 }, 'out'], [16, { dy: 1.5, r: 2 }, 'in'], [24, { dy: -0.5 }, 'out'], [32, {}]];
const rise2: Key[] = [[0, {}, 'in'], [8, { s: [1, 0.9] }, 'out'], [20, { s: [1, 1.04] }, 'inOut'], [30, {}]];
const shake: Key[] = [[0, {}, 'inOut'], [4, { dx: -2.5 }, 'inOut'], [8, { dx: 2.5 }, 'inOut'], [12, { dx: -2 }, 'inOut'], [16, { dx: 2 }, 'inOut'], [20, { dx: -1 }, 'inOut'], [26, {}]];
const wobble: Key[] = [[0, {}, 'inOut'], [4, { r: -7 }, 'inOut'], [9, { r: 7 }, 'inOut'], [14, { r: -5 }, 'inOut'], [19, { r: 4 }, 'inOut'], [26, {}]];
const muffled: Key[] = [[0, {}, 'in'], [5, { r: 6 }, 'out'], [11, { r: -4 }, 'inOut'], [17, { r: 1.5 }, 'inOut'], [22, {}]];
const colDip = (t: number): Key[] => [[t, {}, 'in'], [t + 6, { s: [1, 0.6] }, 'back'], [t + 20, {}]];

/** Two chevrons, one behind the other, that nudge the way they point: the front one leads and the back one follows a beat later. */
const chevronsTo = (deg: number): Item[] => {
  const t = turnPt(deg);
  const one = (x: number, k: Key[]): Item => ({ role: 'main', type: 'line', pts: ([[x - 5.5, 12.5], [x + 6, 24], [x - 5.5, 35.5]] as Pt[]).map(t), w: 3.6, glass: { parts: [{ type: 'poly', pts: ([[x - 8.5, 10], [x + 9, 24], [x - 8.5, 38], [x - 2.5, 24]] as Pt[]).map(t), round: 2.4 }] }, k });
  return [one(18, lag(aim(nudge, deg), 3, 0.7)), one(30, aim(nudge, deg))];
};
/** A part that is not there until its moment, then lands with a small overshoot: an arrowhead arriving at the end of its line. */
const land = (t: number): Key[] => [[0, {}, 'linear'], [3, { s: 0 }], [t, { s: 0 }, 'out'], [t + 8, { s: 1.2 }, 'inOut'], [t + 16, {}]];
/** An arrow that runs along a path and round one corner: the line draws itself, then the head lands at its end. */
const bendArrow = (d: string, head: Pt[], glassHead: Pt[]): Item[] => [
  { role: 'main', type: 'curve', d, w: 3.6, glass: { solid: true }, k: drawOn(4, 14) },
  { role: 'main', overlap: true, type: 'line', pts: head, w: 3.6, glass: { parts: [{ type: 'poly', pts: glassHead, round: 2.4 }] }, k: land(16) },
];
/** One corner bracket of a frame, as a rod of glass in the glass style. */
const corner = (pts: Pt[], dx: number, dy: number): Item => ({ role: 'main', type: 'line', pts, w: 3.6, glass: { rod: 5.4 }, k: apart(dx, dy) });

/** A slash through an icon: drawn across it once the icon has reacted. */
const slash = (pts: Pt[], from: number): Item => ({ role: 'main', type: 'line', pts, w: 3.6, glass: { solid: true }, k: drawOn(from, 14) });
/** A five-point star and its two halves, for a rating that can be half full. */
const STAR5 = starPts(24, 25, 5, 18, 8.2);
const halfStar = (side: 1 | -1): Pt[] => ([[0, -13.5], [-3.6, -5], [-12.8, -4.2], [-5.85, 1.9], [-7.93, 10.92], [0, 6.15]] as Pt[]).map(([x, y]) => [24 + side * -x, 25 + y] as Pt);
/** One dash of a selection frame, drawn in its turn round the frame. */
const dash = (pts: Pt[], t: number): Item => ({ role: 'main', type: 'line', pts, w: 3.2, glass: { rod: 4.6 }, k: drawOn(t, 4) });
/** A fingertip on a screen: a dot that presses in and comes back. */
const TOUCH: Key[] = [[0, {}, 'in'], [6, { s: 0.78 }, 'out'], [16, { s: 1.08 }, 'inOut'], [24, {}]];

/** The frame most layout icons share: a rounded panel. */
const PANEL = { type: 'rect', x: 5, y: 6, w: 38, h: 36, r: 6.5 } as const;
/** A dot that steps aside and back, for dots stacked in a column. */
const sidestep = (i: number): Key[] => [[4 + 4 * i, {}, 'inOut'], [10 + 4 * i, { dx: 4.5 }, 'inOut'], [16 + 4 * i, {}]];
/** A tile that is pulled back a little way, small, and slides into its place. */
const slot = (t: number, dx: number, dy: number): Key[] => [[t, {}, 'in'], [t + 5, { s: 0.4, dx, dy }, 'back'], [t + 16, {}]];

/** A stroke of a letter: in glass it is a rod of frosted glass along the same path. */
const pen = (pts: Pt[], k?: Key[], w = 3.6): Item => ({ role: 'main', type: 'line', pts, w, glass: { rod: w + 1.8 }, ...(k ? { k } : {}) });
/** A line of text that stretches out from the left margin to its full width. */
const justify = (i: number): Key[] => [[3 * i, {}, 'in'], [3 * i + 6, { s: [0.6, 1] }, 'out'], [3 * i + 16, { s: [1.04, 1] }, 'inOut'], [3 * i + 24, {}]];

const SHIELD = 'M24 5.5L39 11V22.5C39 31.5 32.8 38.9 24 42.5C15.2 38.9 9 31.5 9 22.5V11Z';
const CLOUD = 'M14 38C8.5 38 4 33.7 4 28.4C4 23.6 7.6 19.7 12.3 19C13.6 12.7 19.2 8 26 8C33.1 8 38.9 13.2 39.9 20C42.9 21.3 45 24.3 45 27.8C45 33.4 41 38 35.5 38Z';
/** A shield that braces as something happens to it. */
const brace: Key[] = [[0, {}, 'in'], [6, { s: [1.05, 0.95] }, 'out'], [14, { s: [0.95, 1.05], dy: -1 }, 'inOut'], [24, { s: [1.02, 0.98] }, 'inOut'], [32, {}]];
/** An arc of a signal that dims when the signal is lost and comes back. */
const dimmed = (t: number): Key[] => [[t, {}, 'linear'], [t + 4, { o: 0.25 }], [24, { o: 0.25 }, 'inOut'], [32, {}]];

/** A person, set to the left so that a small mark can sit beside the head. */
const PERSON: Item[] = [
  { role: 'main', type: 'path', d: 'M3.5 38.5V36.5C3.5 31.2 9.8 27 18 27S32.5 31.2 32.5 36.5V38.5C32.5 40.7 30.7 42.5 28.5 42.5H7.5C5.3 42.5 3.5 40.7 3.5 38.5Z', pivot: [18, 42.5], k: shoulders },
  { role: 'main', type: 'circle', cx: 18, cy: 15, r: 7.5, glass: { solid: true }, k: headBob },
];
/** A small filled mark beside a person, in full colour in every style. */
const mark = (part: Part, k: Key[], pivot: Pt = [37.5, 21]): Item => ({ role: 'main', solid: true, ...part, glass: { solid: true }, pivot, k } as Item);
const HAND = 'M15 26V10C15 8.3 16.3 7 18 7S21 8.3 21 10V7.5C21 5.8 22.3 4.5 24 4.5S27 5.8 27 7.5V9C27 7.3 28.3 6 30 6S33 7.3 33 9V13C33 11.3 34.3 10 36 10S39 11.3 39 13V30C39 37.2 33.2 43 26 43H25C21 43 17.3 41 15.1 37.7L8.3 27.5C7.3 26 7.7 24 9.2 23C10.7 22 12.6 22.4 13.6 23.9L15 26Z';
const FINGERS: Part[] = [{ type: 'line', pts: [[21, 12.5], [21, 23]], w: 2.2 }, { type: 'line', pts: [[27, 11.5], [27, 23]], w: 2.2 }, { type: 'line', pts: [[33, 15], [33, 23]], w: 2.2 }];

const HANDSET = 'M11 7.5H14.3C15.5 7.5 16.6 8.2 17 9.4L18.9 14.6C19.3 15.8 19 17.1 18.1 17.8C17.47 18.29 17.1 19.2 17.6 19.8C20 22.6 25.4 28 28.2 30.4C28.8 30.9 29.71 30.53 30.2 29.9C30.9 29 32.2 28.7 33.4 29.1L38.6 31C39.8 31.4 40.5 32.5 40.5 33.7V37C40.5 39 38.9 40.6 36.9 40.5C21.4 39.6 8.4 26.6 7.5 11.1C7.4 9.1 9 7.5 11 7.5Z';
/** A telephone handset with a small sign beside it that says what kind of call it is. */
const call = (sign: Part[], k: Key[], glass: Item['glass'] = { solid: true }): Item[] => [
  { role: 'main', type: 'path', d: HANDSET, pivot: [24, 24], k: muffled },
  { role: 'main', type: 'group', parts: sign, glass, k },
];
/** A bar of a waveform or a poll that rises and falls in its turn. */
const dance = (i: number): Key[] => [[4 + 3 * i, {}, 'inOut'], [9 + 3 * i, { s: [1, 1.7] }, 'inOut'], [14 + 3 * i, { s: [1, 0.6] }, 'inOut'], [20 + 3 * i, {}]];

const FILE = 'M15.5 6H27.5L38 16.5V36.5C38 39.5 35.5 42 32.5 42H15.5C12.5 42 10 39.5 10 36.5V11.5C10 8.5 12.5 6 15.5 6Z';
/** A sheet with its corner folded, and whatever is printed on it. */
const sheet = (k: Key[] = settle): Item[] => [
  { role: 'main', type: 'path', d: FILE, pivot: [24, 42], k },
  { role: 'accent', type: 'curve', d: 'M26.5 7.5V13.5C26.5 15.4 28.1 17 30 17H36.5', w: 2.8 },
];
/** A closed folder: its back with the tab, and the front that gives a little. */
const folderShut = (k: Key[] = settle): Item[] => [
  { role: 'main', type: 'poly', pts: [[8, 9], [17.6, 9], [21.6, 13.5], [40, 13.5], [40, 38], [8, 38]], round: 2 },
  { role: 'tint', overlap: true, type: 'rect', x: 6, y: 19.5, w: 36, h: 21, r: 4.5, pivot: [24, 40.5], k },
];
/** A clipboard and its clip. */
const board = (): Item[] => [
  { role: 'main', type: 'rect', x: 8, y: 9, w: 32, h: 34, r: 5.5, pivot: [24, 43], k: [[10, {}, 'in'], [14, { s: [1.02, 0.97] }, 'out'], [24, {}]] },
  { role: 'tint', type: 'rect', x: 16.5, y: 4.5, w: 15, h: 9.5, r: 3.5, k: [[0, {}, 'in'], [6, { dy: -3.5, s: [1, 1.1] }, 'in'], [12, { dy: 0.6, s: [1.08, 0.88] }, 'out'], [20, {}]] },
];

/** A node on a line of history: a filled dot that is frosted in glass. */
const node = (cx: number, cy: number, k?: Key[]): Item => ({ role: 'main', solid: true, type: 'circle', cx, cy, r: 5.2, glass: { solid: false }, ...(k ? { k } : {}) });
const AXES: Item = { role: 'main', duo: true, type: 'curve', d: 'M8 8V35.5C8 38 10 40 12.5 40H40', w: 3.6, glass: { rod: 5 } };

/** A stroke of a currency sign that comes in from one side and strikes home. */
const strike = (t: number, dx: number, dy: number): Key[] => [[0, {}, 'linear'], [3, { dx, dy, o: 0 }], [t - 8, { dx, dy, o: 0 }, 'in'], [t, { dx: -dx * 0.12, dy: -dy * 0.12 }, 'out'], [t + 8, {}]];
/** A parcel: the box and the strip of tape on it. */
const parcel = (k: Key[]): Item[] => [
  { role: 'main', type: 'rect', x: 6, y: 9, w: 36, h: 33, r: 5.5, pivot: [24, 42], k },
  { role: 'accent', type: 'line', pts: [[24, 12.5], [24, 18]], w: 3, pivot: [24, 42], k },
];

/** A wall calendar without its days: the page, the coloured header and the two rings. */
const calFrame = (): Item[] => [
  { role: 'main', type: 'rect', x: 6.5, y: 10, w: 35, h: 32, r: 6, k: [[0, {}, 'in'], [5, { s: 0.97 }, 'out'], [16, { s: 1.02 }, 'inOut'], [26, {}]] },
  { role: 'tint', solid: true, overlap: true, type: 'poly', round: 0, soft: 0, pts: [[6.5, 19.5], ...Array.from({ length: 9 }, (_, i) => at(12.5, 16, 6, 270 + i * 11.25)), ...Array.from({ length: 9 }, (_, i) => at(35.5, 16, 6, i * 11.25)), [41.5, 19.5]] },
  { role: 'main', overlap: true, type: 'line', pts: [[16, 5.5], [16, 12.5]], w: 3.4, k: [[0, {}, 'out'], [8, { dy: -1.5 }, 'inOut'], [18, {}]] },
  { role: 'main', overlap: true, type: 'line', pts: [[32, 5.5], [32, 12.5]], w: 3.4, k: [[2, {}, 'out'], [10, { dy: -1.5 }, 'inOut'], [20, {}]] },
];
/** A small clock face that sits on the corner of another icon: its hand goes once round. */
const cornerClock = (): Item[] => [
  { role: 'main', solid: true, type: 'circle', cx: 35.5, cy: 35.5, r: 8.8, glass: { solid: true } },
  { role: 'accent', type: 'line', pts: [[35.5, 35.5], [35.5, 30.5]], w: 2.4, pivot: [35.5, 35.5], k: [[4, {}, 'in'], [10, { r: -20 }, 'out'], [34, { r: 360 }]] },
];

/** A road wheel, filled in every style. */
const wheel = (cx: number, cy: number, r: number, rest: Partial<Item> = {}): Item => ({ role: 'main', solid: true, type: 'circle', cx, cy, r, ...rest } as Item);
/** A rotor seen edge-on: it flickers as it spins. */
const whirl: Key[] = [[0, {}, 'inOut'], [4, { s: [0.2, 1] }, 'inOut'], [8, {}, 'inOut'], [12, { s: [0.2, 1] }, 'inOut'], [16, {}, 'inOut'], [20, { s: [0.2, 1] }, 'inOut'], [24, {}]];

/** The disc every transport control sits on, and a symbol that is pushed the way it points. */
const DISC: Item = { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[8, {}, 'out'], [16, { s: 1.07 }, 'inOut'], [26, { s: 0.98 }, 'inOut'], [34, {}]] };
const push = (dir: 1 | -1, by = 0): Key[] => lag([[0, {}, 'in'], [6, { dx: -2.5 * dir, s: 0.84 }, 'out'], [14, { dx: 3.2 * dir, s: 1.16 }, 'inOut'], [24, { dx: -0.4 * dir, s: 0.98 }, 'inOut'], [32, {}]], by);
const CAMERA = 'M11.5 14.8H15.4C16.2 14.8 17 14.44 17.3 13.7L18.6 10.5C18.9 9.76 20.1 9.3 21.1 9.3H26.9C27.9 9.3 29.1 9.76 29.4 10.5L30.7 13.7C31 14.44 31.8 14.8 32.6 14.8H36.5C39.65 14.8 42.2 17.35 42.2 20.5V34.5C42.2 37.65 39.65 40.2 36.5 40.2H11.5C8.35 40.2 5.8 37.65 5.8 34.5V20.5C5.8 17.35 8.35 14.8 11.5 14.8Z';

/** A regular polygon with n corners, one of them at the top. */
const ngon = (cx: number, cy: number, n: number, r: number): Pt[] => Array.from({ length: n }, (_, i) => at(cx, cy, r, (360 / n) * i).map((v) => +v.toFixed(2)) as Pt);
/** A shape that turns to its next corner and is itself again: `step` is the angle between corners. */
const turnTo = (step: number): Key[] => [[0, {}, 'in'], [6, { r: -step * 0.14, s: 0.94 }, 'out'], [24, { r: step * 1.06, s: 1.04 }, 'inOut'], [32, { r: step }]];
const ROLL: Key[] = [[0, {}, 'in'], [6, { dx: -3 }, 'out'], [18, { dx: 4 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]];

/** A cloud that leaves room underneath for what falls from it, and one that leaves room above for the sky. */
const CLOUD_HIGH = 'M13.5 29C8.3 29 4 24.9 4 19.9C4 15.4 7.4 11.7 11.8 11C13.1 6.9 17.3 4 22 4C27.9 4 32.8 8.3 33.7 13.9C37.9 14.3 41 17.6 41 21.5C41 25.6 37.6 29 33.4 29Z';
const CLOUD_LOW = 'M13.5 42C8.3 42 4 37.9 4 32.9C4 28.4 7.4 24.7 11.8 24C13.1 19.9 17.3 17 22 17C27.9 17 32.8 21.3 33.7 26.9C37.9 27.3 41 30.6 41 34.5C41 38.6 37.6 42 33.4 42Z';
const cloudDrift: Key[] = [[0, {}, 'inOut'], [10, { dx: 1.5 }, 'inOut'], [24, { dx: -1 }, 'inOut'], [34, {}]];
/** A wing that folds in towards the body and opens again, twice. */
const flap = (amount = 0.3): Key[] => [[0, {}, 'inOut'], [5, { s: [amount, 1] }, 'inOut'], [10, {}, 'inOut'], [15, { s: [amount, 1] }, 'inOut'], [20, {}, 'inOut'], [25, { s: [amount + 0.2, 1] }, 'inOut'], [32, {}]];

const DROPLET = 'M24 5C24 5 10 19.5 10 29.5C10 37 16.3 43 24 43S38 37 38 29.5C38 19.5 24 5 24 5Z';
const clink: Key[] = [[0, {}, 'in'], [5, { r: -5 }, 'out'], [12, { r: 14, dx: 2 }, 'in'], [17, { r: 8 }, 'out'], [26, { r: -2 }, 'inOut'], [34, {}]];
const sprinkle = (t: number): Key[] => [[0, {}, 'linear'], [3, { o: 0, dy: -7 }], [t, { o: 0, dy: -7 }, 'in'], [t + 5, { dy: 0.6 }, 'out'], [t + 9, {}]];
const TOOTH = 'M24 12.5C21 10 17.5 8 14 8C9.5 8 7 11.8 7 16.5C7 21.5 9.5 24 10.5 29.5C11.3 34.2 12 41 15.5 41C19.5 41 18.5 30.5 24 30.5S28.5 41 32.5 41C36 41 36.7 34.2 37.5 29.5C38.5 24 41 21.5 41 16.5C41 11.8 38.5 8 34 8C30.5 8 27 10 24 12.5Z';
const DRAWN = {
  // A video bubble that bounces like a held breath, its play button nudging forward
  'video-message': [
    // the video's timeline under it: it plays through
    { role: 'ghost', type: 'line', pts: [[21, 41.5], [42, 41.5]], w: 2.6, k: drawOn(6, 30) },
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: bubblePop },
    { role: 'accent', type: 'poly', pts: [[19.5, 16.5], [19.5, 27.5], [28.5, 22]], round: 1.6, pivot: [12, 40], k: [[0, {}, 'in'], [6, { s: [1.05, 0.94] }, 'out'], [16, { s: [0.96, 1.07], dy: -1.5, dx: 1.2 }, 'inOut'], [28, { s: [1.02, 0.98] }, 'inOut'], [38, {}]] },
  ],
  // Cards fanning out like a hand of photos; the heart beats twice
  'social-post': [
    { role: 'tint', type: 'rect', x: 15, y: 5, w: 27, h: 27, r: 7, rot: 8, k: [[2, {}, 'in'], [8, { r: -1 }, 'out'], [22, { r: 5, dx: 1.5 }, 'inOut'], [46, {}]] },
    { role: 'main', type: 'rect', x: 6, y: 14, w: 28, h: 28, r: 7.5, k: [[0, {}, 'in'], [6, { s: 0.97 }, 'out'], [20, { s: 1.02 }, 'inOut'], [44, {}]] },
    { role: 'accent', type: 'path', d: heartD(20, 28.3, 13), pivot: [20, 28], k: [[0, {}, 'in'], [6, { s: 0.8 }, 'out'], [16, { s: 1.25 }, 'inOut'], [24, { s: 1.02 }, 'out'], [30, { s: 1.15 }, 'inOut'], [44, {}]] },
  ],
  // A photo the frame crops into, the sun rising over the hills
  'image': [
    // crop marks at the four corners, closing in on the picture
    { role: 'ghost', type: 'group', parts: [
      { type: 'curve', d: 'M4.5 16V11.5C4.5 9.3 6.3 7.5 8.5 7.5H13.5', w: 2.6 },
      { type: 'curve', d: 'M34.5 7.5H39.5C41.7 7.5 43.5 9.3 43.5 11.5V16', w: 2.6 },
      { type: 'curve', d: 'M43.5 32V36.5C43.5 38.7 41.7 40.5 39.5 40.5H34.5', w: 2.6 },
      { type: 'curve', d: 'M13.5 40.5H8.5C6.3 40.5 4.5 38.7 4.5 36.5V32', w: 2.6 },
    ], cx: 24, cy: 24, k: [[0, {}, 'inOut'], [20, { s: 0.9 }], [42, { s: 0.9 }, 'inOut'], [62, {}]] },
    { role: 'main', type: 'rect', x: 10, y: 13, w: 28, h: 22, r: 4.5, k: [[0, {}, 'in'], [6, { s: 0.97 }, 'out'], [18, { s: 1.03 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'poly', pts: [[13.5, 31.5], [20, 23], [24.5, 28], [27.5, 25.5], [34.5, 31.5]], round: 1.2, k: [[0, {}, 'inOut'], [18, { dx: -1 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'circle', cx: 29.5, cy: 20.5, r: 2.6, k: [[0, {}, 'in'], [8, { dy: 1.2, s: 0.85 }, 'out'], [22, { dy: -0.8, dx: 0.6, s: 1.1 }, 'inOut'], [40, {}]] },
  ],
  // Bars that dip and spring up one after another
  'presentation': [
    // the trend carrying on past the last bar: a forecast, drawn once the bars have grown
    { role: 'ghost', type: 'group', parts: [
      { type: 'line', pts: [[31.3, 13], [44, 2.5]], w: 2.6 },
      { type: 'line', pts: [[38.5, 2], [44.2, 2.3], [44.6, 8]], w: 2.6 },
    ], k: drawOn(18, 16) },
    { role: 'main', type: 'rect', x: 6, y: 9, w: 36, h: 24, r: 4.5, k: [[0, {}, 'in'], [6, { s: 0.98 }, 'out'], [18, { s: 1.02 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'rect', x: 14.5, y: 21, w: 4.4, h: 6, r: 1.6, origin: 'bottom', k: barGrow(6) },
    { role: 'accent', type: 'rect', x: 21.8, y: 18, w: 4.4, h: 9, r: 1.6, origin: 'bottom', k: barGrow(10) },
    { role: 'accent', type: 'rect', x: 29.1, y: 15, w: 4.4, h: 12, r: 1.6, origin: 'bottom', k: barGrow(14) },
    { role: 'main', overlap: true, type: 'line', pts: [[16.5, 42], [24, 33], [31.5, 42]], w: 3.4 },
  ],
  // A case that crouches, gets picked up with a tilt, and is set down
  'briefcase': [
    { role: 'main', type: 'group', parts: [
      { type: 'curve', d: 'M16 18V15C16 13.1 17.6 11.5 19.5 11.5H24.5C26.4 11.5 28 13.1 28 15V18', w: 3.4 },
      { type: 'rect', x: 6, y: 17, w: 32, h: 22, r: 5 },
    ], pivot: [22, 39], k: caseLift },
    { role: 'accent', type: 'line', pts: [[9.5, 27], [34.5, 27]], w: 2.6, pivot: [22, 39], k: caseLift },
    { role: 'accent', type: 'rect', x: 19, y: 24, w: 6, h: 6, r: 1.8, pivot: [22, 39], k: caseLift },
  ],
  // An envelope whose flap folds open, then closes
  'mail': [
    // the letter, half out of the envelope
    { role: 'ghost', type: 'group', parts: [
      { type: 'curve', d: 'M10 18V7.5C10 5.6 11.6 4 13.5 4H34.5C36.4 4 38 5.6 38 7.5V18', w: 2.6 },
      { type: 'line', pts: [[15.5, 9.5], [32.5, 9.5]], w: 2.6 },
      { type: 'line', pts: [[15.5, 14], [26, 14]], w: 2.6 },
    ], cx: 24, cy: 11, k: [[0, {}, 'inOut'], [12, { dy: -3 }], [40, { dy: -3 }, 'inOut'], [54, {}]] },
    { role: 'tint', type: 'poly', pts: [[8, 18.5], [24, 8], [40, 18.5]], round: 1.6, pivot: [24, 18.5], k: [[0, { o: 0, s: [1, 0] }], [9, { o: 0, s: [1, 0] }], [10, { s: [1, 0.05] }, 'out'], [22, {}], [38, {}, 'in'], [49, { s: [1, 0.05] }], [50, { o: 0, s: [1, 0] }]] },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 18, w: 36, h: 23, r: 4.5, pivot: [24, 41], k: envelope },
    { role: 'accent', type: 'line', pts: [[9, 21], [24, 31], [39, 21]], w: 2.6, pivot: [24, 21], k: [[0, {}, 'in'], [10, { s: [1, 0.05], o: 0 }], [49, { s: [1, 0.05], o: 0 }, 'out'], [60, {}]] },
  ],
  // A checklist that writes its lines, then ticks its badge
  'checklist': [
    // a pending ring round the badge, like check-dashed: it turns while the list is written
    { role: 'ghost', type: 'circle', cx: 34, cy: 34, r: 12.6, k: [[0, {}, 'inOut'], [22, { r: 30, o: 0.4 }, 'inOut'], [46, {}]] },
    { role: 'main', type: 'rect', x: 6, y: 9, w: 28, h: 33, r: 5, k: pageNudge },
    { role: 'accent', type: 'line', pts: [[13, 18], [27, 18]], w: 2.6, k: drawOn(6, 10) },
    { role: 'accent', type: 'line', pts: [[13, 25], [24, 25]], w: 2.6, k: drawOn(11, 10) },
    { role: 'accent', type: 'line', pts: [[13, 32], [19, 32]], w: 2.6, k: drawOn(16, 8) },
    { role: 'main', type: 'circle', cx: 34, cy: 34, r: 9, k: badge },
    { role: 'accent', type: 'line', pts: [[30.6, 34.3], [32.9, 36.6], [37.2, 32]], w: 2.4, k: drawOn(20, 12) },
  ],
  // A document whose rows fill in from the left, the next page waiting behind
  'document': [
    // behind glass the second page is a whole page too
    { role: 'tint', extra: true, duo: true, type: 'curve', d: 'M5 34V6.5C5 3.7 7.2 1.5 10 1.5H29', w: 3.4, glass: { parts: [{ type: 'path', d: 'M9 0H21L31.5 10.5V30.5C31.5 33.5 29 36 26 36H9C6 36 3.5 33.5 3.5 30.5V5.5C3.5 2.5 6 0 9 0Z' }] }, k: pageDrift(-2, -2) },
    { role: 'main', type: 'path', d: 'M15.5 6H27.5L38 16.5V36.5C38 39.5 35.5 42 32.5 42H15.5C12.5 42 10 39.5 10 36.5V11.5C10 8.5 12.5 6 15.5 6Z', k: [[0, {}, 'in'], [6, { s: 0.97 }, 'out'], [18, { s: 1.03 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M26.5 7.5V13.5C26.5 15.4 28.1 17 30 17H36.5', w: 3.4 },
    { role: 'accent', type: 'line', pts: [[17, 23], [31, 23]], w: 3.4, k: drawOn(8, 10) },
    { role: 'accent', type: 'line', pts: [[17, 28.75], [31, 28.75]], w: 3.4, k: drawOn(12, 10) },
    { role: 'accent', type: 'line', pts: [[17, 34.5], [25, 34.5]], w: 3.4, k: drawOn(16, 8) },
  ],
  // A person who nods while their reply pops up, its dots rippling
  'person-chat': [
    // the answer still to come: an empty bubble on the other side
    { role: 'ghost', type: 'path', d: 'M34.5 29H42.5C44.4 29 46 30.6 46 32.5V36C46 37.9 44.4 39.5 42.5 39.5H42.3L43 43L38.2 39.5H34.5C32.6 39.5 31 37.9 31 36V32.5C31 30.6 32.6 29 34.5 29Z', pivot: [43, 43], k: [[0, {}, 'in'], [14, { s: 0.9, o: 0.4 }, 'inOut'], [30, { s: 1.04 }, 'inOut'], [44, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'circle', cx: 16, cy: 18.5, r: 6.5 },
      { type: 'path', d: 'M4 38.5V36.5C4 31.8 9.4 28 16 28S28 31.8 28 36.5V38.5C28 40.7 26.2 42.5 24 42.5H8C5.8 42.5 4 40.7 4 38.5Z' },
    ], pivot: [16, 42.5], k: tilt },
    { role: 'main', type: 'path', d: 'M30.5 6H40.5C43.5 6 46 8.5 46 11.5V16C46 19 43.5 21.5 40.5 21.5H32L28.5 24.5C27.6 25.3 26.2 24.5 26.5 23.3L27 21.1C25.4 20.2 25 18.6 25 16.5V11.5C25 8.5 27.5 6 30.5 6Z', pivot: [27, 24], k: [[4, {}, 'in'], [10, { s: 0.6 }, 'back'], [24, {}]] },
    { role: 'accent', type: 'circle', cx: 31, cy: 13.75, r: 1.9, pivot: [27, 24], k: replyDots(0) },
    { role: 'accent', type: 'circle', cx: 35.5, cy: 13.75, r: 1.9, pivot: [27, 24], k: replyDots(1) },
    { role: 'accent', type: 'circle', cx: 40, cy: 13.75, r: 1.9, pivot: [27, 24], k: replyDots(2) },
  ],
  // A price tag that swings on its hole and slowly comes to rest
  'price-tag': [
    { role: 'main', type: 'poly', pts: [[8, 9], [23, 9], [40, 26], [25, 41], [8, 24]], round: 2.4, pivot: [15.5, 16.5], k: swingTag },
    { role: 'accent', hole: true, type: 'circle', cx: 15.5, cy: 16.5, r: 3.2, pivot: [15.5, 16.5], k: swingTag },
  ],
  // A pin that crouches, jumps and lands with a squash; the ground line shrinks while it's up
  'location': [
    // the route that leads here: drawn up to the pin's tip
    { role: 'ghost', type: 'curve', d: 'M3 30C2.5 39.5 9 46 22 46', w: 2.6, k: drawOn(3, 20) },
    { role: 'tint', extra: true, duo: true, type: 'line', pts: [[16.5, 46.5], [31.5, 46.5]], w: 3, k: [[0, {}, 'in'], [5, { s: [1.12, 1] }, 'out'], [16, { s: [0.5, 1], o: 0.5 }, 'in'], [24, { s: [1.2, 1] }, 'out'], [34, {}]] },
    { role: 'main', overlap: true, type: 'path', d: PIN, pivot: [24, 42.5], k: pinDrop },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 19.5, r: 6, pivot: [24, 42.5], k: pinDrop },
  ],
  // The minute hand winds back, sweeps a full hour, and the hour hand ticks on
  'clock': [
    { role: 'ghost', type: 'circle', cx: 24, cy: 24, r: 21.5, k: [[0, {}, 'out'], [20, { s: 1.06, o: 0.4 }, 'inOut'], [48, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 15.5, k: [[0, {}, 'in'], [5, { s: 0.96 }, 'out'], [16, { s: 1.04 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 24], [24, 15]], w: 3, pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -15 }, 'out'], [44, { r: 360 }]] },
    { role: 'accent', type: 'line', pts: [[24, 24], [30, 27.5]], w: 3, pivot: [24, 24], k: [[40, {}, 'in'], [44, { r: 8 }, 'back'], [52, {}]] },
  ],
  // A nib that leans into a stroke and lifts away
  'pen-nib': [
    // the line of ink: it clears while the nib winds back, then is written out as the tip sweeps right
    { role: 'ghost', type: 'curve', d: 'M26.5 5C30 0.5 34 8.5 37.5 4C40.5 0.5 43.5 2.5 46.5 5.5', w: 2.6, k: drawOn(17, 16) },
    { role: 'main', type: 'poly', pts: [[24, 6], [35, 23], [30, 36], [18, 36], [13, 23]], round: 3, soft: 1, pivot: [24, 40], k: nibWrite },
    { role: 'tint', solid: true, type: 'rect', x: 17, y: 37, w: 14, h: 5, r: 2.5, pivot: [24, 40], k: nibWrite },
    { role: 'accent', type: 'line', pts: [[24, 8.5], [24, 21]], w: 2.2, pivot: [24, 40], k: nibWrite },
    { role: 'accent', type: 'circle', cx: 24, cy: 24, r: 3, pivot: [24, 40], k: nibWrite },
  ],

  // ---------- everyday set ----------
  // A coin flipped off its stack: it crouches, flips once (its edge showing as it turns) and lands; the coin behind takes the bump
  coin: [
    { role: 'tint', extra: true, type: 'circle', cx: 32, cy: 13.5, r: 12, k: [[0, {}, 'in'], [6, { dy: 0.8 }, 'out'], [16, { dx: 0.8, dy: -0.8 }, 'inOut'], [32, {}, 'in'], [35, { dy: 0.6, s: [1.03, 0.97] }, 'out'], [44, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 21, r: 15, k: coinHop },
    { role: 'accent', type: 'group', parts: [
      { type: 'curve', d: 'M28.6 15.6C27.7 14.4 26.1 13.7 24 13.7C21.3 13.7 19.6 15.1 19.6 17.2C19.6 21.9 28.4 19.6 28.4 24.5C28.4 26.7 26.6 28.3 24 28.3C21.8 28.3 20.1 27.5 19.2 26.2', w: 2.6 },
      { type: 'line', pts: [[24, 11], [24, 13.7]], w: 2.6 },
      { type: 'line', pts: [[24, 28.3], [24, 31]], w: 2.6 },
    ], cx: 24, cy: 21, k: coinHop },
    { role: 'main', type: 'rect', x: 21.8, y: 6, w: 4.4, h: 30, r: 2.2, k: coinEdge },
  ],
  // A bell that winds back, swings out and rings down, the clapper a beat behind and swinging wider
  // The bell swings out and rings down; the clapper follows a beat behind and swings wider
  bell: [
    { role: 'main', extra: true, type: 'group', parts: [
      { type: 'curve', d: 'M9 4.5C6.4 7.5 5 11.2 4.8 15.2', w: 2.6 },
      { type: 'curve', d: 'M39 4.5C41.6 7.5 43 11.2 43.2 15.2', w: 2.6 },
    ], cx: 24, cy: 12, k: [[0, {}, 'out'], [10, { s: 0.9, o: 0.4 }, 'out'], [20, { s: 1.08 }, 'inOut'], [30, { s: 0.96, o: 0.6 }, 'out'], [40, { s: 1.05 }, 'inOut'], [52, {}]] },
    { role: 'main', solid: true, type: 'path', d: 'M20 38.6H28C28 41 26.2 42.8 24 42.8S20 41 20 38.6Z', pivot: [24, 7], k: lag(bellSwing, 3, 1.3) },
    { role: 'main', type: 'path', d: BELL, pivot: [24, 7], k: bellSwing },
  ],
  // Lub-dub: a heartbeat with a held breath before it; in the twin, rays burst off the shoulder
  heart: [
    { role: 'main', extra: true, type: 'line', pts: [at3(30.5, 19.9, 14.8, 28), at3(30.5, 19.9, 18.6, 28)], w: 2.6, k: drawOn(10, 9) },
    { role: 'main', extra: true, type: 'line', pts: [at3(30.5, 19.9, 14.8, 54), at3(30.5, 19.9, 18.6, 54)], w: 2.6, k: drawOn(13, 9) },
    { role: 'main', extra: true, type: 'line', pts: [at3(30.5, 19.9, 14.8, 80), at3(30.5, 19.9, 18.6, 80)], w: 2.6, k: drawOn(16, 9) },
    { role: 'main', type: 'path', d: heartD(22, 26, 36), k: heartBeat },
  ],
  // A star that winds up and turns one point, landing exactly where it started; a sparkle twinkles
  star: [
    { role: 'main', extra: true, type: 'path', d: sparkle(39.5, 9, 5.5), k: [[10, {}, 'in'], [16, { s: 0.2 }, 'back'], [30, { r: 90, s: 1.15 }, 'inOut'], [40, { r: 90 }]] },
    { role: 'main', type: 'poly', pts: starPts(22, 26, 5, 17.5, 8), round: 2.4, soft: 1.6, pivot: [22, 26], k: [[0, {}, 'in'], [8, { r: -12, s: 0.88 }, 'out'], [30, { r: 84, s: 1.08 }, 'inOut'], [40, { r: 72 }]] },
  ],
  // A magnifier that looks around in a small circle
  search: [
    { role: 'main', type: 'group', parts: [
      { type: 'circle', cx: 21, cy: 21, r: 12 },
      { type: 'line', pts: [[30.5, 30.5], [38.5, 38.5]], w: 3.4 },
    ], pivot: [21, 21], k: lensScan },
    { role: 'accent', type: 'circle', cx: 21, cy: 21, r: 9, outline: [], pivot: [21, 21], k: lensScan },
  ],
  // A house that squashes and springs, then opens its arched door to you
  home: [
    { role: 'main', type: 'path', d: HOUSE, pivot: [24, 41], k: [[0, {}, 'in'], [6, { s: [1.06, 0.92] }, 'out'], [16, { s: [0.96, 1.06], dy: -1.5 }, 'inOut'], [26, { s: [1.02, 0.98] }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'path', d: 'M19.5 42V31.5C19.5 29.6 21.1 28 23 28H25C26.9 28 28.5 29.6 28.5 31.5V42Z', outline: [{ type: 'path', d: 'M19.5 40V31.5C19.5 29.6 21.1 28 23 28H25C26.9 28 28.5 29.6 28.5 31.5V40Z' }], pivot: [19.5, 42], k: [[14, {}, 'inOut'], [24, { s: [0.45, 1] }], [38, { s: [0.45, 1] }, 'back'], [48, {}]] },
  ],
  // A gear that winds back, turns an eighth and settles a tooth on, so nothing jumps
  settings: [
    { role: 'main', type: 'path', d: gearD(24, 24, 8, 19, 14.4, 20, 29, 1.6, 1.5), pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -12 }, 'out'], [30, { r: 51 }, 'inOut'], [38, { r: 45 }]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 24, r: 6.5 },
  ],
  // Shoulders squash, the head bobs up a beat later
  user: [
    { role: 'main', type: 'path', d: 'M9.5 38.5V36.5C9.5 31.2 15.8 27 24 27S38.5 31.2 38.5 36.5V38.5C38.5 40.7 36.7 42.5 34.5 42.5H13.5C11.3 42.5 9.5 40.7 9.5 38.5Z', pivot: [24, 42.5], k: [[0, {}, 'in'], [6, { s: [1.06, 0.92] }, 'out'], [16, { s: [0.97, 1.04] }, 'inOut'], [26, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 15, r: 7.5, glass: { solid: true }, k: [[0, {}, 'in'], [7, { dy: 1.5 }, 'out'], [17, { dy: -3 }, 'inOut'], [28, { dy: 0.5 }, 'inOut'], [36, {}]] },
  ],
  // A chat bubble, typing: three dots in a wave, twice
  chat: [
    { role: 'tint', extra: true, type: 'rect', x: 16, y: 2, w: 30, h: 22, r: 7, k: pageDrift(1.5, -1.5, 16) },
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: bubbleSay },
    { role: 'accent', type: 'circle', cx: 15, cy: 22, r: 2.6, k: dotWave(0) },
    { role: 'accent', type: 'circle', cx: 23, cy: 22, r: 2.6, k: dotWave(1) },
    { role: 'accent', type: 'circle', cx: 31, cy: 22, r: 2.6, k: dotWave(2) },
  ],
  // A paper plane that pulls back, launches off the corner and glides back in
  send: [
    { role: 'main', extra: true, type: 'line', pts: [[7.5, 35.5], [13.5, 29.5]], w: 2.6, k: [[0, {}, 'out'], [10, { o: 0 }], [34, { o: 0 }, 'inOut'], [48, {}]] },
    { role: 'main', extra: true, type: 'line', pts: [[12.5, 40.5], [16.5, 36.5]], w: 2.6, k: [[2, {}, 'out'], [12, { o: 0 }], [38, { o: 0 }, 'inOut'], [52, {}]] },
    { role: 'main', type: 'path', d: PLANE, pivot: [23.5, 24], k: planeFly },
    { role: 'accent', type: 'line', pts: [[21.5, 27], [31.4, 17.1]], w: 3.4, pivot: [23.5, 24], k: planeFly },
  ],
  // A circle that gathers itself, then the tick draws on
  check: [
    { role: 'ghost', type: 'circle', cx: 24, cy: 24, r: 21.5, k: [[0, {}, 'inOut'], [22, { r: 30, o: 0.4 }, 'inOut'], [46, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 16.5, k: [[0, {}, 'in'], [6, { s: 0.92 }, 'out'], [16, { s: 1.06 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[16.8, 24.6], [21.8, 29.4], [31.4, 19.2]], w: 3.4, k: drawOn(10, 16) },
  ],
  // A lid that lifts on its hinge and drops shut; the bin settles under it
  trash: [
    { role: 'main', type: 'path', d: BIN, pivot: [24, 42], k: binSettle },
    { role: 'accent', type: 'line', pts: [[20, 23.5], [20.5, 35.5]], w: 2.6, pivot: [24, 42], k: binSettle },
    { role: 'accent', type: 'line', pts: [[28, 23.5], [27.5, 35.5]], w: 2.6, pivot: [24, 42], k: binSettle },
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[7.5, 12.5], [40.5, 12.5]], w: 3.4 },
      { type: 'curve', d: 'M18.5 12.5V9.8C18.5 8 20 6.5 21.8 6.5H26.2C28 6.5 29.5 8 29.5 9.8V12.5', w: 3.4 },
    ], pivot: [9, 13], k: lidLift },
  ],
  // The arrow lifts, drops through the tray and lands back in place; the tray takes the weight
  download: [
    { role: 'main', duo: true, type: 'curve', d: 'M8 30V36.5C8 38.2 9.3 39.5 11 39.5H37C38.7 39.5 40 38.2 40 36.5V30', w: 3.6, glass: { solid: false, parts: [{ type: 'rect', x: 6, y: 28, w: 36, h: 13.5, r: 6 }] }, pivot: [24, 40], k: [[26, {}, 'in'], [30, { s: [1.05, 0.88] }, 'out'], [42, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[24, 7], [24, 28]], w: 3.6 },
      { type: 'line', pts: [[15, 19.5], [24, 28.5], [33, 19.5]], w: 3.6 },
    ], glass: { solid: true, parts: [{ type: 'line', pts: [[24, 5.5], [24, 26]], w: 5 }, { type: 'line', pts: [[15, 17], [24, 26], [33, 17]], w: 5 }] }, k: drop },
  ],
  // The arrow dips, shoots up out of the tray and comes back down into place
  upload: [
    { role: 'main', duo: true, type: 'curve', d: 'M8 30V36.5C8 38.2 9.3 39.5 11 39.5H37C38.7 39.5 40 38.2 40 36.5V30', w: 3.6, glass: { solid: false, parts: [{ type: 'rect', x: 6, y: 28, w: 36, h: 13.5, r: 6 }] }, pivot: [24, 40], k: [[2, {}, 'in'], [6, { s: [1.05, 0.9] }, 'out'], [18, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[24, 28], [24, 7]], w: 3.6 },
      { type: 'line', pts: [[15, 15.5], [24, 6.5], [33, 15.5]], w: 3.6 },
    ], glass: { solid: true, parts: [{ type: 'line', pts: [[24, 32.5], [24, 6]], w: 5 }, { type: 'line', pts: [[15, 15], [24, 6], [33, 15]], w: 5 }] }, k: rise },
  ],
  // A padlock: the shackle pops, swings open, swings back and clicks shut
  lock: [
    { role: 'main', type: 'curve', d: 'M15.5 22V15.5C15.5 10.8 19.3 7 24 7C28.7 7 32.5 10.8 32.5 15.5V28', w: 3.8, pivot: [32.5, 22], k: shackle },
    { role: 'main', type: 'rect', x: 9, y: 21, w: 30, h: 21, r: 6, pivot: [24, 42], k: [[48, {}, 'in'], [51, { s: [1.03, 0.96], dy: 0.4 }, 'out'], [60, {}]] },
    { role: 'accent', type: 'group', parts: [
      { type: 'circle', cx: 24, cy: 30, r: 3 },
      { type: 'line', pts: [[24, 31], [24, 35.5]], w: 2.6 },
    ], cx: 24, cy: 31.5, k: [[48, {}, 'in'], [52, { s: 1.3 }, 'back'], [62, {}]] },
  ],
  // The top page flips, the days pop in one by one
  calendar: [
    { role: 'main', type: 'rect', x: 6.5, y: 10, w: 35, h: 32, r: 6, k: [[0, {}, 'in'], [5, { s: 0.97 }, 'out'], [16, { s: 1.02 }, 'inOut'], [26, {}]] },
    { role: 'tint', solid: true, overlap: true, type: 'poly', round: 0, soft: 0, pts: [[6.5, 19.5], ...Array.from({ length: 9 }, (_, i) => at(12.5, 16, 6, 270 + i * 11.25)), ...Array.from({ length: 9 }, (_, i) => at(35.5, 16, 6, i * 11.25)), [41.5, 19.5]] },
    { role: 'main', overlap: true, type: 'line', pts: [[16, 5.5], [16, 12.5]], w: 3.4, k: [[0, {}, 'out'], [8, { dy: -1.5 }, 'inOut'], [18, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[32, 5.5], [32, 12.5]], w: 3.4, k: [[2, {}, 'out'], [10, { dy: -1.5 }, 'inOut'], [20, {}]] },
    { role: 'accent', type: 'rect', x: 12, y: 22, w: 5, h: 5, r: 1.6, k: dayPop(10) },
    { role: 'accent', type: 'rect', x: 21.5, y: 22, w: 5, h: 5, r: 1.6, k: dayPop(13) },
    { role: 'accent', type: 'rect', x: 31, y: 22, w: 5, h: 5, r: 1.6, k: dayPop(16) },
    { role: 'accent', type: 'rect', x: 12, y: 30.5, w: 5, h: 5, r: 1.6, k: dayPop(19) },
    { role: 'accent', type: 'rect', x: 21.5, y: 30.5, w: 5, h: 5, r: 1.6, k: dayPop(22) },
  ],
  // The shutter closes and opens, the body clicks, the flash fires
  camera: [
    { role: 'main', type: 'path', d: 'M11.5 14.8H15.4C16.2 14.8 17 14.44 17.3 13.7L18.6 10.5C18.9 9.76 20.1 9.3 21.1 9.3H26.9C27.9 9.3 29.1 9.76 29.4 10.5L30.7 13.7C31 14.44 31.8 14.8 32.6 14.8H36.5C39.65 14.8 42.2 17.35 42.2 20.5V34.5C42.2 37.65 39.65 40.2 36.5 40.2H11.5C8.35 40.2 5.8 37.65 5.8 34.5V20.5C5.8 17.35 8.35 14.8 11.5 14.8Z', pivot: [24, 41], k: [[0, {}, 'in'], [5, { s: [1.04, 0.94] }, 'out'], [14, { s: [0.98, 1.02] }, 'inOut'], [22, {}]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 27.5, r: 8.6, pivot: [24, 41], k: [[0, {}, 'in'], [5, { s: [1.04, 0.94] }, 'out'], [14, { s: [0.98, 1.02] }, 'inOut'], [22, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 27.5, r: 3.6, glass: { detail: true }, k: [[0, {}, 'in'], [6, { s: 0.3 }, 'out'], [16, { s: 1.15 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'rect', x: 34, y: 19.5, w: 4, h: 2.6, r: 1.3, k: [[4, {}], [6, { o: 0.15 }], [10, {}], [12, { o: 0.15 }], [18, {}]] },
  ],
  // Sparkles that gather and burst, one after another
  sparkles: [
    { role: 'main', type: 'path', d: 'M19 13C20.5 21.4 25.6 26.5 34 28C25.6 29.5 20.5 34.6 19 43C17.5 34.6 12.4 29.5 4 28C12.4 26.5 17.5 21.4 19 13Z', pivot: [19, 28], k: [[0, {}, 'in'], [8, { s: 0.75, r: -20 }, 'out'], [24, { s: 1.12, r: 8 }, 'inOut'], [36, {}]] },
    { role: 'main', solid: true, type: 'path', d: 'M37 3.5C37.75 7.7 40.3 10.25 44.5 11C40.3 11.75 37.75 14.3 37 18.5C36.25 14.3 33.7 11.75 29.5 11C33.7 10.25 36.25 7.7 37 3.5Z', pivot: [37, 11], k: [[6, {}, 'in'], [14, { s: 0.2 }, 'back'], [30, { r: 90 }]] },
    { role: 'tint', solid: true, type: 'path', d: 'M39.5 33.9C39.96 36.48 41.52 38.04 44.1 38.5C41.52 38.96 39.96 40.52 39.5 43.1C39.04 40.52 37.48 38.96 34.9 38.5C37.48 38.04 39.04 36.48 39.5 33.9Z', pivot: [39.5, 38.5], k: [[12, {}, 'in'], [18, { s: 0 }, 'back'], [32, {}]] },
  ],
  // A handset that rings, its sound waves drawing out one after the other
  phone: [
    { role: 'tint', duo: true, type: 'curve', d: 'M27.5 15C30.2 15.6 32.3 17.7 32.9 20.4', w: 2.8, k: drawOn(8, 12) },
    { role: 'tint', duo: true, type: 'curve', d: 'M28 8.4C33.6 9.4 38.5 14.3 39.5 19.9', w: 2.8, k: drawOn(14, 14) },
    { role: 'main', type: 'path', d: 'M11 7.5H14.3C15.5 7.5 16.6 8.2 17 9.4L18.9 14.6C19.3 15.8 19 17.1 18.1 17.8C17.47 18.29 17.1 19.2 17.6 19.8C20 22.6 25.4 28 28.2 30.4C28.8 30.9 29.71 30.53 30.2 29.9C30.9 29 32.2 28.7 33.4 29.1L38.6 31C39.8 31.4 40.5 32.5 40.5 33.7V37C40.5 39 38.9 40.6 36.9 40.5C21.4 39.6 8.4 26.6 7.5 11.1C7.4 9.1 9 7.5 11 7.5Z', pivot: [24, 24], k: ring },
  ],
  // Two links that pull apart and snap back together
  link: [
    { role: 'main', type: 'curve', d: 'M20 15.5H14.5C9.8 15.5 6 19.3 6 24S9.8 32.5 14.5 32.5H20', w: 3.8, rot: -45, pivot: [24, 24], glass: { solid: true, parts: [{ type: 'path', d: ringD(16.5, 24, 23, 8.2, 4.4), fillRule: 'evenodd' }] }, k: linkPull(1) },
    { role: 'main', type: 'curve', d: 'M28 15.5H33.5C38.2 15.5 42 19.3 42 24S38.2 32.5 33.5 32.5H28', w: 3.8, rot: -45, pivot: [24, 24], glass: { parts: [{ type: 'path', d: ringD(31.5, 24, 23, 8.2, 4.4), fillRule: 'evenodd' }] }, k: linkPull(-1) },
    { role: 'main', type: 'line', pts: [[17.5, 24], [30.5, 24]], w: 3.8, rot: -45, pivot: [24, 24], glass: { parts: [] } },
  ],
  // A card that tips up off the table while the one behind slides out
  'credit-card': [
    // behind glass the second card can't be an edge peeking out: it is a whole card, seen through the front one
    { role: 'tint', extra: true, duo: true, type: 'curve', d: 'M12 8.9H38.6C41.1 8.9 43.1 10.9 43.1 13.4V30', w: 3.4, glass: { parts: [{ type: 'rect', x: 9.8, y: 7.2, w: 35, h: 26, r: 5 }] }, k: [[0, {}, 'in'], [6, { dx: -0.5, dy: 0.5 }, 'out'], [18, { dx: 2, dy: -6 }, 'inOut'], [30, { dy: 0.3 }, 'inOut'], [40, {}]] },
    { role: 'main', type: 'rect', x: 4, y: 13, w: 35, h: 26, r: 5, pivot: [22, 39], k: cardTilt },
    { role: 'accent', type: 'line', pts: [[8.5, 21], [34.5, 21]], w: 3.4, pivot: [22, 39], k: cardTilt },
    { role: 'accent', type: 'rect', x: 9, y: 28, w: 9, h: 5, r: 1.6, pivot: [22, 39], k: cardTilt },
  ],
  // The cross winds back and turns a quarter, landing where it began
  plus: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17, k: [[0, {}, 'in'], [6, { s: 0.92 }, 'out'], [18, { s: 1.05 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [
      { type: 'line', pts: [[24, 16.5], [24, 31.5]], w: 3.4 },
      { type: 'line', pts: [[16.5, 24], [31.5, 24]], w: 3.4 },
    ], cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -15, s: 0.85 }, 'out'], [26, { r: 100, s: 1.05 }, 'inOut'], [36, { r: 90 }]] },
  ],
  // The arrow draws back, shoots off to the right and slides in again from the left
  'arrow-right': [
    { role: 'main', type: 'line', pts: [[11, 24], [36, 24]], w: 3.8, glass: { solid: true, parts: [{ type: 'line', pts: [[8, 24], [33, 24]], w: 4.4 }] }, k: arrowShoot },
    { role: 'main', overlap: true, type: 'line', pts: [[27, 13], [38, 24], [27, 35]], w: 3.8, glass: { parts: [{ type: 'poly', pts: [[22.5, 10.5], [41, 24], [22.5, 37.5], [27.5, 24]], round: 2.6 }] }, k: arrowShoot },
  ],
  // A wind-up, then one full turn with a little overrun
  refresh: [
    { role: 'main', type: 'curve', d: 'M38 24C38 31.7 31.7 38 24 38C16.3 38 10 31.7 10 24C10 16.3 16.3 10 24 10C28.4 10 32.3 12 34.8 15.3', w: 3.8, cx: 24, cy: 24, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 14, 6.2, 98, 392) }] }, k: spin },
    { role: 'main', overlap: true, type: 'line', pts: [[36, 7], [35.5, 15.8], [26.8, 15.6]], w: 3.8, cx: 24, cy: 24, glass: { solid: true, parts: [{ type: 'curve', d: 'M38 24C38 31.7 31.7 38 24 38C16.3 38 10 31.7 10 24C10 16.3 16.3 10 24 10C28.4 10 32.3 12 34.8 15.3', w: 3.4 }, { type: 'line', pts: [[36, 7], [35.5, 15.8], [26.8, 15.6]], w: 3.8 }] }, k: spin },
  ],
  // An eye with an iris and a pupil: it blinks, then glances left and right
  eye: [
    { role: 'main', type: 'poly', pts: insetSampled(samplePath(EYE, 8)[0], 1.2), round: 1.2, pivot: [24, 24], k: blink },
    { role: 'main', type: 'curve', d: 'M7 24.5C14 30.5 34 30.5 41 24.5', w: 2.6, k: lidShow },
    { role: 'accent', hole: true, type: 'path', d: circleD(24, 24, 8.4) + circleD(24, 24, 6.4), fillRule: 'evenodd', outline: [{ type: 'circle', cx: 24, cy: 24, r: 8.4 }],
      // glass has no body colour to show through the iris, so the pupil is drawn
      glass: { parts: [{ type: 'path', d: circleD(24, 24, 8.4) + circleD(24, 24, 6.4), fillRule: 'evenodd' }, { type: 'circle', cx: 24, cy: 24, r: 3.4 }] }, pivot: [24, 24], k: look },
  ],
  // Rays wind back and turn an eighth while the sun swells
  sun: [
    { role: 'main', type: 'group', parts: Array.from({ length: 8 }, (_, i) => ({ type: 'line' as const, pts: [at(24, 24, 15, i * 45), at(24, 24, 19.5, i * 45)], w: 3.4 })), cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -10, s: 0.9 }, 'out'], [30, { r: 50, s: 1.06 }, 'inOut'], [40, { r: 45 }]] },
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 8.5, k: [[0, {}, 'in'], [6, { s: 0.85 }, 'out'], [18, { s: 1.12 }, 'inOut'], [30, {}]] },
  ],
  // A flicker, then the strike: a stretch down and a jolt
  bolt: [
    { role: 'main', type: 'poly', pts: [[27, 5], [9, 27.5], [21.5, 27.5], [18.5, 43], [37, 19.5], [24.5, 19.5]], round: 1.8, k: [[0, {}, 'linear'], [3, { o: 0.2 }, 'linear'], [5, {}, 'linear'], [8, { o: 0.3 }, 'linear'], [10, {}, 'in'], [14, { s: [0.92, 1.08], dy: -1 }, 'out'], [22, { s: [1.06, 0.96], dy: 0.5 }, 'inOut'], [30, {}]] },
  ],
  // The box crouches, the lid pops off with a wobble and drops back on
  gift: [
    { role: 'main', type: 'rect', x: 9, y: 26.5, w: 30, h: 15.5, r: 4.5, pivot: [24, 42], k: giftBox },
    { role: 'accent', type: 'line', pts: [[24, 29.5], [24, 39]], w: 3.4, pivot: [24, 42], k: giftBox },
    { role: 'main', type: 'group', parts: [
      { type: 'curve', d: 'M24 13.5C22.2 9.2 18.6 5.6 15.9 6.6C13.4 7.5 13.6 11.2 17.2 12.6C19.2 13.4 21.9 13.5 24 13.5Z', w: 3.4 },
      { type: 'curve', d: 'M24 13.5C25.8 9.2 29.4 5.6 32.1 6.6C34.6 7.5 34.4 11.2 30.8 12.6C28.8 13.4 26.1 13.5 24 13.5Z', w: 3.4 },
      { type: 'rect', x: 6, y: 13.5, w: 36, h: 11, r: 3.5 },
    ], pivot: [24, 24.5], k: giftLid },
    { role: 'accent', type: 'line', pts: [[24, 16.5], [24, 21.5]], w: 3.4, pivot: [24, 24.5], k: giftLid },
  ],
  // The front opens, a page peeks up, and the folder closes with a little bounce
  folder: [
    { role: 'main', extra: true, overlap: true, type: 'rect', x: 23.5, y: 0.5, w: 15.5, h: 23, r: 3.5, rot: 7, k: [[0, {}, 'out'], [12, { dy: -3.5 }], [34, { dy: -3.5 }, 'in'], [42, {}]] },
    { role: 'main', type: 'poly', pts: [[8, 11], [17.6, 11], [21.6, 15.5], [40, 15.5], [40, 38], [8, 38]], round: 2 },
    { role: 'tint', overlap: true, type: 'rect', x: 6, y: 21, w: 36, h: 19, r: 4.5, pivot: [24, 40], k: flapOpen },
  ],
  // The cart rocks back and rolls forward
  cart: [
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[4, 8], [9.5, 8], [11.3, 17]], w: 3.4 },
      { type: 'poly', pts: [[10.2, 14], [40.5, 14], [36.5, 30.5], [13.5, 30.5]], round: 1.4 },
    ], pivot: [24, 39], k: cartRoll },
    { role: 'main', solid: true, type: 'group', parts: [
      { type: 'circle', cx: 16, cy: 38.5, r: 3.2 },
      { type: 'circle', cx: 34, cy: 38.5, r: 3.2 },
    ], pivot: [24, 39], k: cartRoll },
  ],
  // ---------- navigation and actions ----------
  // The same arrow as arrow-right, facing the other three ways
  'arrow-left': arrowTo(180),
  'arrow-up': arrowTo(-90),
  'arrow-down': arrowTo(90),
  // A chevron that leans back, then nudges the way it points
  'chevron-right': chevronTo(0),
  'chevron-down': chevronTo(90),
  'chevron-left': chevronTo(180),
  'chevron-up': chevronTo(-90),
  // Three bars that slide out one after another, top to bottom
  menu: [
    { role: 'main', type: 'line', pts: [[9, 13.5], [39, 13.5]], w: 3.8, glass: { parts: [{ type: 'rect', x: 6.6, y: 10.6, w: 34.8, h: 5.8, r: 2.9 }] }, pivot: [9, 13.5], k: slideIn(0) },
    { role: 'main', type: 'line', pts: [[9, 24], [39, 24]], w: 3.8, glass: { solid: true, parts: [{ type: 'rect', x: 6.6, y: 21.1, w: 34.8, h: 5.8, r: 2.9 }] }, pivot: [9, 24], k: slideIn(1) },
    { role: 'main', type: 'line', pts: [[9, 34.5], [39, 34.5]], w: 3.8, glass: { parts: [{ type: 'rect', x: 6.6, y: 31.6, w: 34.8, h: 5.8, r: 2.9 }] }, pivot: [9, 34.5], k: slideIn(2) },
  ],
  // The cross winds back and turns a quarter, landing where it began
  close: [
    { role: 'main', type: 'line', pts: [[13, 13], [35, 35]], w: 3.8, cx: 24, cy: 24, glass: { solid: true, parts: [{ type: 'line', pts: [[12.5, 12.5], [35.5, 35.5]], w: 5 }] }, k: quarterTurn },
    { role: 'main', overlap: true, type: 'line', pts: [[35, 13], [13, 35]], w: 3.8, cx: 24, cy: 24, glass: { parts: [{ type: 'poly', pts: [[32.9, 10.9], [37.1, 15.1], [15.1, 37.1], [10.9, 32.9]], round: 2.9 }] }, k: quarterTurn },
  ],
  // Three dots that hop one after another
  more: [
    { role: 'main', solid: true, type: 'circle', cx: 10.5, cy: 24, r: 3.9, glass: { solid: false }, k: hop(0) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 3.9, k: hop(1) },
    { role: 'main', solid: true, type: 'circle', cx: 37.5, cy: 24, r: 3.9, glass: { solid: false }, k: hop(2) },
  ],
  // The button presses; the bar squeezes in and springs back
  minus: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17, k: press },
    { role: 'accent', type: 'line', pts: [[16.5, 24], [31.5, 24]], w: 3.4, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.2, 1] }, 'out'], [18, { s: [1.18, 1] }, 'inOut'], [26, { s: [0.96, 1] }, 'inOut'], [32, {}]] },
  ],
  // A funnel that takes the weight of what pours through it
  filter: [
    { role: 'main', type: 'poly', pts: [[7.5, 9.5], [40.5, 9.5], [28.5, 25], [28.5, 36.5], [19.5, 40.5], [19.5, 25]], round: 2.4, pivot: [24, 40], k: [[0, {}, 'in'], [8, { s: [1.07, 0.92], dy: 0.8 }, 'out'], [18, { s: [0.95, 1.06], dy: -0.6 }, 'inOut'], [28, { s: [1.02, 0.99] }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'line', pts: [[15, 15.5], [33, 15.5]], w: 2.6, pivot: [24, 40], k: [[0, {}, 'in'], [8, { dy: 1.6, s: [1.07, 1] }, 'out'], [18, { dy: -1 }, 'inOut'], [28, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 41.5, r: 2, k: [[0, { o: 0 }], [15, { o: 0, dy: -3 }, 'in'], [17, { dy: -2 }, 'in'], [28, { dy: 6, o: 0 }], [84, { o: 0 }]] },
  ],
  // A pencil that leans in and writes a line
  edit: [
    { role: 'main', type: 'line', pts: [[21, 41.5], [39.5, 41.5]], w: 3.4, glass: { solid: true }, k: drawOn(14, 16) },
    { role: 'main', type: 'poly', pts: [[8.5, 39.5], [10.5, 29.5], [30.5, 9.5], [38.5, 17.5], [18.5, 37.5]], round: 1.8, pivot: [8.5, 39.5], k: pencilWrite },
    { role: 'accent', type: 'line', pts: [[26, 15.5], [32.5, 22]], w: 2.6, pivot: [8.5, 39.5], k: pencilWrite },
  ],
  // The copy slides out from behind the original
  copy: [
    { role: 'tint', type: 'rect', x: 6, y: 6, w: 25, h: 25, r: 6.5, k: [[0, {}, 'in'], [6, { dx: 0.6, dy: 0.6 }, 'out'], [18, { dx: -1.2, dy: -1.2 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'rect', x: 17, y: 17, w: 25, h: 25, r: 6.5, k: [[0, {}, 'in'], [6, { dx: -1.5, dy: -1.5 }, 'out'], [18, { dx: 3, dy: 3, r: 5 }, 'inOut'], [30, { dx: -0.5, dy: -0.5, r: -1 }, 'inOut'], [38, {}]] },
  ],
  // The arrow shoots out of the box through its open corner and slides back in
  'external-link': [
    { role: 'main', duo: true, type: 'curve', d: 'M22 10.5H13.5C10.5 10.5 8 13 8 16V34.5C8 37.5 10.5 40 13.5 40H32C35 40 37.5 37.5 37.5 34.5V26', w: 3.6, glass: { solid: false, parts: [{ type: 'rect', x: 6.2, y: 13.5, w: 28.3, h: 28.3, r: 7 }] }, pivot: [8, 40], k: [[2, {}, 'in'], [6, { s: 0.96 }, 'out'], [18, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[21.5, 26.5], [40, 8]], w: 3.6 },
      { type: 'line', pts: [[28.5, 8], [40, 8], [40, 19.5]], w: 3.6 },
    ], glass: { solid: true, parts: [{ type: 'line', pts: [[19, 29], [40, 8]], w: 4.6 }, { type: 'line', pts: [[28, 8], [40, 8], [40, 20]], w: 4.6 }] }, k: shootOut },
  ],
  // The button presses; the dot of the i hops
  info: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17, k: press },
    { role: 'accent', type: 'line', pts: [[24, 22.5], [24, 32]], w: 3.4, pivot: [24, 32], k: [[4, {}, 'in'], [10, { s: [1, 0.78] }, 'out'], [18, { s: [1, 1.1] }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 15.8, r: 2.3, k: [[4, {}, 'in'], [10, { dy: 1.6, s: [1.2, 0.8] }, 'out'], [18, { dy: -4, s: [0.9, 1.1] }, 'in'], [25, { dy: 0.6, s: [1.15, 0.85] }, 'out'], [32, {}]] },
  ],
  // ---------- people, money and data ----------
  // Two people: the one in front nods first, the one behind a beat later
  users: [
    { role: 'tint', type: 'path', d: 'M21.5 38.5V36.8C21.5 31.9 26.9 28 33.5 28S45.5 31.9 45.5 36.8V38.5C45.5 40.7 43.7 42.5 41.5 42.5H25.5C23.3 42.5 21.5 40.7 21.5 38.5Z', pivot: [33.5, 42.5], k: lag(shoulders, 4) },
    { role: 'tint', type: 'circle', cx: 33.5, cy: 17.5, r: 6.2, k: lag(headBob, 4, 0.7) },
    { role: 'main', type: 'path', d: 'M3.5 38.5V36.5C3.5 31.2 9.8 27 18 27S32.5 31.2 32.5 36.5V38.5C32.5 40.7 30.7 42.5 28.5 42.5H7.5C5.3 42.5 3.5 40.7 3.5 38.5Z', pivot: [18, 42.5], k: shoulders },
    { role: 'main', type: 'circle', cx: 18, cy: 15, r: 7.5, k: headBob },
  ],
  // An office block that settles as its windows light up, one after another
  building: [
    { role: 'main', type: 'rect', x: 9, y: 6, w: 30, h: 36, r: 5, pivot: [24, 42], k: settle },
    { role: 'accent', type: 'rect', x: 15, y: 12, w: 6.5, h: 5.5, r: 1.6, k: dayPop(6) },
    { role: 'accent', type: 'rect', x: 26.5, y: 12, w: 6.5, h: 5.5, r: 1.6, k: dayPop(9) },
    { role: 'accent', type: 'rect', x: 15, y: 21, w: 6.5, h: 5.5, r: 1.6, k: dayPop(12) },
    { role: 'accent', type: 'rect', x: 26.5, y: 21, w: 6.5, h: 5.5, r: 1.6, k: dayPop(15) },
    { role: 'accent', type: 'rect', x: 20.5, y: 30.5, w: 7, h: 8, r: 2 },
  ],
  // Three bars that dip and spring up, shortest to tallest
  'chart-bar': [
    { role: 'main', type: 'rect', x: 6.5, y: 24, w: 9.5, h: 17, r: 3, origin: 'bottom', k: barGrow(4) },
    { role: 'main', type: 'rect', x: 19.25, y: 15, w: 9.5, h: 26, r: 3, origin: 'bottom', k: barGrow(8) },
    { role: 'main', type: 'rect', x: 32, y: 6, w: 9.5, h: 35, r: 3, origin: 'bottom', glass: { solid: true }, k: barGrow(12) },
  ],
  // A trend drawn across its axes, left to right
  'chart-line': [
    { role: 'main', duo: true, type: 'curve', d: 'M8 8V35.5C8 38 10 40 12.5 40H40', w: 3.6, glass: { solid: false, parts: [{ type: 'poly', pts: [[13.5, 31.5], [21, 22], [27.5, 27.5], [38.5, 12.5], [38.5, 36.5], [13.5, 36.5]], round: 2 }] } },
    { role: 'main', type: 'line', pts: [[14.5, 31], [21, 22], [27.5, 27.5], [38.5, 12.5]], w: 3.6, k: drawOn(6, 20) },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 38.5, cy: 12.5, r: 3.4, k: [[0, {}, 'linear'], [3, { s: 0 }], [24, { s: 0 }, 'out'], [31, { s: 1.35 }, 'inOut'], [38, {}]] },
  ],
  // A table whose rules are drawn in: two rows, then the column
  table: [
    { role: 'main', type: 'rect', x: 6, y: 8, w: 36, h: 32, r: 6, pivot: [24, 40], k: [[0, {}, 'in'], [5, { dy: -1.5 }, 'in'], [11, { dy: 0.8, s: [1.03, 0.96] }, 'out'], [20, {}]] },
    { role: 'accent', type: 'line', pts: [[11, 18.5], [37, 18.5]], w: 2.6, k: drawOn(6, 10) },
    { role: 'accent', type: 'line', pts: [[11, 29], [37, 29]], w: 2.6, k: drawOn(10, 10) },
    { role: 'accent', type: 'line', pts: [[20, 13], [20, 35]], w: 2.6, k: drawOn(14, 10) },
  ],
  // A tray that takes the weight of something dropped into it
  inbox: [
    { role: 'main', type: 'path', d: 'M8 26.5L13.2 11.4C13.8 9.7 15.4 8.5 17.2 8.5H30.8C32.6 8.5 34.2 9.7 34.8 11.4L40 26.5V35.5C40 38 38 40 35.5 40H12.5C10 40 8 38 8 35.5Z', pivot: [24, 40], k: [[0, {}, 'in'], [8, { dy: -0.8 }, 'in'], [14, { dy: 1.4, s: [1.03, 0.96] }, 'out'], [24, { dy: -0.3 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M11 27H17.2C18 27 18.6 27.5 18.9 28.2C19.7 30.4 21.7 32 24 32S28.3 30.4 29.1 28.2C29.4 27.5 30 27 30.8 27H37', w: 2.6, pivot: [24, 40], k: [[0, {}, 'in'], [8, { dy: -0.8 }, 'in'], [14, { dy: 1.4 }, 'out'], [24, { dy: -0.3 }, 'inOut'], [32, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 17.5, y: 11, w: 13, h: 9, r: 2.5, k: [[0, { o: 0 }], [2, { o: 0, dy: -12 }, 'in'], [4, { dy: -11 }, 'in'], [13, { dy: 5, o: 0 }], [84, { o: 0 }]] },
  ],
  // The rings tighten, then the centre lands
  target: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[14, {}, 'out'], [21, { s: 1.06 }, 'inOut'], [32, { s: 0.99 }, 'inOut'], [38, {}]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 24, r: 10.5, k: [[12, {}, 'out'], [18, { s: 1.14 }, 'inOut'], [28, { s: 0.97 }, 'inOut'], [34, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 24, r: 4, glass: { detail: true }, k: [[0, {}, 'in'], [5, { s: 0.15 }, 'in'], [12, { s: 1.6 }, 'out'], [20, { s: 0.85 }, 'inOut'], [28, {}]] },
  ],
  // A receipt that feeds out as its lines are printed
  invoice: [
    { role: 'main', type: 'poly', pts: [[10, 5.5], [38, 5.5], [38, 42], [33.3, 38.6], [28.7, 42], [24, 38.6], [19.3, 42], [14.7, 38.6], [10, 42]], round: 1.6, soft: 1.2, pivot: [24, 5.5], k: [[0, {}, 'in'], [6, { s: [1, 0.5] }, 'out'], [26, { s: [1, 1.04] }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[16, 14], [32, 14]], w: 2.6, k: drawOn(10, 8) },
    { role: 'accent', type: 'line', pts: [[16, 21], [32, 21]], w: 2.6, k: drawOn(16, 8) },
    { role: 'accent', type: 'line', pts: [[16, 28], [25, 28]], w: 2.6, k: drawOn(22, 6) },
  ],
  // A wallet that settles as its clasp slides shut
  wallet: [
    { role: 'main', type: 'rect', x: 5, y: 11, w: 38, h: 29, r: 6.5, pivot: [24, 40], k: settle },
    { role: 'accent', type: 'rect', x: 29, y: 21, w: 14, h: 9, r: 4.5, outline: [{ type: 'curve', d: 'M41.3 21H33.5C31 21 29 23 29 25.5S31 30 33.5 30H41.3', w: 2.6 }], k: [[4, {}, 'in'], [12, { dx: 3 }, 'out'], [26, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 34.4, cy: 25.5, r: 1.9, glass: { detail: true }, k: [[4, {}, 'in'], [12, { dx: 3 }, 'out'], [26, {}]] },
  ],
  // A stack of discs: its two bands are drawn round, top then bottom
  database: [
    { role: 'main', type: 'path', d: 'M8 12C8 8.7 15.2 6 24 6S40 8.7 40 12V36C40 39.3 32.8 42 24 42S8 39.3 8 36Z', pivot: [24, 42], k: [[0, {}, 'in'], [6, { s: [1.04, 0.9] }, 'out'], [16, { s: [0.97, 1.06] }, 'inOut'], [26, { s: [1.01, 0.99] }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'curve', d: 'M10.5 16.2C13 18.5 18 20 24 20S35 18.5 37.5 16.2', w: 2.6, k: drawOn(6, 12) },
    { role: 'accent', type: 'curve', d: 'M10.5 28.2C13 30.5 18 32 24 32S35 30.5 37.5 28.2', w: 2.6, k: drawOn(12, 12) },
  ],
  // The globe turns: its meridian narrows to an edge and opens again
  globe: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[0, {}, 'inOut'], [14, { s: [0.96, 1.02] }, 'inOut'], [28, {}, 'inOut'], [42, { s: [0.96, 1.02] }, 'inOut'], [56, {}]] },
    { role: 'accent', type: 'line', pts: [[9.5, 24], [38.5, 24]], w: 2.6 },
    { role: 'accent', type: 'curve', d: 'M24 9.5C18 13.5 18 34.5 24 38.5C30 34.5 30 13.5 24 9.5', w: 2.6, pivot: [24, 24], k: [[0, {}, 'inOut'], [14, { s: [0.12, 1] }, 'inOut'], [28, {}], [42, { s: [0.12, 1] }, 'inOut'], [56, {}]] },
  ],
  // The shield presses in and its check is drawn
  shield: [
    { role: 'main', type: 'path', d: 'M24 5.5L39 11V22.5C39 31.5 32.8 38.9 24 42.5C15.2 38.9 9 31.5 9 22.5V11Z', pivot: [24, 42.5], k: [[0, {}, 'in'], [6, { s: [1.05, 0.95] }, 'out'], [14, { s: [0.95, 1.05], dy: -1 }, 'inOut'], [24, { s: [1.02, 0.98] }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'line', pts: [[17.5, 23.5], [22.3, 28.3], [31, 18.5]], w: 3.4, k: drawOn(10, 16) },
  ],
  // A flag that ripples out from its pole
  flag: [
    { role: 'main', type: 'line', pts: [[11, 6.5], [11, 42]], w: 3.6 },
    { role: 'main', overlap: true, type: 'path', d: 'M11 8H35.5C37.2 8 38.1 9.9 37 11.2L32.5 17L37 22.8C38.1 24.1 37.2 26 35.5 26H11Z', pivot: [11, 17], k: [[0, {}, 'in'], [8, { s: [0.9, 1.05] }, 'out'], [18, { s: [1.05, 0.96] }, 'inOut'], [28, { s: [0.97, 1.02] }, 'inOut'], [38, {}]] },
  ],
  // A bookmark that lifts and drops into place
  bookmark: [
    { role: 'main', type: 'path', d: 'M13.5 6H34.5C37 6 39 8 39 10.5V40.2C39 41.8 37.2 42.7 35.9 41.8L24 33.5L12.1 41.8C10.8 42.7 9 41.8 9 40.2V10.5C9 8 11 6 13.5 6Z', pivot: [24, 6], k: [[0, {}, 'in'], [8, { dy: -4 }, 'out'], [18, { dy: 1, s: [1.03, 0.97] }, 'in'], [26, { dy: -0.5 }, 'inOut'], [34, {}]] },
  ],
  // The pie presses in; one slice pulls out and slides back
  'pie-chart': [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[4, {}, 'in'], [12, { dx: -0.8, dy: 0.8, s: 0.96 }, 'out'], [24, { s: 1.03 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'path', d: 'M24 24V8.5C32.56 8.5 39.5 15.44 39.5 24Z', pivot: [24, 24], k: [[0, {}, 'in'], [5, { dx: -0.6, dy: 0.6 }, 'out'], [14, { dx: 3.2, dy: -3.2, r: 6 }, 'inOut'], [24, { dx: -0.4, dy: 0.4, r: -1 }, 'inOut'], [32, {}]] },
  ],
  // Two sliders: each knob runs along its track and comes back
  sliders: [
    { role: 'main', type: 'line', pts: [[8, 16], [40, 16]], w: 3.4 },
    { role: 'main', type: 'line', pts: [[8, 32], [40, 32]], w: 3.4 },
    { role: 'main', solid: true, type: 'circle', cx: 30, cy: 16, r: 5.2, glass: { solid: false }, k: [[0, {}, 'inOut'], [14, { dx: -12 }, 'inOut'], [30, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 17, cy: 32, r: 5.2, glass: { solid: false }, k: [[4, {}, 'inOut'], [18, { dx: 13 }, 'inOut'], [34, {}]] },
  ],
  // ---------- media and devices ----------
  // The button presses and its triangle leans forward
  play: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[8, {}, 'out'], [16, { s: 1.07, dx: 0.8 }, 'inOut'], [26, { s: 0.98 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'poly', pts: [[20.2, 16.2], [20.2, 31.8], [32.6, 24]], round: 1.6, k: [[0, {}, 'in'], [6, { dx: -2.5, s: 0.84 }, 'out'], [14, { dx: 3.2, s: 1.16 }, 'inOut'], [24, { dx: -0.4, s: 0.98 }, 'inOut'], [32, {}]] },
  ],
  // The button presses and its two bars dip, one after the other
  pause: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: press },
    { role: 'accent', type: 'rect', x: 17.3, y: 16.5, w: 4.8, h: 15, r: 2, k: [[0, {}, 'in'], [8, { s: [1, 0.6] }, 'back'], [24, {}]] },
    { role: 'accent', type: 'rect', x: 25.9, y: 16.5, w: 4.8, h: 15, r: 2, k: [[3, {}, 'in'], [11, { s: [1, 0.6] }, 'back'], [27, {}]] },
  ],
  // A speaker that pushes out two waves, the near one first
  volume: [
    { role: 'main', type: 'path', d: SPEAKER, pivot: [16, 24], k: speakerPulse },
    { role: 'tint', duo: true, type: 'curve', d: 'M30.5 18.5C33.4 21.6 33.4 26.4 30.5 29.5', w: 3.4, k: drawOn(6, 10) },
    { role: 'tint', duo: true, type: 'curve', d: 'M35.5 13.5C41 19.3 41 28.7 35.5 34.5', w: 3.4, k: drawOn(12, 12) },
  ],
  // The same speaker, crossed out
  'volume-off': [
    { role: 'main', type: 'path', d: SPEAKER, pivot: [16, 24], k: speakerPulse },
    { role: 'tint', duo: true, type: 'group', parts: [
      { type: 'line', pts: [[31.5, 19], [41, 28.5]], w: 3.4 },
      { type: 'line', pts: [[41, 19], [31.5, 28.5]], w: 3.4 },
    ], cx: 36.25, cy: 23.75, k: [[4, {}, 'in'], [10, { s: 0.5 }, 'back'], [26, {}]] },
  ],
  // A microphone that swells as it takes a sound
  mic: [
    { role: 'tint', duo: true, type: 'curve', d: 'M10.5 22V23.5C10.5 31 16.5 37 24 37S37.5 31 37.5 23.5V22', w: 3.4 },
    { role: 'tint', duo: true, type: 'line', pts: [[24, 37], [24, 43]], w: 3.4 },
    { role: 'main', type: 'rect', x: 17, y: 4.5, w: 14, h: 25, r: 7, k: [[0, {}, 'in'], [6, { s: [1.08, 0.96] }, 'out'], [14, { s: [0.96, 1.03] }, 'inOut'], [22, { s: [1.05, 0.98] }, 'inOut'], [32, {}]] },
  ],
  // The signal builds up from the dot, one arc at a time
  wifi: [
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 38, r: 2.9, k: [[0, {}, 'in'], [6, { s: 0.6 }, 'back'], [18, {}]] },
    { role: 'main', type: 'curve', d: 'M18.2 31.8C21.5 29 26.5 29 29.8 31.8', w: 3.6, glass: { parts: [band('M18.2 31.8C21.5 29 26.5 29 29.8 31.8', 5.8)] }, k: drawOn(6, 8) },
    { role: 'main', type: 'curve', d: 'M12.4 25.2C19 19.6 29 19.6 35.6 25.2', w: 3.6, k: drawOn(11, 9) },
    { role: 'main', type: 'curve', d: 'M6.5 18.6C16.4 10 31.6 10 41.5 18.6', w: 3.6, glass: { parts: [band('M6.5 18.6C16.4 10 31.6 10 41.5 18.6', 5.8)] }, k: drawOn(16, 10) },
  ],
  // A battery whose charge runs up from empty
  battery: [
    { role: 'main', type: 'rect', x: 4, y: 14, w: 35.5, h: 20, r: 6, k: [[26, {}, 'out'], [32, { s: [1.04, 1.06] }, 'inOut'], [40, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 41.5, y: 19.5, w: 3.2, h: 9, r: 1.6 },
    { role: 'accent', type: 'rect', x: 9, y: 19, w: 25.5, h: 10, r: 2.5, pivot: [9, 24], k: [[0, {}, 'in'], [6, { s: [0.18, 1] }, 'out'], [30, {}]] },
  ],
  // A folded map that closes a little and opens flat
  map: [
    { role: 'main', type: 'poly', pts: [[6, 11.5], [17, 7], [31, 12], [42, 7.5], [42, 36.5], [31, 41], [17, 36], [6, 40.5]], round: 1.8, pivot: [24, 24], k: unfold },
    { role: 'accent', type: 'line', pts: [[17, 11.5], [17, 32]], w: 2.6, pivot: [24, 24], k: unfold },
    { role: 'accent', type: 'line', pts: [[31, 16], [31, 36.5]], w: 2.6, pivot: [24, 24], k: unfold },
  ],
  // The three corners land one after another, then the last two blocks
  'qr-code': [
    ...qrCorner(6, 6, 4), ...qrCorner(27, 6, 8), ...qrCorner(6, 27, 12),
    { role: 'main', solid: true, type: 'rect', x: 27.5, y: 27.5, w: 6.2, h: 6.2, r: 1.9, k: dayPop(16) },
    { role: 'main', solid: true, type: 'rect', x: 35.8, y: 35.8, w: 6.2, h: 6.2, r: 1.9, k: dayPop(19) },
  ],
  // A phone that buzzes twice
  smartphone: [
    { role: 'main', type: 'rect', x: 12, y: 4, w: 24, h: 40, r: 6.5, pivot: [24, 24], k: buzz },
    { role: 'accent', type: 'line', pts: [[20.5, 37.5], [27.5, 37.5]], w: 2.6, pivot: [24, 24], k: buzz },
  ],
  // The lid folds down and opens again
  laptop: [
    { role: 'main', type: 'rect', x: 8, y: 7.5, w: 32, h: 23, r: 4.5, pivot: [24, 33], k: [[0, {}, 'in'], [8, { s: [1, 0.45] }, 'out'], [20, { s: [1, 1.04] }, 'inOut'], [28, {}]] },
    { role: 'tint', solid: true, type: 'rect', x: 3, y: 33.5, w: 42, h: 6, r: 3 },
  ],
  // A video camera: the body presses, the record light blinks twice
  video: [
    { role: 'tint', type: 'poly', pts: [[32.5, 21.5], [42.5, 15], [42.5, 33], [32.5, 26.5]], round: 2, k: [[0, {}, 'in'], [6, { dx: -1 }, 'out'], [16, { dx: 1.5 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'rect', x: 4.5, y: 11.5, w: 27, h: 25, r: 6.5, k: press },
    { role: 'accent', type: 'circle', cx: 12.5, cy: 19, r: 2.2, k: [[6, {}, 'linear'], [10, { o: 0.15 }, 'linear'], [16, {}, 'linear'], [22, { o: 0.15 }, 'linear'], [28, {}]] },
  ],
  // Two joined notes that swing to a beat
  music: [
    { role: 'main', type: 'line', pts: [[18.5, 34], [18.5, 11.5], [38, 7.5], [38, 30]], w: 3.6, pivot: [24, 40], k: sway },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 13.6, cy: 34.5, r: 5.1, glass: { solid: false }, pivot: [24, 40], k: sway },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 33.1, cy: 30.5, r: 5.1, glass: { solid: false }, pivot: [24, 40], k: sway },
  ],
  // Headphones: the left cup thumps, then the right
  headphones: [
    { role: 'main', type: 'curve', d: 'M9.5 29V24C9.5 16 16 9.5 24 9.5S38.5 16 38.5 24V29', w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 26.5, w: 9.5, h: 15.5, r: 4.5, k: pulse(4) },
    { role: 'main', overlap: true, type: 'rect', x: 33.5, y: 26.5, w: 9.5, h: 15.5, r: 4.5, k: pulse(16) },
  ],
  // One point shares out to two more
  share: [
    { role: 'main', type: 'line', pts: [[15.5, 21.8], [31, 13.2]], w: 3.4, k: drawOn(8, 8) },
    { role: 'main', type: 'line', pts: [[15.5, 26.2], [31, 34.8]], w: 3.4, k: drawOn(11, 8) },
    { role: 'main', solid: true, type: 'circle', cx: 11.5, cy: 24, r: 5.5, glass: { solid: false }, k: [[0, {}, 'in'], [5, { s: 0.7 }, 'out'], [11, { s: 1.2 }, 'inOut'], [20, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 35.5, cy: 10.8, r: 5.5, glass: { solid: false }, k: [[0, {}, 'linear'], [3, { s: 0 }], [14, { s: 0 }, 'out'], [21, { s: 1.25 }, 'inOut'], [29, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 35.5, cy: 37.2, r: 5.5, glass: { solid: false }, k: [[0, {}, 'linear'], [3, { s: 0 }], [17, { s: 0 }, 'out'], [24, { s: 1.25 }, 'inOut'], [32, {}]] },
  ],
  // A cloud that drifts across and back
  cloud: [
    { role: 'main', type: 'path', d: 'M14 38C8.5 38 4 33.7 4 28.4C4 23.6 7.6 19.7 12.3 19C13.6 12.7 19.2 8 26 8C33.1 8 38.9 13.2 39.9 20C42.9 21.3 45 24.3 45 27.8C45 33.4 41 38 35.5 38Z', k: [[0, {}, 'inOut'], [9, { dy: 1.6, s: [1.05, 0.94] }, 'inOut'], [22, { dy: -3, dx: 1.5, s: [0.97, 1.05] }, 'inOut'], [34, { dy: 0.6, s: [1.02, 0.98] }, 'inOut'], [44, {}]] },
  ],
  // A crescent moon that rocks, with one star that twinkles
  moon: [
    { role: 'main', type: 'poly', pts: crescent([21.5, 26.5], 17, [30.5, 17.5], 14.5), round: 0.8, soft: 0.8, pivot: [21.5, 26.5], k: [[0, {}, 'in'], [8, { r: -10 }, 'out'], [22, { r: 8 }, 'inOut'], [34, {}]] },
    { role: 'main', solid: true, type: 'path', d: sparkle(36, 13, 5), pivot: [36, 13], k: [[8, {}, 'in'], [14, { s: 0.2 }, 'back'], [28, { r: 90 }]] },
  ],
  // ---------- shopping and the office ----------
  // A shopping bag that swings as it is carried
  bag: [
    { role: 'tint', duo: true, type: 'curve', d: 'M17 19V14C17 10.1 20.1 7 24 7S31 10.1 31 14V19', w: 3.4, pivot: [24, 7], k: carry },
    { role: 'main', type: 'path', d: 'M11.5 16H36.5C38.5 16 40.2 17.5 40.4 19.5L42.2 37.6C42.4 40 40.6 42 38.2 42H9.8C7.4 42 5.6 40 5.8 37.6L7.6 19.5C7.8 17.5 9.5 16 11.5 16Z', pivot: [24, 7], k: carry },
  ],
  // A shop: the awning rolls out and the door swings open
  store: [
    { role: 'main', type: 'rect', x: 8, y: 17, w: 32, h: 25, r: 4.5 },
    { role: 'tint', type: 'poly', pts: [[9.5, 7], [38.5, 7], [44, 19.5], [4, 19.5]], round: 2.2, pivot: [24, 7], k: [[0, {}, 'in'], [8, { s: [1, 0.5] }, 'out'], [20, { s: [1, 1.1] }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'rect', x: 19.5, y: 28, w: 9, h: 11, r: 2.2, pivot: [19.5, 34], k: [[14, {}, 'inOut'], [24, { s: [0.4, 1] }], [38, { s: [0.4, 1] }, 'back'], [48, {}]] },
  ],
  // A discount: the stroke rocks like a seesaw and the two dots hop in turn
  percent: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[10, {}, 'out'], [18, { s: 1.05 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[17.5, 30.5], [30.5, 17.5]], w: 3, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -14 }, 'out'], [18, { r: 20 }, 'inOut'], [28, { r: -5 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'circle', cx: 17.6, cy: 18.2, r: 2.5, k: [[2, {}, 'in'], [8, { dy: 1 }, 'out'], [16, { dy: -3 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'circle', cx: 30.4, cy: 29.8, r: 2.5, k: [[8, {}, 'in'], [14, { dy: -1 }, 'out'], [22, { dy: 3 }, 'inOut'], [32, {}]] },
  ],
  // A delivery van that rocks back, pulls away and settles
  truck: [
    { role: 'tint', type: 'path', d: 'M27.5 18.5H35.5C36.8 18.5 38 19.1 38.7 20.2L43.3 27C43.8 27.7 44 28.5 44 29.3V31C44 33.2 42.2 35 40 35H27.5Z', pivot: [24, 40], k: drive },
    { role: 'main', type: 'rect', x: 4, y: 11.5, w: 23, h: 23.5, r: 5, pivot: [24, 40], k: drive },
    { role: 'main', solid: true, type: 'circle', cx: 13, cy: 36, r: 4.6, pivot: [24, 40], k: drive },
    { role: 'main', solid: true, type: 'circle', cx: 35.5, cy: 36, r: 4.6, pivot: [24, 40], k: drive },
  ],
  // A parcel that drops in and lands
  package: [
    { role: 'main', type: 'rect', x: 6, y: 9, w: 36, h: 33, r: 5.5, pivot: [24, 42], k: touchDown },
    { role: 'accent', type: 'line', pts: [[24, 13.5], [24, 22]], w: 3, pivot: [24, 42], k: touchDown },
    { role: 'accent', type: 'line', pts: [[12, 34], [19, 34]], w: 2.6, pivot: [24, 42], k: touchDown },
  ],
  // An archive box: the lid tips up and drops shut, and the box takes it
  archive: [
    { role: 'main', type: 'path', d: 'M7 21H41V36.5C41 39.5 38.5 42 35.5 42H12.5C9.5 42 7 39.5 7 36.5Z', pivot: [24, 42], k: binSettle },
    { role: 'accent', type: 'line', pts: [[19, 29.5], [29, 29.5]], w: 3, pivot: [24, 42], k: binSettle },
    { role: 'main', type: 'rect', x: 4, y: 7, w: 40, h: 11, r: 4.5, pivot: [6, 18], k: lidLift },
  ],
  // A ticket that tilts as its stub is torn
  ticket: [
    { role: 'main', type: 'path', d: 'M9.5 11H38.5C41.5 11 44 13.5 44 16.5V20.2C42 20.2 40.3 21.9 40.3 24S42 27.8 44 27.8V31.5C44 34.5 41.5 37 38.5 37H9.5C6.5 37 4 34.5 4 31.5V27.8C6 27.8 7.7 26.1 7.7 24S6 20.2 4 20.2V16.5C4 13.5 6.5 11 9.5 11Z', outline: [{ type: 'rect', x: 4, y: 11, w: 40, h: 26, r: 5.5 }], pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 8, dy: -2 }, 'inOut'], [28, { r: -2 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'line', pts: [[30, 17], [30, 31]], w: 2.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 8, dy: -2 }, 'inOut'], [28, { r: -2 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'line', pts: [[11, 20.5], [22, 20.5]], w: 2.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 8, dy: -2 }, 'inOut'], [28, { r: -2 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'line', pts: [[11, 27.5], [18, 27.5]], w: 2.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 8, dy: -2 }, 'inOut'], [28, { r: -2 }, 'inOut'], [36, {}]] },
  ],
  // The clip lifts and snaps down; two lines are written on the sheet
  clipboard: [
    { role: 'main', type: 'rect', x: 8, y: 9, w: 32, h: 34, r: 5.5, pivot: [24, 43], k: [[10, {}, 'in'], [14, { s: [1.02, 0.97] }, 'out'], [24, {}]] },
    { role: 'accent', type: 'line', pts: [[15, 24.5], [33, 24.5]], w: 2.6, k: drawOn(16, 10) },
    { role: 'accent', type: 'line', pts: [[15, 31.5], [27, 31.5]], w: 2.6, k: drawOn(21, 8) },
    { role: 'tint', type: 'rect', x: 16.5, y: 4.5, w: 15, h: 9.5, r: 3.5, k: [[0, {}, 'in'], [6, { dy: -3.5, s: [1, 1.1] }, 'in'], [12, { dy: 0.6, s: [1.08, 0.88] }, 'out'], [20, {}]] },
  ],
  // The clip is pushed onto the page: it tips back, slides on and grips
  paperclip: [
    { role: 'main', type: 'curve', d: 'M38 21.5L22.5 37C18.9 40.6 13.1 40.6 9.5 37S5.9 27.6 9.5 24L26 7.5C28.5 5 32.5 5 35 7.5S37.5 14 35 16.5L19 32.5C17.6 33.9 15.4 33.9 14 32.5S12.6 28.9 14 27.5L28.5 13', w: 3.4, glass: { rod: 4.6 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [7, { dx: 3, dy: -4, r: 10 }, 'out'], [17, { dx: -2, dy: 3, r: -7 }, 'in'], [25, { dx: 0.6, dy: -0.8, r: 2 }, 'out'], [33, {}]] },
  ],
  // The printer rattles as a sheet feeds in at the top and out at the front
  printer: [
    { role: 'tint', type: 'rect', x: 13, y: 4.5, w: 22, h: 14, r: 3, k: [[4, {}, 'linear'], [24, { dy: 5 }], [36, { dy: 5 }, 'inOut'], [46, {}]] },
    { role: 'main', type: 'rect', x: 5, y: 15, w: 38, h: 19, r: 5.5, k: rattle },
    { role: 'main', type: 'rect', x: 12.5, y: 28, w: 23, h: 15, r: 3, pivot: [24, 28], k: [[0, {}, 'in'], [4, { s: [1, 0.2] }, 'linear'], [26, { s: [1, 1.05] }, 'out'], [34, {}]] },
  ],
  // The keys are pressed one after another
  calculator: [
    { role: 'main', type: 'rect', x: 9, y: 4, w: 30, h: 40, r: 6.5 },
    { role: 'accent', type: 'rect', x: 14, y: 9.5, w: 20, h: 8.5, r: 2.6, k: [[26, {}, 'linear'], [28, { o: 0.3 }, 'linear'], [32, {}]] },
    ...[[17, 25.5], [24, 25.5], [31, 25.5], [17, 33.5], [24, 33.5], [31, 33.5]].map(([cx, cy], i): Item => ({ role: 'accent', type: 'circle', cx, cy, r: 2.4, k: dayPop(6 + 3 * i) })),
  ],
  // A key that goes in, turns the lock, holds, and turns back
  key: [
    { role: 'main', overlap: true, type: 'group', parts: [
      { type: 'line', pts: [[23.5, 24], [43, 24]], w: 3.6 },
      { type: 'line', pts: [[36, 24], [36, 30]], w: 3.6 },
      { type: 'line', pts: [[42.5, 24], [42.5, 29]], w: 3.6 },
    ], pivot: [14.5, 24], k: keyTurn },
    { role: 'main', type: 'circle', cx: 14.5, cy: 24, r: 9.5, pivot: [14.5, 24], k: keyTurn },
    { role: 'accent', hole: true, type: 'circle', cx: 14.5, cy: 24, r: 3.8, pivot: [14.5, 24], k: keyTurn },
  ],
  // A bank: three columns rise one after another and the roof settles on them
  bank: [
    { role: 'main', type: 'poly', pts: [[24, 4.5], [43, 15], [43, 19.5], [5, 19.5], [5, 15]], round: 1.6, k: [[18, {}, 'in'], [26, { dy: 1.4 }, 'out'], [36, {}]] },
    { role: 'main', type: 'rect', x: 8.5, y: 22.5, w: 6, h: 13, r: 1.8, origin: 'bottom', k: column(2) },
    { role: 'main', type: 'rect', x: 21, y: 22.5, w: 6, h: 13, r: 1.8, origin: 'bottom', k: column(6) },
    { role: 'main', type: 'rect', x: 33.5, y: 22.5, w: 6, h: 13, r: 1.8, origin: 'bottom', k: column(10) },
    { role: 'main', solid: true, type: 'rect', x: 5, y: 38, w: 38, h: 5, r: 2.4 },
  ],
  // A crown that drops into place, with three jewels that catch the light
  crown: [
    { role: 'main', type: 'poly', pts: [[5.5, 14.5], [15, 23.5], [24, 9], [33, 23.5], [42.5, 14.5], [38.5, 38], [9.5, 38]], round: 2.4, pivot: [24, 38], k: coronate },
    { role: 'accent', type: 'circle', cx: 15.5, cy: 31.5, r: 2, pivot: [24, 38], k: coronate },
    { role: 'accent', type: 'circle', cx: 24, cy: 31.5, r: 2.5, pivot: [24, 38], k: coronate },
    { role: 'accent', type: 'circle', cx: 32.5, cy: 31.5, r: 2, pivot: [24, 38], k: coronate },
  ],
  // A trophy hoisted up and shown off, left and right
  trophy: [
    { role: 'tint', duo: true, type: 'curve', d: 'M14.5 11H10C8.3 11 7 12.3 7 14C7 18 9.8 21 14 21.5', w: 3.4, pivot: [24, 42], k: hoist },
    { role: 'tint', duo: true, type: 'curve', d: 'M33.5 11H38C39.7 11 41 12.3 41 14C41 18 38.2 21 34 21.5', w: 3.4, pivot: [24, 42], k: hoist },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 29], [24, 37]], w: 3.6, pivot: [24, 42], k: hoist },
    { role: 'main', type: 'path', d: 'M14 6.5H34V19C34 24.5 29.5 29 24 29S14 24.5 14 19Z', pivot: [24, 42], k: hoist },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 15, y: 36.5, w: 18, h: 5.5, r: 2.6, pivot: [24, 42], k: hoist },
  ],
  // A bulb that flickers and comes on
  lightbulb: [
    { role: 'main', type: 'path', d: 'M24 5C16.3 5 10 11.3 10 19C10 23.6 12.2 27.6 15.6 30.2C16.5 30.9 17 31.9 17 33V34H31V33C31 31.9 31.5 30.9 32.4 30.2C35.8 27.6 38 23.6 38 19C38 11.3 31.7 5 24 5Z', pivot: [24, 34], k: [[0, {}, 'linear'], [4, { o: 0.35 }, 'linear'], [7, {}, 'linear'], [10, { o: 0.4 }, 'linear'], [13, {}, 'in'], [20, { s: 1.09 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M16 19C16 14.9 19.1 11.5 23 11', w: 2.6, k: [[0, {}, 'linear'], [4, { o: 0 }, 'linear'], [13, { o: 0 }, 'out'], [18, {}]] },
    { role: 'main', solid: true, type: 'rect', x: 18, y: 36.5, w: 12, h: 6.5, r: 3 },
  ],
  // ---------- time, weather and everyday things ----------
  // An alarm clock that rings itself off the table
  alarm: [
    { role: 'main', type: 'line', pts: [[13.5, 38.5], [10, 42.5]], w: 3.4, pivot: [24, 42], k: ring },
    { role: 'main', type: 'line', pts: [[34.5, 38.5], [38, 42.5]], w: 3.4, pivot: [24, 42], k: ring },
    { role: 'main', solid: true, type: 'circle', cx: 11.5, cy: 10.5, r: 4.6, pivot: [24, 42], k: ring },
    { role: 'main', solid: true, type: 'circle', cx: 36.5, cy: 10.5, r: 4.6, pivot: [24, 42], k: ring },
    { role: 'main', type: 'circle', cx: 24, cy: 26.5, r: 14, pivot: [24, 42], k: ring },
    { role: 'accent', type: 'line', pts: [[24, 19], [24, 26.5], [29, 29.5]], w: 2.6, pivot: [24, 42], k: ring },
  ],
  // An hourglass turned over: it tips back, swings right round and settles
  hourglass: [
    { role: 'main', type: 'path', d: 'M14 6V13C14 17.5 18 20.5 22 24C18 27.5 14 30.5 14 35V42H34V35C34 30.5 30 27.5 26 24C30 20.5 34 17.5 34 13V6Z', pivot: [24, 24], k: flip },
    { role: 'accent', type: 'poly', pts: [[19, 11], [29, 11], [24, 17.5]], round: 1, pivot: [24, 24], k: flip },
    { role: 'accent', type: 'poly', pts: [[19, 37], [29, 37], [24, 30.5]], round: 1, pivot: [24, 24], k: flip },
    { role: 'main', overlap: true, type: 'line', pts: [[11, 6], [37, 6]], w: 3.6, pivot: [24, 24], k: flip },
    { role: 'main', overlap: true, type: 'line', pts: [[11, 42], [37, 42]], w: 3.6, pivot: [24, 24], k: flip },
  ],
  // The button goes down and the hand runs once round the dial
  stopwatch: [
    { role: 'main', solid: true, type: 'rect', x: 20.5, y: 3.5, w: 7, h: 5.5, r: 2.2, k: [[0, {}, 'in'], [4, { dy: 2 }, 'out'], [12, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 27, r: 15.5, k: [[2, {}, 'in'], [6, { s: 0.96 }, 'out'], [16, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 27], [24, 17]], w: 2.8, pivot: [24, 27], k: [[0, {}, 'in'], [6, { r: -20 }, 'out'], [36, { r: 372 }, 'inOut'], [44, { r: 360 }]] },
  ],
  // A cloud that lets three drops fall, one after another
  'cloud-rain': [
    { role: 'main', type: 'path', d: 'M13.5 29C8.3 29 4 24.9 4 19.9C4 15.4 7.4 11.7 11.8 11C13.1 6.9 17.3 4 22 4C27.9 4 32.8 8.3 33.7 13.9C37.9 14.3 41 17.6 41 21.5C41 25.6 37.6 29 33.4 29Z', k: [[0, {}, 'inOut'], [8, { dy: 1, s: [1.03, 0.97] }, 'inOut'], [20, { dy: -0.6 }, 'inOut'], [30, {}]] },
    { role: 'tint', duo: true, type: 'line', pts: [[14, 34], [12.5, 38.5]], w: 3.4, k: fallDrop(4) },
    { role: 'tint', duo: true, type: 'line', pts: [[23, 34], [21.5, 38.5]], w: 3.4, k: fallDrop(10) },
    { role: 'tint', duo: true, type: 'line', pts: [[32, 34], [30.5, 38.5]], w: 3.4, k: fallDrop(16) },
  ],
  // A snowflake that turns one arm round and settles, exactly where it began
  snowflake: [
    { role: 'main', type: 'group', parts: [0, 60, 120].flatMap((a) => [
      { type: 'line' as const, pts: [at(24, 24, 18, a), at(24, 24, 18, a + 180)], w: 3.4 },
      { type: 'line' as const, pts: [at(at(24, 24, 12.5, a)[0], at(24, 24, 12.5, a)[1], 5, a - 45), at(24, 24, 12.5, a), at(at(24, 24, 12.5, a)[0], at(24, 24, 12.5, a)[1], 5, a + 45)], w: 3.4 },
      { type: 'line' as const, pts: [at(at(24, 24, 12.5, a + 180)[0], at(24, 24, 12.5, a + 180)[1], 5, a + 135), at(24, 24, 12.5, a + 180), at(at(24, 24, 12.5, a + 180)[0], at(24, 24, 12.5, a + 180)[1], 5, a + 225)], w: 3.4 },
    ]), glass: { rod: 4.8 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -10, s: 0.9 }, 'out'], [30, { r: 66, s: 1.06 }, 'inOut'], [40, { r: 60 }]] },
  ],
  // Three gusts drawn across, top to bottom
  wind: [
    { role: 'main', type: 'curve', d: 'M5 16.5H25.5C28.5 16.5 31 14 31 11S28.5 5.5 25.5 5.5C23.3 5.5 21.4 6.8 20.5 8.7', w: 3.6, glass: { rod: 5.8 }, k: drawOn(4, 14) },
    { role: 'main', type: 'curve', d: 'M5 24.5H36C39.3 24.5 42 27.2 42 30.5S39.3 36.5 36 36.5C33.6 36.5 31.5 35.1 30.6 33', w: 3.6, k: drawOn(9, 14) },
    { role: 'main', type: 'curve', d: 'M5 32.5H18.5C21 32.5 23 34.5 23 37S21 41.5 18.5 41.5', w: 3.6, glass: { rod: 5.8 }, k: drawOn(14, 12) },
  ],
  // An umbrella that snaps open
  umbrella: [
    { role: 'tint', duo: true, type: 'curve', d: 'M24 24V37.5C24 40 26 42 28.5 42S33 40 33 37.5', w: 3.4, k: [[0, {}, 'in'], [8, { dy: 1.5 }, 'out'], [18, { dy: -1 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'path', d: 'M5 24C5 13.5 13.5 5.5 24 5.5S43 13.5 43 24Z', pivot: [24, 24], k: [[0, {}, 'in'], [8, { s: [0.35, 1.12] }, 'in'], [16, { s: [1.1, 0.94] }, 'out'], [24, { s: [0.97, 1.02] }, 'inOut'], [32, {}]] },
  ],
  // The mercury drops, then climbs past the mark and settles
  thermometer: [
    { role: 'main', type: 'path', d: 'M19 9.5C19 6.7 21.2 4.5 24 4.5S29 6.7 29 9.5V27.2C31.7 28.9 33.5 31.9 33.5 35.3C33.5 40.5 29.2 44 24 44S14.5 40.5 14.5 35.3C14.5 31.9 16.3 28.9 19 27.2Z' },
    { role: 'accent', type: 'circle', cx: 24, cy: 35.3, r: 4.2 },
    { role: 'accent', type: 'line', pts: [[24, 33], [24, 13]], w: 3, origin: 'bottom', k: [[0, {}, 'in'], [8, { s: [1, 0.3] }, 'out'], [26, { s: [1, 1.12] }, 'inOut'], [34, {}]] },
  ],
  // The needle swings, overshoots, and finds north
  compass: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'poly', pts: [[24, 10.5], [28.8, 24], [24, 37.5], [19.2, 24]], round: 1.2, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -25 }, 'out'], [16, { r: 40 }, 'inOut'], [26, { r: -15 }, 'inOut'], [34, { r: 8 }, 'inOut'], [42, {}]] },
  ],
  // A plane that sits back, takes off out of the frame, and comes in again from below
  plane: [
    { role: 'main', type: 'path', d: 'M24 4C25.9 4 27 6.5 27 9V17.5L41 26V30L27 26V35.5L31.5 39V42L24 40L16.5 42V39L21 35.5V26L7 30V26L21 17.5V9C21 6.5 22.1 4 24 4Z', k: takeOff },
  ],
  // A car that rocks on its springs and flashes its lights
  car: [
    { role: 'tint', type: 'poly', pts: [[13.5, 9.5], [34.5, 9.5], [39.5, 21.5], [8.5, 21.5]], round: 3, pivot: [24, 34], k: lag(suspension, 2, 0.8) },
    { role: 'main', type: 'rect', x: 4, y: 18.5, w: 40, h: 15.5, r: 5.5, pivot: [24, 34], k: suspension },
    { role: 'accent', type: 'circle', cx: 11, cy: 26.2, r: 2.3, pivot: [24, 34], k: [[14, {}, 'linear'], [16, { o: 0.15 }, 'linear'], [20, {}, 'linear'], [22, { o: 0.15 }, 'linear'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 37, cy: 26.2, r: 2.3, pivot: [24, 34], k: [[14, {}, 'linear'], [16, { o: 0.15 }, 'linear'], [20, {}, 'linear'], [22, { o: 0.15 }, 'linear'], [28, {}]] },
    { role: 'main', solid: true, type: 'rect', x: 8.5, y: 35.5, w: 8, h: 6, r: 2.6 },
    { role: 'main', solid: true, type: 'rect', x: 31.5, y: 35.5, w: 8, h: 6, r: 2.6 },
  ],
  // A cup whose steam curls up, strand by strand
  coffee: [
    { role: 'tint', duo: true, type: 'curve', d: 'M34 20H37.5C40.5 20 43 22.5 43 25.5S40.5 31 37.5 31H34', w: 3.4 },
    { role: 'main', type: 'path', d: 'M8 17H34V31C34 36.5 29.5 41 24 41H18C12.5 41 8 36.5 8 31Z', pivot: [21, 41], k: [[0, {}, 'in'], [8, { s: [1.03, 0.97] }, 'out'], [20, {}]] },
    { role: 'main', type: 'curve', d: 'M15 5.5C13.5 7.5 16.5 9.5 15 11.5', w: 3, k: steam(2) },
    { role: 'main', type: 'curve', d: 'M21 4.5C19.5 6.5 22.5 8.5 21 10.5', w: 3, k: steam(8) },
    { role: 'main', type: 'curve', d: 'M27 5.5C25.5 7.5 28.5 9.5 27 11.5', w: 3, k: steam(14) },
  ],
  // A fork and a knife that tip towards each other and touch
  utensils: [
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[15, 5.5], [15, 42.5]], w: 3.6 },
      { type: 'curve', d: 'M9 5.5V14C9 17.3 11.7 20 15 20S21 17.3 21 14V5.5', w: 3.6 },
    ], pivot: [15, 42.5], k: [[0, {}, 'in'], [8, { r: -8 }, 'out'], [16, { r: 9 }, 'in'], [24, { r: -2 }, 'out'], [32, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'path', d: 'M32.5 5C37 8 39 13.5 39 19.5V25.5H32.5Z' },
      { type: 'line', pts: [[32.5, 25], [32.5, 42.5]], w: 3.6 },
    ], pivot: [32.5, 42.5], k: [[0, {}, 'in'], [8, { r: 8 }, 'out'], [16, { r: -9 }, 'in'], [24, { r: 2 }, 'out'], [32, {}]] },
  ],
  // A flame that leaps and flickers; the heart of it flickers the other way
  fire: [
    { role: 'main', type: 'path', d: 'M24 4C25 10 31.5 13.5 34.5 19.5C38.6 27.5 35.5 37.5 27.5 41.5H20.5C12.5 38.5 9 30.5 12 22.5C13.2 19.3 15.5 17 17 14C18 17 19.5 18.5 21.5 19.5C20.5 14 21.5 8 24 4Z', pivot: [24, 41.5], k: flicker },
    { role: 'accent', type: 'path', d: 'M24 25C26.5 28 29 30 29 33.5C29 36.5 26.8 38.5 24 38.5S19 36.5 19 33.5C19 31.5 20 30 21 28.8C22 30.2 23 30.7 23.5 30.7C23 28.5 23.2 26.8 24 25Z', pivot: [24, 38.5], k: lag(flicker, 3, 1) },
  ],
  // A drop that stretches, lands and wobbles
  droplet: [
    { role: 'main', type: 'path', d: 'M24 4.5C24 4.5 10 19 10 28.5C10 36.5 16.3 42.5 24 42.5S38 36.5 38 28.5C38 19 24 4.5 24 4.5Z', pivot: [24, 42.5], k: [[0, {}, 'in'], [8, { s: [0.9, 1.12], dy: -2 }, 'in'], [16, { s: [1.12, 0.88], dy: 1.5 }, 'out'], [24, { s: [0.97, 1.04] }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M16.5 29C16.5 33.1 19.9 36.5 24 36.5', w: 2.6, pivot: [24, 42.5], k: [[0, {}, 'in'], [8, { s: [0.9, 1.12], dy: -2 }, 'in'], [16, { s: [1.12, 0.88], dy: 1.5 }, 'out'], [24, { s: [0.97, 1.04] }, 'inOut'], [32, {}]] },
  ],
  // A leaf that sways on its stem
  leaf: [
    { role: 'main', type: 'path', d: 'M40 7C40 7 41.5 25.5 31.5 34.5C24.5 40.8 14.5 39 11 35.5C7.5 32 5.7 22 12 15C21 5 40 7 40 7Z', pivot: [8, 41], k: leafSway },
    { role: 'accent', type: 'curve', d: 'M14.5 34C18.5 28 25 21 33 15', w: 2.6, pivot: [8, 41], k: leafSway },
    { role: 'main', overlap: true, type: 'line', pts: [[8, 41], [13, 35.5]], w: 3.4, pivot: [8, 41], k: leafSway },
  ],
  // ---------- building software ----------
  // The brackets pull apart and snap back as the slash tips
  code: [
    { role: 'main', type: 'line', pts: [[16.5, 13], [6, 24], [16.5, 35]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[19, 9.5], [3.5, 24], [19, 38.5], [14, 24]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dx: 1.5 }, 'out'], [16, { dx: -3.5 }, 'in'], [24, { dx: 0.8 }, 'out'], [32, {}]] },
    { role: 'main', type: 'line', pts: [[31.5, 13], [42, 24], [31.5, 35]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[29, 9.5], [44.5, 24], [29, 38.5], [34, 24]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [16, { dx: 3.5 }, 'in'], [24, { dx: -0.8 }, 'out'], [32, {}]] },
    { role: 'main', type: 'line', pts: [[27.5, 9.5], [20.5, 38.5]], w: 3.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -12 }, 'out'], [18, { r: 10 }, 'inOut'], [28, { r: -3 }, 'inOut'], [36, {}]] },
  ],
  // A terminal: the prompt steps forward and the cursor blinks twice
  terminal: [
    { role: 'main', type: 'rect', x: 5, y: 8, w: 38, h: 32, r: 6.5 },
    { role: 'accent', type: 'line', pts: [[13, 18.5], [19, 24], [13, 29.5]], w: 2.8, k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [14, { dx: 2.5 }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'line', pts: [[23.5, 30], [33, 30]], w: 2.8, k: [[10, {}, 'linear'], [12, { o: 0 }, 'linear'], [18, { o: 0 }, 'linear'], [20, {}, 'linear'], [26, {}, 'linear'], [28, { o: 0 }, 'linear'], [34, { o: 0 }, 'linear'], [36, {}]] },
  ],
  // A bug that scuttles on the spot
  bug: [
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[15, 23], [7.5, 19.5]], w: 3.4 }, { type: 'line', pts: [[14, 29.5], [6, 29.5]], w: 3.4 }, { type: 'line', pts: [[15, 35.5], [8, 40]], w: 3.4 },
      { type: 'line', pts: [[33, 23], [40.5, 19.5]], w: 3.4 }, { type: 'line', pts: [[34, 29.5], [42, 29.5]], w: 3.4 }, { type: 'line', pts: [[33, 35.5], [40, 40]], w: 3.4 },
      { type: 'line', pts: [[20, 13.5], [16.5, 7]], w: 3.4 }, { type: 'line', pts: [[28, 13.5], [31.5, 7]], w: 3.4 },
    ], cx: 24, cy: 28, k: lag(scuttle, 1, -0.8) },
    { role: 'main', overlap: true, type: 'path', d: 'M24 13.5C30 13.5 34 18 34 24.5V30C34 36 29.5 41 24 41S14 36 14 30V24.5C14 18 18 13.5 24 13.5Z', pivot: [24, 28], k: scuttle },
    { role: 'accent', type: 'line', pts: [[24, 21], [24, 36]], w: 2.6, pivot: [24, 28], k: scuttle },
  ],
  // A branch grows out of the trunk and its commit appears at the tip
  'git-branch': [
    { role: 'main', type: 'line', pts: [[13, 15.5], [13, 32.5]], w: 3.4 },
    { role: 'main', type: 'curve', d: 'M13 32.5C13 25.5 35 29 35 21.5', w: 3.4, k: drawOn(6, 14) },
    { role: 'main', solid: true, type: 'circle', cx: 13, cy: 10, r: 5.2, glass: { solid: false } },
    { role: 'main', solid: true, type: 'circle', cx: 13, cy: 38, r: 5.2, glass: { solid: false } },
    { role: 'main', solid: true, type: 'circle', cx: 35, cy: 16, r: 5.2, glass: { solid: false }, k: [[0, {}, 'linear'], [3, { s: 0 }], [16, { s: 0 }, 'out'], [24, { s: 1.25 }, 'inOut'], [32, {}]] },
  ],
  // Three layers lift and land, top first
  layers: [
    { role: 'tint', duo: true, type: 'line', pts: [[6, 32.5], [24, 42], [42, 32.5]], w: 3.4, k: stack(8) },
    { role: 'tint', duo: true, type: 'line', pts: [[6, 24], [24, 33.5], [42, 24]], w: 3.4, k: stack(4) },
    { role: 'main', type: 'poly', pts: [[24, 5.5], [42.5, 15.3], [24, 25], [5.5, 15.3]], round: 2.2, k: stack(0) },
  ],
  // Four tiles land one after another, clockwise
  grid: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 15, h: 15, r: 4.5, k: dayPop(4) },
    { role: 'main', type: 'rect', x: 27, y: 6, w: 15, h: 15, r: 4.5, k: dayPop(8) },
    { role: 'main', type: 'rect', x: 27, y: 27, w: 15, h: 15, r: 4.5, glass: { solid: true }, k: dayPop(12) },
    { role: 'main', type: 'rect', x: 6, y: 27, w: 15, h: 15, r: 4.5, k: dayPop(16) },
  ],
  // Three rows: each bullet lands and its line is written
  list: [
    ...[13, 24, 35].flatMap((y, i): Item[] => [
      { role: 'main', solid: true, type: 'circle', cx: 9.5, cy: y, r: 3, k: dayPop(2 + 5 * i) },
      { role: 'main', type: 'line', pts: [[18, y], [41, y]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(5 + 5 * i, 10) },
    ]),
  ],
  // A switch thrown off and back on; the knob squashes as it lands
  toggle: [
    { role: 'main', type: 'rect', x: 4, y: 12.5, w: 40, h: 23, r: 11.5, k: [[10, {}, 'in'], [14, { s: [1.03, 0.96] }, 'out'], [22, {}], [30, {}, 'in'], [34, { s: [1.03, 0.96] }, 'out'], [42, {}]] },
    { role: 'accent', type: 'circle', cx: 32.5, cy: 24, r: 7.2, k: [[0, {}, 'in'], [4, { dx: 1 }, 'in'], [12, { dx: -17, s: [1.15, 0.9] }, 'out'], [18, { dx: -17 }], [24, { dx: -17 }, 'in'], [32, { dx: 0.8, s: [1.15, 0.9] }, 'out'], [40, {}]] },
  ],
  // The pointer moves up and clicks
  cursor: [
    { role: 'main', type: 'poly', pts: [[10, 5.5], [10, 35.5], [18, 28.8], [23.5, 41.5], [29.5, 39], [24, 26.8], [35, 26.8]], round: 1.6, pivot: [10, 5.5], k: [[0, {}, 'inOut'], [10, { dx: 5, dy: -3 }, 'in'], [15, { dx: 5, dy: -3, s: 0.86 }, 'out'], [22, { dx: 5, dy: -3 }, 'inOut'], [34, {}]] },
  ],
  // A spinner: the bright spoke runs once round
  loader: [
    ...Array.from({ length: 8 }, (_, i): Item => ({ role: 'main', type: 'line', pts: [at(24, 24, 9.5, i * 45), at(24, 24, 18, i * 45)], w: 3.6, k: spoke(i) })),
  ],
  // A plug pulled back and pushed home
  plug: [
    { role: 'main', overlap: true, type: 'line', pts: [[24, 34], [24, 43]], w: 3.6 },
    { role: 'main', type: 'line', pts: [[18, 5], [18, 14]], w: 3.6, k: plugIn },
    { role: 'main', type: 'line', pts: [[30, 5], [30, 14]], w: 3.6, k: plugIn },
    { role: 'main', overlap: true, type: 'path', d: 'M12 14H36V22C36 28.6 30.6 34 24 34S12 28.6 12 22Z', k: plugIn },
  ],
  // A chip: its pins pulse and the core blinks twice
  cpu: [
    { role: 'main', type: 'group', parts: [18, 30].flatMap((v) => [
      { type: 'line' as const, pts: [[v, 4.5], [v, 9]] as Pt[], w: 3.4 }, { type: 'line' as const, pts: [[v, 39], [v, 43.5]] as Pt[], w: 3.4 },
      { type: 'line' as const, pts: [[4.5, v], [9, v]] as Pt[], w: 3.4 }, { type: 'line' as const, pts: [[39, v], [43.5, v]] as Pt[], w: 3.4 },
    ]), cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: 0.9 }, 'out'], [18, { s: 1.07 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'rect', x: 10.5, y: 10.5, w: 27, h: 27, r: 5.5 },
    { role: 'accent', type: 'rect', x: 18, y: 18, w: 12, h: 12, r: 3, k: led(6) },
  ],
  // Two servers: each slides out a little, and its light blinks
  server: [
    { role: 'main', type: 'rect', x: 5, y: 6, w: 38, h: 16, r: 5.5 },
    { role: 'accent', type: 'circle', cx: 12.5, cy: 14, r: 2.3, k: led(4) },
    { role: 'accent', type: 'line', pts: [[27, 14], [36, 14]], w: 2.6, k: [[2, {}, 'in'], [8, { s: [0.4, 1] }, 'back'], [20, {}]] },
    { role: 'main', type: 'rect', x: 5, y: 26, w: 38, h: 16, r: 5.5 },
    { role: 'accent', type: 'circle', cx: 12.5, cy: 34, r: 2.3, k: led(14) },
    { role: 'accent', type: 'line', pts: [[27, 34], [36, 34]], w: 2.6, k: [[12, {}, 'in'], [18, { s: [0.4, 1] }, 'back'], [30, {}]] },
  ],
  // A rocket that rumbles, lifts off out of the frame, and comes back in from below
  rocket: [
    { role: 'main', solid: true, type: 'poly', pts: [[19.5, 35.5], [28.5, 35.5], [24, 44.5]], round: 1.4, pivot: [24, 35.5], k: [[0, {}, 'inOut'], [4, { dx: -0.6, s: [0.8, 1.4] }, 'inOut'], [7, { dx: 0.6, s: [1.1, 0.9] }, 'inOut'], [10, { dx: -0.6, s: [0.8, 1.6] }, 'inOut'], [13, { dx: 0.4, dy: 1, s: [1, 1.9] }, 'in'], [26, { dy: -14, o: 0 }], [27, { dy: 12, o: 0 }, 'out'], [42, { dy: -1 }, 'inOut'], [50, {}]] },
    { role: 'tint', type: 'poly', pts: [[15, 23.5], [7.5, 30.5], [7.5, 37], [15, 33]], round: 1.6, k: launch },
    { role: 'tint', type: 'poly', pts: [[33, 23.5], [40.5, 30.5], [40.5, 37], [33, 33]], round: 1.6, k: launch },
    { role: 'main', type: 'path', d: 'M24 3.5C30.5 9 33.5 16.5 33.5 25V32.5H14.5V25C14.5 16.5 17.5 9 24 3.5Z', k: launch },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 18, r: 3.9, k: launch },
  ],
  // A flask swirled, with two bubbles that rise
  flask: [
    { role: 'main', type: 'path', d: 'M19 6.5H29V17L39.5 36C41 38.8 39 42.5 35.8 42.5H12.2C9 42.5 7 38.8 8.5 36L19 17Z', pivot: [24, 42.5], k: swirl },
    { role: 'main', overlap: true, type: 'line', pts: [[16, 6], [32, 6]], w: 3.6, pivot: [24, 42.5], k: swirl },
    { role: 'accent', type: 'line', pts: [[15.5, 30], [32.5, 30]], w: 2.6, pivot: [24, 42.5], k: swirl },
    { role: 'accent', type: 'circle', cx: 21, cy: 36.5, r: 1.9, k: bubbleUp(8) },
    { role: 'accent', type: 'circle', cx: 27.5, cy: 35.5, r: 1.5, k: bubbleUp(16) },
  ],
  // The wand flicks and three sparks go off at its tip
  'magic-wand': [
    { role: 'main', type: 'line', pts: [[8, 40], [28.5, 19.5]], w: 3.8, pivot: [8, 40], k: [[0, {}, 'in'], [6, { r: 8 }, 'out'], [14, { r: -12 }, 'in'], [24, { r: 3 }, 'out'], [32, {}]] },
    { role: 'main', solid: true, type: 'path', d: sparkle(33.5, 14.5, 8), pivot: [33.5, 14.5], k: twinkle(10) },
    { role: 'main', solid: true, type: 'path', d: sparkle(14.5, 12, 4.2), pivot: [14.5, 12], k: twinkle(15) },
    { role: 'main', solid: true, type: 'path', d: sparkle(40, 32.5, 3.6), pivot: [40, 32.5], k: twinkle(19) },
  ],
  // An eye, struck through: the stroke is drawn across it
  'eye-off': [
    { role: 'main', type: 'poly', pts: insetSampled(samplePath(EYE, 8)[0], 1.2), round: 1.2, pivot: [24, 24], k: [[0, {}, 'in'], [6, { s: [1, 0.86] }, 'out'], [18, {}]] },
    { role: 'accent', hole: true, type: 'path', d: circleD(24, 24, 8.4) + circleD(24, 24, 6.4), fillRule: 'evenodd', outline: [{ type: 'circle', cx: 24, cy: 24, r: 8.4 }],
      glass: { parts: [{ type: 'path', d: circleD(24, 24, 8.4) + circleD(24, 24, 6.4), fillRule: 'evenodd' }, { type: 'circle', cx: 24, cy: 24, r: 3.4 }] } },
    { role: 'main', type: 'line', pts: [[9.5, 7.5], [38.5, 40.5]], w: 3.6, k: drawOn(6, 16) },
  ],
  // ---------- people, messages and feedback ----------
  // A thumbs up, given twice
  'thumbs-up': [
    { role: 'tint', type: 'rect', x: 5, y: 21, w: 9, h: 20, r: 3, pivot: [9.5, 41], k: thumbUp },
    { role: 'main', type: 'path', d: 'M17.5 21L24 7C26.5 7 28.5 9 28.5 11.5V18.5H36.6C39.2 18.5 41.2 20.9 40.7 23.5L38.4 36.5C38 38.5 36.2 40 34.1 40H17.5Z', pivot: [9.5, 41], k: thumbUp },
  ],
  // A thumbs down, given twice
  'thumbs-down': [
    { role: 'tint', type: 'rect', x: 5, y: 7, w: 9, h: 20, r: 3, pivot: [9.5, 7], k: thumbDown },
    { role: 'main', type: 'path', d: 'M17.5 27L24 41C26.5 41 28.5 39 28.5 36.5V29.5H36.6C39.2 29.5 41.2 27.1 40.7 24.5L38.4 11.5C38 9.5 36.2 8 34.1 8H17.5Z', pivot: [9.5, 7], k: thumbDown },
  ],
  // A face that bounces, blinks and grins
  smile: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, pivot: [24, 41.5], k: [[0, {}, 'in'], [6, { dy: 1.5, s: [1.04, 0.95] }, 'out'], [16, { dy: -3, s: [0.97, 1.04] }, 'in'], [24, { dy: 0.6, s: [1.02, 0.98] }, 'out'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 18, cy: 20, r: 2.3, pivot: [18, 20], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [11, { dy: -1, s: [1, 0.15] }, 'linear'], [16, { dy: -3 }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 30, cy: 20, r: 2.3, pivot: [30, 20], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [11, { dy: -1, s: [1, 0.15] }, 'linear'], [16, { dy: -3 }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M16.5 28C18.5 31.5 21 33 24 33S29.5 31.5 31.5 28', w: 2.6, pivot: [24, 28], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -3, s: [1.18, 1.25] }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
  ],
  // A face that sinks; a tear falls
  sad: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[0, {}, 'inOut'], [10, { dy: 2 }, 'inOut'], [28, { dy: 2 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'circle', cx: 18, cy: 20, r: 2.3, k: [[0, {}, 'inOut'], [10, { dy: 2 }, 'inOut'], [28, { dy: 2 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'circle', cx: 30, cy: 20, r: 2.3, k: [[0, {}, 'inOut'], [10, { dy: 2 }, 'inOut'], [28, { dy: 2 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'curve', d: 'M16.5 32.5C18.5 29 21 27.5 24 27.5S29.5 29 31.5 32.5', w: 2.6, k: [[0, {}, 'inOut'], [10, { dy: 2 }, 'inOut'], [28, { dy: 2 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'circle', cx: 31.5, cy: 25, r: 1.7, k: [[0, { o: 0 }], [12, { o: 0, dy: 1 }, 'in'], [14, { dy: 2 }, 'in'], [28, { dy: 9, o: 0 }], [84, { o: 0 }]] },
  ],
  // The at sign is written round, from the middle out
  'at-sign': [
    { role: 'main', type: 'curve', d: circleD(24, 24, 6.2), w: 3.4, glass: { parts: [{ type: 'circle', cx: 24, cy: 24, r: 18.2 }] }, pivot: [24, 24], k: [[0, {}, 'in'], [6, { s: 0.8 }, 'out'], [16, { s: 1.12 }, 'inOut'], [26, {}]] },
    { role: 'main', overlap: true, type: 'curve', d: 'M30.2 17.5V26.5C30.2 29 32.2 31 34.7 31C38.2 31 40.5 27.9 40.5 24C40.5 14.9 33.1 7.5 24 7.5S7.5 14.9 7.5 24S14.9 40.5 24 40.5C27.4 40.5 30.6 39.5 33.2 37.7', w: 3.4, glass: { detail: true, parts: [{ type: 'curve', d: circleD(24, 24, 6.2), w: 3.4 }, { type: 'curve', d: 'M30.2 17.5V26.5C30.2 29 32.2 31 34.7 31C38.2 31 40.5 27.9 40.5 24C40.5 14.9 33.1 7.5 24 7.5S7.5 14.9 7.5 24S14.9 40.5 24 40.5C27.4 40.5 30.6 39.5 33.2 37.7', w: 3.4 }] }, k: drawOn(4, 26) },
  ],
  // The four strokes of a hash shift into place, uprights then crossbars
  hash: [
    { role: 'main', type: 'line', pts: [[18.5, 7], [15, 41]], w: 3.6, glass: { rod: 5.6 }, k: [[0, {}, 'in'], [6, { dy: -3 }, 'out'], [16, { dy: 1.5 }, 'inOut'], [24, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[32, 7], [28.5, 41]], w: 3.6, glass: { rod: 5.6 }, k: [[3, {}, 'in'], [9, { dy: 3 }, 'out'], [19, { dy: -1.5 }, 'inOut'], [27, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[8.5, 17.5], [41, 17.5]], w: 3.6, k: [[6, {}, 'in'], [12, { dx: 3 }, 'out'], [22, { dx: -1.5 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[7, 30.5], [39.5, 30.5]], w: 3.6, k: [[9, {}, 'in'], [15, { dx: -3 }, 'out'], [25, { dx: 1.5 }, 'inOut'], [33, {}]] },
  ],
  // A megaphone that kicks back as it calls out
  megaphone: [
    { role: 'tint', duo: true, type: 'line', pts: [[13.5, 28.5], [15.5, 39]], w: 3.6, pivot: [8, 22.5], k: kick },
    { role: 'main', type: 'poly', pts: [[7, 18], [29, 8], [29, 37], [7, 27]], round: 2.4, pivot: [8, 22.5], k: kick },
    { role: 'tint', duo: true, type: 'curve', d: 'M34 17.5C36.3 20.4 36.3 24.6 34 27.5', w: 3.4, k: drawOn(8, 8) },
    { role: 'tint', duo: true, type: 'curve', d: 'M38.5 13C43.2 18.6 43.2 26.4 38.5 32', w: 3.4, k: drawOn(13, 10) },
  ],
  // A feed: the dot pulses and two waves go out from it
  rss: [
    { role: 'main', solid: true, type: 'circle', cx: 11, cy: 37, r: 3.8, k: [[0, {}, 'in'], [6, { s: 0.6 }, 'out'], [14, { s: 1.25 }, 'inOut'], [22, {}]] },
    { role: 'main', type: 'curve', d: 'M8 22.5C17.7 22.5 25.5 30.3 25.5 40', w: 3.6, glass: { rod: 5.8 }, k: drawOn(8, 10) },
    { role: 'main', type: 'curve', d: 'M8 9.5C24.8 9.5 38.5 23.2 38.5 40', w: 3.6, k: drawOn(14, 12) },
  ],
  // The arrow jabs back the way the message came
  reply: [
    { role: 'main', type: 'curve', d: 'M8.5 22H26C33.7 22 40 28.3 40 36V38.5', w: 3.6, k: jab },
    { role: 'main', overlap: true, type: 'line', pts: [[20, 10.5], [8, 22], [20, 33.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[23, 8], [4.5, 22], [23, 36], [18, 22]], round: 2.6 }] }, k: jab },
  ],
  // The arrow jabs on to the next person
  forward: [
    { role: 'main', type: 'curve', d: 'M39.5 22H22C14.3 22 8 28.3 8 36V38.5', w: 3.6, k: aim(jab, 180) },
    { role: 'main', overlap: true, type: 'line', pts: [[28, 10.5], [40, 22], [28, 33.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[25, 8], [43.5, 22], [25, 36], [30, 22]], round: 2.6 }] }, k: aim(jab, 180) },
  ],
  // A party popper: it recoils, and the confetti bursts out
  party: [
    { role: 'main', type: 'poly', pts: [[6.5, 41.5], [14, 19], [29, 34]], round: 2.4, pivot: [6.5, 41.5], k: [[0, {}, 'in'], [6, { s: 0.88, r: -5 }, 'in'], [11, { s: 1.1, r: 4 }, 'out'], [22, {}]] },
    { role: 'main', type: 'curve', d: 'M25.5 21C25.5 17 29 16 28.5 12', w: 3, k: drawOn(9, 10) },
    { role: 'main', type: 'curve', d: 'M32.5 28.5C36 28 37.5 31.5 41.5 30.5', w: 3, k: drawOn(11, 10) },
    { role: 'main', solid: true, type: 'circle', cx: 34.5, cy: 15, r: 2.6, k: burst(34.5, 15, 8) },
    { role: 'main', solid: true, type: 'circle', cx: 40.5, cy: 22.5, r: 2.1, k: burst(40.5, 22.5, 10) },
    { role: 'main', solid: true, type: 'path', d: sparkle(21, 8.5, 4.4), pivot: [21, 8.5], k: burst(21, 8.5, 9) },
    { role: 'main', solid: true, type: 'path', d: sparkle(39.5, 38, 3.4), pivot: [39.5, 38], k: burst(39.5, 38, 12) },
  ],
  // A balloon that lifts and sways on its string
  balloon: [
    { role: 'tint', duo: true, type: 'curve', d: 'M24 37C22 39 26 41 24 43.5', w: 3, pivot: [24, 37], k: float },
    { role: 'main', type: 'path', d: 'M24 4.5C31.5 4.5 37 10.5 37 18C37 25.5 31 32.5 24 32.5S11 25.5 11 18C11 10.5 16.5 4.5 24 4.5Z', pivot: [24, 37], k: float },
    { role: 'main', solid: true, overlap: true, type: 'poly', pts: [[22.4, 32.6], [25.6, 32.6], [24, 35.4]], round: 0.5, soft: 0.3, pivot: [24, 37], k: float },
    { role: 'accent', type: 'curve', d: 'M17 17C17 13.4 19.6 10.5 23 10.5', w: 2.6, pivot: [24, 37], k: float },
  ],
  // A medal that swings on its ribbon
  medal: [
    { role: 'tint', type: 'poly', pts: [[13.5, 4], [34.5, 4], [29, 19], [19, 19]], round: 1.8, pivot: [24, 4], k: pendulum },
    { role: 'main', type: 'circle', cx: 24, cy: 30, r: 12.5, pivot: [24, 4], k: pendulum },
    { role: 'accent', type: 'poly', pts: starPts(24, 30, 5, 6.4, 3), round: 0.9, pivot: [24, 4], k: pendulum },
  ],
  // An ID card: the photo lands and the details are written in
  'id-card': [
    { role: 'main', type: 'rect', x: 4, y: 10, w: 40, h: 28, r: 5.5, k: [[0, {}, 'in'], [6, { s: [0.9, 1.03] }, 'out'], [16, { s: [1.03, 0.99] }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'circle', cx: 15, cy: 21, r: 4, k: dayPop(8) },
    { role: 'accent', type: 'curve', d: 'M9.5 31.5C10 28.4 12.2 27 15 27S20 28.4 20.5 31.5', w: 2.6, k: drawOn(12, 8) },
    { role: 'accent', type: 'line', pts: [[26.5, 20], [38, 20]], w: 2.6, k: drawOn(14, 8) },
    { role: 'accent', type: 'line', pts: [[26.5, 27], [34, 27]], w: 2.6, k: drawOn(18, 8) },
  ],
  // Two quote marks that hop, one after the other
  quote: [
    { role: 'main', type: 'path', d: 'M8 13.5H20.5V25.5C20.5 31.2 17 34.8 11.5 35.5V30.8C14 30 15.5 28.3 15.5 25.5H8Z', pivot: [14, 35.5], k: quoteHop(0) },
    { role: 'main', type: 'path', d: 'M27 13.5H39.5V25.5C39.5 31.2 36 34.8 30.5 35.5V30.8C33 30 34.5 28.3 34.5 25.5H27Z', pivot: [33, 35.5], k: quoteHop(5) },
  ],
  // A pushpin lifted and pressed into the board
  pin: [
    { role: 'main', overlap: true, type: 'line', pts: [[24, 27], [24, 43]], w: 3.6, rot: 25, pivot: [24, 43], k: pushIn },
    { role: 'main', type: 'path', d: 'M17 5H31L29.5 17.5C33.5 19.5 36 23 36 27H12C12 23 14.5 19.5 18.5 17.5Z', rot: 25, pivot: [24, 43], k: pushIn },
  ],
  // A sticky note: two lines are written and the corner peels up
  note: [
    { role: 'main', type: 'path', d: 'M9.5 6H38.5C40.4 6 42 7.6 42 9.5V29L29 42H9.5C7.6 42 6 40.4 6 38.5V9.5C6 7.6 7.6 6 9.5 6Z', k: pageNudge },
    { role: 'accent', type: 'line', pts: [[13, 15.5], [35, 15.5]], w: 2.6, k: drawOn(6, 10) },
    { role: 'accent', type: 'line', pts: [[13, 22.5], [28, 22.5]], w: 2.6, k: drawOn(11, 8) },
    { role: 'accent', type: 'curve', d: 'M40.5 29.5H33C30.8 29.5 29 31.3 29 33.5V40.5', w: 2.6, k: drawOn(17, 10) },
  ],
  // A newspaper: the picture lands and the columns are set, line by line
  news: [
    { role: 'main', type: 'rect', x: 5, y: 7, w: 38, h: 34, r: 5.5, k: pageNudge },
    { role: 'accent', type: 'rect', x: 10.5, y: 13, w: 11, h: 10, r: 2.2, k: dayPop(4) },
    { role: 'accent', type: 'line', pts: [[26, 14.5], [37.5, 14.5]], w: 2.6, k: drawOn(8, 8) },
    { role: 'accent', type: 'line', pts: [[26, 21.5], [37.5, 21.5]], w: 2.6, k: drawOn(11, 8) },
    { role: 'accent', type: 'line', pts: [[10.5, 29], [37.5, 29]], w: 2.6, k: drawOn(14, 10) },
    { role: 'accent', type: 'line', pts: [[10.5, 35], [30, 35]], w: 2.6, k: drawOn(18, 8) },
  ],
  // An open book whose pages lift and fall, left then right
  book: [
    { role: 'main', type: 'path', d: 'M4.5 10C10.5 8.2 18 8.8 23 12.5V40.5C18 37 10.5 36.4 4.5 38.2Z', pivot: [24, 26], k: [[0, {}, 'in'], [8, { s: [0.78, 1.03] }, 'out'], [20, { s: [1.04, 0.99] }, 'inOut'], [30, {}]] },
    { role: 'tint', type: 'path', d: 'M43.5 10C37.5 8.2 30 8.8 25 12.5V40.5C30 37 37.5 36.4 43.5 38.2Z', pivot: [24, 26], k: [[5, {}, 'in'], [13, { s: [0.78, 1.03] }, 'out'], [25, { s: [1.04, 0.99] }, 'inOut'], [35, {}]] },
  ],
  // ---------- editing and moving things ----------
  // The arrow winds back the way it came
  undo: [
    { role: 'main', type: 'curve', d: 'M12 16H28.5C34.3 16 39 20.7 39 26.5S34.3 37 28.5 37H16', w: 3.6, cx: 24, cy: 26, k: windBack },
    { role: 'main', overlap: true, type: 'line', pts: [[19, 8.5], [11, 16], [19, 23.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[21.5, 6], [7.5, 16], [21.5, 26], [17.5, 16]], round: 2.4 }] }, cx: 24, cy: 26, k: windBack },
  ],
  // ...and winds on again
  redo: [
    { role: 'main', type: 'curve', d: 'M36 16H19.5C13.7 16 9 20.7 9 26.5S13.7 37 19.5 37H32', w: 3.6, cx: 24, cy: 26, k: windOn },
    { role: 'main', overlap: true, type: 'line', pts: [[29, 8.5], [37, 16], [29, 23.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[26.5, 6], [40.5, 16], [26.5, 26], [30.5, 16]], round: 2.4 }] }, cx: 24, cy: 26, k: windOn },
  ],
  // A disk pushed into its drive; the shutter slides across
  save: [
    { role: 'main', type: 'path', d: 'M11.5 6H31L42 17V36.5C42 39.5 39.5 42 36.5 42H11.5C8.5 42 6 39.5 6 36.5V11.5C6 8.5 8.5 6 11.5 6Z', k: [[0, {}, 'in'], [8, { dy: 3 }, 'out'], [14, { dy: -1 }, 'inOut'], [22, {}]] },
    { role: 'accent', type: 'rect', x: 14, y: 10, w: 13, h: 8, r: 2, k: [[0, {}, 'in'], [8, { dy: 3 }, 'out'], [14, { dy: -1, dx: 3 }, 'inOut'], [26, { dx: 3 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'rect', x: 13.5, y: 26.5, w: 21, h: 11.5, r: 2.5, k: [[0, {}, 'in'], [8, { dy: 3 }, 'out'], [14, { dy: -1 }, 'inOut'], [22, {}]] },
  ],
  // The two corners of a crop frame close in on the picture
  crop: [
    { role: 'main', type: 'curve', d: 'M13 4V30.5C13 33 15 35 17.5 35H44', w: 3.6, glass: { parts: [{ type: 'poly', pts: [[9.6, 4], [16.4, 4], [16.4, 31.6], [44, 31.6], [44, 38.4], [9.6, 38.4]], round: 2.4 }] }, k: apart(2.5, -2.5) },
    { role: 'main', type: 'curve', d: 'M4 13H30.5C33 13 35 15 35 17.5V44', w: 3.6, k: apart(-2.5, 2.5) },
  ],
  // The lens swells as it zooms in
  'zoom-in': [
    { role: 'main', type: 'group', parts: LENS, pivot: [21, 21], k: zoom(1.16) },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[15.5, 21], [26.5, 21]], w: 3 }, { type: 'line', pts: [[21, 15.5], [21, 26.5]], w: 3 }], pivot: [21, 21], k: zoom(1.4) },
  ],
  // ...and shrinks as it zooms out
  'zoom-out': [
    { role: 'main', type: 'group', parts: LENS, pivot: [21, 21], k: zoom(0.86) },
    { role: 'accent', type: 'line', pts: [[15.5, 21], [26.5, 21]], w: 3, pivot: [21, 21], k: zoom(0.6) },
  ],
  // Two arrows push out to the corners
  expand: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[28, 8], [40, 8], [40, 20]], w: 3.6 }, { type: 'line', pts: [[40, 8], [27, 21]], w: 3.6 }], glass: { parts: [{ type: 'line', pts: [[36, 12], [27, 21]], w: 4.4 }, { type: 'poly', pts: [[26, 7], [41, 7], [41, 22]], round: 2.6 }] }, k: apart(3, -3) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 40], [8, 40], [8, 28]], w: 3.6 }, { type: 'line', pts: [[8, 40], [21, 27]], w: 3.6 }], k: apart(-3, 3) },
  ],
  // ...and pull in to the middle
  collapse: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[27, 9], [27, 21], [39, 21]], w: 3.6 }, { type: 'line', pts: [[27, 21], [40, 8]], w: 3.6 }], glass: { parts: [{ type: 'line', pts: [[31, 17], [40, 8]], w: 4.4 }, { type: 'poly', pts: [[26, 7], [26, 22], [41, 22]], round: 2.6 }] }, k: apart(-3, 3) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[21, 39], [21, 27], [9, 27]], w: 3.6 }, { type: 'line', pts: [[21, 27], [8, 40]], w: 3.6 }], k: apart(3, -3) },
  ],
  // A padlock whose shackle springs open
  unlock: [
    { role: 'main', type: 'curve', d: 'M15.5 21V13.5C15.5 8.8 19.3 5 24 5C27.6 5 30.7 7.2 31.9 10.4', w: 3.6, pivot: [15.5, 21], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -3.5, r: -14 }, 'inOut'], [26, { dy: -1, r: 3 }, 'inOut'], [34, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 9, y: 20, w: 30, h: 22, r: 6, pivot: [24, 42], k: [[4, {}, 'in'], [8, { s: [1.03, 0.96] }, 'out'], [18, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 24, cy: 29, r: 2.7 }, { type: 'line', pts: [[24, 30.5], [24, 35]], w: 2.6 }], cx: 24, cy: 31, k: [[10, {}, 'in'], [16, { r: 30 }, 'out'], [28, {}]] },
  ],
  // One arrow goes up as the other goes down
  sort: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[15, 40], [15, 9]], w: 3.6 }, { type: 'line', pts: [[8, 16], [15, 8.5], [22, 16]], w: 3.6 }], glass: { parts: [{ type: 'line', pts: [[15, 40], [15, 16]], w: 4.4 }, { type: 'poly', pts: [[6, 18], [15, 6.5], [24, 18]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -4.5 }, 'inOut'], [26, { dy: 0.8 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[33, 8], [33, 39]], w: 3.6 }, { type: 'line', pts: [[26, 32], [33, 39.5], [40, 32]], w: 3.6 }], k: [[2, {}, 'in'], [8, { dy: -2 }, 'out'], [18, { dy: 4.5 }, 'inOut'], [28, { dy: -0.8 }, 'inOut'], [36, {}]] },
  ],
  // Two arrows pass each other
  swap: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[8, 16], [39, 16]], w: 3.6 }, { type: 'line', pts: [[32, 9], [39.5, 16], [32, 23]], w: 3.6 }], glass: { parts: [{ type: 'line', pts: [[8, 16], [32, 16]], w: 4.4 }, { type: 'poly', pts: [[30, 7], [41.5, 16], [30, 25]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dx: -2 }, 'out'], [16, { dx: 5 }, 'inOut'], [26, { dx: -0.8 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[40, 32], [9, 32]], w: 3.6 }, { type: 'line', pts: [[16, 25], [8.5, 32], [16, 39]], w: 3.6 }], k: [[2, {}, 'in'], [8, { dx: 2 }, 'out'], [18, { dx: -5 }, 'inOut'], [28, { dx: 0.8 }, 'inOut'], [36, {}]] },
  ],
  // The four-way arrow is dragged round in a small circle
  move: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 6], [24, 42]], w: 3.6 }, { type: 'line', pts: [[6, 24], [42, 24]], w: 3.6 }], glass: { solid: true }, cx: 24, cy: 24, k: [[0, {}, 'inOut'], [10, { dx: -3, dy: -3 }, 'inOut'], [20, { dx: 3, dy: -3 }, 'inOut'], [30, { dx: 3, dy: 3 }, 'inOut'], [40, { dx: -1, dy: 1 }, 'inOut'], [48, {}]] },
    { role: 'main', overlap: true, type: 'group', parts: [
      { type: 'line', pts: [[18.5, 11.5], [24, 6], [29.5, 11.5]], w: 3.6 }, { type: 'line', pts: [[18.5, 36.5], [24, 42], [29.5, 36.5]], w: 3.6 },
      { type: 'line', pts: [[11.5, 18.5], [6, 24], [11.5, 29.5]], w: 3.6 }, { type: 'line', pts: [[36.5, 18.5], [42, 24], [36.5, 29.5]], w: 3.6 },
    ], glass: { parts: ([[[18.5, 11.5], [24, 6], [29.5, 11.5]], [[18.5, 36.5], [24, 42], [29.5, 36.5]], [[11.5, 18.5], [6, 24], [11.5, 29.5]], [[36.5, 18.5], [42, 24], [36.5, 29.5]]] as Pt[][]).map((q) => band(q, 5.6)) }, cx: 24, cy: 24, k: [[0, {}, 'inOut'], [10, { dx: -3, dy: -3 }, 'inOut'], [20, { dx: 3, dy: -3 }, 'inOut'], [30, { dx: 3, dy: 3 }, 'inOut'], [40, { dx: -1, dy: 1 }, 'inOut'], [48, {}]] },
  ],
  // Scissors that snip twice
  scissors: [
    { role: 'main', type: 'group', parts: [{ type: 'circle', cx: 11, cy: 13, r: 5.6 }, { type: 'line', pts: [[15.5, 16.2], [41, 33.5]], w: 3.6 }], pivot: [24, 22], k: snip(1) },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'circle', cx: 11, cy: 35, r: 5.6 }, { type: 'line', pts: [[15.5, 31.8], [41, 14.5]], w: 3.6 }], pivot: [24, 26], k: snip(-1) },
    { role: 'accent', type: 'circle', cx: 11, cy: 13, r: 2.2, outline: [], pivot: [24, 22], k: snip(1) },
    { role: 'accent', type: 'circle', cx: 11, cy: 35, r: 2.2, outline: [], pivot: [24, 26], k: snip(-1) },
  ],
  // An eraser rubs out most of a line, and the line comes back
  eraser: [
    { role: 'main', type: 'line', pts: [[14, 42], [42, 42]], w: 3.4, glass: { solid: true }, k: [[0, { d: 1 }, 'linear'], [26, { d: 0.25 }], [40, { d: 0.25 }, 'inOut'], [52, { d: 1 }]] },
    { role: 'main', type: 'rect', x: 8, y: 14.5, w: 32, h: 16, r: 4.5, rot: -38, pivot: [24, 22.5], k: rub },
    { role: 'accent', type: 'line', pts: [[19, 16], [19, 29]], w: 2.6, rot: -38, pivot: [24, 22.5], k: rub },
  ],
  // A palette that tips as each colour is dabbed
  palette: [
    { role: 'main', type: 'path', d: 'M24 5C13.5 5 5 13 5 23.5C5 34 13.5 42 24 42C26.5 42 28 40.3 28 38.3C28 37.3 27.6 36.4 27 35.7C26.4 35 26 34.2 26 33.2C26 31.2 27.6 29.5 29.7 29.5H34C39 29.5 43 25.5 43 20.5C43 12 34.5 5 24 5Z', cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -6 }, 'out'], [22, { r: 5 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 13.5, cy: 23, r: 2.7, k: dayPop(6) },
    { role: 'accent', type: 'circle', cx: 18.5, cy: 14, r: 2.7, k: dayPop(10) },
    { role: 'accent', type: 'circle', cx: 28.5, cy: 12, r: 2.7, k: dayPop(14) },
    { role: 'accent', type: 'circle', cx: 35.5, cy: 19, r: 2.7, k: dayPop(18) },
  ],
  // A brush that lays down one stroke of paint
  brush: [
    { role: 'tint', duo: true, type: 'curve', d: 'M5 44C13 45.5 22 42 33 44', w: 3.4, k: drawOn(10, 16) },
    { role: 'main', type: 'line', pts: [[25.5, 21.5], [41, 6]], w: 4.2, pivot: [8, 40], k: stroke },
    { role: 'main', overlap: true, type: 'path', d: 'M20.5 20.5L27.5 27.5C27.5 27.5 26 35.5 19 38.5C13.5 40.8 6.5 40 6.5 40C6.5 40 10 37 10.5 32.5C11.2 26 20.5 20.5 20.5 20.5Z', pivot: [8, 40], k: stroke },
  ],
  // A letter typed: the stem, the bar, the foot
  text: [
    { role: 'main', type: 'line', pts: [[24, 10], [24, 39]], w: 3.8, glass: { parts: [{ type: 'rect', x: 20.5, y: 8, w: 7, h: 33, r: 3.2 }] }, k: drawOn(4, 12) },
    { role: 'main', overlap: true, type: 'line', pts: [[9, 10], [39, 10]], w: 3.8, k: drawOn(12, 10) },
    { role: 'main', overlap: true, type: 'line', pts: [[18, 39], [30, 39]], w: 3.8, k: drawOn(20, 6) },
  ],
  // Four lines pushed over to the left edge
  'align-left': [
    { role: 'main', type: 'line', pts: [[7, 10], [41, 10]], w: 3.6, glass: { parts: [{ type: 'rect', x: 4.6, y: 7.2, w: 38.8, h: 5.6, r: 2.8 }] }, k: alignIn(0) },
    { role: 'main', type: 'line', pts: [[7, 19.3], [28, 19.3]], w: 3.6, k: alignIn(1) },
    { role: 'main', type: 'line', pts: [[7, 28.7], [36, 28.7]], w: 3.6, glass: { parts: [{ type: 'rect', x: 4.6, y: 25.9, w: 33.8, h: 5.6, r: 2.8 }] }, k: alignIn(2) },
    { role: 'main', type: 'line', pts: [[7, 38], [22, 38]], w: 3.6, k: alignIn(3) },
  ],
  // The arrow steps in through the door
  'log-in': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[6, 24], [27, 24]], w: 3.6 }, { type: 'line', pts: [[19.5, 16], [27.5, 24], [19.5, 32]], w: 3.6 }], k: stepIn },
    { role: 'main', duo: true, type: 'curve', d: 'M27 7H35.5C38.5 7 41 9.5 41 12.5V35.5C41 38.5 38.5 41 35.5 41H27', w: 3.6, glass: { solid: false, parts: [{ type: 'rect', x: 22.5, y: 5.2, w: 20.3, h: 37.6, r: 6.5 }] } },
  ],
  // The arrow leaves through the door and comes back to it
  'log-out': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 24], [41, 24]], w: 3.6 }, { type: 'line', pts: [[33.5, 16], [41.5, 24], [33.5, 32]], w: 3.6 }], k: stepOut },
    { role: 'main', duo: true, type: 'curve', d: 'M21 7H12.5C9.5 7 7 9.5 7 12.5V35.5C7 38.5 9.5 41 12.5 41H21', w: 3.6, glass: { solid: false, parts: [{ type: 'rect', x: 5.2, y: 5.2, w: 20.3, h: 37.6, r: 6.5 }] } },
  ],
  // ---------- health, sport, places and devices ----------
  // A heart monitor: the pulse runs across the screen
  activity: [
    { role: 'main', type: 'rect', x: 5, y: 9, w: 38, h: 30, r: 6.5, k: [[10, {}, 'out'], [15, { s: 1.04 }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'line', pts: [[10, 24], [16, 24], [19.5, 16], [25, 32], [28.5, 21], [31, 24], [38, 24]], w: 2.8, k: drawOn(4, 20) },
  ],
  // A capsule that tumbles over
  pill: [
    { role: 'main', type: 'rect', x: 6, y: 16, w: 36, h: 16, r: 8, rot: -45, pivot: [24, 24], k: tumble },
    { role: 'accent', type: 'line', pts: [[24, 17.5], [24, 30.5]], w: 2.6, rot: -45, pivot: [24, 24], k: tumble },
  ],
  // A plaster peeled up and pressed back down
  bandage: [
    { role: 'main', type: 'rect', x: 4, y: 16, w: 40, h: 16, r: 6, rot: -45, pivot: [24, 24], k: stick },
    { role: 'accent', type: 'rect', x: 17.5, y: 19, w: 13, h: 10, r: 2.4, rot: -45, pivot: [24, 24], k: stick },
  ],
  // A first-aid case set down; its cross pulses
  medical: [
    { role: 'tint', duo: true, type: 'curve', d: 'M17 13V9.5C17 7.6 18.6 6 20.5 6H27.5C29.4 6 31 7.6 31 9.5V13', w: 3.4, pivot: [24, 41], k: suspension },
    { role: 'main', type: 'rect', x: 5, y: 12, w: 38, h: 29, r: 6.5, pivot: [24, 41], k: suspension },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 19.5], [24, 33.5]], w: 3.6 }, { type: 'line', pts: [[17, 26.5], [31, 26.5]], w: 3.6 }], cx: 24, cy: 26.5, k: [[8, {}, 'in'], [14, { s: 0.7 }, 'out'], [22, { s: 1.25 }, 'inOut'], [32, {}]] },
  ],
  // A graduation cap tossed in the air
  'graduation-cap': [
    { role: 'tint', type: 'path', d: 'M12.5 23V32.5C12.5 36 17.6 39.5 24 39.5S35.5 36 35.5 32.5V23L24 29Z', pivot: [24, 24], k: toss },
    { role: 'main', type: 'poly', pts: [[24, 7.5], [45, 18], [24, 28.5], [3, 18]], round: 1.6, pivot: [24, 24], k: toss },
    { role: 'main', overlap: true, type: 'line', pts: [[41, 20], [41, 31]], w: 3, pivot: [24, 24], k: toss },
  ],
  // A ruler whose marks are ticked off, one after another
  ruler: [
    { role: 'main', type: 'rect', x: 3, y: 17, w: 42, h: 14, r: 3.5, rot: -45, pivot: [24, 24], k: [[0, {}, 'in'], [8, { s: 0.94 }, 'out'], [20, { s: 1.03 }, 'inOut'], [30, {}]] },
    ...[10, 17, 24, 31, 38].map((x, i): Item => ({ role: 'accent', type: 'line', pts: [[x, 18.5], [x, i % 2 ? 22 : 24.5]], w: 2.2, rot: -45, pivot: [24, 24], k: drawOn(5 + 3 * i, 5) })),
  ],
  // A dumbbell curled up and set down
  dumbbell: [
    { role: 'main', type: 'line', pts: [[11, 24], [37, 24]], w: 4, pivot: [24, 24], k: curl },
    { role: 'main', overlap: true, type: 'rect', x: 7, y: 12.5, w: 8, h: 23, r: 3.5, pivot: [24, 24], k: curl },
    { role: 'main', overlap: true, type: 'rect', x: 33, y: 12.5, w: 8, h: 23, r: 3.5, pivot: [24, 24], k: curl },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 2, y: 18, w: 4.6, h: 12, r: 2, pivot: [24, 24], k: curl },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 41.4, y: 18, w: 4.6, h: 12, r: 2, pivot: [24, 24], k: curl },
  ],
  // A ball that bounces twice
  ball: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, pivot: [24, 41.5], k: bounce },
    { role: 'accent', type: 'line', pts: [[24, 10], [24, 38]], w: 2.4, pivot: [24, 41.5], k: bounce },
    { role: 'accent', type: 'line', pts: [[10, 24], [38, 24]], w: 2.4, pivot: [24, 41.5], k: bounce },
    { role: 'accent', type: 'curve', d: 'M14 14.5C18 19 18 29 14 33.5', w: 2.4, pivot: [24, 41.5], k: bounce },
    { role: 'accent', type: 'curve', d: 'M34 14.5C30 19 30 29 34 33.5', w: 2.4, pivot: [24, 41.5], k: bounce },
  ],
  // A bicycle that pops a small wheelie
  bicycle: [
    { role: 'main', type: 'circle', cx: 11.5, cy: 31.5, r: 8.5, pivot: [11.5, 40], k: ride },
    { role: 'main', type: 'circle', cx: 36.5, cy: 31.5, r: 8.5, pivot: [11.5, 40], k: ride },
    { role: 'accent', type: 'circle', cx: 11.5, cy: 31.5, r: 4.6, outline: [], pivot: [11.5, 40], k: ride },
    { role: 'accent', type: 'circle', cx: 36.5, cy: 31.5, r: 4.6, outline: [], pivot: [11.5, 40], k: ride },
    { role: 'main', overlap: true, type: 'group', parts: [
      { type: 'line', pts: [[11.5, 31.5], [19, 16.5], [31.5, 16.5], [36.5, 31.5]], w: 3.2 },
      { type: 'line', pts: [[19, 16.5], [24.5, 31.5], [31.5, 16.5]], w: 3.2 },
      { type: 'line', pts: [[16, 12], [22, 12]], w: 3.2 }, { type: 'line', pts: [[31.5, 16.5], [30, 10.5], [35, 10.5]], w: 3.2 },
    ], pivot: [11.5, 40], k: ride },
  ],
  // An anchor that drops and swings on its chain
  anchor: [
    { role: 'main', type: 'curve', d: 'M7.5 27C7.5 35 14.5 41 24 41S40.5 35 40.5 27', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 26, 15.5, 6.4, 98, 262) }] }, pivot: [24, 5], k: dropSwing },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[24, 13.5], [24, 41]], w: 3.6 }, { type: 'line', pts: [[16.5, 20], [31.5, 20]], w: 3.6 }, { type: 'curve', d: circleD(24, 9.5, 3.9), w: 3.4 }], pivot: [24, 5], k: dropSwing },
  ],
  // A tree that sways
  tree: [
    { role: 'tint', solid: true, type: 'rect', x: 21, y: 29, w: 6, h: 14.5, r: 2.6 },
    { role: 'main', type: 'path', d: 'M24 4.5C29.5 4.5 34 8.5 34.6 13.8C38.3 15.3 41 18.9 41 23.2C41 28.9 36.4 33 30.7 33H17.3C11.6 33 7 28.9 7 23.2C7 18.9 9.7 15.3 13.4 13.8C14 8.5 18.5 4.5 24 4.5Z', pivot: [24, 43], k: leafSway },
    { role: 'accent', type: 'line', pts: [[24, 31.5], [24, 22]], w: 2.6, pivot: [24, 43], k: leafSway },
    { role: 'accent', type: 'line', pts: [[24, 27], [28.5, 22.5]], w: 2.6, pivot: [24, 43], k: leafSway },
  ],
  // The peaks rise as the sun comes up behind them
  mountain: [
    { role: 'main', solid: true, type: 'circle', cx: 37.5, cy: 11, r: 4.2, k: [[0, {}, 'in'], [8, { dy: 5, s: 0.8 }, 'out'], [24, { dy: -1.5, s: 1.12 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'poly', pts: [[3.5, 40.5], [18, 12], [26, 27.5], [31, 20.5], [44.5, 40.5]], round: 2, pivot: [24, 40.5], k: rise2 },
    { role: 'accent', type: 'poly', pts: [[18, 14.5], [22, 22.5], [18.5, 20.5], [15, 22.5]], round: 0.8, pivot: [24, 40.5], k: rise2 },
  ],
  // A bed that gives as someone lands on it; the pillow puffs
  bed: [
    { role: 'main', type: 'line', pts: [[6, 9.5], [6, 40.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[42, 30], [42, 40.5]], w: 3.6 },
    { role: 'tint', type: 'rect', x: 10.5, y: 16.5, w: 13, h: 8, r: 3.2, pivot: [17, 24.5], k: [[2, {}, 'in'], [10, { dy: 1.5, s: [1.1, 0.75] }, 'out'], [22, { dy: -1, s: [0.97, 1.08] }, 'inOut'], [32, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 24, w: 36, h: 10.5, r: 3.6, pivot: [24, 34.5], k: [[0, {}, 'in'], [8, { s: [1.02, 0.86] }, 'out'], [18, { s: [0.99, 1.05] }, 'inOut'], [28, {}]] },
  ],
  // A door that swings open and shut
  door: [
    { role: 'main', type: 'line', pts: [[5, 43], [43, 43]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 11.5, y: 5, w: 25, h: 38, r: 4, pivot: [11.5, 24], k: swingOpen },
    { role: 'accent', type: 'circle', cx: 30.5, cy: 25.5, r: 2.3, pivot: [11.5, 24], k: swingOpen },
  ],
  // A monitor that flickers on and shows its first lines
  monitor: [
    { role: 'main', type: 'line', pts: [[24, 34], [24, 41]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[15.5, 41.5], [32.5, 41.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 6.5, w: 40, h: 28, r: 5.5, k: [[0, {}, 'linear'], [3, { o: 0.5 }, 'linear'], [6, {}, 'linear'], [8, { o: 0.6 }, 'linear'], [11, {}]] },
    { role: 'accent', type: 'line', pts: [[11, 15.5], [26, 15.5]], w: 2.6, k: drawOn(10, 8) },
    { role: 'accent', type: 'line', pts: [[11, 22.5], [20, 22.5]], w: 2.6, k: drawOn(15, 6) },
  ],
  // A controller steered left and right
  gamepad: [
    { role: 'main', type: 'path', d: 'M14 13H34C39.5 13 44 17.5 44 23V29C44 33 41 36 37.5 36C35.5 36 34 35 33 33.5L31.5 31H16.5L15 33.5C14 35 12.5 36 10.5 36C7 36 4 33 4 29V23C4 17.5 8.5 13 14 13Z', pivot: [24, 24], k: steer },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[14.5, 18.5], [14.5, 26.5]], w: 2.6 }, { type: 'line', pts: [[10.5, 22.5], [18.5, 22.5]], w: 2.6 }], pivot: [24, 24], k: steer },
    { role: 'accent', type: 'circle', cx: 30.5, cy: 20, r: 2, pivot: [24, 24], k: steer },
    { role: 'accent', type: 'circle', cx: 35.5, cy: 25, r: 2, pivot: [24, 24], k: steer },
  ],
  // Four keys are pressed, then the space bar
  keyboard: [
    { role: 'main', type: 'rect', x: 3, y: 11.5, w: 42, h: 25, r: 5.5, pivot: [24, 36.5], k: [[4, {}, 'in'], [8, { s: [1.01, 0.96] }, 'out'], [18, {}]] },
    ...[11, 19.7, 28.3, 37].map((x, i): Item => ({ role: 'accent', type: 'circle', cx: x, cy: 19.5, r: 2, k: dayPop(4 + 3 * i) })),
    { role: 'accent', type: 'line', pts: [[14, 28.5], [34, 28.5]], w: 2.8, cx: 24, cy: 28.5, k: [[16, {}, 'in'], [21, { s: [0.7, 1] }, 'back'], [32, {}]] },
  ],
  // A mouse that glides while its wheel scrolls
  mouse: [
    { role: 'main', type: 'rect', x: 13, y: 5, w: 22, h: 38, r: 11, pivot: [24, 43], k: glide },
    { role: 'accent', type: 'line', pts: [[24, 12], [24, 19.5]], w: 3, pivot: [24, 43], k: [[0, {}, 'in'], [8, { dx: -3.5, r: -6, dy: 2 }, 'out'], [14, { dx: -1, dy: -1.5 }, 'inOut'], [20, { dx: 3.5, r: 6, dy: 2 }, 'inOut'], [26, { dx: 2, dy: -1.5 }, 'inOut'], [34, {}]] },
  ],
  // A watch that buzzes on the wrist, twice
  watch: [
    { role: 'tint', type: 'rect', x: 16.5, y: 2.5, w: 15, h: 10, r: 3, pivot: [24, 24], k: buzz },
    { role: 'tint', type: 'rect', x: 16.5, y: 35.5, w: 15, h: 10, r: 3, pivot: [24, 24], k: buzz },
    { role: 'main', type: 'rect', x: 10, y: 10, w: 28, h: 28, r: 8.5, pivot: [24, 24], k: buzz },
    { role: 'accent', type: 'line', pts: [[24, 17], [24, 24], [29, 27]], w: 2.6, pivot: [24, 24], k: buzz },
  ],
  // A radio: the aerial wags, the speaker thumps and the dial is tuned
  radio: [
    { role: 'main', type: 'line', pts: [[14, 16], [31, 5]], w: 3.4, pivot: [14, 16], k: [[0, {}, 'in'], [6, { r: 8 }, 'out'], [14, { r: -10 }, 'inOut'], [22, { r: 5 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 15.5, w: 38, h: 26, r: 6 },
    { role: 'accent', hole: true, type: 'circle', cx: 16.5, cy: 28.5, r: 5.6, k: [[4, {}, 'in'], [8, { s: 1.15 }, 'out'], [12, { s: 0.94 }, 'inOut'], [16, { s: 1.1 }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'line', pts: [[27.5, 24.5], [37, 24.5]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[27.5, 31.5], [33, 31.5]], w: 2.6, k: [[6, {}, 'inOut'], [16, { dx: 3.5 }, 'inOut'], [28, {}]] },
  ],
  // Glasses lifted and put on
  glasses: [
    { role: 'main', type: 'line', pts: [[5.5, 25], [8, 13.5]], w: 3.2, pivot: [24, 26], k: putOn },
    { role: 'main', type: 'line', pts: [[42.5, 25], [40, 13.5]], w: 3.2, pivot: [24, 26], k: putOn },
    { role: 'main', overlap: true, type: 'circle', cx: 13.5, cy: 27.5, r: 8.5, pivot: [24, 26], k: putOn },
    { role: 'main', overlap: true, type: 'circle', cx: 34.5, cy: 27.5, r: 8.5, pivot: [24, 26], k: putOn },
    { role: 'main', overlap: true, type: 'curve', d: 'M21 24.5C22.8 22.7 25.2 22.7 27 24.5', w: 3.2, pivot: [24, 26], k: putOn },
  ],
  // ---------- screens, connections and states ----------
  // A page layout: the header is ruled across, then the side panel down
  layout: [
    { role: 'main', type: 'rect', x: 5, y: 6, w: 38, h: 36, r: 6.5, k: press },
    { role: 'accent', type: 'line', pts: [[10, 17], [38, 17]], w: 2.6, k: drawOn(4, 10) },
    { role: 'accent', type: 'line', pts: [[18.5, 17], [18.5, 37]], w: 2.6, k: drawOn(10, 10) },
  ],
  // The side panel slides shut and open again
  sidebar: [
    { role: 'main', type: 'rect', x: 5, y: 6, w: 38, h: 36, r: 6.5 },
    { role: 'accent', type: 'rect', x: 10, y: 11, w: 9.5, h: 26, r: 2.6, outline: [{ type: 'line', pts: [[19, 10], [19, 38]], w: 2.6 }], pivot: [10, 24], k: [[0, {}, 'in'], [8, { s: [0.25, 1] }, 'out'], [20, { s: [1.08, 1] }, 'inOut'], [30, {}]] },
  ],
  // Three columns of a board: each one takes a card in turn
  kanban: [
    { role: 'main', type: 'rect', x: 5, y: 6, w: 10.5, h: 36, r: 3.6, pivot: [10.25, 6], k: colDip(2) },
    { role: 'main', type: 'rect', x: 18.75, y: 6, w: 10.5, h: 23, r: 3.6, glass: { solid: true }, pivot: [24, 6], k: colDip(7) },
    { role: 'main', type: 'rect', x: 32.5, y: 6, w: 10.5, h: 30, r: 3.6, pivot: [37.75, 6], k: colDip(12) },
  ],
  // A browser window: the page loads in, line by line
  browser: [
    { role: 'main', type: 'rect', x: 4, y: 7, w: 40, h: 34, r: 6.5 },
    { role: 'accent', type: 'line', pts: [[9, 16.5], [39, 16.5]], w: 2.6, k: drawOn(4, 12) },
    { role: 'accent', type: 'line', pts: [[10.5, 24.5], [30, 24.5]], w: 2.6, k: drawOn(12, 10) },
    { role: 'accent', type: 'line', pts: [[10.5, 31.5], [23, 31.5]], w: 2.6, k: drawOn(17, 8) },
  ],
  // A fingerprint read ridge by ridge, from the middle out
  fingerprint: [
    { role: 'main', type: 'curve', d: 'M12 38.5C10.5 34.5 10 30 10 25.5C10 17.5 16.3 11 24 11S38 17.5 38 25.5C38 28.5 37.8 31.5 37.2 34.5', w: 3.4, glass: { parts: [{ type: 'circle', cx: 24, cy: 26, r: 19.5 }] }, k: [[0, {}, 'in'], [6, { s: 0.95 }, 'out'], [18, { s: 1.03 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'curve', d: 'M17 40C15.8 35.5 15.5 30.5 15.5 25.5C15.5 20.5 19.3 16.5 24 16.5S32.5 20.5 32.5 25.5C32.5 30.5 32 35.5 30.5 40', w: 3.4, glass: { detail: true, parts: [{ type: 'curve', d: 'M12 38.5C10.5 34.5 10 30 10 25.5C10 17.5 16.3 11 24 11S38 17.5 38 25.5C38 28.5 37.8 31.5 37.2 34.5', w: 3.4 }, { type: 'curve', d: 'M17 40C15.8 35.5 15.5 30.5 15.5 25.5C15.5 20.5 19.3 16.5 24 16.5S32.5 20.5 32.5 25.5C32.5 30.5 32 35.5 30.5 40', w: 3.4 }] }, k: drawOn(8, 12) },
    { role: 'main', type: 'curve', d: 'M24 22V26C24 31 23.5 36 22.5 41', w: 3.4, glass: { detail: true }, k: drawOn(4, 10) },
  ],
  // The scan line runs up and down inside the frame
  scan: [
    { role: 'main', type: 'line', pts: [[11, 24], [37, 24]], w: 3.4, k: [[0, {}, 'inOut'], [12, { dy: -9 }, 'inOut'], [30, { dy: 9 }, 'inOut'], [42, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'curve', d: 'M6 15V11C6 8.2 8.2 6 11 6H15', w: 3.6 }, { type: 'curve', d: 'M33 6H37C39.8 6 42 8.2 42 11V15', w: 3.6 },
      { type: 'curve', d: 'M42 33V37C42 39.8 39.8 42 37 42H33', w: 3.6 }, { type: 'curve', d: 'M15 42H11C8.2 42 6 39.8 6 37V33', w: 3.6 },
    ], glass: { parts: ['M6 15V11C6 8.2 8.2 6 11 6H15', 'M33 6H37C39.8 6 42 8.2 42 11V15', 'M42 33V37C42 39.8 39.8 42 37 42H33', 'M15 42H11C8.2 42 6 39.8 6 37V33'].map((d) => band(d, 5.8)) }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: 0.94 }, 'out'], [20, { s: 1.03 }, 'inOut'], [30, {}]] },
  ],
  // The bars of a barcode flash as they are read, left to right
  barcode: [
    ...([[6, 3.6], [12.5, 2.2], [17.5, 4.6], [25, 2.2], [30, 3.6], [36, 2.2], [40.5, 3.6]] as Pt[]).map(([x, w], i): Item => ({ role: 'main', solid: i % 2 === 1, type: 'rect', x, y: 9, w, h: 30, r: 1, k: [[2 * i, {}, 'linear'], [2 * i + 3, { o: 0.25 }, 'linear'], [2 * i + 8, {}]] })),
  ],
  // A card held to the reader: three waves go out
  contactless: [
    { role: 'main', type: 'curve', d: 'M16.5 17C19.3 21.2 19.3 26.8 16.5 31', w: 3.6, glass: { parts: [band('M16.5 17C19.3 21.2 19.3 26.8 16.5 31', 5.6)] }, k: drawOn(4, 8) },
    { role: 'main', type: 'curve', d: 'M23.5 12.5C28.2 19.2 28.2 28.8 23.5 35.5', w: 3.6, k: drawOn(9, 10) },
    { role: 'main', type: 'curve', d: 'M30.5 8C37.3 17.5 37.3 30.5 30.5 40', w: 3.6, glass: { parts: [band('M30.5 8C37.3 17.5 37.3 30.5 30.5 40', 5.6)] }, k: drawOn(14, 12) },
  ],
  // The rune is drawn on its badge
  bluetooth: [
    { role: 'main', type: 'rect', x: 10, y: 3.5, w: 28, h: 41, r: 14, k: press },
    { role: 'accent', type: 'line', pts: [[18, 17.5], [30, 30], [24, 36], [24, 12], [30, 18], [18, 30.5]], w: 2.8, k: drawOn(6, 18) },
  ],
  // Four bars of signal come up, one after another
  signal: [
    { role: 'main', type: 'rect', x: 5, y: 31, w: 7, h: 11, r: 2.6, origin: 'bottom', k: barGrow(2) },
    { role: 'main', type: 'rect', x: 15.5, y: 24, w: 7, h: 18, r: 2.6, origin: 'bottom', k: barGrow(5) },
    { role: 'main', type: 'rect', x: 26, y: 16, w: 7, h: 26, r: 2.6, origin: 'bottom', k: barGrow(8) },
    { role: 'main', type: 'rect', x: 36.5, y: 7, w: 7, h: 35, r: 2.6, origin: 'bottom', glass: { solid: true }, k: barGrow(11) },
  ],
  // Waves go out from the corner of the screen
  cast: [
    { role: 'main', type: 'curve', d: 'M6 15V12.5C6 9.5 8.5 7 11.5 7H36.5C39.5 7 42 9.5 42 12.5V33.5C42 36.5 39.5 39 36.5 39H28', w: 3.6, glass: { parts: [band('M6 15V12.5C6 9.5 8.5 7 11.5 7H36.5C39.5 7 42 9.5 42 12.5V33.5C42 36.5 39.5 39 36.5 39H28', 5.8)] } },
    { role: 'main', solid: true, type: 'circle', cx: 7.6, cy: 37.4, r: 2.5, k: dayPop(2) },
    { role: 'main', type: 'curve', d: 'M6 29C11.5 29 16 33.5 16 39', w: 3.6, k: drawOn(6, 8) },
    { role: 'main', type: 'curve', d: 'M6 21.5C15.7 21.5 23.5 29.3 23.5 39', w: 3.6, k: drawOn(11, 10) },
  ],
  // The power button is pressed and comes on
  power: [
    { role: 'main', type: 'line', pts: [[24, 5.5], [24, 23]], w: 3.8, k: [[0, {}, 'in'], [6, { dy: 2.5 }, 'out'], [16, { dy: -1 }, 'inOut'], [24, {}]] },
    { role: 'main', type: 'curve', d: 'M15 12.5C10.5 15.5 7.5 20.7 7.5 26.5C7.5 35.6 14.9 43 24 43S40.5 35.6 40.5 26.5C40.5 20.7 37.5 15.5 33 12.5', w: 3.8, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 26.5, 16.5, 6.6, 34, 326) }] }, pivot: [24, 26.5], k: [[2, {}, 'in'], [8, { s: 0.93 }, 'out'], [20, { s: 1.06 }, 'inOut'], [30, {}]] },
  ],
  // A bell that barely swings; the stroke crosses it out
  'bell-off': [
    { role: 'main', type: 'curve', d: 'M20 38.5C20.8 40.3 22.3 41.5 24 41.5S27.2 40.3 28 38.5', w: 3.4, pivot: [24, 6], k: muffled },
    { role: 'main', type: 'path', d: 'M24 6C17.5 6 13 11 13 17.5V25.5L9.5 32.5C9 33.6 9.8 35 11 35H37C38.2 35 39 33.6 38.5 32.5L35 25.5V17.5C35 11 30.5 6 24 6Z', pivot: [24, 6], k: muffled },
    { role: 'main', type: 'line', pts: [[8, 6.5], [40, 42]], w: 3.6, glass: { solid: true }, k: drawOn(8, 14) },
  ],
  // A microphone, crossed out
  'mic-off': [
    { role: 'tint', duo: true, type: 'curve', d: 'M10.5 22V23.5C10.5 31 16.5 37 24 37S37.5 31 37.5 23.5V22', w: 3.4 },
    { role: 'tint', duo: true, type: 'line', pts: [[24, 37], [24, 43]], w: 3.4 },
    { role: 'main', type: 'rect', x: 17, y: 4.5, w: 14, h: 25, r: 7, k: [[0, {}, 'in'], [6, { s: [1.06, 0.97] }, 'out'], [14, { s: [0.9, 0.96] }, 'inOut'], [24, {}]] },
    { role: 'main', type: 'line', pts: [[8, 6.5], [40, 42]], w: 3.6, glass: { solid: true }, k: drawOn(8, 14) },
  ],
  // The question mark tilts its head; the dot hops
  help: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'curve', d: 'M18.8 19.2C19.3 16.5 21.4 14.8 24.1 14.8C27 14.8 29.3 16.9 29.3 19.6C29.3 23.3 24.2 23.6 24.2 27.6', w: 3.2, pivot: [24, 28], k: [[0, {}, 'in'], [6, { r: -10 }, 'out'], [16, { r: 14 }, 'inOut'], [26, { r: -4 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'circle', cx: 24.2, cy: 33.2, r: 2.1, k: [[6, {}, 'in'], [12, { dy: 1 }, 'out'], [20, { dy: -3 }, 'inOut'], [28, { dy: 0.4 }, 'inOut'], [34, {}]] },
  ],
  // A warning sign that rocks from side to side
  alert: [
    { role: 'main', type: 'poly', pts: [[24, 6], [43.5, 40], [4.5, 40]], round: 3, pivot: [24, 40], k: wobble },
    { role: 'accent', type: 'line', pts: [[24, 18], [24, 27.5]], w: 3.4, pivot: [24, 40], k: wobble },
    { role: 'accent', type: 'circle', cx: 24, cy: 33.5, r: 2.2, pivot: [24, 40], k: wobble },
  ],
  // The stroke comes down across the circle, and it jolts
  ban: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[14, {}, 'in'], [17, { dx: 1.5, dy: 1.5 }, 'out'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[13.5, 13.5], [34.5, 34.5]], w: 3.4, k: drawOn(4, 12) },
  ],
  // The cross shakes its head
  error: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[18, 18], [30, 30]], w: 3.4 }, { type: 'line', pts: [[30, 18], [18, 30]], w: 3.4 }], k: shake },
  ],
  // The needle swings up the dial, past the mark, and settles
  gauge: [
    { role: 'main', type: 'curve', d: 'M6 34C6 24.1 14.1 16 24 16S42 24.1 42 34', w: 3.8, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 34, 18, 7, -90, 90) }] } },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 34], [32, 23.5]], w: 3.4, glass: { solid: true }, pivot: [24, 34], k: [[0, {}, 'in'], [6, { r: -95 }, 'out'], [22, { r: 18 }, 'inOut'], [32, { r: -6 }, 'inOut'], [40, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 34, r: 3.4 },
  ],
  // A robot that tilts its head and blinks
  robot: [
    { role: 'main', type: 'line', pts: [[24, 15], [24, 8]], w: 3.2, pivot: [24, 15], k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [14, { r: -16 }, 'inOut'], [22, { r: 8 }, 'inOut'], [30, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 6.2, r: 2.7, pivot: [24, 15], k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [14, { r: -16 }, 'inOut'], [22, { r: 8 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 7, y: 14, w: 34, h: 27, r: 7.5, pivot: [24, 41], k: [[0, {}, 'in'], [8, { r: -5 }, 'out'], [18, { r: 5 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 17.5, cy: 25, r: 2.8, pivot: [17.5, 25], k: [[10, {}, 'linear'], [13, { s: [1, 0.15] }, 'linear'], [16, {}]] },
    { role: 'accent', type: 'circle', cx: 30.5, cy: 25, r: 2.8, pivot: [30.5, 25], k: [[10, {}, 'linear'], [13, { s: [1, 0.15] }, 'linear'], [16, {}]] },
    { role: 'accent', type: 'line', pts: [[19, 33], [29, 33]], w: 2.6, cx: 24, cy: 33, k: [[16, {}, 'in'], [22, { s: [0.5, 1] }, 'out'], [30, {}]] },
  ],
  // The loop is drawn round, once, without lifting the pen
  infinity: [
    { role: 'main', type: 'curve', d: 'M24 24C20.5 19.5 17.5 16.5 13.5 16.5C9.4 16.5 6 19.9 6 24S9.4 31.5 13.5 31.5C17.5 31.5 20.5 28.5 24 24', w: 3.8, glass: { parts: [band('M24 24C20.5 19.5 17.5 16.5 13.5 16.5C9.4 16.5 6 19.9 6 24S9.4 31.5 13.5 31.5C17.5 31.5 20.5 28.5 24 24', 6.4)] }, k: drawOn(4, 15) },
    { role: 'main', overlap: true, type: 'curve', d: 'M24 24C27.5 19.5 30.5 16.5 34.5 16.5C38.6 16.5 42 19.9 42 24S38.6 31.5 34.5 31.5C30.5 31.5 27.5 28.5 24 24', w: 3.8, glass: { parts: [band('M24 24C27.5 19.5 30.5 16.5 34.5 16.5C38.6 16.5 42 19.9 42 24S38.6 31.5 34.5 31.5C30.5 31.5 27.5 28.5 24 24', 6.4)] }, k: drawOn(19, 15) },
  ],
  // ---------- money, places and everyday things ----------
  // The line climbs and its arrowhead arrives
  'trending-up': [
    { role: 'main', type: 'line', pts: [[5, 34], [17, 22], [25, 30], [41, 14]], w: 3.6, k: drawOn(4, 16) },
    { role: 'main', overlap: true, type: 'line', pts: [[31.5, 12.5], [42.5, 12.5], [42.5, 23.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[29.5, 10.5], [44.5, 10.5], [44.5, 25.5]], round: 2.4 }] }, k: [[0, {}, 'linear'], [3, { s: 0 }], [18, { s: 0 }, 'out'], [26, { s: 1.2 }, 'inOut'], [34, {}]] },
  ],
  // The line falls and its arrowhead arrives
  'trending-down': [
    { role: 'main', type: 'line', pts: [[5, 14], [17, 26], [25, 18], [41, 34]], w: 3.6, k: drawOn(4, 16) },
    { role: 'main', overlap: true, type: 'line', pts: [[31.5, 35.5], [42.5, 35.5], [42.5, 24.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[29.5, 37.5], [44.5, 37.5], [44.5, 22.5]], round: 2.4 }] }, k: [[0, {}, 'linear'], [3, { s: 0 }], [18, { s: 0 }, 'out'], [26, { s: 1.2 }, 'inOut'], [34, {}]] },
  ],
  // The clock winds back: the ring turns anticlockwise and the hands run backwards
  history: [
    { role: 'main', type: 'curve', d: 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -58, 268) }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 15], [24, 24], [30.5, 28]], w: 3.2, glass: { solid: true }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 20 }, 'out'], [36, { r: -360 }]] },
  ],
  // The two reels of a tape pulse in turn
  voicemail: [
    { role: 'main', type: 'line', pts: [[12.5, 31.5], [35.5, 31.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'circle', cx: 12.5, cy: 24, r: 7.8, k: pulse(4) },
    { role: 'main', overlap: true, type: 'circle', cx: 35.5, cy: 24, r: 7.8, k: pulse(12) },
    { role: 'accent', type: 'circle', cx: 12.5, cy: 24, r: 3.4, outline: [], k: pulse(4) },
    { role: 'accent', type: 'circle', cx: 35.5, cy: 24, r: 3.4, outline: [], k: pulse(12) },
  ],
  // A banknote that flutters
  cash: [
    { role: 'main', type: 'rect', x: 3.5, y: 11, w: 41, h: 26, r: 5.5, pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -5, s: [0.96, 1.04] }, 'out'], [14, { r: 6, dy: -2 }, 'inOut'], [24, { r: -2 }, 'inOut'], [32, {}]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 24, r: 5.8, pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -5, s: [0.96, 1.04] }, 'out'], [14, { r: 6, dy: -2 }, 'inOut'], [24, { r: -2 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 10.5, cy: 24, r: 1.9, pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -5, s: [0.96, 1.04] }, 'out'], [14, { r: 6, dy: -2 }, 'inOut'], [24, { r: -2 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 37.5, cy: 24, r: 1.9, pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -5, s: [0.96, 1.04] }, 'out'], [14, { r: 6, dy: -2 }, 'inOut'], [24, { r: -2 }, 'inOut'], [32, {}]] },
  ],
  // A balance that tips one way, then the other, and levels
  scale: [
    { role: 'main', type: 'line', pts: [[24, 8], [24, 40]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[15, 40.5], [33, 40.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[7.5, 13.5], [40.5, 13.5]], w: 3.6, pivot: [24, 13.5], k: [[0, {}, 'in'], [8, { r: -10 }, 'out'], [20, { r: 8 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]] },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[8.5, 14.5], [8.5, 26.5]], w: 3 }, { type: 'path', d: 'M2.5 26.5H14.5C14.5 30 11.8 32.5 8.5 32.5S2.5 30 2.5 26.5Z' }], k: [[0, {}, 'in'], [8, { dy: 2.8 }, 'out'], [20, { dy: -2.2 }, 'inOut'], [30, { dy: 0.8 }, 'inOut'], [38, {}]] },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[39.5, 14.5], [39.5, 26.5]], w: 3 }, { type: 'path', d: 'M33.5 26.5H45.5C45.5 30 42.8 32.5 39.5 32.5S33.5 30 33.5 26.5Z' }], k: [[0, {}, 'in'], [8, { dy: -2.8 }, 'out'], [20, { dy: 2.2 }, 'inOut'], [30, { dy: -0.8 }, 'inOut'], [38, {}]] },
  ],
  // The figure opens its arms wide
  accessibility: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'circle', cx: 24, cy: 13.6, r: 2.6, k: [[4, {}, 'in'], [10, { dy: 1 }, 'out'], [18, { dy: -2 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[14.5, 19.5], [33.5, 19.5]], w: 2.8, cx: 24, cy: 19.5, k: [[4, {}, 'in'], [10, { s: [0.7, 1] }, 'out'], [18, { s: [1.18, 1] }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[18.5, 35.5], [24, 27], [29.5, 35.5]], w: 2.8 },
    { role: 'accent', type: 'line', pts: [[24, 19.5], [24, 27]], w: 2.8 },
  ],
  // A gem that turns to the light and glints
  gem: [
    { role: 'main', type: 'poly', pts: [[14, 7], [34, 7], [43.5, 19], [24, 42], [4.5, 19]], round: 2, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.8, 1] }, 'out'], [20, { s: [1.05, 1] }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[9, 19], [39, 19]], w: 2.4, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.8, 1] }, 'out'], [20, { s: [1.05, 1] }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[17.5, 10], [24, 19], [30.5, 10]], w: 2.4, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.8, 1] }, 'out'], [20, { s: [1.05, 1] }, 'inOut'], [30, {}]] },
    { role: 'main', solid: true, type: 'path', d: sparkle(40, 8, 4.6), pivot: [40, 8], k: twinkle(12) },
  ],
  // A life ring that turns a quarter and settles
  lifebuoy: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -20 }, 'out'], [26, { r: 98 }, 'inOut'], [36, { r: 90 }]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 24, r: 7.2, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -20 }, 'out'], [26, { r: 98 }, 'inOut'], [36, { r: 90 }]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[12, 12], [18.5, 18.5]], w: 2.8 }, { type: 'line', pts: [[36, 12], [29.5, 18.5]], w: 2.8 }, { type: 'line', pts: [[12, 36], [18.5, 29.5]], w: 2.8 }, { type: 'line', pts: [[36, 36], [29.5, 29.5]], w: 2.8 }], pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -20 }, 'out'], [26, { r: 98 }, 'inOut'], [36, { r: 90 }]] },
  ],
  // A feather that drifts down
  feather: [
    { role: 'main', type: 'line', pts: [[6.5, 41.5], [14.5, 33.5]], w: 3.2, pivot: [8, 41], k: [[0, {}, 'inOut'], [10, { r: -9, dy: -3 }, 'inOut'], [22, { r: 8, dy: 1 }, 'inOut'], [34, { r: -3 }, 'inOut'], [44, {}]] },
    { role: 'main', overlap: true, type: 'path', d: 'M41 7C41 7 27 5.5 17 15.5C9.5 23 10 31.5 13 35C16.5 38 25 38.5 32.5 31C42.5 21 41 7 41 7Z', pivot: [8, 41], k: [[0, {}, 'inOut'], [10, { r: -9, dy: -3 }, 'inOut'], [22, { r: 8, dy: 1 }, 'inOut'], [34, { r: -3 }, 'inOut'], [44, {}]] },
    { role: 'accent', type: 'line', pts: [[16, 32], [29.5, 18.5]], w: 2.4, pivot: [8, 41], k: [[0, {}, 'inOut'], [10, { r: -9, dy: -3 }, 'inOut'], [22, { r: 8, dy: 1 }, 'inOut'], [34, { r: -3 }, 'inOut'], [44, {}]] },
  ],
  // A die rolled over a quarter turn
  dice: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 36, h: 36, r: 8, pivot: [24, 24], k: [[0, {}, 'in'], [6, { dy: 2, r: -8 }, 'out'], [20, { dy: -6, r: 95 }, 'inOut'], [30, { dy: 1, r: 88 }, 'in'], [38, { r: 90 }]] },
    ...([[16, 16], [32, 16], [24, 24], [16, 32], [32, 32]] as Pt[]).map(([cx, cy]): Item => ({ role: 'accent', type: 'circle', cx, cy, r: 2.7, pivot: [24, 24], k: [[0, {}, 'in'], [6, { dy: 2, r: -8 }, 'out'], [20, { dy: -6, r: 95 }, 'inOut'], [30, { dy: 1, r: 88 }, 'in'], [38, { r: 90 }]] })),
  ],
  // The sights close in and the position is found
  locate: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 4], [24, 10.5]], w: 3.6 }, { type: 'line', pts: [[24, 37.5], [24, 44]], w: 3.6 }, { type: 'line', pts: [[4, 24], [10.5, 24]], w: 3.6 }, { type: 'line', pts: [[37.5, 24], [44, 24]], w: 3.6 }], cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: 1.14 }, 'out'], [18, { s: 0.94 }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 24, r: 13, k: [[6, {}, 'in'], [12, { s: 0.92 }, 'out'], [22, { s: 1.05 }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 24, r: 3.6, k: [[10, {}, 'in'], [16, { s: 0.3 }, 'back'], [28, {}]] },
  ],
  // The pointer sets off the way it points and comes back to its place
  navigation: [
    { role: 'main', type: 'poly', pts: [[40.5, 7.5], [26.5, 41], [22, 26], [7, 21.5]], round: 2.4, k: shootOut },
  ],
  // A route drawn from one point to the next
  route: [
    { role: 'main', type: 'curve', d: 'M11 16.5V19.5C11 23.1 13.9 26 17.5 26H30.5C34.1 26 37 28.9 37 32.5', w: 3.6, glass: { solid: true }, k: drawOn(6, 16) },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 11, cy: 11, r: 5, glass: { solid: false }, k: dayPop(2) },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 37, cy: 37, r: 5, glass: { solid: false }, k: [[0, {}, 'linear'], [3, { s: 0 }], [20, { s: 0 }, 'out'], [27, { s: 1.25 }, 'inOut'], [34, {}]] },
  ],
  // A sofa that gives as someone sits down
  sofa: [
    { role: 'main', type: 'line', pts: [[11, 36], [11, 41.5]], w: 3.4 },
    { role: 'main', overlap: true, type: 'line', pts: [[37, 36], [37, 41.5]], w: 3.4 },
    { role: 'tint', type: 'rect', x: 9, y: 11, w: 30, h: 18, r: 6, pivot: [24, 29], k: [[4, {}, 'in'], [12, { s: [1, 0.94], r: -1.5 }, 'out'], [24, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 4.5, y: 23, w: 39, h: 13.5, r: 5.5, pivot: [24, 36.5], k: [[0, {}, 'in'], [8, { s: [1.03, 0.82] }, 'out'], [18, { s: [0.99, 1.06] }, 'inOut'], [28, {}]] },
  ],
  // The chain is pulled and the lamp comes on
  lamp: [
    { role: 'main', type: 'line', pts: [[24, 24], [24, 40.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[15.5, 41], [32.5, 41]], w: 3.6 },
    { role: 'tint', duo: true, type: 'line', pts: [[31, 24], [31, 31]], w: 2.6, k: [[0, {}, 'in'], [8, { dy: 3 }, 'out'], [14, { dy: -1 }, 'inOut'], [22, {}]] },
    { role: 'main', overlap: true, type: 'poly', pts: [[15, 6], [33, 6], [39, 24], [9, 24]], round: 2.4, k: [[8, {}, 'linear'], [10, { o: 0.4 }, 'linear'], [13, {}, 'out'], [20, { s: 1.05 }, 'inOut'], [30, {}]] },
  ],
  // A flower that opens with a turn
  flower: [
    { role: 'tint', duo: true, type: 'line', pts: [[24, 28], [24, 43]], w: 3.6 },
    { role: 'main', overlap: true, type: 'group', parts: [0, 72, 144, 216, 288].map((a) => ({ type: 'circle' as const, cx: +at(24, 19, 9.4, a)[0].toFixed(2), cy: +at(24, 19, 9.4, a)[1].toFixed(2), r: 6.4 })),
      outline: [0, 72, 144, 216, 288].map((a) => ({ type: 'circle' as const, cx: +at(24, 19, 10.4, a)[0].toFixed(2), cy: +at(24, 19, 10.4, a)[1].toFixed(2), r: 5 })), cx: 24, cy: 19, k: [[0, {}, 'in'], [8, { s: 0.6, r: -30 }, 'out'], [22, { s: 1.1, r: 78 }, 'inOut'], [32, { r: 72 }]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 19, r: 4.6, k: [[6, {}, 'in'], [12, { s: 0.6 }, 'back'], [26, {}]] },
  ],
  // A paw pressed down: the pad, then each toe
  paw: [
    { role: 'main', type: 'path', d: 'M24 22C30 22 35.5 27.5 35.5 33.5C35.5 37.5 32.5 40 29 40C27 40 25.8 39 24 39S21 40 19 40C15.5 40 12.5 37.5 12.5 33.5C12.5 27.5 18 22 24 22Z', pivot: [24, 40], k: [[0, {}, 'in'], [6, { s: [1.08, 0.9] }, 'out'], [16, { s: [0.97, 1.04] }, 'inOut'], [26, {}]] },
    { role: 'main', type: 'circle', cx: 10.5, cy: 19.5, r: 4.3, k: dayPop(4) },
    { role: 'main', type: 'circle', cx: 19, cy: 11.5, r: 4.5, k: dayPop(7) },
    { role: 'main', type: 'circle', cx: 29, cy: 11.5, r: 4.5, k: dayPop(10) },
    { role: 'main', type: 'circle', cx: 37.5, cy: 19.5, r: 4.3, k: dayPop(13) },
  ],
  // An apple that rocks as a bite is taken
  apple: [
    { role: 'tint', type: 'path', d: 'M27 9.5C29 6 33 5 36.5 6C35.5 9.5 32 11.5 27 9.5Z', pivot: [24, 41], k: [[0, {}, 'in'], [6, { r: -8 }, 'out'], [12, { r: 5, s: [1.05, 0.95] }, 'in'], [20, { r: -3 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'line', pts: [[24, 14.5], [25.5, 7.5]], w: 3.2, pivot: [24, 41], k: [[0, {}, 'in'], [6, { r: -8 }, 'out'], [12, { r: 5, s: [1.05, 0.95] }, 'in'], [20, { r: -3 }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'path', d: 'M24 14.5C20.5 11.5 14.5 11.8 11 15.5C6.5 20.3 7.5 29.5 12 36C15 40.5 19.5 42.5 24 40.5C28.5 42.5 33 40.5 36 36C40.5 29.5 41.5 20.3 37 15.5C33.5 11.8 27.5 11.5 24 14.5Z', pivot: [24, 41], k: [[0, {}, 'in'], [6, { r: -8 }, 'out'], [12, { r: 5, s: [1.05, 0.95] }, 'in'], [20, { r: -3 }, 'inOut'], [28, {}]] },
  ],
  // A slice of pizza lifted away
  pizza: [
    { role: 'tint', solid: true, type: 'rect', x: 4.5, y: 6.5, w: 39, h: 8, r: 4, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -5, r: -7 }, 'inOut'], [26, { dy: 0.8, r: 2 }, 'in'], [34, {}]] },
    { role: 'main', type: 'poly', pts: [[24, 43], [7, 12.5], [41, 12.5]], round: 3, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -5, r: -7 }, 'inOut'], [26, { dy: 0.8, r: 2 }, 'in'], [34, {}]] },
    { role: 'accent', type: 'circle', cx: 19, cy: 20, r: 2.7, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -5, r: -7 }, 'inOut'], [26, { dy: 0.8, r: 2 }, 'in'], [34, {}]] },
    { role: 'accent', type: 'circle', cx: 29, cy: 21.5, r: 2.7, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -5, r: -7 }, 'inOut'], [26, { dy: 0.8, r: 2 }, 'in'], [34, {}]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 31, r: 2.4, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -5, r: -7 }, 'inOut'], [26, { dy: 0.8, r: 2 }, 'in'], [34, {}]] },
  ],
  // A cake whose candle is blown out, and lights again
  cake: [
    { role: 'main', type: 'line', pts: [[5, 41.5], [43, 41.5]], w: 3.4 },
    { role: 'main', type: 'line', pts: [[24, 11.5], [24, 21]], w: 3.4 },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 7, r: 2.6, pivot: [24, 9.5], k: [[0, {}, 'inOut'], [4, { s: [0.8, 1.25] }, 'inOut'], [8, { s: [1.15, 0.85] }, 'inOut'], [12, { s: [0.6, 1.2], dx: 2 }, 'in'], [16, { s: 0, dx: 3 }], [34, { s: 0 }, 'out'], [44, {}]] },
    { role: 'tint', type: 'rect', x: 8, y: 20, w: 32, h: 9, r: 4.5 },
    { role: 'main', overlap: true, type: 'rect', x: 8, y: 25, w: 32, h: 16.5, r: 4, pivot: [24, 41.5], k: [[0, {}, 'in'], [6, { s: [1.03, 0.95] }, 'out'], [16, {}]] },
  ],
  // ---------- arrows and navigation, second set ----------
  // The four diagonals: the same arrow as the straight ones, shot off the way it points
  'arrow-up-right': arrowTo(-45),
  'arrow-up-left': arrowTo(-135),
  'arrow-down-right': arrowTo(45),
  'arrow-down-left': arrowTo(135),
  // Double chevrons: the front one nudges, the back one follows
  'chevrons-right': chevronsTo(0),
  'chevrons-left': chevronsTo(180),
  'chevrons-up': chevronsTo(-90),
  'chevrons-down': chevronsTo(90),
  // A select's two chevrons spring apart and close again
  'chevrons-up-down': [
    { role: 'main', type: 'line', pts: [[15, 19], [24, 10], [33, 19]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[12.5, 21.5], [24, 7.5], [35.5, 21.5], [24, 16.5]], round: 2.4 }] }, k: apart(0, -3.5) },
    { role: 'main', type: 'line', pts: [[15, 29], [24, 38], [33, 29]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[12.5, 26.5], [24, 40.5], [35.5, 26.5], [24, 31.5]], round: 2.4 }] }, k: apart(0, 3.5) },
  ],
  // Down, round the corner, and on to the right
  'corner-down-right': bendArrow('M11 9V23C11 26.3 13.7 29 17 29H36', [[28, 20.5], [36.5, 29], [28, 37.5]], [[25, 18], [40, 29], [25, 40], [30, 29]]),
  // Up, round the corner, and back to the left
  'corner-up-left': bendArrow('M37 39V25C37 21.7 34.3 19 31 19H12', [[20, 10.5], [11.5, 19], [20, 27.5]], [[23, 8], [8, 19], [23, 30], [18, 19]]),
  // The ring winds round and the thing inside it turns a quarter, clockwise
  'rotate-cw': [
    { role: 'main', type: 'curve', d: 'M38.5 15.5C35.5 10.2 30 7 24 7C14.6 7 7 14.6 7 24S14.6 41 24 41S41 33.4 41 24', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -268, 58) }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -14 }, 'out'], [24, { r: 40 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[39.5, 7], [38.5, 15.5], [30, 15]], w: 3.6, glass: { solid: true, parts: [{ type: 'curve', d: 'M38.5 15.5C35.5 10.2 30 7 24 7C14.6 7 7 14.6 7 24S14.6 41 24 41S41 33.4 41 24', w: 3.4 }, { type: 'line', pts: [[39.5, 7], [38.5, 15.5], [30, 15]], w: 3.6 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -14 }, 'out'], [24, { r: 40 }, 'inOut'], [36, {}]] },
    { role: 'main', solid: true, type: 'rect', x: 19.5, y: 17, w: 9, h: 14, r: 2, glass: { solid: true }, cx: 24, cy: 24, k: [[4, {}, 'in'], [10, { r: -12 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]] },
  ],
  // ...and anticlockwise
  'rotate-ccw': [
    { role: 'main', type: 'curve', d: 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -58, 268) }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6, glass: { solid: true, parts: [{ type: 'curve', d: 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24', w: 3.4 }, { type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]] },
    { role: 'main', solid: true, type: 'rect', x: 19.5, y: 17, w: 9, h: 14, r: 2, glass: { solid: true }, cx: 24, cy: 24, k: [[4, {}, 'in'], [10, { r: 12 }, 'out'], [30, { r: -190 }, 'inOut'], [40, { r: -180 }]] },
  ],
  // The loop goes round: half a turn brings it back to itself
  repeat: [
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M7 22V19C7 15.7 9.7 13 13 13H38', w: 3.6 }, { type: 'curve', d: 'M41 26V29C41 32.3 38.3 35 35 35H10', w: 3.6 }], glass: { rod: 5 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -14 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]] },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[32, 5.5], [39.5, 13], [32, 20.5]], w: 3.6 }, { type: 'line', pts: [[16, 27.5], [8.5, 35], [16, 42.5]], w: 3.6 }], glass: { parts: [{ type: 'poly', pts: [[30, 3], [43.5, 13], [30, 23]], round: 2.2 }, { type: 'poly', pts: [[18, 25], [4.5, 35], [18, 45]], round: 2.2 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -14 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]] },
  ],
  // Two tracks cross over: one runs through, the other follows across it
  shuffle: [
    { role: 'main', type: 'curve', d: 'M6 35H12.5C15.6 35 18.4 33.4 20 30.7L28 17.3C29.6 14.6 32.4 13 35.5 13H40', w: 3.6, glass: { rod: 5 }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[34, 6], [41, 13], [34, 20]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[32, 3.5], [45, 13], [32, 22.5]], round: 2.2 }] }, k: land(16) },
    { role: 'main', type: 'curve', d: 'M6 13H12.5C15.6 13 18.4 14.6 20 17.3L20.8 18.6', w: 3.6, glass: { rod: 5 }, k: drawOn(8, 6) },
    { role: 'main', type: 'curve', d: 'M27.2 29.4L28 30.7C29.6 33.4 32.4 35 35.5 35H40', w: 3.6, glass: { rod: 5 }, k: drawOn(14, 8) },
    { role: 'main', overlap: true, type: 'line', pts: [[34, 28], [41, 35], [34, 42]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[32, 25.5], [45, 35], [32, 44.5]], round: 2.2 }] }, k: land(22) },
  ],
  // The four corners of a frame pull out to the edges
  maximize: [corner([[8, 18], [8, 8], [18, 8]], -3, -3), corner([[30, 8], [40, 8], [40, 18]], 3, -3), corner([[8, 30], [8, 40], [18, 40]], -3, 3), corner([[40, 30], [40, 40], [30, 40]], 3, 3)],
  // ...and draw in to the middle
  minimize: [corner([[8, 18], [18, 18], [18, 8]], 3, 3), corner([[30, 8], [30, 18], [40, 18]], -3, 3), corner([[8, 30], [18, 30], [18, 40]], 3, -3), corner([[30, 40], [30, 30], [40, 30]], -3, -3)],
  // The arrow runs up and knocks against the top
  'arrow-to-top': [
    { role: 'main', type: 'line', pts: [[10, 8.5], [38, 8.5]], w: 3.6, glass: { rod: 5.4 }, k: [[12, {}, 'out'], [15, { dy: -2 }], [26, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 41], [24, 19]], w: 3.6 }, { type: 'line', pts: [[14.5, 27.5], [24, 18], [33.5, 27.5]], w: 3.6 }], glass: { parts: [{ type: 'line', pts: [[24, 41], [24, 27]], w: 4.4 }, { type: 'poly', pts: [[12, 30], [24, 15.5], [36, 30]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dy: 4 }, 'in'], [13, { dy: -2.5 }, 'out'], [20, { dy: 0.6 }, 'inOut'], [28, {}]] },
  ],
  // ...and down to the bottom
  'arrow-to-bottom': [
    { role: 'main', type: 'line', pts: [[10, 39.5], [38, 39.5]], w: 3.6, glass: { rod: 5.4 }, k: [[12, {}, 'out'], [15, { dy: 2 }], [26, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 7], [24, 29]], w: 3.6 }, { type: 'line', pts: [[14.5, 20.5], [24, 30], [33.5, 20.5]], w: 3.6 }], glass: { parts: [{ type: 'line', pts: [[24, 7], [24, 21]], w: 4.4 }, { type: 'poly', pts: [[12, 18], [24, 32.5], [36, 18]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dy: -4 }, 'in'], [13, { dy: 2.5 }, 'out'], [20, { dy: -0.6 }, 'inOut'], [28, {}]] },
  ],
  // Two ways run up into one, and the one goes on
  merge: [
    { role: 'main', type: 'curve', d: 'M9 41L20.5 29.5C22.7 27.3 24 24.3 24 21.2V10', w: 3.6, glass: { solid: true }, k: drawOn(4, 14) },
    { role: 'main', type: 'curve', d: 'M39 41L28.5 30.5', w: 3.6, glass: { solid: true }, k: drawOn(4, 8) },
    { role: 'main', overlap: true, type: 'line', pts: [[15, 18], [24, 9], [33, 18]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[12.5, 20.5], [24, 5.5], [35.5, 20.5], [24, 15.5]], round: 2.4 }] }, k: land(14) },
  ],
  // One way runs up and parts into two
  split: [
    { role: 'main', type: 'curve', d: 'M24 41V30C24 27.2 22.9 24.5 20.9 22.5L10 11.6', w: 3.6, glass: { solid: true }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'curve', d: 'M24 30C24 27.2 25.1 24.5 27.1 22.5L38 11.6', w: 3.6, glass: { solid: true }, k: drawOn(9, 10) },
    { role: 'main', overlap: true, type: 'line', pts: [[9.5, 21], [9.5, 11], [19.5, 11]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[6, 7.5], [21, 11], [9.5, 22.5]], round: 2.2 }] }, k: land(16) },
    { role: 'main', overlap: true, type: 'line', pts: [[28.5, 11], [38.5, 11], [38.5, 21]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[42, 7.5], [27, 11], [38.5, 22.5]], round: 2.2 }] }, k: land(18) },
  ],
  // Up the road and round the bend to the right
  'turn-right': bendArrow('M13 41V25C13 20.6 16.6 17 21 17H37', [[29, 8.5], [37.5, 17], [29, 25.5]], [[26, 6], [41, 17], [26, 28], [31, 17]]),
  // ...and to the left
  'turn-left': bendArrow('M35 41V25C35 20.6 31.4 17 27 17H11', [[19, 8.5], [10.5, 17], [19, 25.5]], [[22, 6], [7, 17], [22, 28], [17, 17]]),
  // The Enter key goes down and its arrow runs to the left
  enter: [
    { role: 'main', type: 'rect', x: 5, y: 9, w: 38, h: 30, r: 8, pivot: [24, 39], k: [[0, {}, 'in'], [6, { dy: 2.5, s: [1.02, 0.94] }, 'out'], [14, { dy: -0.8 }, 'inOut'], [22, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M33 17V22.5C33 24.7 31.2 26.5 29 26.5H16.5', w: 2.8 }, { type: 'line', pts: [[21, 21.5], [16, 26.5], [21, 31.5]], w: 2.8 }], k: [[0, {}, 'in'], [6, { dy: 2.5 }, 'out'], [14, { dy: -0.8, dx: -2.5 }, 'inOut'], [24, { dx: 0.5 }, 'inOut'], [30, {}]] },
  ],
  // The sign swings round on its post to point the way
  signpost: [
    { role: 'main', type: 'line', pts: [[24, 5.5], [24, 10.5]], w: 3.6 },
    { role: 'main', type: 'line', pts: [[24, 25.5], [24, 42.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[16.5, 42.5], [31.5, 42.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'poly', pts: [[8, 10.5], [32.5, 10.5], [40, 18], [32.5, 25.5], [8, 25.5]], round: 3, pivot: [24, 18], k: [[0, {}, 'in'], [8, { s: [1.06, 1] }, 'out'], [18, { s: [0.15, 1] }, 'in'], [28, { s: [1.04, 1] }, 'out'], [36, {}]] },
    { role: 'accent', type: 'line', pts: [[14, 18], [29, 18]], w: 2.6, pivot: [24, 18], k: [[0, {}, 'in'], [8, { s: [1.06, 1] }, 'out'], [18, { s: [0.15, 1] }, 'in'], [28, { s: [1.04, 1] }, 'out'], [36, {}]] },
  ],
  // ---------- actions, second set ----------
  // A bare plus: it turns a quarter and is itself again
  add: [
    { role: 'main', type: 'line', pts: [[8.5, 24], [39.5, 24]], w: 3.8, glass: { solid: true, parts: [{ type: 'line', pts: [[8.5, 24], [39.5, 24]], w: 3.4 }, { type: 'line', pts: [[24, 8.5], [24, 39.5]], w: 3.4 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -15, s: 0.85 }, 'out'], [26, { r: 100, s: 1.05 }, 'inOut'], [36, { r: 90 }]] },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 8.5], [24, 39.5]], w: 3.8, glass: { parts: [{ type: 'poly', pts: [[20.5, 6], [27.5, 6], [27.5, 20.5], [42, 20.5], [42, 27.5], [27.5, 27.5], [27.5, 42], [20.5, 42], [20.5, 27.5], [6, 27.5], [6, 20.5], [20.5, 20.5]], round: 2.6 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -15, s: 0.85 }, 'out'], [26, { r: 100, s: 1.05 }, 'inOut'], [36, { r: 90 }]] },
  ],
  // A bare minus: it is taken away to nothing and springs back
  remove: [
    { role: 'main', type: 'line', pts: [[8.5, 24], [39.5, 24]], w: 3.8, glass: { rod: 5.8 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.15, 1] }, 'out'], [18, { s: [1.12, 1] }, 'inOut'], [26, { s: [0.97, 1] }, 'inOut'], [32, {}]] },
  ],
  // A bare tick, drawn in one stroke
  tick: [
    { role: 'main', type: 'line', pts: [[8.5, 25.5], [19, 36], [39.5, 13]], w: 3.8, glass: { rod: 5.8 }, k: [[0, { d: 1 }, 'linear'], [3, { d: 0, o: 0 }], [4, { d: 0, o: 0 }, 'linear'], [5, { d: 0.04 }, 'out'], [18, { d: 1 }, 'out'], [24, { s: 1.1 }, 'inOut'], [32, {}]] },
  ],
  // A plus lands in its box
  'plus-square': [
    { role: 'main', type: 'rect', x: 7, y: 7, w: 34, h: 34, r: 8.5, pivot: [24, 41], k: [[14, {}, 'in'], [18, { s: [1.03, 0.96] }, 'out'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 16.5], [24, 31.5]], w: 3.4 }, { type: 'line', pts: [[16.5, 24], [31.5, 24]], w: 3.4 }], cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { s: 0.3, r: -45, dy: -5 }, 'out'], [18, { s: 1.15, r: 4 }, 'inOut'], [28, {}]] },
  ],
  // Sent, then read: one tick, then the second
  'check-double': [
    { role: 'main', type: 'line', pts: [[4.5, 24.5], [14, 34], [35.5, 12.5]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 12) },
    { role: 'main', type: 'line', pts: [[25.5, 31.5], [28.5, 34.5], [43.5, 19.5]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(12, 10) },
  ],
  // The selection runs round its frame and takes what is inside
  'select-all': [
    dash([[7, 14], [7, 7], [14, 7]], 4), dash([[21, 7], [27, 7]], 6), dash([[34, 7], [41, 7], [41, 14]], 8), dash([[41, 21], [41, 27]], 10),
    dash([[41, 34], [41, 41], [34, 41]], 12), dash([[27, 41], [21, 41]], 14), dash([[14, 41], [7, 41], [7, 34]], 16), dash([[7, 27], [7, 21]], 18),
    { role: 'main', type: 'rect', x: 15.5, y: 15.5, w: 17, h: 17, r: 4.5, k: [[0, {}, 'in'], [8, { s: 0.8 }, 'out'], [22, { s: 1.1 }, 'inOut'], [30, {}]] },
  ],
  // A drag handle, picked up, carried and set down
  grip: [
    { role: 'main', solid: true, type: 'group', parts: ([[17, 10.5], [31, 10.5], [17, 24], [31, 24], [17, 37.5], [31, 37.5]] as Pt[]).map(([cx, cy]) => ({ type: 'circle' as const, cx, cy, r: 3.3 })), glass: { solid: true }, cx: 24, cy: 24, k: hoist },
  ],
  // A second copy comes out from behind the first
  duplicate: [
    { role: 'tint', type: 'rect', x: 6, y: 6, w: 25, h: 25, r: 6.5, k: [[0, {}, 'in'], [8, { s: 0.96 }, 'out'], [22, {}]] },
    { role: 'main', type: 'rect', x: 17, y: 17, w: 25, h: 25, r: 6.5, k: [[0, {}, 'in'], [8, { dx: -9, dy: -9, s: 0.96 }, 'out'], [22, { dx: 1, dy: 1 }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[29.5, 23.5], [29.5, 35.5]], w: 3 }, { type: 'line', pts: [[23.5, 29.5], [35.5, 29.5]], w: 3 }], k: [[0, {}, 'in'], [8, { dx: -9, dy: -9, s: 0.96 }, 'out'], [22, { dx: 1, dy: 1 }, 'inOut'], [30, {}]] },
  ],
  // What was copied drops onto the clipboard
  paste: [
    { role: 'main', type: 'rect', x: 8, y: 9, w: 32, h: 34, r: 5.5, pivot: [24, 43], k: [[14, {}, 'in'], [18, { s: [1.02, 0.97] }, 'out'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 19.5], [24, 34]], w: 2.8 }, { type: 'line', pts: [[18, 28.5], [24, 34.5], [30, 28.5]], w: 2.8 }], k: [[0, {}, 'in'], [5, { dy: -6, o: 0 }], [6, { dy: -6, o: 0 }, 'out'], [16, { dy: 1.5 }, 'inOut'], [24, {}]] },
    { role: 'tint', type: 'rect', x: 16.5, y: 4.5, w: 15, h: 9.5, r: 3.5 },
  ],
  // The marker goes back to the start of the line and runs along it
  highlighter: [
    { role: 'tint', duo: true, type: 'line', pts: [[6, 41], [27, 41]], w: 4.4, glass: { rod: 5.6 }, k: drawOn(6, 14) },
    { role: 'tint', type: 'poly', pts: [[23.6, 30.2], [30.8, 34.4], [25.5, 38.8], [22.4, 37]], round: 1.2, k: [[0, {}, 'inOut'], [6, { dx: -16 }, 'inOut'], [20, { dx: 1 }, 'inOut'], [26, {}]] },
    { role: 'main', type: 'poly', pts: [[32.3, 34.4], [42.8, 16.2], [33.2, 10.7], [22.7, 28.9]], round: 3, k: [[0, {}, 'inOut'], [6, { dx: -16 }, 'inOut'], [20, { dx: 1 }, 'inOut'], [26, {}]] },
  ],
  // The arrow leaves the page
  export: [
    { role: 'main', type: 'rect', x: 6, y: 7, w: 25, h: 34, r: 6, pivot: [6, 41], k: [[2, {}, 'in'], [6, { s: 0.97 }, 'out'], [18, {}]] },
    { role: 'accent', type: 'line', pts: [[12.5, 16], [22.5, 16]], w: 2.6 },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 29.5], [42, 29.5]], w: 3.6 }, { type: 'line', pts: [[34.5, 21.5], [42.5, 29.5], [34.5, 37.5]], w: 3.6 }], glass: { solid: true, parts: [{ type: 'line', pts: [[20, 29.5], [42, 29.5]], w: 4.6 }, { type: 'line', pts: [[34.5, 21.5], [42.5, 29.5], [34.5, 37.5]], w: 4.6 }] }, k: stepOut },
  ],
  // The arrow comes in and lands on the page
  import: [
    { role: 'main', type: 'rect', x: 17, y: 7, w: 25, h: 34, r: 6, pivot: [42, 41], k: [[14, {}, 'in'], [18, { s: 0.97 }, 'out'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[25.5, 16], [35.5, 16]], w: 2.6 },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[5.5, 29.5], [27.5, 29.5]], w: 3.6 }, { type: 'line', pts: [[20, 21.5], [28, 29.5], [20, 37.5]], w: 3.6 }], glass: { solid: true, parts: [{ type: 'line', pts: [[5.5, 29.5], [27.5, 29.5]], w: 4.6 }, { type: 'line', pts: [[20, 21.5], [28, 29.5], [20, 37.5]], w: 4.6 }] }, k: stepIn },
  ],
  // A star that is half full
  'star-half': [
    { role: 'main', type: 'poly', pts: STAR5, round: 2.4, soft: 1.6, pivot: [24, 25], k: [[0, {}, 'in'], [8, { r: -12, s: 0.88 }, 'out'], [30, { r: 84, s: 1.08 }, 'inOut'], [40, { r: 72 }]] },
    { role: 'accent', type: 'poly', pts: halfStar(1), round: 1.2, outline: [{ type: 'poly', pts: halfStar(-1), round: 1.2 }], glass: { parts: [{ type: 'poly', pts: halfStar(-1), round: 1.2 }] }, pivot: [24, 25], k: [[0, {}, 'in'], [8, { r: -12, s: 0.88 }, 'out'], [30, { r: 84, s: 1.08 }, 'inOut'], [40, { r: 72 }]] },
  ],
  // A star struck out
  'star-off': [
    { role: 'main', type: 'poly', pts: STAR5, round: 2.4, soft: 1.6, pivot: [24, 25], k: muffled },
    slash([[8, 6.5], [40, 42.5]], 8),
  ],
  // Two bookmarks: the front one is slipped in, the one behind shifts
  bookmarks: [
    { role: 'tint', type: 'path', d: 'M19 5H37C39.5 5 41.5 7 41.5 9.5V34.5C41.5 36 39.8 36.9 38.5 36L28 29L17.5 36C16.2 36.9 14.5 36 14.5 34.5V9.5C14.5 7 16.5 5 19 5Z', k: pageNudge },
    { role: 'main', type: 'path', d: 'M11 11H29C31.5 11 33.5 13 33.5 15.5V40.5C33.5 42 31.8 42.9 30.5 42L20 35L9.5 42C8.2 42.9 6.5 42 6.5 40.5V15.5C6.5 13 8.5 11 11 11Z', pivot: [20, 11], k: [[0, {}, 'in'], [8, { dy: -4 }, 'out'], [18, { dy: 1, s: [1.03, 0.97] }, 'in'], [26, { dy: -0.5 }, 'inOut'], [34, {}]] },
  ],
  // The pin is pulled out, and struck through
  'pin-off': [
    { role: 'main', overlap: true, type: 'line', pts: [[24, 27], [24, 43]], w: 3.6, rot: 25, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'inOut'], [26, { dy: 0.5 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: 'M17 5H31L29.5 17.5C33.5 19.5 36 23 36 27H12C12 23 14.5 19.5 18.5 17.5Z', rot: 25, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'inOut'], [26, { dy: 0.5 }, 'inOut'], [32, {}]] },
    slash([[7, 8], [41, 40]], 10),
  ],
  // The pointing hand presses down on what it points at
  pointer: [
    { role: 'main', type: 'path', d: 'M19 26V9C19 7.3 20.3 6 22 6S25 7.3 25 9V19.5C25 18.1 26.2 17 27.75 17S30.5 18.1 30.5 19.5V20.5C30.5 19.2 31.7 18.5 33.25 18.5S36 19.6 36 21V22.5C36 21.3 37.1 20.5 38.5 20.5S41 21.6 41 23V31C41 37.6 35.6 43 29 43H27.5C23.5 43 19.8 41 17.6 37.7L10.3 27.2C9.3 25.8 9.7 23.9 11.1 23C12.5 22.1 14.3 22.4 15.3 23.7L19 28.5Z', pivot: [22, 6], k: [[0, {}, 'in'], [8, { dy: -2.5 }, 'out'], [14, { dy: 1.5, s: 0.95 }, 'in'], [22, { dy: -0.5 }, 'out'], [30, {}]] },
  ],
  // A fingertip touches the screen and a ripple runs out from it
  tap: [
    { role: 'main', duo: true, type: 'group', parts: [45, 135, 225, 315].map((a) => ({ type: 'line' as const, pts: Array.from({ length: 7 }, (_, i) => at(24, 24, 16.5, a - 24 + 8 * i).map((v) => +v.toFixed(2)) as Pt), w: 3.4 })), glass: { rod: 4.8 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [5, { s: 0.55, o: 0 }], [8, { s: 0.55, o: 0 }, 'out'], [22, { s: 1.1 }, 'inOut'], [30, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 8, k: TOUCH },
  ],
  // The fingertip slides across, and the arc above shows the way it went
  swipe: [
    { role: 'main', duo: true, type: 'curve', d: 'M8 17C17 9.5 31 9.5 40 17', w: 3.6, glass: { rod: 5 }, k: drawOn(6, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[31.5, 10.5], [40.5, 17.5], [30, 19.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[30, 7.5], [43.5, 18.5], [27.5, 22]], round: 2.2 }] }, k: land(16) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 33, r: 8, k: [[0, {}, 'in'], [6, { dx: -10 }, 'out'], [20, { dx: 10 }, 'inOut'], [30, {}]] },
  ],
  // Two fingertips draw together
  pinch: [
    { role: 'main', type: 'line', pts: [[13.5, 26.5], [21.5, 26.5], [21.5, 34.5]], w: 3.6, glass: { rod: 5 }, k: apart(2.5, -2.5) },
    { role: 'main', type: 'line', pts: [[34.5, 21.5], [26.5, 21.5], [26.5, 13.5]], w: 3.6, glass: { rod: 5 }, k: apart(-2.5, 2.5) },
    { role: 'main', solid: true, type: 'circle', cx: 10.5, cy: 37.5, r: 6.5, k: apart(4.5, -4.5) },
    { role: 'main', solid: true, type: 'circle', cx: 37.5, cy: 10.5, r: 6.5, k: apart(-4.5, 4.5) },
  ],
  // The fingertip stays down while the ring fills, then lets go
  'long-press': [
    { role: 'main', duo: true, type: 'curve', d: circleD(24, 24, 16), w: 3.4, glass: { parts: [{ type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 18.3) + circleD(24, 24, 13.7) }] }, rot: -90, cx: 24, cy: 24, k: drawOn(6, 26) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 8, k: [[0, {}, 'in'], [6, { s: 0.78 }, 'out'], [32, { s: 0.78 }, 'in'], [38, { s: 1.1 }, 'out'], [46, {}]] },
  ],
  // The small frame is dragged out by its corner towards the size it could be
  resize: [
    { role: 'main', duo: true, type: 'curve', d: 'M30 8H36.5C39.5 8 42 10.5 42 13.5V36.5C42 39.5 39.5 42 36.5 42H13.5C10.5 42 8 39.5 8 36.5V30', w: 3.6, glass: { rod: 5 } },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[28, 28], [35, 35]], w: 3.2 }, { type: 'line', pts: [[28.5, 35.5], [35.5, 35.5], [35.5, 28.5]], w: 3.2 }], glass: { solid: true }, k: [[0, {}, 'in'], [6, { dx: -1.5, dy: -1.5 }, 'out'], [20, { dx: 2.5, dy: 2.5 }, 'inOut'], [30, {}]] },
    { role: 'main', type: 'rect', x: 6, y: 6, w: 18, h: 18, r: 5, pivot: [6, 6], k: [[0, {}, 'in'], [6, { s: 0.9 }, 'out'], [20, { s: 1.25 }, 'inOut'], [30, { s: 0.97 }, 'inOut'], [36, {}]] },
  ],
  // The shape turns over its axis: one side folds in to the line and the other opens out of it
  'flip-horizontal': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 4.5], [24, 10]], w: 3.2 }, { type: 'line', pts: [[24, 21], [24, 27]], w: 3.2 }, { type: 'line', pts: [[24, 38], [24, 43.5]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', type: 'poly', pts: [[18.5, 9], [18.5, 39], [5, 39]], round: 2.6, pivot: [18.5, 24], k: [[0, {}, 'in'], [10, { s: [0.08, 1] }], [18, { s: [0.08, 1] }, 'out'], [28, { s: [1.04, 1] }, 'inOut'], [34, {}]] },
    { role: 'tint', type: 'poly', pts: [[29.5, 9], [29.5, 39], [43, 39]], round: 2.6, pivot: [29.5, 24], k: [[0, {}, 'linear'], [3, { s: [0.08, 1] }], [10, { s: [0.08, 1] }, 'out'], [20, { s: [1.05, 1] }, 'inOut'], [28, {}]] },
  ],
  'flip-vertical': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[4.5, 24], [10, 24]], w: 3.2 }, { type: 'line', pts: [[21, 24], [27, 24]], w: 3.2 }, { type: 'line', pts: [[38, 24], [43.5, 24]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', type: 'poly', pts: [[9, 18.5], [39, 18.5], [39, 5]], round: 2.6, pivot: [24, 18.5], k: [[0, {}, 'in'], [10, { s: [1, 0.08] }], [18, { s: [1, 0.08] }, 'out'], [28, { s: [1, 1.04] }, 'inOut'], [34, {}]] },
    { role: 'tint', type: 'poly', pts: [[9, 29.5], [39, 29.5], [39, 43]], round: 2.6, pivot: [24, 29.5], k: [[0, {}, 'linear'], [3, { s: [1, 0.08] }], [10, { s: [1, 0.08] }, 'out'], [20, { s: [1, 1.05] }, 'inOut'], [28, {}]] },
  ],
  // What was thrown away comes back up out of the bin
  restore: [
    { role: 'main', type: 'path', d: BIN, pivot: [24, 42], k: [[14, {}, 'in'], [20, { s: [1.04, 0.96] }, 'out'], [30, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 36], [24, 24.5]], w: 2.8 }, { type: 'line', pts: [[19, 29], [24, 24], [29, 29]], w: 2.8 }], k: [[0, {}, 'in'], [6, { dy: 3 }, 'in'], [16, { dy: -3.5 }, 'out'], [24, { dy: 0.5 }, 'inOut'], [30, {}]] },
    { role: 'main', type: 'group', parts: [
      { type: 'line', pts: [[7.5, 12.5], [40.5, 12.5]], w: 3.4 },
      { type: 'curve', d: 'M18.5 12.5V9.8C18.5 8 20 6.5 21.8 6.5H26.2C28 6.5 29.5 8 29.5 9.8V12.5', w: 3.4 },
    ], pivot: [9, 13], k: [[0, {}, 'in'], [5, { r: 2, dy: 0.4 }, 'out'], [14, { r: -10, dy: -1.5 }, 'inOut'], [24, { r: 1.5, dy: 0.3 }, 'out'], [30, { r: -0.6 }, 'inOut'], [36, {}]] },
  ],
  // ---------- interface and layout, second set ----------
  // A dashboard's tiles arrive one after another
  dashboard: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 15, h: 21, r: 4.5, k: slot(4, -4, 0) },
    { role: 'main', type: 'rect', x: 27, y: 6, w: 15, h: 11, r: 4.5, glass: { solid: true }, k: slot(8, 0, -4) },
    { role: 'main', type: 'rect', x: 27, y: 23, w: 15, h: 19, r: 4.5, k: slot(12, 4, 0) },
    { role: 'main', type: 'rect', x: 6, y: 33, w: 15, h: 9, r: 4.5, k: slot(16, 0, 4) },
  ],
  // The panel on the right closes to its edge and slides open again
  'panel-right': [
    { role: 'main', ...PANEL },
    { role: 'accent', type: 'rect', x: 28.5, y: 11, w: 9.5, h: 26, r: 2.6, outline: [{ type: 'line', pts: [[29, 10], [29, 38]], w: 2.6 }], pivot: [38, 24], k: [[0, {}, 'in'], [8, { s: [0.25, 1] }, 'out'], [20, { s: [1.08, 1] }, 'inOut'], [30, {}]] },
  ],
  // ...and the one along the bottom
  'panel-bottom': [
    { role: 'main', ...PANEL },
    { role: 'accent', type: 'rect', x: 10, y: 27.5, w: 28, h: 9.5, r: 2.6, outline: [{ type: 'line', pts: [[9, 28], [39, 28]], w: 2.6 }], pivot: [24, 37], k: [[0, {}, 'in'], [8, { s: [1, 0.25] }, 'out'], [20, { s: [1, 1.08] }, 'inOut'], [30, {}]] },
  ],
  // A panel ruled into columns, one line at a time
  columns: [
    { role: 'main', ...PANEL, k: settle },
    { role: 'accent', type: 'line', pts: [[17.5, 11.5], [17.5, 36.5]], w: 2.6, k: drawOn(4, 10) },
    { role: 'accent', type: 'line', pts: [[30.5, 11.5], [30.5, 36.5]], w: 2.6, k: drawOn(10, 10) },
  ],
  // ...and into rows
  rows: [
    { role: 'main', ...PANEL, k: settle },
    { role: 'accent', type: 'line', pts: [[10, 18], [38, 18]], w: 2.6, k: drawOn(4, 10) },
    { role: 'accent', type: 'line', pts: [[10, 30], [38, 30]], w: 2.6, k: drawOn(10, 10) },
  ],
  // The active tab moves along to the next one, and comes back
  tabs: [
    { role: 'main', ...PANEL },
    { role: 'accent', type: 'line', pts: [[10, 18.5], [38, 18.5]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[24.5, 12.5], [28, 12.5]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[33.5, 12.5], [37, 12.5]], w: 2.6 },
    { role: 'accent', type: 'rect', x: 10, y: 10, w: 10, h: 5, r: 2.5, outline: [{ type: 'line', pts: [[11, 12.5], [19, 12.5]], w: 4 }], k: [[0, {}, 'in'], [6, { dx: -1 }, 'out'], [16, { dx: 11.5, s: [1.12, 0.9] }, 'inOut'], [22, { dx: 11.5 }], [30, { dx: 11.5 }, 'in'], [40, {}]] },
  ],
  // A window opens out from its middle; its two lights blink
  window: [
    { role: 'main', type: 'rect', x: 4, y: 7, w: 40, h: 34, r: 6.5, k: unfold },
    { role: 'accent', type: 'line', pts: [[9, 17.5], [39, 17.5]], w: 2.6, k: drawOn(14, 10) },
    { role: 'accent', type: 'circle', cx: 11.5, cy: 12.3, r: 1.9, k: led(22) },
    { role: 'accent', type: 'circle', cx: 17.5, cy: 12.3, r: 1.9, k: led(26) },
  ],
  // The front window comes forward over the one behind
  windows: [
    { role: 'tint', type: 'rect', x: 5, y: 5, w: 28, h: 24, r: 6, k: [[0, {}, 'in'], [6, { dx: 0.6, dy: 0.6 }, 'out'], [18, { dx: -1.2, dy: -1.2 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'rect', x: 15, y: 17, w: 28, h: 26, r: 6, k: [[0, {}, 'in'], [6, { dx: -1.5, dy: -1.5 }, 'out'], [18, { dx: 2.5, dy: 2.5 }, 'inOut'], [30, { dx: -0.5, dy: -0.5 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'line', pts: [[20, 26], [38, 26]], w: 2.6, k: [[0, {}, 'in'], [6, { dx: -1.5, dy: -1.5 }, 'out'], [18, { dx: 2.5, dy: 2.5 }, 'inOut'], [30, { dx: -0.5, dy: -0.5 }, 'inOut'], [38, {}]] },
  ],
  // The page dims and a dialog comes up over it
  modal: [
    { role: 'tint', type: 'rect', x: 4, y: 7, w: 40, h: 34, r: 6.5, k: [[0, {}, 'in'], [8, { o: 0.45 }, 'out'], [28, {}]] },
    { role: 'main', type: 'rect', x: 11, y: 14, w: 26, h: 20, r: 5, k: [[0, {}, 'in'], [6, { s: 0.7, o: 0 }], [8, { s: 0.7, o: 0 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[16, 21], [28, 21]], w: 2.6, k: drawOn(16, 8) },
    { role: 'accent', type: 'line', pts: [[16, 27.5], [22, 27.5]], w: 2.6, k: drawOn(20, 6) },
  ],
  // A tooltip pops up out of the thing it points at
  tooltip: [
    { role: 'main', type: 'path', d: 'M12 8H36C39.9 8 43 11.1 43 15V25C43 28.9 39.9 32 36 32H29.5L25.4 37.4C24.7 38.3 23.3 38.3 22.6 37.4L18.5 32H12C8.1 32 5 28.9 5 25V15C5 11.1 8.1 8 12 8Z', pivot: [24, 38], k: [[0, {}, 'in'], [5, { s: 0.5, o: 0 }], [7, { s: 0.5, o: 0 }, 'out'], [18, { s: 1.06 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[13, 20], [35, 20]], w: 2.8, k: drawOn(14, 10) },
  ],
  // The list drops open under its field
  dropdown: [
    { role: 'main', type: 'rect', x: 5, y: 5.5, w: 38, h: 15, r: 6 },
    { role: 'accent', type: 'line', pts: [[30, 11.2], [33.5, 14.7], [37, 11.2]], w: 2.6, k: [[0, {}, 'in'], [6, { dy: -1 }, 'out'], [14, { dy: 1.8 }, 'inOut'], [22, {}]] },
    { role: 'tint', type: 'rect', x: 5, y: 24.5, w: 38, h: 18.5, r: 6, pivot: [24, 24.5], k: [[0, {}, 'in'], [6, { s: [1, 0.15] }, 'out'], [20, { s: [1, 1.05] }, 'inOut'], [28, {}]] },
  ],
  // The open section is squeezed shut and let out again, and the one below rides on it
  accordion: [
    { role: 'main', type: 'rect', x: 5, y: 5, w: 38, h: 9, r: 4.5 },
    { role: 'main', type: 'rect', x: 5, y: 17, w: 38, h: 15, r: 5, glass: { solid: true }, pivot: [24, 17], k: [[0, {}, 'in'], [4, { s: [1, 1.05] }, 'inOut'], [12, { s: [1, 0.45] }, 'inOut'], [22, { s: [1, 0.45] }, 'inOut'], [34, { s: [1, 1.04] }, 'inOut'], [40, {}]] },
    { role: 'main', type: 'rect', x: 5, y: 35, w: 38, h: 9, r: 4.5, k: [[0, {}, 'in'], [4, { dy: 0.8 }, 'inOut'], [12, { dy: -8.2 }, 'inOut'], [22, { dy: -8.2 }, 'inOut'], [34, { dy: 0.6 }, 'inOut'], [40, {}]] },
  ],
  // The carousel moves on a place
  carousel: [
    { role: 'tint', type: 'rect', x: 3.5, y: 11, w: 6.5, h: 20, r: 3.2, k: lag([[0, {}, 'in'], [6, { dx: 2 }, 'out'], [16, { dx: -5 }, 'in'], [24, { dx: 1 }, 'out'], [32, {}]], 2, 0.6) },
    { role: 'tint', type: 'rect', x: 38, y: 11, w: 6.5, h: 20, r: 3.2, k: lag([[0, {}, 'in'], [6, { dx: 2 }, 'out'], [16, { dx: -5 }, 'in'], [24, { dx: 1 }, 'out'], [32, {}]], 2, 0.6) },
    { role: 'main', type: 'rect', x: 13, y: 6.5, w: 22, h: 29, r: 5.5, k: [[0, {}, 'in'], [6, { dx: 2 }, 'out'], [16, { dx: -5 }, 'in'], [24, { dx: 1 }, 'out'], [32, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 17.5, cy: 41.5, r: 2.2, glass: { solid: true }, k: led(8) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 41.5, r: 2.2, glass: { solid: true }, k: led(14) },
    { role: 'main', solid: true, type: 'circle', cx: 30.5, cy: 41.5, r: 2.2, glass: { solid: true }, k: led(20) },
  ],
  // A box, ticked
  checkbox: [
    { role: 'main', type: 'rect', x: 7, y: 7, w: 34, h: 34, r: 8.5, k: press },
    { role: 'accent', type: 'line', pts: [[15.5, 24.5], [21.5, 30.5], [32.5, 18]], w: 3.4, k: drawOn(8, 12) },
  ],
  // One of several: its dot comes in
  'radio-button': [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17, k: [[4, {}, 'in'], [10, { s: 0.94 }, 'out'], [20, { s: 1.04 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 24, r: 7.2, k: [[0, {}, 'in'], [6, { s: 0.15, dy: -7 }, 'out'], [18, { s: 1.18, dy: 0.6 }, 'inOut'], [26, {}]] },
  ],
  // The caret blinks and three letters are typed after it
  'input-field': [
    { role: 'main', type: 'rect', x: 4, y: 12, w: 40, h: 24, r: 7 },
    { role: 'accent', type: 'line', pts: [[12.5, 18.5], [12.5, 29.5]], w: 2.8, k: led(2) },
    { role: 'accent', type: 'line', pts: [[18, 24], [21, 24]], w: 2.8, k: drawOn(12, 3) },
    { role: 'accent', type: 'line', pts: [[25, 24], [28, 24]], w: 2.8, k: drawOn(17, 3) },
    { role: 'accent', type: 'line', pts: [[32, 24], [35, 24]], w: 2.8, k: drawOn(22, 3) },
  ],
  // The text cursor blinks twice and steps along
  'text-cursor': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[17, 6], [21, 6], [24, 9], [27, 6], [31, 6]], w: 3.4 }, { type: 'line', pts: [[24, 9], [24, 39]], w: 3.4 }, { type: 'line', pts: [[17, 42], [21, 42], [24, 39], [27, 42], [31, 42]], w: 3.4 }], glass: { rod: 5 }, k: [[0, {}, 'linear'], [4, { o: 0.15 }, 'linear'], [9, {}, 'linear'], [14, { o: 0.15 }, 'linear'], [19, {}, 'in'], [26, { dx: 5 }, 'out'], [36, {}]] },
  ],
  // A button pressed and let go
  button: [
    { role: 'main', type: 'rect', x: 4, y: 13, w: 40, h: 22, r: 11, pivot: [24, 35], k: [[0, {}, 'in'], [6, { dy: 2.5, s: [1.03, 0.9] }, 'out'], [14, { dy: -1, s: [0.99, 1.04] }, 'inOut'], [22, {}]] },
    { role: 'accent', type: 'line', pts: [[15, 24], [33, 24]], w: 3, k: [[0, {}, 'in'], [6, { dy: 3.5 }, 'out'], [14, { dy: -1.2 }, 'inOut'], [22, {}]] },
  ],
  // The bar fills from the left
  'progress-bar': [
    { role: 'main', type: 'rect', x: 4, y: 15.5, w: 40, h: 17, r: 8.5 },
    { role: 'accent', type: 'rect', x: 8.5, y: 20, w: 19, h: 8, r: 4, pivot: [8.5, 24], k: [[0, {}, 'in'], [6, { s: [0.4, 1] }, 'out'], [26, { s: [1.63, 1] }, 'inOut'], [34, { s: [1.63, 1] }, 'inOut'], [44, {}]] },
  ],
  // A trail of places, lit one after another
  breadcrumb: [
    { role: 'main', type: 'line', pts: [[4.5, 24], [11, 24]], w: 3.6, glass: { rod: 5.4 }, k: alignIn(0) },
    { role: 'main', type: 'line', pts: [[15.5, 18], [21.5, 24], [15.5, 30]], w: 3.6, glass: { rod: 5.4 }, k: alignIn(1) },
    { role: 'main', type: 'line', pts: [[26.5, 24], [33, 24]], w: 3.6, glass: { rod: 5.4 }, k: alignIn(2) },
    { role: 'main', type: 'line', pts: [[37.5, 18], [43.5, 24], [37.5, 30]], w: 3.6, glass: { rod: 5.4 }, k: alignIn(3) },
  ],
  // The current page hands over to the next one
  pagination: [
    { role: 'main', type: 'line', pts: [[9.5, 18], [3.5, 24], [9.5, 30]], w: 3.6, glass: { rod: 5.2 } },
    { role: 'main', type: 'line', pts: [[38.5, 18], [44.5, 24], [38.5, 30]], w: 3.6, glass: { rod: 5.2 }, k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [12, { dx: 2.5 }, 'inOut'], [20, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 16.5, cy: 24, r: 2.6, glass: { solid: true } },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 4.4, glass: { solid: true }, k: [[0, {}, 'in'], [10, { s: 0.6 }, 'inOut'], [30, { s: 0.6 }, 'inOut'], [40, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 31.5, cy: 24, r: 2.6, glass: { solid: true }, k: [[0, {}, 'in'], [10, { s: 1.7 }, 'inOut'], [30, { s: 1.7 }, 'inOut'], [40, {}]] },
  ],
  // Three dots, one above the other, step aside in turn
  'more-vertical': [
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 10.5, r: 3.9, glass: { solid: false }, k: sidestep(0) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 3.9, k: sidestep(1) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 37.5, r: 3.9, glass: { solid: false }, k: sidestep(2) },
  ],
  // Nine apps: a wave runs across them corner to corner
  apps: [
    ...[0, 1, 2].flatMap((j) => [0, 1, 2].map((i): Item => ({ role: 'main', solid: true, type: 'circle', cx: 10.5 + 13.5 * i, cy: 10.5 + 13.5 * j, r: 3.6, glass: { solid: (i + j) % 2 === 0 }, k: slot(2 + 3 * (i + j), -2, -2) }))),
  ],
  // Three tiles and a fourth that turns as it is fitted in
  widget: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 15, h: 15, r: 4.5 },
    { role: 'main', type: 'rect', x: 6, y: 27, w: 15, h: 15, r: 4.5 },
    { role: 'main', type: 'rect', x: 27, y: 27, w: 15, h: 15, r: 4.5 },
    { role: 'main', type: 'rect', x: 27.6, y: 6.6, w: 13.8, h: 13.8, r: 3.6, rot: 45, glass: { solid: true }, pivot: [34.5, 13.5], k: [[0, {}, 'in'], [6, { r: -15, s: 0.8 }, 'out'], [26, { r: 100, s: 1.08 }, 'inOut'], [36, { r: 90 }]] },
  ],
  // The command key's looped square: pressed, it turns a quarter and is itself again
  command: [
    { role: 'main', type: 'curve', d: 'M30 12V36C30 39.31 32.69 42 36 42C39.31 42 42 39.31 42 36C42 32.69 39.31 30 36 30H12C8.69 30 6 32.69 6 36C6 39.31 8.69 42 12 42C15.31 42 18 39.31 18 36V12C18 8.69 15.31 6 12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18H36C39.31 18 42 15.31 42 12C42 8.69 39.31 6 36 6C32.69 6 30 8.69 30 12Z', w: 3.6, glass: { rod: 5 }, cx: 24, cy: 24, k: quarterTurn },
  ],
  // ---------- text and editing ----------
  // A heavy B, written in one stroke, that swells as it lands
  bold: [
    { role: 'main', type: 'curve', d: 'M13 24H25.5C29.6 24 33 20.4 33 16S29.6 8 25.5 8H13V40H27.5C31.6 40 35 36.4 35 32S31.6 24 27.5 24', w: 4.8, glass: { rod: 6.6 }, k: [[0, { d: 1 }, 'linear'], [3, { d: 0, o: 0 }], [4, { d: 0, o: 0 }, 'linear'], [5, { d: 0.04 }, 'out'], [20, { d: 1 }, 'out'], [26, { s: 1.08 }, 'inOut'], [34, {}]] },
  ],
  // An I that stands upright, then leans over into italics
  italic: [
    pen([[20, 8], [35, 8]], [[0, {}, 'in'], [8, { dx: -4 }, 'out'], [20, { dx: 1.5 }, 'inOut'], [30, {}]]),
    pen([[13, 40], [28, 40]], [[0, {}, 'in'], [8, { dx: 4 }, 'out'], [20, { dx: -1.5 }, 'inOut'], [30, {}]]),
    { ...pen([[27.5, 8], [20.5, 40]]), overlap: true, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -12.3 }, 'out'], [20, { r: 4 }, 'inOut'], [30, {}]] },
  ],
  // A U, and the line drawn under it
  underline: [
    { role: 'main', type: 'curve', d: 'M14 7V20C14 25.5 18.5 30 24 30S34 25.5 34 20V7', w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dy: -2 }, 'out'], [14, { dy: 1 }, 'inOut'], [22, {}]] },
    pen([[10, 40], [38, 40]], drawOn(8, 12)),
  ],
  // An S, struck through
  strikethrough: [
    { role: 'main', type: 'curve', d: 'M32 14C31 10.4 28 8 24 8C19.6 8 16 10.7 16 14.8C16 17 17 18.7 19 20', w: 3.6, glass: { rod: 5.4 }, pivot: [24, 24], k: muffled },
    { role: 'main', type: 'curve', d: 'M29 28C31 29.3 32 31 32 33.2C32 37.3 28.4 40 24 40C20 40 17 37.6 16 34', w: 3.6, glass: { rod: 5.4 }, pivot: [24, 24], k: muffled },
    { role: 'main', type: 'line', pts: [[8, 24], [40, 24]], w: 3.6, glass: { solid: true }, k: drawOn(6, 12) },
  ],
  // An H stamped onto the page
  heading: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[12, 8], [12, 40]], w: 3.8 }, { type: 'line', pts: [[36, 8], [36, 40]], w: 3.8 }, { type: 'line', pts: [[12, 24], [36, 24]], w: 3.8 }], glass: { rod: 5.8 }, pivot: [24, 40], k: [[0, {}, 'in'], [6, { dy: -5 }, 'in'], [14, { dy: 1.5, s: [1.05, 0.94] }, 'out'], [22, {}]] },
  ],
  // The paragraph mark: its bowl, then its two stems
  paragraph: [
    { role: 'main', type: 'curve', d: 'M35 8H20C15 8 11 12 11 17S15 26 20 26H23.5', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 12) },
    { ...pen([[23.5, 8], [23.5, 40]], drawOn(12, 8)), overlap: true },
    { ...pen([[31.5, 8], [31.5, 40]], drawOn(16, 8)), overlap: true },
  ],
  // Lines of text that open out from the middle
  'align-center': [pen([[7, 10], [41, 10]], slideIn(0)), pen([[14, 19.3], [34, 19.3]], slideIn(1)), pen([[10, 28.7], [38, 28.7]], slideIn(2)), pen([[17, 38], [31, 38]], slideIn(3))],
  // ...that push up against the right
  'align-right': [pen([[7, 10], [41, 10]], aim(alignIn(0), 180)), pen([[20, 19.3], [41, 19.3]], aim(alignIn(1), 180)), pen([[12, 28.7], [41, 28.7]], aim(alignIn(2), 180)), pen([[26, 38], [41, 38]], aim(alignIn(3), 180))],
  // ...and that stretch out to fill both margins
  'align-justify': [10, 19.3, 28.7, 38].map((y, i): Item => ({ ...pen([[7, y], [41, y]], justify(i)), pivot: [7, y] })),
  // A numbered list: each number is stamped, then its line is written
  'list-ordered': [
    { role: 'main', type: 'line', pts: [[7.5, 10], [10, 8.5], [10, 15.5]], w: 2.6, glass: { solid: true }, k: dayPop(2) },
    pen([[19, 12], [41, 12]], drawOn(5, 10)),
    { role: 'main', type: 'curve', d: 'M7 22C7.4 20.9 8.4 20.3 9.5 20.3C10.9 20.3 12 21.3 12 22.6C12 23.6 11.5 24.3 10.6 25.1L7 28H12.3', w: 2.6, glass: { solid: true }, k: dayPop(7) },
    pen([[19, 24], [41, 24]], drawOn(10, 10)),
    { role: 'main', type: 'curve', d: 'M7 33.5C7.5 32.6 8.4 32.2 9.4 32.2C10.8 32.2 11.9 33.1 11.9 34.2C11.9 35.3 11 36 9.6 36C11.2 36 12.2 36.8 12.2 38C12.2 39.2 11 40 9.5 40C8.4 40 7.4 39.6 6.9 38.7', w: 2.6, glass: { solid: true }, k: dayPop(12) },
    pen([[19, 36], [41, 36]], drawOn(15, 10)),
  ],
  // The chevron pushes the lines in from the margin
  indent: [
    pen([[7, 9], [41, 9]]),
    pen([[7, 39], [41, 39]]),
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[22, 19], [41, 19]], w: 3.6 }, { type: 'line', pts: [[22, 29], [41, 29]], w: 3.6 }], glass: { rod: 5.4 }, k: [[4, {}, 'in'], [10, { dx: -4 }, 'out'], [20, { dx: 1.5 }, 'inOut'], [28, {}]] },
    pen([[8, 18], [14, 24], [8, 30]], [[0, {}, 'in'], [6, { dx: -2.5 }, 'out'], [14, { dx: 3.5 }, 'inOut'], [24, {}]]),
  ],
  // ...and pulls them back out to it
  outdent: [
    pen([[7, 9], [41, 9]]),
    pen([[7, 39], [41, 39]]),
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[22, 19], [41, 19]], w: 3.6 }, { type: 'line', pts: [[22, 29], [41, 29]], w: 3.6 }], glass: { rod: 5.4 }, k: [[4, {}, 'in'], [10, { dx: 4 }, 'out'], [20, { dx: -1.5 }, 'inOut'], [28, {}]] },
    pen([[14, 18], [8, 24], [14, 30]], [[0, {}, 'in'], [6, { dx: 2.5 }, 'out'], [14, { dx: -3.5 }, 'inOut'], [24, {}]]),
  ],
  // A link broken in two: the halves spring apart
  unlink: [
    { role: 'main', type: 'curve', d: 'M17.5 15.5H12.5C7.8 15.5 4 19.3 4 24S7.8 32.5 12.5 32.5H17.5', w: 3.8, rot: -45, pivot: [24, 24], glass: { rod: 5.6 }, k: linkPull(1) },
    { role: 'main', type: 'curve', d: 'M30.5 15.5H35.5C40.2 15.5 44 19.3 44 24S40.2 32.5 35.5 32.5H30.5', w: 3.8, rot: -45, pivot: [24, 24], glass: { rod: 5.6 }, k: linkPull(-1) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 8.5], [24, 13]], w: 3.2 }, { type: 'line', pts: [[24, 35], [24, 39.5]], w: 3.2 }], rot: -45, pivot: [24, 24], glass: { solid: true }, k: [[0, {}, 'linear'], [3, { s: 0.3, o: 0 }], [6, { s: 0.3, o: 0 }, 'out'], [14, { s: 1.2 }, 'inOut'], [24, {}]] },
  ],
  // A small A and a large one: the small one grows towards the large one's size
  'font-size': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[4.5, 39.5], [10, 22.5], [15.5, 39.5]], w: 3.4 }, { type: 'line', pts: [[6.5, 33.5], [13.5, 33.5]], w: 3.4 }], glass: { rod: 5 }, pivot: [10, 39.5], k: [[0, {}, 'in'], [6, { s: 0.9 }, 'out'], [18, { s: 1.28, dx: 1 }, 'inOut'], [28, { s: 1.28, dx: 1 }, 'inOut'], [38, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 39.5], [29.5, 9], [39, 39.5]], w: 3.6 }, { type: 'line', pts: [[23.3, 29.5], [35.7, 29.5]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [29.5, 39.5], k: [[0, {}, 'in'], [6, { s: 1.03 }, 'out'], [18, { s: 0.84, dx: 2.5 }, 'inOut'], [28, { s: 0.84, dx: 2.5 }, 'inOut'], [38, {}]] },
  ],
  // An A, and its colour brushed in underneath
  'text-color': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[13, 31], [24, 6.5], [35, 31]], w: 3.6 }, { type: 'line', pts: [[17.3, 22.5], [30.7, 22.5]], w: 3.6 }], glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [14, { dy: -3 }, 'inOut'], [24, {}]] },
    { role: 'main', solid: true, type: 'rect', x: 8, y: 36.5, w: 32, h: 6, r: 3, glass: { solid: true }, pivot: [8, 39.5], k: [[0, {}, 'in'], [8, { s: [0.08, 1] }, 'out'], [22, { s: [1.04, 1] }, 'inOut'], [30, {}]] },
  ],
  // The small 2 hops up to its place above the line
  superscript: [
    pen([[8, 20], [26, 40]]), { ...pen([[26, 20], [8, 40]]), overlap: true },
    { role: 'main', type: 'curve', d: 'M31 10C31.6 8 33.3 7 35 7C37.2 7 39 8.6 39 10.6C39 12.2 38.2 13.3 36.8 14.5L31 19.5H39.5', w: 3, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dy: 10, dx: -3, s: 1.25 }, 'out'], [18, { dy: -1.5 }, 'inOut'], [26, {}]] },
  ],
  // ...and drops to its place below it
  subscript: [
    pen([[8, 8], [26, 28]]), { ...pen([[26, 8], [8, 28]]), overlap: true },
    { role: 'main', type: 'curve', d: 'M31 31C31.6 29 33.3 28 35 28C37.2 28 39 29.6 39 31.6C39 33.2 38.2 34.3 36.8 35.5L31 40.5H39.5', w: 3, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dy: -10, dx: -3, s: 1.25 }, 'in'], [16, { dy: 1.5, s: [1.08, 0.9] }, 'out'], [24, {}]] },
  ],
  // The lines draw apart and the arrow beside them stretches
  'line-height': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[10, 9], [10, 39]], w: 3.6 }, { type: 'line', pts: [[5, 14], [10, 8.5], [15, 14]], w: 3.6 }, { type: 'line', pts: [[5, 34], [10, 39.5], [15, 34]], w: 3.6 }], glass: { rod: 5.2 }, cx: 10, cy: 24, k: [[0, {}, 'in'], [6, { s: [1, 0.88] }, 'out'], [16, { s: [1, 1.08] }, 'inOut'], [26, { s: [1, 0.98] }, 'inOut'], [34, {}]] },
    pen([[22, 12], [41, 12]], apart(0, -2.5)), pen([[22, 24], [41, 24]]), pen([[22, 36], [41, 36]], apart(0, 2.5)),
  ],
  // A word is underlined with a squiggle, checked, and passed
  'spell-check': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[7, 27], [15.5, 7], [24, 27]], w: 3.6 }, { type: 'line', pts: [[10.4, 19.5], [20.6, 19.5]], w: 3.6 }], glass: { rod: 5.4 } },
    { role: 'main', type: 'curve', d: 'M7 37.5C9.3 34.5 12.2 34.5 14.5 37.5S19.7 40.5 22 37.5S27.2 34.5 29.5 37.5S34.7 40.5 37 37.5', w: 3.2, glass: { solid: true }, k: drawOn(4, 12) },
    pen([[28, 19], [32.5, 23.5], [41, 12.5]], drawOn(14, 10)),
  ],
  // One language gives way to another
  translate: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[6, 12], [26, 12]], w: 3.4 }, { type: 'line', pts: [[16, 6.5], [16, 12]], w: 3.4 }, { type: 'curve', d: 'M22 12C20.5 19 15 25.5 7 28.5', w: 3.4 }, { type: 'curve', d: 'M10.5 17.5C12.5 21.5 17 26 22.5 28.5', w: 3.4 }], glass: { rod: 5 }, k: [[0, {}, 'in'], [8, { dx: 3, dy: 3, o: 0.25 }, 'inOut'], [20, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 41.5], [32, 21.5], [40, 41.5]], w: 3.4 }, { type: 'line', pts: [[27, 34.5], [37, 34.5]], w: 3.4 }], glass: { solid: true }, k: [[8, {}, 'in'], [16, { dx: -2.5, dy: -2.5, s: 1.1 }, 'out'], [28, {}]] },
  ],
  // A capital and a small letter, set one after the other
  font: [
    pen([[5, 38], [14.5, 10], [24, 38]], drawOn(4, 10)), pen([[8.5, 29], [20.5, 29]], drawOn(10, 4)),
    { role: 'main', type: 'curve', d: circleD(34.5, 31.5, 6.5), w: 3.6, glass: { parts: [{ type: 'path', fillRule: 'evenodd', d: circleD(34.5, 31.5, 9.2) + circleD(34.5, 31.5, 3.8) }] }, k: drawOn(14, 10) },
    { ...pen([[41, 24], [41, 38.5]], drawOn(20, 5)), overlap: true },
  ],
  // The capital sinks as the small letter rises: the case is changed
  'letter-case': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[5.5, 10], [24.5, 10]], w: 3.6 }, { type: 'line', pts: [[15, 10], [15, 38.5]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [15, 38.5], k: [[0, {}, 'in'], [8, { s: [1, 0.7] }, 'out'], [20, { s: [1, 0.7] }, 'in'], [30, { s: [1, 1.04] }, 'out'], [36, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M33 16.5V33C33 36 35 38.5 38 38.5H40.5', w: 3.6 }, { type: 'line', pts: [[28, 24], [39.5, 24]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [34, 38.5], k: [[0, {}, 'in'], [8, { s: [1, 1.26] }, 'out'], [20, { s: [1, 1.26] }, 'in'], [30, { s: [1, 0.97] }, 'out'], [36, {}]] },
  ],
  // The formatting is wiped off the letter
  'clear-format': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[11, 38.5], [24, 8], [37, 38.5]], w: 3.6 }, { type: 'line', pts: [[15.7, 27.5], [32.3, 27.5]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [24, 24], k: muffled },
    slash([[6.5, 7.5], [41.5, 40.5]], 8),
  ],
  // A rule is drawn between two blocks, and they move apart to make room
  divider: [
    { role: 'tint', type: 'rect', x: 10, y: 6, w: 28, h: 10, r: 4, k: apart(0, -2) },
    { role: 'tint', type: 'rect', x: 10, y: 32, w: 28, h: 10, r: 4, k: apart(0, 2) },
    pen([[5, 24], [43, 24]], drawOn(4, 12)),
  ],
  // The line runs to the margin, turns, and comes back along the next one
  'word-wrap': [
    pen([[6, 10], [42, 10]]),
    { role: 'main', type: 'curve', d: 'M6 23.5H35.5C39.2 23.5 42 26.5 42 30.2S39.2 37 35.5 37H25', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 16) },
    { role: 'main', overlap: true, type: 'line', pts: [[30, 31.5], [24.5, 37], [30, 42.5]], w: 3.6, glass: { rod: 5.4 }, k: land(18) },
    pen([[6, 37], [14.5, 37]], drawOn(24, 6)),
  ],
  // ---------- status and feedback, second set ----------
  // Protection added: the shield braces and a plus turns into place on it
  'shield-plus': [
    { role: 'main', type: 'path', d: SHIELD, pivot: [24, 42.5], k: brace },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 16.5], [24, 30.5]], w: 3.4 }, { type: 'line', pts: [[17, 23.5], [31, 23.5]], w: 3.4 }], cx: 24, cy: 23.5, k: [[0, {}, 'in'], [6, { r: -15, s: 0.85 }, 'out'], [22, { r: 100, s: 1.05 }, 'inOut'], [30, { r: 90 }]] },
  ],
  // The shield shakes: something needs looking at
  'shield-alert': [
    { role: 'main', type: 'path', d: SHIELD, k: shake },
    { role: 'accent', type: 'line', pts: [[24, 14.5], [24, 25]], w: 3.4, k: shake },
    { role: 'accent', type: 'circle', cx: 24, cy: 31.2, r: 2.2, k: shake },
  ],
  // Protection switched off: the shield sags and is struck through
  'shield-off': [
    { role: 'main', type: 'path', d: SHIELD, pivot: [24, 24], k: muffled },
    slash([[7, 6.5], [41, 41.5]], 8),
  ],
  // The seal turns one scallop as it is pressed, and the tick is drawn on it
  verified: [
    { role: 'main', type: 'poly', pts: starPts(24, 24, 10, 19.8, 16.6), round: 3.2, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -10, s: 0.9 }, 'out'], [24, { r: 40, s: 1.06 }, 'inOut'], [34, { r: 36 }]] },
    { role: 'accent', type: 'line', pts: [[16.5, 24.5], [21.5, 29.5], [31.5, 18.5]], w: 3.4, k: drawOn(12, 12) },
  ],
  // A rosette: the disc is pinned on, its tails swing, its star turns
  award: [
    { role: 'tint', type: 'poly', pts: [[14, 26], [9.5, 43], [16.5, 39.5], [21, 44], [23, 30]], round: 1.6, pivot: [24, 26], k: leafSway },
    { role: 'tint', type: 'poly', pts: [[34, 26], [38.5, 43], [31.5, 39.5], [27, 44], [25, 30]], round: 1.6, pivot: [24, 26], k: lag(leafSway, 3, 0.8) },
    { role: 'main', type: 'circle', cx: 24, cy: 18, r: 13.5, k: [[0, {}, 'in'], [6, { s: 0.9 }, 'out'], [16, { s: 1.08, dy: -1.5 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'poly', pts: starPts(24, 18, 5, 6.8, 3.1), round: 0.9, pivot: [24, 18], k: [[4, {}, 'in'], [10, { r: -12, s: 0.85 }, 'out'], [28, { r: 84, s: 1.1 }, 'inOut'], [36, { r: 72 }]] },
  ],
  // A ribbon that unfurls from its middle
  ribbon: [
    { role: 'main', type: 'poly', pts: [[4, 14.5], [44, 14.5], [38.5, 24], [44, 33.5], [4, 33.5], [9.5, 24]], round: 2.2, k: [[0, {}, 'in'], [8, { s: [0.45, 1] }, 'out'], [20, { s: [1.06, 0.96] }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[17, 24], [31, 24]], w: 2.8, k: drawOn(14, 8) },
  ],
  // The ring fills three quarters of the way round
  'progress-circle': [
    { role: 'main', duo: true, type: 'curve', d: 'M8 24C8 15.16 15.16 8 24 8', w: 2.2, glass: { rod: 3.6 } },
    { role: 'main', type: 'curve', d: 'M24 8C32.84 8 40 15.16 40 24C40 32.84 32.84 40 24 40C15.16 40 8 32.84 8 24', w: 4.4, glass: { rod: 6.4 }, k: drawOn(4, 20) },
  ],
  // Still waiting: three dots tick over inside the circle
  pending: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    ...[15.5, 24, 32.5].map((cx, i): Item => ({ role: 'accent', type: 'circle', cx, cy: 24, r: 2.4, k: dotWave(i) })),
  ],
  // The sync spins down to a stop and is struck through
  'sync-off': [
    { role: 'main', type: 'curve', d: 'M38 24C38 31.7 31.7 38 24 38C16.3 38 10 31.7 10 24C10 16.3 16.3 10 24 10C28.4 10 32.3 12 34.8 15.3', w: 3.8, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 14, 6.2, 98, 392) }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: 60 }, 'out'], [20, { r: -8 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[36, 7], [35.5, 15.8], [26.8, 15.6]], w: 3.8, glass: { solid: true, parts: [{ type: 'curve', d: 'M38 24C38 31.7 31.7 38 24 38C16.3 38 10 31.7 10 24C10 16.3 16.3 10 24 10C28.4 10 32.3 12 34.8 15.3', w: 3.4 }, { type: 'line', pts: [[36, 7], [35.5, 15.8], [26.8, 15.6]], w: 3.8 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: 60 }, 'out'], [20, { r: -8 }, 'inOut'], [30, {}]] },
    slash([[7, 8], [41, 41]], 10),
  ],
  // Saved to the cloud: the tick is drawn on it
  'cloud-check': [
    { role: 'main', type: 'path', d: CLOUD, k: settle },
    { role: 'accent', type: 'line', pts: [[17, 25.5], [22, 30.5], [31, 20.5]], w: 3.4, k: drawOn(10, 14) },
  ],
  // No cloud: it sags and is struck through
  'cloud-off': [
    { role: 'main', type: 'path', d: CLOUD, pivot: [24, 38], k: [[0, {}, 'in'], [8, { s: [1.04, 0.92], dy: 1 }, 'out'], [20, {}]] },
    slash([[7.5, 6], [39.5, 42]], 8),
  ],
  // The arrow goes up into the cloud and comes round again
  'cloud-upload': [
    { role: 'main', type: 'path', d: CLOUD, k: [[14, {}, 'in'], [18, { dy: -1.2 }, 'out'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 33], [24, 20.5]], w: 3 }, { type: 'line', pts: [[18.5, 25.5], [24, 20], [29.5, 25.5]], w: 3 }], k: [[0, {}, 'in'], [6, { dy: 2.5 }, 'in'], [16, { dy: -6, o: 0 }], [17, { dy: 6, o: 0 }, 'out'], [28, { dy: -0.6 }, 'inOut'], [34, {}]] },
  ],
  // ...and comes down out of it
  'cloud-download': [
    { role: 'main', type: 'path', d: CLOUD, k: [[14, {}, 'in'], [18, { dy: 1.2 }, 'out'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 20], [24, 32.5]], w: 3 }, { type: 'line', pts: [[18.5, 27.5], [24, 33], [29.5, 27.5]], w: 3 }], k: [[0, {}, 'in'], [6, { dy: -2.5 }, 'in'], [16, { dy: 6, o: 0 }], [17, { dy: -6, o: 0 }, 'out'], [28, { dy: 0.6 }, 'inOut'], [34, {}]] },
  ],
  // The signal drops away arc by arc, and the line goes through it
  'wifi-off': [
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 38, r: 2.9, k: dimmed(4) },
    { role: 'main', type: 'curve', d: 'M18.2 31.8C21.5 29 26.5 29 29.8 31.8', w: 3.6, glass: { parts: [band('M18.2 31.8C21.5 29 26.5 29 29.8 31.8', 5.8)] }, k: dimmed(7) },
    { role: 'main', type: 'curve', d: 'M12.4 25.2C19 19.6 29 19.6 35.6 25.2', w: 3.6, k: dimmed(10) },
    { role: 'main', type: 'curve', d: 'M6.5 18.6C16.4 10 31.6 10 41.5 18.6', w: 3.6, glass: { parts: [band('M6.5 18.6C16.4 10 31.6 10 41.5 18.6', 5.8)] }, k: dimmed(13) },
    slash([[8, 7], [40, 42]], 8),
  ],
  // One sliver of charge left: it blinks, and the battery shivers
  'battery-low': [
    { role: 'main', type: 'rect', x: 4, y: 14, w: 35.5, h: 20, r: 6, k: rattle },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 41.5, y: 19.5, w: 3.2, h: 9, r: 1.6, k: rattle },
    { role: 'accent', type: 'rect', x: 9, y: 19, w: 6, h: 10, r: 2.5, k: led(4) },
  ],
  // The current arrives: the bolt flashes and the battery swells
  'battery-charging': [
    { role: 'main', type: 'rect', x: 4, y: 14, w: 35.5, h: 20, r: 6, k: [[10, {}, 'out'], [16, { s: [1.04, 1.06] }, 'inOut'], [26, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 41.5, y: 19.5, w: 3.2, h: 9, r: 1.6 },
    { role: 'accent', type: 'poly', pts: [[23.5, 16.5], [15.5, 25.3], [21, 25.3], [19.5, 31.5], [28, 22.7], [22.5, 22.7]], round: 0.8, cx: 21.75, cy: 24, k: [[0, {}, 'in'], [6, { s: 0.4, o: 0.2 }, 'out'], [14, { s: 1.25 }, 'inOut'], [20, { s: 0.95 }, 'inOut'], [26, {}]] },
  ],
  // The sweep goes once round and the contact lights as it passes
  radar: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'path', d: 'M24 24L24 9.5C27.85 9.5 31.53 11.03 34.25 13.75Z', pivot: [24, 24], k: [[0, {}, 'linear'], [40, { r: 360 }]] },
    { role: 'accent', type: 'circle', cx: 15.5, cy: 29, r: 2.4, k: [[20, {}, 'linear'], [23, { o: 0.2 }], [27, { o: 0.2 }, 'out'], [31, { s: 1.6 }, 'inOut'], [40, {}]] },
  ],
  // The lamp turns: its rays flash one side, then the other
  siren: [
    { role: 'main', duo: true, type: 'line', pts: [[9, 8], [11.8, 10.8]], w: 3.2, glass: { solid: true }, k: led(4) },
    { role: 'main', duo: true, type: 'line', pts: [[24, 3.5], [24, 7.5]], w: 3.2, glass: { solid: true }, k: led(8) },
    { role: 'main', duo: true, type: 'line', pts: [[39, 8], [36.2, 10.8]], w: 3.2, glass: { solid: true }, k: led(12) },
    { role: 'main', type: 'path', d: 'M12 31V24.5C12 17.9 17.4 12.5 24 12.5S36 17.9 36 24.5V31Z', pivot: [24, 31], k: [[0, {}, 'in'], [4, { s: [1.04, 0.97] }, 'out'], [12, { s: [0.98, 1.03] }, 'inOut'], [20, {}]] },
    { role: 'tint', type: 'rect', x: 6.5, y: 31, w: 35, h: 9.5, r: 3.5 },
  ],
  // Look at this: the circle shakes
  'alert-circle': [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: shake },
    { role: 'accent', type: 'line', pts: [[24, 14.5], [24, 26]], w: 3.4, k: shake },
    { role: 'accent', type: 'circle', cx: 24, cy: 32.6, r: 2.3, k: shake },
  ],
  // Stop: the sign comes in and halts dead
  'stop-sign': [
    { role: 'main', type: 'poly', pts: [[16.75, 6.5], [31.25, 6.5], [41.5, 16.75], [41.5, 31.25], [31.25, 41.5], [16.75, 41.5], [6.5, 31.25], [6.5, 16.75]], round: 2.6, k: [[0, {}, 'in'], [6, { dx: -5 }, 'in'], [12, { dx: 1.5, s: [0.95, 1.04] }, 'out'], [20, {}]] },
    { role: 'accent', type: 'line', pts: [[15.5, 24], [32.5, 24]], w: 4, k: [[0, {}, 'in'], [6, { dx: -5 }, 'in'], [12, { dx: 2.5 }, 'out'], [20, {}]] },
  ],
  // Asleep: the big Z nods and the small one drifts up and away
  snooze: [
    { role: 'main', type: 'line', pts: [[8, 22], [25, 22], [8, 41], [25, 41]], w: 3.8, glass: { rod: 5.6 }, k: [[0, {}, 'inOut'], [10, { dy: -2, r: -4 }, 'inOut'], [22, { dy: 0.5, r: 2 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'line', pts: [[29.5, 7], [41, 7], [29.5, 20], [41, 20]], w: 3.4, glass: { rod: 5 }, k: [[4, {}, 'inOut'], [10, { dy: -1 }, 'inOut'], [22, { dy: -6, dx: 2, o: 0 }], [23, { dy: 4, dx: -2, o: 0 }, 'out'], [34, {}]] },
  ],
  // Something new: the dot pops onto the app's corner
  notification: [
    { role: 'main', type: 'rect', x: 5.5, y: 12, w: 30.5, h: 30.5, r: 8, k: [[8, {}, 'in'], [12, { dx: -1, r: -2 }, 'out'], [18, { dx: 1, r: 2 }, 'inOut'], [26, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 36.5, cy: 11.5, r: 6.8, glass: { solid: true }, k: [[0, {}, 'in'], [6, { s: 0.2 }, 'out'], [14, { s: 1.3 }, 'inOut'], [20, { s: 0.9 }, 'inOut'], [26, {}]] },
  ],
  // Light and dark change places, and change back
  contrast: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'path', d: 'M24 10C31.7 10 38 16.3 38 24S31.7 38 24 38Z', pivot: [24, 24], k: [[0, {}, 'in'], [6, { r: -15 }, 'out'], [20, { r: 180 }, 'inOut'], [28, { r: 180 }, 'inOut'], [44, { r: 360 }]] },
  ],
  // The chequered flag is waved
  'finish-flag': [
    { role: 'main', type: 'line', pts: [[11, 6.5], [11, 42]], w: 3.6 },
    { role: 'main', overlap: true, type: 'path', d: 'M11 8H36C37.7 8 39 9.3 39 11V23C39 24.7 37.7 26 36 26H11Z', pivot: [11, 17], k: [[0, {}, 'in'], [8, { s: [0.9, 1.05] }, 'out'], [18, { s: [1.05, 0.96] }, 'inOut'], [28, { s: [0.97, 1.02] }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'rect', x: 18.5, y: 10, w: 6.5, h: 7, r: 1.2 }, { type: 'rect', x: 32, y: 10, w: 5, h: 7, r: 1.2 }, { type: 'rect', x: 13, y: 17, w: 5.5, h: 7, r: 1.2 }, { type: 'rect', x: 25, y: 17, w: 7, h: 7, r: 1.2 }], pivot: [11, 17], k: [[0, {}, 'in'], [8, { s: [0.9, 1.05] }, 'out'], [18, { s: [1.05, 0.96] }, 'inOut'], [28, { s: [0.97, 1.02] }, 'inOut'], [38, {}]] },
  ],
  // A signal goes out from the point: the near waves, then the far ones
  beacon: [
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 4, k: pulse(2) },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M30.8 17.2C34.6 21 34.6 27 30.8 30.8', w: 3.6 }, { type: 'curve', d: 'M17.2 17.2C13.4 21 13.4 27 17.2 30.8', w: 3.6 }], glass: { rod: 5.4 }, cx: 24, cy: 24, k: [[0, {}, 'linear'], [3, { s: 0.5, o: 0 }], [6, { s: 0.5, o: 0 }, 'out'], [14, { s: 1.08 }, 'inOut'], [22, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M36.4 11.6C43.2 18.4 43.2 29.6 36.4 36.4', w: 3.6 }, { type: 'curve', d: 'M11.6 11.6C4.8 18.4 4.8 29.6 11.6 36.4', w: 3.6 }], glass: { rod: 5.4 }, cx: 24, cy: 24, k: [[0, {}, 'linear'], [3, { s: 0.6, o: 0 }], [12, { s: 0.6, o: 0 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
  ],
  // ---------- people, second set ----------
  // An avatar: the head nods inside its circle
  'user-circle': [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'path', d: 'M12.8 35.5C14.2 30.4 18.7 27.5 24 27.5S33.8 30.4 35.2 35.5C32.4 38.8 28.4 41 24 41S15.6 38.8 12.8 35.5Z', outline: [{ type: 'curve', d: 'M12.8 35.5C14.2 30.4 18.7 27.5 24 27.5S33.8 30.4 35.2 35.5', w: 2.8 }], pivot: [24, 41], k: shoulders },
    { role: 'accent', type: 'circle', cx: 24, cy: 18.5, r: 5.6, k: headBob },
  ],
  // A person and their settings: the gear turns a tooth
  'user-cog': [...PERSON,
    mark({ type: 'path', d: gearD(37.5, 21, 8, 8, 5.9, 20, 29, 0.7, 0.6) }, [[4, {}, 'in'], [10, { r: -12 }, 'out'], [30, { r: 51 }, 'inOut'], [38, { r: 45 }]]),
  ],
  // A protected account: the shield braces
  'user-shield': [...PERSON,
    mark({ type: 'path', d: 'M37.5 13L44 15.4V20.4C44 24.3 41.3 27.5 37.5 29C33.7 27.5 31 24.3 31 20.4V15.4Z' }, [[4, {}, 'in'], [10, { s: [1.08, 0.92] }, 'out'], [18, { s: [0.94, 1.08], dy: -1 }, 'inOut'], [28, {}]], [37.5, 29]),
  ],
  // A favourite person: the star turns a point
  'user-star': [...PERSON,
    mark({ type: 'poly', pts: starPts(37.5, 21, 5, 9.6, 4.2), round: 0.5, soft: 0.4 }, [[4, {}, 'in'], [10, { r: -12, s: 0.8 }, 'out'], [28, { r: 84, s: 1.15 }, 'inOut'], [36, { r: 72 }]]),
  ],
  // Someone close: the heart beats
  'user-heart': [...PERSON,
    mark({ type: 'path', d: heartD(37.5, 21.5, 15.5) }, lag(heartBeat, 4)),
  ],
  // Edit a profile: the pencil writes a line
  'user-edit': [...PERSON,
    { role: 'main', type: 'line', pts: [[32, 31.5], [43.5, 31.5]], w: 3, glass: { solid: true }, k: drawOn(18, 12) },
    { role: 'main', type: 'line', pts: [[33.5, 26], [42, 17.5]], w: 4.2, glass: { solid: true }, pivot: [33.5, 26], k: [[4, {}, 'in'], [10, { r: 5 }, 'out'], [18, { r: -8, dx: -1.5 }, 'inOut'], [30, { r: 5, dx: 4 }, 'inOut'], [40, {}]] },
  ],
  // A locked account: the shackle goes down
  'user-lock': [...PERSON,
    { role: 'main', type: 'curve', d: 'M34.5 20.5V17.5C34.5 15.8 35.8 14.5 37.5 14.5S40.5 15.8 40.5 17.5V20.5', w: 2.8, glass: { solid: true }, k: [[4, {}, 'in'], [10, { dy: -3 }, 'out'], [18, { dy: 0.6 }, 'in'], [24, {}]] },
    mark({ type: 'rect', x: 31.5, y: 20, w: 12, h: 9.5, r: 2.6 }, [[16, {}, 'in'], [20, { s: [1.08, 0.9] }, 'out'], [28, {}]], [37.5, 29.5]),
  ],
  // Find a person: the glass looks round
  'user-search': [...PERSON,
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: circleD(36.5, 19.5, 5), w: 3 }, { type: 'line', pts: [[40.3, 23.3], [44, 27]], w: 3 }], glass: { solid: true }, cx: 37.5, cy: 21, k: [[4, {}, 'inOut'], [12, { dx: -1.5, dy: -1.5, r: -8 }, 'inOut'], [22, { dx: 1.5, dy: -2, r: 5 }, 'inOut'], [32, { dx: 1, dy: 1, r: 8 }, 'inOut'], [40, {}]] },
  ],
  // Someone speaking: the sound goes out from them
  'user-voice': [...PERSON,
    { role: 'main', type: 'curve', d: 'M34.5 16.5C36.5 18.8 36.5 23.2 34.5 25.5', w: 3, glass: { solid: true }, k: drawOn(6, 6) },
    { role: 'main', type: 'curve', d: 'M39.5 12.5C43.2 16.8 43.2 25.2 39.5 29.5', w: 3, glass: { solid: true }, k: drawOn(12, 8) },
  ],
  // A blocked or removed person: struck through
  'user-off': [
    { role: 'main', type: 'path', d: 'M9.5 38.5V36.5C9.5 31.2 15.8 27 24 27S38.5 31.2 38.5 36.5V38.5C38.5 40.7 36.7 42.5 34.5 42.5H13.5C11.3 42.5 9.5 40.7 9.5 38.5Z', pivot: [24, 42.5], k: [[0, {}, 'in'], [8, { s: [1.04, 0.92] }, 'out'], [20, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 15, r: 7.5, glass: { solid: true }, k: [[0, {}, 'in'], [8, { dy: 2 }, 'out'], [20, {}]] },
    slash([[7, 6], [41, 42]], 8),
  ],
  // Someone waiting, or their working hours: the hand goes round the clock
  'user-clock': [...PERSON,
    { role: 'main', type: 'circle', cx: 37.5, cy: 21, r: 7.8, glass: { solid: true } },
    { role: 'accent', type: 'line', pts: [[37.5, 21], [37.5, 16.3]], w: 2.4, pivot: [37.5, 21], k: [[4, {}, 'in'], [10, { r: -20 }, 'out'], [34, { r: 360 }]] },
  ],
  // An unknown person: the question mark hops
  'user-question': [...PERSON,
    { role: 'main', type: 'curve', d: 'M34 17.8C34.5 15.8 36 14.5 37.8 14.5C39.9 14.5 41.5 16 41.5 17.9C41.5 20.7 37.8 20.8 37.8 23.8', w: 3, glass: { solid: true }, k: quoteHop(4) },
    { role: 'main', solid: true, type: 'circle', cx: 37.8, cy: 28.3, r: 1.9, glass: { solid: true }, k: lag(quoteHop(4), 2, 0.6) },
  ],
  // A team: the one in front nods and the two behind follow
  team: [
    { role: 'tint', type: 'path', d: 'M2.5 38.8V37.8C2.5 34 6 30.8 10.5 30.8S18.5 34 18.5 37.8V38.8C18.5 40.8 16.9 42.5 14.9 42.5H6.1C4.1 42.5 2.5 40.8 2.5 38.8Z', pivot: [10.5, 42.5], k: lag(shoulders, 4) },
    { role: 'tint', type: 'circle', cx: 10.5, cy: 21.5, r: 5.2, k: lag(headBob, 4, 0.7) },
    { role: 'tint', type: 'path', d: 'M45.5 38.8V37.8C45.5 34 42 30.8 37.5 30.8S29.5 34 29.5 37.8V38.8C29.5 40.8 31.1 42.5 33.1 42.5H41.9C43.9 42.5 45.5 40.8 45.5 38.8Z', pivot: [37.5, 42.5], k: lag(shoulders, 7) },
    { role: 'tint', type: 'circle', cx: 37.5, cy: 21.5, r: 5.2, k: lag(headBob, 7, 0.7) },
    { role: 'main', type: 'path', d: 'M11 39V37.5C11 32.5 16.6 28.5 24 28.5S37 32.5 37 37.5V39C37 41 35.4 42.5 33.5 42.5H14.5C12.6 42.5 11 41 11 39Z', pivot: [24, 42.5], k: shoulders },
    { role: 'main', type: 'circle', cx: 24, cy: 15.5, r: 7, k: headBob },
  ],
  // A family: two grown-ups, and a child who hops between them
  family: [
    { role: 'tint', type: 'path', d: 'M3 38.5V34C3 28.5 7 24 12 24S21 28.5 21 34V38.5C21 40.7 19.2 42.5 17 42.5H7C4.8 42.5 3 40.7 3 38.5Z', pivot: [12, 42.5], k: shoulders },
    { role: 'tint', type: 'circle', cx: 12, cy: 13, r: 6, k: headBob },
    { role: 'tint', type: 'path', d: 'M45 38.5V34C45 28.5 41 24 36 24S27 28.5 27 34V38.5C27 40.7 28.8 42.5 31 42.5H41C43.2 42.5 45 40.7 45 38.5Z', pivot: [36, 42.5], k: lag(shoulders, 3) },
    { role: 'tint', type: 'circle', cx: 36, cy: 13, r: 6, k: lag(headBob, 3) },
    { role: 'main', type: 'path', d: 'M15.5 39.5C15.5 35 19.3 32 24 32S32.5 35 32.5 39.5V40C32.5 41.4 31.4 42.5 30 42.5H18C16.6 42.5 15.5 41.4 15.5 40Z', pivot: [24, 42.5], k: [[6, {}, 'in'], [12, { s: [1.08, 0.9] }, 'out'], [20, { dy: -4 }, 'in'], [28, { s: [1.06, 0.92] }, 'out'], [36, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 5, k: [[6, {}, 'in'], [12, { dy: 1.5 }, 'out'], [20, { dy: -5.5 }, 'in'], [28, { dy: 1 }, 'out'], [36, {}]] },
  ],
  // An address book: it gives as it is opened and its tabs flick
  contacts: [
    { role: 'tint', type: 'rect', x: 38.5, y: 10.5, w: 5.5, h: 7.5, r: 2, k: [[4, {}, 'in'], [9, { dx: 1.5 }, 'out'], [18, {}]] },
    { role: 'tint', type: 'rect', x: 38.5, y: 20.5, w: 5.5, h: 7.5, r: 2, k: [[8, {}, 'in'], [13, { dx: 1.5 }, 'out'], [22, {}]] },
    { role: 'tint', type: 'rect', x: 38.5, y: 30.5, w: 5.5, h: 7.5, r: 2, k: [[12, {}, 'in'], [17, { dx: 1.5 }, 'out'], [26, {}]] },
    { role: 'main', type: 'rect', x: 7, y: 5, w: 33, h: 38, r: 5.5, pivot: [7, 24], k: [[0, {}, 'in'], [6, { s: [0.92, 1.02] }, 'out'], [16, { s: [1.03, 0.99] }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'circle', cx: 23.5, cy: 19, r: 4.6, k: dayPop(8) },
    { role: 'accent', type: 'curve', d: 'M15.5 33C16.3 29 19.5 27 23.5 27S30.7 29 31.5 33', w: 2.8, k: drawOn(12, 8) },
  ],
  // A staff badge swings on its lanyard
  'id-badge': [
    { role: 'main', duo: true, type: 'line', pts: [[16.5, 4.5], [24, 13], [31.5, 4.5]], w: 3.2, glass: { solid: true } },
    { role: 'main', type: 'rect', x: 10, y: 12.5, w: 28, h: 31, r: 5.5, pivot: [24, 12.5], k: pendulum },
    { role: 'accent', type: 'line', pts: [[20.5, 18.5], [27.5, 18.5]], w: 2.6, pivot: [24, 12.5], k: pendulum },
    { role: 'accent', type: 'circle', cx: 24, cy: 27, r: 4, pivot: [24, 12.5], k: pendulum },
    { role: 'accent', type: 'curve', d: 'M17 38.5C17.7 35 20.5 33.3 24 33.3S30.3 35 31 38.5', w: 2.6, pivot: [24, 12.5], k: pendulum },
  ],
  // Who reports to whom: the lines run down and the two boxes arrive
  'org-chart': [
    { role: 'main', duo: true, type: 'line', pts: [[24, 16], [24, 24]], w: 3.2, glass: { solid: true }, k: drawOn(6, 5) },
    { role: 'main', duo: true, type: 'line', pts: [[11, 32], [11, 24], [37, 24], [37, 32]], w: 3.2, glass: { solid: true }, k: drawOn(10, 10) },
    { role: 'main', type: 'rect', x: 16.5, y: 5, w: 15, h: 11.5, r: 3.6, k: dayPop(0) },
    { role: 'main', type: 'rect', x: 3.5, y: 31.5, w: 15, h: 11.5, r: 3.6, k: slot(16, 0, -3) },
    { role: 'main', type: 'rect', x: 29.5, y: 31.5, w: 15, h: 11.5, r: 3.6, k: slot(20, 0, -3) },
  ],
  // A hand that waves
  'hand-wave': [
    { role: 'main', type: 'path', d: HAND, rot: 12, pivot: [24, 43], k: [[0, {}, 'inOut'], [6, { r: -14 }, 'inOut'], [13, { r: 12 }, 'inOut'], [20, { r: -12 }, 'inOut'], [27, { r: 8 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'group', parts: FINGERS, rot: 12, pivot: [24, 43], k: [[0, {}, 'inOut'], [6, { r: -14 }, 'inOut'], [13, { r: 12 }, 'inOut'], [20, { r: -12 }, 'inOut'], [27, { r: 8 }, 'inOut'], [36, {}]] },
  ],
  // A hand put up
  'hand-raised': [
    { role: 'main', type: 'path', d: HAND, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 4, s: [1.03, 0.95] }, 'out'], [16, { dy: -4, s: [0.98, 1.04] }, 'inOut'], [24, { dy: 0.6 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'group', parts: FINGERS, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 4, s: [1.03, 0.95] }, 'out'], [16, { dy: -4, s: [0.98, 1.04] }, 'inOut'], [24, { dy: 0.6 }, 'inOut'], [32, {}]] },
  ],
  // A fist that comes down and knocks
  fist: [
    { role: 'main', type: 'path', d: 'M8 23C8 20.2 10.2 18 13 18C14.4 18 15.7 18.6 16.6 19.5C17.3 17.4 19.3 16 21.6 16C23.8 16 25.6 17.3 26.5 19.1C27.4 17.9 28.8 17.2 30.4 17.2C32.7 17.2 34.6 18.7 35.2 20.8C35.8 20.5 36.4 20.3 37.1 20.3C39.3 20.3 41 22.1 41 24.3V31.5C41 37.9 35.9 43 29.5 43H20.5C13.6 43 8 37.4 8 30.5Z', pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: -5, r: -6 }, 'in'], [12, { dy: 1.5, s: [1.05, 0.94] }, 'out'], [20, { dy: -0.5 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'curve', d: 'M14.5 29.5H26.5C29 29.5 31 31.5 31 34', w: 2.6, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: -5, r: -6 }, 'in'], [12, { dy: 1.5, s: [1.05, 0.94] }, 'out'], [20, { dy: -0.5 }, 'inOut'], [28, {}]] },
  ],
  // An ear that pricks up to listen
  ear: [
    { role: 'main', type: 'curve', d: 'M13.5 20C13.5 12.8 19 7 26 7S38.5 12.8 38.5 20C38.5 25 35.5 27.5 33 30C30.5 32.5 31 36.2 28.5 39C26.2 41.6 22 42.3 19 40.5C16.3 38.9 15.5 36 16.5 33', w: 3.6, glass: { rod: 5.4 }, pivot: [24, 40], k: [[0, {}, 'in'], [6, { r: 4 }, 'out'], [16, { r: -7, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'curve', d: 'M20.5 20C20.5 16.7 23 14 26 14S31.5 16.7 31.5 20C31.5 22.8 29.3 24 27.8 25.8', w: 3.4, glass: { solid: true }, k: drawOn(8, 12) },
  ],
  // A brain that has a thought: it swells and its folds are drawn
  brain: [
    { role: 'main', type: 'path', d: 'M24 8C21.5 5.5 17 5.5 14.5 8.5C10.8 8.3 7.8 11.3 8.2 15C5.5 17 5 21 7.2 23.8C5.5 26.8 6.5 30.8 9.8 32.3C10 36.2 13.5 39 17.3 38.2C19 40.8 22.3 41.5 24 40C25.7 41.5 29 40.8 30.7 38.2C34.5 39 38 36.2 38.2 32.3C41.5 30.8 42.5 26.8 40.8 23.8C43 21 42.5 17 39.8 15C40.2 11.3 37.2 8.3 33.5 8.5C31 5.5 26.5 5.5 24 8Z', k: [[0, {}, 'in'], [6, { s: 0.94 }, 'out'], [16, { s: 1.06, r: -3 }, 'inOut'], [26, { r: 1.5 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 12.5], [24, 35.5]], w: 2.6, k: drawOn(6, 10) },
    { role: 'accent', type: 'curve', d: 'M31.5 14.5C31 17.3 28.3 19.5 24.5 19.5', w: 2.6, k: drawOn(12, 8) },
    { role: 'accent', type: 'curve', d: 'M16 27.5C19 27.5 21 29 24 29', w: 2.6, k: drawOn(16, 8) },
  ],
  // Two footprints: one step, then the next
  footprints: [
    { role: 'main', type: 'path', d: 'M13.5 23C17.3 23 19.8 26.3 19.8 30.5C19.8 34.3 18.8 38.5 16.4 41.4C15 43.1 12.4 43.1 11 41.4C9 38.6 7.5 34.8 7.5 30.5C7.5 26.3 9.7 23 13.5 23Z', k: slot(4, 0, 2) },
    { role: 'main', solid: true, type: 'group', parts: [{ type: 'circle', cx: 8.3, cy: 19.6, r: 1.9 }, { type: 'circle', cx: 12.4, cy: 17.6, r: 2.2 }, { type: 'circle', cx: 16.8, cy: 18.2, r: 2 }, { type: 'circle', cx: 20.3, cy: 21, r: 1.7 }], glass: { solid: true }, k: slot(4, 0, 2) },
    { role: 'main', type: 'path', d: 'M34.5 11C30.7 11 28.2 14.3 28.2 18.5C28.2 22.3 29.2 26.5 31.6 29.4C33 31.1 35.6 31.1 37 29.4C39 26.6 40.5 22.8 40.5 18.5C40.5 14.3 38.3 11 34.5 11Z', k: slot(14, 0, 2) },
    { role: 'main', solid: true, type: 'group', parts: [{ type: 'circle', cx: 39.7, cy: 7.6, r: 1.9 }, { type: 'circle', cx: 35.6, cy: 5.6, r: 2.2 }, { type: 'circle', cx: 31.2, cy: 6.2, r: 2 }, { type: 'circle', cx: 27.7, cy: 9, r: 1.7 }], glass: { solid: true }, k: slot(14, 0, 2) },
  ],
  // A baby's face: it bounces, blinks and its curl springs
  baby: [
    { role: 'main', type: 'curve', d: 'M24 10.5C24 6.5 28 4.5 30.5 7', w: 3.4, glass: { solid: true }, pivot: [24, 10.5], k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [16, { r: -18 }, 'inOut'], [24, { r: 6 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 26, r: 16, pivot: [24, 42], k: [[0, {}, 'in'], [6, { dy: 1.5, s: [1.04, 0.95] }, 'out'], [16, { dy: -3, s: [0.97, 1.04] }, 'in'], [24, { dy: 0.6, s: [1.02, 0.98] }, 'out'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 18.5, cy: 24.5, r: 2.2, pivot: [18.5, 24.5], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [11, { dy: -1, s: [1, 0.15] }, 'linear'], [16, { dy: -3 }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 29.5, cy: 24.5, r: 2.2, pivot: [29.5, 24.5], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [11, { dy: -1, s: [1, 0.15] }, 'linear'], [16, { dy: -3 }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M20 31.5C21.2 33.3 22.5 34 24 34S26.8 33.3 28 31.5', w: 2.6, pivot: [24, 31.5], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -3, s: [1.2, 1.3] }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
  ],
  // A wheelchair user rolls forward a little way
  wheelchair: [
    { role: 'main', solid: true, type: 'circle', cx: 19, cy: 8.5, r: 4, k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'out'], [18, { dx: 3.5 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]] },
    { role: 'main', type: 'curve', d: 'M19 15V26.5H29.5L33.5 37H38.5', w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'out'], [18, { dx: 3.5 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[19, 20.5], [28, 20.5]], w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'out'], [18, { dx: 3.5 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]] },
    { role: 'main', type: 'curve', d: 'M14.5 24.2C11.5 26.2 9.5 29.7 9.5 33.5C9.5 39 14 43.5 19.5 43.5C24 43.5 27.9 40.5 29.1 36.3', w: 3.6, glass: { rod: 5.4 }, pivot: [19.5, 33.5], k: [[0, {}, 'in'], [6, { dx: -2.5, r: -14 }, 'out'], [18, { dx: 3.5, r: 20 }, 'inOut'], [28, { dx: -0.6, r: -3 }, 'inOut'], [36, {}]] },
  ],
  // ---------- messages, second set ----------
  // A message with words in it: the bubble speaks and its lines are written
  'chat-text': [
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: bubbleSay },
    { role: 'accent', type: 'line', pts: [[13, 18.5], [33, 18.5]], w: 2.6, k: drawOn(8, 8) },
    { role: 'accent', type: 'line', pts: [[13, 25.5], [26, 25.5]], w: 2.6, k: drawOn(12, 6) },
  ],
  // A question asked: the mark hops
  'chat-question': [
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: bubbleSay },
    { role: 'accent', type: 'curve', d: 'M19 17.5C19.6 15.4 21.2 14.2 23 14.2C25.2 14.2 27 15.8 27 17.8C27 20.7 23 20.9 23 24', w: 2.8, k: quoteHop(6) },
    { role: 'accent', type: 'circle', cx: 23, cy: 28.8, r: 1.9, k: lag(quoteHop(6), 2, 0.6) },
  ],
  // A muted conversation: the bubble sags and is struck through
  'chat-off': [
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: [[0, {}, 'in'], [6, { s: [1.04, 0.95] }, 'out'], [16, {}]] },
    slash([[7, 6.5], [40, 42]], 8),
  ],
  // A message sent with love: the heart beats
  'chat-heart': [
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: bubbleSay },
    { role: 'accent', type: 'path', d: heartD(23, 22.3, 15.5), pivot: [23, 22], k: lag(heartBeat, 4) },
  ],
  // A voice message: its bars rise and fall
  'voice-message': [
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: bubbleSay },
    ...([[13.5, 2.2], [18.5, 5], [23.5, 3], [28.5, 5.8], [33, 2.2]] as Pt[]).map(([x, half], i): Item => ({ role: 'accent', type: 'line', pts: [[x, 22 - half], [x, 22 + half]], w: 2.6, cx: x, cy: 22, k: dance(i) })),
  ],
  // A sticker, its corner lifting from the page
  sticker: [
    { role: 'main', type: 'path', d: 'M13 6H35C38.9 6 42 9.1 42 13V27L27 42H13C9.1 42 6 38.9 6 35V13C6 9.1 9.1 6 13 6Z', pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -3 }, 'out'], [20, { r: 1 }, 'inOut'], [28, {}]] },
    { role: 'tint', overlap: true, type: 'path', d: 'M42 27H33C29.7 27 27 29.7 27 33V42Z', pivot: [42, 42], k: [[0, {}, 'in'], [8, { s: 1.45 }, 'out'], [20, { s: 0.92 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 17, cy: 18.5, r: 2.2, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -3 }, 'out'], [20, { r: 1 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 28, cy: 18.5, r: 2.2, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -3 }, 'out'], [20, { r: 1 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'curve', d: 'M16 25C17.5 27.8 20 29 22.5 29S27.5 27.8 29 25', w: 2.6, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -3 }, 'out'], [20, { r: 1 }, 'inOut'], [28, {}]] },
  ],
  // An opened letter: the flap comes up
  'mail-open': [
    { role: 'tint', type: 'poly', pts: [[6.5, 19.5], [24, 5], [41.5, 19.5]], round: 2.2, pivot: [24, 19.5], k: [[0, {}, 'in'], [8, { s: [1, 0.12] }, 'out'], [20, { s: [1, 1.08] }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 18, w: 38, h: 24, r: 5, pivot: [24, 42], k: [[6, {}, 'in'], [10, { s: [1.03, 0.97] }, 'out'], [20, {}]] },
    { role: 'accent', type: 'line', pts: [[9.5, 22.5], [24, 32.5], [38.5, 22.5]], w: 2.6 },
  ],
  // A newsletter slides up out of its envelope
  newsletter: [
    { role: 'tint', type: 'rect', x: 11, y: 5, w: 26, h: 24, r: 3.6, k: [[0, {}, 'in'], [6, { dy: 8 }, 'out'], [18, { dy: -1.5 }, 'inOut'], [26, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 20, w: 38, h: 22.5, r: 5, pivot: [24, 42.5], k: [[4, {}, 'in'], [8, { s: [1.03, 0.97] }, 'out'], [18, {}]] },
    { role: 'accent', type: 'line', pts: [[9.5, 24.5], [24, 34], [38.5, 24.5]], w: 2.6 },
  ],
  // The flag drops and is put up again: there is post
  mailbox: [
    { role: 'main', type: 'line', pts: [[24, 36], [24, 43.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'path', d: 'M7 36V21.5C7 15.7 11.7 11 17.5 11H31.5C36.2 11 40 14.8 40 19.5V36Z', pivot: [24, 36], k: [[18, {}, 'in'], [22, { s: [1.02, 0.97] }, 'out'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[13, 24.5], [22, 24.5]], w: 2.8 },
    { role: 'tint', type: 'group', parts: [{ type: 'line', pts: [[32, 6], [32, 17]], w: 3 }, { type: 'rect', x: 32, y: 4.5, w: 9, h: 6.5, r: 1.6 }], glass: { solid: true }, pivot: [32, 17], k: [[0, {}, 'in'], [6, { r: 90 }, 'out'], [10, { r: 90 }, 'in'], [20, { r: -8 }, 'out'], [28, {}]] },
  ],
  // Reply to everyone: two arrowheads jab back, one behind the other
  'reply-all': [
    { role: 'main', type: 'line', pts: [[13, 11.5], [3.5, 22], [13, 32.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[15.5, 9], [0.5, 22], [15.5, 35], [11.5, 22]], round: 2.4 }] }, k: lag(jab, 3, 0.7) },
    { role: 'main', type: 'curve', d: 'M15 22H29C35.6 22 41 27.4 41 34V37.5', w: 3.6, glass: { solid: true }, k: jab },
    { role: 'main', overlap: true, type: 'line', pts: [[24.5, 11.5], [15, 22], [24.5, 32.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[27, 9], [12, 22], [27, 35], [23, 22]], round: 2.4 }] }, k: jab },
  ],
  // The post goes out of the tray
  outbox: [
    { role: 'main', type: 'path', d: 'M8 30L12.6 18.3C13.2 16.9 14.5 16 16 16H32C33.5 16 34.8 16.9 35.4 18.3L40 30V37.5C40 40 38 42 35.5 42H12.5C10 42 8 40 8 37.5Z', pivot: [24, 42], k: [[2, {}, 'in'], [6, { s: [1.03, 0.96] }, 'out'], [18, {}]] },
    { role: 'accent', type: 'curve', d: 'M11 30.5H17.2C18 30.5 18.6 31 18.9 31.7C19.7 33.6 21.7 35 24 35S28.3 33.6 29.1 31.7C29.4 31 30 30.5 30.8 30.5H37', w: 2.6 },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 25], [24, 5.5]], w: 3.6 }, { type: 'line', pts: [[17, 12], [24, 5], [31, 12]], w: 3.6 }], glass: { solid: true, parts: [{ type: 'line', pts: [[24, 25], [24, 5.5]], w: 4.6 }, { type: 'line', pts: [[17, 12], [24, 5], [31, 12]], w: 4.6 }] }, k: rise },
  ],
  // A draft: the pencil writes another line on the page
  drafts: [
    { role: 'main', type: 'rect', x: 6, y: 5, w: 28, h: 38, r: 5.5 },
    { role: 'accent', type: 'line', pts: [[12, 14], [28, 14]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[12, 21.5], [22, 21.5]], w: 2.6, k: drawOn(14, 12) },
    { role: 'tint', type: 'poly', pts: [[24.5, 33.5], [29.5, 38.5], [22.5, 40.5]], round: 1, pivot: [23, 40], k: pencilWrite },
    { role: 'main', type: 'poly', pts: [[38.5, 19.5], [43.5, 24.5], [30.5, 37.5], [25.5, 32.5]], round: 1.8, pivot: [23, 40], k: pencilWrite },
  ],
  // A text arrives: the bubble pops out of the phone
  sms: [
    { role: 'main', type: 'rect', x: 4, y: 14, w: 19, h: 30, r: 5.5, pivot: [13.5, 29], k: buzz },
    { role: 'accent', type: 'line', pts: [[10.5, 38.5], [16.5, 38.5]], w: 2.6, pivot: [13.5, 29], k: buzz },
    { role: 'main', type: 'path', d: 'M27 4H38C41.3 4 44 6.7 44 10V15.5C44 18.8 41.3 21.5 38 21.5H31.5L27.2 25C26 26 24.3 25 24.5 23.5L24.8 21C22.6 20.1 21 18 21 15.5V10C21 6.7 23.7 4 27 4Z', pivot: [24.5, 25], k: [[0, {}, 'in'], [6, { s: 0.3, o: 0 }], [8, { s: 0.3, o: 0 }, 'out'], [18, { s: 1.1 }, 'inOut'], [26, {}]] },
  ],
  // A call passed on: the arrow goes off to the right
  'phone-forward': call([{ type: 'line', pts: [[27, 13.5], [41, 13.5]], w: 3.2 }, { type: 'line', pts: [[35.5, 8], [41, 13.5], [35.5, 19]], w: 3.2 }], stepOut),
  // A call ended: the handset is put down and struck through
  'phone-off': [
    { role: 'main', type: 'path', d: HANDSET, pivot: [24, 24], k: muffled },
    slash([[40.5, 7], [7, 40.5]], 8),
  ],
  // A call coming in: the arrow arrives at the handset
  'phone-incoming': call([{ type: 'line', pts: [[40, 8], [29.5, 18.5]], w: 3.2 }, { type: 'line', pts: [[29, 10.5], [29, 19], [37.5, 19]], w: 3.2 }], [[0, {}, 'in'], [6, { dx: 4, dy: -4 }, 'out'], [16, { dx: -1.5, dy: 1.5 }, 'inOut'], [24, {}]]),
  // A call going out: the arrow leaves it
  'phone-outgoing': call([{ type: 'line', pts: [[29, 19], [39.5, 8.5]], w: 3.2 }, { type: 'line', pts: [[31.5, 8], [40, 8], [40, 16.5]], w: 3.2 }], shootOut),
  // A call missed: the cross shakes
  'phone-missed': call([{ type: 'line', pts: [[29.5, 8], [39.5, 18]], w: 3.2 }, { type: 'line', pts: [[39.5, 8], [29.5, 18]], w: 3.2 }], shake),
  // The camera is switched off
  'video-off': [
    { role: 'tint', type: 'poly', pts: [[32.5, 21.5], [42.5, 15], [42.5, 33], [32.5, 26.5]], round: 2, k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [16, {}]] },
    { role: 'main', type: 'rect', x: 4.5, y: 11.5, w: 27, h: 25, r: 6.5, k: [[0, {}, 'in'], [6, { s: 0.95 }, 'out'], [16, {}]] },
    slash([[6.5, 6], [41.5, 42]], 8),
  ],
  // The screen is sent out to everyone: the arrow goes up through it
  'screen-share': [
    { role: 'main', type: 'line', pts: [[24, 34.5], [24, 41.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[15.5, 41.5], [32.5, 41.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 6, w: 40, h: 28.5, r: 6, k: [[14, {}, 'in'], [18, { s: 1.03 }, 'out'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 28], [24, 14]], w: 3 }, { type: 'line', pts: [[18, 19.5], [24, 13.5], [30, 19.5]], w: 3 }], k: [[0, {}, 'in'], [6, { dy: 2.5 }, 'in'], [16, { dy: -6, o: 0 }], [17, { dy: 6, o: 0 }, 'out'], [28, { dy: -0.6 }, 'inOut'], [34, {}]] },
  ],
  // A mast sends out its signal
  broadcast: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 19], [15.5, 42.5]], w: 3.6 }, { type: 'line', pts: [[24, 19], [32.5, 42.5]], w: 3.6 }, { type: 'line', pts: [[19, 34], [29, 34]], w: 3.6 }], glass: { rod: 5.2 } },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 17, r: 3.8, glass: { solid: true }, k: pulse(2) },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'curve', d: 'M31.5 9.5C35.6 13.6 35.6 20.4 31.5 24.5', w: 3.4 }, { type: 'curve', d: 'M16.5 9.5C12.4 13.6 12.4 20.4 16.5 24.5', w: 3.4 }], glass: { rod: 5 }, cx: 24, cy: 17, k: [[0, {}, 'linear'], [3, { s: 0.5, o: 0 }], [6, { s: 0.5, o: 0 }, 'out'], [14, { s: 1.08 }, 'inOut'], [22, {}]] },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'curve', d: 'M37.5 4.5C44.3 11.4 44.3 22.6 37.5 29.5', w: 3.4 }, { type: 'curve', d: 'M10.5 4.5C3.7 11.4 3.7 22.6 10.5 29.5', w: 3.4 }], glass: { rod: 5 }, cx: 24, cy: 17, k: [[0, {}, 'linear'], [3, { s: 0.6, o: 0 }], [12, { s: 0.6, o: 0 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
  ],
  // A podcast: the microphone speaks and its sound goes out either side
  podcast: [
    { role: 'main', type: 'line', pts: [[24, 31], [24, 42]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[16.5, 42.5], [31.5, 42.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 17.5, y: 6, w: 13, h: 25.5, r: 6.5, k: [[0, {}, 'in'], [6, { s: [1.08, 0.96] }, 'out'], [14, { s: [0.96, 1.03] }, 'inOut'], [22, { s: [1.05, 0.98] }, 'inOut'], [32, {}]] },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'curve', d: 'M37 9.5C41.3 14.6 41.3 22.9 37 28', w: 3.4 }, { type: 'curve', d: 'M11 9.5C6.7 14.6 6.7 22.9 11 28', w: 3.4 }], glass: { rod: 5 }, cx: 24, cy: 18.5, k: [[0, {}, 'linear'], [3, { s: 0.6, o: 0 }], [6, { s: 0.6, o: 0 }, 'out'], [14, { s: 1.08 }, 'inOut'], [22, {}]] },
  ],
  // A face that laughs out loud
  laugh: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, pivot: [24, 41], k: [[0, {}, 'inOut'], [5, { dy: -2, r: -4 }, 'inOut'], [10, { dy: 1, r: 4 }, 'inOut'], [15, { dy: -2, r: -3 }, 'inOut'], [20, { dy: 1, r: 3 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'curve', d: 'M14.5 21C15.5 18.8 17 17.8 18.5 17.8S21.5 18.8 22.5 21', w: 2.6, pivot: [24, 41], k: [[0, {}, 'inOut'], [5, { dy: -2, r: -4 }, 'inOut'], [10, { dy: 1, r: 4 }, 'inOut'], [15, { dy: -2, r: -3 }, 'inOut'], [20, { dy: 1, r: 3 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'curve', d: 'M25.5 21C26.5 18.8 28 17.8 29.5 17.8S32.5 18.8 33.5 21', w: 2.6, pivot: [24, 41], k: [[0, {}, 'inOut'], [5, { dy: -2, r: -4 }, 'inOut'], [10, { dy: 1, r: 4 }, 'inOut'], [15, { dy: -2, r: -3 }, 'inOut'], [20, { dy: 1, r: 3 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'path', d: 'M15.5 26.5H32.5C32.5 31.2 28.7 35 24 35S15.5 31.2 15.5 26.5Z', pivot: [24, 41], k: [[0, {}, 'inOut'], [5, { dy: -2, r: -4 }, 'inOut'], [10, { dy: 1, r: 4 }, 'inOut'], [15, { dy: -2, r: -3 }, 'inOut'], [20, { dy: 1, r: 3 }, 'inOut'], [28, {}]] },
  ],
  // A poll: each answer's bar fills to its share
  poll: [
    ...([[11, 27], [24, 17], [37, 22]] as Pt[]).flatMap(([y, len], i): Item[] => [
      { role: 'main', solid: true, type: 'circle', cx: 8, cy: y, r: 3.2, glass: { solid: true } },
      { role: 'main', type: 'rect', x: 15, y: y - 4, w: len, h: 8, r: 4, pivot: [15, y], k: rowFill(8 + 5 * i) },
    ]),
  ],
  // A reply under a message: the line runs down and the answer slides in
  thread: [
    { role: 'main', duo: true, type: 'curve', d: 'M11 19V28C11 30.8 13.2 33 16 33', w: 3.2, glass: { solid: true }, k: drawOn(6, 8) },
    { role: 'main', type: 'rect', x: 4.5, y: 5, w: 31, h: 14.5, r: 6 },
    { role: 'main', type: 'rect', x: 16, y: 26, w: 27.5, h: 14.5, r: 6, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { dx: 6, o: 0 }], [12, { dx: 6, o: 0 }, 'out'], [22, { dx: -1 }, 'inOut'], [28, {}]] },
  ],
  // ---------- files and content, second set ----------
  // A blank file: picked up and put down
  file: [
    { role: 'main', type: 'path', d: FILE, pivot: [24, 42], k: [[0, {}, 'in'], [6, { dy: 1, r: 2 }, 'out'], [16, { dy: -3, r: -4 }, 'inOut'], [28, { dy: 0.5 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'curve', d: 'M26.5 7.5V13.5C26.5 15.4 28.1 17 30 17H36.5', w: 2.8, pivot: [24, 42], k: [[0, {}, 'in'], [6, { dy: 1, r: 2 }, 'out'], [16, { dy: -3, r: -4 }, 'inOut'], [28, { dy: 0.5 }, 'inOut'], [36, {}]] },
  ],
  // Source code: the two brackets open
  'file-code': [...sheet(),
    { role: 'accent', type: 'line', pts: [[21, 25], [16.5, 30], [21, 35]], w: 2.8, k: apart(-1.8, 0) },
    { role: 'accent', type: 'line', pts: [[27, 25], [31.5, 30], [27, 35]], w: 2.8, k: apart(1.8, 0) },
  ],
  // A picture: its sun comes up over the hills
  'file-image': [...sheet(),
    { role: 'accent', type: 'line', pts: [[15.5, 36], [21, 29], [25, 33], [28, 30], [32.5, 36]], w: 2.6, k: drawOn(10, 12) },
    { role: 'accent', type: 'circle', cx: 18.5, cy: 22.5, r: 2.4, k: [[0, {}, 'in'], [6, { dy: 4, o: 0 }], [8, { dy: 4, o: 0 }, 'out'], [20, { dy: -0.8 }, 'inOut'], [28, {}]] },
  ],
  // A film: its play mark jumps
  'file-video': [...sheet(),
    { role: 'accent', type: 'poly', pts: [[20.5, 24.5], [20.5, 36.5], [30.5, 30.5]], round: 1.6, k: [[0, {}, 'in'], [6, { s: 0.75 }, 'out'], [14, { s: 1.2, dx: 1.5 }, 'inOut'], [24, {}]] },
  ],
  // A song: its note hops
  'file-audio': [...sheet(),
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[26.5, 22.5], [26.5, 33.5]], w: 2.8 }, { type: 'circle', cx: 23.2, cy: 33.5, r: 3.4 }, { type: 'line', pts: [[26.5, 22.5], [31, 24.8]], w: 2.8 }], k: quoteHop(4) },
  ],
  // An archive: the zip runs down it
  'file-zip': [...sheet(),
    { role: 'accent', type: 'line', pts: [[21, 21], [21, 23]], w: 3, k: drawOn(6, 3) },
    { role: 'accent', type: 'line', pts: [[21, 26], [21, 28]], w: 3, k: drawOn(10, 3) },
    { role: 'accent', type: 'rect', x: 17.5, y: 31, w: 7, h: 6.5, r: 2, k: [[0, {}, 'in'], [6, { dy: -11 }, 'inOut'], [20, { dy: 1 }, 'inOut'], [26, {}]] },
  ],
  // Searching inside a file: the glass looks over the page
  'file-search': [...sheet(),
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: circleD(30, 30.5, 6.8), w: 3.4 }, { type: 'line', pts: [[35, 35.5], [41.5, 42]], w: 3.4 }], glass: { solid: true }, cx: 31, cy: 31.5, k: [[0, {}, 'inOut'], [10, { dx: -2, dy: -2, r: -6 }, 'inOut'], [20, { dx: 2, dy: -2.5, r: 4 }, 'inOut'], [30, { dx: 2, dy: 1.5, r: 6 }, 'inOut'], [40, {}]] },
  ],
  // A protected file: the padlock closes on it
  'file-lock': [...sheet(),
    { role: 'main', type: 'curve', d: 'M28.5 31V27.5C28.5 25 30.5 23 33 23S37.5 25 37.5 27.5V31', w: 3, glass: { solid: true }, k: [[4, {}, 'in'], [10, { dy: -3.5 }, 'out'], [18, { dy: 0.6 }, 'in'], [24, {}]] },
    { role: 'main', type: 'rect', x: 24.5, y: 30.5, w: 17, h: 13, r: 3.6, glass: { solid: true }, pivot: [33, 43.5], k: [[16, {}, 'in'], [20, { s: [1.06, 0.9] }, 'out'], [28, {}]] },
  ],
  // A person's file: a CV, a profile on paper
  'file-user': [...sheet(),
    { role: 'accent', type: 'circle', cx: 24, cy: 26, r: 3.6, k: headBob },
    { role: 'accent', type: 'curve', d: 'M17.5 36.5C18.2 33.2 20.8 31.5 24 31.5S29.8 33.2 30.5 36.5', w: 2.6, pivot: [24, 36.5], k: shoulders },
  ],
  // An open folder: its front falls open
  'folder-open': [
    { role: 'main', type: 'poly', pts: [[6, 9], [15.6, 9], [19.6, 13.5], [37, 13.5], [37, 37], [6, 37]], round: 2 },
    { role: 'tint', overlap: true, type: 'poly', pts: [[12.5, 21.5], [45, 21.5], [39.5, 40], [5.5, 40]], round: 2.8, pivot: [24, 40], k: [[0, {}, 'in'], [8, { s: [0.94, 1.12] }, 'out'], [22, { s: [1.02, 0.94] }, 'inOut'], [32, {}]] },
  ],
  // A locked folder
  'folder-lock': [...folderShut(),
    { role: 'accent', type: 'curve', d: 'M20.5 28.5V26.3C20.5 24.5 22.1 23 24 23S27.5 24.5 27.5 26.3V28.5', w: 2.6, k: [[4, {}, 'in'], [10, { dy: -2.5 }, 'out'], [18, { dy: 0.5 }, 'in'], [24, {}]] },
    { role: 'accent', type: 'rect', x: 18, y: 28, w: 12, h: 9, r: 2.4, pivot: [24, 37], k: [[16, {}, 'in'], [20, { s: [1.08, 0.9] }, 'out'], [28, {}]] },
  ],
  // Searching a folder
  'folder-search': [...folderShut(),
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: circleD(22.8, 28.6, 4.8), w: 2.6 }, { type: 'line', pts: [[26.3, 32.1], [30.2, 36]], w: 2.6 }], cx: 24, cy: 30, k: [[0, {}, 'inOut'], [10, { dx: -2, dy: -1, r: -8 }, 'inOut'], [20, { dx: 2.5, dy: -0.5, r: 6 }, 'inOut'], [30, { dx: 1, dy: 1 }, 'inOut'], [38, {}]] },
  ],
  // A shared folder: someone in it nods
  'folder-user': [...folderShut(),
    { role: 'accent', type: 'circle', cx: 24, cy: 26.5, r: 3.2, k: headBob },
    { role: 'accent', type: 'curve', d: 'M18.3 36.2C18.9 33.2 21.2 31.6 24 31.6S29.1 33.2 29.7 36.2', w: 2.6, pivot: [24, 36.2], k: shoulders },
  ],
  // A stack of folders: the front one gives and the one behind shifts
  folders: [
    { role: 'tint', type: 'poly', pts: [[14, 5], [22.6, 5], [26.2, 9], [44, 9], [44, 30], [14, 30]], round: 2, k: pageNudge },
    { role: 'main', type: 'poly', pts: [[5, 14], [14.6, 14], [18.6, 18.5], [37, 18.5], [37, 41], [5, 41]], round: 2 },
    { role: 'tint', overlap: true, type: 'rect', x: 3.5, y: 24, w: 35, h: 18.5, r: 4.5, pivot: [21, 42.5], k: flapOpen },
  ],
  // A spiral notebook: the wire rattles and a line is written
  notebook: [
    { role: 'main', type: 'rect', x: 10.5, y: 5, w: 30, h: 38, r: 5.5 },
    ...[11.5, 20, 28.5, 37].map((y, i): Item => ({ role: 'tint', type: 'rect', x: 5.5, y: y - 2, w: 9.5, h: 4, r: 2, glass: { solid: true }, k: [[2 + 2 * i, {}, 'inOut'], [6 + 2 * i, { dx: -1.5 }, 'inOut'], [10 + 2 * i, { dx: 1 }, 'inOut'], [16 + 2 * i, {}]] })),
    { role: 'accent', type: 'line', pts: [[21, 15.5], [34, 15.5]], w: 2.6, k: drawOn(10, 8) },
    { role: 'accent', type: 'line', pts: [[21, 22.5], [29.5, 22.5]], w: 2.6, k: drawOn(15, 6) },
  ],
  // A closed book, picked up by a corner and set down
  'book-closed': [
    { role: 'main', type: 'rect', x: 8.5, y: 5, w: 31, h: 38, r: 5, pivot: [24, 43], k: [[0, {}, 'in'], [6, { r: 3 }, 'out'], [16, { r: -6, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[16, 6.5], [16, 41.5]], w: 2.6, pivot: [24, 43], k: [[0, {}, 'in'], [6, { r: 3 }, 'out'], [16, { r: -6, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[22, 15], [32.5, 15]], w: 2.6, pivot: [24, 43], k: [[0, {}, 'in'], [6, { r: 3 }, 'out'], [16, { r: -6, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[22, 21.5], [28.5, 21.5]], w: 2.6, pivot: [24, 43], k: [[0, {}, 'in'], [6, { r: 3 }, 'out'], [16, { r: -6, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
  ],
  // Books on a shelf: one is pushed back among the others
  library: [
    { role: 'main', type: 'line', pts: [[4, 43.8], [44, 43.8]], w: 3.2 },
    { role: 'main', type: 'rect', x: 6, y: 8, w: 8.5, h: 30.5, r: 2.6 },
    { role: 'tint', type: 'rect', x: 16.5, y: 13, w: 7.5, h: 25.5, r: 2.6, k: [[0, {}, 'in'], [6, { dy: -5 }, 'out'], [16, { dy: 0.8 }, 'in'], [22, {}]] },
    { role: 'main', type: 'rect', x: 26, y: 5, w: 8.5, h: 33.5, r: 2.6 },
    { role: 'tint', type: 'rect', x: 35.5, y: 12.5, w: 7.5, h: 26, r: 2.6, rot: 12, pivot: [43, 38.5], k: [[14, {}, 'in'], [20, { r: 5 }, 'out'], [28, { r: -2 }, 'inOut'], [36, {}]] },
  ],
  // A ring binder: its rings snap
  binder: [
    { role: 'main', type: 'rect', x: 7, y: 5, w: 34, h: 38, r: 5, pivot: [7, 24], k: [[0, {}, 'in'], [6, { s: [0.94, 1.02] }, 'out'], [14, { s: [1.03, 0.99] }, 'inOut'], [22, {}]] },
    { role: 'accent', type: 'line', pts: [[18.5, 6.5], [18.5, 41.5]], w: 2.6 },
    { role: 'accent', type: 'circle', cx: 12.8, cy: 15, r: 2.2, k: dayPop(6) },
    { role: 'accent', type: 'circle', cx: 12.8, cy: 33, r: 2.2, k: dayPop(6) },
    { role: 'accent', type: 'rect', x: 23.5, y: 12, w: 12.5, h: 7.5, r: 2.2, k: [[10, {}, 'in'], [16, { s: 1.1 }, 'out'], [26, {}]] },
  ],
  // A scroll unrolls and its words appear
  scroll: [
    { role: 'main', type: 'rect', x: 9, y: 8, w: 30, h: 31, r: 3, pivot: [24, 8], k: [[0, {}, 'in'], [6, { s: [1, 0.3] }, 'out'], [22, { s: [1, 1.03] }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[15, 19.5], [33, 19.5]], w: 2.6, k: drawOn(16, 8) },
    { role: 'accent', type: 'line', pts: [[15, 26.5], [28, 26.5]], w: 2.6, k: drawOn(20, 6) },
    { role: 'tint', overlap: true, type: 'rect', x: 5, y: 4.5, w: 38, h: 8, r: 4 },
    { role: 'tint', overlap: true, type: 'rect', x: 5, y: 35.5, w: 38, h: 8, r: 4, k: [[0, {}, 'in'], [6, { dy: -21 }, 'out'], [22, { dy: 1 }, 'inOut'], [30, {}]] },
  ],
  // A task signed off on a clipboard
  'clipboard-check': [...board(),
    { role: 'accent', type: 'line', pts: [[16, 27.5], [21.5, 33], [32, 21.5]], w: 3.2, k: drawOn(14, 12) },
  ],
  // A list on a clipboard, gone down item by item
  'clipboard-list': [...board(),
    ...[21.5, 28.5, 35.5].flatMap((y, i): Item[] => [
      { role: 'accent', type: 'circle', cx: 15.5, cy: y, r: 1.9, k: dayPop(12 + 5 * i) },
      { role: 'accent', type: 'line', pts: [[20, y], [32.5, y]], w: 2.6, k: drawOn(14 + 5 * i, 8) },
    ]),
  ],
  // A name signed along the line
  signature: [
    { role: 'main', duo: true, type: 'line', pts: [[6, 40.5], [42, 40.5]], w: 3, glass: { rod: 4.6 } },
    { role: 'main', type: 'curve', d: 'M6 30C9 22 13 14.5 15.5 16C18.5 18 11 33 14.5 33.5C18 34 20.5 21 24 21.5C27 22 23.5 31 27 31C30 31 31.5 25.5 34.5 25.5C37 25.5 36.5 29.5 42 28', w: 3.4, glass: { rod: 5 }, k: drawOn(4, 22) },
  ],
  // A rubber stamp comes down and leaves its mark
  stamp: [
    { role: 'tint', duo: true, type: 'line', pts: [[10, 42], [38, 42]], w: 3.2, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { o: 0, s: [0.5, 1] }], [14, { o: 0, s: [0.5, 1] }, 'out'], [20, {}]] },
    { role: 'main', type: 'path', d: 'M24 4.5C28.4 4.5 32 7.9 32 12C32 15 30 17 29 20C28.5 21.5 28.5 23.5 28.5 26.5H19.5C19.5 23.5 19.5 21.5 19 20C18 17 16 15 16 12C16 7.9 19.6 4.5 24 4.5Z', pivot: [24, 36], k: [[0, {}, 'in'], [6, { dy: -5 }, 'in'], [14, { dy: 2, s: [1.04, 0.94] }, 'out'], [22, { dy: -0.5 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 8, y: 26, w: 32, h: 10, r: 3.6, pivot: [24, 36], k: [[0, {}, 'in'], [6, { dy: -5 }, 'in'], [14, { dy: 2, s: [1.04, 0.94] }, 'out'], [22, { dy: -0.5 }, 'inOut'], [30, {}]] },
  ],
  // A certificate: the seal is pressed on and its lines are written
  certificate: [
    { role: 'main', type: 'rect', x: 4, y: 6, w: 40, h: 29, r: 5 },
    { role: 'accent', type: 'line', pts: [[11, 14.5], [29, 14.5]], w: 2.6, k: drawOn(4, 10) },
    { role: 'accent', type: 'line', pts: [[11, 21.5], [22, 21.5]], w: 2.6, k: drawOn(10, 8) },
    { role: 'tint', type: 'poly', pts: [[29, 33], [28, 44], [33, 40.5], [38, 44], [37, 33]], round: 1.2, k: [[16, {}, 'in'], [22, { dy: -2 }, 'out'], [30, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 33, cy: 29.5, r: 6.8, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { s: 0 }], [14, { s: 0 }, 'out'], [22, { s: 1.25 }, 'inOut'], [30, {}]] },
  ],
  // A report: its bars grow
  'file-chart': [...sheet(),
    { role: 'accent', type: 'line', pts: [[18, 36.5], [18, 31]], w: 3, origin: 'bottom', k: barGrow(4) },
    { role: 'accent', type: 'line', pts: [[24, 36.5], [24, 24.5]], w: 3, origin: 'bottom', k: barGrow(9) },
    { role: 'accent', type: 'line', pts: [[30, 36.5], [30, 28]], w: 3, origin: 'bottom', k: barGrow(14) },
  ],
  // ---------- data and development, second set ----------
  // Curly braces draw apart to make room
  braces: [
    { role: 'main', type: 'curve', d: 'M18 7C13.5 7 12 9.5 12 13V18.5C12 21.5 10 24 7 24C10 24 12 26.5 12 29.5V35C12 38.5 13.5 41 18 41', w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dx: 1.5 }, 'out'], [16, { dx: -3.5 }, 'in'], [24, { dx: 0.8 }, 'out'], [32, {}]] },
    { role: 'main', type: 'curve', d: 'M30 7C34.5 7 36 9.5 36 13V18.5C36 21.5 38 24 41 24C38 24 36 26.5 36 29.5V35C36 38.5 34.5 41 30 41', w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [16, { dx: 3.5 }, 'in'], [24, { dx: -0.8 }, 'out'], [32, {}]] },
  ],
  // Square brackets close on what is inside
  brackets: [
    { role: 'main', type: 'line', pts: [[18, 7], [10, 7], [10, 41], [18, 41]], w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dx: -2 }, 'in'], [14, { dx: 4 }, 'out'], [20, { dx: -0.8 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'line', pts: [[30, 7], [38, 7], [38, 41], [30, 41]], w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dx: 2 }, 'in'], [14, { dx: -4 }, 'out'], [20, { dx: 0.8 }, 'inOut'], [28, {}]] },
  ],
  // A commit is pinned to the line of history
  'git-commit': [
    { role: 'main', type: 'line', pts: [[4, 24], [44, 24]], w: 3.4, glass: { solid: true }, k: drawOn(4, 10) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 7.5, glass: { solid: false }, k: [[0, {}, 'linear'], [3, { s: 0 }], [10, { s: 0 }, 'out'], [18, { s: 1.25 }, 'inOut'], [26, {}]] },
  ],
  // A branch runs back in and is merged
  'git-merge': [
    { role: 'main', type: 'line', pts: [[13, 15.5], [13, 32.5]], w: 3.4, glass: { solid: true } },
    { role: 'main', overlap: true, type: 'curve', d: 'M13 15.5C13 23.5 19.5 29 29.5 29', w: 3.4, glass: { solid: true }, k: drawOn(6, 14) },
    node(13, 10), node(13, 38),
    node(35, 29, [[0, {}, 'linear'], [3, { s: 0 }], [16, { s: 0 }, 'out'], [24, { s: 1.25 }, 'inOut'], [32, {}]]),
  ],
  // A change is offered: its arrow runs up and across to the branch
  'git-pull-request': [
    { role: 'main', type: 'line', pts: [[13, 15.5], [13, 32.5]], w: 3.4, glass: { solid: true } },
    { role: 'main', type: 'curve', d: 'M35 32.5V16C35 12.7 32.3 10 29 10H23.5', w: 3.4, glass: { solid: true }, k: drawOn(6, 12) },
    { role: 'main', overlap: true, type: 'line', pts: [[28, 5], [23, 10], [28, 15]], w: 3.4, glass: { rod: 5 }, k: land(14) },
    node(13, 10), node(13, 38), node(35, 38),
  ],
  // A hook swings on its line, waiting for a catch
  webhook: [
    { role: 'main', solid: true, type: 'circle', cx: 30, cy: 7, r: 3.2, glass: { solid: true } },
    { role: 'main', type: 'curve', d: 'M30 10V27.5C30 33.9 24.9 39 18.5 39S8 34.4 8 28.5V26', w: 3.6, glass: { rod: 5.4 }, pivot: [30, 7], k: pendulum },
    { role: 'main', overlap: true, type: 'line', pts: [[8, 26], [13.5, 30.5]], w: 3.6, glass: { rod: 5.4 }, pivot: [30, 7], k: pendulum },
  ],
  // A function: the f is written and its x arrives
  function: [
    { role: 'main', type: 'curve', d: 'M22.5 9C19 9 16.5 11 16.5 14.5V35C16.5 38 14.5 40.5 11 40.5', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 12) },
    { role: 'main', overlap: true, type: 'line', pts: [[10.5, 20.5], [22.5, 20.5]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(10, 5) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[27, 22], [39, 36]], w: 3.4 }, { type: 'line', pts: [[39, 22], [27, 36]], w: 3.4 }], glass: { solid: true }, cx: 33, cy: 29, k: land(16) },
  ],
  // A variable: the x turns between its brackets
  variable: [
    { role: 'main', type: 'curve', d: 'M13 7C8.5 12 6.5 18 6.5 24S8.5 36 13 41', w: 3.6, glass: { rod: 5.4 }, k: apart(-2.5, 0) },
    { role: 'main', type: 'curve', d: 'M35 7C39.5 12 41.5 18 41.5 24S39.5 36 35 41', w: 3.6, glass: { rod: 5.4 }, k: apart(2.5, 0) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[18, 18], [30, 30]], w: 3.6 }, { type: 'line', pts: [[30, 18], [18, 30]], w: 3.6 }], glass: { solid: true }, cx: 24, cy: 24, k: quarterTurn },
  ],
  // Ones and noughts flicker in turn
  binary: [
    { role: 'main', type: 'curve', d: 'M13.5 6C10.5 6 8 8.5 8 11.5V15.5C8 18.5 10.5 21 13.5 21S19 18.5 19 15.5V11.5C19 8.5 16.5 6 13.5 6Z', w: 3.4, glass: { rod: 5 }, k: led(4) },
    { role: 'main', type: 'line', pts: [[29.5, 9.5], [33.5, 6], [33.5, 21]], w: 3.4, glass: { rod: 5 }, k: led(8) },
    { role: 'main', type: 'line', pts: [[10.5, 30.5], [14.5, 27], [14.5, 42]], w: 3.4, glass: { rod: 5 }, k: led(12) },
    { role: 'main', type: 'curve', d: 'M33.0 27C30.0 27 27.5 29.5 27.5 32.5V36.5C27.5 39.5 30.0 42 33.0 42S38.5 39.5 38.5 36.5V32.5C38.5 29.5 36.0 27 33.0 27Z', w: 3.4, glass: { rod: 5 }, k: led(16) },
  ],
  // A network: the links run out from the middle and each node answers
  network: [
    { role: 'main', type: 'line', pts: [[20.5, 20.5], [11, 11]], w: 3.4, glass: { solid: true }, k: drawOn(4, 6) },
    { role: 'main', type: 'line', pts: [[28, 20.8], [37.5, 12]], w: 3.4, glass: { solid: true }, k: drawOn(8, 6) },
    { role: 'main', type: 'line', pts: [[24, 29], [24, 37]], w: 3.4, glass: { solid: true }, k: drawOn(12, 6) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 5.6, glass: { solid: true }, k: pulse(0) },
    { role: 'main', solid: true, type: 'circle', cx: 7.5, cy: 7.5, r: 4.6, glass: { solid: false }, k: land(10) },
    { role: 'main', solid: true, type: 'circle', cx: 40.5, cy: 9, r: 4.6, glass: { solid: false }, k: land(14) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 41, r: 4.6, glass: { solid: false }, k: land(18) },
  ],
  // One step leads to the next: the link runs across and the second box arrives
  workflow: [
    { role: 'main', type: 'rect', x: 4.5, y: 5.5, w: 16, h: 13, r: 3.8 },
    { role: 'main', duo: true, type: 'curve', d: 'M20.5 12H30C33.3 12 35.5 14.5 35.5 17.5V27', w: 3.2, glass: { solid: true }, k: drawOn(6, 12) },
    { role: 'main', duo: true, overlap: true, type: 'line', pts: [[30.5, 23], [35.5, 28], [40.5, 23]], w: 3.2, glass: { solid: true }, k: land(14) },
    { role: 'main', type: 'rect', x: 27.5, y: 31, w: 16, h: 12, r: 3.8, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { s: 0.5, o: 0 }], [20, { s: 0.5, o: 0 }, 'out'], [28, { s: 1.08 }, 'inOut'], [34, {}]] },
  ],
  // A pattern: any character, any number of times. The star turns and the dot hops
  regex: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[28, 7], [28, 33]], w: 3.6 }, { type: 'line', pts: [[16.7, 13.5], [39.3, 26.5]], w: 3.6 }, { type: 'line', pts: [[39.3, 13.5], [16.7, 26.5]], w: 3.6 }], glass: { rod: 5.2 }, cx: 28, cy: 20, k: [[0, {}, 'in'], [6, { r: -12, s: 0.9 }, 'out'], [24, { r: 66, s: 1.06 }, 'inOut'], [32, { r: 60 }]] },
    { role: 'main', solid: true, type: 'circle', cx: 9.5, cy: 37, r: 3.8, glass: { solid: true }, k: quoteHop(8) },
  ],
  // An area chart: the area rises from its axis
  'chart-area': [
    AXES,
    { role: 'main', type: 'poly', pts: [[13.5, 35.5], [13.5, 28], [21, 20], [28, 25], [38.5, 12], [38.5, 35.5]], round: 2, pivot: [26, 35.5], k: [[0, {}, 'in'], [6, { s: [1, 0.3] }, 'out'], [22, { s: [1, 1.06] }, 'inOut'], [30, {}]] },
  ],
  // A doughnut chart: one slice is drawn out
  'chart-donut': [
    { role: 'main', type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 17.5) + circleD(24, 24, 8), k: [[4, {}, 'in'], [12, { dx: -0.8, dy: 0.8, s: 0.96 }, 'out'], [24, { s: 1.03 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'path', d: 'M24 9.5C32 9.5 38.5 16 38.5 24H32.5C32.5 19.3 28.7 15.5 24 15.5Z', pivot: [24, 24], k: [[0, {}, 'in'], [5, { dx: -0.6, dy: 0.6 }, 'out'], [14, { dx: 3, dy: -3, r: 6 }, 'inOut'], [24, { dx: -0.4, dy: 0.4, r: -1 }, 'inOut'], [32, {}]] },
  ],
  // A scatter plot: the points fall into place
  'chart-scatter': [
    AXES,
    ...([[16, 31], [21, 22.5], [27, 28], [31.5, 16], [37.5, 21]] as Pt[]).map(([cx, cy], i): Item => ({ role: 'main', solid: true, type: 'circle', cx, cy, r: 2.8, glass: { solid: true }, k: slot(4 + 3 * i, 0, -3) })),
  ],
  // Candles on a price chart, set one by one
  candlestick: [
    ...([[12, 8, 38, 14, 14, 'main'], [24, 12, 42, 22, 14, 'tint'], [36, 5, 33, 9, 16, 'main']] as [number, number, number, number, number, 'main' | 'tint'][]).flatMap(([x, y0, y1, by, bh, role], i): Item[] => [
      { role: 'main', type: 'line', pts: [[x, y0], [x, y1]], w: 3, glass: { solid: true } },
      { role, overlap: true, type: 'rect', x: x - 4.5, y: by, w: 9, h: bh, r: 2.6, k: column(4 + 6 * i) },
    ]),
  ],
  // A funnel: each stage drops onto the one below
  funnel: [
    { role: 'main', type: 'rect', x: 5, y: 6.5, w: 38, h: 9.5, r: 4.2, k: stack(0) },
    { role: 'main', type: 'rect', x: 10.5, y: 19.3, w: 27, h: 9.5, r: 4.2, glass: { solid: true }, k: stack(5) },
    { role: 'main', type: 'rect', x: 16.5, y: 32, w: 15, h: 9.5, r: 4.2, k: stack(10) },
  ],
  // A container is lifted, swung and set down
  container: [
    { role: 'main', type: 'rect', x: 4, y: 11.5, w: 40, h: 25, r: 4.5, cx: 24, cy: 24, k: hoist },
    { role: 'accent', type: 'group', parts: [12, 18, 24, 30, 36].map((x) => ({ type: 'line' as const, pts: [[x, 17.5], [x, 30.5]] as Pt[], w: 2.6 })), cx: 24, cy: 24, k: hoist },
  ],
  // A spreadsheet: the selected cell steps across, then down, then home
  spreadsheet: [
    { role: 'main', type: 'rect', x: 5, y: 6, w: 38, h: 36, r: 6.5 },
    { role: 'accent', type: 'line', pts: [[10, 18], [38, 18]], w: 2.4 },
    { role: 'accent', type: 'line', pts: [[10, 30], [38, 30]], w: 2.4 },
    { role: 'accent', type: 'line', pts: [[19.5, 11], [19.5, 37]], w: 2.4 },
    { role: 'accent', type: 'rect', x: 22.5, y: 20.8, w: 6.5, h: 6.4, r: 1.8, k: [[0, {}, 'inOut'], [8, { dx: 8 }, 'inOut'], [16, { dx: 8 }, 'inOut'], [24, { dx: 8, dy: 9.5 }, 'inOut'], [32, { dx: 8, dy: 9.5 }, 'inOut'], [42, {}]] },
  ],
  // A backup: the copy goes down into the drive, and its light answers
  backup: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 4.5], [24, 20]], w: 3.6 }, { type: 'line', pts: [[17, 13.5], [24, 20.5], [31, 13.5]], w: 3.6 }], glass: { solid: true, parts: [{ type: 'line', pts: [[24, 4.5], [24, 20]], w: 4.6 }, { type: 'line', pts: [[17, 13.5], [24, 20.5], [31, 13.5]], w: 4.6 }] }, k: drop },
    { role: 'main', type: 'rect', x: 5, y: 26, w: 38, h: 16, r: 5.5, pivot: [24, 42], k: [[14, {}, 'in'], [18, { s: [1.03, 0.94] }, 'out'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 12.5, cy: 34, r: 2.3, k: led(18) },
    { role: 'accent', type: 'line', pts: [[27, 34], [36, 34]], w: 2.6 },
  ],
  // A drive at work: it shivers and its lights blink
  'hard-drive': [
    { role: 'main', type: 'path', d: 'M11.5 9H36.5C38.3 9 39.9 10.2 40.4 11.9L44 25V34.5C44 37.5 41.5 40 38.5 40H9.5C6.5 40 4 37.5 4 34.5V25L7.6 11.9C8.1 10.2 9.7 9 11.5 9Z', k: rattle },
    { role: 'accent', type: 'line', pts: [[7.5, 26], [40.5, 26]], w: 2.6, k: rattle },
    { role: 'accent', type: 'circle', cx: 35.5, cy: 33, r: 2.3, k: led(4) },
    { role: 'accent', type: 'circle', cx: 28.5, cy: 33, r: 2.3, k: led(10) },
  ],
  // A memory module is pressed into its slot
  memory: [
    { role: 'main', type: 'group', parts: [9, 15, 21, 27, 33, 39].map((x) => ({ type: 'line' as const, pts: [[x, 32], [x, 37.5]] as Pt[], w: 2.8 })), glass: { solid: true }, k: plugIn },
    { role: 'main', type: 'rect', x: 4, y: 12.5, w: 40, h: 19.5, r: 3.6, k: plugIn },
    { role: 'accent', type: 'rect', x: 9.5, y: 17.5, w: 7, h: 9.5, r: 1.8, k: plugIn },
    { role: 'accent', type: 'rect', x: 20.5, y: 17.5, w: 7, h: 9.5, r: 1.8, k: plugIn },
    { role: 'accent', type: 'rect', x: 31.5, y: 17.5, w: 7, h: 9.5, r: 1.8, k: plugIn },
  ],
  // A USB stick goes into its port
  usb: [
    { role: 'tint', type: 'rect', x: 16.5, y: 3, w: 15, h: 13.5, r: 2.4, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [8, { dx: -3, dy: 3 }, 'out'], [16, { dx: 2, dy: -2 }, 'in'], [22, { dx: -0.4, dy: 0.4 }, 'out'], [30, {}]] },
    { role: 'accent', type: 'rect', x: 19.6, y: 7, w: 3.2, h: 4, r: 0.8, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [8, { dx: -3, dy: 3 }, 'out'], [16, { dx: 2, dy: -2 }, 'in'], [22, { dx: -0.4, dy: 0.4 }, 'out'], [30, {}]] },
    { role: 'accent', type: 'rect', x: 25.2, y: 7, w: 3.2, h: 4, r: 0.8, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [8, { dx: -3, dy: 3 }, 'out'], [16, { dx: 2, dy: -2 }, 'in'], [22, { dx: -0.4, dy: 0.4 }, 'out'], [30, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 13, y: 15.5, w: 22, h: 29, r: 6, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [8, { dx: -3, dy: 3 }, 'out'], [16, { dx: 2, dy: -2 }, 'in'], [22, { dx: -0.4, dy: 0.4 }, 'out'], [30, {}]] },
  ],
  // A cookie with a bite out of it: it rocks as it is bitten
  cookie: [
    { role: 'main', type: 'poly', pts: crescent([24, 24], 17.5, [38, 9], 7.5), round: 1.2, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 16.5, cy: 18.5, r: 2.5, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 27, cy: 24.5, r: 2.3, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 17.5, cy: 30.5, r: 2.3, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 29.5, cy: 34, r: 2.1, pivot: [24, 41.5], k: wobble },
  ],
  // An endpoint between its brackets: they close on it and it answers
  api: [
    { role: 'main', type: 'line', pts: [[14.5, 13], [4, 24], [14.5, 35]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[17, 9.5], [1.5, 24], [17, 38.5], [12, 24]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'in'], [14, { dx: 2.5 }, 'out'], [20, { dx: -0.5 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'line', pts: [[33.5, 13], [44, 24], [33.5, 35]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[31, 9.5], [46.5, 24], [31, 38.5], [36, 24]], round: 2.4 }] }, k: [[0, {}, 'in'], [6, { dx: 2.5 }, 'in'], [14, { dx: -2.5 }, 'out'], [20, { dx: 0.5 }, 'inOut'], [28, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 5.4, glass: { solid: true }, k: [[10, {}, 'in'], [14, { s: 0.8 }, 'out'], [22, { s: 1.25 }, 'inOut'], [30, {}]] },
  ],
  // ---------- money and shopping, second set ----------
  // A dollar sign: the S is written and its bar comes down through it
  dollar: [
    { role: 'main', type: 'curve', d: 'M33 14.5C31.5 11.5 28.2 9.8 24 9.8C18.6 9.8 15.2 12.6 15.2 16.8C15.2 26.2 32.8 21.6 32.8 31.4C32.8 35.8 29.2 39 24 39C19.6 39 16.2 37.4 14.4 34.8', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 4.5], [24, 43.5]], w: 3.6, glass: { solid: true }, k: strike(24, 0, -9) },
  ],
  // A euro sign: the C, then its two bars
  euro: [
    { role: 'main', type: 'curve', d: 'M36 12.5C33.6 9.7 30.3 8 26.5 8C19 8 13 15 13 24S19 40 26.5 40C30.3 40 33.6 38.3 36 35.5', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[8, 20], [27, 20]], w: 3.6, glass: { solid: true }, k: strike(22, -8, 0) },
    { role: 'main', overlap: true, type: 'line', pts: [[8, 28], [27, 28]], w: 3.6, glass: { solid: true }, k: strike(26, -8, 0) },
  ],
  // A pound sign, written and crossed
  pound: [
    { role: 'main', type: 'curve', d: 'M34 14C33 10.5 30 8 26.5 8C22 8 19 11.5 19 16V32C19 35.5 17 38.5 13 40H36', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 16) },
    { role: 'main', overlap: true, type: 'line', pts: [[12, 25], [28, 25]], w: 3.6, glass: { solid: true }, k: strike(24, -8, 0) },
  ],
  // A yen sign: the Y, then its two bars
  yen: [
    { role: 'main', type: 'line', pts: [[12, 7], [24, 23], [36, 7]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 10) },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 23], [24, 41]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(10, 8) },
    { role: 'main', overlap: true, type: 'line', pts: [[14, 25.5], [34, 25.5]], w: 3.6, glass: { solid: true }, k: strike(20, 8, 0) },
    { role: 'main', overlap: true, type: 'line', pts: [[14, 32.5], [34, 32.5]], w: 3.6, glass: { solid: true }, k: strike(24, -8, 0) },
  ],
  // A bitcoin sign: the B is written and its four ticks arrive
  bitcoin: [
    { role: 'main', type: 'curve', d: 'M15 24H27C30.9 24 34 20.6 34 16.5S30.9 9 27 9H15V39H28.5C32.6 39 36 35.6 36 31.5S32.6 24 28.5 24', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 16) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 4.5], [20, 9]], w: 3.6 }, { type: 'line', pts: [[27, 4.5], [27, 9]], w: 3.6 }], glass: { solid: true }, k: strike(22, 0, -5) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 39], [20, 43.5]], w: 3.6 }, { type: 'line', pts: [[27, 39], [27, 43.5]], w: 3.6 }], glass: { solid: true }, k: strike(22, 0, 5) },
  ],
  // A coin drops into the piggy bank, and the pig gives a little
  'piggy-bank': [
    { role: 'main', solid: true, type: 'circle', cx: 28.5, cy: 5.5, r: 3.6, glass: { solid: true }, k: drop },
    { role: 'main', type: 'path', d: 'M27 12C35.3 12 42 17.2 42 24C42 27.6 40.1 30.8 37 33V38.5C37 39.9 35.9 41 34.5 41H32C30.6 41 29.5 39.9 29.5 38.5V36.6C28.7 36.7 27.9 36.8 27 36.8H23.5V38.5C23.5 39.9 22.4 41 21 41H18.5C17.1 41 16 39.9 16 38.5V34.2C13.6 32.7 11.8 30.6 10.8 28H8C6.6 28 5.5 26.9 5.5 25.5V22.5C5.5 21.1 6.6 20 8 20H10.8C11.6 18 13 16.3 14.8 15L14 9.5C17.3 9.5 20 10.6 21.8 12.6C23.4 12.2 25.2 12 27 12Z', pivot: [24, 41], k: [[14, {}, 'in'], [18, { s: [1.04, 0.95] }, 'out'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[25, 17.5], [32, 17.5]], w: 2.6 },
    { role: 'accent', type: 'circle', cx: 17, cy: 22, r: 1.9 },
  ],
  // The dial of a safe is turned
  safe: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[12.5, 40], [12.5, 43.5]], w: 3.6 }, { type: 'line', pts: [[35.5, 40], [35.5, 43.5]], w: 3.6 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 5, w: 36, h: 35, r: 6 },
    { role: 'accent', hole: true, type: 'circle', cx: 22, cy: 22.5, r: 7.2 },
    { role: 'accent', type: 'line', pts: [[22, 22.5], [22, 17.5]], w: 2.6, pivot: [22, 22.5], k: keyTurn },
    { role: 'accent', type: 'line', pts: [[36, 17.5], [36, 27.5]], w: 2.8 },
  ],
  // Money comes back: the ring winds backwards round the coin
  refund: [
    { role: 'main', type: 'curve', d: 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -58, 268) }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6, glass: { solid: true, parts: [{ type: 'curve', d: 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24', w: 3.4 }, { type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6 }] }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M27.8 19.5C27 18.3 25.6 17.6 24 17.6C21.8 17.6 20.3 18.9 20.3 20.7C20.3 24.8 27.7 22.8 27.7 27.1C27.7 29 26.2 30.4 24 30.4C22.2 30.4 20.8 29.7 20 28.5', w: 2.8 }, { type: 'line', pts: [[24, 15.2], [24, 17.6]], w: 2.8 }, { type: 'line', pts: [[24, 30.4], [24, 32.8]], w: 2.8 }], glass: { solid: true }, cx: 24, cy: 24, k: [[18, {}, 'in'], [24, { s: 0.85 }, 'out'], [32, { s: 1.15 }, 'inOut'], [40, {}]] },
  ],
  // Two coins change places
  exchange: [
    { role: 'main', duo: true, type: 'curve', d: 'M29 7.5C34.5 8 39 12 40 17.5', w: 3.2, glass: { solid: true }, k: drawOn(4, 10) },
    { role: 'main', duo: true, type: 'curve', d: 'M19 40.5C13.5 40 9 36 8 30.5', w: 3.2, glass: { solid: true }, k: drawOn(10, 10) },
    { role: 'tint', type: 'circle', cx: 31.5, cy: 30.5, r: 10.5, k: [[0, {}, 'in'], [6, { dx: 1, dy: 1 }, 'out'], [18, { dx: -4, dy: -4 }, 'inOut'], [30, { dx: 0.6, dy: 0.6 }, 'inOut'], [38, {}]] },
    { role: 'main', type: 'circle', cx: 16.5, cy: 17.5, r: 10.5, k: [[0, {}, 'in'], [6, { dx: -1, dy: -1 }, 'out'], [18, { dx: 4, dy: 4 }, 'inOut'], [30, { dx: -0.6, dy: -0.6 }, 'inOut'], [38, {}]] },
  ],
  // A coupon, shaken loose along its tear line
  coupon: [
    { role: 'main', type: 'path', d: 'M9 11H39C41.8 11 44 13.2 44 16V19.5C41.5 19.5 39.5 21.5 39.5 24S41.5 28.5 44 28.5V32C44 34.8 41.8 37 39 37H9C6.2 37 4 34.8 4 32V28.5C6.5 28.5 8.5 26.5 8.5 24S6.5 19.5 4 19.5V16C4 13.2 6.2 11 9 11Z', pivot: [24, 37], k: wobble },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[16.5, 15.5], [16.5, 18]], w: 2.6 }, { type: 'line', pts: [[16.5, 22.7], [16.5, 25.3]], w: 2.6 }, { type: 'line', pts: [[16.5, 30], [16.5, 32.5]], w: 2.6 }], pivot: [24, 37], k: wobble },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24.5, 29.5], [33.5, 18.5]], w: 2.6 }, { type: 'circle', cx: 24.8, cy: 19.6, r: 2.1 }, { type: 'circle', cx: 33.2, cy: 28.4, r: 2.1 }], pivot: [24, 37], k: wobble },
  ],
  // Two price tags swing on their strings, one after the other
  tags: [
    { role: 'tint', type: 'poly', pts: [[14, 5], [28, 5], [44, 21], [30, 35], [14, 19]], round: 2.4, pivot: [20.5, 11.5], k: lag(swingTag, 3, 0.7) },
    { role: 'main', type: 'poly', pts: [[4, 13], [18, 13], [34, 29], [20, 43], [4, 27]], round: 2.4, pivot: [10.5, 19.5], k: swingTag },
    { role: 'accent', hole: true, type: 'circle', cx: 10.8, cy: 19.8, r: 3, pivot: [10.5, 19.5], k: swingTag },
  ],
  // A discount: the seal turns a notch and its percent sign swings
  discount: [
    { role: 'main', type: 'poly', pts: starPts(24, 24, 10, 19.8, 16.6), round: 3.2, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -10, s: 0.9 }, 'out'], [24, { r: 40, s: 1.06 }, 'inOut'], [34, { r: 36 }]] },
    { role: 'accent', type: 'line', pts: [[18.5, 29.5], [29.5, 18.5]], w: 3, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -14 }, 'out'], [18, { r: 20 }, 'inOut'], [28, { r: -5 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'circle', cx: 18.6, cy: 18.9, r: 2.4, k: [[2, {}, 'in'], [8, { dy: 1 }, 'out'], [16, { dy: -3 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'circle', cx: 29.4, cy: 29.1, r: 2.4, k: [[8, {}, 'in'], [14, { dy: -1 }, 'out'], [22, { dy: 3 }, 'inOut'], [32, {}]] },
  ],
  // A cash machine pays out
  atm: [
    { role: 'main', type: 'rect', x: 6, y: 4.5, w: 36, h: 31, r: 6 },
    { role: 'accent', type: 'rect', x: 12, y: 10, w: 24, h: 10, r: 2.6, k: led(2) },
    { role: 'accent', type: 'line', pts: [[14, 27], [34, 27]], w: 2.8 },
    { role: 'tint', type: 'rect', x: 16, y: 30.5, w: 16, h: 13, r: 2.4, k: [[0, {}, 'in'], [6, { dy: -9, o: 0 }], [8, { dy: -9, o: 0 }, 'out'], [24, { dy: 1 }, 'inOut'], [30, {}]] },
  ],
  // A shopping basket swings on its handle
  basket: [
    { role: 'main', duo: true, type: 'curve', d: 'M14 19C14 12 18.5 7 24 7S34 12 34 19', w: 3.4, glass: { rod: 5 }, pivot: [24, 7], k: carry },
    { role: 'main', type: 'poly', pts: [[5.5, 18.5], [42.5, 18.5], [38.5, 41], [9.5, 41]], round: 3.2, pivot: [24, 7], k: carry },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[17.5, 25], [18.5, 34.5]], w: 2.6 }, { type: 'line', pts: [[24, 25], [24, 34.5]], w: 2.6 }, { type: 'line', pts: [[30.5, 25], [29.5, 34.5]], w: 2.6 }], pivot: [24, 7], k: carry },
  ],
  // A box is opened: its two flaps go up
  'box-open': [
    { role: 'tint', type: 'poly', pts: [[7.5, 21], [2.5, 12], [18, 9.5], [22.5, 18.5]], round: 1.8, pivot: [7.5, 21], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [18, { r: -24 }, 'inOut'], [30, { r: 3 }, 'inOut'], [38, {}]] },
    { role: 'tint', type: 'poly', pts: [[40.5, 21], [45.5, 12], [30, 9.5], [25.5, 18.5]], round: 1.8, pivot: [40.5, 21], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 7, y: 20, w: 34, h: 22, r: 4.5, pivot: [24, 42], k: settle },
    { role: 'accent', type: 'line', pts: [[24, 24], [24, 31]], w: 3 },
  ],
  // Boxes stacked: the top one is set down on the other two
  boxes: [
    { role: 'main', type: 'rect', x: 3.5, y: 25.5, w: 19.5, h: 17, r: 3.8, pivot: [13, 42.5], k: [[12, {}, 'in'], [16, { s: [1.03, 0.95] }, 'out'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[13.2, 28.5], [13.2, 33]], w: 2.6 },
    { role: 'main', type: 'rect', x: 25, y: 25.5, w: 19.5, h: 17, r: 3.8, pivot: [35, 42.5], k: [[12, {}, 'in'], [16, { s: [1.03, 0.95] }, 'out'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[34.8, 28.5], [34.8, 33]], w: 2.6 },
    { role: 'tint', type: 'rect', x: 14.2, y: 5.5, w: 19.5, h: 17, r: 3.8, pivot: [24, 22.5], k: touchDown },
  ],
  // A warehouse: its shutter rolls up
  warehouse: [
    { role: 'main', type: 'poly', pts: [[5, 18.5], [24, 6.5], [43, 18.5], [43, 41.5], [5, 41.5]], round: 2.8 },
    ...[25.5, 31, 36.5].map((y, i): Item => ({ role: 'accent', type: 'line', pts: [[14, y], [34, y]], w: 2.6, k: [[2 + 3 * i, {}, 'in'], [8 + 3 * i, { dy: -4, o: 0 }], [9 + 3 * i, { dy: 3, o: 0 }, 'out'], [20 + 3 * i, {}]] })),
  ],
  // A parcel sent back: its arrow winds round
  'return-box': [...parcel(settle),
    { role: 'accent', type: 'curve', d: 'M18.5 24H27.5C30.5 24 33 26.5 33 29.5S30.5 35 27.5 35H22', w: 2.8, cx: 25, cy: 29.5, k: windBack },
    { role: 'accent', type: 'line', pts: [[22.5, 19.8], [18.2, 24], [22.5, 28.2]], w: 2.8, cx: 25, cy: 29.5, k: windBack },
  ],
  // A gift card tips up and its knot twirls
  'gift-card': [
    { role: 'main', type: 'rect', x: 4, y: 10, w: 40, h: 28, r: 5.5, pivot: [24, 38], k: cardTilt },
    { role: 'accent', type: 'line', pts: [[16, 22], [16, 36.5]], w: 2.8, pivot: [24, 38], k: cardTilt },
    { role: 'accent', type: 'line', pts: [[5.5, 22], [42.5, 22]], w: 2.8, pivot: [24, 38], k: cardTilt },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M16 21.5C13.2 17.5 10.3 15.2 9 16.6C7.6 18.2 10.5 20.8 16 21.5Z', w: 2.6 }, { type: 'curve', d: 'M16 21.5C18.8 17.5 21.7 15.2 23 16.6C24.4 18.2 21.5 20.8 16 21.5Z', w: 2.6 }], pivot: [16, 21.5], k: [[4, {}, 'in'], [10, { s: 0.7 }, 'out'], [20, { s: 1.2, r: -6 }, 'inOut'], [28, { r: 3 }, 'inOut'], [36, {}]] },
  ],
  // A card goes into the reader and the keys light
  'card-reader': [
    { role: 'tint', type: 'rect', x: 15.5, y: 34, w: 17, h: 11, r: 2.4, k: [[0, {}, 'in'], [6, { dy: 5 }, 'out'], [16, { dy: -1 }, 'in'], [22, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 10.5, y: 3.5, w: 27, h: 35, r: 5.5 },
    { role: 'accent', type: 'rect', x: 15.5, y: 8.5, w: 17, h: 9, r: 2.2, k: led(16) },
    ...([[18.5, 23.5], [24, 23.5], [29.5, 23.5], [18.5, 29.5], [24, 29.5], [29.5, 29.5]] as Pt[]).map(([cx, cy], i): Item => ({ role: 'accent', type: 'circle', cx, cy, r: 1.8, k: led(4 + 2 * i) })),
  ],
  // The drawer of a cash register springs open
  'cash-register': [
    { role: 'tint', type: 'rect', x: 23, y: 4.5, w: 15, h: 9, r: 2.6, k: led(6) },
    { role: 'main', type: 'rect', x: 9.5, y: 12, w: 29, h: 15, r: 3.8 },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 16, cy: 19.5, r: 1.9 }, { type: 'circle', cx: 22, cy: 19.5, r: 1.9 }, { type: 'circle', cx: 28, cy: 19.5, r: 1.9 }] },
    { role: 'main', type: 'rect', x: 5, y: 27.5, w: 38, h: 14.5, r: 4.5, k: [[0, {}, 'in'], [6, { dy: -1 }, 'in'], [12, { dy: 3.5 }, 'out'], [24, { dy: 3.5 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[19.5, 34.8], [28.5, 34.8]], w: 2.8, k: [[0, {}, 'in'], [6, { dy: -1 }, 'in'], [12, { dy: 3.5 }, 'out'], [24, { dy: 3.5 }, 'inOut'], [34, {}]] },
  ],
  // A payment that comes round again: the two arrows turn half way about the coin
  subscription: [
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M38.5 21C37.2 14 31.2 9 24 9C18.4 9 13.5 12.1 11 16.7', w: 3.6 }, { type: 'curve', d: 'M9.5 27C10.8 34 16.8 39 24 39C29.6 39 34.5 35.9 37 31.3', w: 3.6 }], glass: { rod: 5.2 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -14 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]] },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[9.8, 9.5], [10.8, 17], [18.3, 16.2]], w: 3.6 }, { type: 'line', pts: [[38.2, 38.5], [37.2, 31], [29.7, 31.8]], w: 3.6 }], glass: { solid: true }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -14 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]] },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 6, glass: { solid: true }, k: pulse(26) },
  ],
  // A bag of money is dropped and bounces
  'money-bag': [
    { role: 'tint', type: 'poly', pts: [[16, 5.5], [32, 5.5], [29, 13.5], [19, 13.5]], round: 1.8, pivot: [24, 42], k: bounce },
    { role: 'main', overlap: true, type: 'path', d: 'M18.5 13.5C13 17.5 7.5 25.5 7.5 32C7.5 38 12 42 18.5 42H29.5C36 42 40.5 38 40.5 32C40.5 25.5 35 17.5 29.5 13.5Z', pivot: [24, 42], k: bounce },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M27.8 24.5C27 23.3 25.6 22.6 24 22.6C21.8 22.6 20.3 23.9 20.3 25.7C20.3 29.8 27.7 27.8 27.7 32.1C27.7 34 26.2 35.4 24 35.4C22.2 35.4 20.8 34.7 20 33.5', w: 2.6 }, { type: 'line', pts: [[24, 20.3], [24, 22.6]], w: 2.6 }, { type: 'line', pts: [[24, 35.4], [24, 37.7]], w: 2.6 }], pivot: [24, 42], k: bounce },
  ],
  // The gavel comes down on its block
  gavel: [
    { role: 'tint', type: 'rect', x: 3, y: 33.5, w: 20, h: 7, r: 3.4, pivot: [13, 40.5], k: [[12, {}, 'in'], [15, { s: [1.06, 0.8] }, 'out'], [24, {}]] },
    { role: 'main', type: 'line', pts: [[21, 19.5], [38, 36.5]], w: 3.8, glass: { solid: true }, pivot: [38, 36.5], k: [[0, {}, 'in'], [8, { r: 22 }, 'in'], [14, { r: -9 }, 'out'], [20, { r: 2 }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'poly', pts: [[22.3, 6], [30.5, 14.2], [15.7, 29], [7.5, 20.8]], round: 3, pivot: [38, 36.5], k: [[0, {}, 'in'], [8, { r: 22 }, 'in'], [14, { r: -9 }, 'out'], [20, { r: 2 }, 'inOut'], [28, {}]] },
  ],
  // A coin is dropped onto the pile
  deposit: [
    { role: 'main', type: 'rect', x: 7, y: 35, w: 34, h: 8.5, r: 4.2, pivot: [24, 43.5], k: [[14, {}, 'in'], [18, { s: [1.03, 0.9] }, 'out'], [28, {}]] },
    { role: 'tint', type: 'rect', x: 7, y: 25, w: 34, h: 8.5, r: 4.2, k: [[14, {}, 'in'], [18, { dy: 1 }, 'out'], [28, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 11.5, r: 8, k: drop },
    { role: 'accent', type: 'line', pts: [[24, 8], [24, 15]], w: 2.6, k: drop },
  ],
  // ---------- time and places, second set ----------
  // A span of days is marked out across the calendar
  'calendar-range': [...calFrame(),
    { role: 'accent', type: 'rect', x: 12, y: 23, w: 24, h: 6.5, r: 3.2, pivot: [12, 26], k: [[0, {}, 'in'], [8, { s: [0.2, 1] }, 'out'], [22, { s: [1.05, 1] }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'rect', x: 12, y: 32, w: 11, h: 5.5, r: 2.7, pivot: [12, 34.5], k: [[6, {}, 'in'], [14, { s: [0.2, 1] }, 'out'], [26, { s: [1.06, 1] }, 'inOut'], [34, {}]] },
  ],
  // A date with a time: the clock's hand goes round
  'calendar-clock': [...calFrame(),
    { role: 'accent', type: 'rect', x: 12, y: 22, w: 5, h: 5, r: 1.6 },
    { role: 'accent', type: 'rect', x: 21.5, y: 22, w: 5, h: 5, r: 1.6 },
    ...cornerClock(),
  ],
  // Today: the day is marked
  'calendar-day': [...calFrame(),
    { role: 'accent', type: 'rect', x: 17.5, y: 23, w: 13, h: 13, r: 3.2, k: dayPop(6) },
  ],
  // The time somewhere else: the globe turns and the clock runs
  'world-clock': [
    { role: 'main', type: 'circle', cx: 21, cy: 21, r: 15.5 },
    { role: 'accent', type: 'line', pts: [[7.5, 21], [34.5, 21]], w: 2.6 },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M21 7C15.5 11.5 15.5 30.5 21 35', w: 2.6 }, { type: 'curve', d: 'M21 7C26.5 11.5 26.5 30.5 21 35', w: 2.6 }], cx: 21, cy: 21, k: [[0, {}, 'in'], [8, { s: [0.3, 1] }, 'inOut'], [20, { s: [1.3, 1] }, 'inOut'], [30, {}]] },
    ...cornerClock(),
  ],
  // A countdown: the slice of time left sweeps round to nothing, and the bell goes
  timer: [
    { role: 'main', solid: true, type: 'rect', x: 20.5, y: 3.5, w: 7, h: 5.5, r: 2.2 },
    { role: 'main', type: 'circle', cx: 24, cy: 27, r: 15.5, k: [[32, {}, 'in'], [36, { s: 1.06 }, 'out'], [44, {}]] },
    { role: 'accent', type: 'path', d: 'M24 27V15.5C30.35 15.5 35.5 20.65 35.5 27Z', pivot: [24, 27], k: [[0, {}, 'linear'], [36, { r: 360 }]] },
  ],
  // The sun comes up over the horizon
  sunrise: [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[9.5, 22.5], [12.7, 25.7]], w: 3.2 }, { type: 'line', pts: [[38.5, 22.5], [35.3, 25.7]], w: 3.2 }, { type: 'line', pts: [[4.5, 33], [8.5, 33]], w: 3.2 }, { type: 'line', pts: [[39.5, 33], [43.5, 33]], w: 3.2 }], glass: { solid: true }, k: led(10) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 17.5], [24, 6]], w: 3.4 }, { type: 'line', pts: [[19, 10.5], [24, 5.5], [29, 10.5]], w: 3.4 }], glass: { solid: true }, k: [[6, {}, 'in'], [14, { dy: 2.5 }, 'out'], [24, { dy: -2 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: 'M12.5 36C12.5 29.6 17.6 24.5 24 24.5S35.5 29.6 35.5 36Z', pivot: [24, 36], k: [[0, {}, 'in'], [6, { s: [1, 0.35] }, 'out'], [24, { s: [1, 1.06] }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'line', pts: [[5, 40.5], [43, 40.5]], w: 3.4, glass: { rod: 5 } },
  ],
  // ...and goes down behind it
  sunset: [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[9.5, 22.5], [12.7, 25.7]], w: 3.2 }, { type: 'line', pts: [[38.5, 22.5], [35.3, 25.7]], w: 3.2 }, { type: 'line', pts: [[4.5, 33], [8.5, 33]], w: 3.2 }, { type: 'line', pts: [[39.5, 33], [43.5, 33]], w: 3.2 }], glass: { solid: true }, k: led(10) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 5.5], [24, 17]], w: 3.4 }, { type: 'line', pts: [[19, 12.5], [24, 17.5], [29, 12.5]], w: 3.4 }], glass: { solid: true }, k: [[6, {}, 'in'], [14, { dy: -2.5 }, 'out'], [24, { dy: 2 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: 'M12.5 36C12.5 29.6 17.6 24.5 24 24.5S35.5 29.6 35.5 36Z', pivot: [24, 36], k: [[0, {}, 'in'], [6, { s: [1, 1.06] }, 'out'], [24, { s: [1, 0.4] }, 'inOut'], [30, { s: [1, 0.4] }, 'inOut'], [42, {}]] },
    { role: 'main', type: 'line', pts: [[5, 40.5], [43, 40.5]], w: 3.4, glass: { rod: 5 } },
  ],
  // A road sign: it rocks and its arrow is drawn
  directions: [
    { role: 'main', type: 'rect', x: 9, y: 9, w: 30, h: 30, r: 6.5, rot: 45, pivot: [24, 24], k: [[0, {}, 'inOut'], [4, { r: -5 }, 'inOut'], [9, { r: 5 }, 'inOut'], [14, { r: -3 }, 'inOut'], [19, { r: 2 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'curve', d: 'M18.5 30V25C18.5 22.8 20.3 21 22.5 21H29', w: 2.8, k: drawOn(8, 10) },
    { role: 'accent', type: 'line', pts: [[25.8, 17], [29.8, 21], [25.8, 25]], w: 2.8, k: [[0, {}, 'linear'], [3, { s: 0 }], [16, { s: 0 }, 'out'], [24, { s: 1.2 }, 'inOut'], [32, {}]] },
  ],
  // A parking sign: the P is written
  parking: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 36, h: 36, r: 8.5, k: [[0, {}, 'in'], [6, { s: 0.94 }, 'out'], [16, { s: 1.03 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'curve', d: 'M19 34.5V14H25.5C29 14 31.8 16.8 31.8 20.3S29 26.5 25.5 26.5H19', w: 3.6, k: drawOn(6, 14) },
  ],
  // A fuel pump: the hose swings and the price ticks
  'gas-station': [
    { role: 'main', type: 'line', pts: [[4, 43.5], [32, 43.5]], w: 3.4 },
    { role: 'main', type: 'curve', d: 'M29 20H32.5C34.7 20 36.5 21.8 36.5 24V33C36.5 34.9 38 36.5 40 36.5S43.5 34.9 43.5 33V17.5L38.5 12', w: 3.2, glass: { rod: 4.8 }, pivot: [29, 20], k: [[0, {}, 'in'], [6, { r: 5 }, 'out'], [16, { r: -6 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 7, y: 5.5, w: 22, h: 35, r: 4.5 },
    { role: 'accent', type: 'rect', x: 12, y: 10.5, w: 12, h: 9, r: 2.2, k: led(8) },
  ],
  // A charging point: the current flows
  'ev-charger': [
    { role: 'main', type: 'curve', d: 'M30 27H33.5C35.7 27 37.5 28.8 37.5 31V35', w: 3.2, glass: { rod: 4.8 } },
    { role: 'main', type: 'rect', x: 33.5, y: 34.5, w: 8, h: 8, r: 2.4, glass: { solid: true }, k: [[4, {}, 'in'], [10, { dy: -1.5 }, 'out'], [18, { dy: 0.5 }, 'inOut'], [24, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 8, y: 5, w: 22, h: 38, r: 5 },
    { role: 'accent', type: 'poly', pts: [[20.5, 12], [13.5, 22], [18.3, 22], [17, 30], [24.5, 19.5], [19.6, 19.5]], round: 0.8, cx: 19, cy: 21, k: [[0, {}, 'in'], [6, { s: 0.4, o: 0.2 }, 'out'], [14, { s: 1.25 }, 'inOut'], [20, { s: 0.95 }, 'inOut'], [26, {}]] },
  ],
  // A hospital: its cross beats and its doors slide open
  hospital: [
    { role: 'main', type: 'rect', x: 7, y: 8, w: 34, h: 34, r: 5.5 },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 14], [24, 26]], w: 3.6 }, { type: 'line', pts: [[18, 20], [30, 20]], w: 3.6 }], cx: 24, cy: 20, k: heartBeat },
    { role: 'accent', type: 'rect', x: 20.5, y: 32, w: 7, h: 10, r: 2, pivot: [20.5, 37], k: [[14, {}, 'inOut'], [24, { s: [0.4, 1] }], [36, { s: [0.4, 1] }, 'back'], [46, {}]] },
  ],
  // A school: the bell is rung and the roof jumps
  school: [
    { role: 'tint', type: 'poly', pts: [[9, 21.5], [24, 7.5], [39, 21.5]], round: 2.2, k: [[0, {}, 'in'], [8, { dy: -2.5 }, 'out'], [16, { dy: 0.6 }, 'in'], [24, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 20, w: 36, h: 22, r: 4, pivot: [24, 42], k: [[6, {}, 'in'], [10, { s: [1.02, 0.97] }, 'out'], [20, {}]] },
    { role: 'accent', type: 'rect', x: 21, y: 31.5, w: 6, h: 10.5, r: 1.8 },
    { role: 'accent', type: 'rect', x: 10.5, y: 25.5, w: 5.5, h: 5.5, r: 1.6, k: dayPop(10) },
    { role: 'accent', type: 'rect', x: 32, y: 25.5, w: 5.5, h: 5.5, r: 1.6, k: dayPop(14) },
  ],
  // A hotel: its sign lights up
  hotel: [
    { role: 'main', type: 'rect', x: 8, y: 5, w: 32, h: 37, r: 5.5, pivot: [24, 42], k: settle },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[18.5, 11.5], [18.5, 24.5]], w: 3 }, { type: 'line', pts: [[29.5, 11.5], [29.5, 24.5]], w: 3 }, { type: 'line', pts: [[18.5, 18], [29.5, 18]], w: 3 }], k: led(4) },
    { role: 'accent', type: 'rect', x: 20.5, y: 31.5, w: 7, h: 10.5, r: 2 },
  ],
  // A factory: smoke rises from its chimney
  factory: [
    { role: 'tint', type: 'circle', cx: 31.5, cy: 5.5, r: 2.9, glass: { solid: true }, k: steam(4) },
    { role: 'tint', type: 'circle', cx: 38, cy: 3.8, r: 2.3, glass: { solid: true }, k: steam(12) },
    { role: 'main', type: 'poly', pts: [[5, 42], [5, 24], [16, 30.5], [16, 24], [27, 30.5], [27, 12], [36, 12], [36, 30.5], [43, 30.5], [43, 42]], round: 2.2, pivot: [24, 42], k: [[0, {}, 'in'], [6, { s: [1.02, 0.97] }, 'out'], [16, {}]] },
    { role: 'accent', type: 'rect', x: 10.5, y: 34, w: 5.5, h: 4.5, r: 1.4 },
    { role: 'accent', type: 'rect', x: 21, y: 34, w: 5.5, h: 4.5, r: 1.4 },
    { role: 'accent', type: 'rect', x: 31.5, y: 34, w: 5.5, h: 4.5, r: 1.4 },
  ],
  // A city: its towers go up one after another
  city: [
    { role: 'tint', type: 'rect', x: 4.5, y: 20, w: 12.5, h: 22, r: 3, origin: 'bottom', k: column(2) },
    { role: 'tint', type: 'rect', x: 32.5, y: 15, w: 11, h: 27, r: 3, origin: 'bottom', k: column(14) },
    { role: 'main', type: 'rect', x: 17.5, y: 5.5, w: 14.5, h: 36.5, r: 3.6, origin: 'bottom', k: column(8) },
    { role: 'accent', type: 'rect', x: 21.5, y: 11.5, w: 6.5, h: 4.5, r: 1.4, k: dayPop(18) },
    { role: 'accent', type: 'rect', x: 21.5, y: 20, w: 6.5, h: 4.5, r: 1.4, k: dayPop(21) },
    { role: 'accent', type: 'rect', x: 21.5, y: 28.5, w: 6.5, h: 4.5, r: 1.4, k: dayPop(24) },
  ],
  // A church: its bell tolls and the cross sways with it
  church: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 3.5], [24, 14]], w: 3.2 }, { type: 'line', pts: [[20, 7.5], [28, 7.5]], w: 3.2 }], glass: { solid: true }, pivot: [24, 14], k: [[0, {}, 'in'], [6, { r: -8 }, 'out'], [16, { r: 7 }, 'inOut'], [26, { r: -3 }, 'inOut'], [34, {}]] },
    { role: 'main', overlap: true, type: 'poly', pts: [[9.5, 42], [9.5, 27], [24, 14.5], [38.5, 27], [38.5, 42]], round: 2.6 },
    { role: 'accent', type: 'circle', cx: 24, cy: 25, r: 2.6, k: pulse(6) },
    { role: 'accent', type: 'path', d: 'M20.5 42V35.5C20.5 33.6 22.1 32 24 32S27.5 33.6 27.5 35.5V42Z' },
  ],
  // A tent: its door flap is thrown open
  tent: [
    { role: 'main', type: 'line', pts: [[24, 3.5], [24, 9]], w: 3.2 },
    { role: 'main', overlap: true, type: 'poly', pts: [[24, 7], [43.5, 40.5], [4.5, 40.5]], round: 3.2, pivot: [24, 40.5], k: [[0, {}, 'in'], [6, { s: [1.03, 0.97] }, 'out'], [16, {}]] },
    { role: 'accent', type: 'poly', pts: [[24, 21], [31.5, 40.5], [16.5, 40.5]], round: 1.4, pivot: [24, 40.5], k: [[0, {}, 'in'], [8, { s: [0.3, 1] }, 'out'], [22, { s: [1.08, 1] }, 'inOut'], [30, {}]] },
  ],
  // A beach: the parasol sways and the tide moves under it
  beach: [
    { role: 'tint', type: 'circle', cx: 39.5, cy: 8, r: 3.8, glass: { solid: true }, k: pulse(10) },
    { role: 'main', type: 'line', pts: [[21, 20], [26, 38.5]], w: 3.4, pivot: [26, 38.5], k: sway },
    { role: 'main', overlap: true, type: 'path', d: 'M4.5 25.5C2.5 17.5 8.5 9 17.5 6.5S35.5 8.5 37.5 16.5Z', pivot: [26, 38.5], k: sway },
    { role: 'main', type: 'curve', d: 'M5 41.5C8 39 11 39 14 41.5S20 44 23 41.5S29 39 32 41.5S38 44 43 41.2', w: 3.2, glass: { rod: 4.8 }, k: [[0, {}, 'inOut'], [10, { dx: -2 }, 'inOut'], [22, { dx: 2 }, 'inOut'], [34, {}]] },
  ],
  // A suspension bridge: the cables are strung and the deck takes the load
  bridge: [
    { role: 'main', duo: true, type: 'curve', d: 'M4 27C8 21 11 15 14 10.5C18 23 30 23 34 10.5C37 15 40 21 44 27', w: 2.8, glass: { solid: true }, k: drawOn(4, 16) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[14, 9.5], [14, 41.5]], w: 3.6 }, { type: 'line', pts: [[34, 9.5], [34, 41.5]], w: 3.6 }], glass: { rod: 5.2 } },
    { role: 'main', overlap: true, type: 'line', pts: [[4, 32], [44, 32]], w: 3.6, glass: { rod: 5.2 }, k: [[16, {}, 'in'], [20, { dy: 1.2 }, 'out'], [26, { dy: -0.6 }, 'inOut'], [32, {}]] },
  ],
  // A lighthouse: its beam shines one way, then the other
  lighthouse: [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[31.5, 11.5], [41.5, 8]], w: 3 }, { type: 'line', pts: [[31.5, 15], [41.5, 18.5]], w: 3 }], glass: { solid: true }, k: led(4) },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[16.5, 11.5], [6.5, 8]], w: 3 }, { type: 'line', pts: [[16.5, 15], [6.5, 18.5]], w: 3 }], glass: { solid: true }, k: led(12) },
    { role: 'main', type: 'poly', pts: [[18.5, 10], [24, 4.5], [29.5, 10]], round: 1.4 },
    { role: 'tint', overlap: true, type: 'rect', x: 19, y: 9.5, w: 10, h: 8, r: 2 },
    { role: 'main', overlap: true, type: 'poly', pts: [[17, 42.5], [20, 17], [28, 17], [31, 42.5]], round: 1.8 },
    { role: 'accent', type: 'line', pts: [[20.5, 29.5], [27.5, 29.5]], w: 2.8 },
  ],
  // A castle: its gate is let down
  castle: [
    { role: 'main', type: 'poly', pts: [[6, 42], [6, 11.5], [10.5, 11.5], [10.5, 15.5], [14.5, 15.5], [14.5, 11.5], [19, 11.5], [19, 22], [22.2, 22], [22.2, 18.5], [25.8, 18.5], [25.8, 22], [29, 22], [29, 11.5], [33.5, 11.5], [33.5, 15.5], [37.5, 15.5], [37.5, 11.5], [42, 11.5], [42, 42]], round: 1.3, soft: 0.8 },
    { role: 'accent', type: 'path', d: 'M19.5 42V35.5C19.5 33 21.5 31 24 31S28.5 33 28.5 35.5V42Z', pivot: [24, 31], k: [[0, {}, 'in'], [8, { s: [1, 0.2] }, 'out'], [24, { s: [1, 1.05] }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'rect', x: 10.5, y: 22.5, w: 4, h: 6, r: 1.6 },
    { role: 'accent', type: 'rect', x: 33.5, y: 22.5, w: 4, h: 6, r: 1.6 },
  ],
  // A windmill: its sails go round a quarter and are themselves again
  windmill: [
    { role: 'main', type: 'poly', pts: [[17, 43.5], [20.8, 20], [27.2, 20], [31, 43.5]], round: 2 },
    { role: 'accent', type: 'path', d: 'M21.5 43V37.5C21.5 36.1 22.6 35 24 35S26.5 36.1 26.5 37.5V43Z' },
    { role: 'tint', overlap: true, type: 'group', parts: [45, 135, 225, 315].map((a) => ({ type: 'poly' as const, pts: ([[22.4, 14.5], [25.6, 14.5], [27.2, -1], [20.8, -1]] as Pt[]).map(([x, y]) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [+(24 + (x - 24) * c - (y - 18) * s).toFixed(2), +(18 + (x - 24) * s + (y - 18) * c).toFixed(2)] as Pt; }), round: 1.4 })), glass: { solid: true }, pivot: [24, 18], k: [[0, {}, 'in'], [8, { r: -12 }, 'out'], [34, { r: 96 }, 'inOut'], [42, { r: 90 }]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 18, r: 3.2, glass: { solid: true } },
  ],
  // Traffic lights: each lamp has its turn
  'traffic-light': [
    { role: 'main', type: 'line', pts: [[24, 40], [24, 44]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 14, y: 3.5, w: 20, h: 36.5, r: 7.5 },
    { role: 'accent', type: 'circle', cx: 24, cy: 11, r: 3.6, k: led(4) },
    { role: 'accent', type: 'circle', cx: 24, cy: 21.8, r: 3.6, k: led(14) },
    { role: 'accent', type: 'circle', cx: 24, cy: 32.5, r: 3.6, k: led(24) },
  ],
  // A road runs away ahead: its lines come towards you
  road: [
    { role: 'main', type: 'line', pts: [[10, 42.5], [19, 5.5]], w: 3.6, glass: { rod: 5.2 } },
    { role: 'main', type: 'line', pts: [[38, 42.5], [29, 5.5]], w: 3.6, glass: { rod: 5.2 } },
    { role: 'main', duo: true, type: 'line', pts: [[24, 8], [24, 13]], w: 3, glass: { solid: true }, k: fallDrop(2) },
    { role: 'main', duo: true, type: 'line', pts: [[24, 19.5], [24, 26]], w: 3, glass: { solid: true }, k: fallDrop(8) },
    { role: 'main', duo: true, type: 'line', pts: [[24, 33], [24, 40.5]], w: 3, glass: { solid: true }, k: fallDrop(14) },
  ],
  // ---------- travel and transport ----------
  // A train comes on towards you, lamps lit
  train: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[15, 35.5], [11, 43]], w: 3.4 }, { type: 'line', pts: [[33, 35.5], [37, 43]], w: 3.4 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 9, y: 5, w: 30, h: 31, r: 7.5, pivot: [24, 36], k: [[0, {}, 'in'], [6, { s: 0.94, dy: 1 }, 'out'], [18, { s: 1.05, dy: -1 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'rect', x: 14, y: 10.5, w: 20, h: 9.5, r: 2.6, pivot: [24, 36], k: [[0, {}, 'in'], [6, { s: 0.94, dy: 1 }, 'out'], [18, { s: 1.05, dy: -1 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 16.5, cy: 28, r: 2.4, k: led(10) },
    { role: 'accent', type: 'circle', cx: 31.5, cy: 28, r: 2.4, k: led(10) },
  ],
  // A bus pulls in and settles at the stop
  bus: [
    { role: 'main', type: 'rect', x: 3.5, y: 9, w: 41, h: 25.5, r: 5.5, pivot: [24, 40], k: drive },
    ...[8, 19.5, 31].map((x): Item => ({ role: 'accent', type: 'rect', x, y: 14, w: 9, h: 8, r: 1.8, pivot: [24, 40], k: drive })),
    wheel(13, 36, 4.6, { pivot: [24, 40], k: drive }), wheel(35, 36, 4.6, { pivot: [24, 40], k: drive }),
  ],
  // A ship rides the swell
  ship: [
    { role: 'main', type: 'rect', x: 21, y: 5.5, w: 6.5, h: 10, r: 2.2, k: float },
    { role: 'tint', type: 'rect', x: 13.5, y: 15, w: 21, h: 13, r: 3.2, k: float },
    { role: 'main', overlap: true, type: 'path', d: 'M5 27H43L39 37.5C38.4 39 37 40 35.4 40H12.6C11 40 9.6 39 9 37.5Z', k: float },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 18.5, cy: 21, r: 1.8 }, { type: 'circle', cx: 24, cy: 21, r: 1.8 }, { type: 'circle', cx: 29.5, cy: 21, r: 1.8 }], k: float },
  ],
  // A taxi rocks to a stop and its sign blinks
  taxi: [
    { role: 'main', solid: true, type: 'rect', x: 19, y: 4.5, w: 10, h: 6.5, r: 2.2, glass: { solid: true }, k: led(4) },
    { role: 'tint', type: 'poly', pts: [[13.5, 11], [34.5, 11], [39.5, 22.5], [8.5, 22.5]], round: 3, pivot: [24, 35], k: lag(suspension, 2, 0.8) },
    { role: 'main', type: 'rect', x: 4, y: 19.5, w: 40, h: 15.5, r: 5.5, pivot: [24, 35], k: suspension },
    { role: 'accent', type: 'group', parts: [8.5, 16.5, 24.5, 32.5].map((x) => ({ type: 'rect' as const, x, y: 25.2, w: 4.5, h: 4, r: 0.9 })), pivot: [24, 35], k: suspension },
    wheel(12.5, 38.5, 3.4), wheel(35.5, 38.5, 3.4),
  ],
  // A kick scooter rolls off
  scooter: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[13.5, 34], [33.5, 34], [30, 9]], w: 3.6 }, { type: 'line', pts: [[25, 9], [35.5, 9]], w: 3.6 }], glass: { rod: 5.2 }, pivot: [11.5, 40], k: ride },
    wheel(9.5, 37.5, 4.6, { overlap: true, pivot: [11.5, 40], k: ride }), wheel(37.5, 37.5, 4.6, { overlap: true, pivot: [11.5, 40], k: ride }),
  ],
  // A motorcycle lifts its front wheel
  motorcycle: [
    { role: 'main', type: 'circle', cx: 10.5, cy: 32.5, r: 8, pivot: [11.5, 40], k: ride },
    { role: 'main', type: 'circle', cx: 37.5, cy: 32.5, r: 8, pivot: [11.5, 40], k: ride },
    { role: 'accent', type: 'circle', cx: 10.5, cy: 32.5, r: 4.2, outline: [], pivot: [11.5, 40], k: ride },
    { role: 'accent', type: 'circle', cx: 37.5, cy: 32.5, r: 4.2, outline: [], pivot: [11.5, 40], k: ride },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[10.5, 32.5], [18, 22], [30.5, 22], [37.5, 32.5]], w: 3.4 }, { type: 'line', pts: [[30.5, 22], [28, 12.5], [34, 12.5]], w: 3.4 }], pivot: [11.5, 40], k: ride },
    { role: 'tint', overlap: true, type: 'rect', x: 12, y: 16, w: 14.5, h: 6.5, r: 3.2, glass: { solid: true }, pivot: [11.5, 40], k: ride },
  ],
  // A helicopter hovers, its rotor spinning
  helicopter: [
    { role: 'main', type: 'line', pts: [[4, 7.5], [32, 7.5]], w: 3.2, glass: { solid: true }, cx: 18, cy: 7.5, k: whirl },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[18, 7.5], [18, 13.5]], w: 3.2 }, { type: 'line', pts: [[30, 21], [43.5, 18]], w: 3.6 }, { type: 'line', pts: [[43.5, 13.5], [43.5, 22.5]], w: 3.2 }, { type: 'line', pts: [[12.5, 32], [12.5, 38]], w: 3 }, { type: 'line', pts: [[24.5, 32], [24.5, 38]], w: 3 }, { type: 'line', pts: [[8, 38.5], [30, 38.5]], w: 3.2 }], glass: { solid: true }, k: float },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 13.5, w: 25, h: 18.5, r: 9, k: float },
    { role: 'accent', type: 'path', d: 'M10.5 23.5V22C10.5 19.2 12.7 17.5 15.5 17.5H18V23.5Z', k: float },
  ],
  // A tram glides along under its wire
  tram: [
    { role: 'main', type: 'line', pts: [[5, 4.5], [43, 4.5]], w: 3, glass: { solid: true } },
    { role: 'main', type: 'line', pts: [[18.5, 11.5], [24, 5.5], [29.5, 11.5]], w: 3, glass: { solid: true }, pivot: [24, 40], k: drive },
    { role: 'main', overlap: true, type: 'rect', x: 7.5, y: 11, w: 33, h: 25, r: 6, pivot: [24, 40], k: drive },
    { role: 'accent', type: 'rect', x: 12, y: 16, w: 10.5, h: 9, r: 2.2, pivot: [24, 40], k: drive },
    { role: 'accent', type: 'rect', x: 25.5, y: 16, w: 10.5, h: 9, r: 2.2, pivot: [24, 40], k: drive },
    wheel(15, 39, 3.6, { pivot: [24, 40], k: drive }), wheel(33, 39, 3.6, { pivot: [24, 40], k: drive }),
  ],
  // A sailing boat heels in the wind
  sailboat: [
    { role: 'main', type: 'line', pts: [[23, 5], [23, 32]], w: 3.2, pivot: [24, 40.5], k: sway },
    { role: 'tint', type: 'poly', pts: [[26, 7.5], [39.5, 28.5], [26, 28.5]], round: 1.8, pivot: [24, 40.5], k: sway },
    { role: 'main', type: 'poly', pts: [[20, 11.5], [20, 28.5], [9, 28.5]], round: 1.8, pivot: [24, 40.5], k: sway },
    { role: 'main', overlap: true, type: 'path', d: 'M6 32H42L38.5 38.5C37.8 39.7 36.5 40.5 35 40.5H13C11.5 40.5 10.2 39.7 9.5 38.5Z', pivot: [24, 40.5], k: sway },
  ],
  // A hot air balloon drifts
  'hot-air-balloon': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 33], [20.5, 38]], w: 2.6 }, { type: 'line', pts: [[29, 33], [27.5, 38]], w: 2.6 }], glass: { solid: true }, k: float },
    { role: 'main', solid: true, type: 'rect', x: 19.5, y: 37.5, w: 9, h: 7, r: 2.2, glass: { solid: true }, k: float },
    { role: 'main', type: 'path', d: 'M24 3.5C33.4 3.5 40 10.1 40 18.5C40 25.5 35.5 30 30 33H18C12.5 30 8 25.5 8 18.5C8 10.1 14.6 3.5 24 3.5Z', k: float },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M24 5C19.5 10.5 19.5 26 21.5 32', w: 2.6 }, { type: 'curve', d: 'M24 5C28.5 10.5 28.5 26 26.5 32', w: 2.6 }], k: float },
  ],
  // A suitcase is wheeled away
  suitcase: [
    { role: 'main', type: 'line', pts: [[18, 12.5], [18, 5], [30, 5], [30, 12.5]], w: 3.2, glass: { solid: true }, pivot: [24, 40], k: drive },
    { role: 'main', overlap: true, type: 'rect', x: 10, y: 12, w: 28, h: 28, r: 5.5, pivot: [24, 40], k: drive },
    { role: 'accent', type: 'line', pts: [[19, 17], [19, 35]], w: 2.6, pivot: [24, 40], k: drive },
    { role: 'accent', type: 'line', pts: [[29, 17], [29, 35]], w: 2.6, pivot: [24, 40], k: drive },
    wheel(16, 42, 2.6, { pivot: [24, 40], k: drive }), wheel(32, 42, 2.6, { pivot: [24, 40], k: drive }),
  ],
  // A backpack is swung up and lands on the shoulders
  backpack: [
    { role: 'main', type: 'curve', d: 'M20 8V6C20 4.9 20.9 4 22 4H26C27.1 4 28 4.9 28 6V8', w: 2.8, glass: { solid: true }, pivot: [24, 42], k: bounce },
    { role: 'main', overlap: true, type: 'path', d: 'M12 19C12 12.4 17.4 7 24 7S36 12.4 36 19V37.5C36 40 34 42 31.5 42H16.5C14 42 12 40 12 37.5Z', pivot: [24, 42], k: bounce },
    { role: 'tint', overlap: true, type: 'rect', x: 16.5, y: 25, w: 15, h: 12.5, r: 3.4, pivot: [24, 42], k: bounce },
    { role: 'accent', type: 'line', pts: [[20, 16.5], [28, 16.5]], w: 2.6, pivot: [24, 42], k: bounce },
  ],
  // A passport is flicked open
  passport: [
    { role: 'main', type: 'rect', x: 9, y: 5, w: 30, h: 38, r: 5.5, pivot: [9, 24], k: [[0, {}, 'in'], [6, { s: [0.9, 1.02] }, 'out'], [16, { s: [1.04, 0.99] }, 'inOut'], [24, {}]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 19.5, r: 6.8, k: [[4, {}, 'in'], [12, { s: 0.85 }, 'out'], [22, { s: 1.1 }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[17.5, 19.5], [30.5, 19.5]], w: 2.4 },
    { role: 'accent', type: 'line', pts: [[17, 33.5], [31, 33.5]], w: 2.6, k: drawOn(14, 8) },
  ],
  // A steering wheel is turned one way and the other
  'steering-wheel': [
    { role: 'main', type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 17.5) + circleD(24, 24, 12), cx: 24, cy: 24, k: steer },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[24, 24], [10.5, 20.5]], w: 3.6 }, { type: 'line', pts: [[24, 24], [37.5, 20.5]], w: 3.6 }, { type: 'line', pts: [[24, 24], [24, 37.5]], w: 3.6 }], glass: { solid: true }, cx: 24, cy: 24, k: steer },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 24, r: 4.6, glass: { solid: true }, k: steer },
  ],
  // A tyre rolls a little way and comes to rest
  tire: [
    { role: 'main', type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 17.5) + circleD(24, 24, 9), cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { dx: -2, r: -10 }, 'out'], [22, { dx: 2, r: 78 }, 'inOut'], [32, { r: 72 }]] },
    { role: 'main', solid: true, type: 'group', parts: [0, 72, 144, 216, 288].map((a) => ({ type: 'circle' as const, cx: +at(24, 24, 4.6, a)[0].toFixed(2), cy: +at(24, 24, 4.6, a)[1].toFixed(2), r: 1.7 })), glass: { solid: true }, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { dx: -2, r: -10 }, 'out'], [22, { dx: 2, r: 78 }, 'inOut'], [32, { r: 72 }]] },
  ],
  // A helmet is put on and its strap snapped shut
  helmet: [
    { role: 'tint', type: 'rect', x: 5.5, y: 30.5, w: 37, h: 7, r: 3.4, k: putOn },
    { role: 'main', overlap: true, type: 'path', d: 'M6 28C6 16.4 14.1 8 24 8S42 16.4 42 28V31H6Z', k: putOn },
    { role: 'accent', type: 'path', d: 'M24 19H38.5C40.3 21.6 41.5 24.6 41.9 28H24Z', k: putOn },
  ],
  // A satellite turns in orbit and sends its signal down
  satellite: [
    { role: 'tint', type: 'rect', x: 3.5, y: 13, w: 11.5, h: 10, r: 2.2, rot: -45, pivot: [20, 18] },
    { role: 'tint', type: 'rect', x: 25, y: 13, w: 11.5, h: 10, r: 2.2, rot: -45, pivot: [20, 18] },
    { role: 'main', type: 'rect', x: 13.5, y: 11.5, w: 13, h: 13, r: 3.6, rot: -45, pivot: [20, 18], k: [[0, {}, 'in'], [8, { r: 8 }, 'inOut'], [20, { r: -6 }, 'inOut'], [30, {}]] },
    { role: 'main', duo: true, type: 'curve', d: 'M28 38.5C33.8 38.5 38.5 33.8 38.5 28', w: 3.2, glass: { solid: true }, k: drawOn(6, 6) },
    { role: 'main', duo: true, type: 'curve', d: 'M30.5 44C38 44 44 38 44 30.5', w: 3.2, glass: { solid: true }, k: drawOn(12, 8) },
    { role: 'main', solid: true, type: 'circle', cx: 28, cy: 30, r: 2.6, glass: { solid: true }, k: pulse(4) },
  ],
  // A drone lifts off, rotors spinning
  drone: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 19], [10.5, 10.5]], w: 3.2 }, { type: 'line', pts: [[29, 19], [37.5, 10.5]], w: 3.2 }, { type: 'line', pts: [[19, 29], [10.5, 37.5]], w: 3.2 }, { type: 'line', pts: [[29, 29], [37.5, 37.5]], w: 3.2 }], glass: { solid: true }, k: float },
    ...([[9.5, 9.5], [38.5, 9.5], [9.5, 38.5], [38.5, 38.5]] as Pt[]).map(([cx, cy], i): Item => ({ role: 'tint', type: 'circle', cx, cy, r: 6, k: [[i, {}, 'inOut'], [5 + i, { s: 0.75, dy: -1.5 }, 'inOut'], [10 + i, { s: 1.1, dy: -3 }, 'inOut'], [22 + i, { dy: -1, s: 0.9 }, 'inOut'], [34 + i, { dy: -2 }, 'inOut'], [44, {}]] })),
    { role: 'main', overlap: true, type: 'rect', x: 17, y: 17, w: 14, h: 14, r: 4.5, k: float },
  ],
  // A van sets off on its round
  van: [
    { role: 'main', type: 'path', d: 'M9 11H30C32 11 33.8 12 34.9 13.7L41.8 24.2C42.6 25.4 43 26.8 43 28.2V31C43 33.2 41.2 35 39 35H9C6.2 35 4 32.8 4 30V16C4 13.2 6.2 11 9 11Z', pivot: [24, 40], k: drive },
    { role: 'accent', type: 'poly', pts: [[27, 15.5], [31, 15.5], [36.5, 24], [27, 24]], round: 1.3, pivot: [24, 40], k: drive },
    { role: 'accent', type: 'rect', x: 9, y: 15.5, w: 14, h: 8.5, r: 2, pivot: [24, 40], k: drive },
    wheel(13, 36, 4.6, { pivot: [24, 40], k: drive }), wheel(34.5, 36, 4.6, { pivot: [24, 40], k: drive }),
  ],
  // A tractor chugs and puffs
  tractor: [
    { role: 'tint', type: 'circle', cx: 37, cy: 6.5, r: 2.6, glass: { solid: true }, k: steam(6) },
    { role: 'main', type: 'line', pts: [[37, 21], [37, 12]], w: 3.2, glass: { solid: true }, pivot: [24, 34], k: suspension },
    { role: 'tint', type: 'rect', x: 21, y: 20.5, w: 22, h: 12, r: 3.4, pivot: [24, 34], k: suspension },
    { role: 'main', type: 'rect', x: 11, y: 6.5, w: 15, h: 17, r: 3.6, pivot: [24, 34], k: suspension },
    { role: 'accent', type: 'rect', x: 14.5, y: 10, w: 8, h: 7, r: 1.6, pivot: [24, 34], k: suspension },
    { role: 'main', type: 'circle', cx: 14, cy: 32, r: 10.5 },
    { role: 'accent', type: 'circle', cx: 14, cy: 32, r: 4.4, outline: [] },
    wheel(37.5, 37, 5.5),
  ],
  // An ambulance sets off, its light flashing
  ambulance: [
    { role: 'tint', type: 'rect', x: 20.5, y: 5.5, w: 8, h: 6.5, r: 2.2, glass: { solid: true }, k: led(4) },
    { role: 'main', type: 'rect', x: 3.5, y: 11.5, w: 41, h: 23.5, r: 5.5, pivot: [24, 40], k: drive },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[15.5, 17.5], [15.5, 28.5]], w: 3.4 }, { type: 'line', pts: [[10, 23], [21, 23]], w: 3.4 }], pivot: [24, 40], k: drive },
    { role: 'accent', type: 'rect', x: 29.5, y: 16, w: 10, h: 8, r: 1.8, pivot: [24, 40], k: drive },
    wheel(13, 36.5, 4.6, { pivot: [24, 40], k: drive }), wheel(35, 36.5, 4.6, { pivot: [24, 40], k: drive }),
  ],
  // A forklift raises its load
  forklift: [
    { role: 'main', type: 'line', pts: [[33.5, 5.5], [33.5, 39]], w: 3.4, glass: { solid: true } },
    { role: 'main', type: 'line', pts: [[13.5, 18.5], [13.5, 9], [25, 9], [27.5, 18.5]], w: 3.2, glass: { solid: true } },
    { role: 'tint', type: 'rect', x: 36.5, y: 22, w: 8.5, h: 9, r: 2.2, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dy: 1 }, 'out'], [20, { dy: -9 }, 'inOut'], [30, { dy: -9 }, 'inOut'], [40, {}]] },
    { role: 'main', type: 'line', pts: [[33.5, 35.5], [44.5, 35.5]], w: 3.4, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dy: 1 }, 'out'], [20, { dy: -9 }, 'inOut'], [30, { dy: -9 }, 'inOut'], [40, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 8, y: 18, w: 22, h: 16.5, r: 3.8 },
    wheel(13.5, 38, 4.4), wheel(26.5, 38, 4.4),
  ],
  // A crane lowers its load, which swings on the cable
  crane: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[14, 6], [14, 42.5]], w: 3.6 }, { type: 'line', pts: [[5, 10.5], [44, 10.5]], w: 3.6 }, { type: 'line', pts: [[7, 42.5], [21, 42.5]], w: 3.6 }, { type: 'line', pts: [[14, 6], [28, 10.5]], w: 3 }], glass: { rod: 5 } },
    { role: 'tint', overlap: true, type: 'rect', x: 4, y: 10.5, w: 7.5, h: 7, r: 1.8 },
    { role: 'main', type: 'line', pts: [[36, 10.5], [36, 26]], w: 2.6, glass: { solid: true }, pivot: [36, 10.5], k: pendulum },
    { role: 'main', overlap: true, type: 'rect', x: 31, y: 25.5, w: 10, h: 9, r: 2.4, glass: { solid: true }, pivot: [36, 10.5], k: pendulum },
  ],
  // A skateboard pops into the air and lands
  skateboard: [
    { role: 'main', type: 'curve', d: 'M4.5 23C6 26.5 8.5 28.5 11.5 28.5H36.5C39.5 28.5 42 26.5 43.5 23', w: 4.2, glass: { rod: 6 }, pivot: [24, 36], k: toss },
    wheel(14, 34.5, 3.9, { pivot: [24, 36], k: toss }), wheel(34, 34.5, 3.9, { pivot: [24, 36], k: toss }),
  ],
  // A parachute opens and floats down
  parachute: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[6.5, 22], [21.5, 38]], w: 2.4 }, { type: 'line', pts: [[41.5, 22], [26.5, 38]], w: 2.4 }, { type: 'line', pts: [[24, 22], [24, 37.5]], w: 2.4 }], glass: { solid: true }, k: float },
    { role: 'main', solid: true, type: 'rect', x: 19.5, y: 37, w: 9, h: 7.5, r: 2.2, glass: { solid: true }, k: float },
    { role: 'main', overlap: true, type: 'path', d: 'M5 22C5 12 13.5 4.5 24 4.5S43 12 43 22C40 19.5 36.5 19.5 33.5 22C30.5 19.5 27 19.5 24 22C21 19.5 17.5 19.5 14.5 22C11.5 19.5 8 19.5 5 22Z', k: float },
  ],
  // ---------- media and devices, second set ----------
  // On to the next track
  'skip-forward': [DISC,
    { role: 'accent', type: 'group', parts: [{ type: 'poly', pts: [[16.5, 16.5], [16.5, 31.5], [27.5, 24]], round: 1.6 }, { type: 'rect', x: 28.8, y: 16.5, w: 4.2, h: 15, r: 1.9 }], k: push(1) },
  ],
  // ...and back to the last one
  'skip-back': [DISC,
    { role: 'accent', type: 'group', parts: [{ type: 'poly', pts: [[31.5, 16.5], [31.5, 31.5], [20.5, 24]], round: 1.6 }, { type: 'rect', x: 15, y: 16.5, w: 4.2, h: 15, r: 1.9 }], k: push(-1) },
  ],
  // Two arrowheads run on, one after the other
  'fast-forward': [DISC,
    { role: 'accent', type: 'poly', pts: [[14, 17], [14, 31], [23.5, 24]], round: 1.5, k: push(1, 3) },
    { role: 'accent', type: 'poly', pts: [[24.5, 17], [24.5, 31], [34, 24]], round: 1.5, k: push(1) },
  ],
  // ...and run back
  rewind: [DISC,
    { role: 'accent', type: 'poly', pts: [[34, 17], [34, 31], [24.5, 24]], round: 1.5, k: push(-1, 3) },
    { role: 'accent', type: 'poly', pts: [[23.5, 17], [23.5, 31], [14, 24]], round: 1.5, k: push(-1) },
  ],
  // Stop: the square is pressed home
  stop: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[4, {}, 'in'], [8, { dy: 1 }, 'out'], [16, {}]] },
    { role: 'accent', type: 'rect', x: 17, y: 17, w: 14, h: 14, r: 3.2, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { s: 0.75, r: -8 }, 'out'], [14, { s: 1.1, r: 4 }, 'inOut'], [22, {}]] },
  ],
  // Recording: the frame tightens and the light blinks
  record: [
    corner([[7, 16], [7, 7], [16, 7]], 2.5, 2.5), corner([[32, 7], [41, 7], [41, 16]], -2.5, 2.5), corner([[7, 32], [7, 41], [16, 41]], 2.5, -2.5), corner([[41, 32], [41, 41], [32, 41]], -2.5, -2.5),
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 7.5, glass: { solid: true }, k: [[0, {}, 'in'], [4, { s: 0.7 }, 'out'], [10, { s: 1.15 }, 'inOut'], [16, { o: 0.3 }, 'linear'], [22, {}, 'linear'], [28, { o: 0.3 }, 'linear'], [34, {}]] },
  ],
  // A playlist: the titles are listed and the play mark jumps
  playlist: [
    pen([[6, 11], [31, 11]], drawOn(4, 8)), pen([[6, 21], [22, 21]], drawOn(8, 8)), pen([[6, 31], [17, 31]], drawOn(12, 6)),
    { role: 'main', solid: true, type: 'poly', pts: [[27.5, 24], [27.5, 41], [42, 32.5]], round: 2, glass: { solid: true }, k: [[10, {}, 'in'], [16, { dx: -2, s: 0.85 }, 'out'], [24, { dx: 2.5, s: 1.12 }, 'inOut'], [32, {}]] },
  ],
  // The bars of an equaliser jump to the beat
  equalizer: [
    ...([[5.5, 20], [16, 10], [26.5, 24], [37, 15]] as Pt[]).map(([x, y], i): Item => ({ role: i % 2 ? 'tint' : 'main', type: 'rect', x, y, w: 6.5, h: 42 - y, r: 3.2, origin: 'bottom', k: dance(i) })),
  ],
  // A voice, as a wave that ripples along
  waveform: [
    ...([[6, 3], [12, 8], [18, 13.5], [24, 6], [30, 15.5], [36, 9], [42, 4]] as Pt[]).map(([x, half], i): Item => ({ role: 'main', type: 'line', pts: [[x, 24 - half], [x, 24 + half]], w: 3.4, glass: { rod: 5 }, cx: x, cy: 24, k: dance(i) })),
  ],
  // A record takes the needle and turns
  vinyl: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[0, {}, 'in'], [4, { s: 0.97 }, 'out'], [10, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M24 12.5C30.35 12.5 35.5 17.65 35.5 24', w: 2.4 }, { type: 'curve', d: 'M24 35.5C17.65 35.5 12.5 30.35 12.5 24', w: 2.4 }], cx: 24, cy: 24, k: [[4, {}, 'linear'], [44, { r: 360 }]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 24, r: 4.2 },
  ],
  // A cassette goes in and its reels turn
  cassette: [
    { role: 'main', type: 'rect', x: 4, y: 9, w: 40, h: 30, r: 5.5, k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [12, { dy: 1 }, 'out'], [18, {}]] },
    { role: 'accent', hole: true, type: 'rect', x: 10.5, y: 15, w: 27, h: 12.5, r: 6.2 },
    { role: 'accent', type: 'circle', cx: 17.5, cy: 21.3, r: 2.6, k: pulse(14) },
    { role: 'accent', type: 'circle', cx: 30.5, cy: 21.3, r: 2.6, k: pulse(22) },
    { role: 'accent', type: 'line', pts: [[15, 38], [17.5, 33], [30.5, 33], [33, 38]], w: 2.6 },
  ],
  // A strip of film advances a frame
  film: [
    { role: 'main', type: 'rect', x: 7, y: 5, w: 34, h: 38, r: 4.5, k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'in'], [24, { dy: 1 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'group', parts: [10.5, 19, 27.5, 36].flatMap((y) => [{ type: 'rect' as const, x: 10.5, y: y - 1.8, w: 4, h: 4.6, r: 1.2 }, { type: 'rect' as const, x: 33.5, y: y - 1.8, w: 4, h: 4.6, r: 1.2 }]), k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'in'], [24, { dy: 1 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[18.5, 17.5], [29.5, 17.5]], w: 2.6 }, { type: 'line', pts: [[18.5, 30.5], [29.5, 30.5]], w: 2.6 }], k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'in'], [24, { dy: 1 }, 'out'], [32, {}]] },
  ],
  // The clapper comes down, and opens again: action
  clapperboard: [
    { role: 'tint', type: 'rect', x: 5, y: 8, w: 38, h: 8.5, r: 2.6, rot: -14, pivot: [7, 16.5], k: [[0, {}, 'in'], [8, { r: -10 }, 'in'], [14, { r: 15 }, 'out'], [22, { r: 15 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'rect', x: 5, y: 18, w: 38, h: 24, r: 4.5, pivot: [24, 42], k: [[12, {}, 'in'], [15, { s: [1.02, 0.96] }, 'out'], [24, {}]] },
    { role: 'accent', type: 'line', pts: [[11, 26.5], [28, 26.5]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[11, 33.5], [21, 33.5]], w: 2.6 },
  ],
  // A television flickers on
  tv: [
    { role: 'main', type: 'line', pts: [[17, 4.5], [24, 12.5], [31, 4.5]], w: 3.2, glass: { solid: true }, pivot: [24, 12.5], k: swirl },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[14, 39.5], [12, 43.5]], w: 3.2 }, { type: 'line', pts: [[34, 39.5], [36, 43.5]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 12, w: 38, h: 28, r: 6 },
    { role: 'accent', type: 'rect', x: 10, y: 17, w: 20.5, h: 18, r: 3.6, k: [[0, {}, 'linear'], [4, { o: 0.3 }, 'linear'], [8, {}, 'linear'], [10, { o: 0.5 }, 'linear'], [14, {}]] },
    { role: 'accent', type: 'circle', cx: 36.5, cy: 21, r: 1.9 },
    { role: 'accent', type: 'circle', cx: 36.5, cy: 27.5, r: 1.9 },
  ],
  // A projector warms up: its lens glows and its vents breathe
  projector: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[11, 36], [11, 40.5]], w: 3.2 }, { type: 'line', pts: [[37, 36], [37, 40.5]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 13, w: 40, h: 23, r: 5.5, k: rattle },
    { role: 'accent', hole: true, type: 'circle', cx: 15.5, cy: 24.5, r: 6.5, k: pulse(4) },
    { role: 'accent', type: 'line', pts: [[28, 21], [38, 21]], w: 2.6, k: led(8) },
    { role: 'accent', type: 'line', pts: [[28, 27.5], [38, 27.5]], w: 2.6, k: led(12) },
  ],
  // A loudspeaker thumps twice
  speaker: [
    { role: 'main', type: 'rect', x: 11, y: 4.5, w: 26, h: 39, r: 5.5, k: [[0, {}, 'inOut'], [5, { dx: -0.8 }, 'inOut'], [10, { dx: 0.8 }, 'inOut'], [15, { dx: -0.6 }, 'inOut'], [22, {}]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 13.5, r: 2.9 },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 29.5, r: 7.8, k: [[0, {}, 'in'], [5, { s: 1.2 }, 'out'], [10, { s: 0.95 }, 'inOut'], [15, { s: 1.15 }, 'out'], [22, {}]] },
  ],
  // The camera is switched off
  'camera-off': [
    { role: 'main', type: 'path', d: CAMERA, pivot: [24, 41], k: [[0, {}, 'in'], [6, { s: [1.04, 0.94] }, 'out'], [16, {}]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 27.5, r: 8.6 },
    slash([[7, 6], [41, 42.5]], 8),
  ],
  // A headset is put on and its microphone swings round
  headset: [
    { role: 'main', type: 'curve', d: 'M8.5 27V22C8.5 13.4 15.4 6.5 24 6.5S39.5 13.4 39.5 22V27', w: 3.6, glass: { rod: 5.4 }, k: putOn },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 24, w: 9, h: 14, r: 4, k: putOn },
    { role: 'main', overlap: true, type: 'rect', x: 34, y: 24, w: 9, h: 14, r: 4, k: putOn },
    { role: 'main', duo: true, type: 'curve', d: 'M38.5 38V39C38.5 41.2 36.7 43 34.5 43H28', w: 3, glass: { solid: true }, pivot: [38.5, 38], k: [[10, {}, 'in'], [16, { r: -10 }, 'out'], [26, { r: 4 }, 'inOut'], [34, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 26, cy: 43, r: 2.6, glass: { solid: true }, pivot: [38.5, 38], k: [[10, {}, 'in'], [16, { r: -10 }, 'out'], [26, { r: 4 }, 'inOut'], [34, {}]] },
  ],
  // The blades of an aperture close a stop
  aperture: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'group', parts: [0, 60, 120, 180, 240, 300].map((a) => ({ type: 'line' as const, pts: [at(24, 24, 8, a).map((v) => +v.toFixed(2)) as Pt, at(24, 24, 15, a + 62).map((v) => +v.toFixed(2)) as Pt], w: 2.6 })), cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -10, s: 1.06 }, 'out'], [22, { r: 66, s: 0.9 }, 'inOut'], [30, { r: 60 }]] },
  ],
  // Several pictures: the top one is drawn forward
  images: [
    { role: 'tint', type: 'rect', x: 11, y: 5, w: 33, h: 27, r: 5.5, k: [[0, {}, 'in'], [6, { dx: 0.6, dy: -0.6 }, 'out'], [18, { dx: -1.2, dy: 1.2 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'rect', x: 4, y: 13, w: 33, h: 27, r: 5.5, k: [[0, {}, 'in'], [6, { dx: 1.5, dy: -1.5 }, 'out'], [18, { dx: -2, dy: 2 }, 'inOut'], [30, { dx: 0.4, dy: -0.4 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'line', pts: [[9, 34.5], [15.5, 27], [20.5, 31.5], [24.5, 28], [32, 34.5]], w: 2.6, k: [[0, {}, 'in'], [6, { dx: 1.5, dy: -1.5 }, 'out'], [18, { dx: -2, dy: 2 }, 'inOut'], [30, { dx: 0.4, dy: -0.4 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'circle', cx: 13.5, cy: 21, r: 2.4, k: [[0, {}, 'in'], [6, { dx: 1.5, dy: -1.5 }, 'out'], [18, { dx: -2, dy: 2 }, 'inOut'], [30, { dx: 0.4, dy: -0.4 }, 'inOut'], [38, {}]] },
  ],
  // A webcam looks one way, then the other
  webcam: [
    { role: 'main', type: 'line', pts: [[24, 33.5], [24, 40]], w: 3.6 },
    { role: 'main', overlap: true, type: 'curve', d: 'M13 43C15.5 40.5 19.5 39.5 24 39.5S32.5 40.5 35 43', w: 3.6, glass: { rod: 5 } },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 19, r: 14.5 },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 19, r: 6.5, k: [[0, {}, 'inOut'], [8, { dx: -2 }, 'inOut'], [18, { dx: 2 }, 'inOut'], [28, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 19, r: 2.6, glass: { detail: true }, k: [[0, {}, 'inOut'], [8, { dx: -3.5 }, 'inOut'], [18, { dx: 3.5 }, 'inOut'], [28, {}]] },
  ],
  // A tablet is turned on its side and back
  tablet: [
    { role: 'main', type: 'rect', x: 7, y: 4, w: 34, h: 40, r: 5.5, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [20, { r: -90 }, 'inOut'], [30, { r: -90 }, 'inOut'], [44, {}]] },
    { role: 'accent', type: 'line', pts: [[20, 38.5], [28, 38.5]], w: 2.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [20, { r: -90 }, 'inOut'], [30, { r: -90 }, 'inOut'], [44, {}]] },
  ],
  // A router: its lights blink and the signal goes out
  router: [
    { role: 'main', duo: true, type: 'curve', d: 'M18.5 17C21.5 14.3 26.5 14.3 29.5 17', w: 3.2, glass: { rod: 4.8 }, k: drawOn(6, 6) },
    { role: 'main', duo: true, type: 'curve', d: 'M13.5 11.5C19.5 6 28.5 6 34.5 11.5', w: 3.2, glass: { rod: 4.8 }, k: drawOn(12, 8) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[9, 27], [9, 19]], w: 3.2 }, { type: 'line', pts: [[39, 27], [39, 19]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 26.5, w: 40, h: 14.5, r: 5 },
    { role: 'accent', type: 'circle', cx: 11.5, cy: 33.8, r: 2, k: led(2) },
    { role: 'accent', type: 'circle', cx: 18, cy: 33.8, r: 2, k: led(6) },
    { role: 'accent', type: 'line', pts: [[28, 33.8], [37, 33.8]], w: 2.6 },
  ],
  // A SIM card is pushed home
  'sim-card': [
    { role: 'main', type: 'poly', pts: [[10, 5], [29, 5], [38, 14], [38, 43], [10, 43]], round: 3.2, k: lag(plugIn, 0, -1) },
    { role: 'accent', hole: true, type: 'rect', x: 16, y: 21.5, w: 16, h: 15, r: 3.4, k: lag(plugIn, 0, -1) },
    { role: 'accent', type: 'line', pts: [[24, 22.5], [24, 35.5]], w: 2.4, k: lag(plugIn, 0, -1) },
  ],
  // A headset is put on and another world comes up in its lenses
  'vr-headset': [
    { role: 'main', type: 'path', d: 'M11 14H37C40.3 14 43 16.7 43 20V28C43 31.3 40.3 34 37 34H31.5C30 34 28.7 33.2 28 31.9L26.6 29.5C25.4 27.5 22.6 27.5 21.4 29.5L20 31.9C19.3 33.2 18 34 16.5 34H11C7.7 34 5 31.3 5 28V20C5 16.7 7.7 14 11 14Z', k: putOn },
    { role: 'accent', type: 'circle', cx: 14.5, cy: 23, r: 3.4, k: lag(putOn, 0), },
    { role: 'accent', type: 'circle', cx: 33.5, cy: 23, r: 3.4, k: lag(putOn, 0), },
  ],
  // ---------- design and shapes ----------
  // A circle rolls a little way and back
  circle: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, pivot: [24, 41.5], k: [[0, {}, 'in'], [6, { dx: -3, s: [1.03, 0.97] }, 'out'], [18, { dx: 4 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]] },
  ],
  // A square tumbles over onto its next side
  square: [
    { role: 'main', type: 'rect', x: 7, y: 7, w: 34, h: 34, r: 7.5, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { dy: 2, r: -8 }, 'out'], [20, { dy: -6, r: 95 }, 'inOut'], [30, { dy: 1, r: 88 }, 'in'], [38, { r: 90 }]] },
  ],
  // A triangle turns to stand on its next point
  triangle: [
    { role: 'main', type: 'poly', pts: ngon(24, 27, 3, 21), round: 3.2, pivot: [24, 27], k: turnTo(120) },
  ],
  // A hexagon turns a sixth
  hexagon: [
    { role: 'main', type: 'poly', pts: ngon(24, 24, 6, 19.5), round: 3, pivot: [24, 24], k: turnTo(60) },
  ],
  // A pentagon turns a fifth
  pentagon: [
    { role: 'main', type: 'poly', pts: ngon(24, 25, 5, 20), round: 3, pivot: [24, 25], k: turnTo(72) },
  ],
  // A diamond spins on its point
  rhombus: [
    { role: 'main', type: 'poly', pts: [[24, 4.5], [40, 24], [24, 43.5], [8, 24]], round: 3, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.1, 1] }, 'out'], [16, { s: [1.06, 1] }, 'inOut'], [24, { s: [0.1, 1] }, 'out'], [32, {}]] },
  ],
  // Three shapes are dropped into place
  shapes: [
    { role: 'main', type: 'poly', pts: [[24, 4.5], [35, 22], [13, 22]], round: 2.4, k: slot(2, 0, -3) },
    { role: 'tint', type: 'rect', x: 4.5, y: 26.5, w: 17, h: 17, r: 4.2, k: slot(8, -3, 0) },
    { role: 'main', type: 'circle', cx: 34.5, cy: 35, r: 8.8, k: slot(14, 3, 0) },
  ],
  // A cube turns to show its next face
  cube: [
    { role: 'main', type: 'poly', pts: ngon(24, 24, 6, 19.5), round: 2.6, pivot: [24, 24], k: turnTo(120) },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 24], [24, 40]], w: 2.6 }, { type: 'line', pts: [[24, 24], [10.2, 16]], w: 2.6 }, { type: 'line', pts: [[24, 24], [37.8, 16]], w: 2.6 }], pivot: [24, 24], k: turnTo(120) },
  ],
  // A sphere rolls: its equator sways as it goes
  sphere: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: ROLL },
    { role: 'accent', type: 'curve', d: 'M7.5 24C7.5 28.5 15 32 24 32S40.5 28.5 40.5 24', w: 2.6, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { dx: -3, r: -8 }, 'out'], [18, { dx: 4, r: 10 }, 'inOut'], [28, { dx: -0.6, r: -2 }, 'inOut'], [36, {}]] },
  ],
  // A cylinder is set down
  cylinder: [
    { role: 'main', type: 'path', d: 'M8 12C8 8.7 15.2 6 24 6S40 8.7 40 12V36C40 39.3 32.8 42 24 42S8 39.3 8 36Z', pivot: [24, 42], k: pushIn },
    { role: 'accent', type: 'curve', d: 'M10.5 13.5C13 15.8 18 17.3 24 17.3S35 15.8 37.5 13.5', w: 2.6, pivot: [24, 42], k: pushIn },
  ],
  // A pyramid rises from the ground and its edge is drawn
  pyramid: [
    { role: 'main', type: 'poly', pts: [[24, 5.5], [43.5, 40], [4.5, 40]], round: 2.8, pivot: [24, 40], k: [[0, {}, 'in'], [6, { s: [1, 0.3] }, 'out'], [22, { s: [1, 1.05] }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 10.5], [30.5, 37]], w: 2.6, k: drawOn(18, 10) },
  ],
  // A vector shape: its outline is drawn and its four points are pinned
  vector: [
    { role: 'main', type: 'curve', d: 'M10 10H38V38H10Z', w: 3.2, glass: { parts: [{ type: 'path', fillRule: 'evenodd', d: 'M7.6 7.6H40.4V40.4H7.6ZM12.4 12.4H35.6V35.6H12.4Z' }] }, k: drawOn(4, 16) },
    ...([[10, 10], [38, 10], [38, 38], [10, 38]] as Pt[]).map(([x, y], i): Item => ({ role: 'main', solid: true, overlap: true, type: 'rect', x: x - 4.5, y: y - 4.5, w: 9, h: 9, r: 2.4, glass: { solid: true }, k: land(4 + 4 * i) })),
  ],
  // A curve is drawn between two points and its handles swing
  bezier: [
    { role: 'main', type: 'curve', d: 'M8 36C8 16 40 32 40 12', w: 3.6, glass: { rod: 5.2 }, k: drawOn(4, 14) },
    { role: 'main', duo: true, type: 'line', pts: [[8, 36], [22.5, 36]], w: 2.8, glass: { solid: true }, pivot: [8, 36], k: [[14, {}, 'in'], [20, { r: -16 }, 'out'], [28, { r: 8 }, 'inOut'], [36, {}]] },
    { role: 'main', duo: true, type: 'line', pts: [[40, 12], [25.5, 12]], w: 2.8, glass: { solid: true }, pivot: [40, 12], k: [[14, {}, 'in'], [20, { r: -16 }, 'out'], [28, { r: 8 }, 'inOut'], [36, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 4, y: 32, w: 8, h: 8, r: 2.2, glass: { solid: true } },
    { role: 'main', solid: true, overlap: true, type: 'rect', x: 36, y: 8, w: 8, h: 8, r: 2.2, glass: { solid: true } },
  ],
  // A colour is drawn up into the dropper
  eyedropper: [
    { role: 'main', solid: true, type: 'circle', cx: 7.5, cy: 41, r: 2.6, glass: { solid: true }, k: [[0, {}, 'in'], [8, { dx: 4, dy: -4, o: 0 }], [24, { dx: 4, dy: -4, o: 0 }, 'out'], [34, {}]] },
    { role: 'main', type: 'poly', pts: [[26, 16.5], [31.5, 22], [16, 37.5], [10, 38.5], [11, 32.5]], round: 1.8 },
    { role: 'tint', overlap: true, type: 'poly', pts: [[27.5, 11.5], [36.5, 20.5], [33.5, 23.5], [24.5, 14.5]], round: 1.4 },
    { role: 'main', overlap: true, type: 'circle', cx: 36.5, cy: 11.5, r: 6.5, k: [[0, {}, 'in'], [6, { s: 0.78 }, 'out'], [16, { s: 1.1 }, 'inOut'], [24, {}]] },
  ],
  // A fan of colour swatches opens
  swatches: [
    { role: 'main', type: 'rect', x: 8, y: 5.5, w: 12.5, h: 37, r: 4.2, rot: 60, pivot: [14.2, 36.5], k: [[0, {}, 'in'], [8, { r: -58 }, 'out'], [24, { r: 4 }, 'inOut'], [32, {}]] },
    { role: 'tint', type: 'rect', x: 8, y: 5.5, w: 12.5, h: 37, r: 4.2, rot: 30, pivot: [14.2, 36.5], k: [[0, {}, 'in'], [8, { r: -29 }, 'out'], [22, { r: 3 }, 'inOut'], [30, {}]] },
    { role: 'main', type: 'rect', x: 8, y: 5.5, w: 12.5, h: 37, r: 4.2 },
    { role: 'accent', type: 'circle', cx: 14.2, cy: 36.5, r: 2.3 },
  ],
  // A gradient runs across the square, strong to faint
  gradient: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 36, h: 36, r: 8 },
    ...([[13.5, 3.3], [22, 2.7], [29.5, 2.1], [36, 1.6]] as Pt[]).flatMap(([x, r], i) => [15, 24, 33].map((y): Item => ({ role: 'accent', type: 'circle', cx: x, cy: y, r, k: slot(2 + 4 * i, -2, 0) }))),
  ],
  // The front square goes see-through, and comes back
  opacity: [
    { role: 'main', type: 'rect', x: 5, y: 5, w: 26, h: 26, r: 6 },
    { role: 'tint', overlap: true, type: 'rect', x: 17, y: 17, w: 26, h: 26, r: 6, k: [[0, {}, 'in'], [8, { o: 0.25, dx: 2, dy: 2 }, 'inOut'], [22, { dx: -0.5, dy: -0.5 }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'rect', x: 19.5, y: 19.5, w: 9, h: 9, r: 2.2, k: [[0, {}, 'in'], [8, { o: 0.2 }, 'inOut'], [22, {}]] },
  ],
  // A point of colour spreads out into a blur
  blur: [
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 6.5, glass: { solid: true }, k: [[0, {}, 'in'], [8, { s: 1.2 }, 'out'], [22, { s: 0.94 }, 'inOut'], [30, {}]] },
    { role: 'main', solid: true, type: 'group', parts: Array.from({ length: 8 }, (_, i) => ({ type: 'circle' as const, cx: +at(24, 24, 13, i * 45)[0].toFixed(2), cy: +at(24, 24, 13, i * 45)[1].toFixed(2), r: 2.3 })), cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: 0.7, o: 0.2 }, 'out'], [22, { s: 1.08 }, 'inOut'], [30, {}]] },
    { role: 'tint', solid: true, type: 'group', parts: Array.from({ length: 8 }, (_, i) => ({ type: 'circle' as const, cx: +at(24, 24, 19, i * 45 + 22.5)[0].toFixed(2), cy: +at(24, 24, 19, i * 45 + 22.5)[1].toFixed(2), r: 1.7 })), glass: { solid: true }, cx: 24, cy: 24, k: [[4, {}, 'in'], [12, { s: 0.7, o: 0 }, 'out'], [26, { s: 1.08 }, 'inOut'], [34, {}]] },
  ],
  // The corner is made rounder, and its centre moves with it
  'corner-radius': [
    { role: 'main', type: 'curve', d: 'M8 41V24C8 15.2 15.2 8 24 8H41', w: 3.6, glass: { rod: 5.2 }, pivot: [8, 8], k: [[0, {}, 'in'], [8, { s: 0.8 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[24, 24], [24, 13.5]], w: 2.6 }, { type: 'line', pts: [[24, 24], [13.5, 24]], w: 2.6 }], glass: { solid: true }, pivot: [8, 8], k: [[0, {}, 'in'], [8, { s: 0.8 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 24, r: 3.6, glass: { solid: true }, k: [[0, {}, 'in'], [8, { dx: -3.2, dy: -3.2 }, 'out'], [20, { dx: 1, dy: 1 }, 'inOut'], [28, {}]] },
  ],
  // Three things are spaced out evenly between two edges
  distribute: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[5, 6], [5, 42]], w: 3.4 }, { type: 'line', pts: [[43, 6], [43, 42]], w: 3.4 }], glass: { rod: 5 } },
    { role: 'main', type: 'rect', x: 11, y: 13, w: 6.5, h: 22, r: 3, k: [[0, {}, 'in'], [6, { dx: 4 }, 'out'], [16, { dx: -1 }, 'in'], [22, {}]] },
    { role: 'tint', type: 'rect', x: 20.75, y: 9, w: 6.5, h: 30, r: 3 },
    { role: 'main', type: 'rect', x: 30.5, y: 13, w: 6.5, h: 22, r: 3, k: [[4, {}, 'in'], [10, { dx: -4 }, 'out'], [20, { dx: 1 }, 'in'], [26, {}]] },
  ],
  // Four pieces come together into one component
  component: [
    { role: 'main', type: 'rect', x: 17.5, y: 3.5, w: 13, h: 13, r: 2, rot: 45, k: apart(0, -3) },
    { role: 'main', type: 'rect', x: 17.5, y: 31.5, w: 13, h: 13, r: 2, rot: 45, k: apart(0, 3) },
    { role: 'tint', type: 'rect', x: 3.5, y: 17.5, w: 13, h: 13, r: 2, rot: 45, k: apart(-3, 0) },
    { role: 'tint', type: 'rect', x: 31.5, y: 17.5, w: 13, h: 13, r: 2, rot: 45, k: apart(3, 0) },
  ],
  // Two things are gathered into a group
  group: [
    corner([[6, 15], [6, 6], [15, 6]], 2.5, 2.5), corner([[33, 6], [42, 6], [42, 15]], -2.5, 2.5), corner([[6, 33], [6, 42], [15, 42]], 2.5, -2.5), corner([[42, 33], [42, 42], [33, 42]], -2.5, -2.5),
    { role: 'main', type: 'rect', x: 12.5, y: 12.5, w: 13, h: 13, r: 3.4, k: apart(1.8, 1.8) },
    { role: 'tint', type: 'circle', cx: 29.5, cy: 29.5, r: 7, k: apart(-1.8, -1.8) },
  ],
  // The front layer is brought forward
  'bring-front': [
    { role: 'tint', type: 'rect', x: 15, y: 15, w: 28, h: 28, r: 6 },
    { role: 'main', type: 'rect', x: 5, y: 5, w: 26, h: 26, r: 6, k: [[0, {}, 'in'], [6, { dx: 3, dy: 3, s: 0.94 }, 'out'], [18, { dx: -1, dy: -1, s: 1.04 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[18, 24], [18, 12.5]], w: 2.8 }, { type: 'line', pts: [[13, 17], [18, 12], [23, 17]], w: 2.8 }], k: [[0, {}, 'in'], [6, { dx: 3, dy: 5 }, 'out'], [18, { dx: -1, dy: -2.5 }, 'inOut'], [26, {}]] },
  ],
  // The back layer is sent behind
  'send-back': [
    { role: 'main', type: 'rect', x: 17, y: 17, w: 26, h: 26, r: 6, k: [[0, {}, 'in'], [6, { dx: -3, dy: -3 }, 'out'], [18, { dx: 1, dy: 1 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[34, 25.5], [34, 37]], w: 2.8 }, { type: 'line', pts: [[29, 32.5], [34, 37.5], [39, 32.5]], w: 2.8 }], k: [[0, {}, 'in'], [6, { dx: -3, dy: -5 }, 'out'], [18, { dx: 1, dy: 2.5 }, 'inOut'], [26, {}]] },
    { role: 'tint', type: 'rect', x: 5, y: 5, w: 28, h: 28, r: 6 },
  ],
  // A lasso is thrown round, and its tail swings
  lasso: [
    ...Array.from({ length: 9 }, (_, i): Item => ({ role: 'main', type: 'line', pts: Array.from({ length: 5 }, (_, j) => { const a = rad(40 * i + 6.5 * j - 62); return [+(24 + 18.5 * Math.cos(a)).toFixed(2), +(19.5 + 12.5 * Math.sin(a)).toFixed(2)] as Pt; }), w: 3.4, glass: { rod: 5 }, k: drawOn(4 + 2 * i, 4) })),
    { role: 'main', overlap: true, type: 'curve', d: 'M12 29.5C14.5 33.5 14 37.5 9.5 42', w: 3.4, glass: { rod: 5 }, pivot: [12, 29.5], k: [[16, {}, 'in'], [22, { r: 14 }, 'out'], [30, { r: -10 }, 'inOut'], [38, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 12.2, cy: 28.8, r: 3.6, glass: { solid: true } },
  ],
  // ---------- weather and nature, second set ----------
  // The sun comes out from behind the cloud
  'cloud-sun': [
    { role: 'main', duo: true, type: 'group', parts: [0, 45, 90, 270, 315].map((a) => ({ type: 'line' as const, pts: [at(32, 14, 10, a).map((v) => +v.toFixed(2)) as Pt, at(32, 14, 13.5, a).map((v) => +v.toFixed(2)) as Pt], w: 3.2 })), glass: { solid: true }, pivot: [32, 14], k: [[0, {}, 'in'], [8, { r: -20, s: 0.85 }, 'out'], [22, { r: 10 }, 'inOut'], [32, {}]] },
    { role: 'tint', type: 'circle', cx: 32, cy: 14, r: 7, glass: { solid: true }, k: [[0, {}, 'in'], [8, { dy: 4, dx: -2 }, 'out'], [22, { dy: -1.5 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: CLOUD_LOW, k: cloudDrift },
  ],
  // The moon rocks behind a drifting cloud
  'cloud-moon': [
    { role: 'tint', type: 'poly', pts: crescent([31, 14], 10.5, [36.5, 10], 9), round: 0.8, soft: 0.8, glass: { solid: true }, pivot: [31, 14], k: [[0, {}, 'in'], [8, { r: -12 }, 'out'], [22, { r: 8 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'path', d: CLOUD_LOW, k: cloudDrift },
  ],
  // Snow falls from the cloud
  'cloud-snow': [
    { role: 'main', type: 'path', d: CLOUD_HIGH, k: [[0, {}, 'inOut'], [8, { dy: 1, s: [1.03, 0.97] }, 'inOut'], [20, { dy: -0.6 }, 'inOut'], [30, {}]] },
    { role: 'tint', solid: true, type: 'circle', cx: 12.5, cy: 36, r: 2.6, k: fallDrop(4) },
    { role: 'tint', solid: true, type: 'circle', cx: 22.5, cy: 39.5, r: 2.6, k: fallDrop(10) },
    { role: 'tint', solid: true, type: 'circle', cx: 32.5, cy: 36, r: 2.6, k: fallDrop(16) },
  ],
  // Lightning strikes out of the cloud
  'cloud-lightning': [
    { role: 'main', type: 'path', d: CLOUD_HIGH, k: [[2, {}, 'in'], [6, { s: [1.03, 0.96] }, 'out'], [16, {}]] },
    { role: 'main', solid: true, type: 'poly', pts: [[27, 23.5], [14.5, 37], [22, 37], [18.5, 46.5], [32, 32], [24.5, 32]], round: 0.5, soft: 0.3, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { o: 0.2 }, 'linear'], [5, {}, 'linear'], [8, { o: 0.3 }, 'linear'], [10, {}, 'in'], [14, { dy: 2, s: 1.1 }, 'out'], [22, {}]] },
  ],
  // Fog drifts under the cloud
  'cloud-fog': [
    { role: 'main', type: 'path', d: CLOUD_HIGH },
    { role: 'tint', duo: true, type: 'line', pts: [[7, 35], [35, 35]], w: 3.4, glass: { solid: true }, k: [[0, {}, 'inOut'], [10, { dx: 3 }, 'inOut'], [24, { dx: -2 }, 'inOut'], [36, {}]] },
    { role: 'tint', duo: true, type: 'line', pts: [[13, 41.5], [41, 41.5]], w: 3.4, glass: { solid: true }, k: [[0, {}, 'inOut'], [10, { dx: -3 }, 'inOut'], [24, { dx: 2 }, 'inOut'], [36, {}]] },
  ],
  // A rainbow is drawn, band by band
  rainbow: [
    { role: 'main', type: 'curve', d: 'M5 38C5 27.5 13.5 19 24 19S43 27.5 43 38', w: 3.8, glass: { rod: 5.4 }, k: drawOn(4, 12) },
    { role: 'tint', duo: true, type: 'curve', d: 'M11.2 38C11.2 30.9 16.9 25.2 24 25.2S36.8 30.9 36.8 38', w: 3.8, glass: { solid: true }, k: drawOn(8, 12) },
    { role: 'main', type: 'curve', d: 'M17.4 38C17.4 34.4 20.4 31.4 24 31.4S30.6 34.4 30.6 38', w: 3.8, glass: { rod: 5.4 }, k: drawOn(12, 12) },
  ],
  // A tornado twists as it goes
  tornado: [
    ...([[6, 42, 9], [10, 38, 16.5], [14.5, 33, 24], [19, 29, 31.5], [22, 26.5, 39]] as [number, number, number][]).map(([x0, x1, y], i): Item => ({ role: 'main', type: 'line', pts: [[x0, y], [x1, y]], w: 3.6, glass: { rod: 5.2 }, k: [[2 * i, {}, 'inOut'], [2 * i + 8, { dx: i % 2 ? -3 : 3 }, 'inOut'], [2 * i + 18, { dx: i % 2 ? 2 : -2 }, 'inOut'], [2 * i + 28, {}]] })),
  ],
  // A snowman rocks, pleased with himself
  snowman: [
    { role: 'tint', solid: true, type: 'rect', x: 18.5, y: 2.5, w: 11, h: 6.5, r: 1.8, glass: { solid: true }, pivot: [24, 43], k: wobble },
    { role: 'main', type: 'circle', cx: 24, cy: 31.5, r: 12, pivot: [24, 43], k: wobble },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 14.5, r: 7.5, pivot: [24, 43], k: wobble },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 21.3, cy: 13.5, r: 1.7 }, { type: 'circle', cx: 26.7, cy: 13.5, r: 1.7 }, { type: 'circle', cx: 24, cy: 27.5, r: 2 }, { type: 'circle', cx: 24, cy: 34.5, r: 2 }], pivot: [24, 43], k: wobble },
  ],
  // A star shoots across the sky
  'shooting-star': [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[25.5, 23.5], [7, 42]], w: 3.2 }, { type: 'line', pts: [[19.5, 15], [9.5, 25]], w: 3.2 }, { type: 'line', pts: [[33.5, 29], [23.5, 39]], w: 3.2 }], glass: { solid: true }, k: [[0, {}, 'linear'], [4, { o: 0 }], [18, { o: 0 }, 'out'], [30, {}]] },
    { role: 'main', type: 'poly', pts: starPts(33.5, 14.5, 5, 10.5, 4.6), round: 1.4, soft: 1, k: shootOut },
  ],
  // A planet turns inside its tilting ring
  planet: [
    { role: 'main', type: 'curve', d: 'M4 24C4 20.7 12.95 18 24 18S44 20.7 44 24', w: 3.2, rot: -20, glass: { solid: true }, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -8 }, 'out'], [20, { r: 8 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 11.5, k: [[0, {}, 'in'], [8, { s: 0.94 }, 'out'], [20, { s: 1.04 }, 'inOut'], [30, {}]] },
    { role: 'main', type: 'curve', d: 'M44 24C44 27.3 35.05 30 24 30S4 27.3 4 24', w: 3.2, rot: -20, glass: { solid: true }, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -8 }, 'out'], [20, { r: 8 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]] },
  ],
  // A wave rears up and curls over
  wave: [
    { role: 'main', type: 'curve', d: 'M4 34C4 22 12 12 24 12C31 12 36 16 36 21.5C36 25.5 33 28.5 29.5 28.5C26.5 28.5 24.5 26.5 24.5 24', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 18) },
    { role: 'main', duo: true, type: 'curve', d: 'M4 40.5C10 37 16 37 22 40.5S34 44 44 39.5', w: 3.4, glass: { solid: true }, k: [[0, {}, 'inOut'], [10, { dx: -2 }, 'inOut'], [22, { dx: 2 }, 'inOut'], [34, {}]] },
  ],
  // A volcano shakes and throws out fire
  volcano: [
    { role: 'tint', solid: true, type: 'circle', cx: 24, cy: 9, r: 2.8, k: bubbleUp(6) },
    { role: 'tint', solid: true, type: 'circle', cx: 17.5, cy: 6, r: 2.2, k: bubbleUp(10) },
    { role: 'tint', solid: true, type: 'circle', cx: 30.5, cy: 6, r: 2.2, k: bubbleUp(14) },
    { role: 'main', type: 'poly', pts: [[4, 42], [16.5, 16], [31.5, 16], [44, 42]], round: 2.6, k: rattle },
    { role: 'accent', type: 'poly', pts: [[18.5, 16.8], [21.5, 23.5], [24, 19.5], [26.5, 24.5], [29.5, 16.8]], round: 0.9, k: rattle },
  ],
  // A cactus sways a little in the heat
  cactus: [
    { role: 'main', type: 'rect', x: 19, y: 5.5, w: 10, h: 37.5, r: 5, pivot: [24, 43], k: leafSway },
    { role: 'main', overlap: true, type: 'path', d: 'M19 30.5H15C11.1 30.5 8 27.4 8 23.5V19C8 17.3 9.3 16 11 16S14 17.3 14 19V23.5C14 24.1 14.4 24.5 15 24.5H19Z', pivot: [24, 43], k: leafSway },
    { role: 'main', overlap: true, type: 'path', d: 'M29 25.5H33C36.9 25.5 40 22.4 40 18.5V15C40 13.3 38.7 12 37 12S34 13.3 34 15V18.5C34 19.1 33.6 19.5 33 19.5H29Z', pivot: [24, 43], k: leafSway },
    { role: 'accent', type: 'line', pts: [[24, 12], [24, 19]], w: 2.6, pivot: [24, 43], k: leafSway },
  ],
  // A palm tree: its fronds toss in the breeze
  'palm-tree': [
    { role: 'main', type: 'curve', d: 'M21.5 43.5C21.5 33.5 23 25 26.5 17.5', w: 4.2, glass: { solid: true } },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'path', d: 'M27 17C22 10.5 14 9.5 7.5 13C14.5 13.8 20.5 15.5 27 17Z' }, { type: 'path', d: 'M27 17C32 11 39.5 10.5 44.5 14.5C38.5 14.5 32.5 15.5 27 17Z' }, { type: 'path', d: 'M27 17C20.5 18 14.5 22 12 28.5C17 23.5 22 20 27 17Z' }, { type: 'path', d: 'M27 17C33 18.5 38.5 22.5 40.5 28.5C36.5 24 31.5 20.5 27 17Z' }, { type: 'path', d: 'M27 17C24 10 26.5 5 32 3C30.5 8 29 12.5 27 17Z' }], pivot: [27, 17], k: leafSway },
  ],
  // A pine tree sways and drops a cone
  'pine-tree': [
    { role: 'tint', solid: true, type: 'rect', x: 21, y: 35, w: 6, h: 8.5, r: 2.4 },
    { role: 'main', type: 'poly', pts: [[24, 4], [32.5, 15], [28.5, 15], [36.5, 26], [31.5, 26], [41, 38], [7, 38], [16.5, 26], [11.5, 26], [19.5, 15], [15.5, 15]], round: 1.8, soft: 1.2, pivot: [24, 43], k: leafSway },
  ],
  // A mushroom springs up
  mushroom: [
    { role: 'tint', type: 'path', d: 'M18.5 27H29.5L31 38C31.3 40.3 29.5 42.5 27 42.5H21C18.5 42.5 16.7 40.3 17 38Z', pivot: [24, 42.5], k: bounce },
    { role: 'main', overlap: true, type: 'path', d: 'M5 24C5 13.5 13.5 6 24 6S43 13.5 43 24C43 26 41.5 27.5 39.5 27.5H8.5C6.5 27.5 5 26 5 24Z', pivot: [24, 42.5], k: bounce },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 15.5, cy: 17.5, r: 2.9 }, { type: 'circle', cx: 26.5, cy: 13, r: 2.5 }, { type: 'circle', cx: 34, cy: 20.5, r: 2.2 }], pivot: [24, 42.5], k: bounce },
  ],
  // A seedling pushes up and opens its two leaves
  sprout: [
    { role: 'main', type: 'line', pts: [[24, 43.5], [24, 22]], w: 3.6, glass: { solid: true }, pivot: [24, 43.5], k: [[0, {}, 'in'], [6, { s: [1, 0.3] }, 'out'], [20, { s: [1, 1.06] }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'path', d: 'M24 27C24 20 18.5 14.5 9 14.5C9 21.5 14.5 27 24 27Z', pivot: [24, 27], k: [[0, {}, 'in'], [6, { s: 0.2, dy: 13 }, 'out'], [20, { s: 1.08, r: -6 }, 'inOut'], [28, {}]] },
    { role: 'tint', overlap: true, type: 'path', d: 'M24 21C24 14 29.5 8.5 39 8.5C39 15.5 33.5 21 24 21Z', pivot: [24, 21], k: [[2, {}, 'in'], [8, { s: 0.2, dy: 17 }, 'out'], [22, { s: 1.08, r: 6 }, 'inOut'], [30, {}]] },
  ],
  // A four-leaf clover turns a leaf round
  clover: [
    { role: 'main', type: 'curve', d: 'M24 29C24 35.5 26 40 30.5 43.5', w: 3.6, glass: { solid: true } },
    { role: 'main', type: 'group', parts: [{ type: 'circle', cx: 16.5, cy: 14, r: 7.5 }, { type: 'circle', cx: 31.5, cy: 14, r: 7.5 }, { type: 'circle', cx: 16.5, cy: 29, r: 7.5 }, { type: 'circle', cx: 31.5, cy: 29, r: 7.5 }], cx: 24, cy: 21.5, k: turnTo(90) },
  ],
  // A tulip nods on its stem
  tulip: [
    { role: 'main', type: 'line', pts: [[24, 29], [24, 43.5]], w: 3.6, glass: { solid: true } },
    { role: 'tint', type: 'path', d: 'M24 40.5C24 34.5 28 31 35 31C35 36.5 31 40.5 24 40.5Z', pivot: [24, 40.5], k: lag(leafSway, 3, 0.6) },
    { role: 'main', overlap: true, type: 'path', d: 'M13 10C16 12 18.5 12.5 20.5 9.5L24 5L27.5 9.5C29.5 12.5 32 12 35 10V18C35 24.1 30.1 29 24 29S13 24.1 13 18Z', pivot: [24, 43], k: leafSway },
  ],
  // A campfire flickers on its logs
  campfire: [
    { role: 'tint', duo: true, type: 'group', parts: [{ type: 'line', pts: [[7.5, 37], [40.5, 43]], w: 4.2 }, { type: 'line', pts: [[40.5, 37], [7.5, 43]], w: 4.2 }], glass: { solid: true } },
    { role: 'main', type: 'path', d: 'M24 3.5C25 8.5 30 11.5 32.3 16.3C35.5 23 33 30.5 26.8 33.5H21.2C15 31.2 12.3 25 14.7 18.8C15.6 16.3 17.4 14.5 18.6 12.2C19.4 14.5 20.5 15.7 22 16.5C21.2 12.2 22 7 24 3.5Z', pivot: [24, 33.5], k: flicker },
    { role: 'accent', type: 'path', d: 'M24 20.5C26 23 28 24.6 28 27.3C28 29.7 26.2 31.3 24 31.3S20 29.7 20 27.3C20 25.7 20.8 24.5 21.6 23.6C22.4 24.7 23.2 25.1 23.6 25.1C23.2 23.3 23.4 22 24 20.5Z', pivot: [24, 31.3], k: lag(flicker, 3, 1) },
  ],
  // A butterfly beats its wings
  butterfly: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 12.5], [20.5, 7]], w: 2.4 }, { type: 'line', pts: [[24, 12.5], [27.5, 7]], w: 2.4 }, { type: 'line', pts: [[24, 12.5], [24, 37.5]], w: 3.6 }], glass: { solid: true } },
    { role: 'main', type: 'group', parts: [{ type: 'path', d: 'M22 23C19.5 13.5 12.5 7 7 9.5C2.5 12 4.5 21.5 22 23Z' }, { type: 'path', d: 'M22 25.5C13.5 26 8 30.5 10 36C12 40.5 19 37.5 22 25.5Z' }], pivot: [22.5, 24], k: flap() },
    { role: 'tint', type: 'group', parts: [{ type: 'path', d: 'M26 23C28.5 13.5 35.5 7 41 9.5C45.5 12 43.5 21.5 26 23Z' }, { type: 'path', d: 'M26 25.5C34.5 26 40 30.5 38 36C36 40.5 29 37.5 26 25.5Z' }], pivot: [25.5, 24], k: flap() },
  ],
  // A bee hovers, wings a blur
  bee: [
    { role: 'tint', type: 'rect', x: 14.5, y: 5.5, w: 10, h: 15, r: 5, rot: -22, pivot: [22, 20], k: whirl },
    { role: 'tint', type: 'rect', x: 24.5, y: 5.5, w: 10, h: 15, r: 5, rot: 22, pivot: [27, 20], k: lag(whirl, 2) },
    { role: 'main', type: 'poly', pts: [[11, 23.5], [5, 27], [11, 30.5]], round: 1, k: [[0, {}, 'inOut'], [8, { dy: -2, dx: 1 }, 'inOut'], [18, { dy: 1, dx: -1 }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 10, y: 18, w: 30, h: 18, r: 9, k: [[0, {}, 'inOut'], [8, { dy: -2, dx: 1 }, 'inOut'], [18, { dy: 1, dx: -1 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[19, 19.5], [19, 34.5]], w: 3.2 }, { type: 'line', pts: [[26.5, 19.5], [26.5, 34.5]], w: 3.2 }, { type: 'circle', cx: 34.5, cy: 25, r: 1.9 }], k: [[0, {}, 'inOut'], [8, { dy: -2, dx: 1 }, 'inOut'], [18, { dy: 1, dx: -1 }, 'inOut'], [28, {}]] },
  ],
  // A fish swims with a flick of its tail
  fish: [
    { role: 'tint', type: 'poly', pts: [[34.5, 24], [44.5, 15], [44.5, 33]], round: 2, pivot: [34.5, 24], k: [[0, {}, 'in'], [6, { s: [0.6, 1] }, 'out'], [12, {}, 'in'], [18, { s: [0.6, 1] }, 'out'], [26, {}]] },
    { role: 'main', overlap: true, type: 'path', d: 'M5 24C11 14 21.5 11 29.5 14.5C33 16 35.5 19.5 36.5 24C35.5 28.5 33 32 29.5 33.5C21.5 37 11 34 5 24Z', k: [[0, {}, 'in'], [8, { dx: -3, r: -4 }, 'out'], [18, { dx: 3, r: 3 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 13.5, cy: 21.5, r: 2.1, k: [[0, {}, 'in'], [8, { dx: -3, r: -4 }, 'out'], [18, { dx: 3, r: 3 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'curve', d: 'M20.5 18.5C22.5 21.5 22.5 26.5 20.5 29.5', w: 2.4, k: [[0, {}, 'in'], [8, { dx: -3, r: -4 }, 'out'], [18, { dx: 3, r: 3 }, 'inOut'], [28, {}]] },
  ],
  // A bird hops and sings
  bird: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 38], [19, 43.5]], w: 2.8 }, { type: 'line', pts: [[25.5, 38], [25.5, 43.5]], w: 2.8 }], glass: { solid: true } },
    { role: 'tint', type: 'poly', pts: [[11.5, 29.5], [3.5, 35.5], [12.5, 37.5]], round: 1.2, pivot: [22, 43], k: bounce },
    { role: 'tint', type: 'poly', pts: [[33, 19.5], [42.5, 23.5], [33.5, 27.5]], round: 1.2, pivot: [22, 43], k: bounce },
    { role: 'main', overlap: true, type: 'circle', cx: 22, cy: 25.5, r: 13.5, pivot: [22, 43], k: bounce },
    { role: 'accent', type: 'circle', cx: 27.5, cy: 20.5, r: 2, pivot: [22, 43], k: bounce },
    { role: 'accent', type: 'path', d: 'M25 25.5C21 31.8 14 32.5 10.5 28.5C13.5 25.5 19.5 24 25 25.5Z', pivot: [22, 43], k: bounce },
  ],
  // A scallop shell: its ridges are drawn out from the hinge
  shell: [
    { role: 'tint', type: 'rect', x: 17.5, y: 37.5, w: 13, h: 6, r: 2.6 },
    { role: 'main', overlap: true, type: 'path', d: 'M24 40C13.5 37 5 28.5 5 19.5C5 16.5 7.5 14.5 10 15.5C10.5 11.5 14.5 9.5 17.5 11C19 7.5 22 6 24 6S29 7.5 30.5 11C33.5 9.5 37.5 11.5 38 15.5C40.5 14.5 43 16.5 43 19.5C43 28.5 34.5 37 24 40Z', pivot: [24, 40], k: [[0, {}, 'in'], [6, { s: [1.04, 0.95] }, 'out'], [16, {}]] },
    ...([[12, 20], [17.5, 14.5], [24, 12], [30.5, 14.5], [36, 20]] as Pt[]).map(([x, y], i): Item => ({ role: 'accent', type: 'line', pts: [[24, 36], [x, y]], w: 2.4, k: drawOn(4 + 2 * i, 8) })),
  ],
  // ---------- health, food and life, second set ----------
  // A heart beats and its trace is drawn across it
  'heart-pulse': [
    { role: 'main', type: 'path', d: heartD(24, 25, 38), k: heartBeat },
    { role: 'accent', type: 'line', pts: [[9.5, 24.5], [16, 24.5], [19.5, 17.5], [24.5, 31.5], [28, 22.5], [30.5, 24.5], [38.5, 24.5]], w: 2.8, k: drawOn(4, 16) },
  ],
  // A stethoscope listens: its bell pulses with what it hears
  stethoscope: [
    { role: 'main', type: 'curve', d: 'M11 6V15.5C11 21 15.5 25.5 21 25.5S31 21 31 15.5V6', w: 3.4, glass: { rod: 5 } },
    { role: 'main', solid: true, overlap: true, type: 'group', parts: [{ type: 'circle', cx: 11, cy: 5.5, r: 2.6 }, { type: 'circle', cx: 31, cy: 5.5, r: 2.6 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'curve', d: 'M21 25.5V31C21 36.5 25.5 41 31 41S41 36.5 41 31V28', w: 3.4, glass: { rod: 5 }, k: drawOn(4, 12) },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 41, cy: 23.5, r: 4.8, glass: { solid: true }, k: [[4, {}, 'in'], [8, { s: 1.25 }, 'out'], [14, { s: 0.95 }, 'inOut'], [20, { s: 1.18 }, 'out'], [30, {}]] },
  ],
  // A syringe: the plunger goes in and a drop comes out
  syringe: [
    { role: 'main', type: 'line', pts: [[13, 24], [3.5, 24]], w: 2.8, glass: { solid: true }, rot: -45, pivot: [24, 24] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[34, 24], [42.5, 24]], w: 3.4 }, { type: 'line', pts: [[42.5, 18], [42.5, 30]], w: 3.4 }], glass: { solid: true }, rot: -45, pivot: [24, 24], k: [[0, {}, 'in'], [8, { dx: 1.5, dy: -1.5 }, 'out'], [20, { dx: -3.5, dy: 3.5 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 12, y: 17.5, w: 23, h: 13, r: 3.4, rot: -45, pivot: [24, 24] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[19, 18.5], [19, 23]], w: 2.6 }, { type: 'line', pts: [[25.5, 18.5], [25.5, 23]], w: 2.6 }], rot: -45, pivot: [24, 24] },
    { role: 'main', solid: true, type: 'circle', cx: 6.8, cy: 41.2, r: 2.4, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { o: 0, s: 0 }], [18, { o: 0, s: 0 }, 'out'], [26, { s: 1.3 }, 'inOut'], [34, {}]] },
  ],
  // A tooth, tapped: it rocks and gleams
  tooth: [
    { role: 'main', type: 'path', d: TOOTH, pivot: [24, 42], k: wobble },
    { role: 'main', solid: true, type: 'path', d: sparkle(39, 8.5, 4.8), pivot: [39, 8.5], k: twinkle(10) },
  ],
  // Lungs breathe in and out
  lungs: [
    { role: 'main', type: 'line', pts: [[24, 5.5], [24, 22]], w: 3.6, glass: { solid: true }, k: [[0, {}, 'in'], [4, { dy: 0.8 }, 'out'], [16, { dy: -1.5 }, 'inOut'], [30, {}]] },
    { role: 'main', type: 'path', d: 'M19.5 14C15 14 7 22.5 7 34.5C7 38.5 9.5 41 13 41C17.5 41 21 38 21 33.5V15.5C21 14.7 20.3 14 19.5 14Z', pivot: [21, 14], k: [[0, {}, 'in'], [4, { s: 0.97 }, 'out'], [16, { s: 1.1, dx: -1.2 }, 'inOut'], [30, {}]] },
    { role: 'tint', type: 'path', d: 'M28.5 14C33 14 41 22.5 41 34.5C41 38.5 38.5 41 35 41C30.5 41 27 38 27 33.5V15.5C27 14.7 27.7 14 28.5 14Z', pivot: [27, 14], k: [[0, {}, 'in'], [4, { s: 0.97 }, 'out'], [16, { s: 1.1, dx: 1.2 }, 'inOut'], [30, {}]] },
  ],
  // A strand of DNA turns about its axis
  dna: [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[18.5, 11.5], [29.5, 11.5]], w: 2.8 }, { type: 'line', pts: [[18.5, 36.5], [29.5, 36.5]], w: 2.8 }], glass: { solid: true } },
    { role: 'main', type: 'curve', d: 'M14 5C14 14 34 16 34 24S14 34 14 43', w: 3.4, glass: { rod: 5 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.2, 1] }, 'out'], [16, { s: [1.05, 1] }, 'inOut'], [24, { s: [0.2, 1] }, 'out'], [32, {}]] },
    { role: 'main', type: 'curve', d: 'M34 5C34 14 14 16 14 24S34 34 34 43', w: 3.4, glass: { solid: true }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.2, 1] }, 'out'], [16, { s: [1.05, 1] }, 'inOut'], [24, { s: [0.2, 1] }, 'out'], [32, {}]] },
  ],
  // A microscope is brought into focus
  microscope: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[9, 42.5], [40, 42.5]], w: 3.6 }, { type: 'line', pts: [[10, 35], [27, 35]], w: 3.4 }], glass: { rod: 5 } },
    { role: 'main', type: 'curve', d: 'M31.5 19.5C38 22 41 28 39 34.5C38 37.8 35.5 40.5 32 42.5', w: 3.6, glass: { rod: 5.2 } },
    { role: 'tint', type: 'rect', x: 21, y: 26.5, w: 6, h: 5.5, r: 1.6, rot: 20, pivot: [24, 17], k: [[0, {}, 'in'], [8, { dx: -0.7, dy: 2 }, 'out'], [18, { dx: 0.5, dy: -1.5 }, 'inOut'], [26, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 19, y: 5, w: 10, h: 22.5, r: 3.4, rot: 20, pivot: [24, 17], k: [[0, {}, 'in'], [8, { dx: -0.7, dy: 2 }, 'out'], [18, { dx: 0.5, dy: -1.5 }, 'inOut'], [26, {}]] },
  ],
  // A virus turns, spikes out
  virus: [
    { role: 'main', type: 'group', parts: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ({ type: 'line' as const, pts: [at(24, 24, 11, a).map((v) => +v.toFixed(2)) as Pt, at(24, 24, 17.5, a).map((v) => +v.toFixed(2)) as Pt], w: 3.2 })), glass: { solid: true }, cx: 24, cy: 24, k: turnTo(45) },
    { role: 'main', solid: true, type: 'group', parts: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ({ type: 'circle' as const, cx: +at(24, 24, 18.8, a)[0].toFixed(2), cy: +at(24, 24, 18.8, a)[1].toFixed(2), r: 2.5 })), glass: { solid: true }, cx: 24, cy: 24, k: turnTo(45) },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 24, r: 11 },
    { role: 'accent', type: 'circle', cx: 20.5, cy: 21.5, r: 2.2, k: dayPop(10) },
    { role: 'accent', type: 'circle', cx: 27.5, cy: 27, r: 2.6, k: dayPop(14) },
  ],
  // A face mask is put on: its loops stretch and it settles
  mask: [
    { role: 'tint', duo: true, type: 'curve', d: 'M9 19C5.5 19 4 21.8 4 24.5S5.5 30 9 30', w: 3.2, glass: { solid: true }, pivot: [9, 24.5], k: [[0, {}, 'in'], [6, { s: [1.5, 1] }, 'out'], [16, { s: [0.9, 1] }, 'in'], [24, {}]] },
    { role: 'tint', duo: true, type: 'curve', d: 'M39 19C42.5 19 44 21.8 44 24.5S42.5 30 39 30', w: 3.2, glass: { solid: true }, pivot: [39, 24.5], k: [[0, {}, 'in'], [6, { s: [1.5, 1] }, 'out'], [16, { s: [0.9, 1] }, 'in'], [24, {}]] },
    { role: 'main', type: 'path', d: 'M9 16.5C14 16.5 19 14.5 24 12C29 14.5 34 16.5 39 16.5V29C39 33 31 38.5 24 38.5S9 33 9 29Z', k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [16, { dy: 1 }, 'out'], [24, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[14.5, 22.5], [33.5, 22.5]], w: 2.6 }, { type: 'line', pts: [[14.5, 28.5], [33.5, 28.5]], w: 2.6 }], k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [16, { dy: 1 }, 'out'], [24, {}]] },
  ],
  // Someone steps on the scale and the needle swings up
  'weight-scale': [
    { role: 'main', type: 'rect', x: 6, y: 6.5, w: 36, h: 35.5, r: 8, pivot: [24, 42], k: [[0, {}, 'in'], [6, { s: [1.02, 0.95] }, 'out'], [16, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M14 23C14 17.5 18.5 13 24 13S34 17.5 34 23', w: 2.6 }, { type: 'line', pts: [[14, 23], [34, 23]], w: 2.6 }] },
    { role: 'accent', type: 'line', pts: [[24, 22.5], [24, 16.5]], w: 2.6, pivot: [24, 23], k: [[0, {}, 'in'], [6, { r: -12 }, 'out'], [16, { r: 40 }, 'inOut'], [26, { r: 24 }, 'inOut'], [36, {}]] },
  ],
  // A drop of blood gathers and falls
  blood: [
    { role: 'main', type: 'path', d: DROPLET, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: -3, s: [0.95, 1.06] }, 'in'], [14, { dy: 2, s: [1.08, 0.9] }, 'out'], [22, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 24.5], [24, 35.5]], w: 3 }, { type: 'line', pts: [[18.5, 30], [29.5, 30]], w: 3 }], k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [14, { dy: 2.5 }, 'out'], [22, {}]] },
  ],
  // The backrest of a hospital bed is raised
  'hospital-bed': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[33.5, 7], [33.5, 17]], w: 3.4 }, { type: 'line', pts: [[28.5, 12], [38.5, 12]], w: 3.4 }], glass: { solid: true }, cx: 33.5, cy: 12, k: pulse(14) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[5, 9], [5, 41.5]], w: 3.6 }, { type: 'line', pts: [[43, 27.5], [43, 41.5]], w: 3.6 }], glass: { solid: true } },
    { role: 'tint', type: 'rect', x: 7, y: 19.5, w: 16, h: 7.5, r: 3.4, rot: -28, pivot: [8.5, 30.5], k: [[0, {}, 'in'], [8, { r: 16 }, 'out'], [24, { r: -8 }, 'inOut'], [34, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 29.5, w: 38, h: 7.5, r: 3.4 },
  ],
  // A runner in full stride
  running: [
    { role: 'main', solid: true, type: 'circle', cx: 30.5, cy: 8.5, r: 4.2, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dx: -3, dy: 1 }, 'out'], [12, { dy: -2 }, 'inOut'], [18, { dx: 3, dy: 1 }, 'inOut'], [24, { dx: 1, dy: -1.5 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[27, 15.5], [21.5, 27]], w: 3.6 }, { type: 'line', pts: [[27.5, 17], [19, 19.5], [15.5, 25]], w: 3.6 }, { type: 'line', pts: [[27.5, 17], [33.5, 21.5], [38.5, 18.5]], w: 3.6 }, { type: 'line', pts: [[21.5, 27], [28.5, 31.5], [26.5, 41.5]], w: 3.6 }, { type: 'line', pts: [[21.5, 27], [15.5, 33], [8, 33.5]], w: 3.6 }], glass: { rod: 5.2 }, k: [[0, {}, 'in'], [6, { dx: -3, dy: 1 }, 'out'], [12, { dy: -2 }, 'inOut'], [18, { dx: 3, dy: 1 }, 'inOut'], [24, { dx: 1, dy: -1.5 }, 'inOut'], [32, {}]] },
  ],
  // A water bottle is shaken: the water sloshes inside
  'water-bottle': [
    { role: 'tint', type: 'rect', x: 19, y: 4.5, w: 10, h: 8, r: 2.6, pivot: [24, 41.5], k: swirl },
    { role: 'main', overlap: true, type: 'rect', x: 15, y: 13, w: 18, h: 29.5, r: 6, pivot: [24, 41.5], k: swirl },
    { role: 'accent', type: 'curve', d: 'M16.5 24C19 22 21.5 22 24 24S29 26 31.5 24', w: 2.6, pivot: [24, 41.5], k: lag(swirl, 3, 1.6) },
  ],
  // A burger is put together: the patty, then the top of the bun
  burger: [
    { role: 'main', type: 'rect', x: 7, y: 33.5, w: 34, h: 8.5, r: 4.2 },
    { role: 'tint', type: 'rect', x: 4.5, y: 23.5, w: 39, h: 7.5, r: 3.7, k: stack(4) },
    { role: 'main', type: 'path', d: 'M7 20C7 12.8 14.6 7 24 7S41 12.8 41 20V21H7Z', k: stack(8) },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 16.5, cy: 14, r: 1.7 }, { type: 'circle', cx: 24, cy: 11.5, r: 1.7 }, { type: 'circle', cx: 31.5, cy: 14, r: 1.7 }], k: stack(8) },
  ],
  // A scoop of ice cream lands on its cone
  'ice-cream': [
    { role: 'tint', type: 'poly', pts: [[14, 24], [34, 24], [24, 45]], round: 2.2 },
    { role: 'main', overlap: true, type: 'path', d: 'M12.5 16.5C12.5 10.2 17.6 5 24 5S35.5 10.2 35.5 16.5C35.5 19.4 33.4 21.5 30.9 21.5C29.3 21.5 28 20.7 27.3 19.5C26.6 20.7 25.4 21.5 24 21.5S21.4 20.7 20.7 19.5C20 20.7 18.7 21.5 17.1 21.5C14.6 21.5 12.5 19.4 12.5 16.5Z', pivot: [24, 24], k: touchDown },
  ],
  // A doughnut tumbles
  donut: [
    { role: 'main', type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 17.5) + circleD(24, 24, 6) },
    { role: 'accent', type: 'line', pts: [[13.5, 16], [16, 13.5]], w: 2.6, k: sprinkle(5) },
    { role: 'accent', type: 'line', pts: [[30, 12], [33.5, 13.5]], w: 2.6, k: sprinkle(8) },
    { role: 'accent', type: 'line', pts: [[34.5, 25], [35.5, 28.5]], w: 2.6, k: sprinkle(11) },
    { role: 'accent', type: 'line', pts: [[26, 35], [29.5, 34]], w: 2.6, k: sprinkle(14) },
    { role: 'accent', type: 'line', pts: [[13, 28], [15, 31]], w: 2.6, k: sprinkle(17) },
  ],
  // A glass of wine is swirled
  wine: [
    { role: 'main', type: 'line', pts: [[24, 27], [24, 41]], w: 3.4, pivot: [24, 41.5], k: clink },
    { role: 'main', overlap: true, type: 'line', pts: [[16, 41.5], [32, 41.5]], w: 3.4, pivot: [24, 41.5], k: clink },
    { role: 'main', overlap: true, type: 'path', d: 'M13 5.5H35V16C35 22.1 30.1 27 24 27S13 22.1 13 16Z', pivot: [24, 41.5], k: clink },
    { role: 'accent', type: 'line', pts: [[15, 15], [33, 15]], w: 2.6, pivot: [24, 41.5], k: clink },
  ],
  // A mug of beer is raised
  beer: [
    { role: 'tint', duo: true, type: 'curve', d: 'M33 19H36.5C39.5 19 42 21.5 42 24.5V29.5C42 32.5 39.5 35 36.5 35H33', w: 3.4, glass: { solid: true }, pivot: [21, 42], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [16, { r: -12, dy: -2 }, 'inOut'], [26, { r: 3 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'rect', x: 9, y: 12, w: 24, h: 30, r: 4.5, pivot: [21, 42], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [16, { r: -12, dy: -2 }, 'inOut'], [26, { r: 3 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[15.5, 21.5], [15.5, 35]], w: 2.6 }, { type: 'line', pts: [[21, 21.5], [21, 35]], w: 2.6 }, { type: 'line', pts: [[26.5, 21.5], [26.5, 35]], w: 2.6 }], pivot: [21, 42], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [16, { r: -12, dy: -2 }, 'inOut'], [26, { r: 3 }, 'inOut'], [34, {}]] },
    { role: 'tint', overlap: true, type: 'path', d: 'M7.5 13C7.5 9.5 10.5 7 14 7.5C15.5 5 19 4.5 21.5 6.5C24 4.5 28 5 29.5 7.5C32.5 7 34.5 9.5 34.5 12.5V15.5H7.5Z', pivot: [21, 42], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [16, { r: -12, dy: -2 }, 'inOut'], [26, { r: 3 }, 'inOut'], [34, {}]] },
  ],
  // A hammer swings back and strikes
  hammer: [
    { role: 'tint', duo: true, type: 'line', pts: [[27, 21], [10, 38]], w: 4.4, glass: { solid: true }, pivot: [10, 38], k: [[0, {}, 'in'], [8, { r: -22 }, 'in'], [14, { r: 9 }, 'out'], [20, { r: -2 }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'poly', pts: [[27.1, 5.3], [19.3, 13.1], [32.5, 26.3], [36.5, 26.3], [42.7, 20.9]], round: 2.4, pivot: [10, 38], k: [[0, {}, 'in'], [8, { r: -22 }, 'in'], [14, { r: 9 }, 'out'], [20, { r: -2 }, 'inOut'], [28, {}]] },
  ],
  // A spanner takes hold and turns
  wrench: [
    { role: 'main', type: 'line', pts: [[27.5, 20.5], [14.5, 33.5]], w: 6, glass: { rod: 7.6 }, pivot: [33.5, 14.5], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [28, { r: -3 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'poly', pts: [[42.26, 10.83], [42.93, 13.35], [42.89, 15.96], [42.14, 18.45], [40.74, 20.65], [38.79, 22.39], [36.45, 23.53], [33.88, 23.99], [31.29, 23.74], [28.86, 22.79], [26.78, 21.22], [25.21, 19.14], [24.26, 16.71], [24.01, 14.12], [24.47, 11.55], [25.61, 9.21], [27.35, 7.26], [29.55, 5.86], [32.04, 5.11], [34.65, 5.07], [37.17, 5.74], [31.31, 11.60], [36.40, 16.69]], round: 1, pivot: [33.5, 14.5], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [28, { r: -3 }, 'inOut'], [36, {}]] },
    { role: 'main', overlap: true, type: 'circle', cx: 11.5, cy: 36.5, r: 5.6, pivot: [33.5, 14.5], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [28, { r: -3 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'circle', cx: 11.5, cy: 36.5, r: 2.2, pivot: [33.5, 14.5], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [28, { r: -3 }, 'inOut'], [36, {}]] },
  ],
  // A screwdriver bites and drives the screw home
  screwdriver: [
    { role: 'main', type: 'line', pts: [[24, 25.5], [24, 10]], w: 3.6, glass: { solid: true }, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [6, { dx: -1.5, dy: 1.5 }, 'out'], [16, { dx: 2.5, dy: -2.5 }, 'inOut'], [26, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'poly', pts: [[22.2, 13.5], [25.8, 13.5], [28.2, 8.5], [28.2, 3.5], [19.8, 3.5], [19.8, 8.5]], round: 0.6, soft: 0.3, glass: { solid: true }, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [6, { dx: -1.5, dy: 1.5 }, 'out'], [16, { dx: 2.5, dy: -2.5 }, 'inOut'], [26, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 18.5, y: 24.5, w: 11, h: 20, r: 5, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [6, { dx: -1.5, dy: 1.5 }, 'out'], [16, { dx: 2.5, dy: -2.5 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 30], [24, 39]], w: 2.6, rot: 45, pivot: [24, 24], k: [[0, {}, 'in'], [6, { dx: -2.8, dy: 0.2 }, 'out'], [16, { dx: 3.8, dy: -1.2 }, 'inOut'], [26, {}]] },
  ],
  // A toolbox: its latch is flipped and the lid gives
  toolbox: [
    { role: 'tint', duo: true, type: 'curve', d: 'M12 17V12.5C12 10.6 13.6 9 15.5 9H32.5C34.4 9 36 10.6 36 12.5V17', w: 3.4, glass: { solid: true }, k: [[16, {}, 'in'], [24, { dy: -2.5 }, 'out'], [34, {}]] },
    { role: 'main', type: 'rect', x: 5, y: 16.5, w: 38, h: 25.5, r: 5 },
    { role: 'accent', type: 'line', pts: [[6.5, 26], [41.5, 26]], w: 2.6 },
    { role: 'accent', type: 'rect', x: 11.5, y: 22.5, w: 6, h: 7.5, r: 1.8, k: [[4, {}, 'in'], [10, { dy: -3 }, 'out'], [18, { dy: 0.5 }, 'in'], [24, {}]] },
    { role: 'accent', type: 'rect', x: 30.5, y: 22.5, w: 6, h: 7.5, r: 1.8, k: [[10, {}, 'in'], [16, { dy: -3 }, 'out'], [24, { dy: 0.5 }, 'in'], [30, {}]] },
  ],
  // A candle is lit and its flame flickers
  candle: [
    { role: 'tint', type: 'path', d: 'M24 4.5C26.5 8 28.5 10 28.5 12.5C28.5 15 26.5 17 24 17S19.5 15 19.5 12.5C19.5 10 21.5 8 24 4.5Z', glass: { solid: true }, pivot: [24, 17], k: [[0, {}, 'linear'], [3, { s: [0, 0], o: 0 }], [6, { s: [0, 0], o: 0 }, 'out'], [14, { s: [1.1, 1.25] }, 'inOut'], [20, { s: [0.94, 1.05] }, 'inOut'], [26, { s: [1.05, 0.95] }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'line', pts: [[24, 17.5], [24, 21]], w: 2.6 },
    { role: 'main', overlap: true, type: 'rect', x: 15.5, y: 20.5, w: 17, h: 22.5, r: 4.2 },
    { role: 'accent', type: 'line', pts: [[21, 22], [21, 28.5]], w: 2.8 },
  ],
  // A wedge of cheese is set down on the board
  cheese: [
    { role: 'main', type: 'poly', pts: [[5, 29], [35.5, 11], [43, 23.5], [43, 38.5], [5, 38.5]], round: 2.8, pivot: [24, 38.5], k: [[0, {}, 'in'], [6, { dy: -5, r: -4 }, 'out'], [14, { dy: 1, s: [1.05, 0.93] }, 'in'], [22, { dy: -0.6 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[6.5, 29], [42, 24]], w: 2.4, pivot: [24, 38.5], k: [[0, {}, 'in'], [6, { dy: -5, r: -4 }, 'out'], [14, { dy: 1, s: [1.05, 0.93] }, 'in'], [22, { dy: -0.6 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 15.5, cy: 33.5, r: 2.4 }, { type: 'circle', cx: 27, cy: 32, r: 2 }, { type: 'circle', cx: 35.5, cy: 33.5, r: 2.6 }, { type: 'circle', cx: 31, cy: 19.5, r: 2 }], pivot: [24, 38.5], k: [[0, {}, 'in'], [6, { dy: -5, r: -4 }, 'out'], [14, { dy: 1, s: [1.05, 0.93] }, 'in'], [22, { dy: -0.6 }, 'inOut'], [28, {}]] },
  ],
} satisfies Record<string, Item[]>;

/**
 * Icons whose extra says something get a second icon that carries it: the clock and the clock with its ring of passing
 * time. Every other icon is the plain object; extras that didn't add meaning were left out.
 */
export const TWINS = {
  document: 'documents', coin: 'coins',
  bell: 'bell-ring', heart: 'heart-burst', star: 'star-sparkle', chat: 'chats', send: 'send-trail',
  location: 'location-drop', 'credit-card': 'credit-cards', folder: 'folder-file',
} as const;
/**
 * Icons with a dashed hint of what happens next: each also comes as `<name>-dashed`, the plain
 * drawing plus its dashed hint.
 */
export const DASHED = [
  'video-message', 'image', 'presentation', 'mail', 'checklist', 'person-chat', 'location', 'clock', 'pen-nib', 'check',
] as const;
type Drawn = keyof typeof DRAWN;
type Twin = (typeof TWINS)[keyof typeof TWINS];
type Dashed = `${(typeof DASHED)[number]}-dashed`;
export type IconName = Drawn | Twin | Dashed;

const isExtra = (i: Item) => i.role === 'ghost' || !!i.extra;
export const GLYPHS = Object.fromEntries(
  (Object.entries(DRAWN) as [Drawn, Item[]][]).flatMap(([n, items]) => {
    const out: [IconName, Item[]][] = [[n, items.filter((i) => !isExtra(i))]];
    const twin = (TWINS as Partial<Record<Drawn, Twin>>)[n];
    if (twin) out.push([twin, items.filter((i) => i.role !== 'ghost')]);
    if ((DASHED as readonly string[]).includes(n)) out.push([`${n}-dashed` as Dashed, items.filter((i) => !i.extra)]);
    return out;
  }),
) as Record<IconName, Item[]>;

for (const [n, t] of Object.entries(TWINS)) COLORS[t] = COLORS[n];
for (const n of DASHED) COLORS[`${n}-dashed`] = COLORS[n];
