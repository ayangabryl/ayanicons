"""Batch 23: travel and transport."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('train', 'A diesel train sounding its horn.', 'One single short two-tone horn blast, about a third of a second.', 0.34),
    ('bus', 'The pneumatic doors of a city bus opening.', 'One single short hiss of air ending in a soft clunk, about a quarter of a second.', 0.28),
    ('ship', "A large ship's horn.", 'One single short very deep horn blast, about a third of a second.', 0.36),
    ('taxi', 'A person hailing a taxi with a two-finger whistle.', 'One single short piercing whistle rising in pitch, a fifth of a second.', 0.22),
    ('scooter', 'The small hard wheels of a kick scooter rolling over paving stones.', 'One single short clattering roll, about a quarter of a second.', 0.26),
    ('motorcycle', 'A motorcycle engine revved once.', "One single short throaty 'vroom' rising and falling, about a third of a second.", 0.36),
    ('helicopter', 'A helicopter rotor turning overhead.', "One single short burst of three quick 'chop' beats run together, about a third of a second.", 0.34),
    ('tram', 'The warning bell of a tram.', "One single bright metallic 'clang', about a quarter of a second.", 0.26),
    ('sailboat', 'A canvas sail filling with wind.', 'One single short soft snap and flutter of heavy cloth, about a quarter of a second.', 0.26),
    ('hot-air-balloon', 'The gas burner of a hot air balloon fired briefly.', 'One single short roaring whoosh of flame, about a third of a second.', 0.34),
    ('suitcase', 'A wheeled suitcase pulled over a tiled floor.', 'One single short rumbling clatter of small wheels, about a quarter of a second.', 0.26),
    ('backpack', 'The zip of a backpack pulled shut.', "One single short 'zzzrip' rising in pitch, a fifth of a second.", 0.22),
    ('passport', 'A passport booklet flipped open on a counter.', 'One single short stiff card flap, a tenth of a second.', 0.14),
    ('steering-wheel', 'A leather steering wheel gripped and turned.', 'One single short leathery creak, a fifth of a second.', 0.22),
    ('tire', 'A car tyre bounced once on a concrete floor.', 'One single short dull rubbery thud with a slight ring, a sixth of a second.', 0.18),
    ('helmet', 'The chin strap buckle of a helmet snapped shut.', 'One single short plastic snap, a tenth of a second.', 0.1),
    ('satellite', 'The radio beacon of a satellite.', "One single short thin electronic 'beep', a tenth of a second, slightly crackly.", 0.14),
    ('drone', 'A small quadcopter drone taking off.', 'One single short high buzzing whine rising in pitch, about a third of a second.', 0.34),
    ('van', 'The sliding side door of a delivery van pulled shut.', 'One single short rolling slide ending in a heavy thunk, about a quarter of a second.', 0.28),
    ('tractor', 'A farm tractor engine idling.', "One single short burst of low 'chug-chug', about a third of a second.", 0.34),
    ('ambulance', 'An ambulance siren.', "One single short two-tone 'nee-naw', about a third of a second.", 0.36),
    ('forklift', 'The hydraulic mast of a forklift truck rising.', 'One single short whining hum rising in pitch, about a third of a second.', 0.34),
    ('crane', 'The electric winch motor of a tower crane.', 'One single short low electric drone, about a third of a second.', 0.34),
    ('skateboard', 'The tail of a skateboard popped against the ground.', 'One single short sharp wooden crack, a tenth of a second.', 0.12),
    ('parachute', 'A parachute canopy opening.', "One single short deep 'whump' of fabric filling with air, about a quarter of a second.", 0.28),
]

HELPERS = '''
/** A road wheel, filled in every style. */
const wheel = (cx: number, cy: number, r: number, rest: Partial<Item> = {}): Item => ({ role: 'main', solid: true, type: 'circle', cx, cy, r, ...rest } as Item);
/** A rotor seen edge-on: it flickers as it spins. */
const whirl: Key[] = [[0, {}, 'inOut'], [4, { s: [0.2, 1] }, 'inOut'], [8, {}, 'inOut'], [12, { s: [0.2, 1] }, 'inOut'], [16, {}, 'inOut'], [20, { s: [0.2, 1] }, 'inOut'], [24, {}]];
'''

D = "pivot: [24, 40], k: drive"
R = "pivot: [11.5, 40], k: ride"
F = "k: float"
SW = "pivot: [24, 40.5], k: sway"
SU = "pivot: [24, 34], k: suspension"

ICONS = '''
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
    { role: 'main', type: 'rect', x: 3.5, y: 9, w: 41, h: 25.5, r: 5.5, D },
    ...[8, 19.5, 31].map((x): Item => ({ role: 'accent', type: 'rect', x, y: 14, w: 9, h: 8, r: 1.8, D })),
    wheel(13, 36, 4.6, { pivot: [24, 40], k: drive }), wheel(35, 36, 4.6, { pivot: [24, 40], k: drive }),
  ],
  // A ship rides the swell
  ship: [
    { role: 'main', type: 'rect', x: 21, y: 5.5, w: 6.5, h: 10, r: 2.2, F },
    { role: 'tint', type: 'rect', x: 13.5, y: 15, w: 21, h: 13, r: 3.2, F },
    { role: 'main', overlap: true, type: 'path', d: 'M5 27H43L39 37.5C38.4 39 37 40 35.4 40H12.6C11 40 9.6 39 9 37.5Z', F },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 18.5, cy: 21, r: 1.8 }, { type: 'circle', cx: 24, cy: 21, r: 1.8 }, { type: 'circle', cx: 29.5, cy: 21, r: 1.8 }], F },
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
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[13.5, 34], [33.5, 34], [30, 9]], w: 3.6 }, { type: 'line', pts: [[25, 9], [35.5, 9]], w: 3.6 }], glass: { rod: 5.2 }, R },
    wheel(9.5, 37.5, 4.6, { overlap: true, pivot: [11.5, 40], k: ride }), wheel(37.5, 37.5, 4.6, { overlap: true, pivot: [11.5, 40], k: ride }),
  ],
  // A motorcycle lifts its front wheel
  motorcycle: [
    { role: 'main', type: 'circle', cx: 10.5, cy: 32.5, r: 8, R },
    { role: 'main', type: 'circle', cx: 37.5, cy: 32.5, r: 8, R },
    { role: 'accent', type: 'circle', cx: 10.5, cy: 32.5, r: 4.2, outline: [], R },
    { role: 'accent', type: 'circle', cx: 37.5, cy: 32.5, r: 4.2, outline: [], R },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[10.5, 32.5], [18, 22], [30.5, 22], [37.5, 32.5]], w: 3.4 }, { type: 'line', pts: [[30.5, 22], [28, 12.5], [34, 12.5]], w: 3.4 }], R },
    { role: 'tint', overlap: true, type: 'rect', x: 12, y: 16, w: 14.5, h: 6.5, r: 3.2, glass: { solid: true }, R },
  ],
  // A helicopter hovers, its rotor spinning
  helicopter: [
    { role: 'main', type: 'line', pts: [[4, 7.5], [32, 7.5]], w: 3.2, glass: { solid: true }, cx: 18, cy: 7.5, k: whirl },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[18, 7.5], [18, 13.5]], w: 3.2 }, { type: 'line', pts: [[30, 21], [43.5, 18]], w: 3.6 }, { type: 'line', pts: [[43.5, 13.5], [43.5, 22.5]], w: 3.2 }, { type: 'line', pts: [[12.5, 32], [12.5, 38]], w: 3 }, { type: 'line', pts: [[24.5, 32], [24.5, 38]], w: 3 }, { type: 'line', pts: [[8, 38.5], [30, 38.5]], w: 3.2 }], glass: { solid: true }, F },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 13.5, w: 25, h: 18.5, r: 9, F },
    { role: 'accent', type: 'path', d: 'M10.5 23.5V22C10.5 19.2 12.7 17.5 15.5 17.5H18V23.5Z', F },
  ],
  // A tram glides along under its wire
  tram: [
    { role: 'main', type: 'line', pts: [[5, 4.5], [43, 4.5]], w: 3, glass: { solid: true } },
    { role: 'main', type: 'line', pts: [[18.5, 11.5], [24, 5.5], [29.5, 11.5]], w: 3, glass: { solid: true }, D },
    { role: 'main', overlap: true, type: 'rect', x: 7.5, y: 11, w: 33, h: 25, r: 6, D },
    { role: 'accent', type: 'rect', x: 12, y: 16, w: 10.5, h: 9, r: 2.2, D },
    { role: 'accent', type: 'rect', x: 25.5, y: 16, w: 10.5, h: 9, r: 2.2, D },
    wheel(15, 39, 3.6, { pivot: [24, 40], k: drive }), wheel(33, 39, 3.6, { pivot: [24, 40], k: drive }),
  ],
  // A sailing boat heels in the wind
  sailboat: [
    { role: 'main', type: 'line', pts: [[23, 5], [23, 32]], w: 3.2, SW },
    { role: 'tint', type: 'poly', pts: [[26, 7.5], [39.5, 28.5], [26, 28.5]], round: 1.8, SW },
    { role: 'main', type: 'poly', pts: [[20, 11.5], [20, 28.5], [9, 28.5]], round: 1.8, SW },
    { role: 'main', overlap: true, type: 'path', d: 'M6 32H42L38.5 38.5C37.8 39.7 36.5 40.5 35 40.5H13C11.5 40.5 10.2 39.7 9.5 38.5Z', SW },
  ],
  // A hot air balloon drifts
  'hot-air-balloon': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 33], [20.5, 38]], w: 2.6 }, { type: 'line', pts: [[29, 33], [27.5, 38]], w: 2.6 }], glass: { solid: true }, F },
    { role: 'main', solid: true, type: 'rect', x: 19.5, y: 37.5, w: 9, h: 7, r: 2.2, glass: { solid: true }, F },
    { role: 'main', type: 'path', d: 'M24 3.5C33.4 3.5 40 10.1 40 18.5C40 25.5 35.5 30 30 33H18C12.5 30 8 25.5 8 18.5C8 10.1 14.6 3.5 24 3.5Z', F },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M24 5C19.5 10.5 19.5 26 21.5 32', w: 2.6 }, { type: 'curve', d: 'M24 5C28.5 10.5 28.5 26 26.5 32', w: 2.6 }], F },
  ],
  // A suitcase is wheeled away
  suitcase: [
    { role: 'main', type: 'line', pts: [[18, 12.5], [18, 5], [30, 5], [30, 12.5]], w: 3.2, glass: { solid: true }, D },
    { role: 'main', overlap: true, type: 'rect', x: 10, y: 12, w: 28, h: 28, r: 5.5, D },
    { role: 'accent', type: 'line', pts: [[19, 17], [19, 35]], w: 2.6, D },
    { role: 'accent', type: 'line', pts: [[29, 17], [29, 35]], w: 2.6, D },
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
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 19], [10.5, 10.5]], w: 3.2 }, { type: 'line', pts: [[29, 19], [37.5, 10.5]], w: 3.2 }, { type: 'line', pts: [[19, 29], [10.5, 37.5]], w: 3.2 }, { type: 'line', pts: [[29, 29], [37.5, 37.5]], w: 3.2 }], glass: { solid: true }, F },
    ...([[9.5, 9.5], [38.5, 9.5], [9.5, 38.5], [38.5, 38.5]] as Pt[]).map(([cx, cy], i): Item => ({ role: 'tint', type: 'circle', cx, cy, r: 6, k: [[i, {}, 'inOut'], [5 + i, { s: 0.75, dy: -1.5 }, 'inOut'], [10 + i, { s: 1.1, dy: -3 }, 'inOut'], [22 + i, { dy: -1, s: 0.9 }, 'inOut'], [34 + i, { dy: -2 }, 'inOut'], [44, {}]] })),
    { role: 'main', overlap: true, type: 'rect', x: 17, y: 17, w: 14, h: 14, r: 4.5, F },
  ],
  // A van sets off on its round
  van: [
    { role: 'main', type: 'path', d: 'M9 11H30C32 11 33.8 12 34.9 13.7L41.8 24.2C42.6 25.4 43 26.8 43 28.2V31C43 33.2 41.2 35 39 35H9C6.2 35 4 32.8 4 30V16C4 13.2 6.2 11 9 11Z', D },
    { role: 'accent', type: 'poly', pts: [[27, 15.5], [31, 15.5], [36.5, 24], [27, 24]], round: 1.3, D },
    { role: 'accent', type: 'rect', x: 9, y: 15.5, w: 14, h: 8.5, r: 2, D },
    wheel(13, 36, 4.6, { pivot: [24, 40], k: drive }), wheel(34.5, 36, 4.6, { pivot: [24, 40], k: drive }),
  ],
  // A tractor chugs and puffs
  tractor: [
    { role: 'tint', type: 'circle', cx: 37, cy: 6.5, r: 2.6, glass: { solid: true }, k: steam(6) },
    { role: 'main', type: 'line', pts: [[37, 21], [37, 12]], w: 3.2, glass: { solid: true }, SU },
    { role: 'tint', type: 'rect', x: 21, y: 20.5, w: 22, h: 12, r: 3.4, SU },
    { role: 'main', type: 'rect', x: 11, y: 6.5, w: 15, h: 17, r: 3.6, SU },
    { role: 'accent', type: 'rect', x: 14.5, y: 10, w: 8, h: 7, r: 1.6, SU },
    { role: 'main', type: 'circle', cx: 14, cy: 32, r: 10.5 },
    { role: 'accent', type: 'circle', cx: 14, cy: 32, r: 4.4, outline: [] },
    wheel(37.5, 37, 5.5),
  ],
  // An ambulance sets off, its light flashing
  ambulance: [
    { role: 'tint', type: 'rect', x: 20.5, y: 5.5, w: 8, h: 6.5, r: 2.2, glass: { solid: true }, k: led(4) },
    { role: 'main', type: 'rect', x: 3.5, y: 11.5, w: 41, h: 23.5, r: 5.5, D },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[15.5, 17.5], [15.5, 28.5]], w: 3.4 }, { type: 'line', pts: [[10, 23], [21, 23]], w: 3.4 }], D },
    { role: 'accent', type: 'rect', x: 29.5, y: 16, w: 10, h: 8, r: 1.8, D },
    wheel(13, 36.5, 4.6, { pivot: [24, 40], k: drive }), wheel(35, 36.5, 4.6, { pivot: [24, 40], k: drive }),
  ],
  // A forklift raises its load
  forklift: [
    { role: 'main', type: 'line', pts: [[33.5, 5.5], [33.5, 39]], w: 3.4, glass: { solid: true } },
    { role: 'main', type: 'line', pts: [[13.5, 18.5], [13.5, 9], [25, 9], [27.5, 18.5]], w: 3.2, glass: { solid: true } },
    { role: 'tint', type: 'rect', x: 36, y: 24.5, w: 9, h: 9, r: 2.2, k: [[0, {}, 'in'], [6, { dy: 1 }, 'out'], [20, { dy: -9 }, 'inOut'], [30, { dy: -9 }, 'inOut'], [40, {}]] },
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
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[6.5, 22], [21.5, 38]], w: 2.4 }, { type: 'line', pts: [[41.5, 22], [26.5, 38]], w: 2.4 }, { type: 'line', pts: [[24, 22], [24, 37.5]], w: 2.4 }], glass: { solid: true }, F },
    { role: 'main', solid: true, type: 'rect', x: 19.5, y: 37, w: 9, h: 7.5, r: 2.2, glass: { solid: true }, F },
    { role: 'main', overlap: true, type: 'path', d: 'M5 22C5 12 13.5 4.5 24 4.5S43 12 43 22C40 19.5 36.5 19.5 33.5 22C30.5 19.5 27 19.5 24 22C21 19.5 17.5 19.5 14.5 22C11.5 19.5 8 19.5 5 22Z', F },
  ],
'''.replace(', D }', ', ' + D + ' }').replace(', R }', ', ' + R + ' }').replace(', F }', ', ' + F + ' }').replace(', SW }', ', ' + SW + ' }').replace(', SU }', ', ' + SU + ' }')

COLORS = (
    "  train: '#2160ff', bus: '#f29a00', ship: '#0aa5b8', taxi: '#f2b400', scooter: '#14c36a', motorcycle: '#ff4f5e', helicopter: '#5a5cf0', tram: '#12a150', sailboat: '#2160ff', 'hot-air-balloon': '#ff6b1a',\n"
    "  suitcase: '#8338ec', backpack: '#ff4f5e', passport: '#5a5cf0', 'steering-wheel': '#3b3f4c', tire: '#3b3f4c', helmet: '#ff6b1a', satellite: '#5a5cf0', drone: '#6b6f80', van: '#0aa5b8', tractor: '#12a150',\n"
    "  ambulance: '#ff4f5e', forklift: '#f29a00', crane: '#f2b400', skateboard: '#ec4592', parachute: '#ff4f5e',\n"
)

USES = """  train: 'a train, rail travel, a station',
  bus: 'a bus, public transport, a coach',
  ship: 'a ship, a ferry, a cruise, sea freight',
  taxi: 'a taxi, a cab, a ride',
  scooter: 'a kick scooter, micromobility, a short hop',
  motorcycle: 'a motorcycle, a motorbike, a courier',
  helicopter: 'a helicopter, an air transfer, air rescue',
  tram: 'a tram, a streetcar, light rail',
  sailboat: 'a sailing boat, sailing, a marina',
  'hot-air-balloon': 'a hot air balloon, an adventure, a trip',
  suitcase: 'a suitcase, luggage, baggage, travel',
  backpack: 'a backpack, a rucksack, a school bag, hiking',
  passport: 'a passport, travel documents, border control',
  'steering-wheel': 'driving, a driver, take control',
  tire: 'a tyre, a wheel, car maintenance',
  helmet: 'a helmet, safety gear, a rider',
  satellite: 'a satellite, GPS, a signal from space',
  drone: 'a drone, aerial footage, a delivery drone',
  van: 'a van, a delivery van, a courier',
  tractor: 'a tractor, farming, agriculture',
  ambulance: 'an ambulance, an emergency, urgent medical help',
  forklift: 'a forklift, a warehouse, lifting goods',
  crane: 'a crane, construction, a building site',
  skateboard: 'a skateboard, skating, a hobby',
  parachute: 'a parachute, a soft landing, an air drop',
"""

SCORES = """  // ---------- travel and transport ----------
  // the horn
  train: [h('train', 6, 0.9)],
  // the doors hiss
  bus: [h('bus', 6, 0.9, [-0.3, 0.3])],
  // the ship's horn
  ship: [h('ship', 10, 0.9)],
  // hailed
  taxi: [h('taxi', 6, 0.9)],
  // it rolls off
  scooter: [h('scooter', 6, 0.9, [-0.4, 0.4])],
  // revved
  motorcycle: [h('motorcycle', 6, 0.9, [-0.4, 0.4])],
  // the blades chop
  helicopter: [h('helicopter', 4, 0.9)],
  // the bell
  tram: [h('tram', 6, 0.9, [-0.3, 0.3])],
  // the sail fills
  sailboat: [h('sailboat', 6, 0.9)],
  // the burner
  'hot-air-balloon': [h('hot-air-balloon', 10, 0.9)],
  // its wheels on the tiles
  suitcase: [h('suitcase', 6, 0.9, [-0.3, 0.3])],
  // zipped
  backpack: [h('backpack', 5, 0.9)],
  // flicked open
  passport: [h('passport', 6, 0.9)],
  // turned
  'steering-wheel': [h('steering-wheel', 6, 0.9)],
  // it comes to rest
  tire: [h('tire', 22, 0.9, [-0.2, 0.2])],
  // the strap snaps
  helmet: [h('helmet', 16, 0.95)],
  // it calls home
  satellite: [h('satellite', 7, 0.9, 0.3), h('satellite', 13, 0.6, 0.5, 1.1)],
  // up it goes
  drone: [h('drone', 10, 0.9)],
  // the door slides shut
  van: [h('van', 6, 0.9)],
  // chug-chug
  tractor: [h('tractor', 6, 0.9)],
  // nee-naw
  ambulance: [h('ambulance', 6, 0.9, [-0.4, 0.4])],
  // the mast goes up
  forklift: [h('forklift', 6, 0.9, 0.3)],
  // the winch runs
  crane: [h('crane', 6, 0.9, 0.3)],
  // popped
  skateboard: [h('skateboard', 6, 0.95)],
  // the canopy opens
  parachute: [h('parachute', 10, 0.9)],
"""

add('b23', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
