"""Batch 20: data and development."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('braces', 'A pair of wooden bookends pushed apart along a shelf.', 'One single short wooden slide, a sixth of a second.', 0.18),
    ('brackets', 'Two wooden bookends knocked together.', "One single short woody 'clock', a tenth of a second.", 0.12),
    ('git-commit', 'A push pin pressed into a cork board.', "One single short firm 'tk', a tenth of a second.", 0.1),
    ('git-merge', 'The lever of a set of railway points thrown.', 'One single short heavy metallic clunk, a sixth of a second.', 0.16),
    ('git-pull-request', 'A paper request slip pushed across a wooden counter.', 'One single short papery slide ending in a tap, about a fifth of a second.', 0.2),
    ('webhook', 'A fishing reel given one quick turn.', 'One single short run of fine ratchet clicks, a fifth of a second.', 0.2),
    ('function', 'A stick of chalk making one quick stroke on a blackboard.', 'One single short dry chalk scrape, a sixth of a second.', 0.18),
    ('variable', 'One die shaken once in a cupped hand.', 'One single short hollow rattle, a sixth of a second.', 0.18),
    ('binary', 'An electromechanical relay switching inside an old computer.', "One single short sharp 'tak', less than a tenth of a second.", 0.08),
    ('network', 'A network cable plugged into its socket.', 'One single short plastic click, a tenth of a second.', 0.1),
    ('workflow', 'A domino knocking over the next domino.', "One single short hard 'clack', less than a tenth of a second.", 0.1),
    ('regex', 'A hand-held sparkler catching light.', 'One single short fizzing crackle, a fifth of a second.', 0.22),
    ('chart-area', 'A small wave washing up a sandy beach.', 'One single short soft rising wash, about a third of a second.', 0.34),
    ('chart-donut', 'A slice cut out of a ring-shaped cake with a knife.', 'One single short soft cutting swish ending in a light tap on the plate, a fifth of a second.', 0.2),
    ('chart-scatter', 'A single raindrop hitting a window pane.', "One single very short 'tip', less than a tenth of a second.", 0.08),
    ('candlestick', 'A stock ticker tape machine printing one figure.', 'One single short mechanical tick-tack, a tenth of a second.', 0.12),
    ('funnel', 'Dry rice poured through a metal funnel.', 'One single short rushing hiss that narrows, about a quarter of a second.', 0.28),
    ('container', 'A steel shipping container set down on a dock by a crane.', 'One single short deep hollow metallic boom, about a fifth of a second.', 0.22),
    ('spreadsheet', 'An arrow key of a keyboard pressed once.', "One single very short soft 'tk', less than a tenth of a second.", 0.08),
    ('backup', 'A data tape cartridge pushed into a tape drive.', 'One single short plastic clunk and a very brief whir, a fifth of a second.', 0.22),
    ('hard-drive', 'A hard disk drive seeking.', 'One single short quiet chattering burst of ticks, about a fifth of a second.', 0.2),
    ('memory', 'A memory module pressed into its slot until the clips snap shut.', 'One single short tight plastic snap, a tenth of a second.', 0.12),
    ('usb', 'A USB stick pushed into a port.', 'One single short soft metallic slide and click, a sixth of a second.', 0.16),
    ('cookie', 'A crisp biscuit bitten.', 'One single short dry crunch, a sixth of a second.', 0.18),
    ('api', 'Two plastic building bricks pressed together.', "One single short tight 'click', a tenth of a second.", 0.1),
]

HELPERS = '''
/** A node on a line of history: a filled dot that is frosted in glass. */
const node = (cx: number, cy: number, k?: Key[]): Item => ({ role: 'main', solid: true, type: 'circle', cx, cy, r: 5.2, glass: { solid: false }, ...(k ? { k } : {}) });
const AXES: Item = { role: 'main', duo: true, type: 'curve', d: 'M8 8V35.5C8 38 10 40 12.5 40H40', w: 3.6, glass: { rod: 5 } };
'''

ZERO = lambda x, y: f"M{x + 5.5} {y}C{x + 2.5} {y} {x} {y + 2.5} {x} {y + 5.5}V{y + 9.5}C{x} {y + 12.5} {x + 2.5} {y + 15} {x + 5.5} {y + 15}S{x + 11} {y + 12.5} {x + 11} {y + 9.5}V{y + 5.5}C{x + 11} {y + 2.5} {x + 8.5} {y} {x + 5.5} {y}Z"
PULL_L = "k: [[0, {}, 'in'], [6, { dx: 1.5 }, 'out'], [16, { dx: -3.5 }, 'in'], [24, { dx: 0.8 }, 'out'], [32, {}]]"
PULL_R = "k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [16, { dx: 3.5 }, 'in'], [24, { dx: -0.8 }, 'out'], [32, {}]]"
KNOCK_L = "k: [[0, {}, 'in'], [6, { dx: -2 }, 'in'], [14, { dx: 4 }, 'out'], [20, { dx: -0.8 }, 'inOut'], [28, {}]]"
KNOCK_R = "k: [[0, {}, 'in'], [6, { dx: 2 }, 'in'], [14, { dx: -4 }, 'out'], [20, { dx: 0.8 }, 'inOut'], [28, {}]]"

ICONS = '''
  // ---------- data and development, second set ----------
  // Curly braces draw apart to make room
  braces: [
    { role: 'main', type: 'curve', d: 'M18 7C13.5 7 12 9.5 12 13V18.5C12 21.5 10 24 7 24C10 24 12 26.5 12 29.5V35C12 38.5 13.5 41 18 41', w: 3.6, glass: { rod: 5.4 }, PULL_L },
    { role: 'main', type: 'curve', d: 'M30 7C34.5 7 36 9.5 36 13V18.5C36 21.5 38 24 41 24C38 24 36 26.5 36 29.5V35C36 38.5 34.5 41 30 41', w: 3.6, glass: { rod: 5.4 }, PULL_R },
  ],
  // Square brackets close on what is inside
  brackets: [
    { role: 'main', type: 'line', pts: [[18, 7], [10, 7], [10, 41], [18, 41]], w: 3.6, glass: { rod: 5.4 }, KNOCK_L },
    { role: 'main', type: 'line', pts: [[30, 7], [38, 7], [38, 41], [30, 41]], w: 3.6, glass: { rod: 5.4 }, KNOCK_R },
  ],
  // A commit is pinned to the line of history
  'git-commit': [
    { role: 'main', type: 'line', pts: [[4, 24], [44, 24]], w: 3.4, glass: { solid: true }, k: drawOn(4, 10) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 7.5, glass: { solid: false }, k: [[0, {}, 'linear'], [3, { s: 0 }], [10, { s: 0 }, 'out'], [18, { s: 1.25 }, 'inOut'], [26, {}]] },
  ],
  // A branch runs back in and is merged
  'git-merge': [
    { role: 'main', type: 'line', pts: [[13, 15.5], [13, 32.5]], w: 3.4, glass: { solid: true } },
    { role: 'main', type: 'curve', d: 'M13 15.5C13 23.5 19.5 29 29.5 29', w: 3.4, glass: { solid: true }, k: drawOn(6, 14) },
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
    { role: 'main', type: 'curve', d: 'ZERO_A', w: 3.4, glass: { rod: 5 }, k: led(4) },
    { role: 'main', type: 'line', pts: [[29.5, 9.5], [33.5, 6], [33.5, 21]], w: 3.4, glass: { rod: 5 }, k: led(8) },
    { role: 'main', type: 'line', pts: [[10.5, 30.5], [14.5, 27], [14.5, 42]], w: 3.4, glass: { rod: 5 }, k: led(12) },
    { role: 'main', type: 'curve', d: 'ZERO_B', w: 3.4, glass: { rod: 5 }, k: led(16) },
  ],
  // A network: the links run out from the middle and each node answers
  network: [
    { role: 'main', type: 'line', pts: [[20.5, 20], [12.5, 12]], w: 3.4, glass: { solid: true }, k: drawOn(4, 6) },
    { role: 'main', type: 'line', pts: [[28.2, 21.2], [35.5, 14]], w: 3.4, glass: { solid: true }, k: drawOn(8, 6) },
    { role: 'main', type: 'line', pts: [[24, 29.5], [24, 34.5]], w: 3.4, glass: { solid: true }, k: drawOn(12, 6) },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 6, glass: { solid: true }, k: pulse(0) },
    node(9, 9, land(10)), node(38.5, 11, land(14)), node(24, 39.5, land(18)),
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
    { role: 'tint', type: 'rect', x: 17, y: 4, w: 14, h: 13.5, r: 2.6, k: lag(plugIn, 0, -1) },
    { role: 'main', overlap: true, type: 'rect', x: 13, y: 16, w: 22, h: 28, r: 5.5, k: lag(plugIn, 0, -1) },
    { role: 'accent', type: 'circle', cx: 24, cy: 34.5, r: 2.4, k: led(18) },
  ],
  // A cookie with a bite out of it: it rocks as it is bitten
  cookie: [
    { role: 'main', type: 'poly', pts: crescent([24, 24], 17.5, [38, 9], 7.5), round: 1.2, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 16.5, cy: 18.5, r: 2.5, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 27, cy: 24.5, r: 2.3, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 17.5, cy: 30.5, r: 2.3, pivot: [24, 41.5], k: wobble },
    { role: 'accent', type: 'circle', cx: 29.5, cy: 34, r: 2.1, pivot: [24, 41.5], k: wobble },
  ],
  // Two systems plug into each other
  api: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[18, 20.5], [23.5, 20.5]], w: 3.2 }, { type: 'line', pts: [[18, 27.5], [23.5, 27.5]], w: 3.2 }], glass: { solid: true }, k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'in'], [14, { dx: 2.5 }, 'out'], [20, { dx: -0.5 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'rect', x: 4, y: 14, w: 14.5, h: 20, r: 5, k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'in'], [14, { dx: 2.5 }, 'out'], [20, { dx: -0.5 }, 'inOut'], [28, {}]] },
    { role: 'main', type: 'rect', x: 29.5, y: 14, w: 14.5, h: 20, r: 5, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dx: 2.5 }, 'in'], [14, { dx: -2.5 }, 'out'], [20, { dx: 0.5 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 34.5, cy: 20.5, r: 1.9 }, { type: 'circle', cx: 34.5, cy: 27.5, r: 1.9 }], k: [[0, {}, 'in'], [6, { dx: 2.5 }, 'in'], [14, { dx: -2.5 }, 'out'], [20, { dx: 0.5 }, 'inOut'], [28, {}]] },
  ],
'''.replace('ZERO_A', ZERO(8, 6)).replace('ZERO_B', ZERO(27.5, 27)).replace('PULL_L', PULL_L).replace('PULL_R', PULL_R).replace('KNOCK_L', KNOCK_L).replace('KNOCK_R', KNOCK_R)

I, P = "'#5a5cf0'", "'#8338ec'"
COLORS = (
    f"  braces: {I}, brackets: {I}, 'git-commit': '#ff6b1a', 'git-merge': {P}, 'git-pull-request': '#14c36a', webhook: '#ec4592', function: {P}, variable: '#0aa5b8', binary: '#14c36a', network: '#2160ff',\n"
    f"  workflow: {I}, regex: '#ff4f5e', 'chart-area': '#2160ff', 'chart-donut': '#8338ec', 'chart-scatter': '#0aa5b8', candlestick: '#14c36a', funnel: '#f29a00', container: '#2160ff', spreadsheet: '#12a150', backup: {I},\n"
    f"  'hard-drive': '#6b6f80', memory: '#12a150', usb: '#2160ff', cookie: '#b8792e', api: {P},\n"
)

USES = """  braces: 'curly braces, JSON, an object, a code block',
  brackets: 'square brackets, an array, a list in code',
  'git-commit': 'a commit, a point in history, a saved change',
  'git-merge': 'a merge, a branch merged, combine changes',
  'git-pull-request': 'a pull request, a proposed change, a code review',
  webhook: 'a webhook, a hook, an event sent to another system',
  function: 'a function, a formula, f of x',
  variable: 'a variable, a placeholder, a dynamic value',
  binary: 'binary, bits, raw data, machine code',
  network: 'a network, connected nodes, a graph, a hub',
  workflow: 'a workflow, an automation, steps that follow each other',
  regex: 'a regular expression, a wildcard, pattern matching',
  'chart-area': 'an area chart, volume over time',
  'chart-donut': 'a doughnut chart, a share of a whole',
  'chart-scatter': 'a scatter plot, data points, a correlation',
  candlestick: 'a candlestick chart, stock prices, trading',
  funnel: 'a sales funnel, conversion stages, narrowing down',
  container: 'a container, a shipping container, a packaged app',
  spreadsheet: 'a spreadsheet, cells, a worksheet',
  backup: 'a backup, save a copy to a drive',
  'hard-drive': 'a hard drive, storage, a disk',
  memory: 'memory, RAM, a module',
  usb: 'a USB stick, removable storage',
  cookie: 'cookies, cookie consent, a biscuit',
  api: 'an API, an integration, two systems connected',
"""

SCORES = """  // ---------- data and development, second set ----------
  // pushed apart
  braces: [h('braces', 6, 0.9)],
  // knocked together
  brackets: [h('brackets', 14, 0.95)],
  // pinned
  'git-commit': [h('git-commit', 18, 0.95)],
  // the points are thrown
  'git-merge': [h('git-merge', 24, 0.95, 0.4)],
  // the request is slid across
  'git-pull-request': [h('git-pull-request', 7, 0.9, [0.5, -0.2])],
  // the reel turns
  webhook: [h('webhook', 6, 0.9)],
  // chalked up
  function: [h('function', 5, 0.9, -0.3), h('tick', 24, 0.4, 0.4)],
  // the die is shaken
  variable: [h('variable', 6, 0.9)],
  // four relays
  binary: [h('binary', 6, 0.75, -0.4, 0.92), h('binary', 10, 0.8, 0.4), h('binary', 14, 0.85, -0.4, 1.06), h('binary', 18, 0.9, 0.4, 1.12)],
  // three cables go in
  network: [h('network', 5, 0.8, -0.5, 0.92), h('network', 9, 0.85, 0.5), h('network', 13, 0.9, 0, 1.08)],
  // one domino tips the next
  workflow: [h('tick', 7, 0.3, -0.4), h('workflow', 28, 0.95, 0.4)],
  // the star catches
  regex: [h('regex', 6, 0.9, 0.2)],
  // the wave comes up
  'chart-area': [h('chart-area', 6, 0.9)],
  // a slice is cut
  'chart-donut': [h('chart-donut', 5, 0.9, 0.3)],
  // five drops
  'chart-scatter': [h('chart-scatter', 9, 0.7, -0.5, 0.9), h('chart-scatter', 12, 0.75, -0.2), h('chart-scatter', 15, 0.8, 0, 1.1), h('chart-scatter', 18, 0.85, 0.3, 1.2), h('chart-scatter', 21, 0.9, 0.5, 1.3)],
  // three prices printed
  candlestick: [h('candlestick', 10, 0.8, -0.4, 0.92), h('candlestick', 16, 0.85), h('candlestick', 22, 0.9, 0.4, 1.08)],
  // poured through
  funnel: [h('funnel', 6, 0.9)],
  // set down on the dock
  container: [h('container', 38, 0.95)],
  // across, then down
  spreadsheet: [h('spreadsheet', 8, 0.9, 0.2), h('spreadsheet', 24, 0.8, 0.2, 0.92)],
  // the tape goes in
  backup: [h('backup', 16, 0.9)],
  // it seeks
  'hard-drive': [h('hard-drive', 6, 0.9)],
  // the clips snap
  memory: [h('memory', 16, 0.95)],
  // in it goes
  usb: [h('usb', 16, 0.9)],
  // a bite
  cookie: [h('cookie', 4, 0.9, 0.4)],
  // clicked together
  api: [h('api', 14, 0.95)],
"""

add('b20', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
