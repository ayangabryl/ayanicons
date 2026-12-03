"""Batch 16: status and feedback."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('shield-plus', 'A car seat belt buckle clicked shut.', 'One single short solid metallic click and clunk, a tenth of a second.', 0.14),
    ('shield-alert', 'The buzzer of a door intercom pressed briefly.', "One single short harsh low 'bzzt', about a fifth of a second.", 0.2),
    ('shield-off', 'A heavy steel door bolt slid back.', 'One single short metallic scrape ending in a clack, about a fifth of a second.', 0.22),
    ('verified', "A notary's embossing seal squeezed onto a sheet of paper.", "One single short crunchy 'k-chunk', a sixth of a second.", 0.18),
    ('award', 'A single trumpet playing one short bright fanfare note.', 'One clear proud brass note, about a quarter of a second, with a clean end.', 0.28),
    ('ribbon', 'A length of satin ribbon pulled quickly off its spool.', 'One single short silky zip, about a fifth of a second.', 0.22),
    ('progress-circle', 'The dial of a mechanical kitchen timer being wound up.', 'One single short ratchety winding sound, about a third of a second, rising slightly in pitch.', 0.34),
    ('pending', 'The pendulum of a small wooden mantel clock.', "One single short dry woody 'tock', less than a tenth of a second.", 0.1),
    ('sync-off', 'A small electric motor switched off and spinning down.', 'One single short whir falling in pitch to a stop, about a third of a second.', 0.34),
    ('cloud-check', 'One bar of a glockenspiel struck with a soft mallet.', "One single clear bright 'ting', about a quarter of a second, lightly damped.", 0.28),
    ('cloud-off', 'Air let out of the neck of a party balloon.', "One single short sagging 'pfff' falling in pitch, about a quarter of a second.", 0.26),
    ('cloud-upload', 'A canister sucked up into a pneumatic delivery tube.', "One single short hollow 'thwoop' rising in pitch, about a quarter of a second.", 0.26),
    ('cloud-download', 'A canister arriving down a pneumatic delivery tube.', "One single short hollow 'fwoomp' falling in pitch and ending in a soft thud, about a quarter of a second.", 0.28),
    ('wifi-off', 'An FM radio losing its station.', 'One single short burst of static hiss that cuts off abruptly, about a fifth of a second.', 0.22),
    ('battery-low', 'The low-battery warning of a cordless phone.', "One single short low 'bip', a tenth of a second, a little dull.", 0.14),
    ('battery-charging', 'A charging cable plugged into a phone and the current starting to flow.', 'One single short soft electric hum that rises in pitch, about a third of a second.', 0.32),
    ('radar', "A radar screen's sweep passing over a contact.", "One single short soft electronic 'blip', a tenth of a second.", 0.14),
    ('siren', 'An emergency vehicle siren starting up.', "One single short 'whoop' rising in pitch, about a third of a second.", 0.34),
    ('alert-circle', 'One low bar of a wooden marimba struck with a soft mallet.', "One single short round 'bong', about a fifth of a second.", 0.22),
    ('stop-sign', 'A car braking hard to a stop on dry tarmac.', 'One single short tyre screech that stops dead, about a quarter of a second.', 0.26),
    ('snooze', 'Someone fast asleep breathing in through the nose.', 'One single short soft low snore, about a third of a second.', 0.34),
    ('notification', 'A phone lying on a wooden desk receiving a message.', "One single short bright 'bloop' notification tone, about a fifth of a second.", 0.22),
    ('contrast', 'The rotary dimmer knob of a lamp turned a quarter turn.', 'One single short soft plastic rotary swish ending in a faint click, about a fifth of a second.', 0.22),
    ('finish-flag', 'A cloth flag snapped once by a strong wind.', 'One single short sharp fabric flap, a tenth of a second.', 0.14),
    ('beacon', 'The time signal of a radio station.', "One single short clean high 'pip', a tenth of a second.", 0.12),
]

HELPERS = '''
const SHIELD = 'M24 5.5L39 11V22.5C39 31.5 32.8 38.9 24 42.5C15.2 38.9 9 31.5 9 22.5V11Z';
const CLOUD = 'M14 38C8.5 38 4 33.7 4 28.4C4 23.6 7.6 19.7 12.3 19C13.6 12.7 19.2 8 26 8C33.1 8 38.9 13.2 39.9 20C42.9 21.3 45 24.3 45 27.8C45 33.4 41 38 35.5 38Z';
/** A shield that braces as something happens to it. */
const brace: Key[] = [[0, {}, 'in'], [6, { s: [1.05, 0.95] }, 'out'], [14, { s: [0.95, 1.05], dy: -1 }, 'inOut'], [24, { s: [1.02, 0.98] }, 'inOut'], [32, {}]];
/** An arc of a signal that dims when the signal is lost and comes back. */
const dimmed = (t: number): Key[] => [[t, {}, 'linear'], [t + 4, { o: 0.25 }], [24, { o: 0.25 }, 'inOut'], [32, {}]];
'''

BADGE = "cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -10, s: 0.9 }, 'out'], [24, { r: 40, s: 1.06 }, 'inOut'], [34, { r: 36 }]]"
WAVE = "pivot: [11, 17], k: [[0, {}, 'in'], [8, { s: [0.9, 1.05] }, 'out'], [18, { s: [1.05, 0.96] }, 'inOut'], [28, { s: [0.97, 1.02] }, 'inOut'], [38, {}]]"
REFRESH = 'M38 24C38 31.7 31.7 38 24 38C16.3 38 10 31.7 10 24C10 16.3 16.3 10 24 10C28.4 10 32.3 12 34.8 15.3'
SPINDOWN = "cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: 60 }, 'out'], [20, { r: -8 }, 'inOut'], [30, {}]]"
UNFURL_L = "k: [[0, {}, 'in'], [8, { dx: 8 }, 'out'], [20, { dx: -1.5 }, 'inOut'], [28, {}]]"
UNFURL_R = "k: [[0, {}, 'in'], [8, { dx: -8 }, 'out'], [20, { dx: 1.5 }, 'inOut'], [28, {}]]"

ICONS = '''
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
    { role: 'main', type: 'poly', pts: starPts(24, 24, 10, 19.8, 16.6), round: 3.2, BADGE },
    { role: 'accent', type: 'line', pts: [[16.5, 24.5], [21.5, 29.5], [31.5, 18.5]], w: 3.4, k: drawOn(12, 12) },
  ],
  // A rosette: the disc is pinned on, its tails swing, its star turns
  award: [
    { role: 'tint', type: 'poly', pts: [[16, 25], [11.5, 43], [18.8, 39.2], [23, 44], [26, 29]], round: 1.6, pivot: [24, 26], k: leafSway },
    { role: 'tint', type: 'poly', pts: [[32, 25], [36.5, 43], [29.2, 39.2], [25, 44], [22, 29]], round: 1.6, pivot: [24, 26], k: lag(leafSway, 3, 0.8) },
    { role: 'main', type: 'circle', cx: 24, cy: 18, r: 13.5, k: [[0, {}, 'in'], [6, { s: 0.9 }, 'out'], [16, { s: 1.08, dy: -1.5 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'poly', pts: starPts(24, 18, 5, 6.8, 3.1), round: 0.9, pivot: [24, 18], k: [[4, {}, 'in'], [10, { r: -12, s: 0.85 }, 'out'], [28, { r: 84, s: 1.1 }, 'inOut'], [36, { r: 72 }]] },
  ],
  // A ribbon that unfurls from its middle
  ribbon: [
    { role: 'tint', type: 'poly', pts: [[3.5, 19], [14, 19], [14, 34], [3.5, 34], [8, 26.5]], round: 1.4, UNFURL_L },
    { role: 'tint', type: 'poly', pts: [[44.5, 19], [34, 19], [34, 34], [44.5, 34], [40, 26.5]], round: 1.4, UNFURL_R },
    { role: 'main', type: 'rect', x: 9, y: 13, w: 30, h: 15, r: 3.5, k: [[0, {}, 'in'], [8, { s: [0.4, 1] }, 'out'], [20, { s: [1.06, 1] }, 'inOut'], [28, {}]] },
  ],
  // The ring fills three quarters of the way round
  'progress-circle': [
    { role: 'tint', duo: true, type: 'curve', d: circleD(24, 24, 16), w: 3.8, glass: { parts: [{ type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 18.6) + circleD(24, 24, 13.4) }] } },
    { role: 'main', overlap: true, type: 'curve', d: 'M24 8C32.84 8 40 15.16 40 24C40 32.84 32.84 40 24 40C15.16 40 8 32.84 8 24', w: 3.8, glass: { solid: true }, k: drawOn(4, 20) },
  ],
  // Still waiting: three dots tick over inside the circle
  pending: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    ...[15.5, 24, 32.5].map((cx, i): Item => ({ role: 'accent', type: 'circle', cx, cy: 24, r: 2.4, k: dotWave(i) })),
  ],
  // The sync spins down to a stop and is struck through
  'sync-off': [
    { role: 'main', type: 'curve', d: 'REFRESH', w: 3.8, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 14, 6.2, 98, 392) }] }, SPINDOWN },
    { role: 'main', overlap: true, type: 'line', pts: [[36, 7], [35.5, 15.8], [26.8, 15.6]], w: 3.8, glass: { solid: true, parts: [{ type: 'curve', d: 'REFRESH', w: 3.4 }, { type: 'line', pts: [[36, 7], [35.5, 15.8], [26.8, 15.6]], w: 3.8 }] }, SPINDOWN },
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
    { role: 'accent', type: 'line', pts: [[24, 24], [24, 10.5]], w: 2.8, pivot: [24, 24], k: [[0, {}, 'linear'], [40, { r: 360 }]] },
    { role: 'accent', type: 'circle', cx: 31, cy: 17.5, r: 2.4, k: [[0, {}, 'linear'], [2, { o: 0.2 }], [5, { o: 0.2 }, 'out'], [9, { s: 1.6 }, 'inOut'], [20, {}]] },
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
    { role: 'main', overlap: true, type: 'path', d: 'M11 8H36C37.7 8 39 9.3 39 11V23C39 24.7 37.7 26 36 26H11Z', WAVE },
    { role: 'accent', type: 'group', parts: [{ type: 'rect', x: 18.5, y: 10, w: 6.5, h: 7, r: 1.2 }, { type: 'rect', x: 32, y: 10, w: 5, h: 7, r: 1.2 }, { type: 'rect', x: 13, y: 17, w: 5.5, h: 7, r: 1.2 }, { type: 'rect', x: 25, y: 17, w: 7, h: 7, r: 1.2 }], WAVE },
  ],
  // A signal goes out from the point: the near waves, then the far ones
  beacon: [
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 4, k: pulse(2) },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M30.8 17.2C34.6 21 34.6 27 30.8 30.8', w: 3.6 }, { type: 'curve', d: 'M17.2 17.2C13.4 21 13.4 27 17.2 30.8', w: 3.6 }], glass: { rod: 5.4 }, cx: 24, cy: 24, k: [[0, {}, 'linear'], [3, { s: 0.5, o: 0 }], [6, { s: 0.5, o: 0 }, 'out'], [14, { s: 1.08 }, 'inOut'], [22, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M36.4 11.6C43.2 18.4 43.2 29.6 36.4 36.4', w: 3.6 }, { type: 'curve', d: 'M11.6 11.6C4.8 18.4 4.8 29.6 11.6 36.4', w: 3.6 }], glass: { rod: 5.4 }, cx: 24, cy: 24, k: [[0, {}, 'linear'], [3, { s: 0.6, o: 0 }], [12, { s: 0.6, o: 0 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
  ],
'''.replace('BADGE', BADGE).replace('WAVE', WAVE).replace('REFRESH', REFRESH).replace('SPINDOWN', SPINDOWN).replace('UNFURL_L', UNFURL_L).replace('UNFURL_R', UNFURL_R)

COLORS = (
    "  'shield-plus': '#14c36a', 'shield-alert': '#f29a00', 'shield-off': '#ff4f5e', verified: '#2160ff', award: '#f2b400', ribbon: '#ec4592', 'progress-circle': '#2160ff', pending: '#f29a00', 'sync-off': '#ff4f5e',\n"
    "  'cloud-check': '#14c36a', 'cloud-off': '#5a5cf0', 'cloud-upload': '#8338ec', 'cloud-download': '#2160ff', 'wifi-off': '#ff4f5e', 'battery-low': '#ff4f5e', 'battery-charging': '#14c36a', radar: '#12a150', siren: '#ff3b5c',\n"
    "  'alert-circle': '#f29a00', 'stop-sign': '#ff3b5c', snooze: '#5a5cf0', notification: '#ff3b5c', contrast: '#5a5cf0', 'finish-flag': '#6b6f80', beacon: '#ff3b5c',\n"
)

USES = """  'shield-plus': 'add protection, security turned on, insurance, health cover',
  'shield-alert': 'a security warning, a risk, needs attention',
  'shield-off': 'protection off, not secure, security disabled',
  verified: 'verified, a trusted account, an official badge, approved',
  award: 'an award, a prize, a rosette, top rated',
  ribbon: 'a ribbon, a label, a banner, featured',
  'progress-circle': 'progress in a ring, a percentage done, loading',
  pending: 'pending, waiting, in review, processing',
  'sync-off': 'sync off, not syncing, sync paused or failed',
  'cloud-check': 'saved to the cloud, synced, backed up',
  'cloud-off': 'offline, no cloud connection, not backed up',
  'cloud-upload': 'upload to the cloud, back up',
  'cloud-download': 'download from the cloud, restore',
  'wifi-off': 'no Wi-Fi, offline, connection lost',
  'battery-low': 'low battery, nearly empty',
  'battery-charging': 'charging, plugged in, power',
  radar: 'radar, scanning, nearby, monitoring',
  siren: 'an emergency, an alarm, an incident, urgent',
  'alert-circle': 'a warning in a circle, attention, an important note',
  'stop-sign': 'stop, a hard block, do not continue, blocked',
  snooze: 'snooze, sleep, remind me later, do not disturb',
  notification: 'a notification, an unread badge, something new in an app',
  contrast: 'contrast, light and dark, theme, brightness',
  'finish-flag': 'finished, the end of a race, a goal reached, a milestone',
  beacon: 'live, broadcasting, a signal, nearby devices',
"""

SCORES = """  // ---------- status and feedback, second set ----------
  // the plus clicks home
  'shield-plus': [h('rise', 6, 0.3), h('shield-plus', 22, 0.95)],
  // the buzzer
  'shield-alert': [h('shield-alert', 4, 0.9)],
  // the bolt is drawn back
  'shield-off': [h('shield-off', 8, 0.9, [-0.4, 0.4])],
  // the seal is pressed
  verified: [h('verified', 24, 0.95)],
  // a fanfare
  award: [h('award', 6, 0.9)],
  // the ribbon runs out
  ribbon: [h('ribbon', 8, 0.9, [-0.2, 0.2])],
  // wound round
  'progress-circle': [h('progress-circle', 5, 0.9, [0.3, -0.3])],
  // tock, tock, tock, and again more quietly
  pending: [h('pending', 10, 0.9, -0.3), h('pending', 15, 0.85, 0, 1.06), h('pending', 20, 0.8, 0.3, 1.12), h('pending', 40, 0.5, -0.3), h('pending', 45, 0.45, 0, 1.06), h('pending', 50, 0.4, 0.3, 1.12)],
  // the motor runs down
  'sync-off': [h('sync-off', 8, 0.9)],
  // saved
  'cloud-check': [h('cloud-check', 11, 0.9)],
  // the air goes out of it
  'cloud-off': [h('cloud-off', 8, 0.9)],
  // up the tube, and down it
  'cloud-upload': [h('cloud-upload', 6, 0.9)],
  'cloud-download': [h('cloud-download', 6, 0.9)],
  // the station is lost
  'wifi-off': [h('wifi-off', 8, 0.9)],
  // two warnings
  'battery-low': [h('battery-low', 6, 0.9), h('battery-low', 12, 0.7)],
  // the current comes in
  'battery-charging': [h('battery-charging', 6, 0.9)],
  // the sweep finds its contact
  radar: [h('radar', 5, 0.9, 0.3)],
  // the siren starts
  siren: [h('siren', 4, 0.9, [-0.4, 0.4])],
  'alert-circle': [h('alert-circle', 4, 0.9)],
  // braked to a stop
  'stop-sign': [h('stop-sign', 6, 0.9, [-0.4, 0])],
  // a snore
  snooze: [h('snooze', 10, 0.85)],
  // the badge pops
  notification: [h('notification', 6, 0.9, 0.4)],
  // the dial turns, and turns back
  contrast: [h('contrast', 6, 0.9), h('contrast', 28, 0.6, 0, 0.92)],
  // two flaps of the flag
  'finish-flag': [h('finish-flag', 8, 0.9, 0.3), h('finish-flag', 18, 0.7, 0.3, 0.9)],
  // pip, pip
  beacon: [h('beacon', 6, 0.9), h('beacon', 12, 0.7, 0, 1.12)],
"""

add('b16', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
