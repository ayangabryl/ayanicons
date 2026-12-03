"""Batch 27: health, food and life."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('heart-pulse', 'A heart monitor tracing one heartbeat.', "One single short soft 'bip' with a low thump under it, a sixth of a second.", 0.18),
    ('stethoscope', 'A heartbeat heard through a stethoscope.', "One single muffled 'lub-dub', about a third of a second.", 0.34),
    ('syringe', 'The plunger of a syringe pushed down.', 'One single short soft plastic slide with a tiny squirt, a fifth of a second.', 0.22),
    ('tooth', 'A tooth tapped with a small metal dental mirror.', "One single short bright hard 'tink', a tenth of a second.", 0.12),
    ('lungs', 'A person taking one deep breath in.', 'One single soft slow inhale, about a third of a second.', 0.36),
    ('dna', 'A science fiction scanner analysing a sample.', 'One single short rising electronic warble, about a third of a second.', 0.34),
    ('microscope', 'The focus knob of a microscope turned.', 'One single short fine geared click-click, a fifth of a second.', 0.2),
    ('virus', 'A culture bubbling in a petri dish, as in a cartoon.', "One single short wet 'blub', a sixth of a second.", 0.18),
    ('mask', 'The elastic ear loop of a face mask snapped into place.', 'One single short soft elastic snap, a tenth of a second.', 0.12),
    ('weight-scale', 'Someone stepping onto a mechanical bathroom scale.', 'One single short springy metallic creak and clunk, a fifth of a second.', 0.22),
    ('blood', 'A drop of thick liquid falling into a glass vial.', "One single short dull 'plip', a tenth of a second.", 0.12),
    ('hospital-bed', 'The motor of an adjustable hospital bed raising its backrest.', 'One single short low electric hum, about a third of a second.', 0.34),
    ('running', 'A running shoe hitting an athletics track.', 'One single short firm footfall with a scuff, a tenth of a second.', 0.14),
    ('water-bottle', 'Water sloshing inside a plastic sports bottle.', 'One single short watery slosh, about a quarter of a second.', 0.26),
    ('burger', 'A burger pressed together in its bun.', "One single short soft squashy 'pff', a sixth of a second.", 0.18),
    ('ice-cream', 'A scoop of ice cream dropped onto a wafer cone.', 'One single short soft plop with a faint crunch, a sixth of a second.', 0.18),
    ('donut', 'A bite taken out of a soft glazed doughnut.', 'One single short soft doughy bite, a sixth of a second.', 0.18),
    ('wine', 'Two wine glasses clinked together.', "One single clear ringing 'ting', about a third of a second.", 0.34),
    ('beer', 'A bottle of beer opened.', "One single short 'psst' and the pop of the cap, a fifth of a second.", 0.22),
    ('hammer', 'A hammer driving a nail into wood.', "One single short hard metallic 'bang', a tenth of a second.", 0.14),
    ('wrench', 'A ratchet wrench turned a quarter turn.', 'One single short run of fast metallic ratchet clicks, a fifth of a second.', 0.22),
    ('screwdriver', 'A screw driven into wood with a screwdriver.', 'One single short squeaky twisting creak, a fifth of a second.', 0.22),
    ('toolbox', 'The metal latch of a toolbox flipped open.', 'One single short loud metallic snap, a tenth of a second.', 0.12),
    ('candle', 'A match struck and flaring up.', "One single short scratch and 'fsshh' of flame, about a quarter of a second.", 0.28),
    ('cheese', 'A wire slicer cutting through a block of cheese.', "One single short soft 'thwick', a sixth of a second.", 0.18),
]

HELPERS = '''
const DROPLET = 'M24 5C24 5 10 19.5 10 29.5C10 37 16.3 43 24 43S38 37 38 29.5C38 19.5 24 5 24 5Z';
const TOOTH = 'M24 12.5C21 10 17.5 8 14 8C9.5 8 7 11.8 7 16.5C7 21.5 9.5 24 10.5 29.5C11.3 34.2 12 41 15.5 41C19.5 41 18.5 30.5 24 30.5S28.5 41 32.5 41C36 41 36.7 34.2 37.5 29.5C38.5 24 41 21.5 41 16.5C41 11.8 38.5 8 34 8C30.5 8 27 10 24 12.5Z';
'''

SYR = "rot: -45, pivot: [24, 24]"
PUSH = "k: [[0, {}, 'in'], [8, { dx: 1.5, dy: -1.5 }, 'out'], [20, { dx: -3.5, dy: 3.5 }, 'inOut'], [30, {}]]"
RUN = "k: [[0, {}, 'in'], [6, { dx: -3, dy: 1 }, 'out'], [12, { dy: -2 }, 'inOut'], [18, { dx: 3, dy: 1 }, 'inOut'], [24, { dx: 1, dy: -1.5 }, 'inOut'], [32, {}]]"
WOB = "pivot: [24, 42], k: wobble"
TUM = "cx: 24, cy: 24, k: tumble"
SWI = "pivot: [24, 41.5], k: swirl"
CHEERS = "pivot: [21, 42], k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [16, { r: -12, dy: -2 }, 'inOut'], [26, { r: 3 }, 'inOut'], [34, {}]]"
STRIKE = "pivot: [10, 38], k: [[0, {}, 'in'], [8, { r: -22 }, 'in'], [14, { r: 9 }, 'out'], [20, { r: -2 }, 'inOut'], [28, {}]]"
TURN = "pivot: [34.5, 13.5], k: [[0, {}, 'in'], [6, { r: -6 }, 'out'], [18, { r: 24 }, 'inOut'], [28, { r: -3 }, 'inOut'], [36, {}]]"
DRIVE = "k: [[0, {}, 'in'], [6, { dx: -1.5, dy: 1.5 }, 'out'], [16, { dx: 2.5, dy: -2.5 }, 'inOut'], [26, {}]]"
BOX = "pivot: [24, 34], k: suspension"

ICONS = '''
  // ---------- health, food and life, second set ----------
  // A heart beats and its trace is drawn across it
  'heart-pulse': [
    { role: 'main', type: 'path', d: heartD(24, 25, 38), k: heartBeat },
    { role: 'accent', type: 'line', pts: [[9.5, 24.5], [16, 24.5], [19.5, 17.5], [24.5, 31.5], [28, 22.5], [30.5, 24.5], [38.5, 24.5]], w: 2.8, k: drawOn(4, 16) },
  ],
  // A stethoscope listens: its bell pulses with what it hears
  stethoscope: [
    { role: 'main', type: 'curve', d: 'M11 5.5V15.5C11 21 15.5 25.5 21 25.5S31 21 31 15.5V5.5', w: 3.4, glass: { rod: 5 } },
    { role: 'main', overlap: true, type: 'curve', d: 'M21 25.5V31C21 36.5 25.5 41 31 41S41 36.5 41 31V28', w: 3.4, glass: { rod: 5 }, k: drawOn(4, 12) },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 41, cy: 23.5, r: 4.8, glass: { solid: true }, k: [[4, {}, 'in'], [8, { s: 1.25 }, 'out'], [14, { s: 0.95 }, 'inOut'], [20, { s: 1.18 }, 'out'], [30, {}]] },
  ],
  // A syringe: the plunger goes in and a drop comes out
  syringe: [
    { role: 'main', type: 'line', pts: [[13, 24], [3.5, 24]], w: 2.8, glass: { solid: true }, SYR },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[34, 24], [42.5, 24]], w: 3.4 }, { type: 'line', pts: [[42.5, 18], [42.5, 30]], w: 3.4 }], glass: { solid: true }, SYR, PUSH },
    { role: 'main', overlap: true, type: 'rect', x: 12, y: 17.5, w: 23, h: 13, r: 3.4, SYR },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[19, 18.5], [19, 23]], w: 2.6 }, { type: 'line', pts: [[25.5, 18.5], [25.5, 23]], w: 2.6 }], SYR },
    { role: 'main', solid: true, type: 'circle', cx: 6.8, cy: 41.2, r: 2.4, glass: { solid: true }, k: [[0, {}, 'linear'], [3, { o: 0, s: 0 }], [18, { o: 0, s: 0 }, 'out'], [26, { s: 1.3 }, 'inOut'], [34, {}]] },
  ],
  // A tooth, tapped: it rocks and gleams
  tooth: [
    { role: 'main', type: 'path', d: TOOTH, WOB },
    { role: 'main', solid: true, type: 'path', d: sparkle(39, 8.5, 4.8), pivot: [39, 8.5], k: twinkle(10) },
  ],
  // Lungs breathe in and out
  lungs: [
    { role: 'main', type: 'line', pts: [[24, 5.5], [24, 22]], w: 3.6, glass: { solid: true }, k: [[0, {}, 'in'], [4, { dy: 0.8 }, 'out'], [16, { dy: -1.5 }, 'inOut'], [30, {}]] },
    { role: 'main', type: 'path', d: 'M19.5 14C15 14 7 22.5 7 34.5C7 38.5 9.5 41 13 41C17.5 41 21 38 21 33.5V15.5C21 14.7 20.3 14 19.5 14Z', pivot: [21, 14], k: [[0, {}, 'in'], [4, { s: 0.97 }, 'out'], [16, { s: 1.1, dx: -1.2 }, 'inOut'], [30, {}]] },
    { role: 'tint', type: 'path', d: 'M28.5 14C33 14 41 22.5 41 34.5C41 38.5 38.5 41 35 41C30.5 41 27 38 27 33.5V15.5C27 14.7 27.7 14 28.5 14Z', pivot: [27, 14], k: [[0, {}, 'in'], [4, { s: 0.97 }, 'out'], [16, { s: 1.1, dx: 1.2 }, 'inOut'], [30, {}]] },
  ],
  // A strand of DNA turns about its axis
  dna: [
    { role: 'main', duo: true, type: 'group', parts: [{ type: 'line', pts: [[18.5, 11.5], [29.5, 11.5]], w: 2.8 }, { type: 'line', pts: [[18.5, 36.5], [29.5, 36.5]], w: 2.8 }], glass: { solid: true } },
    { role: 'main', type: 'curve', d: 'M14 5C14 14 34 16 34 24S14 34 14 43', w: 3.4, glass: { rod: 5 }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.2, 1] }, 'out'], [16, { s: [1.05, 1] }, 'inOut'], [24, { s: [0.2, 1] }, 'out'], [32, {}]] },
    { role: 'main', type: 'curve', d: 'M34 5C34 14 14 16 14 24S34 34 34 43', w: 3.4, glass: { solid: true }, cx: 24, cy: 24, k: [[0, {}, 'in'], [8, { s: [0.2, 1] }, 'out'], [16, { s: [1.05, 1] }, 'inOut'], [24, { s: [0.2, 1] }, 'out'], [32, {}]] },
  ],
  // A microscope is brought into focus
  microscope: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[9, 42.5], [40, 42.5]], w: 3.6 }, { type: 'line', pts: [[10, 35], [27, 35]], w: 3.4 }], glass: { rod: 5 } },
    { role: 'main', type: 'curve', d: 'M31.5 19.5C38 22 41 28 39 34.5C38 37.8 35.5 40.5 32 42.5', w: 3.6, glass: { rod: 5.2 } },
    { role: 'tint', type: 'rect', x: 21, y: 26.5, w: 6, h: 5.5, r: 1.6, rot: 20, pivot: [24, 17], k: [[0, {}, 'in'], [8, { dx: -0.7, dy: 2 }, 'out'], [18, { dx: 0.5, dy: -1.5 }, 'inOut'], [26, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 19, y: 5, w: 10, h: 22.5, r: 3.4, rot: 20, pivot: [24, 17], k: [[0, {}, 'in'], [8, { dx: -0.7, dy: 2 }, 'out'], [18, { dx: 0.5, dy: -1.5 }, 'inOut'], [26, {}]] },
  ],
  // A virus turns, spikes out
  virus: [
    { role: 'main', type: 'group', parts: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ({ type: 'line' as const, pts: [at(24, 24, 11, a).map((v) => +v.toFixed(2)) as Pt, at(24, 24, 17.5, a).map((v) => +v.toFixed(2)) as Pt], w: 3.2 })), glass: { solid: true }, cx: 24, cy: 24, k: turnTo(45) },
    { role: 'main', solid: true, type: 'group', parts: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ({ type: 'circle' as const, cx: +at(24, 24, 18.8, a)[0].toFixed(2), cy: +at(24, 24, 18.8, a)[1].toFixed(2), r: 2.5 })), glass: { solid: true }, cx: 24, cy: 24, k: turnTo(45) },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 24, r: 11 },
    { role: 'accent', type: 'circle', cx: 20.5, cy: 21.5, r: 2.2, k: dayPop(10) },
    { role: 'accent', type: 'circle', cx: 27.5, cy: 27, r: 2.6, k: dayPop(14) },
  ],
  // A face mask is put on: its loops stretch and it settles
  mask: [
    { role: 'tint', duo: true, type: 'curve', d: 'M9 19C5.5 19 4 21.8 4 24.5S5.5 30 9 30', w: 3.2, glass: { solid: true }, pivot: [9, 24.5], k: [[0, {}, 'in'], [6, { s: [1.5, 1] }, 'out'], [16, { s: [0.9, 1] }, 'in'], [24, {}]] },
    { role: 'tint', duo: true, type: 'curve', d: 'M39 19C42.5 19 44 21.8 44 24.5S42.5 30 39 30', w: 3.2, glass: { solid: true }, pivot: [39, 24.5], k: [[0, {}, 'in'], [6, { s: [1.5, 1] }, 'out'], [16, { s: [0.9, 1] }, 'in'], [24, {}]] },
    { role: 'main', type: 'path', d: 'M9 16.5C14 16.5 19 14.5 24 12C29 14.5 34 16.5 39 16.5V29C39 33 31 38.5 24 38.5S9 33 9 29Z', k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [16, { dy: 1 }, 'out'], [24, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[14.5, 22.5], [33.5, 22.5]], w: 2.6 }, { type: 'line', pts: [[14.5, 28.5], [33.5, 28.5]], w: 2.6 }], k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [16, { dy: 1 }, 'out'], [24, {}]] },
  ],
  // Someone steps on the scale and the needle swings up
  'weight-scale': [
    { role: 'main', type: 'rect', x: 6, y: 6.5, w: 36, h: 35.5, r: 8, pivot: [24, 42], k: [[0, {}, 'in'], [6, { s: [1.02, 0.95] }, 'out'], [16, {}]] },
    { role: 'accent', type: 'path', d: 'M13.5 22C13.5 16.2 18.2 12 24 12S34.500 16.2 34.5 22Z' },
    { role: 'main', solid: true, type: 'line', pts: [[24, 21], [24, 15.5]], w: 2.6, glass: { detail: true }, pivot: [24, 21.5], k: [[0, {}, 'in'], [6, { r: -12 }, 'out'], [16, { r: 40 }, 'inOut'], [26, { r: 24 }, 'inOut'], [36, {}]] },
  ],
  // A drop of blood gathers and falls
  blood: [
    { role: 'main', type: 'path', d: DROPLET, pivot: [24, 43], k: [[0, {}, 'in'], [6, { dy: -3, s: [0.95, 1.06] }, 'in'], [14, { dy: 2, s: [1.08, 0.9] }, 'out'], [22, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[24, 24.5], [24, 35.5]], w: 3 }, { type: 'line', pts: [[18.5, 30], [29.5, 30]], w: 3 }], k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [14, { dy: 2.5 }, 'out'], [22, {}]] },
  ],
  // The backrest of a hospital bed is raised
  'hospital-bed': [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[33.5, 7], [33.5, 17]], w: 3.4 }, { type: 'line', pts: [[28.5, 12], [38.5, 12]], w: 3.4 }], glass: { solid: true }, cx: 33.5, cy: 12, k: pulse(14) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[5, 9], [5, 41.5]], w: 3.6 }, { type: 'line', pts: [[43, 27.5], [43, 41.5]], w: 3.6 }], glass: { solid: true } },
    { role: 'tint', type: 'rect', x: 7, y: 19.5, w: 16, h: 7.5, r: 3.4, rot: -28, pivot: [8.5, 30.5], k: [[0, {}, 'in'], [8, { r: 16 }, 'out'], [24, { r: -8 }, 'inOut'], [34, {}]] },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 29.5, w: 38, h: 7.5, r: 3.4 },
  ],
  // A runner in full stride
  running: [
    { role: 'main', solid: true, type: 'circle', cx: 30.5, cy: 8.5, r: 4.2, glass: { solid: true }, RUN },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[27, 15.5], [21.5, 27]], w: 3.6 }, { type: 'line', pts: [[27.5, 17], [19, 19.5], [15.5, 25]], w: 3.6 }, { type: 'line', pts: [[27.5, 17], [33.5, 21.5], [38.5, 18.5]], w: 3.6 }, { type: 'line', pts: [[21.5, 27], [28.5, 31.5], [26.5, 41.5]], w: 3.6 }, { type: 'line', pts: [[21.5, 27], [15.5, 33], [8, 33.5]], w: 3.6 }], glass: { rod: 5.2 }, RUN },
  ],
  // A water bottle is shaken: the water sloshes inside
  'water-bottle': [
    { role: 'tint', type: 'rect', x: 19, y: 4.5, w: 10, h: 8, r: 2.6, SWI },
    { role: 'main', overlap: true, type: 'rect', x: 15, y: 13, w: 18, h: 29.5, r: 6, SWI },
    { role: 'accent', type: 'curve', d: 'M16.5 24C19 22 21.5 22 24 24S29 26 31.5 24', w: 2.6, pivot: [24, 41.5], k: lag(swirl, 3, 1.6) },
  ],
  // A burger is put together: the patty, then the top of the bun
  burger: [
    { role: 'main', type: 'rect', x: 7, y: 33.5, w: 34, h: 8.5, r: 4.2 },
    { role: 'tint', type: 'rect', x: 4.5, y: 23.5, w: 39, h: 7.5, r: 3.7, k: stack(4) },
    { role: 'main', type: 'path', d: 'M7 20C7 12.8 14.6 7 24 7S41 12.8 41 20V21H7Z', k: stack(8) },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 16.5, cy: 14, r: 1.7 }, { type: 'circle', cx: 24, cy: 11.5, r: 1.7 }, { type: 'circle', cx: 31.5, cy: 14, r: 1.7 }], k: stack(8) },
  ],
  // A scoop of ice cream lands on its cone
  'ice-cream': [
    { role: 'tint', type: 'poly', pts: [[13.5, 22.5], [34.5, 22.5], [24, 44]], round: 2.2 },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 15.5, r: 11.5, pivot: [24, 27], k: touchDown },
    { role: 'accent', type: 'curve', d: 'M17 12.5C18 10 20.5 8.5 23 8.5', w: 2.6, pivot: [24, 27], k: touchDown },
  ],
  // A doughnut tumbles
  donut: [
    { role: 'main', type: 'path', fillRule: 'evenodd', d: circleD(24, 24, 17.5) + circleD(24, 24, 6), TUM },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[13.5, 16], [16, 13.5]], w: 2.6 }, { type: 'line', pts: [[30, 12], [33.5, 13.5]], w: 2.6 }, { type: 'line', pts: [[34.5, 25], [35.5, 28.5]], w: 2.6 }, { type: 'line', pts: [[26, 35], [29.5, 34]], w: 2.6 }, { type: 'line', pts: [[13, 28], [15, 31]], w: 2.6 }], TUM },
  ],
  // A glass of wine is swirled
  wine: [
    { role: 'main', type: 'line', pts: [[24, 27], [24, 41]], w: 3.4, SWI },
    { role: 'main', overlap: true, type: 'line', pts: [[16, 41.5], [32, 41.5]], w: 3.4, SWI },
    { role: 'main', overlap: true, type: 'path', d: 'M13 5.5H35V16C35 22.1 30.1 27 24 27S13 22.1 13 16Z', SWI },
    { role: 'accent', type: 'line', pts: [[15, 15], [33, 15]], w: 2.6, pivot: [24, 41.5], k: lag(swirl, 3, 1.8) },
  ],
  // A mug of beer is raised
  beer: [
    { role: 'tint', duo: true, type: 'curve', d: 'M33 19H36.5C39.5 19 42 21.5 42 24.5V29.5C42 32.5 39.5 35 36.5 35H33', w: 3.4, glass: { solid: true }, CHEERS },
    { role: 'main', type: 'rect', x: 9, y: 12, w: 24, h: 30, r: 4.5, CHEERS },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[15.5, 21.5], [15.5, 35]], w: 2.6 }, { type: 'line', pts: [[21, 21.5], [21, 35]], w: 2.6 }, { type: 'line', pts: [[26.5, 21.5], [26.5, 35]], w: 2.6 }], CHEERS },
    { role: 'tint', overlap: true, type: 'path', d: 'M7.5 13C7.5 9.5 10.5 7 14 7.5C15.5 5 19 4.5 21.5 6.5C24 4.5 28 5 29.5 7.5C32.5 7 34.5 9.5 34.5 12.5V15.5H7.5Z', CHEERS },
  ],
  // A hammer swings back and strikes
  hammer: [
    { role: 'tint', duo: true, type: 'line', pts: [[27, 21], [10, 38]], w: 4.4, glass: { solid: true }, STRIKE },
    { role: 'main', overlap: true, type: 'poly', pts: [[27.1, 5.3], [19.3, 13.1], [32.5, 26.3], [36.5, 26.3], [42.7, 20.9]], round: 2.4, STRIKE },
  ],
  // A spanner takes hold and turns
  wrench: [
    { role: 'main', type: 'line', pts: [[28.5, 19.5], [14.5, 33.5]], w: 6, glass: { rod: 7.6 }, TURN },
    { role: 'main', overlap: true, type: 'poly', pts: crescent([34.5, 13.5], 9, [40.5, 7.5], 5.6), round: 1.2, TURN },
    { role: 'main', overlap: true, type: 'circle', cx: 11.5, cy: 36.5, r: 6, TURN },
    { role: 'accent', type: 'circle', cx: 11.5, cy: 36.5, r: 2.2, TURN },
  ],
  // A screwdriver bites and drives the screw home
  screwdriver: [
    { role: 'main', type: 'line', pts: [[21.5, 26.5], [37, 11]], w: 3.6, glass: { solid: true }, DRIVE },
    { role: 'main', overlap: true, type: 'line', pts: [[34.5, 8.5], [39.5, 13.5]], w: 3.6, glass: { solid: true }, DRIVE },
    { role: 'main', overlap: true, type: 'poly', pts: [[4.1, 36.1], [16.1, 24.1], [23.9, 31.9], [11.9, 43.9]], round: 4.2, DRIVE },
    { role: 'accent', type: 'line', pts: [[10.5, 37.5], [17.5, 30.5]], w: 2.6, DRIVE },
  ],
  // A toolbox: its latch is flipped and the lid gives
  toolbox: [
    { role: 'tint', duo: true, type: 'curve', d: 'M16 17V12.5C16 10.6 17.6 9 19.5 9H28.5C30.4 9 32 10.6 32 12.5V17', w: 3.4, glass: { solid: true }, BOX },
    { role: 'main', type: 'rect', x: 5, y: 16.5, w: 38, h: 25.5, r: 5, BOX },
    { role: 'accent', type: 'line', pts: [[6.5, 26.5], [41.5, 26.5]], w: 2.6, BOX },
    { role: 'accent', type: 'rect', x: 20.5, y: 23, w: 7, h: 7.5, r: 1.8, k: [[4, {}, 'in'], [10, { dy: -3 }, 'out'], [18, { dy: 0.5 }, 'in'], [24, {}]] },
  ],
  // A candle is lit and its flame flickers
  candle: [
    { role: 'tint', type: 'path', d: 'M24 4.5C26.5 8 28.5 10 28.5 12.5C28.5 15 26.5 17 24 17S19.5 15 19.5 12.5C19.5 10 21.5 8 24 4.5Z', glass: { solid: true }, pivot: [24, 17], k: flicker },
    { role: 'main', type: 'line', pts: [[24, 17.5], [24, 21]], w: 2.6 },
    { role: 'main', overlap: true, type: 'rect', x: 15.5, y: 20.5, w: 17, h: 22.5, r: 4.2 },
    { role: 'accent', type: 'curve', d: 'M20.5 21.5V27C20.5 28.4 19.4 29.5 18 29.5', w: 2.6 },
  ],
  // A wedge of cheese, cut and set down
  cheese: [
    { role: 'main', type: 'poly', pts: [[5, 29], [35.5, 11], [43, 23.5], [43, 38.5], [5, 38.5]], round: 2.8, WOB },
    { role: 'accent', type: 'line', pts: [[6.5, 29], [42, 24]], w: 2.4, WOB },
    { role: 'accent', type: 'group', parts: [{ type: 'circle', cx: 15.5, cy: 33.5, r: 2.4 }, { type: 'circle', cx: 27, cy: 32, r: 2 }, { type: 'circle', cx: 35.5, cy: 33.5, r: 2.6 }, { type: 'circle', cx: 31, cy: 19.5, r: 2 }], WOB },
  ],
'''
for token, value in [('SYR, PUSH', SYR + ', ' + PUSH), ('SYR', SYR), ('RUN', RUN), ('WOB', WOB), ('TUM', TUM), ('SWI', SWI), ('CHEERS', CHEERS), ('STRIKE', STRIKE), ('TURN', TURN), ('DRIVE', DRIVE), ('BOX', BOX)]:
    ICONS = ICONS.replace(', ' + token + ' }', ', ' + value + ' }')

R, T = "'#ff3b5c'", "'#0aa5b8'"
COLORS = (
    f"  'heart-pulse': {R}, stethoscope: {T}, syringe: '#2160ff', tooth: {T}, lungs: '#ec4592', dna: '#8338ec', microscope: '#5a5cf0', virus: '#14c36a', mask: {T}, 'weight-scale': '#5a5cf0', blood: {R},\n"
    f"  'hospital-bed': '#2160ff', running: '#ff6b1a', 'water-bottle': '#2160ff', burger: '#f29a00', 'ice-cream': '#ec4592', donut: '#ec4592', wine: '#c2185b', beer: '#f2b400', hammer: '#6b6f80', wrench: '#6b6f80',\n"
    f"  screwdriver: '#ff6b1a', toolbox: '#ff4f5e', candle: '#f2b400', cheese: '#f2b400',\n"
)

USES = """  'heart-pulse': 'heart rate, a pulse, health, vital signs',
  stethoscope: 'a doctor, a check-up, a diagnosis, primary care',
  syringe: 'a vaccine, an injection, a blood test',
  tooth: 'a tooth, a dentist, dental care',
  lungs: 'lungs, breathing, respiratory health',
  dna: 'DNA, genetics, a lab test, ancestry',
  microscope: 'a microscope, research, a laboratory, look closely',
  virus: 'a virus, an infection, a threat, malware',
  mask: 'a face mask, protection, hygiene',
  'weight-scale': 'weight, a bathroom scale, body measurements',
  blood: 'blood, a blood donation, a blood type',
  'hospital-bed': 'a hospital bed, an inpatient, a ward, recovery',
  running: 'running, exercise, a workout, activity',
  'water-bottle': 'water, hydration, a drink bottle',
  burger: 'a burger, fast food, a meal',
  'ice-cream': 'ice cream, a dessert, a treat',
  donut: 'a doughnut, a sweet snack, a bakery',
  wine: 'wine, a drink, a bar, a celebration',
  beer: 'beer, a pub, a drink with friends',
  hammer: 'a hammer, build, repair, a tool',
  wrench: 'a spanner, a fix, maintenance, a setting for experts',
  screwdriver: 'a screwdriver, assemble, repair, tools',
  toolbox: 'a toolbox, tools, utilities, a kit',
  candle: 'a candle, light, calm, remembrance',
  cheese: 'cheese, dairy, a deli, food',
"""

SCORES = """  // ---------- health, food and life, second set ----------
  // two beats
  'heart-pulse': [h('heart-pulse', 5, 0.9), h('heart-pulse', 17, 0.75, 0, 0.94)],
  // lub-dub
  stethoscope: [h('stethoscope', 8, 0.9)],
  // the plunger goes down
  syringe: [h('syringe', 8, 0.9, [0.4, -0.4])],
  // tapped
  tooth: [h('tooth', 4, 0.9)],
  // a breath in
  lungs: [h('lungs', 4, 0.85)],
  // scanned
  dna: [h('dna', 8, 0.85)],
  // focused
  microscope: [h('microscope', 8, 0.9)],
  // blub
  virus: [h('virus', 6, 0.9)],
  // the loop snaps on
  mask: [h('mask', 16, 0.95)],
  // stepped on
  'weight-scale': [h('weight-scale', 6, 0.9)],
  // the drop falls
  blood: [h('blood', 14, 0.9)],
  // the backrest hums up
  'hospital-bed': [h('hospital-bed', 8, 0.85, -0.3)],
  // two footfalls
  running: [h('running', 6, 0.9, -0.4), h('running', 18, 0.9, 0.4, 1.06)],
  // slosh
  'water-bottle': [h('water-bottle', 6, 0.9)],
  // pressed together
  burger: [h('tick', 10, 0.3), h('burger', 22, 0.9)],
  // the scoop lands
  'ice-cream': [h('ice-cream', 14, 0.9)],
  // a bite
  donut: [h('donut', 6, 0.9)],
  // cheers
  wine: [h('wine', 6, 0.9)],
  // opened
  beer: [h('beer', 6, 0.9)],
  // the hammer falls
  hammer: [h('hammer', 14, 0.95)],
  // the ratchet turns
  wrench: [h('wrench', 6, 0.9)],
  // the screw goes in
  screwdriver: [h('screwdriver', 6, 0.9)],
  // the latch flips
  toolbox: [h('toolbox', 10, 0.95)],
  // a match is struck
  candle: [h('candle', 6, 0.9)],
  // sliced
  cheese: [h('cheese', 4, 0.9)],
"""

add('b27', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
