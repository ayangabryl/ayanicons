"""Batch 15: text and editing."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('bold', 'A thick felt marker pressed hard and dragged a short way across paper.', 'One single short heavy squeaky stroke, about a fifth of a second.', 0.22),
    ('italic', 'A wooden pencil tipping over and tapping against the rim of a drinking glass.', "One single short light 'tik', a tenth of a second.", 0.12),
    ('underline', 'A ballpoint pen underlining a word on paper with one firm stroke.', 'One single short even scratch, about a fifth of a second.', 0.2),
    ('strikethrough', 'A pen crossing out a word with one fast stroke.', 'One single short sharp scratch, about a sixth of a second.', 0.18),
    ('heading', 'A wooden letterpress type block pressed down onto paper.', "One single short soft 'thunk', a tenth of a second.", 0.14),
    ('paragraph', 'The carriage return lever of a manual typewriter pushed across.', 'One single short ratchety zip, about a quarter of a second.', 0.26),
    ('align-center', 'A stack of paper tapped once on a desk to square its edges.', 'One single short papery knock, less than a tenth of a second.', 0.1),
    ('align-right', 'One typebar of a manual typewriter striking the paper.', 'One single short sharp clack, less than a tenth of a second.', 0.1),
    ('align-justify', 'A flat steel ruler tapped once on a wooden desk.', "One single short flat 'tak', less than a tenth of a second.", 0.1),
    ('list-ordered', 'A hand-held numbering stamp pressed down once.', "One single short mechanical 'ka-chk', a tenth of a second.", 0.14),
    ('indent', 'The Tab key of a mechanical keyboard pressed.', "One single short firm 'tack', a tenth of a second.", 0.12),
    ('outdent', 'A typewriter carriage nudged back by one stop.', "One single short ratchet 'trrk', a tenth of a second.", 0.14),
    ('unlink', 'A thin metal chain link snapping apart.', "One single short bright metallic 'tink' and snap, a tenth of a second.", 0.14),
    ('font-size', 'A slide whistle pushed quickly upward.', 'One single short whistle rising in pitch, about a quarter of a second.', 0.26),
    ('text-color', 'A loaded paintbrush swiped once across thick paper.', 'One single short soft wet stroke, about a fifth of a second.', 0.22),
    ('superscript', 'A small steel spring flicked so that it jumps upward.', "One single short bright 'boing' rising in pitch, about a fifth of a second.", 0.22),
    ('subscript', 'A glass marble dropped into a ceramic cup.', "One single short 'plonk', a tenth of a second.", 0.14),
    ('line-height', 'A folded paper lantern pulled open.', 'One single short papery stretch and rustle, about a fifth of a second.', 0.22),
    ('spell-check', 'A red pencil drawing a quick wavy line under a word on paper.', 'One single short wavering scratch, about a quarter of a second.', 0.26),
    ('translate', 'Two wooden alphabet blocks knocked together.', 'One single short hollow wooden clack, a tenth of a second.', 0.12),
    ('font', 'A metal letterpress type block dropped into a metal composing stick.', 'One single short bright metallic click, a tenth of a second.', 0.12),
    ('letter-case', 'The Shift key of a heavy mechanical keyboard pressed and held down.', "One single short low 'thunk', a tenth of a second.", 0.14),
    ('clear-format', 'A dry cloth wiped once across a whiteboard.', 'One single short squeaky wipe, about a fifth of a second.', 0.22),
    ('divider', 'The blade of a paper trimmer drawn across a sheet of paper.', 'One single short crisp slice, about a fifth of a second.', 0.2),
    ('word-wrap', 'The small bell of a manual typewriter at the end of a line.', "One single short clear 'ding', about a fifth of a second, lightly damped.", 0.24),
]

HELPERS = '''
/** A stroke of a letter: in glass it is a rod of frosted glass along the same path. */
const pen = (pts: Pt[], k?: Key[], w = 3.6): Item => ({ role: 'main', type: 'line', pts, w, glass: { rod: w + 1.8 }, ...(k ? { k } : {}) });
/** A line of text that stretches out from the left margin to its full width. */
const justify = (i: number): Key[] => [[3 * i, {}, 'in'], [3 * i + 6, { s: [0.6, 1] }, 'out'], [3 * i + 16, { s: [1.04, 1] }, 'inOut'], [3 * i + 24, {}]];
'''

STAMP = "k: [[0, {}, 'in'], [6, { dy: -5 }, 'in'], [14, { dy: 1.5, s: [1.05, 0.94] }, 'out'], [22, {}]]"
TWO_UP = 'M31 10C31.6 8 33.3 7 35 7C37.2 7 39 8.6 39 10.6C39 12.2 38.2 13.3 36.8 14.5L31 19.5H39.5'
TWO_DOWN = 'M31 31C31.6 29 33.3 28 35 28C37.2 28 39 29.6 39 31.6C39 33.2 38.2 34.3 36.8 35.5L31 40.5H39.5'

ICONS = '''
  // ---------- text and editing ----------
  // A heavy B, written in one stroke, that swells as it lands
  bold: [
    { role: 'main', type: 'curve', d: 'M13 24H25.5C29.6 24 33 20.4 33 16S29.6 8 25.5 8H13V40H27.5C31.6 40 35 36.4 35 32S31.6 24 27.5 24', w: 4.8, glass: { rod: 6.6 }, k: [[0, { d: 1 }, 'linear'], [3, { d: 0, o: 0 }], [4, { d: 0, o: 0 }, 'linear'], [5, { d: 0.04 }, 'out'], [20, { d: 1 }, 'out'], [26, { s: 1.08 }, 'inOut'], [34, {}]] },
  ],
  // An I that stands upright, then leans over into italics
  italic: [
    pen([[20, 8], [35, 8]], [[0, {}, 'in'], [8, { dx: -4 }, 'out'], [20, { dx: 1.5 }, 'inOut'], [30, {}]]),
    pen([[13, 40], [28, 40]], [[0, {}, 'in'], [8, { dx: 4 }, 'out'], [20, { dx: -1.5 }, 'inOut'], [30, {}]]),
    { ...pen([[27.5, 8], [20.5, 40]]), overlap: true, pivot: [24, 24], k: [[0, {}, 'in'], [8, { r: -12.3 }, 'out'], [20, { r: 4 }, 'inOut'], [30, {}]] },
  ],
  // A U, and the line drawn under it
  underline: [
    { role: 'main', type: 'curve', d: 'M14 7V20C14 25.5 18.5 30 24 30S34 25.5 34 20V7', w: 3.6, glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dy: -2 }, 'out'], [14, { dy: 1 }, 'inOut'], [22, {}]] },
    pen([[10, 40], [38, 40]], drawOn(8, 12)),
  ],
  // An S, struck through
  strikethrough: [
    { role: 'main', type: 'curve', d: 'M32 14C31 10.4 28 8 24 8C19.6 8 16 10.7 16 14.8C16 17 17 18.7 19 20', w: 3.6, glass: { rod: 5.4 }, pivot: [24, 24], k: muffled },
    { role: 'main', type: 'curve', d: 'M29 28C31 29.3 32 31 32 33.2C32 37.3 28.4 40 24 40C20 40 17 37.6 16 34', w: 3.6, glass: { rod: 5.4 }, pivot: [24, 24], k: muffled },
    { role: 'main', type: 'line', pts: [[8, 24], [40, 24]], w: 3.6, glass: { solid: true }, k: drawOn(6, 12) },
  ],
  // An H stamped onto the page
  heading: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[12, 8], [12, 40]], w: 3.8 }, { type: 'line', pts: [[36, 8], [36, 40]], w: 3.8 }, { type: 'line', pts: [[12, 24], [36, 24]], w: 3.8 }], glass: { rod: 5.8 }, pivot: [24, 40], STAMP },
  ],
  // The paragraph mark: its bowl, then its two stems
  paragraph: [
    { role: 'main', type: 'curve', d: 'M35 8H20C15 8 11 12 11 17S15 26 20 26H23.5', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 12) },
    { ...pen([[23.5, 8], [23.5, 40]], drawOn(12, 8)), overlap: true },
    { ...pen([[31.5, 8], [31.5, 40]], drawOn(16, 8)), overlap: true },
  ],
  // Lines of text that open out from the middle
  'align-center': [pen([[7, 10], [41, 10]], slideIn(0)), pen([[14, 19.3], [34, 19.3]], slideIn(1)), pen([[10, 28.7], [38, 28.7]], slideIn(2)), pen([[17, 38], [31, 38]], slideIn(3))],
  // ...that push up against the right
  'align-right': [pen([[7, 10], [41, 10]], aim(alignIn(0), 180)), pen([[20, 19.3], [41, 19.3]], aim(alignIn(1), 180)), pen([[12, 28.7], [41, 28.7]], aim(alignIn(2), 180)), pen([[26, 38], [41, 38]], aim(alignIn(3), 180))],
  // ...and that stretch out to fill both margins
  'align-justify': [10, 19.3, 28.7, 38].map((y, i): Item => ({ ...pen([[7, y], [41, y]], justify(i)), pivot: [7, y] })),
  // A numbered list: each number is stamped, then its line is written
  'list-ordered': [
    { role: 'main', type: 'line', pts: [[7.5, 10], [10, 8.5], [10, 15.5]], w: 2.6, glass: { solid: true }, k: dayPop(2) },
    pen([[19, 12], [41, 12]], drawOn(5, 10)),
    { role: 'main', type: 'curve', d: 'M7 22C7.4 20.9 8.4 20.3 9.5 20.3C10.9 20.3 12 21.3 12 22.6C12 23.6 11.5 24.3 10.6 25.1L7 28H12.3', w: 2.6, glass: { solid: true }, k: dayPop(7) },
    pen([[19, 24], [41, 24]], drawOn(10, 10)),
    { role: 'main', type: 'curve', d: 'M7 33.5C7.5 32.6 8.4 32.2 9.4 32.2C10.8 32.2 11.9 33.1 11.9 34.2C11.9 35.3 11 36 9.6 36C11.2 36 12.2 36.8 12.2 38C12.2 39.2 11 40 9.5 40C8.4 40 7.4 39.6 6.9 38.7', w: 2.6, glass: { solid: true }, k: dayPop(12) },
    pen([[19, 36], [41, 36]], drawOn(15, 10)),
  ],
  // The chevron pushes the lines in from the margin
  indent: [
    pen([[7, 9], [41, 9]]),
    pen([[7, 39], [41, 39]]),
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[22, 19], [41, 19]], w: 3.6 }, { type: 'line', pts: [[22, 29], [41, 29]], w: 3.6 }], glass: { rod: 5.4 }, k: [[4, {}, 'in'], [10, { dx: -4 }, 'out'], [20, { dx: 1.5 }, 'inOut'], [28, {}]] },
    pen([[8, 18], [14, 24], [8, 30]], [[0, {}, 'in'], [6, { dx: -2.5 }, 'out'], [14, { dx: 3.5 }, 'inOut'], [24, {}]]),
  ],
  // ...and pulls them back out to it
  outdent: [
    pen([[7, 9], [41, 9]]),
    pen([[7, 39], [41, 39]]),
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[22, 19], [41, 19]], w: 3.6 }, { type: 'line', pts: [[22, 29], [41, 29]], w: 3.6 }], glass: { rod: 5.4 }, k: [[4, {}, 'in'], [10, { dx: 4 }, 'out'], [20, { dx: -1.5 }, 'inOut'], [28, {}]] },
    pen([[14, 18], [8, 24], [14, 30]], [[0, {}, 'in'], [6, { dx: 2.5 }, 'out'], [14, { dx: -3.5 }, 'inOut'], [24, {}]]),
  ],
  // A link broken in two: the halves spring apart
  unlink: [
    { role: 'main', type: 'curve', d: 'M17.5 15.5H12.5C7.8 15.5 4 19.3 4 24S7.8 32.5 12.5 32.5H17.5', w: 3.8, rot: -45, pivot: [24, 24], glass: { rod: 5.6 }, k: linkPull(1) },
    { role: 'main', type: 'curve', d: 'M30.5 15.5H35.5C40.2 15.5 44 19.3 44 24S40.2 32.5 35.5 32.5H30.5', w: 3.8, rot: -45, pivot: [24, 24], glass: { rod: 5.6 }, k: linkPull(-1) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 8.5], [24, 13]], w: 3.2 }, { type: 'line', pts: [[24, 35], [24, 39.5]], w: 3.2 }], rot: -45, pivot: [24, 24], glass: { solid: true }, k: [[0, {}, 'linear'], [3, { s: 0.3, o: 0 }], [6, { s: 0.3, o: 0 }, 'out'], [14, { s: 1.2 }, 'inOut'], [24, {}]] },
  ],
  // A small A and a large one: the small one grows towards the large one's size
  'font-size': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[4.5, 39.5], [10, 22.5], [15.5, 39.5]], w: 3.4 }, { type: 'line', pts: [[6.5, 33.5], [13.5, 33.5]], w: 3.4 }], glass: { rod: 5 }, pivot: [10, 39.5], k: [[0, {}, 'in'], [6, { s: 0.9 }, 'out'], [18, { s: 1.28, dx: 1 }, 'inOut'], [28, { s: 1.28, dx: 1 }, 'inOut'], [38, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 39.5], [29.5, 9], [39, 39.5]], w: 3.6 }, { type: 'line', pts: [[23.3, 29.5], [35.7, 29.5]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [29.5, 39.5], k: [[0, {}, 'in'], [6, { s: 1.03 }, 'out'], [18, { s: 0.84, dx: 2.5 }, 'inOut'], [28, { s: 0.84, dx: 2.5 }, 'inOut'], [38, {}]] },
  ],
  // An A, and its colour brushed in underneath
  'text-color': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[13, 31], [24, 6.5], [35, 31]], w: 3.6 }, { type: 'line', pts: [[17.3, 22.5], [30.7, 22.5]], w: 3.6 }], glass: { rod: 5.4 }, k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [14, { dy: -3 }, 'inOut'], [24, {}]] },
    { role: 'main', solid: true, type: 'rect', x: 8, y: 36.5, w: 32, h: 6, r: 3, glass: { solid: true }, pivot: [8, 39.5], k: [[0, {}, 'in'], [8, { s: [0.08, 1] }, 'out'], [22, { s: [1.04, 1] }, 'inOut'], [30, {}]] },
  ],
  // The small 2 hops up to its place above the line
  superscript: [
    pen([[8, 20], [26, 40]]), { ...pen([[26, 20], [8, 40]]), overlap: true },
    { role: 'main', type: 'curve', d: 'TWO_UP', w: 3, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dy: 10, dx: -3, s: 1.25 }, 'out'], [18, { dy: -1.5 }, 'inOut'], [26, {}]] },
  ],
  // ...and drops to its place below it
  subscript: [
    pen([[8, 8], [26, 28]]), { ...pen([[26, 8], [8, 28]]), overlap: true },
    { role: 'main', type: 'curve', d: 'TWO_DOWN', w: 3, glass: { solid: true }, k: [[0, {}, 'in'], [6, { dy: -10, dx: -3, s: 1.25 }, 'in'], [16, { dy: 1.5, s: [1.08, 0.9] }, 'out'], [24, {}]] },
  ],
  // The lines draw apart and the arrow beside them stretches
  'line-height': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[10, 9], [10, 39]], w: 3.6 }, { type: 'line', pts: [[5, 14], [10, 8.5], [15, 14]], w: 3.6 }, { type: 'line', pts: [[5, 34], [10, 39.5], [15, 34]], w: 3.6 }], glass: { rod: 5.2 }, cx: 10, cy: 24, k: [[0, {}, 'in'], [6, { s: [1, 0.88] }, 'out'], [16, { s: [1, 1.08] }, 'inOut'], [26, { s: [1, 0.98] }, 'inOut'], [34, {}]] },
    pen([[22, 12], [41, 12]], apart(0, -2.5)), pen([[22, 24], [41, 24]]), pen([[22, 36], [41, 36]], apart(0, 2.5)),
  ],
  // A word is underlined with a squiggle, checked, and passed
  'spell-check': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[7, 27], [15.5, 7], [24, 27]], w: 3.6 }, { type: 'line', pts: [[10.4, 19.5], [20.6, 19.5]], w: 3.6 }], glass: { rod: 5.4 } },
    { role: 'main', type: 'curve', d: 'M7 37.5C9.3 34.5 12.2 34.5 14.5 37.5S19.7 40.5 22 37.5S27.2 34.5 29.5 37.5S34.7 40.5 37 37.5', w: 3.2, glass: { solid: true }, k: drawOn(4, 12) },
    pen([[28, 19], [32.5, 23.5], [41, 12.5]], drawOn(14, 10)),
  ],
  // One language gives way to another
  translate: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[6, 12], [26, 12]], w: 3.4 }, { type: 'line', pts: [[16, 6.5], [16, 12]], w: 3.4 }, { type: 'curve', d: 'M22 12C20.5 19 15 25.5 7 28.5', w: 3.4 }, { type: 'curve', d: 'M10.5 17.5C12.5 21.5 17 26 22.5 28.5', w: 3.4 }], glass: { rod: 5 }, k: [[0, {}, 'in'], [8, { dx: 3, dy: 3, o: 0.25 }, 'inOut'], [20, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 41.5], [32, 21.5], [40, 41.5]], w: 3.4 }, { type: 'line', pts: [[27, 34.5], [37, 34.5]], w: 3.4 }], glass: { solid: true }, k: [[8, {}, 'in'], [16, { dx: -2.5, dy: -2.5, s: 1.1 }, 'out'], [28, {}]] },
  ],
  // A capital and a small letter, set one after the other
  font: [
    pen([[5, 38], [14.5, 10], [24, 38]], drawOn(4, 10)), pen([[8.5, 29], [20.5, 29]], drawOn(10, 4)),
    { role: 'main', type: 'curve', d: circleD(34.5, 31.5, 6.5), w: 3.6, glass: { rod: 5.4 }, k: drawOn(14, 10) },
    { ...pen([[41, 24], [41, 38.5]], drawOn(20, 5)), overlap: true },
  ],
  // The capital sinks as the small letter rises: the case is changed
  'letter-case': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[5.5, 10], [24.5, 10]], w: 3.6 }, { type: 'line', pts: [[15, 10], [15, 38.5]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [15, 38.5], k: [[0, {}, 'in'], [8, { s: [1, 0.7] }, 'out'], [20, { s: [1, 0.7] }, 'in'], [30, { s: [1, 1.04] }, 'out'], [36, {}]] },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M33 16.5V33C33 36 35 38.5 38 38.5H40.5', w: 3.6 }, { type: 'line', pts: [[28, 24], [39.5, 24]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [34, 38.5], k: [[0, {}, 'in'], [8, { s: [1, 1.26] }, 'out'], [20, { s: [1, 1.26] }, 'in'], [30, { s: [1, 0.97] }, 'out'], [36, {}]] },
  ],
  // The formatting is wiped off the letter
  'clear-format': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[11, 38.5], [24, 8], [37, 38.5]], w: 3.6 }, { type: 'line', pts: [[15.7, 27.5], [32.3, 27.5]], w: 3.6 }], glass: { rod: 5.4 }, pivot: [24, 24], k: muffled },
    slash([[6.5, 7.5], [41.5, 40.5]], 8),
  ],
  // A rule is drawn between two blocks, and they move apart to make room
  divider: [
    { role: 'tint', type: 'rect', x: 10, y: 6, w: 28, h: 10, r: 4, k: apart(0, -2) },
    { role: 'tint', type: 'rect', x: 10, y: 32, w: 28, h: 10, r: 4, k: apart(0, 2) },
    pen([[5, 24], [43, 24]], drawOn(4, 12)),
  ],
  // The line runs to the margin, turns, and comes back along the next one
  'word-wrap': [
    pen([[6, 10], [42, 10]]),
    { role: 'main', type: 'curve', d: 'M6 23.5H35.5C39.2 23.5 42 26.5 42 30.2S39.2 37 35.5 37H25', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 16) },
    { role: 'main', overlap: true, type: 'line', pts: [[30, 31.5], [24.5, 37], [30, 42.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[32, 29], [20.5, 37], [32, 45]], round: 2.2 }] }, k: land(18) },
    pen([[6, 37], [14.5, 37]], drawOn(24, 6)),
  ],
'''.replace('STAMP', STAMP).replace('TWO_UP', TWO_UP).replace('TWO_DOWN', TWO_DOWN)

I, B, T, R, P = "'#5a5cf0'", "'#2160ff'", "'#0aa5b8'", "'#ff4f5e'", "'#8338ec'"
COLORS = (
    f"  bold: {I}, italic: {I}, underline: {B}, strikethrough: {R}, heading: {I}, paragraph: {P}, 'align-center': {T}, 'align-right': {T}, 'align-justify': {T}, 'list-ordered': {B},\n"
    f"  indent: {T}, outdent: {T}, unlink: {R}, 'font-size': {P}, 'text-color': '#ec4592', superscript: {I}, subscript: {I}, 'line-height': {T}, 'spell-check': '#14c36a', translate: {B},\n"
    f"  font: {P}, 'letter-case': {P}, 'clear-format': {R}, divider: {T}, 'word-wrap': {B},\n"
)

USES = """  bold: 'bold text, strong emphasis',
  italic: 'italic text, emphasis',
  underline: 'underlined text',
  strikethrough: 'struck-through text, deleted text, done items',
  heading: 'a heading, a title, a section name',
  paragraph: 'a paragraph, body text, show formatting marks',
  'align-center': 'centre text, centred alignment',
  'align-right': 'align text to the right',
  'align-justify': 'justify text, full-width lines',
  'list-ordered': 'a numbered list, ordered steps',
  indent: 'indent, increase the indent, nest an item',
  outdent: 'outdent, decrease the indent, un-nest an item',
  unlink: 'remove a link, a broken link, disconnect',
  'font-size': 'text size, make text larger or smaller',
  'text-color': 'text colour, font colour',
  superscript: 'superscript, a power, a footnote mark',
  subscript: 'subscript, a chemical formula',
  'line-height': 'line height, line spacing, leading',
  'spell-check': 'spelling, grammar check, proofread',
  translate: 'translate, language, localisation',
  font: 'font, typeface, typography',
  'letter-case': 'change case, capitals and small letters, text style',
  'clear-format': 'clear formatting, plain text, remove styles',
  divider: 'a divider, a horizontal rule, separate sections',
  'word-wrap': 'word wrap, wrap long lines, a soft return',
"""

SCORES = """  // ---------- text and editing ----------
  // the heavy stroke
  bold: [h('bold', 5, 0.95, [-0.3, 0.3])],
  // the letter tips over
  italic: [h('italic', 20, 0.95, 0.2)],
  // the line under it
  underline: [h('underline', 9, 0.9, [-0.5, 0.5])],
  // crossed out
  strikethrough: [h('strikethrough', 7, 0.9, [-0.5, 0.5])],
  // stamped
  heading: [h('heading', 14, 0.95)],
  // the carriage returns
  paragraph: [h('paragraph', 5, 0.9, [0.5, -0.5]), h('tick', 17, 0.4, 0.3)],
  // each line is squared up
  'align-center': [h('align-center', 7, 0.7, 0, 0.9), h('align-center', 10, 0.75), h('align-center', 13, 0.8, 0, 1.1), h('align-center', 16, 0.9, 0, 1.2)],
  // each line strikes the right margin
  'align-right': [h('align-right', 6, 0.7, 0.6, 0.9), h('align-right', 9, 0.75, 0.6), h('align-right', 12, 0.8, 0.6, 1.1), h('align-right', 15, 0.9, 0.6, 1.2)],
  'align-justify': [h('align-justify', 6, 0.7, -0.5, 0.9), h('align-justify', 9, 0.75, -0.2), h('align-justify', 12, 0.8, 0.2, 1.1), h('align-justify', 15, 0.9, 0.5, 1.2)],
  // one, two, three
  'list-ordered': [h('list-ordered', 7, 0.8, -0.5, 0.92), h('list-ordered', 12, 0.85, -0.5), h('list-ordered', 17, 0.9, -0.5, 1.08)],
  // the tab key
  indent: [h('indent', 6, 0.95, -0.4)],
  outdent: [h('outdent', 6, 0.95, -0.4)],
  // the link snaps
  unlink: [h('unlink', 6, 0.95)],
  // up it goes
  'font-size': [h('font-size', 6, 0.9, [-0.5, 0])],
  // the colour is brushed in
  'text-color': [h('text-color', 8, 0.9, [-0.5, 0.5])],
  // the 2 springs up
  superscript: [h('superscript', 6, 0.9, 0.5)],
  // the 2 drops in
  subscript: [h('subscript', 16, 0.95, 0.5)],
  // the lines open out
  'line-height': [h('line-height', 6, 0.9)],
  // the squiggle, then the tick
  'spell-check': [h('spell-check', 5, 0.9, [-0.5, 0.4]), h('tick', 24, 0.45, 0.5)],
  // one block for the other
  translate: [h('translate', 8, 0.9, -0.3), h('translate', 16, 0.7, 0.3, 1.15)],
  // two pieces of type
  font: [h('font', 5, 0.9, -0.3), h('font', 15, 0.8, 0.4, 1.15)],
  // shift goes down
  'letter-case': [h('letter-case', 8, 0.95)],
  // wiped
  'clear-format': [h('clear-format', 9, 0.9, [-0.5, 0.5])],
  // sliced across
  divider: [h('divider', 5, 0.9, [-0.6, 0.6])],
  // the bell at the end of the line
  'word-wrap': [h('tick', 5, 0.3, -0.4), h('word-wrap', 26, 0.9, 0.3)],
"""

add('b15', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
