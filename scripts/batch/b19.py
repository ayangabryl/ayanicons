"""Batch 19: files and content."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('file', 'A single sheet of printer paper picked up from a desk.', 'One single short light papery rustle, a sixth of a second.', 0.18),
    ('file-code', 'One key of a clicky mechanical keyboard pressed.', 'One single short crisp click-clack, less than a tenth of a second.', 0.1),
    ('file-image', 'An instant camera ejecting a photograph.', 'One single short motorised whir, about a quarter of a second.', 0.26),
    ('file-video', 'A film projector starting to run.', 'One single short flutter of sprockets, about a quarter of a second.', 0.26),
    ('file-audio', 'One string of a ukulele plucked.', 'One single short bright warm note, about a quarter of a second, lightly damped.', 0.26),
    ('file-zip', 'The plastic zip of a pencil case pulled shut.', "One single short tight 'zzzip', about a fifth of a second.", 0.22),
    ('file-search', 'Fingers flicking quickly through the tabs of a card index.', 'One single short run of stiff card flicks, about a quarter of a second.', 0.26),
    ('file-lock', 'The lock of a metal filing cabinet turned with a small key.', 'One single short metallic click and clunk, a sixth of a second.', 0.16),
    ('file-user', 'A paper clip slid onto the corner of a printed page.', "One single short light metallic 'snick' on paper, a tenth of a second.", 0.12),
    ('folder-open', 'A cardboard folder opened flat on a desk.', 'One single short stiff cardboard flap, a sixth of a second.', 0.18),
    ('folder-lock', 'A small brass padlock snapped shut on a document case.', "One single short bright 'snap', a tenth of a second.", 0.12),
    ('folder-search', 'A hand riffling through hanging folders in a filing drawer.', 'One single short soft shuffle of card, about a quarter of a second.', 0.26),
    ('folder-user', 'A cardboard folder handed across a desk and tapped down.', 'One single short soft card tap, a tenth of a second.', 0.12),
    ('folders', 'A stack of cardboard folders dropped onto a desk.', 'One single short dull papery thud, a sixth of a second.', 0.18),
    ('notebook', 'A spiral-bound notebook flipped open.', 'One single short rattle of wire and paper, about a fifth of a second.', 0.22),
    ('book-closed', 'A hardback book snapped shut.', 'One single short solid papery clap, a tenth of a second.', 0.14),
    ('library', 'A book pushed back into a full wooden bookshelf.', 'One single short wooden slide and knock, a sixth of a second.', 0.18),
    ('binder', 'The metal rings of a ring binder snapped shut.', 'One single short sharp metallic clack, a tenth of a second.', 0.12),
    ('scroll', 'A parchment scroll unrolled on a table.', 'One single short dry papery crackle as it unrolls, about a quarter of a second.', 0.28),
    ('clipboard-check', 'The spring clip of a clipboard snapped down.', 'One single short springy metal snap, a tenth of a second.', 0.12),
    ('clipboard-list', 'A pencil tapping an item on a list on a clipboard.', 'One single short pencil tap on paper over hardboard, less than a tenth of a second.', 0.08),
    ('signature', 'A fountain pen signing a name with a flourish.', 'One single flowing scratch of a nib on paper, about a third of a second.', 0.36),
    ('stamp', 'A rubber stamp pressed down hard onto a sheet of paper.', "One single short firm 'thunk' with a slight inky squelch, a sixth of a second.", 0.18),
    ('certificate', 'A brass seal pressed into soft wax on a certificate.', 'One single short soft squashy press, a sixth of a second.', 0.18),
    ('file-chart', 'A wooden counting rod stood upright on a wooden table.', "One single short woody 'tok', less than a tenth of a second.", 0.1),
]

HELPERS = '''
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
'''

SCAN = "cx: 31, cy: 31.5, k: [[0, {}, 'inOut'], [10, { dx: -2, dy: -2, r: -6 }, 'inOut'], [20, { dx: 2, dy: -2.5, r: 4 }, 'inOut'], [30, { dx: 2, dy: 1.5, r: 6 }, 'inOut'], [40, {}]]"
TILT = "pivot: [24, 43], k: [[0, {}, 'in'], [6, { r: 3 }, 'out'], [16, { r: -6, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]]"
PRESS = "pivot: [24, 36], k: [[0, {}, 'in'], [6, { dy: -5 }, 'in'], [14, { dy: 2, s: [1.04, 0.94] }, 'out'], [22, { dy: -0.5 }, 'inOut'], [30, {}]]"

ICONS = '''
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
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: circleD(30, 30.5, 6.8), w: 3.4 }, { type: 'line', pts: [[35, 35.5], [41.5, 42]], w: 3.4 }], glass: { solid: true }, SCAN },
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
    { role: 'main', type: 'rect', x: 8.5, y: 5, w: 31, h: 38, r: 5, TILT },
    { role: 'accent', type: 'line', pts: [[16, 6.5], [16, 41.5]], w: 2.6, TILT },
    { role: 'accent', type: 'line', pts: [[22, 15], [32.5, 15]], w: 2.6, TILT },
    { role: 'accent', type: 'line', pts: [[22, 21.5], [28.5, 21.5]], w: 2.6, TILT },
  ],
  // Books on a shelf: one is pushed back among the others
  library: [
    { role: 'main', type: 'line', pts: [[4, 42], [44, 42]], w: 3.4 },
    { role: 'main', type: 'rect', x: 6, y: 9, w: 8.5, h: 30.5, r: 2.6 },
    { role: 'tint', type: 'rect', x: 16.5, y: 14, w: 7.5, h: 25.5, r: 2.6, k: [[0, {}, 'in'], [6, { dy: -5 }, 'out'], [16, { dy: 0.8 }, 'in'], [22, {}]] },
    { role: 'main', type: 'rect', x: 26, y: 6, w: 8.5, h: 33.5, r: 2.6 },
    { role: 'tint', type: 'rect', x: 35.5, y: 13.5, w: 7.5, h: 26, r: 2.6, rot: 12, pivot: [43, 39.5], k: [[14, {}, 'in'], [20, { r: 5 }, 'out'], [28, { r: -2 }, 'inOut'], [36, {}]] },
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
    { role: 'main', type: 'path', d: 'M24 4.5C28.4 4.5 32 7.9 32 12C32 15 30 17 29 20C28.5 21.5 28.5 23.5 28.5 26.5H19.5C19.5 23.5 19.5 21.5 19 20C18 17 16 15 16 12C16 7.9 19.6 4.5 24 4.5Z', PRESS },
    { role: 'main', overlap: true, type: 'rect', x: 8, y: 26, w: 32, h: 10, r: 3.6, PRESS },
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
'''.replace('SCAN', SCAN).replace('TILT', TILT).replace('PRESS', PRESS)

F, Y = "'#2160ff'", "'#2f7cf6'"
COLORS = (
    f"  file: {F}, 'file-code': '#5a5cf0', 'file-image': '#14c36a', 'file-video': '#ff4f5e', 'file-audio': '#8338ec', 'file-zip': '#f29a00', 'file-search': {F}, 'file-lock': '#5a5cf0', 'file-user': '#0aa5b8',\n"
    f"  'folder-open': {Y}, 'folder-lock': {Y}, 'folder-search': {Y}, 'folder-user': {Y}, folders: {Y}, notebook: '#ec4592', 'book-closed': '#8338ec', library: '#8a5a2b', binder: '#0aa5b8', scroll: '#f29a00',\n"
    f"  'clipboard-check': '#14c36a', 'clipboard-list': '#0aa5b8', signature: '#5a5cf0', stamp: '#ff4f5e', certificate: '#f2b400', 'file-chart': {F},\n"
)

USES = """  file: 'a file, a blank document, a new page',
  'file-code': 'a code file, source code, a script',
  'file-image': 'an image file, a picture attachment',
  'file-video': 'a video file, a film attachment',
  'file-audio': 'an audio file, a song, a recording',
  'file-zip': 'a zip file, a compressed archive',
  'file-search': 'search inside a file, find in documents',
  'file-lock': 'a protected file, a confidential document',
  'file-user': 'a CV, a resume, a personal file, a profile document',
  'folder-open': 'an open folder, the current folder',
  'folder-lock': 'a locked folder, a private folder',
  'folder-search': 'search a folder, find files',
  'folder-user': 'a shared folder, a personal folder',
  folders: 'folders, several folders, a directory tree',
  notebook: 'a notebook, notes, a journal',
  'book-closed': 'a book, a guide, a manual, documentation',
  library: 'a library, a collection of books, a knowledge base',
  binder: 'a binder, records, a ring file',
  scroll: 'a scroll, a log, terms and conditions, a long document',
  'clipboard-check': 'a task done, an inspection passed, a checklist signed off',
  'clipboard-list': 'a list on a clipboard, an order, an inventory',
  signature: 'a signature, sign here, e-sign',
  stamp: 'a stamp, approved, an official mark',
  certificate: 'a certificate, a diploma, a licence',
  'file-chart': 'a report, a file with a chart, statistics',
"""

SCORES = """  // ---------- files and content, second set ----------
  // picked up
  file: [h('file', 6, 0.9)],
  // two keys
  'file-code': [h('file-code', 6, 0.9, -0.3), h('file-code', 16, 0.7, 0.3, 1.1)],
  // the photo comes out
  'file-image': [h('file-image', 8, 0.9)],
  // the film runs
  'file-video': [h('file-video', 6, 0.9)],
  // a note
  'file-audio': [h('file-audio', 10, 0.9)],
  // zipped
  'file-zip': [h('file-zip', 6, 0.9)],
  // flicking through
  'file-search': [h('file-search', 10, 0.9, [-0.3, 0.4])],
  // locked
  'file-lock': [h('file-lock', 18, 0.95, 0.3)],
  // clipped on
  'file-user': [h('file-user', 7, 0.9)],
  // the flap opens
  'folder-open': [h('folder-open', 8, 0.9)],
  'folder-lock': [h('folder-lock', 18, 0.95)],
  'folder-search': [h('folder-search', 10, 0.9, [-0.3, 0.3])],
  'folder-user': [h('folder-user', 7, 0.9)],
  // the stack lands
  folders: [h('folders', 12, 0.9)],
  // the wire rattles
  notebook: [h('notebook', 6, 0.9, -0.4)],
  // shut
  'book-closed': [h('book-closed', 6, 0.9)],
  // the book goes back on the shelf
  library: [h('library', 16, 0.9, -0.2)],
  // the rings snap
  binder: [h('binder', 11, 0.95, -0.4)],
  // unrolled
  scroll: [h('scroll', 6, 0.9)],
  // the clip snaps, the tick is made
  'clipboard-check': [h('clipboard-check', 12, 0.9), h('tick', 15, 0.4)],
  // three items
  'clipboard-list': [h('clipboard-list', 17, 0.8, -0.3, 0.92), h('clipboard-list', 22, 0.85, -0.3), h('clipboard-list', 27, 0.9, -0.3, 1.08)],
  // signed
  signature: [h('signature', 5, 0.9, [-0.6, 0.6])],
  // stamped
  stamp: [h('stamp', 14, 0.95)],
  // sealed
  certificate: [h('certificate', 22, 0.9, 0.4)],
  // three bars
  'file-chart': [h('file-chart', 12, 0.8, -0.2, 0.92), h('file-chart', 17, 0.85), h('file-chart', 22, 0.9, 0.2, 1.08)],
"""

add('b19', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
