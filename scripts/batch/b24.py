"""Batch 24: media and devices."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from batchlib import add, source

SOUNDS = [
    ('skip-forward', 'The track-skip button of a portable CD player pressed.', "One single short plastic click followed by a tiny rising 'zip', a sixth of a second.", 0.18),
    ('skip-back', 'The previous-track button of a car stereo pressed.', "One single short soft click followed by a tiny falling 'zip', a sixth of a second.", 0.18),
    ('fast-forward', 'A cassette tape fast-forwarding.', 'One single short high whirr rising in pitch, about a quarter of a second.', 0.26),
    ('rewind', 'A cassette tape rewinding.', 'One single short high whirr falling in pitch, about a quarter of a second.', 0.26),
    ('stop', 'The stop key of an old tape recorder pressed.', 'One single short heavy mechanical clunk, a tenth of a second.', 0.14),
    ('record', 'A video camera starting to record.', "One single short soft 'bee-doop' start tone, a fifth of a second.", 0.22),
    ('playlist', 'A jukebox selecting a record.', 'One single short mechanical click and clack, a sixth of a second.', 0.18),
    ('equalizer', 'A bass drum hit once.', "One single short deep punchy 'boom', a sixth of a second.", 0.18),
    ('waveform', 'A sound engineer saying one test word into a microphone.', "One single short spoken 'check', about a quarter of a second.", 0.28),
    ('vinyl', 'The needle of a record player dropping onto a vinyl record.', 'One single short soft thump and crackle, about a quarter of a second.', 0.28),
    ('cassette', 'A cassette tape pushed into a deck and the door closed.', 'One single short plastic clack, a sixth of a second.', 0.16),
    ('film', 'A film camera advancing one frame.', 'One single short ratcheting wind, a fifth of a second.', 0.22),
    ('clapperboard', 'A film clapperboard snapped shut.', 'One single sharp wooden clap, a tenth of a second.', 0.12),
    ('tv', 'A television switched on with its remote and chiming.', 'One single short soft chime of two rising notes run together, about a quarter of a second.', 0.26),
    ('projector', 'The cooling fan of a projector spinning up.', 'One single short airy whirr rising in pitch, about a third of a second.', 0.34),
    ('speaker', 'A loudspeaker cone thumping with one bass note.', "One single short low round 'thump', a sixth of a second.", 0.18),
    ('camera-off', 'A compact camera powering down and its lens retracting.', 'One single short motor whirr falling in pitch, about a quarter of a second.', 0.26),
    ('headset', 'A call centre headset connecting to a call.', "One single short soft 'bloop' connection tone, a fifth of a second.", 0.2),
    ('aperture', 'The iris of a camera lens closing down.', "One single short soft metallic 'shink' of blades, a sixth of a second.", 0.16),
    ('images', 'Two glossy photographs slid over each other.', 'One single short smooth papery slide, a fifth of a second.', 0.2),
    ('webcam', 'A webcam turning on.', "One single short tiny electronic 'blip', a tenth of a second.", 0.1),
    ('tablet', 'A tablet computer unlocked.', "One single short soft glassy 'click-pop', a tenth of a second.", 0.12),
    ('router', 'A dial-up modem connecting.', 'One single short warbling electronic screech, about a quarter of a second.', 0.28),
    ('sim-card', 'A SIM card tray pushed into a phone.', 'One single short tiny metallic click, a tenth of a second.', 0.1),
    ('vr-headset', 'A virtual reality headset powering on.', "One single short futuristic 'vwoom' rising in pitch, about a third of a second.", 0.34),
]

HELPERS = '''
/** The disc every transport control sits on, and a symbol that is pushed the way it points. */
const DISC: Item = { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[8, {}, 'out'], [16, { s: 1.07 }, 'inOut'], [26, { s: 0.98 }, 'inOut'], [34, {}]] };
const push = (dir: 1 | -1, by = 0): Key[] => lag([[0, {}, 'in'], [6, { dx: -2.5 * dir, s: 0.84 }, 'out'], [14, { dx: 3.2 * dir, s: 1.16 }, 'inOut'], [24, { dx: -0.4 * dir, s: 0.98 }, 'inOut'], [32, {}]], by);
const CAMERA = 'M11.5 14.8H15.4C16.2 14.8 17 14.44 17.3 13.7L18.6 10.5C18.9 9.76 20.1 9.3 21.1 9.3H26.9C27.9 9.3 29.1 9.76 29.4 10.5L30.7 13.7C31 14.44 31.8 14.8 32.6 14.8H36.5C39.65 14.8 42.2 17.35 42.2 20.5V34.5C42.2 37.65 39.65 40.2 36.5 40.2H11.5C8.35 40.2 5.8 37.65 5.8 34.5V20.5C5.8 17.35 8.35 14.8 11.5 14.8Z';
'''

CLAP = "pivot: [7, 16.5], k: [[0, {}, 'in'], [8, { r: -22 }, 'in'], [14, { r: 2 }, 'out'], [20, {}]]"
ADV = "k: [[0, {}, 'in'], [6, { dy: 2 }, 'out'], [16, { dy: -5 }, 'in'], [24, { dy: 1 }, 'out'], [32, {}]]"
TURN = "cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: 6 }, 'out'], [20, { r: -90 }, 'inOut'], [30, { r: -90 }, 'inOut'], [44, {}]]"
VR = 'M11 14H37C40.3 14 43 16.7 43 20V28C43 31.3 40.3 34 37 34H31.5C30 34 28.7 33.2 28 31.9L26.6 29.5C25.4 27.5 22.6 27.5 21.4 29.5L20 31.9C19.3 33.2 18 34 16.5 34H11C7.7 34 5 31.3 5 28V20C5 16.7 7.7 14 11 14Z'

ICONS = '''
  // ---------- media and devices, second set ----------
  // On to the next track
  'skip-forward': [DISC,
    { role: 'accent', type: 'group', parts: [{ type: 'poly', pts: [[16.5, 16.5], [16.5, 31.5], [27.5, 24]], round: 1.6 }, { type: 'rect', x: 28.8, y: 16.5, w: 4.2, h: 15, r: 1.9 }], k: push(1) },
  ],
  // ...and back to the last one
  'skip-back': [DISC,
    { role: 'accent', type: 'group', parts: [{ type: 'poly', pts: [[31.5, 16.5], [31.5, 31.5], [20.5, 24]], round: 1.6 }, { type: 'rect', x: 15, y: 16.5, w: 4.2, h: 15, r: 1.9 }], k: push(-1) },
  ],
  // Two arrowheads run on, one after the other
  'fast-forward': [DISC,
    { role: 'accent', type: 'poly', pts: [[14, 17], [14, 31], [23.5, 24]], round: 1.5, k: push(1, 3) },
    { role: 'accent', type: 'poly', pts: [[24.5, 17], [24.5, 31], [34, 24]], round: 1.5, k: push(1) },
  ],
  // ...and run back
  rewind: [DISC,
    { role: 'accent', type: 'poly', pts: [[34, 17], [34, 31], [24.5, 24]], round: 1.5, k: push(-1, 3) },
    { role: 'accent', type: 'poly', pts: [[23.5, 17], [23.5, 31], [14, 24]], round: 1.5, k: push(-1) },
  ],
  // Stop: the square is pressed home
  stop: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[4, {}, 'in'], [8, { dy: 1 }, 'out'], [16, {}]] },
    { role: 'accent', type: 'rect', x: 17, y: 17, w: 14, h: 14, r: 3.2, cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { s: 0.75, r: -8 }, 'out'], [14, { s: 1.1, r: 4 }, 'inOut'], [22, {}]] },
  ],
  // Recording: the frame tightens and the light blinks
  record: [
    corner([[7, 16], [7, 7], [16, 7]], 2.5, 2.5), corner([[32, 7], [41, 7], [41, 16]], -2.5, 2.5), corner([[7, 32], [7, 41], [16, 41]], 2.5, -2.5), corner([[41, 32], [41, 41], [32, 41]], -2.5, -2.5),
    { role: 'main', solid: true, type: 'circle', cx: 24, cy: 24, r: 7.5, glass: { solid: true }, k: [[0, {}, 'in'], [4, { s: 0.7 }, 'out'], [10, { s: 1.15 }, 'inOut'], [16, { o: 0.3 }, 'linear'], [22, {}, 'linear'], [28, { o: 0.3 }, 'linear'], [34, {}]] },
  ],
  // A playlist: the titles are listed and the play mark jumps
  playlist: [
    pen([[6, 11], [31, 11]], drawOn(4, 8)), pen([[6, 21], [22, 21]], drawOn(8, 8)), pen([[6, 31], [17, 31]], drawOn(12, 6)),
    { role: 'main', solid: true, type: 'poly', pts: [[27.5, 24], [27.5, 41], [42, 32.5]], round: 2, glass: { solid: true }, k: [[10, {}, 'in'], [16, { dx: -2, s: 0.85 }, 'out'], [24, { dx: 2.5, s: 1.12 }, 'inOut'], [32, {}]] },
  ],
  // The bars of an equaliser jump to the beat
  equalizer: [
    ...([[5.5, 20], [16, 10], [26.5, 24], [37, 15]] as Pt[]).map(([x, y], i): Item => ({ role: i % 2 ? 'tint' : 'main', type: 'rect', x, y, w: 6.5, h: 42 - y, r: 3.2, origin: 'bottom', k: dance(i) })),
  ],
  // A voice, as a wave that ripples along
  waveform: [
    ...([[6, 3], [12, 8], [18, 13.5], [24, 6], [30, 15.5], [36, 9], [42, 4]] as Pt[]).map(([x, half], i): Item => ({ role: 'main', type: 'line', pts: [[x, 24 - half], [x, 24 + half]], w: 3.4, glass: { rod: 5 }, cx: x, cy: 24, k: dance(i) })),
  ],
  // A record takes the needle and turns
  vinyl: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5, k: [[0, {}, 'in'], [4, { s: 0.97 }, 'out'], [10, {}]] },
    { role: 'accent', type: 'group', parts: [{ type: 'curve', d: 'M24 12.5C30.35 12.5 35.5 17.65 35.5 24', w: 2.4 }, { type: 'curve', d: 'M24 35.5C17.65 35.5 12.5 30.35 12.5 24', w: 2.4 }], cx: 24, cy: 24, k: [[4, {}, 'linear'], [44, { r: 360 }]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 24, r: 4.2 },
  ],
  // A cassette goes in and its reels turn
  cassette: [
    { role: 'main', type: 'rect', x: 4, y: 9, w: 40, h: 30, r: 5.5, k: [[0, {}, 'in'], [6, { dy: -3 }, 'in'], [12, { dy: 1 }, 'out'], [18, {}]] },
    { role: 'accent', hole: true, type: 'rect', x: 10.5, y: 15, w: 27, h: 12.5, r: 6.2 },
    { role: 'accent', type: 'circle', cx: 17.5, cy: 21.3, r: 2.6, k: pulse(14) },
    { role: 'accent', type: 'circle', cx: 30.5, cy: 21.3, r: 2.6, k: pulse(22) },
    { role: 'accent', type: 'line', pts: [[15, 38], [17.5, 33], [30.5, 33], [33, 38]], w: 2.6 },
  ],
  // A strip of film advances a frame
  film: [
    { role: 'main', type: 'rect', x: 7, y: 5, w: 34, h: 38, r: 4.5, ADV },
    { role: 'accent', type: 'group', parts: [10.5, 19, 27.5, 36].flatMap((y) => [{ type: 'rect' as const, x: 10.5, y: y - 1.8, w: 4, h: 4.6, r: 1.2 }, { type: 'rect' as const, x: 33.5, y: y - 1.8, w: 4, h: 4.6, r: 1.2 }]), ADV },
    { role: 'accent', type: 'group', parts: [{ type: 'line', pts: [[18.5, 17.5], [29.5, 17.5]], w: 2.6 }, { type: 'line', pts: [[18.5, 30.5], [29.5, 30.5]], w: 2.6 }], ADV },
  ],
  // The clapper goes up and comes down: action
  clapperboard: [
    { role: 'tint', type: 'rect', x: 5, y: 8, w: 38, h: 8.5, r: 2.6, CLAP },
    { role: 'main', type: 'rect', x: 5, y: 18, w: 38, h: 24, r: 4.5, pivot: [24, 42], k: [[12, {}, 'in'], [15, { s: [1.02, 0.96] }, 'out'], [24, {}]] },
    { role: 'accent', type: 'line', pts: [[11, 26.5], [28, 26.5]], w: 2.6 },
    { role: 'accent', type: 'line', pts: [[11, 33.5], [21, 33.5]], w: 2.6 },
  ],
  // A television flickers on
  tv: [
    { role: 'main', type: 'line', pts: [[17, 4.5], [24, 12.5], [31, 4.5]], w: 3.2, glass: { solid: true }, pivot: [24, 12.5], k: swirl },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[14, 39.5], [12, 43.5]], w: 3.2 }, { type: 'line', pts: [[34, 39.5], [36, 43.5]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 12, w: 38, h: 28, r: 6 },
    { role: 'accent', type: 'rect', x: 10, y: 17, w: 20.5, h: 18, r: 3.6, k: [[0, {}, 'linear'], [4, { o: 0.3 }, 'linear'], [8, {}, 'linear'], [10, { o: 0.5 }, 'linear'], [14, {}]] },
    { role: 'accent', type: 'circle', cx: 36.5, cy: 21, r: 1.9 },
    { role: 'accent', type: 'circle', cx: 36.5, cy: 27.5, r: 1.9 },
  ],
  // A projector warms up: its lens glows and its vents breathe
  projector: [
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[11, 36], [11, 40.5]], w: 3.2 }, { type: 'line', pts: [[37, 36], [37, 40.5]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 13, w: 40, h: 23, r: 5.5, k: rattle },
    { role: 'accent', hole: true, type: 'circle', cx: 15.5, cy: 24.5, r: 6.5, k: pulse(4) },
    { role: 'accent', type: 'line', pts: [[28, 21], [38, 21]], w: 2.6, k: led(8) },
    { role: 'accent', type: 'line', pts: [[28, 27.5], [38, 27.5]], w: 2.6, k: led(12) },
  ],
  // A loudspeaker thumps twice
  speaker: [
    { role: 'main', type: 'rect', x: 11, y: 4.5, w: 26, h: 39, r: 5.5, k: [[0, {}, 'inOut'], [5, { dx: -0.8 }, 'inOut'], [10, { dx: 0.8 }, 'inOut'], [15, { dx: -0.6 }, 'inOut'], [22, {}]] },
    { role: 'accent', type: 'circle', cx: 24, cy: 13.5, r: 2.9 },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 29.5, r: 7.8, k: [[0, {}, 'in'], [5, { s: 1.2 }, 'out'], [10, { s: 0.95 }, 'inOut'], [15, { s: 1.15 }, 'out'], [22, {}]] },
  ],
  // The camera is switched off
  'camera-off': [
    { role: 'main', type: 'path', d: CAMERA, pivot: [24, 41], k: [[0, {}, 'in'], [6, { s: [1.04, 0.94] }, 'out'], [16, {}]] },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 27.5, r: 8.6 },
    slash([[7, 6], [41, 42.5]], 8),
  ],
  // A headset is put on and its microphone swings round
  headset: [
    { role: 'main', type: 'curve', d: 'M8.5 27V22C8.5 13.4 15.4 6.5 24 6.5S39.5 13.4 39.5 22V27', w: 3.6, glass: { rod: 5.4 }, k: putOn },
    { role: 'main', overlap: true, type: 'rect', x: 5, y: 24, w: 9, h: 14, r: 4, k: putOn },
    { role: 'main', overlap: true, type: 'rect', x: 34, y: 24, w: 9, h: 14, r: 4, k: putOn },
    { role: 'main', duo: true, type: 'curve', d: 'M38.5 38V39C38.5 41.2 36.7 43 34.5 43H28', w: 3, glass: { solid: true }, pivot: [38.5, 38], k: [[10, {}, 'in'], [16, { r: -10 }, 'out'], [26, { r: 4 }, 'inOut'], [34, {}]] },
    { role: 'main', solid: true, type: 'circle', cx: 26, cy: 43, r: 2.6, glass: { solid: true }, pivot: [38.5, 38], k: [[10, {}, 'in'], [16, { r: -10 }, 'out'], [26, { r: 4 }, 'inOut'], [34, {}]] },
  ],
  // The blades of an aperture close a stop
  aperture: [
    { role: 'main', type: 'circle', cx: 24, cy: 24, r: 17.5 },
    { role: 'accent', type: 'group', parts: [0, 60, 120, 180, 240, 300].map((a) => ({ type: 'line' as const, pts: [at(24, 24, 8, a).map((v) => +v.toFixed(2)) as Pt, at(24, 24, 15, a + 62).map((v) => +v.toFixed(2)) as Pt], w: 2.6 })), cx: 24, cy: 24, k: [[0, {}, 'in'], [6, { r: -10, s: 1.06 }, 'out'], [22, { r: 66, s: 0.9 }, 'inOut'], [30, { r: 60 }]] },
  ],
  // Several pictures: the top one is drawn forward
  images: [
    { role: 'tint', type: 'rect', x: 11, y: 5, w: 33, h: 27, r: 5.5, k: [[0, {}, 'in'], [6, { dx: 0.6, dy: -0.6 }, 'out'], [18, { dx: -1.2, dy: 1.2 }, 'inOut'], [34, {}]] },
    { role: 'main', type: 'rect', x: 4, y: 13, w: 33, h: 27, r: 5.5, k: [[0, {}, 'in'], [6, { dx: 1.5, dy: -1.5 }, 'out'], [18, { dx: -2, dy: 2 }, 'inOut'], [30, { dx: 0.4, dy: -0.4 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'line', pts: [[9, 34.5], [15.5, 27], [20.5, 31.5], [24.5, 28], [32, 34.5]], w: 2.6, k: [[0, {}, 'in'], [6, { dx: 1.5, dy: -1.5 }, 'out'], [18, { dx: -2, dy: 2 }, 'inOut'], [30, { dx: 0.4, dy: -0.4 }, 'inOut'], [38, {}]] },
    { role: 'accent', type: 'circle', cx: 13.5, cy: 21, r: 2.4, k: [[0, {}, 'in'], [6, { dx: 1.5, dy: -1.5 }, 'out'], [18, { dx: -2, dy: 2 }, 'inOut'], [30, { dx: 0.4, dy: -0.4 }, 'inOut'], [38, {}]] },
  ],
  // A webcam looks one way, then the other
  webcam: [
    { role: 'main', type: 'line', pts: [[24, 33.5], [24, 40]], w: 3.6 },
    { role: 'main', overlap: true, type: 'curve', d: 'M13 43C15.5 40.5 19.5 39.5 24 39.5S32.5 40.5 35 43', w: 3.6, glass: { rod: 5 } },
    { role: 'main', overlap: true, type: 'circle', cx: 24, cy: 19, r: 14.5 },
    { role: 'accent', hole: true, type: 'circle', cx: 24, cy: 19, r: 6.5, k: [[0, {}, 'inOut'], [8, { dx: -2 }, 'inOut'], [18, { dx: 2 }, 'inOut'], [28, {}]] },
    { role: 'main', solid: true, overlap: true, type: 'circle', cx: 24, cy: 19, r: 2.6, glass: { detail: true }, k: [[0, {}, 'inOut'], [8, { dx: -3.5 }, 'inOut'], [18, { dx: 3.5 }, 'inOut'], [28, {}]] },
  ],
  // A tablet is turned on its side and back
  tablet: [
    { role: 'main', type: 'rect', x: 7, y: 4, w: 34, h: 40, r: 5.5, TURN },
    { role: 'accent', type: 'line', pts: [[20, 38.5], [28, 38.5]], w: 2.6, TURN },
  ],
  // A router: its lights blink and the signal goes out
  router: [
    { role: 'main', duo: true, type: 'curve', d: 'M18.5 17C21.5 14.3 26.5 14.3 29.5 17', w: 3.2, glass: { rod: 4.8 }, k: drawOn(6, 6) },
    { role: 'main', duo: true, type: 'curve', d: 'M13.5 11.5C19.5 6 28.5 6 34.5 11.5', w: 3.2, glass: { rod: 4.8 }, k: drawOn(12, 8) },
    { role: 'main', type: 'group', parts: [{ type: 'line', pts: [[9, 27], [9, 19]], w: 3.2 }, { type: 'line', pts: [[39, 27], [39, 19]], w: 3.2 }], glass: { solid: true } },
    { role: 'main', overlap: true, type: 'rect', x: 4, y: 26.5, w: 40, h: 14.5, r: 5 },
    { role: 'accent', type: 'circle', cx: 11.5, cy: 33.8, r: 2, k: led(2) },
    { role: 'accent', type: 'circle', cx: 18, cy: 33.8, r: 2, k: led(6) },
    { role: 'accent', type: 'line', pts: [[28, 33.8], [37, 33.8]], w: 2.6 },
  ],
  // A SIM card is pushed home
  'sim-card': [
    { role: 'main', type: 'poly', pts: [[10, 5], [29, 5], [38, 14], [38, 43], [10, 43]], round: 3.2, k: lag(plugIn, 0, -1) },
    { role: 'accent', hole: true, type: 'rect', x: 16, y: 21.5, w: 16, h: 15, r: 3.4, k: lag(plugIn, 0, -1) },
    { role: 'accent', type: 'line', pts: [[24, 22.5], [24, 35.5]], w: 2.4, k: lag(plugIn, 0, -1) },
  ],
  // A headset is put on and another world comes up in its lenses
  'vr-headset': [
    { role: 'main', type: 'path', d: 'VR', k: putOn },
    { role: 'accent', type: 'circle', cx: 14.5, cy: 23, r: 3.4, k: lag(putOn, 0), },
    { role: 'accent', type: 'circle', cx: 33.5, cy: 23, r: 3.4, k: lag(putOn, 0), },
  ],
'''.replace('CLAP', CLAP).replace(', ADV }', ', ' + ADV + ' }').replace(', TURN }', ', ' + TURN + ' }').replace("'VR'", "'" + VR + "'")

P, I = "'#8338ec'", "'#5a5cf0'"
COLORS = (
    f"  'skip-forward': {P}, 'skip-back': {P}, 'fast-forward': {P}, rewind: {P}, stop: '#ff4f5e', record: '#ff3b5c', playlist: {P}, equalizer: '#14c36a', waveform: '#ec4592', vinyl: '#3b3f4c', cassette: '#f29a00',\n"
    f"  film: {I}, clapperboard: '#6b6f80', tv: {I}, projector: '#0aa5b8', speaker: '#6b6f80', 'camera-off': '#ff4f5e', headset: '#2160ff', aperture: {I}, images: '#14c36a', webcam: '#6b6f80', tablet: {I},\n"
    f"  router: '#2160ff', 'sim-card': '#f2b400', 'vr-headset': {P},\n"
)

USES = """  'skip-forward': 'the next track, skip ahead',
  'skip-back': 'the previous track, skip back',
  'fast-forward': 'fast forward, speed up',
  rewind: 'rewind, go back, slow down',
  stop: 'stop playback, end',
  record: 'record, a screen recording, live capture',
  playlist: 'a playlist, a queue, up next',
  equalizer: 'an equaliser, sound levels, now playing',
  waveform: 'a waveform, audio, a voice note, speech',
  vinyl: 'a record, an album, music',
  cassette: 'a cassette, a tape, a mixtape, retro audio',
  film: 'film, a movie, a reel, video frames',
  clapperboard: 'a clapperboard, a scene, action, video production',
  tv: 'a television, a show, streaming on a big screen',
  projector: 'a projector, a presentation on a wall, a cinema',
  speaker: 'a loudspeaker, audio output, a sound system',
  'camera-off': 'camera off, no photos, a camera that is disabled',
  headset: 'a headset, customer support, a call agent, gaming audio',
  aperture: 'an aperture, a shutter, exposure, a photo setting',
  images: 'images, a gallery, several photos',
  webcam: 'a webcam, a video call camera',
  tablet: 'a tablet, a slate, a large touch screen',
  router: 'a router, a modem, home Wi-Fi',
  'sim-card': 'a SIM card, a mobile plan, a carrier',
  'vr-headset': 'a VR headset, virtual reality, an immersive view',
"""

SCORES = """  // ---------- media and devices, second set ----------
  'skip-forward': [h('skip-forward', 6, 0.9, [0, 0.4])],
  'skip-back': [h('skip-back', 6, 0.9, [0, -0.4])],
  // the tape runs on, and back
  'fast-forward': [h('fast-forward', 6, 0.9, [-0.3, 0.5])],
  rewind: [h('rewind', 6, 0.9, [0.3, -0.5])],
  // the key goes down
  stop: [h('stop', 6, 0.95)],
  // recording
  record: [h('record', 4, 0.9)],
  // the next record is chosen
  playlist: [h('playlist', 16, 0.9, 0.3)],
  // two kicks
  equalizer: [h('equalizer', 9, 0.9), h('equalizer', 15, 0.7, 0, 1.08)],
  // check
  waveform: [h('waveform', 9, 0.9)],
  // the needle drops
  vinyl: [h('vinyl', 4, 0.9)],
  // the tape goes in
  cassette: [h('cassette', 12, 0.95)],
  // wound on a frame
  film: [h('film', 6, 0.9)],
  // action
  clapperboard: [h('clapperboard', 14, 0.95)],
  // it comes on
  tv: [h('tv', 4, 0.9)],
  // the fan spins up
  projector: [h('projector', 4, 0.9)],
  // two thumps
  speaker: [h('speaker', 5, 0.9), h('speaker', 15, 0.75, 0, 0.94)],
  // the lens goes in
  'camera-off': [h('camera-off', 6, 0.9)],
  // connected
  headset: [h('headset', 16, 0.9)],
  // the blades close
  aperture: [h('aperture', 6, 0.9)],
  // one photo over another
  images: [h('images', 6, 0.9, [0.3, -0.3])],
  // on
  webcam: [h('webcam', 8, 0.9)],
  // unlocked
  tablet: [h('tablet', 6, 0.9)],
  // connecting
  router: [h('router', 7, 0.85)],
  // home
  'sim-card': [h('sim-card', 16, 0.95)],
  // powering up
  'vr-headset': [h('vr-headset', 6, 0.9)],
"""

add('b24', icons=ICONS, colors=COLORS, uses=USES, scores=SCORES, helpers=HELPERS, sources=''.join(source(*s) for s in SOUNDS))
