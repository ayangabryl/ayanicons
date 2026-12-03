"""Batch 25: design and shapes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('circle', 'A wooden hoop rolling a short way across a floor.', 'One single short hollow woody roll, about a quarter of a second.', 0.26),
    ('square', 'A wooden cube tumbled over onto its next face.', "One single short solid 'clonk', a tenth of a second.", 0.14),
    ('triangle', 'A metal set square dropped flat onto a desk.', 'One single short thin metallic clatter, a sixth of a second.', 0.18),
    ('hexagon', 'A steel hex nut spun down a bolt with a fingertip.', 'One single short fine metallic whirr, a fifth of a second.', 0.22),
    ('pentagon', 'A flat stone tile turned on a tabletop.', 'One single short gritty scrape, a fifth of a second.', 0.2),
    ('rhombus', 'A playing card spun on a table with a flick.', 'One single short light papery spin, a fifth of a second.', 0.2),
    ('shapes', "A child's wooden block dropped into a shape sorter.", 'One single short hollow wooden knock, a tenth of a second.', 0.12),
    ('cube', 'A puzzle cube given one twist.', 'One single short plastic ratchet twist, a sixth of a second.', 0.18),
    ('sphere', 'A glass marble rolling across a wooden floor.', 'One single short smooth rolling rumble, about a quarter of a second.', 0.26),
    ('cylinder', 'An empty tin can set down on a table.', "One single short hollow tinny 'tonk', a tenth of a second.", 0.14),
    ('pyramid', 'Dry sand poured into a pile.', 'One single short soft hissing pour, about a quarter of a second.', 0.26),
    ('vector', 'A drawing pin pushed into a board.', "One single short crisp 'tk', less than a tenth of a second.", 0.08),
    ('bezier', 'A flexible steel ruler bent and let go.', "One single short springy 'boing' with a wobble, about a quarter of a second.", 0.26),
    ('eyedropper', 'A glass pipette sucking up a drop of ink.', "One single short wet 'slurp', a sixth of a second.", 0.18),
    ('swatches', 'A fan deck of paint colour cards fanned open.', 'One single short quick riffle of stiff cards, a fifth of a second.', 0.22),
    ('gradient', 'A wind chime brushed with a finger.', 'One single short shimmering run of thin chimes, about a third of a second.', 0.34),
    ('opacity', 'A sheet of tracing paper laid over a drawing.', 'One single short soft crisp rustle, a fifth of a second.', 0.2),
    ('blur', 'Breath fogging a cold window pane.', "One single short soft breathy 'haah', about a third of a second.", 0.32),
    ('corner-radius', 'A sheet of card bent into a curve.', 'One single short soft creak of card, a fifth of a second.', 0.2),
    ('distribute', 'A wooden chess piece set down on a board.', "One single short soft felt-footed 'tup', less than a tenth of a second.", 0.1),
    ('component', 'Four magnetic tiles snapping together.', "One single short tight magnetic 'clack', a tenth of a second.", 0.12),
    ('group', 'A bulldog clip snapped onto a bundle of papers.', 'One single short springy metal snap, a tenth of a second.', 0.12),
    ('bring-front', 'A playing card dealt onto the top of a pile.', 'One single short papery slap, a tenth of a second.', 0.12),
    ('send-back', 'A card slid underneath a pile of cards.', 'One single short soft papery slide, a sixth of a second.', 0.18),
    ('lasso', 'A rope lasso swung once through the air.', "One single short 'whoop' of rope cutting the air, about a quarter of a second.", 0.26),
]

HELPERS = '''
/** A regular polygon with n corners, one of them at the top. */
const ngon = (cx: number, cy: number, n: number, r: number): Pt[] => Array.from({ length: n }, (_, i) => at(cx, cy, r, (360 / n) * i).map((v) => +v.toFixed(2)) as Pt);
/** A shape that turns to its next corner and is itself again: `step` is the angle between corners. */
const turnTo = (step: number): Key[] => [[0, {}, 'in'], [6, { r: -step * 0.14, s: 0.94 }, 'out'], [24, { r: step * 1.06, s: 1.04 }, 'inOut'], [32, { r: step }]];
const ROLL: Key[] = [[0, {}, 'in'], [6, { dx: -3 }, 'out'], [18, { dx: 4 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]];
'''

ICONS = '''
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
    { role: 'main', type: 'curve', d: 'M10 10H38V38H10Z', w: 3.2, glass: { rod: 4.8 }, k: drawOn(4, 16) },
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
    { role: 'main', type: 'rect', x: 19.2, y: 4.7, w: 9.6, h: 9.6, r: 2.4, rot: 45, k: apart(0, -3) },
    { role: 'main', type: 'rect', x: 19.2, y: 33.7, w: 9.6, h: 9.6, r: 2.4, rot: 45, k: apart(0, 3) },
    { role: 'tint', type: 'rect', x: 4.7, y: 19.2, w: 9.6, h: 9.6, r: 2.4, rot: 45, k: apart(-3, 0) },
    { role: 'tint', type: 'rect', x: 33.7, y: 19.2, w: 9.6, h: 9.6, r: 2.4, rot: 45, k: apart(3, 0) },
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
    { role: 'main', type: 'curve', d: 'M24 7C34.5 7 42.5 12.5 42.5 19.5S34.5 32 24 32S5.5 26.5 5.5 19.5S13.5 7 24 7Z', w: 3.6, glass: { rod: 5.2 }, k: drawOn(4, 18) },
    { role: 'main', overlap: true, type: 'curve', d: 'M12 29C14.5 33 14 37.5 9.5 42', w: 3.4, glass: { rod: 5 }, pivot: [12, 29], k: [[16, {}, 'in'], [22, { r: 14 }, 'out'], [30, { r: -10 }, 'inOut'], [38, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 12, cy: 29.5, r: 3.4, glass: { solid: true } },
  ],
'''

COLORS = (
    "  circle: '#2160ff', square: '#14c36a', triangle: '#f29a00', hexagon: '#8338ec', pentagon: '#0aa5b8', rhombus: '#ec4592', shapes: '#5a5cf0', cube: '#0aa5b8', sphere: '#ff4f5e', cylinder: '#14c36a',\n"
    "  pyramid: '#f2b400', vector: '#2160ff', bezier: '#8338ec', eyedropper: '#ec4592', swatches: '#ff6b1a', gradient: '#5a5cf0', opacity: '#2160ff', blur: '#0aa5b8', 'corner-radius': '#8338ec', distribute: '#14c36a',\n"
    "  component: '#8338ec', group: '#5a5cf0', 'bring-front': '#2160ff', 'send-back': '#2160ff', lasso: '#f29a00',\n"
)

USES = """  circle: 'a circle, a round shape, a dot, an ellipse tool',
  square: 'a square, a rectangle tool, a block',
  triangle: 'a triangle, a polygon tool, a warning shape',
  hexagon: 'a hexagon, a cell, a hex grid',
  pentagon: 'a pentagon, a five-sided shape',
  rhombus: 'a diamond shape, a decision in a flowchart, a keyframe',
  shapes: 'shapes, the shape tools, elements, a category of things',
  cube: 'a cube, 3D, a model, a product, a block',
  sphere: 'a sphere, a 3D ball, a globe without a map',
  cylinder: 'a cylinder, a 3D shape, a tank, a volume',
  pyramid: 'a pyramid, a hierarchy, a 3D triangle',
  vector: 'a vector shape, anchor points, edit a path',
  bezier: 'a bezier curve, a path with handles, easing',
  eyedropper: 'a colour picker, pick a colour from the page',
  swatches: 'colour swatches, a palette of saved colours, a theme',
  gradient: 'a gradient, a fade from one colour to another',
  opacity: 'opacity, transparency, see-through, blending',
  blur: 'blur, soften, a background blur',
  'corner-radius': 'corner radius, rounded corners',
  distribute: 'distribute evenly, equal spacing',
  component: 'a component, a reusable part, a design system piece',
  group: 'group things together, a selection of several',
  'bring-front': 'bring to front, move a layer up',
  'send-back': 'send to back, move a layer down',
  lasso: 'a lasso selection, a freehand select',
"""

SCORES = """  // ---------- design and shapes ----------
  // it rolls
  circle: [h('circle', 6, 0.9, [-0.4, 0.4])],
  // over onto its next side
  square: [h('square', 30, 0.95)],
  // it settles on its point
  triangle: [h('triangle', 24, 0.9)],
  // spun
  hexagon: [h('hexagon', 6, 0.9)],
  pentagon: [h('pentagon', 6, 0.9)],
  // flicked
  rhombus: [h('rhombus', 8, 0.9)],
  // one, two, three, into their holes
  shapes: [h('shapes', 7, 0.8, 0, 1.12), h('shapes', 13, 0.85, -0.4), h('shapes', 19, 0.9, 0.4, 0.9)],
  // one twist
  cube: [h('cube', 6, 0.9)],
  // the marble rolls
  sphere: [h('sphere', 6, 0.9, [-0.4, 0.4])],
  // set down
  cylinder: [h('cylinder', 14, 0.95)],
  // the sand piles up
  pyramid: [h('pyramid', 6, 0.9)],
  // four pins
  vector: [h('vector', 12, 0.75, -0.4, 0.92), h('vector', 16, 0.8, 0.4), h('vector', 20, 0.85, 0.4, 1.06), h('vector', 24, 0.9, -0.4, 1.12)],
  // the curve springs
  bezier: [h('bezier', 5, 0.9, [-0.4, 0.4])],
  // drawn up
  eyedropper: [h('eyedropper', 6, 0.9)],
  // fanned out
  swatches: [h('swatches', 8, 0.9)],
  // a run of chimes, strong to faint
  gradient: [h('gradient', 7, 0.9, [-0.5, 0.5])],
  // laid over
  opacity: [h('opacity', 8, 0.9)],
  // fogged
  blur: [h('blur', 8, 0.85)],
  // bent round
  'corner-radius': [h('corner-radius', 8, 0.9)],
  // two pieces find their places
  distribute: [h('distribute', 16, 0.9, -0.4), h('distribute', 20, 0.9, 0.4, 1.08)],
  // snapped together
  component: [h('component', 26, 0.95)],
  // clipped
  group: [h('group', 16, 0.95)],
  // dealt on top
  'bring-front': [h('bring-front', 18, 0.95)],
  // slid underneath
  'send-back': [h('send-back', 6, 0.9)],
  // thrown
  lasso: [h('lasso', 5, 0.9, [-0.5, 0.5])],
"""

add('b25', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
