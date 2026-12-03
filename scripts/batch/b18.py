"""Batch 18: messages."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('chat-text', 'A message being sent in a chat app.', "One single short soft rounded 'bloop' with a tiny airy whoosh after it, about a fifth of a second.", 0.22),
    ('chat-question', 'A rubber squeaky toy given one quick squeeze.', 'One single short squeak rising in pitch, a sixth of a second.', 0.18),
    ('chat-off', 'A hand clapped over a mouth in the middle of a word.', "One single short soft muffled 'mmph', a sixth of a second.", 0.18),
    ('chat-heart', 'A kiss blown from the lips.', "One single short soft 'mwah', a fifth of a second.", 0.2),
    ('voice-message', 'A voice memo starting to record on a phone.', "One single short soft low 'boop', a tenth of a second.", 0.14),
    ('sticker', 'A paper sticker pressed down and smoothed onto a notebook cover with a thumb.', 'One single short soft rubbing press, about a fifth of a second.', 0.2),
    ('mail-open', 'A paper envelope torn open along its top edge.', 'One single short crisp paper rip, about a fifth of a second.', 0.22),
    ('newsletter', 'A folded newsletter pulled out of its envelope.', 'One single short papery slide and rustle, about a fifth of a second.', 0.22),
    ('mailbox', 'The metal flag of a roadside mailbox flipped up.', 'One single short tinny metallic clank, a tenth of a second.', 0.14),
    ('reply-all', 'Several paper planes thrown at the same moment.', 'One single short fluttery whoosh, about a fifth of a second.', 0.22),
    ('outbox', 'A letter dropped through the slot of a metal post box.', 'One single short metallic flap followed at once by a soft papery drop, about a fifth of a second.', 0.22),
    ('drafts', 'A pencil scribbling a few quick words on rough paper.', 'One single short busy graphite scribble, about a quarter of a second.', 0.26),
    ('sms', 'A mobile phone receiving a text message.', "One single short bright 'ding' of a classic text alert, a fifth of a second.", 0.22),
    ('phone-forward', 'A telephone call being transferred to another extension.', 'One single short clean electronic tone rising in pitch, a fifth of a second.', 0.2),
    ('phone-off', 'A telephone handset put down firmly on its cradle.', 'One single short plastic clack, a tenth of a second.', 0.14),
    ('phone-incoming', 'An old desk telephone ringing.', 'One single short bright burst of a ringing bell, about a quarter of a second.', 0.26),
    ('phone-outgoing', 'The ringback tone heard in a telephone earpiece after dialling.', "One single short soft low 'brrr', about a quarter of a second.", 0.26),
    ('phone-missed', 'A telephone line going dead.', "One single short flat low 'beep' of a disconnected call, a fifth of a second.", 0.2),
    ('video-off', 'The lens cover of a camera sliding shut.', 'One single short plastic slide and click, a sixth of a second.', 0.18),
    ('screen-share', 'A projector being switched on.', 'One single short soft fan whir rising with a tiny click, about a quarter of a second.', 0.26),
    ('broadcast', 'One dot of Morse code sent from a telegraph key.', "One single short crisp 'dit' tone, a tenth of a second.", 0.12),
    ('podcast', 'The opening sting of a radio show.', 'One single short warm synthesiser chord stab, about a quarter of a second.', 0.28),
    ('laugh', 'A person giving one short happy chuckle.', "One single short warm 'ha-ha', about a third of a second.", 0.32),
    ('poll', 'A ballot paper dropped into a wooden ballot box.', 'One single short papery slide and a soft knock, a sixth of a second.', 0.18),
    ('thread', 'A sewing thread pulled taut through cloth.', "One single short thin 'zzip', a sixth of a second.", 0.18),
]

HELPERS = '''
const HANDSET = 'M11 7.5H14.3C15.5 7.5 16.6 8.2 17 9.4L18.9 14.6C19.3 15.8 19 17.1 18.1 17.8C17.47 18.29 17.1 19.2 17.6 19.8C20 22.6 25.4 28 28.2 30.4C28.8 30.9 29.71 30.53 30.2 29.9C30.9 29 32.2 28.7 33.4 29.1L38.6 31C39.8 31.4 40.5 32.5 40.5 33.7V37C40.5 39 38.9 40.6 36.9 40.5C21.4 39.6 8.4 26.6 7.5 11.1C7.4 9.1 9 7.5 11 7.5Z';
/** A telephone handset with a small sign beside it that says what kind of call it is. */
const call = (sign: Part[], k: Key[], glass: Item['glass'] = { solid: true }): Item[] => [
  { role: 'main', type: 'path', d: HANDSET, pivot: [24, 24], k: muffled },
  { role: 'main', type: 'group', parts: sign, glass, k },
];
/** A bar of a waveform or a poll that rises and falls in its turn. */
const dance = (i: number): Key[] => [[4 + 3 * i, {}, 'inOut'], [9 + 3 * i, { s: [1, 1.7] }, 'inOut'], [14 + 3 * i, { s: [1, 0.6] }, 'inOut'], [20 + 3 * i, {}]];
'''

SAY = "pivot: [12, 40], k: bubbleSay"
RIPPLE = "cx: 24, cy: 17, k: [[0, {}, 'linear'], [3, { s: 0.5, o: 0 }], [6, { s: 0.5, o: 0 }, 'out'], [14, { s: 1.08 }, 'inOut'], [22, {}]]"
GIGGLE = "pivot: [24, 41], k: [[0, {}, 'inOut'], [5, { dy: -2, r: -4 }, 'inOut'], [10, { dy: 1, r: 4 }, 'inOut'], [15, { dy: -2, r: -3 }, 'inOut'], [20, { dy: 1, r: 3 }, 'inOut'], [28, {}]]"
PEEL = "k: [[0, {}, 'in'], [8, { r: -3 }, 'out'], [20, { r: 1 }, 'inOut'], [28, {}]]"

ICONS = '''
  // ---------- messages, second set ----------
  // A message with words in it: the bubble speaks and its lines are written
  'chat-text': [
    { role: 'main', type: 'path', d: BUBBLE, SAY },
    { role: 'accent', type: 'line', pts: [[13, 18.5], [33, 18.5]], w: 2.6, k: drawOn(8, 8) },
    { role: 'accent', type: 'line', pts: [[13, 25.5], [26, 25.5]], w: 2.6, k: drawOn(12, 6) },
  ],
  // A question asked: the mark hops
  'chat-question': [
    { role: 'main', type: 'path', d: BUBBLE, SAY },
    { role: 'accent', type: 'curve', d: 'M19 17.5C19.6 15.4 21.2 14.2 23 14.2C25.2 14.2 27 15.8 27 17.8C27 20.7 23 20.9 23 24', w: 2.8, k: quoteHop(6) },
    { role: 'accent', type: 'circle', cx: 23, cy: 28.8, r: 1.9, k: lag(quoteHop(6), 2, 0.6) },
  ],
  // A muted conversation: the bubble sags and is struck through
  'chat-off': [
    { role: 'main', type: 'path', d: BUBBLE, pivot: [12, 40], k: [[0, {}, 'in'], [6, { s: [1.04, 0.95] }, 'out'], [16, {}]] },
    slash([[7, 6.5], [40, 42]], 8),
  ],
  // A message sent with love: the heart beats
  'chat-heart': [
    { role: 'main', type: 'path', d: BUBBLE, SAY },
    { role: 'accent', type: 'path', d: heartD(23, 22.3, 15.5), pivot: [23, 22], k: lag(heartBeat, 4) },
  ],
  // A voice message: its bars rise and fall
  'voice-message': [
    { role: 'main', type: 'path', d: BUBBLE, SAY },
    ...([[13.5, 2.2], [18.5, 5], [23.5, 3], [28.5, 5.8], [33, 2.2]] as Pt[]).map(([x, half], i): Item => ({ role: 'accent', type: 'line', pts: [[x, 22 - half], [x, 22 + half]], w: 2.6, cx: x, cy: 22, k: dance(i) })),
  ],
  // A sticker, its corner lifting from the page
  sticker: [
    { role: 'main', type: 'path', d: 'M13 6H35C38.9 6 42 9.1 42 13V27L27 42H13C9.1 42 6 38.9 6 35V13C6 9.1 9.1 6 13 6Z', pivot: [24, 24], PEEL },
    { role: 'tint', overlap: true, type: 'path', d: 'M42 27H33C29.7 27 27 29.7 27 33V42Z', pivot: [42, 42], k: [[0, {}, 'in'], [8, { s: 1.45 }, 'out'], [20, { s: 0.92 }, 'inOut'], [28, {}]] },
    { role: 'accent', type: 'circle', cx: 17, cy: 18.5, r: 2.2, pivot: [24, 24], PEEL },
    { role: 'accent', type: 'circle', cx: 28, cy: 18.5, r: 2.2, pivot: [24, 24], PEEL },
    { role: 'accent', type: 'curve', d: 'M16 25C17.5 27.8 20 29 22.5 29S27.5 27.8 29 25', w: 2.6, pivot: [24, 24], PEEL },
  ],
  // An opened letter: the flap comes up
  'mail-open': [
    { role: 'tint', type: 'poly', pts: [[6.5, 19.5], [24, 5], [41.5, 19.5]], round: 2.2, pivot: [24, 19.5], k: [[0, {}, 'in'], [8, { s: [1, 0.12] }, 'out'], [20, { s: [1, 1.08] }, 'inOut'], [28, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 18, w: 38, h: 24, r: 5, pivot: [24, 42], k: [[6, {}, 'in'], [10, { s: [1.03, 0.97] }, 'out'], [20, {}]] },
    { role: 'accent', type: 'line', pts: [[9.5, 22.5], [24, 32.5], [38.5, 22.5]], w: 2.6 },
  ],
  // A newsletter slides up out of its envelope
  newsletter: [
    { role: 'tint', type: 'rect', x: 11, y: 5, w: 26, h: 24, r: 3.6, k: [[0, {}, 'in'], [6, { dy: 8 }, 'out'], [18, { dy: -1.5 }, 'inOut'], [26, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 20, w: 38, h: 22.5, r: 5, pivot: [24, 42.5], k: [[4, {}, 'in'], [8, { s: [1.03, 0.97] }, 'out'], [18, {}]] },
    { role: 'accent', type: 'line', pts: [[9.5, 24.5], [24, 34], [38.5, 24.5]], w: 2.6 },
  ],
  // The flag drops and is put up again: there is post
  mailbox: [
    { role: 'main', type: 'line', pts: [[24, 36], [24, 43.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'path', d: 'M7 36V21.5C7 15.7 11.7 11 17.5 11H31.5C36.2 11 40 14.8 40 19.5V36Z', pivot: [24, 36], k: [[18, {}, 'in'], [22, { s: [1.02, 0.97] }, 'out'], [30, {}]] },
    { role: 'accent', type: 'line', pts: [[13, 24.5], [22, 24.5]], w: 2.8 },
    { role: 'tint', type: 'group', parts: [{ type: 'line', pts: [[32, 6], [32, 17]], w: 3 }, { type: 'rect', x: 32, y: 4.5, w: 9, h: 6.5, r: 1.6 }], glass: { solid: true }, pivot: [32, 17], k: [[0, {}, 'in'], [6, { r: 90 }, 'out'], [10, { r: 90 }, 'in'], [20, { r: -8 }, 'out'], [28, {}]] },
  ],
  // Reply to everyone: two arrowheads jab back, one behind the other
  'reply-all': [
    { role: 'main', type: 'line', pts: [[13, 11.5], [3.5, 22], [13, 32.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[15.5, 9], [0.5, 22], [15.5, 35], [11.5, 22]], round: 2.4 }] }, k: lag(jab, 3, 0.7) },
    { role: 'main', type: 'curve', d: 'M15 22H29C35.6 22 41 27.4 41 34V37.5', w: 3.6, glass: { solid: true }, k: jab },
    { role: 'main', overlap: true, type: 'line', pts: [[24.5, 11.5], [15, 22], [24.5, 32.5]], w: 3.6, glass: { parts: [{ type: 'poly', pts: [[27, 9], [12, 22], [27, 35], [23, 22]], round: 2.4 }] }, k: jab },
  ],
  // The post goes out of the tray
  outbox: [
    { role: 'main', type: 'path', d: 'M8 30L12.6 18.3C13.2 16.9 14.5 16 16 16H32C33.5 16 34.8 16.9 35.4 18.3L40 30V37.5C40 40 38 42 35.5 42H12.5C10 42 8 40 8 37.5Z', pivot: [24, 42], k: [[2, {}, 'in'], [6, { s: [1.03, 0.96] }, 'out'], [18, {}]] },
    { role: 'accent', type: 'curve', d: 'M11 30.5H17.2C18 30.5 18.6 31 18.9 31.7C19.7 33.6 21.7 35 24 35S28.3 33.6 29.1 31.7C29.4 31 30 30.5 30.8 30.5H37', w: 2.6 },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 25], [24, 5.5]], w: 3.6 }, { type: 'line', pts: [[17, 12], [24, 5], [31, 12]], w: 3.6 }], glass: { solid: true, parts: [{ type: 'line', pts: [[24, 25], [24, 5.5]], w: 4.6 }, { type: 'line', pts: [[17, 12], [24, 5], [31, 12]], w: 4.6 }] }, k: rise },
  ],
  // A draft: the pencil writes another line on the page
  drafts: [
    { role: 'main', type: 'rect', x: 6, y: 5, w: 28, h: 38, r: 5.5 },
    { role: 'accent', type: 'line', pts: [[12, 14], [28, 14]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[12, 21.5], [22, 21.5]], w: 2.6, k: drawOn(14, 12) },
    { role: 'tint', type: 'poly', pts: [[24.5, 33.5], [29.5, 38.5], [22.5, 40.5]], round: 1, pivot: [23, 40], k: pencilWrite },
    { role: 'main', type: 'poly', pts: [[38.5, 19.5], [43.5, 24.5], [30.5, 37.5], [25.5, 32.5]], round: 1.8, pivot: [23, 40], k: pencilWrite },
  ],
  // A text arrives: the bubble pops out of the phone
  sms: [
    { role: 'main', type: 'rect', x: 5, y: 9, w: 21, h: 35, r: 5.5, pivot: [15.5, 26.5], k: buzz },
    { role: 'accent', type: 'line', pts: [[12.5, 38], [18.5, 38]], w: 2.6, pivot: [15.5, 26.5], k: buzz },
    { role: 'main', type: 'path', d: 'M27 4H38C41.3 4 44 6.7 44 10V15.5C44 18.8 41.3 21.5 38 21.5H31.5L27.2 25C26 26 24.3 25 24.5 23.5L24.8 21C22.6 20.1 21 18 21 15.5V10C21 6.7 23.7 4 27 4Z', pivot: [24.5, 25], k: [[0, {}, 'in'], [6, { s: 0.3, o: 0 }], [8, { s: 0.3, o: 0 }, 'out'], [18, { s: 1.1 }, 'inOut'], [26, {}]] },
  ],
  // A call passed on: the arrow goes off to the right
  'phone-forward': call([{ type: 'line', pts: [[27, 13.5], [41, 13.5]], w: 3.2 }, { type: 'line', pts: [[35.5, 8], [41, 13.5], [35.5, 19]], w: 3.2 }], stepOut),
  // A call ended: the handset is put down and struck through
  'phone-off': [
    { role: 'main', type: 'path', d: HANDSET, pivot: [24, 24], k: muffled },
    slash([[40.5, 7], [7, 40.5]], 8),
  ],
  // A call coming in: the arrow arrives at the handset
  'phone-incoming': call([{ type: 'line', pts: [[40, 8], [29.5, 18.5]], w: 3.2 }, { type: 'line', pts: [[29, 10.5], [29, 19], [37.5, 19]], w: 3.2 }], [[0, {}, 'in'], [6, { dx: 4, dy: -4 }, 'out'], [16, { dx: -1.5, dy: 1.5 }, 'inOut'], [24, {}]]),
  // A call going out: the arrow leaves it
  'phone-outgoing': call([{ type: 'line', pts: [[29, 19], [39.5, 8.5]], w: 3.2 }, { type: 'line', pts: [[31.5, 8], [40, 8], [40, 16.5]], w: 3.2 }], shootOut),
  // A call missed: the cross shakes
  'phone-missed': call([{ type: 'line', pts: [[29.5, 8], [39.5, 18]], w: 3.2 }, { type: 'line', pts: [[39.5, 8], [29.5, 18]], w: 3.2 }], shake),
  // The camera is switched off
  'video-off': [
    { role: 'tint', type: 'poly', pts: [[32.5, 21.5], [42.5, 15], [42.5, 33], [32.5, 26.5]], round: 2, k: [[0, {}, 'in'], [6, { dx: -1.5 }, 'out'], [16, {}]] },
    { role: 'main', type: 'rect', x: 4.5, y: 11.5, w: 27, h: 25, r: 6.5, k: [[0, {}, 'in'], [6, { s: 0.95 }, 'out'], [16, {}]] },
    slash([[6.5, 6], [41.5, 42]], 8),
  ],
  // The screen is sent out to everyone: the arrow goes up through it
  'screen-share': [
    { role: 'main', type: 'line', pts: [[24, 34.5], [24, 41.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[15.5, 41.5], [32.5, 41.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 6, w: 40, h: 28.5, r: 6, k: [[14, {}, 'in'], [18, { s: 1.03 }, 'out'], [28, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 28], [24, 14]], w: 3 }, { type: 'line', pts: [[18, 19.5], [24, 13.5], [30, 19.5]], w: 3 }], k: [[0, {}, 'in'], [6, { dy: 2.5 }, 'in'], [16, { dy: -6, o: 0 }], [17, { dy: 6, o: 0 }, 'out'], [28, { dy: -0.6 }, 'inOut'], [34, {}]] },
  ],
  // A mast sends out its signal
  broadcast: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[24, 19], [15.5, 42.5]], w: 3.6 }, { type: 'line', pts: [[24, 19], [32.5, 42.5]], w: 3.6 }, { type: 'line', pts: [[19, 34], [29, 34]], w: 3.6 }], glass: { rod: 5.2 } },
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 17, r: 3.8, glass: { solid: true }, k: pulse(2) },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'curve', d: 'M31.5 9.5C35.6 13.6 35.6 20.4 31.5 24.5', w: 3.4 }, { type: 'curve', d: 'M16.5 9.5C12.4 13.6 12.4 20.4 16.5 24.5', w: 3.4 }], glass: { rod: 5 }, RIPPLE },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'curve', d: 'M37.5 4.5C44.3 11.4 44.3 22.6 37.5 29.5', w: 3.4 }, { type: 'curve', d: 'M10.5 4.5C3.7 11.4 3.7 22.6 10.5 29.5', w: 3.4 }], glass: { rod: 5 }, cx: 24, cy: 17, k: [[0, {}, 'linear'], [3, { s: 0.6, o: 0 }], [12, { s: 0.6, o: 0 }, 'out'], [20, { s: 1.06 }, 'inOut'], [28, {}]] },
  ],
  // A podcast: the microphone speaks and its sound goes out either side
  podcast: [
    { role: 'main', type: 'line', pts: [[24, 31], [24, 42]], w: 3.6 },
    { role: 'main', overlap: true, type: 'line', pts: [[16.5, 42.5], [31.5, 42.5]], w: 3.6 },
    { role: 'main', overlap: true, type: 'rect', x: 17.5, y: 6, w: 13, h: 25.5, r: 6.5, k: [[0, {}, 'in'], [6, { s: [1.08, 0.96] }, 'out'], [14, { s: [0.96, 1.03] }, 'inOut'], [22, { s: [1.05, 0.98] }, 'inOut'], [32, {}]] },
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'curve', d: 'M37 9.5C41.3 14.6 41.3 22.9 37 28', w: 3.4 }, { type: 'curve', d: 'M11 9.5C6.7 14.6 6.7 22.9 11 28', w: 3.4 }], glass: { rod: 5 }, cx: 24, cy: 18.5, k: [[0, {}, 'linear'], [3, { s: 0.6, o: 0 }], [6, { s: 0.6, o: 0 }, 'out'], [14, { s: 1.08 }, 'inOut'], [22, {}]] },
  ],
  // A face that laughs out loud
  laugh: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, GIGGLE },
    { role: 'accent', type: 'curve', d: 'M14.5 21C15.5 18.8 17 17.8 18.5 17.8S21.5 18.8 22.5 21', w: 2.6, GIGGLE },
    { role: 'accent', type: 'curve', d: 'M25.5 21C26.5 18.8 28 17.8 29.5 17.8S32.5 18.8 33.5 21', w: 2.6, GIGGLE },
    { role: 'accent', type: 'path', d: 'M15.5 26.5H32.5C32.5 31.2 28.7 35 24 35S15.5 31.2 15.5 26.5Z', GIGGLE },
  ],
  // A poll: each answer's bar fills to its share
  poll: [
    ...([[11, 27], [24, 17], [37, 22]] as Pt[]).flatMap(([y, len], i): Item[] => [
      { role: 'main', solid: true, type: 'circle', cx: 8, cy: y, r: 3.2, glass: { solid: true } },
      { role: 'main', type: 'rect', x: 15, y: y - 4, w: len, h: 8, r: 4, pivot: [15, y], k: rowFill(8 + 5 * i) },
    ]),
  ],
  // A reply under a message: the line runs down and the answer slides in
  thread: [
    { role: 'main', duo: true, type: 'curve', d: 'M11 19V28C11 30.8 13.2 33 16 33', w: 3.2, glass: { solid: true }, k: drawOn(6, 8) },
    { role: 'main', type: 'rect', x: 4.5, y: 5, w: 31, h: 14.5, r: 6 },
    { role: 'main', type: 'rect', x: 16, y: 26, w: 27.5, h: 14.5, r: 6, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { dx: 6, o: 0 }], [12, { dx: 6, o: 0 }, 'out'], [22, { dx: -1 }, 'inOut'], [28, {}]] },
  ],
'''.replace('SAY', SAY).replace('RIPPLE', RIPPLE).replace('GIGGLE', GIGGLE).replace('PEEL', PEEL)

C, M, G = "'#0aa5b8'", "'#ff4f5e'", "'#14c36a'"
COLORS = (
    f"  'chat-text': {C}, 'chat-question': '#5a5cf0', 'chat-off': {C}, 'chat-heart': '#ec4592', 'voice-message': '#8338ec', sticker: '#ffb400', 'mail-open': {M}, newsletter: {M}, mailbox: '#2160ff', 'reply-all': '#5a5cf0',\n"
    f"  outbox: '#8338ec', drafts: '#f29a00', sms: {G}, 'phone-forward': {G}, 'phone-off': {M}, 'phone-incoming': {G}, 'phone-outgoing': '#2160ff', 'phone-missed': {M}, 'video-off': {M}, 'screen-share': '#2160ff',\n"
    f"  broadcast: '#ff3b5c', podcast: '#8338ec', laugh: '#ffb400', poll: '#2160ff', thread: {C},\n"
)

USES = """  'chat-text': 'a message with text, a comment, a note in a conversation',
  'chat-question': 'a question, ask in chat, help by message, an FAQ',
  'chat-off': 'a muted conversation, comments turned off',
  'chat-heart': 'a kind message, a loved comment, a thank-you',
  'voice-message': 'a voice message, a voice note, audio in chat',
  sticker: 'a sticker, a fun reaction, a label you peel',
  'mail-open': 'an opened email, read mail, an open rate',
  newsletter: 'a newsletter, a mailing, an email campaign',
  mailbox: 'a mailbox, a postal address, post has arrived',
  'reply-all': 'reply to all, answer everyone',
  outbox: 'the outbox, sent items, waiting to send',
  drafts: 'drafts, an unfinished message, work in progress',
  sms: 'a text message, SMS, a verification code',
  'phone-forward': 'call forwarding, transfer a call',
  'phone-off': 'end a call, hang up, calls off',
  'phone-incoming': 'an incoming call, a call received',
  'phone-outgoing': 'an outgoing call, a call made',
  'phone-missed': 'a missed call, an unanswered call',
  'video-off': 'camera off, video disabled in a call',
  'screen-share': 'share your screen, present, cast a screen',
  broadcast: 'a broadcast, a radio mast, send to everyone, a transmission',
  podcast: 'a podcast, a show, an episode, on air',
  laugh: 'laughing, funny, a joke, a happy reaction',
  poll: 'a poll, a survey, votes, results by answer',
  thread: 'a thread, replies under a message, a nested conversation',
"""

SCORES = """  // ---------- messages, second set ----------
  // sent
  'chat-text': [h('chat-text', 5, 0.9, [-0.2, 0.3])],
  // a squeak of a question
  'chat-question': [h('chat-question', 12, 0.9)],
  // hushed
  'chat-off': [h('chat-off', 8, 0.9)],
  // a kiss
  'chat-heart': [h('chat-heart', 9, 0.9)],
  // recording
  'voice-message': [h('voice-message', 5, 0.9)],
  // pressed down
  sticker: [h('sticker', 8, 0.9, 0.4)],
  // torn open
  'mail-open': [h('mail-open', 8, 0.9, [-0.4, 0.4])],
  // pulled out
  newsletter: [h('newsletter', 6, 0.9)],
  // the flag goes up
  mailbox: [h('mailbox', 20, 0.95, 0.4)],
  // all at once
  'reply-all': [h('reply-all', 6, 0.9, [0.5, -0.5])],
  // posted
  outbox: [h('outbox', 6, 0.9)],
  // scribbled
  drafts: [h('drafts', 14, 0.9, [-0.2, 0.4])],
  // a text arrives
  sms: [h('sms', 8, 0.9, 0.3)],
  // transferred
  'phone-forward': [h('phone-forward', 6, 0.9, [0, 0.7])],
  // put down
  'phone-off': [h('phone-off', 5, 0.95)],
  // it rings
  'phone-incoming': [h('phone-incoming', 5, 0.9)],
  // it calls
  'phone-outgoing': [h('phone-outgoing', 6, 0.9, [0, 0.5])],
  // dead line
  'phone-missed': [h('phone-missed', 4, 0.9, 0.4)],
  // the cover slides shut
  'video-off': [h('video-off', 6, 0.9)],
  // the projector comes on
  'screen-share': [h('screen-share', 6, 0.9)],
  // dit, dit
  broadcast: [h('broadcast', 6, 0.9), h('broadcast', 12, 0.7, 0, 1.12)],
  // on air
  podcast: [h('podcast', 6, 0.9)],
  // ha-ha
  laugh: [h('laugh', 5, 0.9)],
  // three votes
  poll: [h('poll', 8, 0.8, -0.3, 0.92), h('poll', 13, 0.85, -0.3), h('poll', 18, 0.9, -0.3, 1.08)],
  // the thread is pulled through
  thread: [h('thread', 7, 0.9, [-0.4, 0.3])],
"""

add('b18', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
