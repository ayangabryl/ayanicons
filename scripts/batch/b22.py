"""Batch 22: time and places."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('calendar-range', 'A rubber band stretched between two pins on a cork board.', "One single short rubbery 'twang', a fifth of a second.", 0.22),
    ('calendar-clock', 'The minute hand of a wall clock jumping forward one minute.', "One single short firm 'tock', less than a tenth of a second.", 0.1),
    ('calendar-day', 'A page torn off a daily tear-off calendar.', 'One single short crisp paper tear, a sixth of a second.', 0.18),
    ('world-clock', 'A desk globe spun with one hand.', 'One single short smooth whirring spin, about a quarter of a second.', 0.26),
    ('timer', 'A mechanical kitchen timer reaching zero.', "One single short bright 'ding' of its bell, about a quarter of a second.", 0.26),
    ('sunrise', 'A single small bird chirping at dawn.', 'One single short bright cheerful chirp, a sixth of a second.', 0.18),
    ('sunset', 'A cricket chirping at dusk.', 'One single short soft trilling chirp, a fifth of a second.', 0.2),
    ('directions', "A car's indicator ticking.", "One single short hollow 'tick-tock' of a turn signal relay, a fifth of a second.", 0.2),
    ('parking', 'A car door closed in an underground car park.', 'One single short solid muffled thud, a sixth of a second.', 0.18),
    ('gas-station', 'The trigger of a petrol pump nozzle clicking off.', 'One single short heavy mechanical clunk, a tenth of a second.', 0.14),
    ('ev-charger', 'An electric car charging connector locking into place.', 'One single short solid click followed at once by a soft rising electronic tone, about a quarter of a second.', 0.26),
    ('hospital', 'A hospital heart monitor.', "One single short clean 'beep', a tenth of a second.", 0.12),
    ('school', 'A brass school hand bell rung once.', 'One single bright clanging ring, about a quarter of a second.', 0.28),
    ('hotel', 'A hotel room key card accepted by the door lock.', 'One single short soft electronic chirp and a click, a fifth of a second.', 0.2),
    ('factory', 'A factory steam whistle.', 'One single short breathy steam toot, about a quarter of a second.', 0.26),
    ('city', 'A car horn in a busy street heard from high above.', 'One single short distant honk, a sixth of a second.', 0.18),
    ('church', 'A church bell tolling once.', 'One single deep resonant toll, about a third of a second, damped at the end.', 0.36),
    ('tent', 'The zip of a tent door pulled open.', 'One single short coarse zip, about a quarter of a second.', 0.26),
    ('beach', 'A seagull calling over the sea.', 'One single short high gull cry, about a quarter of a second.', 0.26),
    ('bridge', 'A steel cable of a suspension bridge struck with a hammer.', "One single short low metallic 'twang', about a quarter of a second.", 0.26),
    ('lighthouse', 'A lighthouse foghorn.', 'One single short low horn blast, about a third of a second.', 0.34),
    ('castle', 'The chain of a castle drawbridge being let out.', 'One single short heavy clanking rattle of chain, about a quarter of a second.', 0.28),
    ('stadium', 'A stadium crowd cheering a goal.', 'One single short roar of a crowd, about a third of a second.', 0.34),
    ('traffic-light', 'A pedestrian crossing signal.', "One single short electronic 'pip', a tenth of a second.", 0.1),
    ('road', 'A car passing on a motorway.', 'One single short whoosh of a passing car, about a third of a second.', 0.34),
]

HELPERS = '''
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
'''

SUN = 'M12.5 36C12.5 29.6 17.6 24.5 24 24.5S35.5 29.6 35.5 36Z'
RAYS = "{ role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[9.5, 22.5], [12.7, 25.7]], w: 3.2 }, { type: 'line', pts: [[38.5, 22.5], [35.3, 25.7]], w: 3.2 }, { type: 'line', pts: [[4.5, 33], [8.5, 33]], w: 3.2 }, { type: 'line', pts: [[39.5, 33], [43.5, 33]], w: 3.2 }], glass: { solid: true }, k: led(10) },"
SIGN = "pivot: [24, 43], k: wobble"

ICONS = '''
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
    RAYS
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 17.5], [24, 6]], w: 3.4 }, { type: 'line', pts: [[19, 10.5], [24, 5.5], [29, 10.5]], w: 3.4 }], glass: { solid: true }, k: [[6, {}, 'in'], [14, { dy: 2.5 }, 'out'], [24, { dy: -2 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: 'SUN', pivot: [24, 36], k: [[0, {}, 'in'], [6, { s: [1, 0.35] }, 'out'], [24, { s: [1, 1.06] }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'line', pts: [[5, 40.5], [43, 40.5]], w: 3.4, glass: { rod: 5 } },
  ],
  // ...and goes down behind it
  sunset: [
    RAYS
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 5.5], [24, 17]], w: 3.4 }, { type: 'line', pts: [[19, 12.5], [24, 17.5], [29, 12.5]], w: 3.4 }], glass: { solid: true }, k: [[6, {}, 'in'], [14, { dy: -2.5 }, 'out'], [24, { dy: 2 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: 'SUN', pivot: [24, 36], k: [[0, {}, 'in'], [6, { s: [1, 1.06] }, 'out'], [24, { s: [1, 0.4] }, 'inOut'], [30, { s: [1, 0.4] }, 'inOut'], [42, {}]] },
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
  // A hospital: its cross beats
  hospital: [
    { role: 'main', type: 'rect', x: 7, y: 8, w: 34, h: 34, r: 5.5 },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 14], [24, 26]], w: 3.6 }, { type: 'line', pts: [[18, 20], [30, 20]], w: 3.6 }], cx: 24, cy: 20, k: heartBeat },
    { role: 'accent', type: 'rect', x: 20.5, y: 32, w: 7, h: 10, r: 2 },
  ],
  // A school: the flag flies and the bell is rung
  school: [
    { role: 'main', type: 'line', pts: [[24, 4], [24, 12]], w: 3 },
    { role: 'tint', type: 'poly', pts: [[24, 3.5], [31.5, 6], [24, 8.5]], round: 0.8, glass: { solid: true }, pivot: [24, 6], k: [[0, {}, 'in'], [8, { s: [0.7, 1.1] }, 'out'], [18, { s: [1.15, 0.92] }, 'inOut'], [28, {}]] },
    { role: 'tint', type: 'poly', pts: [[12.5, 21], [24, 10.5], [35.5, 21]], round: 1.8 },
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
  // A stadium: the crowd is on its feet
  stadium: [
    { role: 'main', type: 'path', d: 'M4 22C4 14.8 13 9 24 9S44 14.8 44 22V29.5C44 36.7 35 42.5 24 42.5S4 36.7 4 29.5Z', pivot: [24, 42.5], k: [[0, {}, 'in'], [6, { s: [1.04, 0.95] }, 'out'], [14, { s: [0.97, 1.05], dy: -1 }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'curve', d: 'M11 22C11 18.5 16.8 15.5 24 15.5S37 18.5 37 22S31.2 28.5 24 28.5S11 25.5 11 22Z', w: 2.6, cx: 24, cy: 22, k: [[4, {}, 'in'], [10, { s: 0.9 }, 'out'], [20, { s: 1.08 }, 'inOut'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 16], [24, 28]], w: 2.6 },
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
'''.replace('RAYS', RAYS).replace('SUN', SUN).replace('SIGN', SIGN)

R, O, I = "'#ff4f5e'", "'#f29a00'", "'#5a5cf0'"
COLORS = (
    f"  'calendar-range': {R}, 'calendar-clock': {R}, 'calendar-day': {R}, 'world-clock': '#2160ff', timer: {O}, sunrise: {O}, sunset: '#ff6b1a', directions: '#f2b400', parking: '#2160ff', 'gas-station': {R},\n"
    f"  'ev-charger': '#14c36a', hospital: {R}, school: {O}, hotel: {I}, factory: '#6b6f80', city: {I}, church: '#8338ec', tent: '#12a150', beach: '#0aa5b8', bridge: {R}, lighthouse: {R},\n"
    f"  castle: '#6b6f80', stadium: '#12a150', 'traffic-light': '#3b3f4c', road: {I},\n"
)

USES = """  'calendar-range': 'a date range, a booking from one day to another, a period',
  'calendar-clock': 'a date and time, a scheduled appointment',
  'calendar-day': 'today, a single day, a day view',
  'world-clock': 'a time zone, the time in another place, world time',
  timer: 'a timer, a countdown, time left',
  sunrise: 'sunrise, morning, the start of the day',
  sunset: 'sunset, evening, the end of the day',
  directions: 'directions, turn-by-turn, a road sign, get there',
  parking: 'parking, a car park',
  'gas-station': 'a petrol station, fuel, fill up',
  'ev-charger': 'an electric car charger, a charging point',
  hospital: 'a hospital, a clinic, emergency care',
  school: 'a school, education, a campus',
  hotel: 'a hotel, a place to stay, accommodation',
  factory: 'a factory, manufacturing, industry',
  city: 'a city, a skyline, downtown, an urban area',
  church: 'a church, a chapel, a place of worship',
  tent: 'a tent, camping, the outdoors, an event',
  beach: 'a beach, a holiday, the seaside',
  bridge: 'a bridge, a crossing, a connection',
  lighthouse: 'a lighthouse, a guide, a landmark on the coast',
  castle: 'a castle, a fortress, a historic sight',
  stadium: 'a stadium, an arena, a match, a venue',
  'traffic-light': 'traffic lights, traffic, a status of red, amber or green',
  road: 'a road, a route, a journey, a motorway',
"""

SCORES = """  // ---------- time and places, second set ----------
  // stretched across the days
  'calendar-range': [h('calendar-range', 8, 0.9, [-0.3, 0.3])],
  // the hand jumps on
  'calendar-clock': [h('calendar-clock', 10, 0.9, 0.4)],
  // the day is torn off
  'calendar-day': [h('calendar-day', 11, 0.9)],
  // the globe spins
  'world-clock': [h('world-clock', 8, 0.9, -0.2)],
  // time is up
  timer: [h('timer', 36, 0.9)],
  // a bird at dawn
  sunrise: [h('sunrise', 6, 0.9)],
  // a cricket at dusk
  sunset: [h('sunset', 6, 0.9)],
  // the indicator ticks
  directions: [h('directions', 4, 0.9)],
  // the door shuts
  parking: [h('parking', 6, 0.9)],
  // the pump clicks off
  'gas-station': [h('gas-station', 6, 0.95, 0.4)],
  // plugged in
  'ev-charger': [h('ev-charger', 6, 0.9, 0.3)],
  // two beats on the monitor
  hospital: [h('hospital', 5, 0.9), h('hospital', 17, 0.7)],
  // the bell is rung
  school: [h('school', 8, 0.9)],
  // the door opens to its card
  hotel: [h('hotel', 6, 0.9)],
  // the whistle blows
  factory: [h('factory', 4, 0.9, 0.3)],
  // far below, a horn
  city: [h('city', 8, 0.85)],
  // the bell tolls
  church: [h('church', 6, 0.9)],
  // unzipped
  tent: [h('tent', 8, 0.9)],
  // a gull
  beach: [h('beach', 6, 0.85, [-0.3, 0.3])],
  // the cable hums
  bridge: [h('bridge', 5, 0.9, [-0.5, 0.5])],
  // the foghorn
  lighthouse: [h('lighthouse', 6, 0.9)],
  // the chain runs out
  castle: [h('castle', 8, 0.9)],
  // the crowd roars
  stadium: [h('stadium', 6, 0.9)],
  // three pips
  'traffic-light': [h('traffic-light', 6, 0.8, 0, 1.12), h('traffic-light', 16, 0.85), h('traffic-light', 26, 0.9, 0, 0.9)],
  // a car goes by
  road: [h('road', 2, 0.9, [-0.6, 0.6])],
"""

add('b22', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
