"""Batch 17: people."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('user-circle', 'A passport photo booth taking a picture.', 'One single short soft shutter click with a tiny mechanical whir, about a fifth of a second.', 0.2),
    ('user-cog', 'A small plastic gear wheel turned with a fingertip.', 'One single short run of fine even clicks, about a quarter of a second.', 0.26),
    ('user-shield', 'A leather wallet holding an identity badge flipped shut.', 'One single short soft leathery clap, a tenth of a second.', 0.14),
    ('user-star', 'A small orchestral triangle struck once with its metal beater.', "One single bright clear 'ting', about a quarter of a second, lightly damped.", 0.26),
    ('user-heart', 'One beat of a human heart heard through a stethoscope.', 'One single soft low thump, a tenth of a second, round and warm.', 0.14),
    ('user-edit', 'A pencil writing a quick signature stroke on paper.', 'One single short lively graphite scratch, about a fifth of a second.', 0.22),
    ('user-lock', 'The latch of a metal locker door clicking shut.', "One single short metallic 'clack', a tenth of a second.", 0.12),
    ('user-search', 'A magnifying glass set down on a wooden desk.', 'One single short soft clunk with a faint glassy ring, about a sixth of a second.', 0.18),
    ('user-voice', 'A person clearing their throat politely.', "One single short soft 'ahem', about a fifth of a second.", 0.22),
    ('user-off', 'A metal turnstile gate refusing to turn.', 'One single short low metallic clunk, a tenth of a second.', 0.14),
    ('user-clock', 'The winding key of a small alarm clock given one twist.', 'One single short ratchety twist, about a fifth of a second.', 0.2),
    ('user-question', 'A person humming a short curious question with closed lips.', "One single short rising 'hm?', about a fifth of a second.", 0.22),
    ('team', 'A small group of people clapping their hands once, exactly together.', 'One single short full clap, a tenth of a second.', 0.12),
    ('family', 'The front door of a house closing gently.', 'One single short soft wooden thud with a small latch click, about a fifth of a second.', 0.2),
    ('contacts', 'The pages of a paper address book flipped by a thumb.', 'One single short papery flutter, about a fifth of a second.', 0.22),
    ('handshake', 'Two hands meeting in a firm handshake.', 'One single short soft clap of skin, a tenth of a second, warm and dull.', 0.12),
    ('org-chart', 'A wooden peg tapped into a wooden pegboard.', 'One single short woody tap, less than a tenth of a second.', 0.1),
    ('hand-wave', 'A hand waved quickly through the air close to the microphone.', 'One single short soft whoosh, a sixth of a second.', 0.16),
    ('hand-raised', 'A shirt sleeve rustling as an arm is raised quickly.', 'One single short soft fabric rustle, about a fifth of a second.', 0.2),
    ('fist', 'A fist knocking once on a wooden table.', 'One single short solid knock, a tenth of a second.', 0.12),
    ('ear', 'A seashell held up to the ear.', 'One single short soft hollow airy hum, about a third of a second, swelling and fading.', 0.32),
    ('brain', 'An idea arriving.', 'One single short bright shimmering chime, about a quarter of a second, glassy and light.', 0.28),
    ('footprints', 'One footstep in a leather shoe on a wooden floor.', 'One single short soft step, a tenth of a second.', 0.12),
    ('baby', "A baby's plastic rattle shaken once.", 'One single short bright rattle, about a fifth of a second.', 0.2),
    ('wheelchair', 'The rubber tyre of a wheelchair rolling a short way across a smooth floor.', 'One single short soft rubbery roll, about a quarter of a second.', 0.26),
]

HELPERS = '''
/** A person, set to the left so that a small mark can sit beside the head. */
const PERSON: Item[] = [
  { role: 'main', type: 'path', d: 'M3.5 38.5V36.5C3.5 31.2 9.8 27 18 27S32.5 31.2 32.5 36.5V38.5C32.5 40.7 30.7 42.5 28.5 42.5H7.5C5.3 42.5 3.5 40.7 3.5 38.5Z', pivot: [18, 42.5], k: shoulders },
  { role: 'main', type: 'circle', cx: 18, cy: 15, r: 7.5, glass: { solid: true }, k: headBob },
];
/** A small filled mark beside a person, in full colour in every style. */
const mark = (part: Part, k: Key[], pivot: Pt = [37.5, 21]): Item => ({ role: 'main', solid: true, ...part, glass: { solid: true }, pivot, k } as Item);
const HAND = 'M15 26V10C15 8.3 16.3 7 18 7S21 8.3 21 10V7.5C21 5.8 22.3 4.5 24 4.5S27 5.8 27 7.5V9C27 7.3 28.3 6 30 6S33 7.3 33 9V13C33 11.3 34.3 10 36 10S39 11.3 39 13V30C39 37.2 33.2 43 26 43H25C21 43 17.3 41 15.1 37.7L8.3 27.5C7.3 26 7.7 24 9.2 23C10.7 22 12.6 22.4 13.6 23.9L15 26Z';
const FINGERS: Part[] = [{ type: 'line', pts: [[21, 12.5], [21, 23]], w: 2.2 }, { type: 'line', pts: [[27, 11.5], [27, 23]], w: 2.2 }, { type: 'line', pts: [[33, 15], [33, 23]], w: 2.2 }];
'''

WAVE = "pivot: [24, 43], k: [[0, {}, 'inOut'], [6, { r: -14 }, 'inOut'], [13, { r: 12 }, 'inOut'], [20, { r: -12 }, 'inOut'], [27, { r: 8 }, 'inOut'], [36, {}]]"
RAISE = "pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: 4, s: [1.03, 0.95] }, 'out'], [16, { dy: -4, s: [0.98, 1.04] }, 'inOut'], [24, { dy: 0.6 }, 'inOut'], [32, {}]]"
KNOCK = "k: [[0, {}, 'in'], [6, { dy: -5, r: -6 }, 'in'], [12, { dy: 1.5, s: [1.05, 0.94] }, 'out'], [20, { dy: -0.5 }, 'inOut'], [28, {}]]"
ROLL = "k: [[0, {}, 'in'], [6, { dx: -2.5 }, 'out'], [18, { dx: 3.5 }, 'inOut'], [28, { dx: -0.6 }, 'inOut'], [36, {}]]"

ICONS = '''
  // ---------- people, second set ----------
  // An avatar: the head nods inside its circle
  'user-circle': [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'path', d: 'M12.8 35.5C14.2 30.4 18.7 27.5 24 27.5S33.8 30.4 35.2 35.5C32.4 38.8 28.4 41 24 41S15.6 38.8 12.8 35.5Z', outline: [{ type: 'curve', d: 'M12.8 35.5C14.2 30.4 18.7 27.5 24 27.5S33.8 30.4 35.2 35.5', w: 2.8 }], pivot: [24, 41], k: shoulders },
    { role: 'accent', type: 'circle', cx: 24, cy: 18.5, r: 5.6, k: headBob },
  ],
  // A person and their settings: the gear turns a tooth
  'user-cog': [...PERSON,
    mark({ type: 'path', d: gearD(37.5, 21, 8, 8, 5.9, 20, 29, 0.7, 0.6) }, [[4, {}, 'in'], [10, { r: -12 }, 'out'], [30, { r: 51 }, 'inOut'], [38, { r: 45 }]]),
  ],
  // A protected account: the shield braces
  'user-shield': [...PERSON,
    mark({ type: 'path', d: 'M37.5 13L44 15.4V20.4C44 24.3 41.3 27.5 37.5 29C33.7 27.5 31 24.3 31 20.4V15.4Z' }, [[4, {}, 'in'], [10, { s: [1.08, 0.92] }, 'out'], [18, { s: [0.94, 1.08], dy: -1 }, 'inOut'], [28, {}]], [37.5, 29]),
  ],
  // A favourite person: the star turns a point
  'user-star': [...PERSON,
    mark({ type: 'poly', pts: starPts(37.5, 21, 5, 8.2, 3.7), round: 1 }, [[4, {}, 'in'], [10, { r: -12, s: 0.8 }, 'out'], [28, { r: 84, s: 1.15 }, 'inOut'], [36, { r: 72 }]]),
  ],
  // Someone close: the heart beats
  'user-heart': [...PERSON,
    mark({ type: 'path', d: heartD(37.5, 21.5, 15.5) }, lag(heartBeat, 4)),
  ],
  // Edit a profile: the pencil writes a line
  'user-edit': [...PERSON,
    { role: 'main', type: 'line', pts: [[32, 31.5], [43.5, 31.5]], w: 3, glass: { solid: true }, k: drawOn(18, 12) },
    { role: 'main', type: 'line', pts: [[33.5, 26], [42, 17.5]], w: 4.2, glass: { solid: true }, pivot: [33.5, 26], k: [[4, {}, 'in'], [10, { r: 5 }, 'out'], [18, { r: -8, dx: -1.5 }, 'inOut'], [30, { r: 5, dx: 4 }, 'inOut'], [40, {}]] },
  ],
  // A locked account: the shackle goes down
  'user-lock': [...PERSON,
    { role: 'main', type: 'curve', d: 'M34.5 20.5V17.5C34.5 15.8 35.8 14.5 37.5 14.5S40.5 15.8 40.5 17.5V20.5', w: 2.8, glass: { solid: true }, k: [[4, {}, 'in'], [10, { dy: -3 }, 'out'], [18, { dy: 0.6 }, 'in'], [24, {}]] },
    mark({ type: 'rect', x: 31.5, y: 20, w: 12, h: 9.5, r: 2.6 }, [[16, {}, 'in'], [20, { s: [1.08, 0.9] }, 'out'], [28, {}]], [37.5, 29.5]),
  ],
  // Find a person: the glass looks round
  'user-search': [...PERSON,
    { role: 'main', type: 'group', parts: [{ type: 'curve', d: circleD(36.5, 19.5, 5), w: 3 }, { type: 'line', pts: [[40.3, 23.3], [44, 27]], w: 3 }], glass: { solid: true }, cx: 37.5, cy: 21, k: [[4, {}, 'inOut'], [12, { dx: -1.5, dy: -1.5, r: -8 }, 'inOut'], [22, { dx: 1.5, dy: -2, r: 5 }, 'inOut'], [32, { dx: 1, dy: 1, r: 8 }, 'inOut'], [40, {}]] },
  ],
  // Someone speaking: the sound goes out from them
  'user-voice': [...PERSON,
    { role: 'main', type: 'curve', d: 'M34.5 16.5C36.5 18.8 36.5 23.2 34.5 25.5', w: 3, glass: { solid: true }, k: drawOn(6, 6) },
    { role: 'main', type: 'curve', d: 'M39.5 12.5C43.2 16.8 43.2 25.2 39.5 29.5', w: 3, glass: { solid: true }, k: drawOn(12, 8) },
  ],
  // A blocked or removed person: struck through
  'user-off': [
    { role: 'main', type: 'path', d: 'M9.5 38.5V36.5C9.5 31.2 15.8 27 24 27S38.5 31.2 38.5 36.5V38.5C38.5 40.7 36.7 42.5 34.5 42.5H13.5C11.3 42.5 9.5 40.7 9.5 38.5Z', pivot: [24, 42.5], k: [[0, {}, 'in'], [8, { s: [1.04, 0.92] }, 'out'], [20, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 15, r: 7.5, glass: { solid: true }, k: [[0, {}, 'in'], [8, { dy: 2 }, 'out'], [20, {}]] },
    slash([[7, 6], [41, 42]], 8),
  ],
  // Someone waiting, or their working hours: the hand goes round the clock
  'user-clock': [...PERSON,
    { role: 'main', type: 'circle', cx: 37.5, cy: 21, r: 7.8, glass: { solid: true } },
    { role: 'accent', type: 'line', pts: [[37.5, 21], [37.5, 16.3]], w: 2.4, pivot: [37.5, 21], k: [[4, {}, 'in'], [10, { r: -20 }, 'out'], [34, { r: 360 }]] },
  ],
  // An unknown person: the question mark hops
  'user-question': [...PERSON,
    { role: 'main', type: 'curve', d: 'M34 17.8C34.5 15.8 36 14.5 37.8 14.5C39.9 14.5 41.5 16 41.5 17.9C41.5 20.7 37.8 20.8 37.8 23.8', w: 3, glass: { solid: true }, k: quoteHop(4) },
    { role: 'main', solid: true, type: 'circle', cx: 37.8, cy: 28.3, r: 1.9, glass: { solid: true }, k: lag(quoteHop(4), 2, 0.6) },
  ],
  // A team: the one in front nods and the two behind follow
  team: [
    { role: 'tint', type: 'path', d: 'M2.5 38.8V37.8C2.5 34 6 30.8 10.5 30.8S18.5 34 18.5 37.8V38.8C18.5 40.8 16.9 42.5 14.9 42.5H6.1C4.1 42.5 2.5 40.8 2.5 38.8Z', pivot: [10.5, 42.5], k: lag(shoulders, 4) },
    { role: 'tint', type: 'circle', cx: 10.5, cy: 21.5, r: 5.2, k: lag(headBob, 4, 0.7) },
    { role: 'tint', type: 'path', d: 'M45.5 38.8V37.8C45.5 34 42 30.8 37.5 30.8S29.5 34 29.5 37.8V38.8C29.5 40.8 31.1 42.5 33.1 42.5H41.9C43.9 42.5 45.5 40.8 45.5 38.8Z', pivot: [37.5, 42.5], k: lag(shoulders, 7) },
    { role: 'tint', type: 'circle', cx: 37.5, cy: 21.5, r: 5.2, k: lag(headBob, 7, 0.7) },
    { role: 'main', type: 'path', d: 'M11 39V37.5C11 32.5 16.6 28.5 24 28.5S37 32.5 37 37.5V39C37 41 35.4 42.5 33.5 42.5H14.5C12.6 42.5 11 41 11 39Z', pivot: [24, 42.5], k: shoulders },
    { role: 'main', type: 'circle', cx: 24, cy: 15.5, r: 7, k: headBob },
  ],
  // A family: two grown-ups, and a child who hops between them
  family: [
    { role: 'tint', type: 'path', d: 'M3 38.5V34C3 28.5 7 24 12 24S21 28.5 21 34V38.5C21 40.7 19.2 42.5 17 42.5H7C4.8 42.5 3 40.7 3 38.5Z', pivot: [12, 42.5], k: shoulders },
    { role: 'tint', type: 'circle', cx: 12, cy: 13, r: 6, k: headBob },
    { role: 'tint', type: 'path', d: 'M45 38.5V34C45 28.5 41 24 36 24S27 28.5 27 34V38.5C27 40.7 28.8 42.5 31 42.5H41C43.2 42.5 45 40.7 45 38.5Z', pivot: [36, 42.5], k: lag(shoulders, 3) },
    { role: 'tint', type: 'circle', cx: 36, cy: 13, r: 6, k: lag(headBob, 3) },
    { role: 'main', type: 'path', d: 'M15.5 39.5C15.5 35 19.3 32 24 32S32.5 35 32.5 39.5V40C32.5 41.4 31.4 42.5 30 42.5H18C16.6 42.5 15.5 41.4 15.5 40Z', pivot: [24, 42.5], k: [[6, {}, 'in'], [12, { s: [1.08, 0.9] }, 'out'], [20, { dy: -4 }, 'in'], [28, { s: [1.06, 0.92] }, 'out'], [36, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 5, k: [[6, {}, 'in'], [12, { dy: 1.5 }, 'out'], [20, { dy: -5.5 }, 'in'], [28, { dy: 1 }, 'out'], [36, {}]] },
  ],
  // An address book: it gives as it is opened and its tabs flick
  contacts: [
    { role: 'tint', type: 'rect', x: 38.5, y: 10.5, w: 5.5, h: 7.5, r: 2, k: [[4, {}, 'in'], [9, { dx: 1.5 }, 'out'], [18, {}]] },
    { role: 'tint', type: 'rect', x: 38.5, y: 20.5, w: 5.5, h: 7.5, r: 2, k: [[8, {}, 'in'], [13, { dx: 1.5 }, 'out'], [22, {}]] },
    { role: 'tint', type: 'rect', x: 38.5, y: 30.5, w: 5.5, h: 7.5, r: 2, k: [[12, {}, 'in'], [17, { dx: 1.5 }, 'out'], [26, {}]] },
    { role: 'main', type: 'rect', x: 7, y: 5, w: 33, h: 38, r: 5.5, pivot: [7, 24], k: [[0, {}, 'in'], [6, { s: [0.92, 1.02] }, 'out'], [16, { s: [1.03, 0.99] }, 'inOut'], [24, {}]] },
    { role: 'accent', type: 'circle', cx: 23.5, cy: 19, r: 4.6, k: dayPop(8) },
    { role: 'accent', type: 'curve', d: 'M15.5 33C16.3 29 19.5 27 23.5 27S30.7 29 31.5 33', w: 2.8, k: drawOn(12, 8) },
  ],
  // Two hands meet and shake
  handshake: [
    { role: 'tint', type: 'rect', x: 2.5, y: 16, w: 8.5, h: 17, r: 2.6, pivot: [11, 24.5], k: [[0, {}, 'in'], [6, { dx: -2 }, 'in'], [12, { dx: 1 }, 'out'], [18, { dy: -1.5 }, 'inOut'], [24, { dy: 1.5 }, 'inOut'], [32, {}]] },
    { role: 'tint', type: 'rect', x: 37, y: 16, w: 8.5, h: 17, r: 2.6, pivot: [37, 24.5], k: [[0, {}, 'in'], [6, { dx: 2 }, 'in'], [12, { dx: -1 }, 'out'], [18, { dy: -1.5 }, 'inOut'], [24, { dy: 1.5 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'path', d: 'M11 18.5L18.5 14.8C20.5 13.8 22.9 14 24.7 15.3L27 17H32.5L37 18.5V31L31.5 33.5L26.5 38.2C24.9 39.7 22.4 39.7 20.8 38.2L11 31Z', k: [[10, {}, 'in'], [18, { dy: -1.5 }, 'inOut'], [24, { dy: 1.5 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'line', pts: [[19.5, 27.5], [24, 32]], w: 2.6, k: [[10, {}, 'in'], [18, { dy: -1.5 }, 'inOut'], [24, { dy: 1.5 }, 'inOut'], [32, {}]] },
    { role: 'accent', type: 'line', pts: [[25, 24.5], [29.5, 29]], w: 2.6, k: [[10, {}, 'in'], [18, { dy: -1.5 }, 'inOut'], [24, { dy: 1.5 }, 'inOut'], [32, {}]] },
  ],
  // Who reports to whom: the lines run down and the two boxes arrive
  'org-chart': [
    { role: 'main', duo: true, type: 'line', pts: [[24, 16], [24, 24]], w: 3.2, glass: { solid: true }, k: drawOn(6, 5) },
    { role: 'main', duo: true, type: 'line', pts: [[11, 32], [11, 24], [37, 24], [37, 32]], w: 3.2, glass: { solid: true }, k: drawOn(10, 10) },
    { role: 'main', type: 'rect', x: 16.5, y: 5, w: 15, h: 11.5, r: 3.6, k: dayPop(0) },
    { role: 'main', type: 'rect', x: 3.5, y: 31.5, w: 15, h: 11.5, r: 3.6, k: slot(16, 0, -3) },
    { role: 'main', type: 'rect', x: 29.5, y: 31.5, w: 15, h: 11.5, r: 3.6, k: slot(20, 0, -3) },
  ],
  // A hand that waves
  'hand-wave': [
    { role: 'main', type: 'path', d: HAND, rot: 12, WAVE },
    { role: 'accent', type: 'group', parts: FINGERS, rot: 12, WAVE },
  ],
  // A hand put up
  'hand-raised': [
    { role: 'main', type: 'path', d: HAND, RAISE },
    { role: 'accent', type: 'group', parts: FINGERS, RAISE },
  ],
  // A fist that comes down and knocks
  fist: [
    { role: 'main', type: 'path', d: 'M8 23C8 20.2 10.2 18 13 18C14.4 18 15.7 18.6 16.6 19.5C17.3 17.4 19.3 16 21.6 16C23.8 16 25.6 17.3 26.5 19.1C27.4 17.9 28.8 17.2 30.4 17.2C32.7 17.2 34.6 18.7 35.2 20.8C35.8 20.5 36.4 20.3 37.1 20.3C39.3 20.3 41 22.1 41 24.3V31.5C41 37.9 35.9 43 29.5 43H20.5C13.6 43 8 37.4 8 30.5Z', pivot: [24, 43], KNOCK },
    { role: 'accent', type: 'curve', d: 'M14.5 29.5H26.5C29 29.5 31 31.5 31 34', w: 2.6, pivot: [24, 43], KNOCK },
  ],
  // An ear that pricks up to listen
  ear: [
    { role: 'main', type: 'curve', d: 'M13.5 20C13.5 12.8 19 7 26 7S38.5 12.8 38.5 20C38.5 25 35.5 27.5 33 30C30.5 32.5 31 36.2 28.5 39C26.2 41.6 22 42.3 19 40.5C16.3 38.9 15.5 36 16.5 33', w: 3.6, glass: { rod: 5.4 }, pivot: [24, 40], k: [[0, {}, 'in'], [6, { r: 4 }, 'out'], [16, { r: -7, dy: -1.5 }, 'inOut'], [26, { r: 2 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'curve', d: 'M20.5 20C20.5 16.7 23 14 26 14S31.5 16.7 31.5 20C31.5 22.8 29.3 24 27.8 25.8', w: 3.4, glass: { solid: true }, k: drawOn(8, 12) },
  ],
  // A brain that has a thought: it swells and its folds are drawn
  brain: [
    { role: 'main', type: 'path', d: 'M24 8C21.5 5.5 17 5.5 14.5 8.5C10.8 8.3 7.8 11.3 8.2 15C5.5 17 5 21 7.2 23.8C5.5 26.8 6.5 30.8 9.8 32.3C10 36.2 13.5 39 17.3 38.2C19 40.8 22.3 41.5 24 40C25.7 41.5 29 40.8 30.7 38.2C34.5 39 38 36.2 38.2 32.3C41.5 30.8 42.5 26.8 40.8 23.8C43 21 42.5 17 39.8 15C40.2 11.3 37.2 8.3 33.5 8.5C31 5.5 26.5 5.5 24 8Z', k: [[0, {}, 'in'], [6, { s: 0.94 }, 'out'], [16, { s: 1.06, r: -3 }, 'inOut'], [26, { r: 1.5 }, 'inOut'], [34, {}]] },
    { role: 'accent', type: 'line', pts: [[24, 12.5], [24, 35.5]], w: 2.6, k: drawOn(6, 10) },
    { role: 'accent', type: 'curve', d: 'M31.5 14.5C31 17.3 28.3 19.5 24.5 19.5', w: 2.6, k: drawOn(12, 8) },
    { role: 'accent', type: 'curve', d: 'M16 27.5C19 27.5 21 29 24 29', w: 2.6, k: drawOn(16, 8) },
  ],
  // Two footprints: one step, then the next
  footprints: [
    { role: 'main', type: 'rect', x: 8, y: 22, w: 12, h: 13, r: 6, k: slot(4, 0, 2) },
    { role: 'main', type: 'rect', x: 10, y: 37, w: 8, h: 6.5, r: 3.2, k: slot(4, 0, 2) },
    { role: 'main', type: 'rect', x: 28, y: 5, w: 12, h: 13, r: 6, k: slot(14, 0, 2) },
    { role: 'main', type: 'rect', x: 30, y: 20, w: 8, h: 6.5, r: 3.2, k: slot(14, 0, 2) },
  ],
  // A baby's face: it bounces, blinks and its curl springs
  baby: [
    { role: 'main', type: 'curve', d: 'M24 10.5C24 6.5 28 4.5 30.5 7', w: 3.4, glass: { solid: true }, pivot: [24, 10.5], k: [[0, {}, 'in'], [6, { r: 14 }, 'out'], [16, { r: -18 }, 'inOut'], [24, { r: 6 }, 'inOut'], [32, {}]] },
    { role: 'main', type: 'circle', cx: 24, cy: 26, r: 16, pivot: [24, 42], k: [[0, {}, 'in'], [6, { dy: 1.5, s: [1.04, 0.95] }, 'out'], [16, { dy: -3, s: [0.97, 1.04] }, 'in'], [24, { dy: 0.6, s: [1.02, 0.98] }, 'out'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 18.5, cy: 24.5, r: 2.2, pivot: [18.5, 24.5], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [11, { dy: -1, s: [1, 0.15] }, 'linear'], [16, { dy: -3 }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'circle', cx: 29.5, cy: 24.5, r: 2.2, pivot: [29.5, 24.5], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [11, { dy: -1, s: [1, 0.15] }, 'linear'], [16, { dy: -3 }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
    { role: 'accent', type: 'curve', d: 'M20 31.5C21.2 33.3 22.5 34 24 34S26.8 33.3 28 31.5', w: 2.6, pivot: [24, 31.5], k: [[0, {}, 'in'], [6, { dy: 1.5 }, 'out'], [16, { dy: -3, s: [1.2, 1.3] }, 'in'], [24, { dy: 0.6 }, 'out'], [32, {}]] },
  ],
  // A wheelchair user rolls forward a little way
  wheelchair: [
    { role: 'main', solid: true, type: 'circle', cx: 19, cy: 8.5, r: 4, ROLL },
    { role: 'main', type: 'curve', d: 'M19 15V26.5H29.5L33.5 37H38.5', w: 3.6, glass: { rod: 5.4 }, ROLL },
    { role: 'main', overlap: true, type: 'line', pts: [[19, 20.5], [28, 20.5]], w: 3.6, glass: { rod: 5.4 }, ROLL },
    { role: 'main', type: 'curve', d: 'M14.5 24.2C11.5 26.2 9.5 29.7 9.5 33.5C9.5 39 14 43.5 19.5 43.5C24 43.5 27.9 40.5 29.1 36.3', w: 3.6, glass: { rod: 5.4 }, pivot: [19.5, 33.5], k: [[0, {}, 'in'], [6, { dx: -2.5, r: -14 }, 'out'], [18, { dx: 3.5, r: 20 }, 'inOut'], [28, { dx: -0.6, r: -3 }, 'inOut'], [36, {}]] },
  ],
'''.replace('WAVE', WAVE).replace('RAISE', RAISE).replace('KNOCK', KNOCK).replace('ROLL', ROLL)

COLORS = (
    "  'user-circle': '#2160ff', 'user-cog': '#5a5cf0', 'user-shield': '#14c36a', 'user-star': '#f2b400', 'user-heart': '#ff3b5c', 'user-edit': '#0aa5b8', 'user-lock': '#8338ec', 'user-search': '#2160ff', 'user-voice': '#ec4592',\n"
    "  'user-off': '#ff4f5e', 'user-clock': '#f29a00', 'user-question': '#5a5cf0', team: '#2160ff', family: '#ec4592', contacts: '#0aa5b8', handshake: '#f29a00', 'org-chart': '#5a5cf0', 'hand-wave': '#ffb400', 'hand-raised': '#ffb400',\n"
    "  fist: '#f29a00', ear: '#ec4592', brain: '#ec4592', footprints: '#8a5a2b', baby: '#ffb400', wheelchair: '#2160ff',\n"
)

USES = """  'user-circle': 'an avatar, a profile picture, my account',
  'user-cog': 'account settings, manage a user, a role',
  'user-shield': 'an admin, a protected account, a moderator',
  'user-star': 'a VIP, a favourite contact, a top customer',
  'user-heart': 'a loved one, a close friend, a patient, a follower',
  'user-edit': 'edit a profile, change user details',
  'user-lock': 'a locked account, a private profile, permissions',
  'user-search': 'find a person, search users, a candidate',
  'user-voice': 'a speaker, someone talking, a presenter',
  'user-off': 'a blocked user, a removed member, a deactivated account',
  'user-clock': 'a pending user, working hours, attendance',
  'user-question': 'an unknown person, a guest, an unassigned item',
  team: 'a team, a group of three, a department',
  family: 'a family, a household, parents and a child',
  contacts: 'contacts, an address book, a directory',
  handshake: 'a deal, a partnership, an agreement, a sale closed',
  'org-chart': 'an organisation chart, a hierarchy, reporting lines',
  'hand-wave': 'hello, a greeting, welcome, goodbye',
  'hand-raised': 'raise a hand, a question, volunteer, stop',
  fist: 'a fist bump, solidarity, power, a knock',
  ear: 'listening, hearing, an audio description',
  brain: 'thinking, intelligence, an idea, the mind',
  footprints: 'footprints, steps, a trail, tracking',
  baby: 'a baby, a child, a newborn, parenting',
  wheelchair: 'wheelchair access, step-free, accessible',
"""

SCORES = """  // ---------- people, second set ----------
  // the picture is taken
  'user-circle': [h('user-circle', 7, 0.9)],
  // the gear clicks round
  'user-cog': [h('user-cog', 10, 0.9, 0.5)],
  // the badge is shut
  'user-shield': [h('user-shield', 10, 0.9, 0.5)],
  'user-star': [h('user-star', 10, 0.9, 0.5)],
  // two beats
  'user-heart': [h('user-heart', 9, 0.9, 0.5), h('user-heart', 21, 0.7, 0.5, 0.92)],
  // the pencil writes
  'user-edit': [h('user-edit', 18, 0.9, [0.3, 0.7])],
  // the latch
  'user-lock': [h('user-lock', 18, 0.95, 0.5)],
  // the glass is put down
  'user-search': [h('user-search', 12, 0.9, 0.5)],
  'user-voice': [h('user-voice', 7, 0.9, 0.4)],
  // refused
  'user-off': [h('user-off', 8, 0.9)],
  // wound
  'user-clock': [h('user-clock', 10, 0.9, 0.5)],
  'user-question': [h('user-question', 10, 0.9, 0.5)],
  // together
  team: [h('team', 7, 0.9)],
  // the door closes behind them
  family: [h('family', 12, 0.9)],
  // the pages flick
  contacts: [h('contacts', 6, 0.9, [-0.2, 0.5])],
  // the hands meet
  handshake: [h('handshake', 12, 0.95)],
  // one peg, then two more
  'org-chart': [h('org-chart', 5, 0.8, 0, 0.9), h('org-chart', 21, 0.85, -0.5), h('org-chart', 25, 0.9, 0.5, 1.1)],
  // two waves
  'hand-wave': [h('hand-wave', 6, 0.9, [-0.5, 0.5]), h('hand-wave', 13, 0.8, [0.5, -0.5], 1.1), h('hand-wave', 20, 0.6, [-0.5, 0.5], 0.95)],
  // the arm goes up
  'hand-raised': [h('hand-raised', 6, 0.9)],
  // the knock
  fist: [h('fist', 12, 0.95)],
  // listening
  ear: [h('ear', 6, 0.85, [-0.5, 0.2])],
  // a thought
  brain: [h('brain', 6, 0.9)],
  // one step, then the other
  footprints: [h('footprints', 9, 0.9, -0.4), h('footprints', 19, 0.85, 0.4, 1.08)],
  // the rattle
  baby: [h('baby', 6, 0.9)],
  // it rolls
  wheelchair: [h('wheelchair', 6, 0.9, [-0.4, 0.4])],
"""

add('b17', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
