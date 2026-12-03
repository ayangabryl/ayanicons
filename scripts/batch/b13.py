"""Batch 13: actions."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('add', 'A small round magnet snapping onto a steel fridge door.', 'One single short bright click-thunk, a tenth of a second, tight and metallic.', 0.14),
    ('remove', 'A small cork pulled out of a tiny glass bottle.', "One single short soft hollow 'thup', a tenth of a second.", 0.14),
    ('tick', 'A felt-tip pen making one tick mark on a sheet of paper.', 'One single quick stroke in two parts, a short scratch down and a longer flick up, about a fifth of a second.', 0.22),
    ('plus-square', 'A wooden toy block dropped into a small wooden box.', 'One single short hollow woody knock, a tenth of a second.', 0.16),
    ('check-double', 'A ballpoint pen making one small tick on a paper form.', 'One single very short light scratch-flick, a tenth of a second.', 0.12),
    ('select-all', 'The button on top of a retractable ballpoint pen clicked once.', 'One single very short crisp plastic click, less than a tenth of a second.', 0.08),
    ('grip', 'A rubber-coated tool handle gripped tightly in a fist.', 'One single short soft rubbery squeeze with a faint creak, about a fifth of a second.', 0.22),
    ('duplicate', 'One sheet of thick paper peeled off a stack and laid down beside it.', 'One short papery slide followed at once by a soft pat, about a quarter of a second in all.', 0.28),
    ('paste', 'A sheet of paper slapped flat onto a hardboard clipboard.', 'One single short papery slap, a tenth of a second, flat and dry.', 0.16),
    ('highlighter', 'A fat fluorescent highlighter pen dragged across a printed page.', 'One single soft squeaky felt stroke, about a third of a second, even and smooth.', 0.34),
    ('export', 'A sheet of paper pulled quickly out of a printer tray.', 'One single short papery zip, about a fifth of a second, sliding away.', 0.22),
    ('import', 'A sheet of paper slid down into a cardboard folder.', 'One short soft papery slide that ends in a light tap as it reaches the bottom, about a quarter of a second.', 0.26),
    ('star-half', 'A small brass bell, half muffled by a fingertip, tapped with a pencil.', "One single short dulled 'tink', a fifth of a second, bright at first and cut short.", 0.2),
    ('star-off', 'A small cymbal gripped tight in a hand and tapped with a felt mallet.', "One single short choked 'tsk', a tenth of a second, with no ring after it.", 0.14),
    ('bookmarks', 'A silk ribbon bookmark flicked down between the pages of a thick book.', 'One single short soft cloth flick with a light papery tap, about a fifth of a second.', 0.2),
    ('pin-off', 'A push pin pulled out of a cork notice board.', 'One single short dry squeaky pop, a tenth of a second.', 0.14),
    ('pointer', 'A fingertip pressing a soft rubber button on a television remote control.', 'One single short soft dull click, a tenth of a second.', 0.12),
    ('tap', 'A fingertip tapping once on the glass screen of a phone.', 'One single very short soft dull tap, less than a tenth of a second.', 0.1),
    ('swipe', 'A dry fingertip swiping quickly across the glass screen of a phone.', "One single short soft 'fssp', about a fifth of a second.", 0.22),
    ('pinch', 'Two fingertips sliding together across a glass screen.', 'One single short soft squeaky rub, about a fifth of a second, falling slightly in pitch.', 0.22),
    ('long-press', 'A soft electronic charging tone heard while a button is held down.', 'One single smooth hum that rises steadily in pitch for about four tenths of a second, then stops cleanly.', 0.42),
    ('resize', 'A wooden extending dining table pulled open.', 'One short smooth wooden slide with two soft ratchet clicks, about a third of a second.', 0.32),
    ('flip-horizontal', 'A stiff sheet of card flipped over onto a table.', 'One single short papery flap, a fifth of a second, ending flat.', 0.2),
    ('flip-vertical', 'A pancake flipped in a frying pan and landing.', "One single short soft 'flop', a fifth of a second.", 0.2),
    ('restore', 'A crumpled ball of paper pulled back out of a wicker waste basket.', 'One single short crisp paper rustle, about a quarter of a second.', 0.26),
]

HELPERS = '''
/** A slash through an icon: drawn across it once the icon has reacted. */
const slash = (pts: Pt[], from: number): Item => ({ role: 'main', type: 'line', pts, w: 3.6, glass: { solid: true }, k: drawOn(from, 14) });
/** A five-point star and its two halves, for a rating that can be half full. */
const STAR5 = starPts(24, 25, 5, 18, 8.2);
const halfStar = (side: 1 | -1): Pt[] => ([[0, -13.5], [-3.6, -5], [-12.8, -4.2], [-5.85, 1.9], [-7.93, 10.92], [0, 6.15]] as Pt[]).map(([x, y]) => [24 + side * -x, 25 + y] as Pt);
/** One dash of a selection frame, drawn in its turn round the frame. */
const dash = (pts: Pt[], t: number): Item => ({ role: 'main', type: 'line', pts, w: 3.2, glass: { rod: 4.6 }, k: drawOn(t, 4) });
/** A fingertip on a screen: a dot that presses in and comes back. */
const TOUCH: Key[] = [[0, {}, 'in'], [6, { s: 0.78 }, 'out'], [16, { s: 1.08 }, 'inOut'], [24, {}]];
'''

QUARTER = "cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -15, s: 0.85 }, 'out'], [26, { r: 100, s: 1.05 }, 'inOut'], [36, { r: 90 }]]"
STARTURN = "pivot: [24, 25], k: [[0, {}, 'in'], [8, { r: -12, s: 0.88 }, 'out'], [30, { r: 84, s: 1.08 }, 'inOut'], [40, { r: 72 }]]"
PULL = "rot: 25, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'inOut'], [26, { dy: 0.5 }, 'inOut'], [32, {}]]"
POPOUT = "k: [[0, {}, 'in'], [8, { dx: -9, dy: -9, s: 0.96 }, 'out'], [22, { dx: 1, dy: 1 }, 'inOut'], [30, {}]]"
CLICK = "pivot: [22, 6], k: [[0, {}, 'in'], [8, { dy: -2.5 }, 'out'], [14, { dy: 1.5, s: 0.95 }, 'in'], [22, { dy: -0.5 }, 'out'], [30, {}]]"

ICONS = '''
  // ---------- actions, second set ----------
  // A bare plus: it turns a quarter and is itself again
  add: [
    { role: 'main', type: 'line', pts: [[8.5, 24], [39.5, 24]], w: 3.8, glass: { solid: true, parts: [{ type: 'line', pts: [[8.5, 24], [39.5, 24]], w: 5 }] }, QUARTER },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 8.5], [24, 39.5]], w: 3.8, glass: { parts: [{ type: 'poly', pts: [[21, 6], [27, 6], [27, 42], [21, 42]], round: 2.9 }] }, QUARTER },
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
    { role: 'main', type: 'rect', x: 17, y: 17, w: 25, h: 25, r: 6.5, POPOUT },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[29.5, 23.5], [29.5, 35.5]], w: 3 }, { type: 'line', pts: [[23.5, 29.5], [35.5, 29.5]], w: 3 }], POPOUT },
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
    { role: 'main', type: 'poly', pts: STAR5, round: 2.4, soft: 1.6, STARTURN },
    { role: 'accent', type: 'poly', pts: halfStar(1), round: 1.2, outline: [{ type: 'poly', pts: halfStar(-1), round: 1.2 }], glass: { parts: [{ type: 'poly', pts: halfStar(-1), round: 1.2 }] }, STARTURN },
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
    { role: 'main', overlap: true, type: 'line', pts: [[24, 27], [24, 43]], w: 3.6, PULL },
    { role: 'main', type: 'path', d: 'M17 5H31L29.5 17.5C33.5 19.5 36 23 36 27H12C12 23 14.5 19.5 18.5 17.5Z', PULL },
    slash([[7, 8], [41, 40]], 10),
  ],
  // The pointing hand presses down on what it points at
  pointer: [
    { role: 'main', type: 'path', d: 'M19 26V9C19 7.3 20.3 6 22 6S25 7.3 25 9V19.5C25 18.1 26.2 17 27.75 17S30.5 18.1 30.5 19.5V20.5C30.5 19.2 31.7 18.5 33.25 18.5S36 19.6 36 21V22.5C36 21.3 37.1 20.5 38.5 20.5S41 21.6 41 23V31C41 37.6 35.6 43 29 43H27.5C23.5 43 19.8 41 17.6 37.7L10.3 27.2C9.3 25.8 9.7 23.9 11.1 23C12.5 22.1 14.3 22.4 15.3 23.7L19 28.5Z', CLICK },
  ],
  // A fingertip touches the screen and a ripple runs out from it
  tap: [
    { role: 'main', duo: true, type: 'curve', d: circleD(24, 24, 16), w: 3.4, glass: { rod: 4.6 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [5, { s: 0.55, o: 0 }], [8, { s: 0.55, o: 0 }, 'out'], [22, { s: 1.1 }, 'inOut'], [30, {}]] },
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
    { role: 'main', duo: true, type: 'curve', d: circleD(24, 24, 16), w: 3.4, glass: { rod: 4.6 }, rot: -90, cx: 24, cy: 24, k: drawOn(6, 26) },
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
    { role: 'main', type: 'path', d: BIN, pivot: [24, 41.5], k: [[4, {}, 'in'], [10, { s: [1.04, 0.95] }, 'out'], [22, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 31], [24, 7]], w: 3.6 }, { type: 'line', pts: [[16, 14.5], [24, 6.5], [32, 14.5]], w: 3.6 }], glass: { solid: true, parts: [{ type: 'line', pts: [[24, 31], [24, 7]], w: 4.6 }, { type: 'line', pts: [[16, 14.5], [24, 6.5], [32, 14.5]], w: 4.6 }] }, k: [[0, {}, 'in'], [6, { dy: 6 }, 'in'], [16, { dy: -3 }, 'out'], [24, { dy: 0.5 }, 'inOut'], [30, {}]] },
  ],
'''.replace('QUARTER', QUARTER).replace('STARTURN', STARTURN).replace('PULL', PULL).replace('POPOUT', POPOUT).replace('CLICK', CLICK)

COLORS = (
    "  add: '#2160ff', remove: '#ff4f5e', tick: '#14c36a', 'plus-square': '#14c36a', 'check-double': '#2160ff', 'select-all': '#5a5cf0', grip: '#6b6f80', duplicate: '#0aa5b8', paste: '#0aa5b8', highlighter: '#f2b400',\n"
    "  export: '#8338ec', import: '#2160ff', 'star-half': '#ffb400', 'star-off': '#ffb400', bookmarks: '#f29a00', 'pin-off': '#ff4f5e', pointer: '#5a5cf0', tap: '#2160ff', swipe: '#2160ff', pinch: '#2160ff',\n"
    "  'long-press': '#2160ff', resize: '#0aa5b8', 'flip-horizontal': '#8338ec', 'flip-vertical': '#8338ec', restore: '#14c36a',\n"
)

USES = """  add: 'add, new, create, a bare plus without a circle',
  remove: 'remove, subtract, collapse a row, a bare minus without a circle',
  tick: 'done, selected, a bare tick without a circle, a checked menu item',
  'plus-square': 'add a block, a new item in a box, add to a collection',
  'check-double': 'read, delivered and seen, all done, mark all as read',
  'select-all': 'select all, a selection, a marquee',
  grip: 'a drag handle, reorder, grab to move',
  duplicate: 'duplicate, make a copy, clone',
  paste: 'paste, insert from the clipboard',
  highlighter: 'highlight text, mark, annotate',
  export: 'export, save out to a file, send data out',
  import: 'import, bring in a file, load data',
  'star-half': 'a half rating, 4.5 stars, a partial favourite',
  'star-off': 'unfavourite, remove a star, not starred',
  bookmarks: 'bookmarks, a reading list, saved items',
  'pin-off': 'unpin, remove from pinned',
  pointer: 'a clickable thing, a link cursor, press here, select',
  tap: 'tap, touch, a touch target, press',
  swipe: 'swipe, slide to act, a gesture',
  pinch: 'pinch to zoom, a two-finger gesture',
  'long-press': 'long press, press and hold, a hold gesture',
  resize: 'resize, scale, drag a corner',
  'flip-horizontal': 'flip horizontally, mirror left to right',
  'flip-vertical': 'flip vertically, mirror top to bottom',
  restore: 'restore from the bin, undelete, recover',
"""

SCORES = """  // ---------- actions, second set ----------
  // the plus swings round and snaps home
  add: [h('rise', 6, 0.35), h('add', 26, 0.95)],
  // the minus is pulled away
  remove: [h('remove', 8, 0.95)],
  // the tick is written
  tick: [h('tick', 5, 0.95, [-0.4, 0.4])],
  // the plus lands in its box
  'plus-square': [h('plus-square', 18, 0.95)],
  // one tick, then the second
  'check-double': [h('check-double', 5, 0.9, -0.3), h('check-double', 13, 0.9, 0.3, 1.15)],
  // the selection clicks its way round the frame, then takes what is inside
  'select-all': [h('select-all', 5, 0.6, -0.5, 0.9), h('select-all', 9, 0.7, 0.5, 1), h('select-all', 13, 0.8, 0.5, 1.1), h('select-all', 17, 0.9, -0.5, 1.2), h('pop', 22, 0.5)],
  // the handle is gripped, and set down
  grip: [h('grip', 6, 0.9), h('thud', 38, 0.45)],
  // the copy comes out
  duplicate: [h('duplicate', 8, 0.9, [-0.4, 0.3])],
  // it lands on the board
  paste: [h('paste', 16, 0.95)],
  // the marker runs along the line
  highlighter: [h('highlighter', 6, 0.9, [-0.5, 0.4])],
  // the page lets its arrow go
  export: [h('export', 6, 0.9, [0, 0.8])],
  // the arrow slides in
  import: [h('import', 6, 0.9, [-0.8, 0])],
  // the star turns, half bright
  'star-half': [h('star-half', 8, 0.9)],
  // the star is struck out
  'star-off': [h('star-off', 8, 0.9)],
  // the bookmark is flicked in and lands
  bookmarks: [h('bookmarks', 8, 0.9), h('bookmarks', 18, 0.5, 0, 0.85)],
  // the pin comes out
  'pin-off': [h('pin-off', 6, 0.95)],
  // the finger presses
  pointer: [h('pointer', 14, 0.95)],
  tap: [h('tap', 6, 0.95)],
  swipe: [h('swipe', 6, 0.9, [-0.7, 0.7])],
  pinch: [h('pinch', 6, 0.9)],
  // held, then let go
  'long-press': [h('long-press', 6, 0.9), h('tick', 32, 0.5)],
  // the frame is pulled out by its corner
  resize: [h('resize', 6, 0.9, [-0.3, 0.4])],
  // the shape goes over
  'flip-horizontal': [h('flip-horizontal', 10, 0.9, [-0.5, 0.5])],
  'flip-vertical': [h('flip-vertical', 10, 0.9)],
  // back out of the bin
  restore: [h('restore', 6, 0.9)],
"""

add('b13', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
