"""Batch 26: weather and nature."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('cloud-sun', 'A soft warm gust of summer wind.', 'One single short gentle airy swell, about a third of a second.', 0.32),
    ('cloud-moon', 'An owl hooting once at night.', "One single soft low 'hoo', about a third of a second.", 0.32),
    ('cloud-snow', 'A footstep in fresh deep snow.', 'One single short soft squeaky crunch, a fifth of a second.', 0.22),
    ('cloud-lightning', 'A crack of thunder close by.', 'One single short sharp crack with a low rumble under it, about a third of a second.', 0.36),
    ('cloud-fog', 'Wind whistling softly through a narrow gap.', 'One single short thin whistle of wind, about a third of a second.', 0.32),
    ('rainbow', 'A mallet run quickly up the wooden bars of a xylophone.', 'One single short bright run from low to high, about a third of a second.', 0.34),
    ('tornado', 'A strong wind howling round the corner of a house.', 'One single short rising howl of wind, about a third of a second.', 0.36),
    ('snowman', 'A snowball packed between two gloved hands.', 'One single short soft crunchy pat, a sixth of a second.', 0.18),
    ('shooting-star', 'A magic sparkle sweeping past.', "One single short glittering 'shiiing' falling in pitch, about a third of a second.", 0.34),
    ('planet', 'The hum of deep space in a science fiction film.', "One single short low humming 'woom', about a third of a second.", 0.34),
    ('wave', 'A wave breaking on a beach.', 'One single short crashing wash of water, about a third of a second.', 0.36),
    ('volcano', 'A volcano erupting far away.', 'One single short deep boom with a rumble, about a third of a second.', 0.36),
    ('cactus', 'A dry seed pod shaken in the desert.', 'One single short dry rattle, a fifth of a second.', 0.22),
    ('palm-tree', 'Palm fronds rustling in a sea breeze.', 'One single short dry leafy rustle, about a third of a second.', 0.32),
    ('pine-tree', 'A pine cone dropping onto a forest floor.', 'One single short soft woody thud, a tenth of a second.', 0.14),
    ('mushroom', 'A cartoon mushroom popping up out of the ground.', "One single short rubbery 'boip', a sixth of a second.", 0.18),
    ('sprout', 'A cartoon seedling pushing up through the soil.', "One single short soft rising 'pwip', a sixth of a second.", 0.18),
    ('clover', 'A clover leaf plucked from the grass.', 'One single short soft leafy snap, a tenth of a second.', 0.12),
    ('tulip', 'A flower stem cut with garden scissors.', "One single short crisp 'snip', a tenth of a second.", 0.12),
    ('campfire', 'A log crackling on a campfire.', 'One single short sharp crackle and pop, a fifth of a second.', 0.22),
    ('butterfly', 'The wings of a butterfly fluttering close to the ear.', 'One single short very soft papery flutter, a fifth of a second.', 0.2),
    ('bee', 'A bumblebee flying past.', 'One single short low buzz, about a quarter of a second.', 0.28),
    ('fish', 'A fish jumping out of a pond and splashing back in.', "One single short watery 'plop', a sixth of a second.", 0.18),
    ('bird', 'A robin singing one short phrase.', 'One single short sweet two-note tweet, about a quarter of a second.', 0.26),
    ('shell', 'Two seashells knocked together.', "One single short hard chalky 'clack', a tenth of a second.", 0.12),
]

HELPERS = '''
/** A cloud that leaves room underneath for what falls from it, and one that leaves room above for the sky. */
const CLOUD_HIGH = 'M13.5 29C8.3 29 4 24.9 4 19.9C4 15.4 7.4 11.7 11.8 11C13.1 6.9 17.3 4 22 4C27.9 4 32.8 8.3 33.7 13.9C37.9 14.3 41 17.6 41 21.5C41 25.6 37.6 29 33.4 29Z';
const CLOUD_LOW = 'M13.5 42C8.3 42 4 37.9 4 32.9C4 28.4 7.4 24.7 11.8 24C13.1 19.9 17.3 17 22 17C27.9 17 32.8 21.3 33.7 26.9C37.9 27.3 41 30.6 41 34.5C41 38.6 37.6 42 33.4 42Z';
const cloudDrift: Key[] = [[0, {}, 'inOut'], [10, { dx: 1.5 }, 'inOut'], [24, { dx: -1 }, 'inOut'], [34, {}]];
/** A wing that folds in towards the body and opens again, twice. */
const flap = (amount = 0.3): Key[] => [[0, {}, 'inOut'], [5, { s: [amount, 1] }, 'inOut'], [10, {}, 'inOut'], [15, { s: [amount, 1] }, 'inOut'], [20, {}, 'inOut'], [25, { s: [amount + 0.2, 1] }, 'inOut'], [32, {}]];
'''

SWAY = "pivot: [24, 43], k: leafSway"
WOB = "pivot: [24, 43], k: wobble"
SWIM = "k: [[0, {}, 'in'], [8, { dx: -3, r: -4 }, 'out'], [18, { dx: 3, r: 3 }, 'inOut'], [28, {}]]"
HOP = "pivot: [22, 43], k: bounce"
HOVER = "k: [[0, {}, 'inOut'], [8, { dy: -2, dx: 1 }, 'inOut'], [18, { dy: 1, dx: -1 }, 'inOut'], [28, {}]]"

ICONS = '''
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
    { role: 'main', solid: true, type: 'poly', pts: [[24.5, 25], [16, 36.5], [21.8, 36.5], [19.5, 45], [29.5, 32.5], [23.8, 32.5]], round: 0.9, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { o: 0.2 }, 'linear'], [5, {}, 'linear'], [8, { o: 0.3 }, 'linear'], [10, {}, 'in'], [14, { dy: 2, s: 1.1 }, 'out'], [22, {}]] },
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
    { role: 'tint', solid: true, type: 'rect', x: 18.5, y: 2.5, w: 11, h: 6.5, r: 1.8, glass: { solid: true }, WOB },
    { role: 'main', type: 'circle', cx: 24, cy: 31.5, r: 12, WOB },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 14.5, r: 7.5, WOB },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 21.3, cy: 13.5, r: 1.7 }, { type: 'circle', cx: 26.7, cy: 13.5, r: 1.7 }, { type: 'circle', cx: 24, cy: 27.5, r: 2 }, { type: 'circle', cx: 24, cy: 34.5, r: 2 }], WOB },
  ],
  // A star shoots across the sky
  'shooting-star': [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[25.5, 23.5], [7, 42]], w: 3.2 }, { type: 'line', pts: [[19.5, 15], [9.5, 25]], w: 3.2 }, { type: 'line', pts: [[33.5, 29], [23.5, 39]], w: 3.2 }], glass: { solid: true }, k: [[0, {}, 'linear'], [4, { o: 0 }], [18, { o: 0 }, 'out'], [30, {}]] },
    { role: 'main', type: 'poly', pts: starPts(33.5, 14.5, 5, 10.5, 4.6), round: 1.4, soft: 1, k: shootOut },
  ],
  // A planet turns inside its tilting ring
  planet: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 11.5, k: [[0, {}, 'in'], [8, { s: 0.94 }, 'out'], [20, { s: 1.04 }, 'inOut'], [30, {}]] },
    { role: 'main', overlap: 'lined', type: 'curve', d: 'M4 24C4 20.7 12.95 18 24 18S44 20.7 44 24S35.05 30 24 30S4 27.3 4 24Z', w: 3.2, rot: -20, glass: { solid: true }, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -8 }, 'out'], [20, { r: 8 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]] },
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
    { role: 'main', type: 'rect', x: 19, y: 5.5, w: 10, h: 37.5, r: 5, SWAY },
    { role: 'main', overlap: true, type: 'path', d: 'M19 30.5H15C11.1 30.5 8 27.4 8 23.5V19C8 17.3 9.3 16 11 16S14 17.3 14 19V23.5C14 24.1 14.4 24.5 15 24.5H19Z', SWAY },
    { role: 'main', overlap: true, type: 'path', d: 'M29 25.5H33C36.9 25.5 40 22.4 40 18.5V15C40 13.3 38.7 12 37 12S34 13.3 34 15V18.5C34 19.1 33.6 19.5 33 19.5H29Z', SWAY },
    { role: 'accent', type: 'line', pts: [[24, 12], [24, 19]], w: 2.6, SWAY },
  ],
  // A palm tree: its fronds toss in the breeze
  'palm-tree': [
    { role: 'main', type: 'curve', d: 'M21.5 43.5C21.5 33.5 23 25 26.5 17.5', w: 4.2, glass: { solid: true } },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'path', d: 'M27 17C22 10.5 14 9.5 7.5 13C14.5 13.8 20.5 15.5 27 17Z' }, { type: 'path', d: 'M27 17C32 11 39.5 10.5 44.5 14.5C38.5 14.5 32.5 15.5 27 17Z' }, { type: 'path', d: 'M27 17C20.5 18 14.5 22 12 28.5C17 23.5 22 20 27 17Z' }, { type: 'path', d: 'M27 17C33 18.5 38.5 22.5 40.5 28.5C36.5 24 31.5 20.5 27 17Z' }, { type: 'path', d: 'M27 17C24 10 26.5 5 32 3C30.5 8 29 12.5 27 17Z' }], pivot: [27, 17], k: leafSway },
  ],
  // A pine tree sways and drops a cone
  'pine-tree': [
    { role: 'tint', solid: true, type: 'rect', x: 21, y: 35, w: 6, h: 8.5, r: 2.4 },
    { role: 'main', type: 'poly', pts: [[24, 4], [32.5, 15], [28.5, 15], [36.5, 26], [31.5, 26], [41, 38], [7, 38], [16.5, 26], [11.5, 26], [19.5, 15], [15.5, 15]], round: 1.8, soft: 1.2, SWAY },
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
    { role: 'main', overlap: true, type: 'path', d: 'M13 10C16 12 18.5 12.5 20.5 9.5L24 5L27.5 9.5C29.5 12.5 32 12 35 10V18C35 24.1 30.1 29 24 29S13 24.1 13 18Z', SWAY },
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
    { role: 'main', type: 'poly', pts: [[11, 23.5], [5, 27], [11, 30.5]], round: 1, HOVER },
    { role: 'main', overlap: true, type: 'rect', x: 10, y: 18, w: 30, h: 18, r: 9, HOVER },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[19, 19.5], [19, 34.5]], w: 3.2 }, { type: 'line', pts: [[26.5, 19.5], [26.5, 34.5]], w: 3.2 }, { type: 'circle', cx: 34.5, cy: 25, r: 1.9 }], HOVER },
  ],
  // A fish swims with a flick of its tail
  fish: [
    { role: 'tint', type: 'poly', pts: [[34.5, 24], [44.5, 15], [44.5, 33]], round: 2, pivot: [34.5, 24], k: [[0, {}, 'in'], [6, { s: [0.6, 1] }, 'out'], [12, {}, 'in'], [18, { s: [0.6, 1] }, 'out'], [26, {}]] },
    { role: 'main', overlap: true, type: 'path', d: 'M5 24C11 14 21.5 11 29.5 14.5C33 16 35.5 19.5 36.5 24C35.5 28.5 33 32 29.5 33.5C21.5 37 11 34 5 24Z', SWIM },
    { role: 'accent', type: 'circle', cx: 13.5, cy: 21.5, r: 2.1, SWIM },
    { role: 'accent', type: 'curve', d: 'M20.5 18.5C22.5 21.5 22.5 26.5 20.5 29.5', w: 2.4, SWIM },
  ],
  // A bird hops and sings
  bird: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[19, 38], [19, 43.5]], w: 2.8 }, { type: 'line', pts: [[25.5, 38], [25.5, 43.5]], w: 2.8 }], glass: { solid: true } },
    { role: 'tint', type: 'poly', pts: [[11.5, 29.5], [3.5, 35.5], [12.5, 37.5]], round: 1.2, HOP },
    { role: 'tint', type: 'poly', pts: [[33, 19.5], [42.5, 23.5], [33.5, 27.5]], round: 1.2, HOP },
    { role: 'main', overlap: true, type: 'circle', cx: 22, cy: 25.5, r: 13.5, HOP },
    { role: 'accent', type: 'circle', cx: 27.5, cy: 20.5, r: 2, HOP },
    { role: 'accent', type: 'curve', d: 'M13.5 27C16.5 31.5 22.5 31.5 25.5 27', w: 2.6, HOP },
  ],
  // A scallop shell: its ridges are drawn out from the hinge
  shell: [
    { role: 'tint', type: 'rect', x: 17.5, y: 37.5, w: 13, h: 6, r: 2.6 },
    { role: 'main', overlap: true, type: 'path', d: 'M24 40C13.5 37 5 28.5 5 19.5C5 16.5 7.5 14.5 10 15.5C10.5 11.5 14.5 9.5 17.5 11C19 7.5 22 6 24 6S29 7.5 30.5 11C33.5 9.5 37.5 11.5 38 15.5C40.5 14.5 43 16.5 43 19.5C43 28.5 34.5 37 24 40Z', pivot: [24, 40], k: [[0, {}, 'in'], [6, { s: [1.04, 0.95] }, 'out'], [16, {}]] },
    ...([[12, 20], [17.5, 14.5], [24, 12], [30.5, 14.5], [36, 20]] as Pt[]).map(([x, y], i): Item => ({ role: 'accent', type: 'line', pts: [[24, 36], [x, y]], w: 2.4, k: drawOn(4 + 2 * i, 8) })),
  ],
'''.replace(', SWAY }', ', ' + SWAY + ' }').replace(', WOB }', ', ' + WOB + ' }').replace(', SWIM }', ', ' + SWIM + ' }').replace(', HOP }', ', ' + HOP + ' }').replace(', HOVER }', ', ' + HOVER + ' }')

G = "'#12a150'"
COLORS = (
    f"  'cloud-sun': '#f29a00', 'cloud-moon': '#5a5cf0', 'cloud-snow': '#0aa5b8', 'cloud-lightning': '#8338ec', 'cloud-fog': '#6b6f80', rainbow: '#ec4592', tornado: '#5a5cf0', snowman: '#0aa5b8', 'shooting-star': '#f2b400',\n"
    f"  planet: '#f29a00', wave: '#2160ff', volcano: '#ff4f5e', cactus: {G}, 'palm-tree': {G}, 'pine-tree': {G}, mushroom: '#ff4f5e', sprout: '#14c36a', clover: {G}, tulip: '#ec4592', campfire: '#ff6b1a',\n"
    f"  butterfly: '#8338ec', bee: '#f2b400', fish: '#0aa5b8', bird: '#2160ff', shell: '#ec4592',\n"
)

USES = """  'cloud-sun': 'partly cloudy, sun and cloud, a fair day',
  'cloud-moon': 'a cloudy night, night weather',
  'cloud-snow': 'snow, a snowy forecast, winter weather',
  'cloud-lightning': 'a thunderstorm, lightning, a storm warning',
  'cloud-fog': 'fog, mist, low visibility',
  rainbow: 'a rainbow, after the rain, pride, colour',
  tornado: 'a tornado, a severe wind, a whirlwind',
  snowman: 'a snowman, winter, the holidays',
  'shooting-star': 'a shooting star, a wish, a highlight',
  planet: 'a planet, space, astronomy, another world',
  wave: 'a wave, the sea, surf, water',
  volcano: 'a volcano, an eruption, a hot topic',
  cactus: 'a cactus, the desert, a dry climate, a house plant',
  'palm-tree': 'a palm tree, the tropics, a holiday',
  'pine-tree': 'a pine tree, a forest, the outdoors, a Christmas tree',
  mushroom: 'a mushroom, fungi, foraging, a power-up',
  sprout: 'a sprout, growth, a new start, eco-friendly',
  clover: 'a clover, luck, a lucky draw',
  tulip: 'a tulip, a flower, spring, a garden',
  campfire: 'a campfire, camping, an evening outdoors',
  butterfly: 'a butterfly, nature, a transformation',
  bee: 'a bee, honey, pollination, busy',
  fish: 'a fish, fishing, seafood, an aquarium',
  bird: 'a bird, wildlife, a tweet, birdsong',
  shell: 'a seashell, the beach, a souvenir',
"""

SCORES = """  // ---------- weather and nature, second set ----------
  // a warm gust as the sun comes out
  'cloud-sun': [h('cloud-sun', 8, 0.85, [-0.3, 0.3])],
  // an owl
  'cloud-moon': [h('cloud-moon', 8, 0.85)],
  // a step in the snow
  'cloud-snow': [h('cloud-snow', 4, 0.9)],
  // thunder
  'cloud-lightning': [h('cloud-lightning', 5, 0.95)],
  // the wind in the fog
  'cloud-fog': [h('cloud-fog', 10, 0.8, [-0.4, 0.4])],
  // up the bars
  rainbow: [h('rainbow', 5, 0.9, [-0.5, 0.5])],
  // the howl
  tornado: [h('tornado', 8, 0.9, [-0.3, 0.3])],
  // patted into shape
  snowman: [h('snowman', 4, 0.9)],
  // it streaks past
  'shooting-star': [h('shooting-star', 6, 0.9, [-0.5, 0.6])],
  // the hum of space
  planet: [h('planet', 8, 0.85)],
  // it breaks
  wave: [h('wave', 5, 0.9, [-0.5, 0.3])],
  // it erupts
  volcano: [h('volcano', 6, 0.9)],
  // a dry rattle
  cactus: [h('cactus', 8, 0.85)],
  // the fronds rustle
  'palm-tree': [h('palm-tree', 8, 0.85)],
  // a cone falls
  'pine-tree': [h('pine-tree', 20, 0.9)],
  // up it pops
  mushroom: [h('mushroom', 5, 0.9)],
  sprout: [h('sprout', 6, 0.9)],
  // plucked
  clover: [h('clover', 6, 0.9)],
  // snipped
  tulip: [h('tulip', 8, 0.9)],
  // two crackles
  campfire: [h('campfire', 6, 0.9, -0.2), h('campfire', 18, 0.7, 0.2, 1.1)],
  // a flutter
  butterfly: [h('butterfly', 5, 0.9)],
  // buzz
  bee: [h('bee', 4, 0.9, [-0.4, 0.4])],
  // plop
  fish: [h('fish', 8, 0.9)],
  // a tweet
  bird: [h('bird', 5, 0.9)],
  // two shells
  shell: [h('shell', 6, 0.9)],
"""

add('b26', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
