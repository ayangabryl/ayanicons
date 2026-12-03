"""Batch 12: arrows and navigation."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

# One recording per icon, one event per recording: what the thing is, then exactly what is heard and for how long.
SOUNDS = [
    ('arrow-up-right', 'A folded paper plane thrown up and away to the right, passing the microphone.', 'One single short airy whoosh, about a quarter of a second, that rises in pitch as it leaves. Light and soft, with no impact at the end.', 0.3),
    ('arrow-up-left', 'A small foam dart flicked upward off a fingertip.', "One single short springy 'thwip', about a fifth of a second, bright and quick, rising slightly in pitch. No landing.", 0.24),
    ('arrow-down-right', 'One playing card slid quickly down across a felt card table.', 'One single short smooth sliding swish, about a quarter of a second, falling in pitch, soft and dry.', 0.28),
    ('arrow-down-left', 'A cloth napkin whipped once downward through the air.', "One single short soft 'fwup' of fabric cutting the air, about a quarter of a second, falling in pitch.", 0.28),
    ('chevrons-right', 'A stiff paper index card flicked once with a fingernail.', 'One single very short crisp papery flick, a tenth of a second, bright with a tiny snap.', 0.12),
    ('chevrons-left', 'One wooden abacus bead slid along its wire until it stops against the next.', 'One single very short dry wooden slide and tick, a tenth of a second.', 0.12),
    ('chevrons-up', 'One thin plastic slat of a window blind snapped upward.', 'One single very short light plastic snap, a tenth of a second, bright and thin.', 0.12),
    ('chevrons-down', 'One wooden domino tipping over flat onto a wooden table.', 'One single very short low woody clack, a tenth of a second, dull and round.', 0.12),
    ('chevrons-up-down', 'A spring-loaded lever on a control panel pulled open and let go.', "One short elastic 'boing' that ends in a small firm click, about a quarter of a second.", 0.3),
    ('corner-down-right', 'A sharp graphite pencil drawn quickly along a ruler on thick paper.', 'One single short steady scratch of graphite, about a quarter of a second, ending with a soft clean stop.', 0.26),
    ('corner-up-left', 'A felt-tip marker drawn in one quick stroke across a glossy whiteboard.', 'One single short smooth marker stroke with a faint squeak, about a quarter of a second, ending cleanly.', 0.26),
    ('rotate-cw', 'The focus ring of a metal camera lens twisted a quarter turn.', 'One short smooth twist with fine even ratchet clicks, about a third of a second, ending in a firm stop.', 0.34),
    ('rotate-ccw', 'The dial of a combination safe turned back a quarter turn.', 'One short run of fine soft metallic clicks, about a third of a second, slowing down to a stop.', 0.34),
    ('repeat', 'A cassette deck reversing direction by itself at the end of a tape side.', "One short mechanical 'ka-chunk' followed by a very brief soft whir, about a third of a second in all.", 0.36),
    ('shuffle', 'A deck of playing cards riffle-shuffled once on a table.', 'One short fluttering riffle of card edges, about a third of a second, crisp and papery, ending as the cards settle.', 0.36),
    ('maximize', 'A thick rubber band stretched wide between two fingers.', 'One short rubbery stretch, about a quarter of a second, tightening and rising in pitch.', 0.28),
    ('minimize', 'A soft rubber suction cup pressed flat onto a pane of glass.', "One short soft squashing 'fp' as the air is pushed out, about a fifth of a second, falling in pitch.", 0.24),
    ('arrow-to-top', 'A small wooden mallet tapping the underside of a wooden shelf.', 'One single short solid knock, a tenth of a second, dry wood on wood.', 0.14),
    ('arrow-to-bottom', 'A rubber stamp brought down firmly onto a desk pad.', 'One single short dull thud with a soft rubbery edge, a tenth of a second.', 0.16),
    ('merge', 'The two halves of a metal jacket zipper pulled together into one.', 'One short zip, about a quarter of a second, rising in pitch and ending in a soft stop.', 0.28),
    ('split', 'A dry wooden twig snapped in two between the hands.', 'One single short clean dry snap, a tenth of a second, with a tiny woody crack.', 0.14),
    ('turn-right', "A toy car's rubber tyre squeaking round a tight corner on a polished wooden floor.", 'One single short rubbery squeak, about a quarter of a second, rising in pitch.', 0.28),
    ('turn-left', 'A skateboard wheel carving one tight turn on smooth concrete.', "One single short gritty rolling 'shrrk', about a quarter of a second, falling slightly in pitch.", 0.28),
    ('enter', 'The large Enter key of a heavy mechanical keyboard pressed down and released.', 'One single deep satisfying clack with a faint spring return, about a fifth of a second.', 0.22),
    ('signpost', 'A metal street sign turning on its pole in a gust of wind.', 'One short metallic creak, about a third of a second, as it swings round and settles.', 0.36),
]

HELPERS = '''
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
'''

TURN = "cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -14 }, 'out'], [24, { r: 40 }, 'inOut'], [36, {}]]"
TURNBACK = "cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]]"
HALF = "cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -14 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]]"
SWING = "pivot: [24, 18], k: [[0, {}, 'in'], [8, { s: [1.06, 1] }, 'out'], [18, { s: [0.15, 1] }, 'in'], [28, { s: [1.04, 1] }, 'out'], [36, {}]]"

ICONS = '''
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
    { role: 'main', type: 'curve', d: 'M38.5 15.5C35.5 10.2 30 7 24 7C14.6 7 7 14.6 7 24S14.6 41 24 41S41 33.4 41 24', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -268, 58) }] }, TURN },
    { role: 'main', overlap: true, type: 'line', pts: [[39.5, 7], [38.5, 15.5], [30, 15]], w: 3.6, TURN },
    { role: 'main', solid: true, type: 'rect', x: 18.5, y: 18.5, w: 11, h: 11, r: 3.2, glass: { solid: true }, cx: 24, cy: 24, k: [[4, {}, 'in'], [10, { r: -10 }, 'out'], [28, { r: 98 }, 'inOut'], [38, { r: 90 }]] },
  ],
  // ...and anticlockwise
  'rotate-ccw': [
    { role: 'main', type: 'curve', d: 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -58, 268) }] }, TURNBACK },
    { role: 'main', overlap: true, type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6, TURNBACK },
    { role: 'main', solid: true, type: 'rect', x: 18.5, y: 18.5, w: 11, h: 11, r: 3.2, glass: { solid: true }, cx: 24, cy: 24, k: [[4, {}, 'in'], [10, { r: 10 }, 'out'], [28, { r: -98 }, 'inOut'], [38, { r: -90 }]] },
  ],
  // The loop goes round: half a turn brings it back to itself
  repeat: [
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M7 22V19C7 15.7 9.7 13 13 13H38', w: 3.6 }, { type: 'curve', d: 'M41 26V29C41 32.3 38.3 35 35 35H10', w: 3.6 }], glass: { solid: true }, HALF },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[32, 5.5], [39.5, 13], [32, 20.5]], w: 3.6 }, { type: 'line', pts: [[16, 27.5], [8.5, 35], [16, 42.5]], w: 3.6 }], glass: { parts: [{ type: 'poly', pts: [[29.5, 3.5], [42.5, 13], [29.5, 22.5], [33.5, 13]], round: 2.4 }, { type: 'poly', pts: [[18.5, 25.5], [5.5, 35], [18.5, 44.5], [14.5, 35]], round: 2.4 }] }, HALF },
  ],
  // Two tracks cross over: one runs through, the other follows across it
  shuffle: [
    { role: 'main', type: 'curve', d: 'M6 35H12.5C15.6 35 18.4 33.4 20 30.7L28 17.3C29.6 14.6 32.4 13 35.5 13H40', w: 3.6, glass: { solid: true }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[34, 6], [41, 13], [34, 20]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[31.5, 3.5], [44, 13], [31.5, 22.5], [35.5, 13]], round: 2.4 }] }, k: land(16) },
    { role: 'main', type: 'curve', d: 'M6 13H12.5C15.6 13 18.4 14.6 20 17.3L20.8 18.6', w: 3.6, glass: { solid: true }, k: drawOn(8, 6) },
    { role: 'main', type: 'curve', d: 'M27.2 29.4L28 30.7C29.6 33.4 32.4 35 35.5 35H40', w: 3.6, glass: { solid: true }, k: drawOn(14, 8) },
    { role: 'main', overlap: true, type: 'line', pts: [[34, 28], [41, 35], [34, 42]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[31.5, 25.5], [44, 35], [31.5, 44.5], [35.5, 35]], round: 2.4 }] }, k: land(22) },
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
    { role: 'main', overlap: true, type: 'line', pts: [[9.5, 21], [9.5, 11], [19.5, 11]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[7, 24], [7, 8.5], [22.5, 8.5]], round: 2.4 }] }, k: land(16) },
    { role: 'main', overlap: true, type: 'line', pts: [[28.5, 11], [38.5, 11], [38.5, 21]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[25.5, 8.5], [41, 8.5], [41, 24]], round: 2.4 }] }, k: land(18) },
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
    { role: 'main', overlap: true, type: 'poly', pts: [[8, 10.5], [32.5, 10.5], [40, 18], [32.5, 25.5], [8, 25.5]], round: 3, SWING },
    { role: 'accent', type: 'line', pts: [[14, 18], [29, 18]], w: 2.6, SWING },
  ],
'''.replace('TURNBACK', TURNBACK).replace('TURN', TURN).replace('HALF', HALF).replace('SWING', SWING)

B, G = "'#2160ff'", "'#6b6f80'"
COLORS = (
    f"  'arrow-up-right': {B}, 'arrow-up-left': {B}, 'arrow-down-right': {B}, 'arrow-down-left': {B}, 'chevrons-right': {B}, 'chevrons-left': {B}, 'chevrons-up': {B}, 'chevrons-down': {B}, 'chevrons-up-down': {G},\n"
    f"  'corner-down-right': {G}, 'corner-up-left': {G}, 'rotate-cw': '#0aa5b8', 'rotate-ccw': '#0aa5b8', repeat: '#8338ec', shuffle: '#8338ec', maximize: '#0aa5b8', minimize: '#0aa5b8', 'arrow-to-top': {B}, 'arrow-to-bottom': {B},\n"
    f"  merge: '#14c36a', split: '#ff8a00', 'turn-right': {B}, 'turn-left': {B}, enter: {G}, signpost: '#12a150',\n"
)

USES = """  'arrow-up-right': 'open in a new place, an increase, go up and right',
  'arrow-up-left': 'go back up, a diagonal move up and left',
  'arrow-down-right': 'a decrease, a diagonal move down and right',
  'arrow-down-left': 'incoming, received, a diagonal move down and left',
  'chevrons-right': 'skip to the end, last page, expand a sidebar',
  'chevrons-left': 'skip to the start, first page, collapse a sidebar',
  'chevrons-up': 'jump to the top, expand everything, raise priority',
  'chevrons-down': 'jump to the bottom, show more, lower priority',
  'chevrons-up-down': 'a select, a combobox, sort a column, change the value',
  'corner-down-right': 'a sub-item, a nested reply, continue on the next line',
  'corner-up-left': 'reply to a comment, go back up a level',
  'rotate-cw': 'rotate right, turn clockwise, redo a turn',
  'rotate-ccw': 'rotate left, turn anticlockwise',
  repeat: 'repeat, loop, recurring, do it again',
  shuffle: 'shuffle, randomise the order, mix',
  maximize: 'maximise a window, enter full screen, fit to screen',
  minimize: 'minimise a window, leave full screen, shrink',
  'arrow-to-top': 'back to top, move to the top, upload to the top of a list',
  'arrow-to-bottom': 'go to the bottom, move to the end, the latest message',
  merge: 'merge, combine two things into one, join',
  split: 'split, branch into two, divide, an A/B test',
  'turn-right': 'turn right, directions, a redirect',
  'turn-left': 'turn left, directions',
  enter: 'the Enter key, submit, a new line, confirm with the keyboard',
  signpost: 'directions, a guide, where to go next, wayfinding',
"""

SCORES = """  // ---------- arrows and navigation, second set ----------
  // each arrow leaves the way it points
  'arrow-up-right': [h('arrow-up-right', 6, 0.9, [-0.3, 0.8])],
  'arrow-up-left': [h('arrow-up-left', 6, 0.9, [0.3, -0.8])],
  'arrow-down-right': [h('arrow-down-right', 6, 0.9, [-0.3, 0.8])],
  'arrow-down-left': [h('arrow-down-left', 6, 0.9, [0.3, -0.8])],
  // the front chevron, then the one behind it
  'chevrons-right': [h('chevrons-right', 5, 0.9, 0.4), h('chevrons-right', 8, 0.6, 0.1, 0.9)],
  'chevrons-left': [h('chevrons-left', 5, 0.9, -0.4), h('chevrons-left', 8, 0.6, -0.1, 0.9)],
  'chevrons-up': [h('chevrons-up', 5, 0.9, 0, 1.1), h('chevrons-up', 8, 0.6)],
  'chevrons-down': [h('chevrons-down', 5, 0.9), h('chevrons-down', 8, 0.6, 0, 0.9)],
  // the two spring apart
  'chevrons-up-down': [h('chevrons-up-down', 6, 0.9)],
  // the line is drawn, and its head lands
  'corner-down-right': [h('corner-down-right', 5, 0.9, [-0.5, 0.5]), h('tick', 24, 0.45, 0.5)],
  'corner-up-left': [h('corner-up-left', 5, 0.9, [0.5, -0.5]), h('tick', 24, 0.45, -0.5)],
  // the ring is twisted
  'rotate-cw': [h('rotate-cw', 6, 0.9, [-0.3, 0.3])],
  'rotate-ccw': [h('rotate-ccw', 6, 0.9, [0.3, -0.3])],
  // the loop reverses
  repeat: [h('repeat', 8, 0.9)],
  // the cards riffle as the tracks cross
  shuffle: [h('shuffle', 5, 0.9, [-0.5, 0.5])],
  // the corners stretch out, and squash in
  maximize: [h('maximize', 6, 0.9)],
  minimize: [h('minimize', 6, 0.9)],
  // the arrow knocks against its bar
  'arrow-to-top': [h('rise', 6, 0.4, 0, 1.2), h('arrow-to-top', 13, 0.95)],
  'arrow-to-bottom': [h('rise', 6, 0.4, 0, 0.8), h('arrow-to-bottom', 13, 0.95)],
  // two ways zip into one
  merge: [h('merge', 5, 0.9, [-0.4, 0]), h('tick', 22, 0.45)],
  // one way snaps into two
  split: [h('split', 9, 0.95), h('tick', 24, 0.4, -0.5), h('tick', 26, 0.4, 0.5, 1.1)],
  // round the bend
  'turn-right': [h('turn-right', 5, 0.9, [-0.4, 0.6]), h('tick', 24, 0.45, 0.6)],
  'turn-left': [h('turn-left', 5, 0.9, [0.4, -0.6]), h('tick', 24, 0.45, -0.6)],
  // the key goes down
  enter: [h('enter', 6, 0.95)],
  // the sign swings on its post
  signpost: [h('signpost', 8, 0.9)],
"""

add('b12', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
