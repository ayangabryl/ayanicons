"""Batch 21: money and shopping."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('dollar', 'A large silver coin flicked into the air with a thumb.', "One single clear ringing 'ting', about a quarter of a second.", 0.28),
    ('euro', 'Two coins clinking together in the palm of a hand.', 'One single short bright metallic clink, a tenth of a second.', 0.14),
    ('pound', 'A heavy coin dropped onto a wooden bar counter.', 'One single short solid clunk with a brief ring, a sixth of a second.', 0.18),
    ('yen', 'A coin tossed into a wooden offering box.', 'One single short wooden rattle and knock, a fifth of a second.', 0.2),
    ('bitcoin', 'A coin collected in a retro video game.', "One single short bright synthetic 'bling' of two rising notes run together, a fifth of a second.", 0.22),
    ('piggy-bank', 'A coin dropped through the slot of a ceramic piggy bank.', 'One single short clink followed at once by a hollow ceramic rattle, a fifth of a second.', 0.22),
    ('safe', 'The combination dial of a steel safe turned.', 'One single short run of heavy precise clicks, about a quarter of a second.', 0.26),
    ('refund', 'Coins returned in the metal tray of a vending machine.', 'One single short clatter of two or three coins on metal, a fifth of a second.', 0.22),
    ('exchange', 'Two banknotes swapped between two hands.', 'One single short crisp papery flick, a sixth of a second.', 0.16),
    ('coupon', 'A paper coupon torn off along its perforated line.', 'One single short quick tearing zip, a sixth of a second.', 0.18),
    ('tags', 'Two cardboard price tags on strings knocking together.', 'One single short light card tap, a tenth of a second.', 0.1),
    ('discount', 'A price gun sticking a label onto a box.', "One single short plastic 'chk-chk', a tenth of a second.", 0.14),
    ('atm', 'A cash machine pushing out banknotes.', 'One single short mechanical whir with a flutter of notes, about a quarter of a second.', 0.28),
    ('basket', 'A wicker shopping basket creaking as it swings on its handle.', 'One single short dry wicker creak, a fifth of a second.', 0.22),
    ('box-open', 'The flaps of a cardboard box pulled open.', 'One single short hollow cardboard pop and scrape, a fifth of a second.', 0.2),
    ('boxes', 'A cardboard box set down on top of another one.', 'One single short hollow cardboard thump, a sixth of a second.', 0.16),
    ('warehouse', 'A metal roller shutter door rolled up.', 'One single short rattling metallic roll rising in pitch, about a quarter of a second.', 0.28),
    ('return-box', 'Packing tape pulled off its roll across a cardboard box.', 'One single short loud sticky rip, a fifth of a second.', 0.22),
    ('gift-card', 'A plastic gift card flicked with a fingernail.', "One single short stiff plastic 'tik', a tenth of a second.", 0.1),
    ('card-reader', 'A card payment terminal accepting a card.', "One single short clean high 'beep', a tenth of a second.", 0.12),
    ('cash-register', 'The drawer of an old cash register springing open.', "One single bright 'ka-ching' of a bell and a sliding drawer, about a third of a second.", 0.34),
    ('subscription', 'The mechanism of a wind-up music box turned one notch.', 'One single short soft ratchet click with a tiny chime, a sixth of a second.', 0.18),
    ('money-bag', 'A cloth bag full of coins dropped onto a table.', 'One single short heavy jingling thud, a fifth of a second.', 0.22),
    ('gavel', "A judge's wooden gavel struck on its block.", 'One single sharp loud wooden crack, a tenth of a second.', 0.14),
    ('deposit', 'A coin dropped into a metal collection tin.', 'One single short bright clink and a tinny rattle, a fifth of a second.', 0.2),
]

HELPERS = '''
/** A stroke of a currency sign that comes in from one side and strikes home. */
const strike = (t: number, dx: number, dy: number): Key[] => [[0, {}, 'linear'], [3, { dx, dy, o: 0 }], [t - 8, { dx, dy, o: 0 }, 'in'], [t, { dx: -dx * 0.12, dy: -dy * 0.12 }, 'out'], [t + 8, {}]];
/** A parcel: the box and the strip of tape on it. */
const parcel = (k: Key[]): Item[] => [
  { role: 'main', type: 'rect', x: 6, y: 9, w: 36, h: 33, r: 5.5, pivot: [24, 42], k },
  { role: 'accent', type: 'line', pts: [[24, 12.5], [24, 18]], w: 3, pivot: [24, 42], k },
];
'''

BADGE = "cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -10, s: 0.9 }, 'out'], [24, { r: 40, s: 1.06 }, 'inOut'], [34, { r: 36 }]]"
HALF = "cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { r: -14 }, 'out'], [30, { r: 190 }, 'inOut'], [40, { r: 180 }]]"
BACK = "cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [24, { r: -40 }, 'inOut'], [36, {}]]"
STRIKE = "pivot: [38, 36.5], k: [[0, {}, 'in'], [8, { r: 22 }, 'in'], [14, { r: -6 }, 'out'], [20, { r: 2 }, 'inOut'], [28, {}]]"
RING = 'M9.5 15.5C12.5 10.2 18 7 24 7C33.4 7 41 14.6 41 24S33.4 41 24 41S7 33.4 7 24'
S_SMALL = 'M27.8 19.5C27 18.3 25.6 17.6 24 17.6C21.8 17.6 20.3 18.9 20.3 20.7C20.3 24.8 27.7 22.8 27.7 27.1C27.7 29 26.2 30.4 24 30.4C22.2 30.4 20.8 29.7 20 28.5'
PIG = 'M27 12C35.3 12 42 17.2 42 24C42 27.6 40.1 30.8 37 33V38.5C37 39.9 35.9 41 34.5 41H32C30.6 41 29.5 39.9 29.5 38.5V36.6C28.7 36.7 27.9 36.8 27 36.8H23.5V38.5C23.5 39.9 22.4 41 21 41H18.5C17.1 41 16 39.9 16 38.5V34.2C13.6 32.7 11.8 30.6 10.8 28H8C6.6 28 5.5 26.9 5.5 25.5V22.5C5.5 21.1 6.6 20 8 20H10.8C11.6 18 13 16.3 14.8 15L14 9.5C17.3 9.5 20 10.6 21.8 12.6C23.4 12.2 25.2 12 27 12Z'
COUPON = 'M9 11H39C41.8 11 44 13.2 44 16V19.5C41.5 19.5 39.5 21.5 39.5 24S41.5 28.5 44 28.5V32C44 34.8 41.8 37 39 37H9C6.2 37 4 34.8 4 32V28.5C6.5 28.5 8.5 26.5 8.5 24S6.5 19.5 4 19.5V16C4 13.2 6.2 11 9 11Z'

ICONS = '''
  // ---------- money and shopping, second set ----------
  // A dollar sign: the S is written and its bar comes down through it
  dollar: [
    { role: 'main', type: 'curve', d: 'M33 14.5C31.5 11.5 28.2 9.8 24 9.8C18.6 9.8 15.2 12.6 15.2 16.8C15.2 26.2 32.8 21.6 32.8 31.4C32.8 35.8 29.2 39 24 39C19.6 39 16.2 37.4 14.4 34.8', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 4.5], [24, 43.5]], w: 3.6, glass: { solid: true }, k: strike(24, 0, -9) },
  ],
  // A euro sign: the C, then its two bars
  euro: [
    { role: 'main', type: 'curve', d: 'M36 12.5C33.6 9.7 30.3 8 26.5 8C19 8 13 15 13 24S19 40 26.5 40C30.3 40 33.6 38.3 36 35.5', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 14) },
    { role: 'main', overlap: true, type: 'line', pts: [[8, 20], [27, 20]], w: 3.6, glass: { solid: true }, k: strike(22, -8, 0) },
    { role: 'main', overlap: true, type: 'line', pts: [[8, 28], [27, 28]], w: 3.6, glass: { solid: true }, k: strike(26, -8, 0) },
  ],
  // A pound sign, written and crossed
  pound: [
    { role: 'main', type: 'curve', d: 'M34 14C33 10.5 30 8 26.5 8C22 8 19 11.5 19 16V32C19 35.5 17 38.5 13 40H36', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 16) },
    { role: 'main', overlap: true, type: 'line', pts: [[12, 25], [28, 25]], w: 3.6, glass: { solid: true }, k: strike(24, -8, 0) },
  ],
  // A yen sign: the Y, then its two bars
  yen: [
    { role: 'main', type: 'line', pts: [[12, 7], [24, 23], [36, 7]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 10) },
    { role: 'main', overlap: true, type: 'line', pts: [[24, 23], [24, 41]], w: 3.6, glass: { rod: 5.4 }, k: drawOn(10, 8) },
    { role: 'main', overlap: true, type: 'line', pts: [[14, 25.5], [34, 25.5]], w: 3.6, glass: { solid: true }, k: strike(20, 8, 0) },
    { role: 'main', overlap: true, type: 'line', pts: [[14, 32.5], [34, 32.5]], w: 3.6, glass: { solid: true }, k: strike(24, -8, 0) },
  ],
  // A bitcoin sign: the B is written and its four ticks arrive
  bitcoin: [
    { role: 'main', type: 'curve', d: 'M15 24H27C30.9 24 34 20.6 34 16.5S30.9 9 27 9H15V39H28.5C32.6 39 36 35.6 36 31.5S32.6 24 28.5 24', w: 3.6, glass: { rod: 5.4 }, k: drawOn(4, 16) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 4.5], [20, 9]], w: 3.6 }, { type: 'line', pts: [[27, 4.5], [27, 9]], w: 3.6 }], glass: { solid: true }, k: strike(22, 0, -5) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[20, 39], [20, 43.5]], w: 3.6 }, { type: 'line', pts: [[27, 39], [27, 43.5]], w: 3.6 }], glass: { solid: true }, k: strike(22, 0, 5) },
  ],
  // A coin drops into the piggy bank, and the pig gives a little
  'piggy-bank': [
    { role: 'main', solid: true, type: 'circle', cx: 28.5, cy: 5.5, r: 3.6, glass: { solid: true }, k: drop },
    { role: 'main', type: 'path', d: 'PIG', pivot: [24, 41], k: [[14, {}, 'in'], [18, { s: [1.04, 0.95] }, 'out'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[25, 17.5], [32, 17.5]], w: 2.6 },
    { role: 'accent', type: 'circle', cx: 17, cy: 22, r: 1.9 },
  ],
  // The dial of a safe is turned
  safe: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[12.5, 40], [12.5, 43.5]], w: 3.6 }, { type: 'line', pts: [[35.5, 40], [35.5, 43.5]], w: 3.6 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 6, y: 5, w: 36, h: 35, r: 6 },
    { role: 'accent', hole: true, type: 'circle', cx: 22, cy: 22.5, r: 7.2 },
    { role: 'accent', type: 'line', pts: [[22, 22.5], [22, 17.5]], w: 2.6, pivot: [22, 22.5], k: keyTurn },
    { role: 'accent', type: 'line', pts: [[36, 17.5], [36, 27.5]], w: 2.8 },
  ],
  // Money comes back: the ring winds backwards round the coin
  refund: [
    { role: 'main', type: 'curve', d: 'RING', w: 3.6, glass: { parts: [{ type: 'poly', round: 0, soft: 0, pts: arcBand(24, 24, 17, 6.6, -58, 268) }] }, BACK },
    { role: 'main', overlap: true, type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6, glass: { solid: true, parts: [{ type: 'curve', d: 'RING', w: 3.4 }, { type: 'line', pts: [[8.5, 7], [9.5, 15.5], [18, 15]], w: 3.6 }] }, BACK },
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'S_SMALL', w: 2.8 }, { type: 'line', pts: [[24, 15.2], [24, 17.6]], w: 2.8 }, { type: 'line', pts: [[24, 30.4], [24, 32.8]], w: 2.8 }], glass: { solid: true }, cx: 24, cy: 24, k: [[18, {}, 'in'], [24, { s: 0.85 }, 'out'], [32, { s: 1.15 }, 'inOut'], [40, {}]] },
  ],
  // Two coins change places
  exchange: [
    { role: 'main', duo: true, type: 'curve', d: 'M29 7.5C34.5 8 39 12 40 17.5', w: 3.2, glass: { solid: true }, k: drawOn(4, 10) },
    { role: 'main', duo: true, type: 'curve', d: 'M19 40.5C13.5 40 9 36 8 30.5', w: 3.2, glass: { solid: true }, k: drawOn(10, 10) },
    { role: 'tint', type: 'circle', cx: 31.5, cy: 30.5, r: 10.5, k: [[0, {}, 'in'], [6, { dx: 1, dy: 1 }, 'out'], [18, { dx: -4, dy: -4 }, 'inOut'], [30, { dx: 0.6, dy: 0.6 }, 'inOut'], [38, {}]] },
    { role: 'main', type: 'circle', cx: 16.5, cy: 17.5, r: 10.5, k: [[0, {}, 'in'], [6, { dx: -1, dy: -1 }, 'out'], [18, { dx: 4, dy: 4 }, 'inOut'], [30, { dx: -0.6, dy: -0.6 }, 'inOut'], [38, {}]] },
  ],
  // A coupon, shaken loose along its tear line
  coupon: [
    { role: 'main', type: 'path', d: 'COUPON', pivot: [24, 37], k: wobble },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[16.5, 15.5], [16.5, 18]], w: 2.6 }, { type: 'line', pts: [[16.5, 22.7], [16.5, 25.3]], w: 2.6 }, { type: 'line', pts: [[16.5, 30], [16.5, 32.5]], w: 2.6 }], pivot: [24, 37], k: wobble },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24.5, 29.5], [33.5, 18.5]], w: 2.6 }, { type: 'circle', cx: 24.8, cy: 19.6, r: 2.1 }, { type: 'circle', cx: 33.2, cy: 28.4, r: 2.1 }], pivot: [24, 37], k: wobble },
  ],
  // Two price tags swing on their strings, one after the other
  tags: [
    { role: 'tint', type: 'poly', pts: [[14, 5], [28, 5], [44, 21], [30, 35], [14, 19]], round: 2.4, pivot: [20.5, 11.5], k: lag(swingTag, 3, 0.7) },
    { role: 'main', type: 'poly', pts: [[4, 13], [18, 13], [34, 29], [20, 43], [4, 27]], round: 2.4, pivot: [10.5, 19.5], k: swingTag },
    { role: 'accent', hole: true, type: 'circle', cx: 10.8, cy: 19.8, r: 3, pivot: [10.5, 19.5], k: swingTag },
  ],
  // A discount: the seal turns a notch and its percent sign swings
  discount: [
    { role: 'main', type: 'poly', pts: starPts(24, 24, 10, 19.8, 16.6), round: 3.2, BADGE },
    { role: 'accent', type: 'line', pts: [[18.5, 29.5], [29.5, 18.5]], w: 3, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -14 }, 'out'], [18, { r: 20 }, 'inOut'], [28, { r: -5 }, 'inOut'], [36, {}]] },
    { role: 'accent', type: 'circle', cx: 18.6, cy: 18.9, r: 2.4, k: [[2, {}, 'in'], [8, { dy: 1 }, 'out'], [16, { dy: -3 }, 'inOut'], [26, {}]] },
    { role: 'accent', type: 'circle', cx: 29.4, cy: 29.1, r: 2.4, k: [[8, {}, 'in'], [14, { dy: -1 }, 'out'], [22, { dy: 3 }, 'inOut'], [32, {}]] },
  ],
  // A cash machine pays out
  atm: [
    { role: 'main', type: 'rect', x: 6, y: 4.5, w: 36, h: 31, r: 6 },
    { role: 'accent', type: 'rect', x: 12, y: 10, w: 24, h: 10, r: 2.6, k: led(2) },
    { role: 'accent', type: 'line', pts: [[14, 27], [34, 27]], w: 2.8 },
    { role: 'tint', type: 'rect', x: 16, y: 30.5, w: 16, h: 13, r: 2.4, k: [[0, {}, 'in'], [6, { dy: -9, o: 0 }], [8, { dy: -9, o: 0 }, 'out'], [24, { dy: 1 }, 'inOut'], [30, {}]] },
  ],
  // A shopping basket swings on its handle
  basket: [
    { role: 'main', duo: true, type: 'curve', d: 'M14 19C14 12 18.5 7 24 7S34 12 34 19', w: 3.4, glass: { rod: 5 }, pivot: [24, 7], k: carry },
    { role: 'main', type: 'poly', pts: [[5.5, 18.5], [42.5, 18.5], [38.5, 41], [9.5, 41]], round: 3.2, pivot: [24, 7], k: carry },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[17.5, 25], [18.5, 34.5]], w: 2.6 }, { type: 'line', pts: [[24, 25], [24, 34.5]], w: 2.6 }, { type: 'line', pts: [[30.5, 25], [29.5, 34.5]], w: 2.6 }], pivot: [24, 7], k: carry },
  ],
  // A box is opened: its two flaps go up
  'box-open': [
    { role: 'tint', type: 'poly', pts: [[7.5, 21], [2.5, 12], [18, 9.5], [22.5, 18.5]], round: 1.8, pivot: [7.5, 21], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [18, { r: -24 }, 'inOut'], [30, { r: 3 }, 'inOut'], [38, {}]] },
    { role: 'tint', type: 'poly', pts: [[40.5, 21], [45.5, 12], [30, 9.5], [25.5, 18.5]], round: 1.8, pivot: [40.5, 21], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [30, { r: -3 }, 'inOut'], [38, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 7, y: 20, w: 34, h: 22, r: 4.5, pivot: [24, 42], k: settle },
    { role: 'accent', type: 'line', pts: [[24, 24], [24, 31]], w: 3 },
  ],
  // Boxes stacked: the top one is set down on the other two
  boxes: [
    { role: 'main', type: 'rect', x: 3.5, y: 25.5, w: 19.5, h: 17, r: 3.8, pivot: [13, 42.5], k: [[12, {}, 'in'], [16, { s: [1.03, 0.95] }, 'out'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[13.2, 28.5], [13.2, 33]], w: 2.6 },
    { role: 'main', type: 'rect', x: 25, y: 25.5, w: 19.5, h: 17, r: 3.8, pivot: [35, 42.5], k: [[12, {}, 'in'], [16, { s: [1.03, 0.95] }, 'out'], [26, {}]] },
    { role: 'accent', type: 'line', pts: [[34.8, 28.5], [34.8, 33]], w: 2.6 },
    { role: 'tint', type: 'rect', x: 14.2, y: 5.5, w: 19.5, h: 17, r: 3.8, pivot: [24, 22.5], k: touchDown },
  ],
  // A warehouse: its shutter rolls up
  warehouse: [
    { role: 'main', type: 'poly', pts: [[5, 18.5], [24, 6.5], [43, 18.5], [43, 41.5], [5, 41.5]], round: 2.8 },
    ...[25.5, 31, 36.5].map((y, i): Item => ({ role: 'accent', type: 'line', pts: [[14, y], [34, y]], w: 2.6, k: [[2 + 3 * i, {}, 'in'], [8 + 3 * i, { dy: -4, o: 0 }], [9 + 3 * i, { dy: 3, o: 0 }, 'out'], [20 + 3 * i, {}]] })),
  ],
  // A parcel sent back: its arrow winds round
  'return-box': [...parcel(settle),
    { role: 'accent', type: 'curve', d: 'M18.5 24H27.5C30.5 24 33 26.5 33 29.5S30.5 35 27.5 35H22', w: 2.8, cx: 25, cy: 29.5, k: windBack },
    { role: 'accent', type: 'line', pts: [[22.5, 19.8], [18.2, 24], [22.5, 28.2]], w: 2.8, cx: 25, cy: 29.5, k: windBack },
  ],
  // A gift card tips up and its knot twirls
  'gift-card': [
    { role: 'main', type: 'rect', x: 4, y: 10, w: 40, h: 28, r: 5.5, pivot: [24, 38], k: cardTilt },
    { role: 'accent', type: 'line', pts: [[16, 11.5], [16, 36.5]], w: 2.8, pivot: [24, 38], k: cardTilt },
    { role: 'accent', type: 'line', pts: [[5.5, 20], [42.5, 20]], w: 2.8, pivot: [24, 38], k: cardTilt },
    { role: 'accent', type: 'rect', x: 12.2, y: 16.2, w: 7.6, h: 7.6, r: 2, rot: 45, pivot: [16, 20], k: [[4, {}, 'in'], [10, { r: -20, s: 0.8 }, 'out'], [28, { r: 100, s: 1.15 }, 'inOut'], [36, { r: 90 }]] },
  ],
  // A card goes into the reader and the keys light
  'card-reader': [
    { role: 'tint', type: 'rect', x: 15.5, y: 34, w: 17, h: 11, r: 2.4, k: [[0, {}, 'in'], [6, { dy: 5 }, 'out'], [16, { dy: -1 }, 'in'], [22, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 10.5, y: 3.5, w: 27, h: 35, r: 5.5 },
    { role: 'accent', type: 'rect', x: 15.5, y: 8.5, w: 17, h: 9, r: 2.2, k: led(16) },
    ...([[18.5, 23.5], [24, 23.5], [29.5, 23.5], [18.5, 29.5], [24, 29.5], [29.5, 29.5]] as Pt[]).map(([cx, cy], i): Item => ({ role: 'accent', type: 'circle', cx, cy, r: 1.8, k: led(4 + 2 * i) })),
  ],
  // The drawer of a cash register springs open
  'cash-register': [
    { role: 'tint', type: 'rect', x: 23, y: 4.5, w: 15, h: 9, r: 2.6, k: led(6) },
    { role: 'main', type: 'rect', x: 9.5, y: 12, w: 29, h: 15, r: 3.8 },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 16, cy: 19.5, r: 1.9 }, { type: 'circle', cx: 22, cy: 19.5, r: 1.9 }, { type: 'circle', cx: 28, cy: 19.5, r: 1.9 }] },
    { role: 'main', type: 'rect', x: 5, y: 27.5, w: 38, h: 14.5, r: 4.5, k: [[0, {}, 'in'], [6, { dy: -1 }, 'in'], [12, { dy: 3.5 }, 'out'], [24, { dy: 3.5 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[19.5, 34.8], [28.5, 34.8]], w: 2.8, k: [[0, {}, 'in'], [6, { dy: -1 }, 'in'], [12, { dy: 3.5 }, 'out'], [24, { dy: 3.5 }, 'inOut'], [34, {}]] },
  ],
  // A payment that comes round again: the two arrows turn half way about the coin
  subscription: [
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: 'M38.5 21C37.2 14 31.2 9 24 9C18.4 9 13.5 12.1 11 16.7', w: 3.6 }, { type: 'curve', d: 'M9.5 27C10.8 34 16.8 39 24 39C29.6 39 34.5 35.9 37 31.3', w: 3.6 }], glass: { rod: 5.2 }, HALF },
    { role: 'main', overlap: true, type: 'group', parts: [{ type: 'line', pts: [[9.8, 9.5], [10.8, 17], [18.3, 16.2]], w: 3.6 }, { type: 'line', pts: [[38.2, 38.5], [37.2, 31], [29.7, 31.8]], w: 3.6 }], glass: { solid: true }, HALF },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 6, glass: { solid: true }, k: pulse(26) },
  ],
  // A bag of money is dropped and bounces
  'money-bag': [
    { role: 'tint', type: 'poly', pts: [[16, 5.5], [32, 5.5], [29, 13.5], [19, 13.5]], round: 1.8, pivot: [24, 42], k: bounce },
    { role: 'main', overlap: true, type: 'path', d: 'M18.5 13.5C13 17.5 7.5 25.5 7.5 32C7.5 38 12 42 18.5 42H29.5C36 42 40.5 38 40.5 32C40.5 25.5 35 17.5 29.5 13.5Z', pivot: [24, 42], k: bounce },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M27.8 24.5C27 23.3 25.6 22.6 24 22.6C21.8 22.6 20.3 23.9 20.3 25.7C20.3 29.8 27.7 27.8 27.7 32.1C27.7 34 26.2 35.4 24 35.4C22.2 35.4 20.8 34.7 20 33.5', w: 2.6 }, { type: 'line', pts: [[24, 20.3], [24, 22.6]], w: 2.6 }, { type: 'line', pts: [[24, 35.4], [24, 37.7]], w: 2.6 }], pivot: [24, 42], k: bounce },
  ],
  // The gavel comes down on its block
  gavel: [
    { role: 'main', type: 'rect', x: 4, y: 37, w: 21, h: 6.5, r: 3.2, pivot: [14.5, 43.5], k: [[12, {}, 'in'], [15, { s: [1.05, 0.8] }, 'out'], [24, {}]] },
    { role: 'main', type: 'line', pts: [[20.5, 19], [38, 36.5]], w: 3.8, glass: { solid: true }, STRIKE },
    { role: 'main', overlap: true, type: 'rect', x: 8, y: 7.5, w: 21, h: 11.5, r: 3.4, rot: -45, STRIKE },
  ],
  // A coin goes into the box
  deposit: [
    { role: 'main', type: 'circle', cx: 24, cy: 11, r: 7.5, glass: { solid: true }, k: drop },
    { role: 'main', type: 'rect', x: 6, y: 24, w: 36, h: 18, r: 5.5, pivot: [24, 42], k: [[14, {}, 'in'], [18, { s: [1.03, 0.94] }, 'out'], [28, {}]] },
    { role: 'accent', type: 'line', pts: [[16, 30.5], [32, 30.5]], w: 2.8 },
  ],
'''.replace('BADGE', BADGE).replace('HALF', HALF).replace('BACK', BACK).replace('STRIKE', STRIKE).replace('RING', RING).replace('S_SMALL', S_SMALL).replace('PIG', PIG).replace('COUPON', COUPON)

G, B = "'#12a150'", "'#b8792e'"
COLORS = (
    f"  dollar: {G}, euro: '#2160ff', pound: '#8338ec', yen: '#ff4f5e', bitcoin: '#f7931a', 'piggy-bank': '#ec4592', safe: '#5a5cf0', refund: '#0aa5b8', exchange: '#f2b400', coupon: '#ff6b1a', tags: {G},\n"
    f"  discount: '#ff4f5e', atm: '#2160ff', basket: '#ff6b1a', 'box-open': {B}, boxes: {B}, warehouse: '#5a5cf0', 'return-box': {B}, 'gift-card': '#ec4592', 'card-reader': '#5a5cf0', 'cash-register': {G},\n"
    f"  subscription: '#8338ec', 'money-bag': {G}, gavel: '#8a5a2b', deposit: '#f2b400',\n"
)

USES = """  dollar: 'dollars, a price, money, a bare dollar sign',
  euro: 'euros, a price in euros',
  pound: 'pounds sterling, a price in pounds',
  yen: 'yen, yuan, a price in yen',
  bitcoin: 'bitcoin, cryptocurrency',
  'piggy-bank': 'savings, a savings goal, put money aside',
  safe: 'a safe, a vault, secure storage, a deposit box',
  refund: 'a refund, money back, a chargeback',
  exchange: 'currency exchange, convert, swap funds',
  coupon: 'a coupon, a voucher, a promo code',
  tags: 'tags, labels, price tags, categories',
  discount: 'a discount, a sale, an offer',
  atm: 'a cash machine, an ATM, withdraw cash',
  basket: 'a shopping basket, add to basket',
  'box-open': 'an open box, unboxing, a product, an empty state',
  boxes: 'stock, inventory, boxes in storage',
  warehouse: 'a warehouse, a depot, fulfilment',
  'return-box': 'a return, send a parcel back',
  'gift-card': 'a gift card, store credit',
  'card-reader': 'a card reader, pay by card, a point of sale',
  'cash-register': 'a till, a checkout, point of sale',
  subscription: 'a subscription, a recurring payment, renew',
  'money-bag': 'a bag of money, funds, a budget, a prize',
  gavel: 'an auction, a legal ruling, a bid, terms',
  deposit: 'a deposit, pay in, a donation, a top-up',
"""

SCORES = """  // ---------- money and shopping, second set ----------
  // the bar strikes through the S
  dollar: [h('tick', 5, 0.3), h('dollar', 24, 0.9)],
  // two bars, two coins
  euro: [h('euro', 22, 0.9, -0.3), h('euro', 26, 0.7, -0.3, 1.1)],
  pound: [h('pound', 24, 0.9)],
  yen: [h('yen', 20, 0.9, 0.3), h('tick', 24, 0.35, -0.3)],
  // collected
  bitcoin: [h('bitcoin', 22, 0.9)],
  // the coin goes in
  'piggy-bank': [h('piggy-bank', 16, 0.9)],
  // the dial turns
  safe: [h('safe', 6, 0.9)],
  // the coins come back
  refund: [h('rise', 6, 0.3, [0.4, -0.4]), h('refund', 24, 0.9)],
  // the notes change hands
  exchange: [h('exchange', 6, 0.9, [-0.4, 0.4])],
  // torn off
  coupon: [h('coupon', 4, 0.9)],
  // the tags knock
  tags: [h('tags', 14, 0.9), h('tags', 24, 0.6, 0.2, 0.9)],
  // the label is stuck on
  discount: [h('discount', 8, 0.9)],
  // the notes come out
  atm: [h('atm', 8, 0.9)],
  // the basket creaks
  basket: [h('basket', 6, 0.9)],
  // the flaps open
  'box-open': [h('box-open', 6, 0.9)],
  // set down
  boxes: [h('boxes', 14, 0.95)],
  // the shutter rolls up
  warehouse: [h('warehouse', 8, 0.9)],
  // taped up to go back
  'return-box': [h('return-box', 6, 0.9)],
  'gift-card': [h('gift-card', 6, 0.9)],
  // accepted
  'card-reader': [h('tick', 6, 0.3), h('card-reader', 16, 0.9)],
  // ka-ching
  'cash-register': [h('cash-register', 6, 0.9)],
  // round again
  subscription: [h('subscription', 8, 0.9)],
  // the bag lands
  'money-bag': [h('money-bag', 22, 0.95)],
  // the gavel falls
  gavel: [h('gavel', 14, 0.95)],
  // the coin drops in
  deposit: [h('deposit', 16, 0.9)],
"""

add('b21', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
