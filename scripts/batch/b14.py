"""Batch 14: interface and layout."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('dashboard', 'A wooden building block set down onto a wooden tray.', 'One single short soft woody knock, less than a tenth of a second.', 0.1),
    ('panel-right', 'The sliding door of a wooden cabinet pushed along its track.', 'One single short smooth wooden slide ending with a soft bump, about a quarter of a second.', 0.28),
    ('panel-bottom', 'A shallow wooden desk drawer pulled open.', 'One single short low wooden rumbling slide, about a quarter of a second, ending with a soft stop.', 0.28),
    ('columns', 'A craft knife scoring a straight line down a sheet of card against a steel ruler.', 'One single short crisp scratch, about a sixth of a second.', 0.18),
    ('rows', 'A fountain pen ruling a straight line across ledger paper.', 'One single short smooth inky scratch, about a sixth of a second.', 0.18),
    ('tabs', 'A plastic index tab in a ring binder flicked over with a thumb.', 'One single short stiff plastic flick, a tenth of a second.', 0.14),
    ('window', 'A folding paper fan snapped open with a flick of the wrist.', "One single short crisp 'frrp', about a fifth of a second.", 0.22),
    ('windows', 'Two sheets of clear acetate film sliding across each other.', 'One single short smooth dry slide, about a fifth of a second.', 0.22),
    ('modal', 'A thick hardback book dropped flat onto a cushion.', 'One single short soft muffled thump, a tenth of a second.', 0.16),
    ('tooltip', 'A small cork popped out of a glass test tube.', "One single short bright 'pok', a tenth of a second.", 0.12),
    ('dropdown', 'A fabric roller blind pulled down a little way.', 'One single short soft ratchety slide, about a quarter of a second, falling in pitch.', 0.26),
    ('accordion', 'A small toy accordion squeezed once.', 'One single short reedy wheeze of two notes sounding together, about a third of a second.', 0.34),
    ('carousel', 'An old slide projector advancing to the next slide.', "One single short mechanical 'ka-chunk', about a fifth of a second.", 0.24),
    ('checkbox', 'A plastic tiddlywink disc snapped down onto a table.', "One single short bright plastic 'tik', less than a tenth of a second.", 0.1),
    ('radio-button', 'A preset button on an old car radio pushed in.', 'One single short springy click and clunk, a tenth of a second.', 0.16),
    ('input-field', 'One key of a laptop keyboard pressed softly.', "One single very short low soft 'tp', less than a tenth of a second.", 0.08),
    ('text-cursor', 'A thin steel ruler tapped lightly on the edge of a desk.', "One single very short light 'tink', less than a tenth of a second.", 0.1),
    ('button', 'A large arcade push button pressed down and released.', 'One single short deep springy click, about a sixth of a second.', 0.18),
    ('progress-bar', 'Water poured quickly into a narrow glass tube.', "One single short glugging 'bloop' that rises in pitch as the tube fills, about a third of a second.", 0.34),
    ('breadcrumb', 'A small smooth pebble dropped onto a paving stone.', "One single very short stony 'tok', less than a tenth of a second.", 0.1),
    ('pagination', 'One page of a paperback book turned quickly.', 'One single short crisp papery flick, about a fifth of a second.', 0.2),
    ('more-vertical', 'One drop of water falling into a full glass of water.', "One single very short clear 'plip', a tenth of a second.", 0.12),
    ('apps', 'A small glass marble dropped onto a tin tray.', "One single very short bright 'tik', less than a tenth of a second, with no rolling after it.", 0.08),
    ('widget', 'A wooden jigsaw puzzle piece pressed into its place.', "One single short snug woody 'tck', a tenth of a second.", 0.12),
    ('command', 'A large modifier key on a heavy mechanical keyboard pressed.', "One single short deep hollow 'thock', a tenth of a second.", 0.14),
]

HELPERS = '''
/** The frame most layout icons share: a rounded panel. */
const PANEL = { type: 'rect', x: 5, y: 6, w: 38, h: 36, r: 6.5 } as const;
/** A dot that steps aside and back, for dots stacked in a column. */
const sidestep = (i: number): Key[] => [[4 + 4 * i, {}, 'inOut'], [10 + 4 * i, { dx: 4.5 }, 'inOut'], [16 + 4 * i, {}]];
'''

SLIDE = "k: [[0, {}, 'in'], [6, { dx: 2 }, 'out'], [16, { dx: -5 }, 'in'], [24, { dx: 1 }, 'out'], [32, {}]]"
CMD = 'M30 12V36C30 39.31 32.69 42 36 42C39.31 42 42 39.31 42 36C42 32.69 39.31 30 36 30H12C8.69 30 6 32.69 6 36C6 39.31 8.69 42 12 42C15.31 42 18 39.31 18 36V12C18 8.69 15.31 6 12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18H36C39.31 18 42 15.31 42 12C42 8.69 39.31 6 36 6C32.69 6 30 8.69 30 12Z'

ICONS = '''
  // ---------- interface and layout, second set ----------
  // A dashboard's tiles arrive one after another
  dashboard: [
    { role: 'main', type: 'rect', x: 6, y: 6, w: 15, h: 21, r: 4.5, k: dayPop(4) },
    { role: 'main', type: 'rect', x: 27, y: 6, w: 15, h: 11, r: 4.5, glass: { solid: true }, k: dayPop(8) },
    { role: 'main', type: 'rect', x: 27, y: 23, w: 15, h: 19, r: 4.5, k: dayPop(12) },
    { role: 'main', type: 'rect', x: 6, y: 33, w: 15, h: 9, r: 4.5, k: dayPop(16) },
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
    { role: 'main', type: 'rect', x: 13, y: 6.5, w: 22, h: 29, r: 5.5, SLIDE },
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
    { role: 'accent', type: 'circle', cx: 24, cy: 24, r: 7.2, k: [[0, {}, 'in'], [6, { s: 0.15 }, 'out'], [18, { s: 1.18 }, 'inOut'], [26, {}]] },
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
    { role: 'tint', type: 'rect', x: 4, y: 18, w: 40, h: 12, r: 6 },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 18, w: 27, h: 12, r: 6, pivot: [4, 24], k: [[0, {}, 'in'], [6, { s: [0.45, 1] }, 'out'], [26, { s: [1.48, 1] }, 'inOut'], [34, { s: [1.48, 1] }, 'inOut'], [44, {}]] },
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
    ...[0, 1, 2].flatMap((j) => [0, 1, 2].map((i): Item => ({ role: 'main', solid: true, type: 'circle', cx: 10.5 + 13.5 * i, cy: 10.5 + 13.5 * j, r: 3.6, glass: { solid: (i + j) % 2 === 0 }, k: dayPop(2 + 3 * (i + j)) }))),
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
    { role: 'main', type: 'curve', d: 'CMD', w: 3.6, glass: { rod: 5 }, cx: 24, cy: 24, k: quarterTurn },
  ],
'''.replace('SLIDE', SLIDE).replace('CMD', CMD)

COLORS = (
    "  dashboard: '#2160ff', 'panel-right': '#5a5cf0', 'panel-bottom': '#5a5cf0', columns: '#0aa5b8', rows: '#0aa5b8', tabs: '#2160ff', window: '#5a5cf0', windows: '#5a5cf0', modal: '#8338ec', tooltip: '#16181d',\n"
    "  dropdown: '#2160ff', accordion: '#0aa5b8', carousel: '#ec4592', checkbox: '#14c36a', 'radio-button': '#2160ff', 'input-field': '#5a5cf0', 'text-cursor': '#6b6f80', button: '#2160ff', 'progress-bar': '#14c36a', breadcrumb: '#6b6f80',\n"
    "  pagination: '#2160ff', 'more-vertical': '#6b6f80', apps: '#5a5cf0', widget: '#ff8a00', command: '#6b6f80',\n"
)

USES = """  dashboard: 'a dashboard, an overview, home for an admin area',
  'panel-right': 'a right sidebar, an inspector, show or hide the right panel',
  'panel-bottom': 'a bottom panel, a drawer, a console under the page',
  columns: 'columns, a column layout, show or hide columns',
  rows: 'rows, a row layout, row height, stacked sections',
  tabs: 'tabs, switch between views, a tab bar',
  window: 'an app window, open in a window, a desktop app',
  windows: 'several windows, switch window, a picture-in-picture',
  modal: 'a dialog, a modal, a pop-up over the page',
  tooltip: 'a tooltip, a hint, a popover that points at something',
  dropdown: 'a dropdown, a select menu, choose from a list',
  accordion: 'an accordion, collapsible sections, an FAQ',
  carousel: 'a carousel, a slideshow, swipe between cards',
  checkbox: 'a checkbox, tick a box, a to-do done, a multi-select',
  'radio-button': 'a radio button, choose one option',
  'input-field': 'a text field, a form input, type here',
  'text-cursor': 'the text cursor, place the caret, text selection',
  button: 'a button, a call to action, a component',
  'progress-bar': 'progress, loading, how far along, a step in a flow',
  breadcrumb: 'breadcrumbs, a path, where you are in the hierarchy',
  pagination: 'pagination, the next page, page through results',
  'more-vertical': 'more actions, a kebab menu, options on a row',
  apps: 'an app launcher, all apps, a grid menu',
  widget: 'widgets, add a block, components, integrations',
  command: 'the command key, a keyboard shortcut, a command palette',
"""

SCORES = """  // ---------- interface and layout, second set ----------
  // each tile is set down
  dashboard: [h('dashboard', 9, 0.7, -0.5, 0.9), h('dashboard', 13, 0.75, 0.5, 1), h('dashboard', 17, 0.8, 0.5, 1.1), h('dashboard', 21, 0.9, -0.5, 1.2)],
  // the panel slides
  'panel-right': [h('panel-right', 8, 0.9, [0.7, 0.3])],
  'panel-bottom': [h('panel-bottom', 8, 0.9)],
  // one rule, then the next
  columns: [h('columns', 5, 0.9, -0.3), h('columns', 11, 0.8, 0.3, 1.08)],
  rows: [h('rows', 5, 0.9, [-0.4, 0.4]), h('rows', 11, 0.8, [-0.4, 0.4], 0.92)],
  // the tab flicks across, and back
  tabs: [h('tabs', 6, 0.9, [-0.4, 0]), h('tabs', 30, 0.6, [0, -0.4], 0.9)],
  // the window snaps open
  window: [h('window', 9, 0.9)],
  // the front window slides forward
  windows: [h('windows', 6, 0.9, [-0.3, 0.3])],
  // the dialog lands
  modal: [h('modal', 8, 0.9)],
  // the tooltip pops
  tooltip: [h('tooltip', 7, 0.9)],
  // the list is pulled down
  dropdown: [h('dropdown', 6, 0.9)],
  // squeezed shut, and let out
  accordion: [h('accordion', 4, 0.9), h('accordion', 22, 0.6, 0, 1.12)],
  // the next slide drops in
  carousel: [h('carousel', 6, 0.9, [0.3, -0.3])],
  // the box is ticked
  checkbox: [h('checkbox', 9, 0.95)],
  // the button is pushed in
  'radio-button': [h('radio-button', 6, 0.95)],
  // three keys
  'input-field': [h('input-field', 13, 0.8, -0.2), h('input-field', 18, 0.85, 0, 1.08), h('input-field', 23, 0.9, 0.2, 0.94)],
  // two blinks
  'text-cursor': [h('text-cursor', 4, 0.9), h('text-cursor', 14, 0.7, 0, 1.1)],
  // pressed
  button: [h('button', 6, 0.95)],
  // it fills
  'progress-bar': [h('progress-bar', 6, 0.9, [-0.5, 0.5])],
  // one place after another
  breadcrumb: [h('breadcrumb', 6, 0.7, -0.6, 0.9), h('breadcrumb', 9, 0.75, -0.2, 1), h('breadcrumb', 12, 0.8, 0.2, 1.1), h('breadcrumb', 15, 0.9, 0.6, 1.2)],
  // the page turns
  pagination: [h('pagination', 10, 0.9, [0, 0.4])],
  // three drops
  'more-vertical': [h('more-vertical', 10, 0.9, 0, 1.12), h('more-vertical', 14, 0.8), h('more-vertical', 18, 0.7, 0, 0.9)],
  // marbles, corner to corner
  apps: [h('apps', 7, 0.7, -0.6, 0.9), h('apps', 10, 0.75, -0.3, 1), h('apps', 13, 0.8, 0, 1.1), h('apps', 16, 0.85, 0.3, 1.2), h('apps', 19, 0.9, 0.6, 1.3)],
  // the piece turns and is pressed home
  widget: [h('rise', 6, 0.35, 0.4), h('widget', 26, 0.95, 0.4)],
  // the key goes down
  command: [h('command', 6, 0.95)],
"""

add('b14', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
