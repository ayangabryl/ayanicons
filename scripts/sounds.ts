// Each icon's sound, scored to its motion. Short one-shot recordings are generated once (ElevenLabs sound effects,
// kept in sound/src), cut to their first clean moment, then placed on the icon's own frames, panned with its movement
// and mixed to sound/<icon>.mp3. Nothing sounds that does not move, and nothing rings on after the motion ends.
// Run with ELEVENLABS_API_KEY set. `--only bell,send` limits the icons; sources already on disk are not made again.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { names } from '../src/render';

const FPS = 60, MAX = 1.9, TAIL = 0.14;
const DRY = 'Recorded very close and completely dry: no reverb, no echo, no room, no music, no background noise.';
/** The one-shots: [prompt, seconds to generate, seconds kept]. Each is one event; the kept part is all the mix uses. */
const SOURCES: Record<string, [string, number, number]> = {
  ding: [`One gentle strike of a small polished brass desk bell: a bright, clear, sweet ding. ${DRY}`, 1, 0.5],
  whoosh: [`A paper plane gliding quickly past the microphone: a soft, airy, smooth whoosh that rises and fades. ${DRY}`, 0.8, 0.45],
  tick: [`One tiny soft tick, like a fingernail tapping a wooden desk once. Warm, rounded, extremely short. ${DRY}`, 0.5, 0.1],
  thump: [`One single deep soft heartbeat thump: a warm, round, muffled low thud. Only one beat. ${DRY}`, 0.6, 0.28],
  'lid-lift': [`The light metal lid of a small tin bin being lifted: one quick soft metallic scrape. ${DRY}`, 0.7, 0.28],
  'lid-drop': [`The light metal lid of a small tin bin dropping shut: one short dull clank that stops at once, no rattle. ${DRY}`, 0.6, 0.18],
  shutter: [`One crisp mechanical shutter click of a film camera: a tight two-part click-clack, no motor. ${DRY}`, 0.5, 0.24],
  swish: [`One quick confident pen stroke on smooth paper: a short soft swish in a single flick. ${DRY}`, 0.5, 0.24],
  chime: [`One soft positive confirmation chime: a single glassy marimba-like note, warm and bright, with a short gentle tail. ${DRY}`, 0.9, 0.55],
  'coin-ting': [`A thumbnail flicking one coin into the air: a single short bright metallic ting. It stops quickly, with no long ringing and no landing. ${DRY}`, 0.5, 0.22],
  'coin-clink': [`One coin dropped flat onto a wooden table: a single short solid clink that stops immediately. No bounce, no spin, no wobble. ${DRY}`, 0.5, 0.16],
  pop: [`One small soft bubbly pop, like a tiny bubble popping. Round, cute, very short. ${DRY}`, 0.5, 0.16],
  paper: [`One sheet of paper sliding quickly across another sheet: a short soft papery slide. ${DRY}`, 0.5, 0.28],
  envelope: [`A paper envelope flap being opened once: a short soft crisp paper unfold. ${DRY}`, 0.6, 0.32],
  latch: [`One small metal clasp of a briefcase flicking open: a single neat metallic click. ${DRY}`, 0.5, 0.14],
  padlock: [`A small padlock snapping shut: one crisp solid metallic click-clack. ${DRY}`, 0.5, 0.2],
  swipe: [`A plastic bank card swiped once through a card reader: a short smooth plastic slide. ${DRY}`, 0.5, 0.28],
  flap: [`A small cardboard tag swinging once on a string: one soft light cardboard flutter. ${DRY}`, 0.5, 0.22],
  thud: [`One small soft thud of a light object landing on a wooden table. Low, rounded, short. ${DRY}`, 0.5, 0.2],
  rise: [`One short airy swoosh with a rising pitch, like something light flicked upward. Smooth and soft. ${DRY}`, 0.5, 0.34],
  fall: [`One short airy swoosh with a falling pitch, like something light dropping quickly. Smooth and soft. ${DRY}`, 0.5, 0.34],
  ratchet: [`A small mechanical ratchet turned briefly: a quick run of five tiny even clicks. ${DRY}`, 0.5, 0.34],
  sparkle: [`One short magical twinkle: a bright, delicate, glassy shimmer of tiny high bells. ${DRY}`, 0.7, 0.45],
  zap: [`One short crisp electric zap, like a small spark jumping. Bright and snappy. ${DRY}`, 0.5, 0.26],
  'phone-ring': [`One short burst of a classic desk telephone bell ringing: brrring, bright and quick. ${DRY}`, 0.6, 0.42],
  scan: [`One short soft rising and falling electronic sweep, like a gentle sonar scan. Smooth, round, quiet. ${DRY}`, 0.6, 0.5],
  door: [`A small wooden door opening once: a short soft wooden creak. ${DRY}`, 0.6, 0.34],
  key: [`One soft press of a single mechanical keyboard key: a short muted clack. ${DRY}`, 0.5, 0.1],
  blip: [`One soft pleasant interface blip: a short round sine-like tone, friendly and clean. ${DRY}`, 0.5, 0.18],
  mallet: [`One single soft note struck on a wooden xylophone: warm, round, short. ${DRY}`, 0.5, 0.3],
  glow: [`One short warm shimmering swell, like soft light growing brighter: a gentle airy hum that rises and fades. ${DRY}`, 0.8, 0.6],
  'cart-roll': [`A metal shopping cart pushed a short way on a smooth floor: a brief soft roll of wheels with a light metal rattle. ${DRY}`, 0.6, 0.45],
  'folder-flap': [`A paper file folder flipped open once: a short soft cardboard flap. ${DRY}`, 0.5, 0.28],
  clink: [`Two small metal chain links knocked together once: a single short bright clink. ${DRY}`, 0.5, 0.18],
  printer: [`A small thermal receipt printer feeding out a short strip of paper: one brief soft mechanical buzz. ${DRY}`, 0.5, 0.34],
  dart: [`One dart hitting a cork dartboard: a single short solid thunk. ${DRY}`, 0.5, 0.18],
  cloth: [`A small cloth flag snapping once in a breeze: one soft fabric flutter. ${DRY}`, 0.5, 0.3],
  snap: [`The press stud of a leather wallet snapping shut: one small crisp snap. ${DRY}`, 0.5, 0.14],
  switch: [`One light switch flicked on: a single small plastic click. ${DRY}`, 0.5, 0.1],
  fader: [`A plastic slider on a mixing desk pushed a short way: one smooth soft plastic slide. ${DRY}`, 0.5, 0.28],
  clang: [`A soft knock on a small metal shield: one muted, rounded metallic tap, not harsh. ${DRY}`, 0.5, 0.26],
  button: [`One soft rubber button on a media player pressed once: a short muted click. ${DRY}`, 0.5, 0.1],
  tone: [`One short mellow beep from a small speaker: a soft round sine tone. ${DRY}`, 0.5, 0.2],
  tap: [`A finger tapping the head of a microphone once: a soft dull thump with a little air. ${DRY}`, 0.5, 0.15],
  charge: [`One short rising electronic power-up tone, smooth and soft, like a device starting to charge. ${DRY}`, 0.6, 0.45],
  beep: [`One short clean beep of a shop barcode scanner. ${DRY}`, 0.5, 0.14],
  vibrate: [`A phone vibrating once on a wooden table: one short low buzz. ${DRY}`, 0.5, 0.3],
  note: [`One soft single piano note, middle register, short and warm. ${DRY}`, 0.6, 0.4],
  bass: [`One soft deep bass drum hit, muffled and round, as heard through headphones. ${DRY}`, 0.5, 0.25],
  breeze: [`One short soft gust of wind passing: a gentle airy breath. ${DRY}`, 0.7, 0.5],
  rustle: [`A paper shopping bag swinging once: one short soft paper rustle. ${DRY}`, 0.5, 0.3],
  shopbell: [`A small brass bell above a shop door jingling once as the door opens: one short bright jingle. ${DRY}`, 0.6, 0.4],
  engine: [`A small delivery van pulling away: one short soft engine rev that rises a little. ${DRY}`, 0.7, 0.5],
  cardboard: [`A cardboard box set down on a table: one soft hollow thud. ${DRY}`, 0.5, 0.22],
  tear: [`A paper ticket torn once along its perforation: one short crisp rip. ${DRY}`, 0.5, 0.25],
  keyturn: [`A key turning once in a door lock: a short metallic click and clunk. ${DRY}`, 0.5, 0.26],
  stone: [`A small stone block set down on a stone floor: one short low knock. ${DRY}`, 0.5, 0.18],
  fanfare: [`A very short triumphant brass stab: two quick bright trumpet notes, ta-da. ${DRY}`, 0.7, 0.5],
  alarm: [`A small twin-bell alarm clock ringing briefly: a short bright metallic rattle. ${DRY}`, 0.6, 0.45],
  sand: [`Fine dry sand pouring briefly inside a glass: a short soft hiss. ${DRY}`, 0.6, 0.45],
  rain: [`A few raindrops pattering on a window: three or four soft separate drops. ${DRY}`, 0.7, 0.55],
  whump: [`An umbrella popping open: one soft fabric whump. ${DRY}`, 0.5, 0.25],
  jet: [`A small aeroplane taking off and passing overhead: a short smooth rushing whoosh. ${DRY}`, 0.8, 0.55],
  horn: [`A small friendly car horn: two short beeps close together. ${DRY}`, 0.6, 0.4],
  pour: [`Hot coffee poured briefly into a ceramic cup: a short soft liquid trickle. ${DRY}`, 0.7, 0.5],
  flame: [`A small flame flaring up: one soft whoosh with a faint crackle. ${DRY}`, 0.6, 0.42],
  drip: [`A single drop of water falling into still water: one clear, round plip. ${DRY}`, 0.5, 0.24],
  leaves: [`A small leafy branch stirring in a breeze: one short soft rustle of leaves. ${DRY}`, 0.6, 0.4],
  scuttle: [`A small insect scuttling quickly across paper: a very short dry skitter of tiny legs. ${DRY}`, 0.5, 0.36],
  whir: [`A tiny electric motor spinning briefly: one short soft whir. ${DRY}`, 0.6, 0.5],
  socket: [`An electrical plug pushed firmly into a wall socket: one short solid click. ${DRY}`, 0.5, 0.15],
  launch: [`A small rocket igniting and lifting off: a short rising roar and whoosh. ${DRY}`, 0.8, 0.55],
  bubble: [`Two or three bubbles rising in a glass of liquid: a short soft bubbling. ${DRY}`, 0.6, 0.4],
  shout: [`One short blare from a hand megaphone: a quick bright honk. ${DRY}`, 0.6, 0.38],
  popper: [`A party popper going off: one short sharp pop. ${DRY}`, 0.5, 0.2],
  squeak: [`A rubber balloon rubbed once with a finger: one short soft squeak. ${DRY}`, 0.5, 0.3],
  page: [`One page of a book turned: a single soft paper flip. ${DRY}`, 0.5, 0.3],
  lens: [`A camera lens zooming: one short smooth mechanical whir that rises in pitch. ${DRY}`, 0.5, 0.36],
  snip: [`A pair of scissors closing once: one crisp metallic snip. ${DRY}`, 0.5, 0.18],
  rub: [`A rubber eraser rubbing on paper: three quick short soft rubbing strokes. ${DRY}`, 0.7, 0.5],
  paint: [`A wet paintbrush making one stroke across paper: a short soft smooth swipe. ${DRY}`, 0.6, 0.4],
  activity: [`A hospital heart monitor: one short clean beep. ${DRY}`, 0.5, 0.18],
  pill: [`One pill rattling in a small plastic bottle: one short dry rattle. ${DRY}`, 0.5, 0.25],
  bandage: [`A sticking plaster peeled from its backing: one short soft sticky rip. ${DRY}`, 0.5, 0.25],
  medical: [`The plastic clasp of a first-aid box snapping open: one short firm snap. ${DRY}`, 0.5, 0.16],
  'graduation-cap': [`A graduation cap thrown up in the air: one short soft fabric whoosh. ${DRY}`, 0.5, 0.4],
  ruler: [`A fingernail run quickly along the notches of a ruler: one short fast ratcheting zip. ${DRY}`, 0.5, 0.35],
  dumbbell: [`A dumbbell set down on a rubber gym mat: one heavy soft thud with a faint metal clank. ${DRY}`, 0.5, 0.28],
  ball: [`A basketball bouncing once on a wooden court: one firm rubbery bounce. ${DRY}`, 0.5, 0.2],
  bicycle: [`A bicycle bell rung once: one bright short ring-ring. ${DRY}`, 0.5, 0.4],
  anchor: [`A ship's anchor chain running out: one short heavy chain rattle. ${DRY}`, 0.5, 0.4],
  tree: [`Wind passing through a leafy tree: one short soft rustling swell. ${DRY}`, 0.5, 0.45],
  mountain: [`Wind over a high mountain ridge: one soft low hollow gust. ${DRY}`, 0.5, 0.5],
  bed: [`Someone flopping onto a soft bed: one soft muffled mattress 'whumpf'. ${DRY}`, 0.5, 0.3],
  'door-open': [`A wooden front door swinging open on its hinges: one short creak. ${DRY}`, 0.5, 0.45],
  monitor: [`An old computer monitor powering on: one short soft electric 'bwoom'. ${DRY}`, 0.5, 0.4],
  gamepad: [`The buttons of a video game controller pressed fast: three quick plastic clicks. ${DRY}`, 0.5, 0.35],
  keyboard: [`Fast typing on a mechanical keyboard: four quick key clacks. ${DRY}`, 0.5, 0.5],
  mouse: [`The scroll wheel of a computer mouse rolled: a short run of soft ratchety clicks. ${DRY}`, 0.5, 0.35],
  watch: [`A smartwatch notification on the wrist: one short soft double buzz, 'bzz-bzz'. ${DRY}`, 0.5, 0.35],
  radio: [`An old radio being tuned: one short burst of static. ${DRY}`, 0.5, 0.45],
  glasses: [`A pair of spectacles unfolded: two tiny plastic hinge clicks. ${DRY}`, 0.5, 0.25],
  layout: [`A panel sliding into place in an app window: one short soft mechanical slide and click. ${DRY}`, 0.5, 0.25],
  sidebar: [`A side drawer panel sliding open: one short soft whoosh-slide. ${DRY}`, 0.5, 0.28],
  kanban: [`A paper card slapped onto a cork board: one short soft card slap. ${DRY}`, 0.5, 0.16],
  browser: [`A web page finishing loading: one short soft airy 'whip' and tick. ${DRY}`, 0.5, 0.3],
  fingerprint: [`A phone fingerprint sensor recognising a finger: one short soft confirming 'blip-blip'. ${DRY}`, 0.5, 0.25],
  scanner: [`The light bar of a flatbed scanner passing: one short soft electronic hum that rises and falls. ${DRY}`, 0.5, 0.45],
  barcode: [`A handheld barcode scanner reading a label: a tiny trigger click then one quick high beep. ${DRY}`, 0.5, 0.25],
  contactless: [`A contactless card payment accepted at a terminal: one short pleasant two-note beep. ${DRY}`, 0.5, 0.3],
  bluetooth: [`A wireless earbud pairing: one short soft rising two-tone chirp. ${DRY}`, 0.5, 0.3],
  signal: [`A mobile phone finding network: four quick soft ascending pips. ${DRY}`, 0.5, 0.4],
  cast: [`A video being sent to a TV: one short soft upward whoosh ending in a ping. ${DRY}`, 0.5, 0.35],
  power: [`A machine powering on: one short soft rising hum with a click. ${DRY}`, 0.5, 0.4],
  'bell-off': [`A small bell muffled by a hand: one short dull damped 'tunk'. ${DRY}`, 0.5, 0.2],
  'mic-off': [`A microphone switched off: one short soft electronic 'thup' as it cuts out. ${DRY}`, 0.5, 0.2],
  help: [`A curious questioning sound, no voice: one short rising two-note synth blip. ${DRY}`, 0.5, 0.3],
  alert: [`A warning alert: one short urgent double low buzz. ${DRY}`, 0.5, 0.3],
  ban: [`An action being denied: one short low blunt 'bzzt'. ${DRY}`, 0.5, 0.2],
  error: [`An error message appearing: one short descending two-tone 'bu-dum'. ${DRY}`, 0.5, 0.3],
  gauge: [`A car engine revved once quickly: one short rev up. ${DRY}`, 0.5, 0.4],
  robot: [`A small friendly robot saying hello: one short cute two-note 'bee-boo' chirp. ${DRY}`, 0.5, 0.3],
  infinity: [`A ribbon twirled once in a figure of eight: one short smooth looping swoosh. ${DRY}`, 0.5, 0.5],
  'trending-up': [`A rising success sound: one short bright ascending three-note arpeggio. ${DRY}`, 0.5, 0.4],
  'trending-down': [`A falling result sound: one short soft descending three-note arpeggio. ${DRY}`, 0.5, 0.4],
  history: [`A clock wound backwards quickly: one short fast reverse ratchet whir. ${DRY}`, 0.5, 0.4],
  voicemail: [`An answering machine: one clear single beep. ${DRY}`, 0.5, 0.35],
  cash: [`A crisp banknote snapped tight between two hands: one short paper snap. ${DRY}`, 0.5, 0.2],
  scale: [`A brass balance scale tipping and settling: two soft metallic clinks. ${DRY}`, 0.5, 0.3],
  accessibility: [`A friendly interface tone: one short warm two-note major chime. ${DRY}`, 0.5, 0.35],
  gem: [`A cut diamond catching the light: one short crystalline 'ting' with a shimmer. ${DRY}`, 0.5, 0.4],
  lifebuoy: [`A rubber life ring landing on water: one short soft splash. ${DRY}`, 0.5, 0.35],
  feather: [`A feather quill scratching a quick flourish on parchment: one short light scratch. ${DRY}`, 0.5, 0.3],
  dice: [`One die rolled on a wooden table: a short tumbling rattle that stops. ${DRY}`, 0.5, 0.45],
  locate: [`A GPS locking onto a position: one short sonar ping with a soft confirming tick. ${DRY}`, 0.5, 0.35],
  navigation: [`A sat-nav starting a journey: one short bright upward swoosh and blip. ${DRY}`, 0.5, 0.35],
  route: [`A route being plotted between two points: a short 'tick-tick-tick' ending in a ding. ${DRY}`, 0.5, 0.45],
  sofa: [`Someone sinking into a leather sofa: one short soft cushion squeak and puff. ${DRY}`, 0.5, 0.35],
  lamp: [`The pull-chain switch of a lamp: one short metallic click-clack. ${DRY}`, 0.5, 0.2],
  flower: [`A flower blooming in a cartoon: one short soft unfolding 'pwoop' with a tiny chime. ${DRY}`, 0.5, 0.35],
  paw: [`A dog's paw patting a wooden floor: two quick soft pats. ${DRY}`, 0.5, 0.25],
  apple: [`A crisp bite taken out of an apple: one short juicy crunch. ${DRY}`, 0.5, 0.3],
  pizza: [`A slice of hot pizza pulled away from the pie: one short soft stretchy pull. ${DRY}`, 0.5, 0.3],
  cake: [`Blowing out a birthday candle: one short soft puff of breath. ${DRY}`, 0.5, 0.3],
  'arrow-up-right': [`A folded paper plane thrown up and away to the right, passing the microphone. One single short airy whoosh, about a quarter of a second, that rises in pitch as it leaves. Light and soft, with no impact at the end. ${DRY}`, 0.5, 0.3],
  'arrow-up-left': [`A small foam dart flicked upward off a fingertip. One single short springy 'thwip', about a fifth of a second, bright and quick, rising slightly in pitch. No landing. ${DRY}`, 0.5, 0.24],
  'arrow-down-right': [`One playing card slid quickly down across a felt card table. One single short smooth sliding swish, about a quarter of a second, falling in pitch, soft and dry. ${DRY}`, 0.5, 0.28],
  'arrow-down-left': [`A cloth napkin whipped once downward through the air. One single short soft 'fwup' of fabric cutting the air, about a quarter of a second, falling in pitch. ${DRY}`, 0.5, 0.28],
  'chevrons-right': [`A stiff paper index card flicked once with a fingernail. One single very short crisp papery flick, a tenth of a second, bright with a tiny snap. ${DRY}`, 0.5, 0.12],
  'chevrons-left': [`One wooden abacus bead slid along its wire until it stops against the next. One single very short dry wooden slide and tick, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'chevrons-up': [`One thin plastic slat of a window blind snapped upward. One single very short light plastic snap, a tenth of a second, bright and thin. ${DRY}`, 0.5, 0.12],
  'chevrons-down': [`One wooden domino tipping over flat onto a wooden table. One single very short low woody clack, a tenth of a second, dull and round. ${DRY}`, 0.5, 0.12],
  'chevrons-up-down': [`A spring-loaded lever on a control panel pulled open and let go. One short elastic 'boing' that ends in a small firm click, about a quarter of a second. ${DRY}`, 0.5, 0.3],
  'corner-down-right': [`A sharp graphite pencil drawn quickly along a ruler on thick paper. One single short steady scratch of graphite, about a quarter of a second, ending with a soft clean stop. ${DRY}`, 0.5, 0.26],
  'corner-up-left': [`A felt-tip marker drawn in one quick stroke across a glossy whiteboard. One single short smooth marker stroke with a faint squeak, about a quarter of a second, ending cleanly. ${DRY}`, 0.5, 0.26],
  'rotate-cw': [`The focus ring of a metal camera lens twisted a quarter turn. One short smooth twist with fine even ratchet clicks, about a third of a second, ending in a firm stop. ${DRY}`, 0.5, 0.34],
  'rotate-ccw': [`The dial of a combination safe turned back a quarter turn. One short run of fine soft metallic clicks, about a third of a second, slowing down to a stop. ${DRY}`, 0.5, 0.34],
  repeat: [`A cassette deck reversing direction by itself at the end of a tape side. One short mechanical 'ka-chunk' followed by a very brief soft whir, about a third of a second in all. ${DRY}`, 0.5, 0.36],
  shuffle: [`A deck of playing cards riffle-shuffled once on a table. One short fluttering riffle of card edges, about a third of a second, crisp and papery, ending as the cards settle. ${DRY}`, 0.5, 0.36],
  maximize: [`A wooden sash window slid fully open in its frame. One short smooth wooden slide, about a quarter of a second, rising slightly in pitch and ending with a soft bump at the top. ${DRY}`, 0.5, 0.3],
  minimize: [`A small wooden desk drawer pushed shut. One short wooden slide ending in a soft, solid thud as it closes, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'arrow-to-top': [`A small wooden mallet tapping the underside of a wooden shelf. One single short solid knock, a tenth of a second, dry wood on wood. ${DRY}`, 0.5, 0.14],
  'arrow-to-bottom': [`A rubber stamp brought down firmly onto a desk pad. One single short dull thud with a soft rubbery edge, a tenth of a second. ${DRY}`, 0.5, 0.16],
  merge: [`The two halves of a metal jacket zipper pulled together into one. One short zip, about a quarter of a second, rising in pitch and ending in a soft stop. ${DRY}`, 0.5, 0.28],
  split: [`A dry wooden twig snapped in two between the hands. One single short clean dry snap, a tenth of a second, with a tiny woody crack. ${DRY}`, 0.5, 0.14],
  'turn-right': [`A toy car's rubber tyre squeaking round a tight corner on a polished wooden floor. One single short rubbery squeak, about a quarter of a second, rising in pitch. ${DRY}`, 0.5, 0.28],
  'turn-left': [`A skateboard wheel carving one tight turn on smooth concrete. One single short gritty rolling 'shrrk', about a quarter of a second, falling slightly in pitch. ${DRY}`, 0.5, 0.28],
  enter: [`The large Enter key of a heavy mechanical keyboard pressed down and released. One single deep satisfying clack with a faint spring return, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  signpost: [`A metal street sign turning on its pole in a gust of wind. One short metallic creak, about a third of a second, as it swings round and settles. ${DRY}`, 0.5, 0.36],
  add: [`A small round magnet snapping onto a steel fridge door. One single short bright click-thunk, a tenth of a second, tight and metallic. ${DRY}`, 0.5, 0.14],
  remove: [`A small cork pulled out of a tiny glass bottle. One single short soft hollow 'thup', a tenth of a second. ${DRY}`, 0.5, 0.14],
  'plus-square': [`A wooden toy block dropped into a small wooden box. One single short hollow woody knock, a tenth of a second. ${DRY}`, 0.5, 0.16],
  'check-double': [`A ballpoint pen making one small tick on a paper form. One single very short light scratch-flick, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'select-all': [`The button on top of a retractable ballpoint pen clicked once. One single very short crisp plastic click, less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  grip: [`A rubber-coated tool handle gripped tightly in a fist. One single short soft rubbery squeeze with a faint creak, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  duplicate: [`One sheet of thick paper peeled off a stack and laid down beside it. One short papery slide followed at once by a soft pat, about a quarter of a second in all. ${DRY}`, 0.5, 0.28],
  paste: [`A sheet of paper slapped flat onto a hardboard clipboard. One single short papery slap, a tenth of a second, flat and dry. ${DRY}`, 0.5, 0.16],
  highlighter: [`A fat fluorescent highlighter pen dragged across a printed page. One single soft squeaky felt stroke, about a third of a second, even and smooth. ${DRY}`, 0.5, 0.34],
  export: [`A sheet of paper pulled quickly out of a printer tray. One single short papery zip, about a fifth of a second, sliding away. ${DRY}`, 0.5, 0.22],
  import: [`A sheet of paper slid down into a cardboard folder. One short soft papery slide that ends in a light tap as it reaches the bottom, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'star-half': [`A small brass bell, half muffled by a fingertip, tapped with a pencil. One single short dulled 'tink', a fifth of a second, bright at first and cut short. ${DRY}`, 0.5, 0.2],
  'star-off': [`A small cymbal gripped tight in a hand and tapped with a felt mallet. One single short choked 'tsk', a tenth of a second, with no ring after it. ${DRY}`, 0.5, 0.14],
  bookmarks: [`A silk ribbon bookmark flicked down between the pages of a thick book. One single short soft cloth flick with a light papery tap, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'pin-off': [`A push pin pulled out of a cork notice board. One single short dry squeaky pop, a tenth of a second. ${DRY}`, 0.5, 0.14],
  pointer: [`A fingertip pressing a soft rubber button on a television remote control. One single short soft dull click, a tenth of a second. ${DRY}`, 0.5, 0.12],
  pinch: [`Two fingertips sliding together across a glass screen. One single short soft squeaky rub, about a fifth of a second, falling slightly in pitch. ${DRY}`, 0.5, 0.22],
  'long-press': [`The flash unit of a compact camera charging up. One single thin electronic whine that rises steadily in pitch for about four tenths of a second and then stops. ${DRY}`, 0.5, 0.42],
  resize: [`A wooden extending dining table pulled open. One short smooth wooden slide with two soft ratchet clicks, about a third of a second. ${DRY}`, 0.5, 0.32],
  'flip-horizontal': [`A stiff sheet of card flipped over onto a table. One single short papery flap, a fifth of a second, ending flat. ${DRY}`, 0.5, 0.2],
  'flip-vertical': [`A pancake flipped in a frying pan and landing. One single short soft 'flop', a fifth of a second. ${DRY}`, 0.5, 0.2],
  restore: [`A crumpled ball of paper pulled back out of a wicker waste basket. One single short crisp paper rustle, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  dashboard: [`A wooden building block set down onto a wooden tray. One single short soft woody knock, less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'panel-right': [`The sliding door of a wooden cabinet pushed along its track. One single short smooth wooden slide ending with a soft bump, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'panel-bottom': [`A shallow wooden desk drawer pulled open. One single short low wooden rumbling slide, about a quarter of a second, ending with a soft stop. ${DRY}`, 0.5, 0.28],
  columns: [`A craft knife scoring a straight line down a sheet of card against a steel ruler. One single short crisp scratch, about a sixth of a second. ${DRY}`, 0.5, 0.18],
  rows: [`A fountain pen ruling a straight line across ledger paper. One single short smooth inky scratch, about a sixth of a second. ${DRY}`, 0.5, 0.18],
  tabs: [`A plastic index tab in a ring binder flicked over with a thumb. One single short stiff plastic flick, a tenth of a second. ${DRY}`, 0.5, 0.14],
  window: [`A folding paper fan snapped open with a flick of the wrist. One single short crisp 'frrp', about a fifth of a second. ${DRY}`, 0.5, 0.22],
  windows: [`Two sheets of clear acetate film sliding across each other. One single short smooth dry slide, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  modal: [`A thick hardback book dropped flat onto a cushion. One single short soft muffled thump, a tenth of a second. ${DRY}`, 0.5, 0.16],
  tooltip: [`A small cork popped out of a glass test tube. One single short bright 'pok', a tenth of a second. ${DRY}`, 0.5, 0.12],
  dropdown: [`A fabric roller blind pulled down a little way. One single short soft ratchety slide, about a quarter of a second, falling in pitch. ${DRY}`, 0.5, 0.26],
  accordion: [`A small toy accordion squeezed once. One single short reedy wheeze of two notes sounding together, about a third of a second. ${DRY}`, 0.5, 0.34],
  carousel: [`An old slide projector advancing to the next slide. One single short mechanical 'ka-chunk', about a fifth of a second. ${DRY}`, 0.5, 0.24],
  checkbox: [`A plastic tiddlywink disc snapped down onto a table. One single short bright plastic 'tik', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'radio-button': [`A preset button on an old car radio pushed in. One single short springy click and clunk, a tenth of a second. ${DRY}`, 0.5, 0.16],
  'input-field': [`One key of a laptop keyboard pressed softly. One single very short low soft 'tp', less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  'text-cursor': [`A thin steel ruler tapped lightly on the edge of a desk. One single very short light 'tink', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'progress-bar': [`Water poured quickly into a narrow glass tube. One single short glugging 'bloop' that rises in pitch as the tube fills, about a third of a second. ${DRY}`, 0.5, 0.34],
  breadcrumb: [`A small smooth pebble dropped onto a paving stone. One single very short stony 'tok', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  pagination: [`One page of a paperback book turned quickly. One single short crisp papery flick, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'more-vertical': [`One drop of water falling into a full glass of water. One single very short clear 'plip', a tenth of a second. ${DRY}`, 0.5, 0.12],
  apps: [`A small glass marble dropped onto a tin tray. One single very short bright 'tik', less than a tenth of a second, with no rolling after it. ${DRY}`, 0.5, 0.08],
  widget: [`A wooden jigsaw puzzle piece pressed into its place. One single short snug woody 'tck', a tenth of a second. ${DRY}`, 0.5, 0.12],
  command: [`A large modifier key on a heavy mechanical keyboard pressed. One single short deep hollow 'thock', a tenth of a second. ${DRY}`, 0.5, 0.14],
  bold: [`A thick felt marker pressed hard and dragged a short way across paper. One single short heavy squeaky stroke, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  italic: [`A wooden pencil tipping over and tapping against the rim of a drinking glass. One single short light 'tik', a tenth of a second. ${DRY}`, 0.5, 0.12],
  underline: [`A ballpoint pen underlining a word on paper with one firm stroke. One single short even scratch, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  strikethrough: [`A pen crossing out a word with one fast stroke. One single short sharp scratch, about a sixth of a second. ${DRY}`, 0.5, 0.18],
  heading: [`A wooden letterpress type block pressed down onto paper. One single short soft 'thunk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  paragraph: [`The carriage return lever of a manual typewriter pushed across. One single short ratchety zip, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'align-center': [`A stack of paper tapped once on a desk to square its edges. One single short papery knock, less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'align-right': [`One typebar of a manual typewriter striking the paper. One single short sharp clack, less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'align-justify': [`A flat steel ruler tapped once on a wooden desk. One single short flat 'tak', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'list-ordered': [`A hand-held numbering stamp pressed down once. One single short mechanical 'ka-chk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  indent: [`The Tab key of a mechanical keyboard pressed. One single short firm 'tack', a tenth of a second. ${DRY}`, 0.5, 0.12],
  outdent: [`A typewriter carriage nudged back by one stop. One single short ratchet 'trrk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  unlink: [`A thin metal chain link snapping apart. One single short bright metallic 'tink' and snap, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'font-size': [`A slide whistle pushed quickly upward. One single short whistle rising in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'text-color': [`A loaded paintbrush swiped once across thick paper. One single short soft wet stroke, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  superscript: [`A small steel spring flicked so that it jumps upward. One single short bright 'boing' rising in pitch, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  subscript: [`A glass marble dropped into a ceramic cup. One single short 'plonk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  'line-height': [`A folded paper lantern pulled open. One single short papery stretch and rustle, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'spell-check': [`A red pencil drawing a quick wavy line under a word on paper. One single short wavering scratch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  translate: [`Two wooden alphabet blocks knocked together. One single short hollow wooden clack, a tenth of a second. ${DRY}`, 0.5, 0.12],
  font: [`A metal letterpress type block dropped into a metal composing stick. One single short bright metallic click, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'letter-case': [`The Shift key of a heavy mechanical keyboard pressed and held down. One single short low 'thunk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  'clear-format': [`A dry cloth wiped once across a whiteboard. One single short squeaky wipe, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  divider: [`The blade of a paper trimmer drawn across a sheet of paper. One single short crisp slice, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'word-wrap': [`The small bell of a manual typewriter at the end of a line. One single short clear 'ding', about a fifth of a second, lightly damped. ${DRY}`, 0.5, 0.24],
  'shield-plus': [`A car seat belt buckle clicked shut. One single short solid metallic click and clunk, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'shield-alert': [`The buzzer of a door intercom pressed briefly. One single short harsh low 'bzzt', about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'shield-off': [`A heavy steel door bolt slid back. One single short metallic scrape ending in a clack, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  verified: [`A notary's embossing seal squeezed onto a sheet of paper. One single short crunchy 'k-chunk', a sixth of a second. ${DRY}`, 0.5, 0.18],
  award: [`A single trumpet playing one short bright fanfare note. One clear proud brass note, about a quarter of a second, with a clean end. ${DRY}`, 0.5, 0.28],
  ribbon: [`A length of satin ribbon pulled quickly off its spool. One single short silky zip, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'progress-circle': [`The dial of a mechanical kitchen timer being wound up. One single short ratchety winding sound, about a third of a second, rising slightly in pitch. ${DRY}`, 0.5, 0.34],
  pending: [`The pendulum of a small wooden mantel clock. One single short dry woody 'tock', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'sync-off': [`A small electric motor switched off and spinning down. One single short whir falling in pitch to a stop, about a third of a second. ${DRY}`, 0.5, 0.34],
  'cloud-check': [`One bar of a glockenspiel struck with a soft mallet. One single clear bright 'ting', about a quarter of a second, lightly damped. ${DRY}`, 0.5, 0.28],
  'cloud-off': [`Air let out of the neck of a party balloon. One single short sagging 'pfff' falling in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'cloud-upload': [`A canister sucked up into a pneumatic delivery tube. One single short hollow 'thwoop' rising in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'cloud-download': [`A canister arriving down a pneumatic delivery tube. One single short hollow 'fwoomp' falling in pitch and ending in a soft thud, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'wifi-off': [`An FM radio losing its station. One single short burst of static hiss that cuts off abruptly, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'battery-low': [`The low-battery warning of a cordless phone. One single short low 'bip', a tenth of a second, a little dull. ${DRY}`, 0.5, 0.14],
  'battery-charging': [`A charging cable plugged into a phone and the current starting to flow. One single short soft electric hum that rises in pitch, about a third of a second. ${DRY}`, 0.5, 0.32],
  radar: [`A radar screen's sweep passing over a contact. One single short soft electronic 'blip', a tenth of a second. ${DRY}`, 0.5, 0.14],
  siren: [`An emergency vehicle siren starting up. One single short 'whoop' rising in pitch, about a third of a second. ${DRY}`, 0.5, 0.34],
  'alert-circle': [`One low bar of a wooden marimba struck with a soft mallet. One single short round 'bong', about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'stop-sign': [`A car braking hard to a stop on dry tarmac. One single short tyre screech that stops dead, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  snooze: [`Someone fast asleep breathing in through the nose. One single short soft low snore, about a third of a second. ${DRY}`, 0.5, 0.34],
  notification: [`A phone lying on a wooden desk receiving a message. One single short bright 'bloop' notification tone, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  contrast: [`The rotary dimmer knob of a lamp turned a quarter turn. One single short soft plastic rotary swish ending in a faint click, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'finish-flag': [`A cloth flag snapped once by a strong wind. One single short sharp fabric flap, a tenth of a second. ${DRY}`, 0.5, 0.14],
  beacon: [`The time signal of a radio station. One single short clean high 'pip', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'user-circle': [`A passport photo booth taking a picture. One single short soft shutter click with a tiny mechanical whir, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'user-cog': [`A small plastic gear wheel turned with a fingertip. One single short run of fine even clicks, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'user-shield': [`A leather wallet holding an identity badge flipped shut. One single short soft leathery clap, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'user-star': [`A small orchestral triangle struck once with its metal beater. One single bright clear 'ting', about a quarter of a second, lightly damped. ${DRY}`, 0.5, 0.26],
  'user-heart': [`One beat of a human heart heard through a stethoscope. One single soft low thump, a tenth of a second, round and warm. ${DRY}`, 0.5, 0.14],
  'user-edit': [`A pencil writing a quick signature stroke on paper. One single short lively graphite scratch, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'user-lock': [`The latch of a metal locker door clicking shut. One single short metallic 'clack', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'user-search': [`A magnifying glass set down on a wooden desk. One single short soft clunk with a faint glassy ring, about a sixth of a second. ${DRY}`, 0.5, 0.18],
  'user-voice': [`A person clearing their throat politely. One single short soft 'ahem', about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'user-off': [`A metal turnstile gate refusing to turn. One single short low metallic clunk, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'user-clock': [`The winding key of a small alarm clock given one twist. One single short ratchety twist, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'user-question': [`A person humming a short curious question with closed lips. One single short rising 'hm?', about a fifth of a second. ${DRY}`, 0.5, 0.22],
  team: [`A small group of people clapping their hands once, exactly together. One single short full clap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  family: [`The front door of a house closing gently. One single short soft wooden thud with a small latch click, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  contacts: [`The pages of a paper address book flipped by a thumb. One single short papery flutter, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'id-badge': [`A plastic identity badge on a lanyard swinging against a shirt button. One single short light plastic 'tick', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'org-chart': [`A wooden peg tapped into a wooden pegboard. One single short woody tap, less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'hand-wave': [`A hand waved quickly through the air close to the microphone. One single short soft whoosh, a sixth of a second. ${DRY}`, 0.5, 0.16],
  'hand-raised': [`A shirt sleeve rustling as an arm is raised quickly. One single short soft fabric rustle, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  fist: [`A fist knocking once on a wooden table. One single short solid knock, a tenth of a second. ${DRY}`, 0.5, 0.12],
  ear: [`A tuning fork struck softly and held close to the ear. One single short pure soft ringing tone, about a third of a second, fading away. ${DRY}`, 0.5, 0.32],
  brain: [`An idea arriving. One single short bright shimmering chime, about a quarter of a second, glassy and light. ${DRY}`, 0.5, 0.28],
  footprints: [`One footstep in a leather shoe on a wooden floor. One single short soft step, a tenth of a second. ${DRY}`, 0.5, 0.12],
  baby: [`A baby's plastic rattle shaken once. One single short bright rattle, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  wheelchair: [`The rubber tyre of a wheelchair rolling a short way across a smooth floor. One single short soft rubbery roll, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'chat-text': [`A message being sent in a chat app. One single short soft rounded 'bloop' with a tiny airy whoosh after it, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'chat-question': [`A rubber squeaky toy given one quick squeeze. One single short squeak rising in pitch, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'chat-off': [`A hand clapped over a mouth in the middle of a word. One single short soft muffled 'mmph', a sixth of a second. ${DRY}`, 0.5, 0.18],
  'chat-heart': [`A kiss blown from the lips. One single short soft 'mwah', a fifth of a second. ${DRY}`, 0.5, 0.2],
  'voice-message': [`A voice memo starting to record on a phone. One single short soft low 'boop', a tenth of a second. ${DRY}`, 0.5, 0.14],
  sticker: [`A paper sticker pressed down and smoothed onto a notebook cover with a thumb. One single short soft rubbing press, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  'mail-open': [`A paper envelope torn open along its top edge. One single short crisp paper rip, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  newsletter: [`A folded newsletter pulled out of its envelope. One single short papery slide and rustle, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  mailbox: [`The metal flag of a roadside mailbox flipped up. One single short tinny metallic clank, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'reply-all': [`Several paper planes thrown at the same moment. One single short fluttery whoosh, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  outbox: [`A letter dropped through the slot of a metal post box. One single short metallic flap followed at once by a soft papery drop, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  drafts: [`A pencil scribbling a few quick words on rough paper. One single short busy graphite scribble, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  sms: [`A mobile phone receiving a text message. One single short bright 'ding' of a classic text alert, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'phone-forward': [`One key of a push-button telephone keypad pressed. One single short clean two-frequency dial tone, a fifth of a second. ${DRY}`, 0.5, 0.2],
  'phone-off': [`A telephone handset put down firmly on its cradle. One single short plastic clack, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'phone-incoming': [`An old desk telephone ringing. One single short bright burst of a ringing bell, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'phone-outgoing': [`The ringback tone heard in a telephone earpiece after dialling. One single short soft low 'brrr', about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'phone-missed': [`A telephone line going dead. One single short flat low 'beep' of a disconnected call, a fifth of a second. ${DRY}`, 0.5, 0.2],
  'video-off': [`The lens cover of a camera sliding shut. One single short plastic slide and click, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'screen-share': [`An old television set switched on. One single short soft electric thunk with a faint rising hum, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  broadcast: [`One dot of Morse code sent from a telegraph key. One single short crisp 'dit' tone, a tenth of a second. ${DRY}`, 0.5, 0.12],
  podcast: [`The opening sting of a radio show. One single short warm synthesiser chord stab, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  laugh: [`A person giving one short happy chuckle. One single short warm 'ha-ha', about a third of a second. ${DRY}`, 0.5, 0.32],
  poll: [`A ballot paper dropped into a wooden ballot box. One single short papery slide and a soft knock, a sixth of a second. ${DRY}`, 0.5, 0.18],
  thread: [`A sewing thread pulled taut through cloth. One single short thin 'zzip', a sixth of a second. ${DRY}`, 0.5, 0.18],
  file: [`A single sheet of printer paper picked up from a desk. One single short light papery rustle, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'file-code': [`One key of a clicky mechanical keyboard pressed. One single short crisp click-clack, less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'file-image': [`An instant camera ejecting a photograph. One single short motorised whir, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'file-video': [`A film projector starting to run. One single short flutter of sprockets, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'file-audio': [`One string of a ukulele plucked. One single short bright warm note, about a quarter of a second, lightly damped. ${DRY}`, 0.5, 0.26],
  'file-zip': [`The plastic zip of a pencil case pulled shut. One single short tight 'zzzip', about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'file-search': [`Fingers flicking quickly through the tabs of a card index. One single short run of stiff card flicks, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'file-lock': [`The lock of a metal filing cabinet turned with a small key. One single short metallic click and clunk, a sixth of a second. ${DRY}`, 0.5, 0.16],
  'file-user': [`A paper clip slid onto the corner of a printed page. One single short light metallic 'snick' on paper, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'folder-open': [`A cardboard folder opened flat on a desk. One single short stiff cardboard flap, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'folder-lock': [`A small brass padlock snapped shut on a document case. One single short bright 'snap', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'folder-search': [`A hand riffling through hanging folders in a filing drawer. One single short soft shuffle of card, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'folder-user': [`A cardboard folder handed across a desk and tapped down. One single short soft card tap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  folders: [`A stack of cardboard folders dropped onto a desk. One single short dull papery thud, a sixth of a second. ${DRY}`, 0.5, 0.18],
  notebook: [`A spiral-bound notebook flipped open. One single short rattle of wire and paper, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  'book-closed': [`A thick dictionary closed with one hand. One single short deep papery thump, a tenth of a second. ${DRY}`, 0.5, 0.14],
  library: [`A book pushed back into a full wooden bookshelf. One single short wooden slide and knock, a sixth of a second. ${DRY}`, 0.5, 0.18],
  binder: [`The metal rings of a ring binder snapped shut. One single short sharp metallic clack, a tenth of a second. ${DRY}`, 0.5, 0.12],
  scroll: [`A parchment scroll unrolled on a table. One single short dry papery crackle as it unrolls, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'clipboard-check': [`The spring clip of a clipboard snapped down. One single short springy metal snap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'clipboard-list': [`A pencil tapping an item on a list on a clipboard. One single short pencil tap on paper over hardboard, less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  signature: [`A fountain pen signing a name with a flourish. One single flowing scratch of a nib on paper, about a third of a second. ${DRY}`, 0.5, 0.36],
  stamp: [`A rubber stamp pressed down hard onto a sheet of paper. One single short firm 'thunk' with a slight inky squelch, a sixth of a second. ${DRY}`, 0.5, 0.18],
  certificate: [`A brass seal pressed into soft wax on a certificate. One single short soft squashy press, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'file-chart': [`A wooden counting rod stood upright on a wooden table. One single short woody 'tok', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  braces: [`A pair of wooden bookends pushed apart along a shelf. One single short wooden slide, a sixth of a second. ${DRY}`, 0.5, 0.18],
  brackets: [`Two wooden bookends knocked together. One single short woody 'clock', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'git-commit': [`A push pin pressed into a cork board. One single short firm 'tk', a tenth of a second. ${DRY}`, 0.5, 0.1],
  'git-merge': [`The lever of a set of railway points thrown. One single short heavy metallic clunk, a sixth of a second. ${DRY}`, 0.5, 0.16],
  'git-pull-request': [`A paper request slip pushed across a wooden counter. One single short papery slide ending in a tap, about a fifth of a second. ${DRY}`, 0.5, 0.2],
  webhook: [`A fishing reel given one quick turn. One single short run of fine ratchet clicks, a fifth of a second. ${DRY}`, 0.5, 0.2],
  function: [`A stick of chalk making one quick stroke on a blackboard. One single short dry chalk scrape, a sixth of a second. ${DRY}`, 0.5, 0.18],
  variable: [`Two dice rattled in a plastic cup. One single short bright hollow rattle, a sixth of a second. ${DRY}`, 0.5, 0.18],
  binary: [`An electromechanical relay switching inside an old computer. One single short sharp 'tak', less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  network: [`A network cable plugged into its socket. One single short plastic click, a tenth of a second. ${DRY}`, 0.5, 0.1],
  workflow: [`A domino knocking over the next domino. One single short hard 'clack', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  regex: [`A hand-held sparkler catching light. One single short fizzing crackle, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'chart-area': [`A small wave washing up a sandy beach. One single short soft rising wash, about a third of a second. ${DRY}`, 0.5, 0.34],
  'chart-donut': [`A slice cut out of a ring-shaped cake with a knife. One single short soft cutting swish ending in a light tap on the plate, a fifth of a second. ${DRY}`, 0.5, 0.2],
  'chart-scatter': [`A single raindrop hitting a window pane. One single very short 'tip', less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  candlestick: [`A stock ticker tape machine printing one figure. One single short mechanical tick-tack, a tenth of a second. ${DRY}`, 0.5, 0.12],
  funnel: [`Dry rice poured through a metal funnel. One single short rushing hiss that narrows, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  container: [`A steel shipping container set down on a dock by a crane. One single short deep hollow metallic boom, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  spreadsheet: [`An arrow key of a keyboard pressed once. One single very short soft 'tk', less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  backup: [`A data tape cartridge pushed into a tape drive. One single short plastic clunk and a very brief whir, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'hard-drive': [`A computer hard disk spinning up. One single short soft whir rising in pitch with a faint click at the end, about a fifth of a second. ${DRY}`, 0.5, 0.22],
  memory: [`A memory module pressed into its slot until the clips snap shut. One single short tight plastic snap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  usb: [`A USB stick pushed into a port. One single short soft metallic slide and click, a sixth of a second. ${DRY}`, 0.5, 0.16],
  cookie: [`A crisp biscuit bitten. One single short dry crunch, a sixth of a second. ${DRY}`, 0.5, 0.18],
  api: [`Two plastic building bricks pressed together. One single short tight 'click', a tenth of a second. ${DRY}`, 0.5, 0.1],
  dollar: [`A large silver coin flicked into the air with a thumb. One single clear ringing 'ting', about a quarter of a second. ${DRY}`, 0.5, 0.28],
  euro: [`Two coins clinking together in the palm of a hand. One single short bright metallic clink, a tenth of a second. ${DRY}`, 0.5, 0.14],
  pound: [`A heavy coin dropped onto a wooden bar counter. One single short solid clunk with a brief ring, a sixth of a second. ${DRY}`, 0.5, 0.18],
  yen: [`A coin tossed into a wooden offering box. One single short wooden rattle and knock, a fifth of a second. ${DRY}`, 0.5, 0.2],
  bitcoin: [`A coin collected in a retro video game. One single short bright synthetic 'bling' of two rising notes run together, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'piggy-bank': [`A coin dropped through the slot of a ceramic piggy bank. One single short clink followed at once by a hollow ceramic rattle, a fifth of a second. ${DRY}`, 0.5, 0.22],
  safe: [`The combination dial of a steel safe turned. One single short run of heavy precise clicks, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  refund: [`Coins returned in the metal tray of a vending machine. One single short clatter of two or three coins on metal, a fifth of a second. ${DRY}`, 0.5, 0.22],
  exchange: [`Two banknotes swapped between two hands. One single short crisp papery flick, a sixth of a second. ${DRY}`, 0.5, 0.16],
  coupon: [`A paper coupon torn off along its perforated line. One single short quick tearing zip, a sixth of a second. ${DRY}`, 0.5, 0.18],
  tags: [`Two cardboard price tags on strings knocking together. One single short light card tap, a tenth of a second. ${DRY}`, 0.5, 0.1],
  discount: [`A price gun sticking a label onto a box. One single short plastic 'chk-chk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  atm: [`A cash machine pushing out banknotes. One single short mechanical whir with a flutter of notes, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  basket: [`A wicker shopping basket creaking as it swings on its handle. One single short dry wicker creak, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'box-open': [`The flaps of a cardboard box pulled open. One single short hollow cardboard pop and scrape, a fifth of a second. ${DRY}`, 0.5, 0.2],
  boxes: [`A cardboard box set down on top of another one. One single short hollow cardboard thump, a sixth of a second. ${DRY}`, 0.5, 0.16],
  warehouse: [`A metal roller shutter door rolled up. One single short rattling metallic roll rising in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'return-box': [`Packing tape pulled off its roll across a cardboard box. One single short loud sticky rip, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'gift-card': [`A plastic gift card flicked with a fingernail. One single short stiff plastic 'tik', a tenth of a second. ${DRY}`, 0.5, 0.1],
  'card-reader': [`A card payment terminal accepting a card. One single short clean high 'beep', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'cash-register': [`The drawer of an old cash register springing open. One single bright 'ka-ching' of a bell and a sliding drawer, about a third of a second. ${DRY}`, 0.5, 0.34],
  subscription: [`The mechanism of a wind-up music box turned one notch. One single short soft ratchet click with a tiny chime, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'money-bag': [`A cloth bag full of coins dropped onto a table. One single short heavy jingling thud, a fifth of a second. ${DRY}`, 0.5, 0.22],
  gavel: [`A judge's wooden gavel struck on its block. One single sharp loud wooden crack, a tenth of a second. ${DRY}`, 0.5, 0.14],
  deposit: [`A coin dropped into a metal collection tin. One single short bright clink and a tinny rattle, a fifth of a second. ${DRY}`, 0.5, 0.2],
  'calendar-range': [`A rubber band stretched between two pins on a cork board. One single short rubbery 'twang', a fifth of a second. ${DRY}`, 0.5, 0.22],
  'calendar-clock': [`The minute hand of a wall clock jumping forward one minute. One single short firm 'tock', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  'calendar-day': [`A page torn off a daily tear-off calendar. One single short crisp paper tear, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'world-clock': [`A classroom globe spun on its stand. One single short rattling whirr of the globe turning on its axle, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  timer: [`A mechanical kitchen timer reaching zero. One single short bright 'ding' of its bell, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  sunrise: [`A single small bird chirping at dawn. One single short bright cheerful chirp, a sixth of a second. ${DRY}`, 0.5, 0.18],
  sunset: [`A cricket chirping at dusk. One single short soft trilling chirp, a fifth of a second. ${DRY}`, 0.5, 0.2],
  directions: [`A car's indicator ticking. One single short hollow 'tick-tock' of a turn signal relay, a fifth of a second. ${DRY}`, 0.5, 0.2],
  parking: [`A car door closed in an underground car park. One single short solid muffled thud, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'gas-station': [`The trigger of a petrol pump nozzle clicking off. One single short heavy mechanical clunk, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'ev-charger': [`An electric car charging connector locking into place. One single short solid click followed at once by a soft rising electronic tone, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  hospital: [`A heart monitor beside a hospital bed. One single short high electronic 'beep', a tenth of a second, pure and steady. ${DRY}`, 0.5, 0.12],
  school: [`A brass school hand bell rung once. One single bright clanging ring, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  hotel: [`A hotel room key card accepted by the door lock. One single short soft electronic chirp and a click, a fifth of a second. ${DRY}`, 0.5, 0.2],
  factory: [`A factory steam whistle. One single short breathy steam toot, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  city: [`A car horn in a busy street heard from high above. One single short distant honk, a sixth of a second. ${DRY}`, 0.5, 0.18],
  church: [`A church bell tolling once. One single deep resonant toll, about a third of a second, damped at the end. ${DRY}`, 0.5, 0.36],
  tent: [`The zip of a tent door pulled open. One single short coarse zip, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  beach: [`A seagull calling over the sea. One single short high gull cry, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  bridge: [`A steel cable of a suspension bridge struck with a hammer. One single short low metallic 'twang', about a quarter of a second. ${DRY}`, 0.5, 0.26],
  lighthouse: [`A lighthouse foghorn. One single short low horn blast, about a third of a second. ${DRY}`, 0.5, 0.34],
  castle: [`The chain of a castle drawbridge being let out. One single short heavy clanking rattle of chain, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  windmill: [`A large wooden windmill sail sweeping past. One single short deep whoosh of air with a wooden creak, about a third of a second. ${DRY}`, 0.5, 0.34],
  'traffic-light': [`A pedestrian crossing signal. One single short electronic 'pip', a tenth of a second. ${DRY}`, 0.5, 0.1],
  road: [`A car passing on a motorway. One single short whoosh of a passing car, about a third of a second. ${DRY}`, 0.5, 0.34],
  train: [`A diesel train sounding its horn. One single short two-tone horn blast, about a third of a second. ${DRY}`, 0.5, 0.34],
  bus: [`The pneumatic doors of a city bus opening. One single short hiss of air ending in a soft clunk, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  ship: [`A large ship's horn. One single short very deep horn blast, about a third of a second. ${DRY}`, 0.5, 0.36],
  taxi: [`A person hailing a taxi with a two-finger whistle. One single short piercing whistle rising in pitch, a fifth of a second. ${DRY}`, 0.5, 0.22],
  scooter: [`The small hard wheels of a kick scooter rolling over paving stones. One single short clattering roll, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  motorcycle: [`A motorcycle engine revved once. One single short throaty 'vroom' rising and falling, about a third of a second. ${DRY}`, 0.5, 0.36],
  helicopter: [`A helicopter rotor turning overhead. One single short burst of three quick 'chop' beats run together, about a third of a second. ${DRY}`, 0.5, 0.34],
  tram: [`The warning bell of a tram. One single bright metallic 'clang', about a quarter of a second. ${DRY}`, 0.5, 0.26],
  sailboat: [`A canvas sail filling with wind. One single short soft snap and flutter of heavy cloth, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'hot-air-balloon': [`The gas burner of a hot air balloon fired briefly. One single short roaring whoosh of flame, about a third of a second. ${DRY}`, 0.5, 0.34],
  suitcase: [`A wheeled suitcase pulled over a tiled floor. One single short rumbling clatter of small wheels, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  backpack: [`The zip of a backpack pulled shut. One single short 'zzzrip' rising in pitch, a fifth of a second. ${DRY}`, 0.5, 0.22],
  passport: [`A passport booklet flipped open on a counter. One single short stiff card flap, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'steering-wheel': [`A leather steering wheel gripped and turned. One single short leathery creak, a fifth of a second. ${DRY}`, 0.5, 0.22],
  tire: [`A car tyre bounced once on a concrete floor. One single short dull rubbery thud with a slight ring, a sixth of a second. ${DRY}`, 0.5, 0.18],
  helmet: [`The chin strap buckle of a helmet snapped shut. One single short plastic snap, a tenth of a second. ${DRY}`, 0.5, 0.1],
  satellite: [`The radio beacon of a satellite. One single short thin electronic 'beep', a tenth of a second, slightly crackly. ${DRY}`, 0.5, 0.14],
  drone: [`A small quadcopter drone taking off. One single short high buzzing whine rising in pitch, about a third of a second. ${DRY}`, 0.5, 0.34],
  van: [`The sliding side door of a delivery van pulled shut. One single short rolling slide ending in a heavy thunk, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  tractor: [`A farm tractor engine idling. One single short burst of low 'chug-chug', about a third of a second. ${DRY}`, 0.5, 0.34],
  ambulance: [`An ambulance siren. One single short two-tone 'nee-naw', about a third of a second. ${DRY}`, 0.5, 0.36],
  forklift: [`The hydraulic mast of a forklift truck rising. One single short whining hum rising in pitch, about a third of a second. ${DRY}`, 0.5, 0.34],
  crane: [`The electric winch motor of a tower crane. One single short low electric drone, about a third of a second. ${DRY}`, 0.5, 0.34],
  skateboard: [`The tail of a skateboard popped against the ground. One single short sharp wooden crack, a tenth of a second. ${DRY}`, 0.5, 0.12],
  parachute: [`A parachute canopy opening. One single short deep 'whump' of fabric filling with air, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'skip-forward': [`The track-skip button of a portable CD player pressed. One single short plastic click followed by a tiny rising 'zip', a sixth of a second. ${DRY}`, 0.5, 0.18],
  'skip-back': [`The previous-track button of a car stereo pressed. One single short soft click followed by a tiny falling 'zip', a sixth of a second. ${DRY}`, 0.5, 0.18],
  'fast-forward': [`A cassette tape fast-forwarding. One single short high whirr rising in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  rewind: [`A cassette tape rewinding. One single short high whirr falling in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  stop: [`The stop key of an old tape recorder pressed. One single short heavy mechanical clunk, a tenth of a second. ${DRY}`, 0.5, 0.14],
  record: [`A camcorder starting to record. One single short high electronic 'beep', a tenth of a second. ${DRY}`, 0.5, 0.12],
  playlist: [`The play button of a hi-fi system pressed. One single short firm plastic click, a tenth of a second. ${DRY}`, 0.5, 0.12],
  equalizer: [`A bass drum hit once. One single short deep punchy 'boom', a sixth of a second. ${DRY}`, 0.5, 0.18],
  waveform: [`A sound engineer saying one test word into a microphone. One single short spoken 'check', about a quarter of a second. ${DRY}`, 0.5, 0.28],
  vinyl: [`The needle of a record player dropping onto a vinyl record. One single short soft thump and crackle, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  cassette: [`A cassette tape pushed into a deck and the door closed. One single short plastic clack, a sixth of a second. ${DRY}`, 0.5, 0.16],
  film: [`A film camera advancing one frame. One single short ratcheting wind, a fifth of a second. ${DRY}`, 0.5, 0.22],
  clapperboard: [`Two flat pieces of wood clapped together. One single sharp dry clap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  tv: [`A television switched on with its remote and chiming. One single short soft chime of two rising notes run together, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  projector: [`The cooling fan of a projector spinning up. One single short airy whirr rising in pitch, about a third of a second. ${DRY}`, 0.5, 0.34],
  speaker: [`A loudspeaker cone thumping with one bass note. One single short low round 'thump', a sixth of a second. ${DRY}`, 0.5, 0.18],
  'camera-off': [`A compact camera powering down and its lens retracting. One single short motor whirr falling in pitch, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  headset: [`A call centre headset connecting to a call. One single short soft 'bloop' connection tone, a fifth of a second. ${DRY}`, 0.5, 0.2],
  aperture: [`The iris of a camera lens closing down. One single short soft metallic 'shink' of blades, a sixth of a second. ${DRY}`, 0.5, 0.16],
  images: [`Two glossy photographs slid over each other. One single short smooth papery slide, a fifth of a second. ${DRY}`, 0.5, 0.2],
  webcam: [`A webcam turning on. One single short tiny electronic 'blip', a tenth of a second. ${DRY}`, 0.5, 0.1],
  tablet: [`A tablet computer unlocked. One single short soft glassy 'click-pop', a tenth of a second. ${DRY}`, 0.5, 0.12],
  router: [`A dial-up modem connecting. One single short warbling electronic screech, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  'sim-card': [`A SIM card tray pushed into a phone. One single short tiny metallic click, a tenth of a second. ${DRY}`, 0.5, 0.1],
  'vr-headset': [`A virtual reality headset powering on. One single short futuristic 'vwoom' rising in pitch, about a third of a second. ${DRY}`, 0.5, 0.34],
  circle: [`A wooden hoop rolling a short way across a floor. One single short hollow woody roll, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  square: [`A wooden cube tumbled over onto its next face. One single short solid 'clonk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  triangle: [`A metal set square dropped flat onto a desk. One single short thin metallic clatter, a sixth of a second. ${DRY}`, 0.5, 0.18],
  hexagon: [`A steel hex nut spun down a bolt with a fingertip. One single short fine metallic whirr, a fifth of a second. ${DRY}`, 0.5, 0.22],
  pentagon: [`A flat stone tile turned on a tabletop. One single short gritty scrape, a fifth of a second. ${DRY}`, 0.5, 0.2],
  rhombus: [`A coin spun on a tabletop. One single short ringing metallic spin, a fifth of a second. ${DRY}`, 0.5, 0.22],
  shapes: [`A child's wooden block dropped into a shape sorter. One single short hollow wooden knock, a tenth of a second. ${DRY}`, 0.5, 0.12],
  cube: [`A puzzle cube given one twist. One single short plastic ratchet twist, a sixth of a second. ${DRY}`, 0.5, 0.18],
  sphere: [`A glass marble rolling across a wooden floor. One single short smooth rolling rumble, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  cylinder: [`An empty tin can set down on a table. One single short hollow tinny 'tonk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  pyramid: [`Dry sand poured into a pile. One single short soft hissing pour, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  vector: [`A drawing pin pushed into a board. One single short crisp 'tk', less than a tenth of a second. ${DRY}`, 0.5, 0.08],
  bezier: [`A flexible steel ruler bent and let go. One single short springy 'boing' with a wobble, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  eyedropper: [`A glass pipette sucking up a drop of ink. One single short wet 'slurp', a sixth of a second. ${DRY}`, 0.5, 0.18],
  swatches: [`A fan deck of paint colour cards fanned open. One single short quick riffle of stiff cards, a fifth of a second. ${DRY}`, 0.5, 0.22],
  gradient: [`A wind chime brushed with a finger. One single short shimmering run of thin chimes, about a third of a second. ${DRY}`, 0.5, 0.34],
  opacity: [`A sheet of tracing paper laid over a drawing. One single short soft crisp rustle, a fifth of a second. ${DRY}`, 0.5, 0.2],
  blur: [`Breath fogging a cold window pane. One single short soft breathy 'haah', about a third of a second. ${DRY}`, 0.5, 0.32],
  'corner-radius': [`A sheet of card bent into a curve. One single short soft creak of card, a fifth of a second. ${DRY}`, 0.5, 0.2],
  distribute: [`A wooden chess piece set down on a board. One single short soft felt-footed 'tup', less than a tenth of a second. ${DRY}`, 0.5, 0.1],
  component: [`Four magnetic tiles snapping together. One single short tight magnetic 'clack', a tenth of a second. ${DRY}`, 0.5, 0.12],
  group: [`A bulldog clip snapped onto a bundle of papers. One single short springy metal snap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'bring-front': [`A playing card dealt onto the top of a pile. One single short papery slap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'send-back': [`A card slid underneath a pile of cards. One single short soft papery slide, a sixth of a second. ${DRY}`, 0.5, 0.18],
  lasso: [`A rope lasso swung once through the air. One single short 'whoop' of rope cutting the air, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  'cloud-sun': [`A soft warm gust of summer wind. One single short gentle airy swell, about a third of a second. ${DRY}`, 0.5, 0.32],
  'cloud-moon': [`An owl hooting once at night. One single soft low 'hoo', about a third of a second. ${DRY}`, 0.5, 0.32],
  'cloud-snow': [`A footstep in fresh deep snow. One single short soft squeaky crunch, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'cloud-lightning': [`A crack of thunder close by. One single short sharp crack with a low rumble under it, about a third of a second. ${DRY}`, 0.5, 0.36],
  'cloud-fog': [`Wind whistling softly through a narrow gap. One single short thin whistle of wind, about a third of a second. ${DRY}`, 0.5, 0.32],
  rainbow: [`A mallet run quickly up the wooden bars of a xylophone. One single short bright run from low to high, about a third of a second. ${DRY}`, 0.5, 0.34],
  tornado: [`A strong wind howling round the corner of a house. One single short rising howl of wind, about a third of a second. ${DRY}`, 0.5, 0.36],
  snowman: [`A snowball packed between two gloved hands. One single short soft crunchy pat, a sixth of a second. ${DRY}`, 0.5, 0.18],
  'shooting-star': [`A magic sparkle sweeping past. One single short glittering 'shiiing' falling in pitch, about a third of a second. ${DRY}`, 0.5, 0.34],
  planet: [`The hum of deep space in a science fiction film. One single short low humming 'woom', about a third of a second. ${DRY}`, 0.5, 0.34],
  wave: [`A wave breaking on a beach. One single short crashing wash of water, about a third of a second. ${DRY}`, 0.5, 0.36],
  volcano: [`A volcano erupting far away. One single short deep boom with a rumble, about a third of a second. ${DRY}`, 0.5, 0.36],
  cactus: [`A dry seed pod shaken in the desert. One single short dry rattle, a fifth of a second. ${DRY}`, 0.5, 0.22],
  'palm-tree': [`Palm fronds rustling in a sea breeze. One single short dry leafy rustle, about a third of a second. ${DRY}`, 0.5, 0.32],
  'pine-tree': [`A pine cone falling onto a bed of dry pine needles. One single short soft 'thup' with a tiny crackle, a tenth of a second. ${DRY}`, 0.5, 0.14],
  mushroom: [`A cartoon mushroom popping up out of the ground. One single short rubbery 'boip', a sixth of a second. ${DRY}`, 0.5, 0.18],
  sprout: [`A cartoon seedling pushing up through the soil. One single short soft rising 'pwip', a sixth of a second. ${DRY}`, 0.5, 0.18],
  clover: [`A clover leaf plucked from the grass. One single short soft leafy snap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  tulip: [`A flower stem cut with garden scissors. One single short crisp 'snip', a tenth of a second. ${DRY}`, 0.5, 0.12],
  campfire: [`A log crackling on a campfire. One single short sharp crackle and pop, a fifth of a second. ${DRY}`, 0.5, 0.22],
  butterfly: [`A folded paper fan fluttered quickly. One single short soft papery flutter, clear and close, a fifth of a second. ${DRY}`, 0.5, 0.2],
  bee: [`A bumblebee flying past. One single short low buzz, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  fish: [`A fish jumping out of a pond and splashing back in. One single short watery 'plop', a sixth of a second. ${DRY}`, 0.5, 0.18],
  bird: [`A robin singing one short phrase. One single short sweet two-note tweet, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  shell: [`Two seashells knocked together. One single short hard chalky 'clack', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'heart-pulse': [`A hospital heart rate monitor. One single short clean electronic beep, the beep of a heart monitor, a sixth of a second. ${DRY}`, 0.5, 0.18],
  stethoscope: [`A heartbeat heard through a stethoscope. One single muffled 'lub-dub', about a third of a second. ${DRY}`, 0.5, 0.34],
  syringe: [`The plunger of a syringe pushed down. One single short soft plastic slide with a tiny squirt, a fifth of a second. ${DRY}`, 0.5, 0.22],
  tooth: [`A tooth tapped with a small metal dental mirror. One single short bright hard 'tink', a tenth of a second. ${DRY}`, 0.5, 0.12],
  lungs: [`A person taking one deep breath in. One single soft slow inhale, about a third of a second. ${DRY}`, 0.5, 0.36],
  dna: [`A science fiction scanner analysing a sample. One single short rising electronic warble, about a third of a second. ${DRY}`, 0.5, 0.34],
  microscope: [`The focus knob of a microscope turned. One single short fine geared click-click, a fifth of a second. ${DRY}`, 0.5, 0.2],
  virus: [`A culture bubbling in a petri dish, as in a cartoon. One single short wet 'blub', a sixth of a second. ${DRY}`, 0.5, 0.18],
  mask: [`The elastic ear loop of a face mask snapped into place. One single short soft elastic snap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'weight-scale': [`Someone stepping onto a mechanical bathroom scale. One single short springy metallic creak and clunk, a fifth of a second. ${DRY}`, 0.5, 0.22],
  blood: [`A drop of thick liquid falling into a glass vial. One single short dull 'plip', a tenth of a second. ${DRY}`, 0.5, 0.12],
  'hospital-bed': [`The motor of an adjustable hospital bed raising its backrest. One single short low electric hum, about a third of a second. ${DRY}`, 0.5, 0.34],
  running: [`A running shoe hitting an athletics track. One single short firm footfall with a scuff, a tenth of a second. ${DRY}`, 0.5, 0.14],
  'water-bottle': [`Water sloshing inside a plastic sports bottle. One single short watery slosh, about a quarter of a second. ${DRY}`, 0.5, 0.26],
  burger: [`A burger pressed together in its bun. One single short soft squashy 'pff', a sixth of a second. ${DRY}`, 0.5, 0.18],
  'ice-cream': [`A scoop of ice cream dropped onto a wafer cone. One single short soft plop with a faint crunch, a sixth of a second. ${DRY}`, 0.5, 0.18],
  donut: [`Sugar sprinkles scattered onto a glazed doughnut. One single short dry patter of tiny hard sugar strands landing, a third of a second. ${DRY}`, 0.5, 0.34],
  wine: [`Two wine glasses clinked together. One single clear ringing 'ting', about a third of a second. ${DRY}`, 0.5, 0.34],
  beer: [`Two heavy glass beer mugs knocked together in a toast. One single short dull heavy glass clunk, a sixth of a second. ${DRY}`, 0.5, 0.2],
  hammer: [`A hammer driving a nail into wood. One single short hard metallic 'bang', a tenth of a second. ${DRY}`, 0.5, 0.14],
  wrench: [`A ratchet wrench turned a quarter turn. One single short run of fast metallic ratchet clicks, a fifth of a second. ${DRY}`, 0.5, 0.22],
  screwdriver: [`A screw driven into wood with a screwdriver. One single short squeaky twisting creak, a fifth of a second. ${DRY}`, 0.5, 0.22],
  toolbox: [`The metal latch of a toolbox flipped open. One single short loud metallic snap, a tenth of a second. ${DRY}`, 0.5, 0.12],
  candle: [`A match struck and flaring up. One single short scratch and 'fsshh' of flame, about a quarter of a second. ${DRY}`, 0.5, 0.28],
  cheese: [`A wedge of hard cheese set down on a wooden board. One single short soft dull knock on wood, a tenth of a second. ${DRY}`, 0.5, 0.14],
  // ---------- badges: one small sound each, heard as the badge pops ----------
  'badge--plus': [`A user interface sound for adding something. One single tiny bright rising 'bloop', a tenth of a second. ${DRY}`, 0.5, 0.14],
  'badge--minus': [`A short low descending synthesizer tone, the sound a phone app makes when an item is taken off a list. One single soft falling 'boop', a sixth of a second. ${DRY}`, 0.5, 0.16],
  'badge--check': [`A user interface sound for a task marked done. One single tiny bright glassy 'ding', a sixth of a second. ${DRY}`, 0.5, 0.2],
  'badge--x': [`A user interface sound for something refused or removed. One single tiny low dull wooden 'bonk', a tenth of a second. ${DRY}`, 0.5, 0.14],
  'badge--alert': [`A user interface warning sound. Two very quick tiny high beeps, 'bi-bip', a fifth of a second. ${DRY}`, 0.5, 0.22],
  'badge--dot': [`A user interface sound for one new notification. One single tiny soft high 'blip', like a small bubble popping, a tenth of a second. ${DRY}`, 0.5, 0.12],
  'badge--text': [`A small mechanical counter flipping to its next number. One single tiny soft plastic click, a tenth of a second. ${DRY}`, 0.5, 0.1],
};
/** One sound on a frame: its level, where it sits from left (-1) to right (1), and its pitch. A pan pair sweeps. */
type Hit = { src: string; at: number; gain?: number; pan?: number | [number, number]; rate?: number };
const h = (src: string, at: number, gain = 1, pan: number | [number, number] = 0, rate = 1): Hit => ({ src, at, gain, pan, rate });
const typing = (from: number, step: number, n: number, gain: number, pan: [number, number]) => Array.from({ length: n }, (_, i) => h('key', from + i * step, gain, pan[0] + ((pan[1] - pan[0]) * i) / Math.max(1, n - 1), 1 + i * 0.07));

/** Shared openings, so a twin starts from its plain icon and then adds what it adds. */
const bell = [h('ding', 15, 1, 0.4), h('ding', 25, 0.58, -0.35, 1.01), h('ding', 34, 0.34, 0.25), h('ding', 42, 0.18, -0.15, 1.01)];
const heart = [h('thump', 9), h('thump', 21, 0.7, 0, 1.07)];
const send = [h('whoosh', 7, 1, [-0.1, 0.9]), h('whoosh', 21, 0.5, [-0.9, 0], 0.92), h('tick', 40, 0.5)];
const check = [h('swish', 11, 0.7, [-0.3, 0.3]), h('chime', 22)];
const clock = [h('ratchet', 2, 0.5, 0, 1.15), ...[10, 16, 22, 28, 34].map((f, i) => h('tick', f, 0.34, Math.sin((i + 1) * 1.26) * 0.4, 1.1)), h('tick', 44, 0.85, 0, 0.75)];
const mail = [h('envelope', 10), h('paper', 38, 0.45, 0, 1.1), h('tick', 50, 0.5, 0, 0.9)];
const pin = [h('rise', 6, 0.5), h('thud', 23), h('tick', 31, 0.28)];
const lines = [h('swish', 9, 0.45, [-0.3, 0.2], 1.3), h('swish', 13, 0.45, [-0.3, 0.2], 1.4), h('swish', 17, 0.42, [-0.3, 0], 1.5)];

const SCORES: Record<string, Hit[]> = {
  // the bubble squashes and springs; the play button nudges forward
  'video-message': [h('pop', 5, 0.6, 0, 0.9), h('blip', 15, 0.8, 0.15)],
  // ...and its timeline is drawn underneath
  'video-message-dashed': [h('pop', 5, 0.6, 0, 0.9), h('swish', 7, 0.4, [-0.3, 0.5], 0.7), h('blip', 15, 0.8, 0.15)],
  // the back card fans out; the heart beats twice
  'social-post': [h('paper', 8, 0.6, [0, 0.5]), h('thump', 14, 0.8, -0.2, 1.25), h('thump', 28, 0.55, -0.2, 1.35)],
  // the frame presses in; the sun comes up over the hills
  image: [h('pop', 5, 0.5, 0, 0.85), h('blip', 20, 0.8, 0.2, 1.2)],
  // the crop marks close in from both sides and lock, then let go
  'image-dashed': [h('tick', 18, 0.7, -0.5), h('tick', 20, 0.7, 0.5, 1.1), h('blip', 22, 0.6, 0.2, 1.2), h('tick', 60, 0.35, 0, 0.9)],
  // three bars spring back up, one after another, left to right
  presentation: [h('mallet', 16, 0.8, -0.25), h('mallet', 20, 0.8, 0, 1.12), h('mallet', 24, 0.85, 0.25, 1.26)],
  // ...and the forecast arrow is drawn on past them
  'presentation-dashed': [h('mallet', 16, 0.8, -0.25), h('mallet', 20, 0.8, 0, 1.12), h('rise', 19, 0.45, [0, 0.7]), h('mallet', 24, 0.85, 0.25, 1.26)],
  // the clasp, the lift, and the case set back down
  briefcase: [h('latch', 5, 0.7), h('thud', 27, 1, 0, 0.9)],
  // the flap opens, closes, and the envelope seals
  mail,
  // ...with the letter sliding out first and back in
  'mail-dashed': [h('paper', 2, 0.5), ...mail],
  // three lines are written, then the badge ticks
  checklist: [...typing(7, 5, 3, 0.6, [-0.35, -0.15]), h('pop', 22, 0.8, 0.35), h('tick', 30, 0.5, 0.35)],
  // ...while its pending ring turns
  'checklist-dashed': [h('ratchet', 2, 0.32, 0.35), ...typing(7, 5, 3, 0.6, [-0.35, -0.15]), h('pop', 22, 0.8, 0.35), h('tick', 30, 0.5, 0.35)],
  // the page settles; its three rows are written
  document: [h('paper', 4, 0.45), ...lines],
  // ...and the page behind slides out
  documents: [h('paper', 4, 0.45), h('paper', 8, 0.5, [-0.1, -0.5], 0.82), ...lines],
  // the reply pops up beside the person; its three dots ripple
  'person-chat': [h('pop', 12, 0.8, 0.4), ...typing(26, 3, 3, 0.55, [0.25, 0.5])],
  // ...and the answer still to come pulses on the other side
  'person-chat-dashed': [h('pop', 12, 0.8, 0.4), ...typing(26, 3, 3, 0.55, [0.25, 0.5]), h('blip', 28, 0.35, 0.55, 0.8)],
  // the tag swings on its hole: left, right, left, each one smaller
  'price-tag': [h('flap', 12, 0.85, -0.35), h('flap', 22, 0.5, 0.3, 1.05), h('flap', 31, 0.3, -0.2, 1.1)],
  // the pin jumps and lands
  location: pin,
  // ...and the ground line splashes out under it
  'location-drop': [h('rise', 6, 0.5), h('thud', 23), h('pop', 25, 0.5, 0, 0.8)],
  // ...at the end of the route drawn towards it
  'location-dashed': [h('swish', 4, 0.5, [-0.7, 0], 0.6), h('thud', 23), h('tick', 31, 0.28)],
  // the minute hand winds back and sweeps a full hour; the hour hand ticks on
  clock,
  // ...and the timer's ring answers when it gets there
  'clock-dashed': [...clock, h('chime', 46, 0.4, 0, 1.3)],
  // the nib leans left, then strokes to the right
  'pen-nib': [h('swish', 8, 0.6, [0.2, -0.4], 0.8), h('swish', 20, 0.85, [-0.4, 0.4], 0.75)],
  // ...writing its line of ink out to the right
  'pen-nib-dashed': [h('swish', 8, 0.5, [0.2, -0.4], 0.8), h('swish', 18, 0.9, [0, 0.8], 0.55)],
  // flicked off the thumb, one flip in the air, down flat on the table
  coin: [h('coin-ting', 7, 0.9), h('coin-clink', 33), h('tick', 41, 0.22)],
  // ...and the coin behind takes the bump
  coins: [h('coin-ting', 7, 0.9), h('coin-clink', 33), h('coin-clink', 36, 0.45, 0.3, 0.85)],
  // the clapper strikes at each end of the swing: right, left, right, left, quieter each time
  bell,
  // ...with the ringing in the air at both sides
  'bell-ring': [...bell, h('ding', 20, 0.22, -0.6, 2), h('ding', 40, 0.14, 0.6, 2)],
  // lub, dub
  heart,
  // ...and three rays flick out off the shoulder
  'heart-burst': [...heart, h('tick', 11, 0.3, 0.3, 1.6), h('tick', 14, 0.3, 0.4, 1.8), h('tick', 17, 0.3, 0.5, 2)],
  // the star winds back, turns one point and lands
  star: [h('rise', 8, 0.55, [-0.2, 0.2]), h('mallet', 30, 0.8, 0, 1.5)],
  // ...as the sparkle twinkles above it
  'star-sparkle': [h('rise', 8, 0.55, [-0.2, 0.2]), h('sparkle', 18, 0.5, 0.5), h('mallet', 30, 0.8, 0, 1.5)],
  // the lens looks round in a circle, left to right and back, and settles
  search: [h('scan', 8, 0.6, [-0.5, 0.5]), h('blip', 44, 0.4, 0, 1.3)],
  // the house squashes; the door opens and shuts
  home: [h('thud', 5, 0.45), h('door', 14, 0.8, -0.1), h('tick', 46, 0.6, -0.1, 0.8)],
  // the gear turns an eighth and a tooth settles
  settings: [h('ratchet', 8, 0.8), h('tick', 37, 0.6, 0, 0.7)],
  // the shoulders settle; the head bobs up
  user: [h('pop', 5, 0.5, 0, 0.75), h('blip', 16, 0.5, 0, 1.1)],
  // the bubble pops; three dots type, twice
  chat: [h('pop', 4, 0.5), ...typing(8, 5, 3, 0.6, [-0.2, 0.2]), ...typing(38, 5, 3, 0.42, [-0.2, 0.2])],
  // ...with the bubble behind popping out first
  chats: [h('pop', 4, 0.5), h('pop', 7, 0.4, 0.45, 0.8), ...typing(8, 5, 3, 0.6, [-0.2, 0.2]), ...typing(38, 5, 3, 0.42, [-0.2, 0.2])],
  // off to the upper right, back in from the lower left, and it settles
  send,
  // ...its two trails streaking back in behind it
  'send-trail': [...send, h('swish', 34, 0.32, -0.4, 1.6), h('swish', 38, 0.28, -0.5, 1.8)],
  // the stroke is drawn left to right, and lands
  check,
  // ...while its pending ring turns
  'check-dashed': [h('ratchet', 2, 0.32), ...check],
  // the lid tips up to the left, hangs, and drops shut
  trash: [h('lid-lift', 5, 0.8, -0.25), h('lid-drop', 36)],
  // the arrow drops through and lands in the tray
  download: [h('fall', 6, 0.7), h('thud', 29)],
  // the tray gives; the arrow shoots up out of it and comes back to rest
  upload: [h('thud', 5, 0.4), h('rise', 6, 0.7), h('pop', 29, 0.5)],
  // the shackle pops, swings open, and clicks shut
  lock: [h('latch', 9, 0.7), h('padlock', 49)],
  // the page settles; the days tick in across it
  calendar: [h('paper', 4, 0.4), ...[15, 18, 21, 24, 27].map((f, i) => h('pop', f, 0.42, -0.3 + i * 0.15, 1 + i * 0.07))],
  // the shutter fires; the flash blinks
  camera: [h('shutter', 4), h('tick', 12, 0.22, 0.4, 1.8)],
  // the sparkles gather, then burst one after another
  sparkles: [h('rise', 8, 0.3), h('sparkle', 20, 0.9, -0.2), h('sparkle', 26, 0.5, 0.4, 1.3)],
  // the handset rings
  phone: [h('phone-ring', 4)],
  // the links pull apart and snap back together
  link: [h('tick', 6, 0.3), h('clink', 25)],
  // the card tips up and sits back down
  'credit-card': [h('swipe', 8, 0.8, [-0.4, 0.4]), h('tick', 30, 0.5)],
  // ...as the card behind slides out
  'credit-cards': [h('swipe', 8, 0.8, [-0.4, 0.4]), h('swipe', 12, 0.5, [0, 0.6], 1.2), h('tick', 30, 0.5)],
  // the button presses; the cross turns a quarter and stops
  plus: [h('pop', 5, 0.5), h('blip', 26, 0.6, 0, 1.3)],
  // it shoots off to the right and slides back in from the left
  'arrow-right': [h('whoosh', 6, 0.7, [-0.2, 0.9], 1.3), h('tick', 32, 0.5)],
  // one full turn, and it stops
  refresh: [h('rise', 9, 0.6, [-0.5, 0.5], 0.7), h('tick', 45, 0.5)],
  // the eye blinks, then glances left and right
  eye: [h('tick', 4, 0.4, 0, 0.6), h('tick', 15, 0.4, 0, 0.8), h('swish', 24, 0.25, [0, -0.5], 1.5), h('swish', 40, 0.25, [-0.5, 0.5], 1.5)],
  // the sun swells as its rays turn
  sun: [h('glow', 8, 0.8), h('tick', 39, 0.22)],
  // a flicker, then the strike
  bolt: [h('zap', 2, 0.35, 0, 1.4), h('zap', 12)],
  // the lid pops off, wobbles, and drops back on the box
  gift: [h('pop', 8, 0.8), h('sparkle', 14, 0.35, 0, 1.2), h('thud', 34, 0.6)],
  // the front flap opens and closes
  folder: [h('folder-flap', 8), h('tick', 41, 0.5, 0, 0.7)],
  // ...as a file rises out and slides back in
  'folder-file': [h('folder-flap', 8), h('paper', 10, 0.6, 0.2), h('paper', 34, 0.4, 0.2, 1.1), h('tick', 41, 0.5, 0, 0.7)],
  // the cart rolls back, forward, and stops
  cart: [h('cart-roll', 6, 0.8, [-0.4, 0.5]), h('tick', 30, 0.4, 0.3)],
  // ---------- navigation and actions ----------
  // each arrow leaves the way it points and slides back in from behind
  'arrow-left': [h('whoosh', 6, 0.7, [0.2, -0.9], 1.25), h('tick', 32, 0.5)],
  'arrow-up': [h('rise', 6, 0.75), h('tick', 32, 0.5, 0, 1.15)],
  'arrow-down': [h('fall', 6, 0.75), h('tick', 32, 0.5, 0, 0.85)],
  // a chevron leans back, then nudges the way it points
  'chevron-right': [h('pop', 11, 0.6, 0.35, 1.1), h('pop', 25, 0.35, 0.45, 1.25)],
  'chevron-down': [h('pop', 11, 0.6, 0, 0.88), h('pop', 25, 0.35, 0, 0.78)],
  'chevron-left': [h('pop', 11, 0.6, -0.35, 1), h('pop', 25, 0.35, -0.45, 1.12)],
  'chevron-up': [h('pop', 11, 0.6, 0, 1.28), h('pop', 25, 0.35, 0, 1.45)],
  // three bars slide out, top to bottom
  menu: [h('tick', 15, 0.55, [-0.3, 0.3], 1.2), h('tick', 18, 0.55, [-0.3, 0.3], 1), h('tick', 21, 0.55, [-0.3, 0.3], 0.84)],
  // the cross turns a quarter and stops
  close: [h('rise', 7, 0.4, 0, 1.4), h('tick', 35, 0.6, 0, 0.8)],
  // three dots hop, left to right
  more: [h('pop', 9, 0.5, -0.35), h('pop', 13, 0.5, 0, 1.12), h('pop', 17, 0.5, 0.35, 1.26)],
  // the button presses; the bar squeezes in
  minus: [h('pop', 7, 0.5, 0, 0.8), h('blip', 16, 0.5, 0, 0.8)],
  // something pours through the funnel
  filter: [h('fall', 4, 0.5, 0, 1.2), h('pop', 17, 0.5, 0, 1.5)],
  // the pencil leans in and writes its line, left to right
  edit: [h('swish', 7, 0.45, [0.2, -0.3], 0.95), h('swish', 14, 0.85, [-0.1, 0.6], 0.6)],
  // the copy slides out from behind
  copy: [h('paper', 7, 0.7, [-0.2, 0.4]), h('tick', 29, 0.3, 0.2)],
  // the arrow shoots out through the open corner and comes back
  'external-link': [h('whoosh', 6, 0.6, [0, 0.8], 1.5), h('tick', 30, 0.4, 0.3)],
  // the button presses; the dot of the i hops
  info: [h('pop', 5, 0.4), h('blip', 17, 0.6, 0, 1.4)],
  // ---------- people, money and data ----------
  // the front person nods, then the one behind
  users: [h('pop', 5, 0.5, -0.2, 0.75), h('blip', 16, 0.5, -0.2, 1.1), h('blip', 20, 0.35, 0.4, 1.3)],
  // the block settles; four windows light up, left right, left right
  building: [h('thud', 5, 0.4, 0, 0.85), h('switch', 11, 0.6, -0.3), h('switch', 14, 0.6, 0.3, 1.06), h('switch', 17, 0.6, -0.3, 1.12), h('switch', 20, 0.6, 0.3, 1.18)],
  // three bars spring up, shortest to tallest
  'chart-bar': [h('mallet', 14, 0.75, -0.35, 0.9), h('mallet', 18, 0.8, 0, 1.06), h('mallet', 22, 0.85, 0.35, 1.2)],
  // the trend is drawn left to right and arrives high
  'chart-line': [h('swish', 6, 0.6, [-0.5, 0.5], 0.7), h('blip', 25, 0.6, 0.4, 1.5)],
  // two rows are ruled across, then the column down
  table: [h('thud', 10, 0.35, 0, 1.2), h('swish', 6, 0.45, [-0.4, 0.4], 1.4), h('swish', 10, 0.45, [-0.4, 0.4], 1.5), h('swish', 14, 0.5, -0.1, 1.1)],
  // something drops into the tray
  inbox: [h('fall', 4, 0.5, 0, 1.2), h('thud', 13, 0.8)],
  // the rings tighten, and the centre lands
  target: [h('dart', 11, 0.95), h('tick', 18, 0.28, 0, 1.3)],
  // the receipt feeds out; three lines are printed
  invoice: [h('printer', 5, 0.55), ...typing(11, 6, 3, 0.55, [-0.2, 0])],
  // the wallet settles; its clasp snaps
  wallet: [h('thud', 5, 0.4, 0, 0.8), h('snap', 11, 0.9, 0.35)],
  // two bands are written round the stack
  database: [h('blip', 6, 0.5, 0, 0.8), h('blip', 12, 0.5, 0, 1)],
  // the globe turns, twice
  globe: [h('rise', 6, 0.45, [-0.5, 0.5], 0.75), h('rise', 34, 0.3, [-0.5, 0.5], 0.85)],
  // the shield presses in; its check is drawn and holds
  shield: [h('clang', 6, 0.55), h('swish', 10, 0.6, [-0.2, 0.2]), h('chime', 22, 0.7, 0, 0.88)],
  // the flag ripples out from its pole and back
  flag: [h('cloth', 7, 0.85, [-0.2, 0.4]), h('cloth', 17, 0.5, [0.3, -0.1], 1.08)],
  // the bookmark lifts and drops into place
  bookmark: [h('rise', 2, 0.35, 0, 1.2), h('thud', 17, 0.75, 0, 1.15)],
  // one slice pulls out and slides back
  'pie-chart': [h('pop', 12, 0.7, 0.3, 1.1), h('tick', 23, 0.4, 0.2)],
  // the top knob runs left, the bottom one right, and both come back
  sliders: [h('fader', 2, 0.6, [0.3, -0.3], 1.1), h('fader', 6, 0.6, [-0.3, 0.4], 0.95), h('tick', 32, 0.3)],
  // ---------- media and devices ----------
  // the button goes down; playback starts
  play: [h('button', 5, 0.9), h('tone', 13, 0.5, 0.2, 1.25)],
  // the button goes down; the two bars drop, one then the other
  pause: [h('button', 5, 0.9), h('tick', 8, 0.5, -0.15, 0.8), h('tick', 11, 0.5, 0.15, 0.75)],
  // two waves leave the speaker to the right, the second louder
  volume: [h('tone', 6, 0.45, 0.2), h('tone', 12, 0.8, 0.45, 1.26)],
  // the speaker starts, and is cut off
  'volume-off': [h('tone', 3, 0.4, -0.2, 0.9), h('tick', 9, 0.7, 0.4, 0.6)],
  // two taps on the microphone
  mic: [h('tap', 5, 0.9), h('tap', 20, 0.6, 0, 1.08)],
  // the signal climbs: dot, then three arcs
  wifi: [h('blip', 6, 0.45, 0, 1), h('blip', 11, 0.5, 0, 1.26), h('blip', 16, 0.55, 0, 1.5)],
  // the charge runs up and reaches full
  battery: [h('charge', 6, 0.7, [-0.4, 0.4]), h('tick', 30, 0.45, 0.4, 1.3)],
  // the map closes a little and opens out flat
  map: [h('paper', 3, 0.5), h('envelope', 10, 0.8, 0, 1.15)],
  // three corners land, then two blocks, and the code reads
  'qr-code': [h('pop', 9, 0.45, -0.35), h('pop', 13, 0.45, 0.35, 1.1), h('pop', 17, 0.45, -0.35, 1.2), h('beep', 26, 0.7)],
  // the phone buzzes, then buzzes again more gently
  smartphone: [h('vibrate', 3, 0.9), h('vibrate', 25, 0.55)],
  // the lid folds down and clicks open; the machine wakes
  laptop: [h('latch', 19, 0.7, 0, 0.8), h('chime', 24, 0.35, 0, 1.5)],
  // the body presses; the record light blinks twice
  video: [h('button', 5, 0.8), h('tone', 10, 0.4, -0.4, 1.6), h('tone', 22, 0.4, -0.4, 1.6)],
  // two notes, the second a third higher
  music: [h('note', 6, 0.8, -0.25), h('note', 16, 0.8, 0.3, 1.26)],
  // a beat in the left cup, then in the right
  headphones: [h('bass', 8, 0.9, -0.75), h('bass', 20, 0.9, 0.75)],
  // one point, then the two it shares to
  share: [h('pop', 9, 0.6, -0.45, 0.9), h('swish', 8, 0.25, [-0.4, 0.4], 1.6), h('pop', 19, 0.55, 0.45, 1.2), h('pop', 22, 0.55, 0.45, 1.35)],
  // the cloud drifts across on a breath of wind
  cloud: [h('breeze', 4, 0.7, [-0.5, 0.5])],
  // the moon rocks; its star twinkles
  moon: [h('chime', 8, 0.4, -0.2, 0.62), h('sparkle', 16, 0.35, 0.5, 1.3)],
  // ---------- shopping and the office ----------
  // the bag swings out and back as it is carried
  bag: [h('rustle', 8, 0.85, [0.3, -0.4]), h('rustle', 20, 0.5, [-0.3, 0.3], 1.1)],
  // the awning rolls out; the door opens and its bell rings
  store: [h('flap', 10, 0.6, 0, 0.85), h('shopbell', 17, 0.8, -0.15)],
  // the stroke rocks; one dot hops, then the other
  percent: [h('pop', 11, 0.5, -0.3, 1.2), h('pop', 17, 0.5, 0.3, 0.95), h('tick', 27, 0.3)],
  // the van rocks back and pulls away to the right
  truck: [h('engine', 5, 0.85, [-0.5, 0.5]), h('tick', 27, 0.3, 0.3, 0.8)],
  // the parcel drops in and lands
  package: [h('fall', 3, 0.3, 0, 1.3), h('cardboard', 13)],
  // the lid tips up to the left and drops shut on the box
  archive: [h('paper', 8, 0.5, -0.3, 0.9), h('cardboard', 36, 0.9, 0, 1.15)],
  // the ticket tilts; its stub tears
  ticket: [h('tear', 9, 0.85, [0.1, 0.5])],
  // the clip lifts and snaps down; two lines are written
  clipboard: [h('latch', 11, 0.8, 0, 1.1), h('swish', 16, 0.45, [-0.3, 0.3], 1.35), h('swish', 21, 0.45, [-0.3, 0.1], 1.5)],
  // the clip slides onto the page and grips
  paperclip: [h('clink', 14, 0.95, [0.2, -0.1])],
  // the printer runs a sheet through
  printer: [h('printer', 5, 0.8), h('tick', 27, 0.35, 0, 1.1)],
  // six keys, then the answer flashes
  calculator: [...[1, 1.1, 0.95, 1.15, 1.05, 1.2].map((r, i) => h('key', 11 + 3 * i, 0.5, -0.25 + (i % 3) * 0.25, r)), h('beep', 27, 0.35, 0, 1.2)],
  // the key jingles in, turns the lock, and turns back
  key: [h('clink', 3, 0.3, 0.3, 1.6), h('keyturn', 12, 0.9), h('keyturn', 34, 0.5, 0, 1.15)],
  // three columns go up, left to right, and the roof settles on them
  bank: [h('stone', 8, 0.7, -0.4), h('stone', 12, 0.7, 0, 1.08), h('stone', 16, 0.7, 0.4, 1.16), h('thud', 25, 0.6, 0, 0.8)],
  // the crown drops into place and its jewels catch the light
  crown: [h('chime', 15, 0.6, 0, 1.2), h('sparkle', 20, 0.35, 0.2, 1.4)],
  // the trophy goes up
  trophy: [h('fanfare', 14, 0.75)],
  // the switch clicks, the bulb flickers and comes on
  lightbulb: [h('switch', 3, 0.7), h('glow', 12, 0.6, 0, 1.25)],
  // ---------- time, weather and everyday things ----------
  // the alarm clock rings and shakes
  alarm: [h('alarm', 4, 0.85, [-0.3, 0.3])],
  // the glass turns over and the sand runs; it lands
  hourglass: [h('sand', 10, 0.6, [-0.3, 0.3]), h('tick', 39, 0.5, 0, 0.8)],
  // the button clicks, the hand runs round, and it stops
  stopwatch: [h('button', 3, 0.8), h('ratchet', 8, 0.45, 0, 1.3), h('beep', 42, 0.45, 0, 1.3)],
  // drops fall from the cloud
  'cloud-rain': [h('rain', 6, 0.8, [-0.3, 0.3])],
  // the flake turns, cold and glassy, and settles
  snowflake: [h('sparkle', 8, 0.45, 0, 0.8), h('chime', 30, 0.28, 0, 1.8)],
  // gusts blow across, left to right
  wind: [h('breeze', 4, 0.75, [-0.7, 0.7]), h('breeze', 13, 0.45, [-0.7, 0.7], 1.25)],
  // the umbrella snaps open
  umbrella: [h('whump', 9, 0.95)],
  // the mercury dips, then climbs to the mark
  thermometer: [h('rise', 9, 0.5, 0, 0.6), h('blip', 26, 0.5, 0, 1.4)],
  // the needle swings right, left, right, and finds north
  compass: [h('tick', 6, 0.5, -0.35, 0.9), h('tick', 16, 0.45, 0.45, 0.95), h('tick', 26, 0.35, -0.25, 1), h('tick', 34, 0.25, 0.15, 1.05)],
  // the plane takes off and passes over
  plane: [h('jet', 6, 0.85, [-0.2, 0.7])],
  // the car rocks on its springs and sounds its horn
  car: [h('thud', 6, 0.3, 0, 0.8), h('horn', 14, 0.75)],
  // the coffee is poured; the steam rises in silence
  coffee: [h('pour', 2, 0.75)],
  // the fork and the knife touch
  utensils: [h('clink', 15, 0.9, 0, 1.25)],
  // the flame leaps
  fire: [h('flame', 3, 0.85)],
  // the drop lands
  droplet: [h('drip', 14, 0.95)],
  // the leaf sways out and back
  leaf: [h('leaves', 6, 0.8, [-0.3, 0.4])],
  // ---------- building software ----------
  // the brackets spring apart to both sides and snap back
  code: [h('swish', 8, 0.3, 0, 1.3), h('pop', 14, 0.55, -0.6, 1.1), h('pop', 14, 0.55, 0.6, 1.1), h('tick', 23, 0.4)],
  // three keys, and the prompt answers
  terminal: [h('key', 6, 0.55, -0.2), h('key', 10, 0.55, -0.1, 1.08), h('key', 14, 0.6, 0, 0.94), h('blip', 20, 0.35, 0.2, 0.9)],
  // the bug scuttles
  bug: [h('scuttle', 2, 0.85, [-0.2, 0.2])],
  // the branch grows out to the right and its commit lands
  'git-branch': [h('swish', 6, 0.5, [-0.3, 0.4], 0.9), h('pop', 21, 0.65, 0.4, 1.15)],
  // three layers land, top to bottom
  layers: [h('flap', 12, 0.6, 0, 1.2), h('flap', 16, 0.6, 0, 1.05), h('flap', 20, 0.65, 0, 0.9)],
  // four tiles land clockwise, each a note higher
  grid: [h('mallet', 9, 0.6, -0.4), h('mallet', 13, 0.6, 0.4, 1.26), h('mallet', 17, 0.6, 0.4, 1.5), h('mallet', 21, 0.65, -0.4, 1.89)],
  // each bullet lands and its line is written
  list: [h('key', 7, 0.5, -0.45), h('swish', 6, 0.25, [-0.2, 0.4], 1.6), h('key', 12, 0.5, -0.45, 1.06), h('swish', 11, 0.25, [-0.2, 0.4], 1.7), h('key', 17, 0.5, -0.45, 1.12), h('swish', 16, 0.25, [-0.2, 0.4], 1.8)],
  // the switch goes off to the left, then on to the right
  toggle: [h('switch', 11, 0.8, -0.35, 0.9), h('switch', 31, 0.85, 0.35, 1.12)],
  // the pointer slides up and clicks
  cursor: [h('swish', 2, 0.3, [-0.3, 0.2], 1.4), h('button', 14, 0.9, 0.2)],
  // the spinner turns once
  loader: [h('whir', 2, 0.7)],
  // the plug goes home, with a little spark
  plug: [h('socket', 15, 0.95), h('zap', 17, 0.25, 0, 1.6)],
  // data ticks through the chip
  cpu: [h('blip', 7, 0.85, -0.3, 1), h('blip', 11, 0.85, 0.3, 1.2), h('blip', 15, 0.9, 0, 1.1)],
  // the top server answers, then the one below
  server: [h('tone', 5, 0.4, -0.3, 0.8), h('tone', 15, 0.4, -0.3, 1)],
  // ignition, and lift-off
  rocket: [h('launch', 3, 0.9)],
  // the flask is swirled and it bubbles
  flask: [h('bubble', 8, 0.85)],
  // the wand flicks and the sparks go off
  'magic-wand': [h('swish', 8, 0.4, [-0.3, 0.4], 1.2), h('sparkle', 15, 0.8, 0.4)],
  // the lid dips and the stroke crosses it out
  'eye-off': [h('tick', 5, 0.3, 0, 0.6), h('swish', 6, 0.6, [-0.4, 0.4], 0.9)],
  // ---------- people, messages and feedback ----------
  // the thumb goes up, bright
  'thumbs-up': [h('pop', 14, 0.7, 0.2, 1.2), h('blip', 16, 0.5, 0.2, 1.5), h('pop', 28, 0.35, 0.2, 1.3)],
  // the thumb goes down, low
  'thumbs-down': [h('pop', 14, 0.7, 0.2, 0.75), h('tone', 16, 0.5, 0.2, 0.6), h('pop', 28, 0.35, 0.2, 0.7)],
  // two rising notes as the face grins
  smile: [h('blip', 12, 0.55, 0, 1.2), h('blip', 16, 0.65, 0, 1.5)],
  // two falling notes; the tear lands
  sad: [h('tone', 6, 0.5, 0, 0.8), h('tone', 12, 0.5, 0, 0.6), h('drip', 27, 0.35, 0.3, 1.2)],
  // the sign is written round and closes
  'at-sign': [h('swish', 4, 0.5, [-0.4, 0.4], 0.5), h('pop', 27, 0.4)],
  // four strokes fall into place, left, right, left, right
  hash: [h('key', 6, 0.55, -0.3, 0.9), h('key', 9, 0.55, 0.3, 1), h('key', 12, 0.55, -0.3, 1.1), h('key', 15, 0.55, 0.3, 1.2)],
  // the megaphone calls out to the right
  megaphone: [h('shout', 9, 0.85, [0, 0.5])],
  // the dot pulses and two waves go out
  rss: [h('tone', 8, 0.4, -0.3, 1.2), h('tone', 14, 0.5, 0.2, 1.6)],
  // the arrow jabs left
  reply: [h('swish', 8, 0.6, [0.4, -0.5], 1.1), h('tick', 23, 0.3, -0.3)],
  // the arrow jabs right
  forward: [h('swish', 8, 0.6, [-0.4, 0.5], 1.3), h('tick', 23, 0.3, 0.3, 1.15)],
  // the popper goes off and the confetti flies
  party: [h('popper', 7, 0.95), h('sparkle', 12, 0.5, 0.3, 1.2)],
  // the balloon squeaks as it lifts
  balloon: [h('squeak', 8, 0.7, [-0.2, 0.2])],
  // the medal swings and knocks, twice
  medal: [h('clink', 14, 0.6, -0.3, 1.1), h('clink', 24, 0.35, 0.3, 1.2)],
  // the photo lands; two lines are written beside it
  'id-card': [h('pop', 13, 0.5, -0.4), h('swish', 14, 0.35, [0.1, 0.5], 1.5), h('swish', 18, 0.35, [0.1, 0.4], 1.6)],
  // two quote marks hop, left then right
  quote: [h('pop', 12, 0.6, -0.3, 0.9), h('pop', 17, 0.6, 0.3, 1.05)],
  // the pin goes into the board
  pin: [h('dart', 13, 0.8, 0, 1.2)],
  // two lines are written and the corner peels
  note: [h('swish', 6, 0.4, [-0.3, 0.3], 1.4), h('swish', 11, 0.4, [-0.3, 0.1], 1.5), h('paper', 17, 0.5, 0.4, 1.2)],
  // the picture lands and four lines are set
  news: [h('pop', 9, 0.4, -0.4, 0.9), h('swish', 8, 0.3, [0.1, 0.5], 1.5), h('swish', 11, 0.3, [0.1, 0.5], 1.6), h('swish', 14, 0.3, [-0.4, 0.4], 1.3), h('swish', 18, 0.3, [-0.4, 0.2], 1.4)],
  // a page turns on the left, then on the right
  book: [h('page', 7, 0.8, -0.35), h('page', 12, 0.6, 0.35, 1.1)],
  // ---------- editing and moving things ----------
  // the arrow winds back to the left
  undo: [h('rise', 7, 0.5, [0.4, -0.5], 0.85), h('tick', 27, 0.4, -0.3, 0.9)],
  // the arrow winds on to the right
  redo: [h('rise', 7, 0.5, [-0.4, 0.5], 1.15), h('tick', 27, 0.4, 0.3, 1.2)],
  // the disk clicks in and the drive spins
  save: [h('socket', 8, 0.8, 0, 1.2), h('whir', 13, 0.4, 0, 1.4)],
  // the two corners close in and lock
  crop: [h('tick', 14, 0.6, 0.4, 1.1), h('tick', 16, 0.6, -0.4, 0.95), h('shutter', 24, 0.4, 0, 1.3)],
  // the lens zooms in
  'zoom-in': [h('lens', 6, 0.8), h('tick', 27, 0.3, 0, 1.4)],
  // the lens zooms out, lower
  'zoom-out': [h('lens', 6, 0.75, 0, 0.72), h('tick', 27, 0.3, 0, 0.8)],
  // the arrows push out to both corners
  expand: [h('rise', 6, 0.45, [0, 0.6], 1.3), h('rise', 6, 0.45, [0, -0.6], 1.1), h('pop', 15, 0.4)],
  // the arrows pull in to the middle
  collapse: [h('fall', 6, 0.45, [0.6, 0], 1.3), h('fall', 6, 0.45, [-0.6, 0], 1.1), h('tick', 15, 0.5)],
  // the key turns and the shackle springs
  unlock: [h('keyturn', 3, 0.7, 0, 1.2), h('latch', 15, 0.75, -0.2, 1.3)],
  // one goes up on the left, one down on the right
  sort: [h('rise', 6, 0.5, -0.45, 1.2), h('fall', 8, 0.5, 0.45, 1.2)],
  // the two pass each other
  swap: [h('swish', 6, 0.5, [-0.5, 0.5], 1.2), h('swish', 8, 0.5, [0.5, -0.5], 1)],
  // dragged left, right, and back
  move: [h('fader', 8, 0.6, [-0.5, 0.5]), h('fader', 24, 0.5, [0.5, -0.2], 1.15)],
  // snip, snip
  scissors: [h('snip', 10, 0.9), h('snip', 22, 0.7, 0, 1.08)],
  // the eraser rubs
  eraser: [h('rub', 3, 0.85, [-0.3, 0.3])],
  // four colours are dabbed, left to right
  palette: [h('drip', 11, 0.5, -0.45, 1.3), h('drip', 15, 0.5, -0.2, 1.5), h('drip', 19, 0.5, 0.15, 1.7), h('drip', 23, 0.5, 0.4, 1.9)],
  // one stroke of paint, left to right
  brush: [h('paint', 9, 0.9, [-0.5, 0.4])],
  // three keys: stem, bar, foot
  text: [h('key', 5, 0.6, 0, 0.85), h('key', 13, 0.6, 0, 0.8), h('key', 21, 0.5, 0, 1.3)],
  // four lines knock against the left edge
  'align-left': [h('tick', 15, 0.5, -0.5, 1.3), h('tick', 18, 0.5, -0.5, 1.15), h('tick', 21, 0.5, -0.5, 1), h('tick', 24, 0.5, -0.5, 0.86)],
  // the door opens and the arrow steps in
  'log-in': [h('door', 3, 0.5, 0.3, 1.3), h('latch', 15, 0.6, 0.3, 0.9)],
  // the arrow leaves; the door shuts behind it
  'log-out': [h('whoosh', 6, 0.55, [0, 0.8], 1.4), h('thud', 19, 0.45, -0.3, 1.3)],
  // ---------- health, sport, places and devices ----------
  // the pulse crosses the screen and the monitor beeps on the spike
  activity: [h('activity', 12, 0.9)],
  // the capsule tumbles
  pill: [h('pill', 10, 0.9, [-0.2, 0.2])],
  // the plaster is peeled up
  bandage: [h('bandage', 4, 0.85)],
  // the case lands and its clasp snaps
  medical: [h('medical', 6, 0.9)],
  // the cap goes up
  'graduation-cap': [h('graduation-cap', 8, 0.9)],
  // the marks are run along, end to end
  ruler: [h('ruler', 5, 0.85, [-0.4, 0.4])],
  // the dumbbell is set down
  dumbbell: [h('dumbbell', 29, 0.95)],
  // push off, a big bounce, a small one
  ball: [h('ball', 4, 0.5), h('ball', 22, 0.95), h('ball', 35, 0.5, 0, 1.1)],
  // the bell rings as it pulls away
  bicycle: [h('bicycle', 6, 0.9)],
  // the chain runs out as the anchor drops
  anchor: [h('anchor', 6, 0.9)],
  // the leaves stir
  tree: [h('tree', 6, 0.85, [-0.3, 0.3])],
  // wind over the ridge as the peaks rise
  mountain: [h('mountain', 6, 0.8)],
  // someone lands on the bed
  bed: [h('bed', 7, 0.95)],
  // the door swings open
  door: [h('door-open', 8, 0.9, -0.2)],
  // the screen comes on
  monitor: [h('monitor', 2, 0.9)],
  // the buttons are mashed
  gamepad: [h('gamepad', 6, 0.9)],
  // four keys, typed left to right
  keyboard: [h('keyboard', 7, 0.9, [-0.3, 0.3])],
  // the wheel scrolls
  mouse: [h('mouse', 8, 0.85)],
  // the watch buzzes
  watch: [h('watch', 3, 0.9)],
  // the dial is tuned
  radio: [h('radio', 5, 0.85)],
  // the hinges click as they go on
  glasses: [h('glasses', 12, 0.9)],
  // ---------- screens, connections and states ----------
  // the header slides across and locks
  layout: [h('layout', 5, 0.9, [-0.3, 0.3])],
  // the panel slides shut to the left and out again
  sidebar: [h('sidebar', 3, 0.85, [0.1, -0.5]), h('sidebar', 14, 0.6, [-0.5, 0], 1.15)],
  // a card lands in each column, left to right
  kanban: [h('kanban', 7, 0.8, -0.45), h('kanban', 12, 0.8, 0, 1.08), h('kanban', 17, 0.85, 0.45, 1.16)],
  // the page loads in
  browser: [h('browser', 5, 0.9)],
  // the ridges are read, and the finger is recognised
  fingerprint: [h('fingerprint', 20, 0.9)],
  // the light bar passes up and down
  scan: [h('scanner', 4, 0.9)],
  // the scanner reads the bars
  barcode: [h('barcode', 3, 0.9, [-0.4, 0.4])],
  // the waves go out and the payment is taken
  contactless: [h('contactless', 12, 0.9, 0.2)],
  // the rune is drawn and the device pairs
  bluetooth: [h('bluetooth', 10, 0.9)],
  // four bars, four pips
  signal: [h('signal', 9, 0.9, [-0.4, 0.4])],
  // the waves go up and out
  cast: [h('cast', 6, 0.9, [-0.5, 0.2])],
  // pressed, and it comes on
  power: [h('power', 5, 0.9)],
  // the bell, muffled
  'bell-off': [h('bell-off', 5, 0.95)],
  // the microphone cuts out
  'mic-off': [h('mic-off', 8, 0.95)],
  // a question
  help: [h('help', 8, 0.9)],
  // a warning
  alert: [h('alert', 3, 0.9)],
  // denied, as the stroke lands
  ban: [h('ban', 13, 0.95)],
  // an error
  error: [h('error', 3, 0.9)],
  // the engine revs as the needle climbs
  gauge: [h('gauge', 6, 0.9)],
  // the robot says hello
  robot: [h('robot', 6, 0.9)],
  // the loop is drawn round
  infinity: [h('infinity', 4, 0.85, [-0.5, 0.5])],
  // ---------- money, places and everyday things ----------
  'trending-up': [h('trending-up', 6, 0.9, [-0.4, 0.4])],
  'trending-down': [h('trending-down', 6, 0.9, [-0.4, 0.4])],
  // the clock winds back
  history: [h('history', 6, 0.9)],
  // the machine beeps
  voicemail: [h('voicemail', 4, 0.9)],
  // the note snaps
  cash: [h('cash', 12, 0.95)],
  // the pans tip and settle
  scale: [h('scale', 8, 0.9, [-0.4, 0.4])],
  accessibility: [h('accessibility', 8, 0.9)],
  // the gem glints
  gem: [h('gem', 12, 0.9, 0.3)],
  // the ring lands
  lifebuoy: [h('lifebuoy', 18, 0.9)],
  // the quill scratches
  feather: [h('feather', 8, 0.85, [-0.3, 0.3])],
  // the die tumbles and stops
  dice: [h('dice', 10, 0.9)],
  // the sights close in and the position is found
  locate: [h('locate', 12, 0.9)],
  // the pointer sets off
  navigation: [h('navigation', 6, 0.9, [-0.2, 0.6])],
  // the route is plotted, point to point
  route: [h('route', 6, 0.9, [-0.4, 0.4])],
  // someone sits
  sofa: [h('sofa', 7, 0.9)],
  // the chain is pulled
  lamp: [h('lamp', 8, 0.95, 0.2)],
  // the flower opens
  flower: [h('flower', 10, 0.9)],
  // the paw pats
  paw: [h('paw', 6, 0.95)],
  // a bite
  apple: [h('apple', 10, 0.95)],
  // the slice comes away
  pizza: [h('pizza', 8, 0.9)],
  // the candle is blown out
  cake: [h('cake', 10, 0.9)],
  // ---------- arrows and navigation, second set ----------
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
  // ---------- actions, second set ----------
  // the plus swings round and snaps home
  add: [h('rise', 6, 0.35), h('add', 26, 0.95)],
  // the minus is pulled away
  remove: [h('remove', 8, 0.95)],
  // the tick is written
  tick: [h('own', 5, 0.95, [-0.4, 0.4])],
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
  tap: [h('own', 6, 0.95)],
  swipe: [h('own', 6, 0.9, [-0.7, 0.7])],
  pinch: [h('pinch', 6, 0.9)],
  // held, then let go
  'long-press': [h('long-press', 6, 0.9), h('tick', 32, 0.5)],
  // the frame is pulled out by its corner
  resize: [h('resize', 6, 0.9, [-0.3, 0.4])],
  // the shape goes over
  'flip-horizontal': [h('flip-horizontal', 10, 0.9, [-0.5, 0.5])],
  'flip-vertical': [h('flip-vertical', 10, 0.9)],
  // back out of the bin
  restore: [h('restore', 6, 0.9), h('tick', 16, 0.4)],
  // ---------- interface and layout, second set ----------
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
  button: [h('own', 6, 0.95)],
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
  // ---------- text and editing ----------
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
  // ---------- status and feedback, second set ----------
  // the plus clicks home
  'shield-plus': [h('rise', 6, 0.3), h('shield-plus', 22, 0.95)],
  // the buzzer
  'shield-alert': [h('shield-alert', 4, 0.9)],
  // the bolt is drawn back
  'shield-off': [h('shield-off', 8, 0.9, [-0.4, 0.4])],
  // the seal is pressed
  verified: [h('verified', 24, 0.95)],
  // a fanfare
  award: [h('award', 6, 0.9)],
  // the ribbon runs out
  ribbon: [h('ribbon', 8, 0.9, [-0.2, 0.2])],
  // wound round
  'progress-circle': [h('progress-circle', 5, 0.9, [0.3, -0.3])],
  // tock, tock, tock, and again more quietly
  pending: [h('pending', 10, 0.9, -0.3), h('pending', 15, 0.85, 0, 1.06), h('pending', 20, 0.8, 0.3, 1.12), h('pending', 40, 0.5, -0.3), h('pending', 45, 0.45, 0, 1.06), h('pending', 50, 0.4, 0.3, 1.12)],
  // the motor runs down
  'sync-off': [h('sync-off', 8, 0.9)],
  // saved
  'cloud-check': [h('cloud-check', 11, 0.9)],
  // the air goes out of it
  'cloud-off': [h('cloud-off', 8, 0.9)],
  // up the tube, and down it
  'cloud-upload': [h('cloud-upload', 6, 0.9)],
  'cloud-download': [h('cloud-download', 6, 0.9)],
  // the station is lost
  'wifi-off': [h('wifi-off', 8, 0.9)],
  // two warnings
  'battery-low': [h('battery-low', 6, 0.9), h('battery-low', 12, 0.7)],
  // the current comes in
  'battery-charging': [h('battery-charging', 6, 0.9)],
  // the sweep finds its contact
  radar: [h('radar', 27, 0.9, -0.3)],
  // the siren starts
  siren: [h('siren', 4, 0.9, [-0.4, 0.4])],
  'alert-circle': [h('alert-circle', 4, 0.9)],
  // braked to a stop
  'stop-sign': [h('stop-sign', 6, 0.9, [-0.4, 0])],
  // a snore
  snooze: [h('snooze', 10, 0.85)],
  // the badge pops
  notification: [h('notification', 6, 0.9, 0.4)],
  // the dial turns, and turns back
  contrast: [h('contrast', 6, 0.9), h('contrast', 28, 0.6, 0, 0.92)],
  // two flaps of the flag
  'finish-flag': [h('finish-flag', 8, 0.9, 0.3), h('finish-flag', 18, 0.7, 0.3, 0.9)],
  // pip, pip
  beacon: [h('beacon', 6, 0.9), h('beacon', 12, 0.7, 0, 1.12)],
  // ---------- people, second set ----------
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
  // the badge swings and taps
  'id-badge': [h('id-badge', 16, 0.9), h('id-badge', 26, 0.6, 0, 1.1)],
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
  // ---------- messages, second set ----------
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
  // ---------- files and content, second set ----------
  // picked up
  file: [h('file', 6, 0.9)],
  // two keys
  'file-code': [h('file-code', 6, 0.9, -0.3), h('file-code', 16, 0.7, 0.3, 1.1)],
  // the photo comes out
  'file-image': [h('file-image', 8, 0.9)],
  // the film runs
  'file-video': [h('file-video', 6, 0.9)],
  // a note
  'file-audio': [h('file-audio', 10, 0.9)],
  // zipped
  'file-zip': [h('file-zip', 6, 0.9)],
  // flicking through
  'file-search': [h('file-search', 10, 0.9, [-0.3, 0.4])],
  // locked
  'file-lock': [h('file-lock', 18, 0.95, 0.3)],
  // clipped on
  'file-user': [h('file-user', 7, 0.9)],
  // the flap opens
  'folder-open': [h('folder-open', 8, 0.9)],
  'folder-lock': [h('folder-lock', 18, 0.95)],
  'folder-search': [h('folder-search', 10, 0.9, [-0.3, 0.3])],
  'folder-user': [h('folder-user', 7, 0.9)],
  // the stack lands
  folders: [h('folders', 12, 0.9)],
  // the wire rattles
  notebook: [h('notebook', 6, 0.9, -0.4)],
  // shut
  'book-closed': [h('book-closed', 6, 0.9)],
  // the book goes back on the shelf
  library: [h('library', 16, 0.9, -0.2)],
  // the rings snap
  binder: [h('binder', 11, 0.95, -0.4)],
  // unrolled
  scroll: [h('scroll', 6, 0.9)],
  // the clip snaps, the tick is made
  'clipboard-check': [h('clipboard-check', 12, 0.9), h('tick', 15, 0.4)],
  // three items
  'clipboard-list': [h('clipboard-list', 17, 0.8, -0.3, 0.92), h('clipboard-list', 22, 0.85, -0.3), h('clipboard-list', 27, 0.9, -0.3, 1.08)],
  // signed
  signature: [h('signature', 5, 0.9, [-0.6, 0.6])],
  // stamped
  stamp: [h('stamp', 14, 0.95)],
  // sealed
  certificate: [h('certificate', 22, 0.9, 0.4)],
  // three bars
  'file-chart': [h('file-chart', 12, 0.8, -0.2, 0.92), h('file-chart', 17, 0.85), h('file-chart', 22, 0.9, 0.2, 1.08)],
  // ---------- data and development, second set ----------
  // pushed apart
  braces: [h('braces', 6, 0.9)],
  // knocked together
  brackets: [h('brackets', 14, 0.95)],
  // pinned
  'git-commit': [h('git-commit', 18, 0.95)],
  // the points are thrown
  'git-merge': [h('git-merge', 24, 0.95, 0.4)],
  // the request is slid across
  'git-pull-request': [h('git-pull-request', 7, 0.9, [0.5, -0.2])],
  // the reel turns
  webhook: [h('webhook', 6, 0.9)],
  // chalked up
  function: [h('function', 5, 0.9, -0.3), h('tick', 24, 0.4, 0.4)],
  // the die is shaken
  variable: [h('variable', 6, 0.9)],
  // four relays
  binary: [h('binary', 6, 0.75, -0.4, 0.92), h('binary', 10, 0.8, 0.4), h('binary', 14, 0.85, -0.4, 1.06), h('binary', 18, 0.9, 0.4, 1.12)],
  // three cables go in
  network: [h('network', 5, 0.8, -0.5, 0.92), h('network', 9, 0.85, 0.5), h('network', 13, 0.9, 0, 1.08)],
  // one domino tips the next
  workflow: [h('tick', 7, 0.3, -0.4), h('workflow', 28, 0.95, 0.4)],
  // the star catches
  regex: [h('regex', 6, 0.9, 0.2)],
  // the wave comes up
  'chart-area': [h('chart-area', 6, 0.9)],
  // a slice is cut
  'chart-donut': [h('chart-donut', 5, 0.9, 0.3)],
  // five drops
  'chart-scatter': [h('chart-scatter', 9, 0.7, -0.5, 0.9), h('chart-scatter', 12, 0.75, -0.2), h('chart-scatter', 15, 0.8, 0, 1.1), h('chart-scatter', 18, 0.85, 0.3, 1.2), h('chart-scatter', 21, 0.9, 0.5, 1.3)],
  // three prices printed
  candlestick: [h('candlestick', 10, 0.8, -0.4, 0.92), h('candlestick', 16, 0.85), h('candlestick', 22, 0.9, 0.4, 1.08)],
  // poured through
  funnel: [h('funnel', 6, 0.9)],
  // set down on the dock
  container: [h('container', 38, 0.95)],
  // across, then down
  spreadsheet: [h('spreadsheet', 8, 0.9, 0.2), h('spreadsheet', 24, 0.8, 0.2, 0.92)],
  // the tape goes in
  backup: [h('backup', 16, 0.9)],
  // it seeks
  'hard-drive': [h('hard-drive', 6, 0.9)],
  // the clips snap
  memory: [h('memory', 16, 0.95)],
  // in it goes
  usb: [h('usb', 16, 0.9, [-0.2, 0.3])],
  // a bite
  cookie: [h('cookie', 4, 0.9, 0.4)],
  // clicked together
  api: [h('api', 14, 0.95)],
  // ---------- money and shopping, second set ----------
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
  // ---------- time and places, second set ----------
  // stretched across the days
  'calendar-range': [h('calendar-range', 8, 0.9, [-0.3, 0.3])],
  // the hand jumps on
  'calendar-clock': [h('calendar-clock', 10, 0.9, 0.4)],
  // the day is torn off
  'calendar-day': [h('calendar-day', 11, 0.9)],
  // the globe spins
  'world-clock': [h('world-clock', 8, 0.9, -0.2)],
  // time is up
  timer: [h('timer', 36, 0.9)],
  // a bird at dawn
  sunrise: [h('sunrise', 6, 0.9)],
  // a cricket at dusk
  sunset: [h('sunset', 6, 0.9)],
  // the indicator ticks
  directions: [h('directions', 4, 0.9)],
  // the door shuts
  parking: [h('parking', 6, 0.9)],
  // the pump clicks off
  'gas-station': [h('gas-station', 6, 0.95, 0.4)],
  // plugged in
  'ev-charger': [h('ev-charger', 6, 0.9, 0.3)],
  // two beats on the monitor
  hospital: [h('hospital', 5, 0.9), h('hospital', 17, 0.7)],
  // the bell is rung
  school: [h('school', 8, 0.9)],
  // the door opens to its card
  hotel: [h('hotel', 6, 0.9)],
  // the whistle blows
  factory: [h('factory', 4, 0.9, 0.3)],
  // far below, a horn
  city: [h('city', 8, 0.85)],
  // the bell tolls
  church: [h('church', 6, 0.9)],
  // unzipped
  tent: [h('tent', 8, 0.9)],
  // a gull
  beach: [h('beach', 6, 0.85, [-0.3, 0.3])],
  // the cable hums
  bridge: [h('bridge', 5, 0.9, [-0.5, 0.5])],
  // the foghorn
  lighthouse: [h('lighthouse', 6, 0.9)],
  // the chain runs out
  castle: [h('castle', 8, 0.9)],
  // the sails come round
  windmill: [h('windmill', 8, 0.9)],
  // three pips
  'traffic-light': [h('traffic-light', 6, 0.8, 0, 1.12), h('traffic-light', 16, 0.85), h('traffic-light', 26, 0.9, 0, 0.9)],
  // a car goes by
  road: [h('road', 2, 0.9, [-0.6, 0.6])],
  // ---------- travel and transport ----------
  // the horn
  train: [h('train', 6, 0.9)],
  // the doors hiss
  bus: [h('bus', 6, 0.9, [-0.3, 0.3])],
  // the ship's horn
  ship: [h('ship', 10, 0.9)],
  // hailed
  taxi: [h('taxi', 6, 0.9)],
  // it rolls off
  scooter: [h('scooter', 6, 0.9, [-0.4, 0.4])],
  // revved
  motorcycle: [h('motorcycle', 6, 0.9, [-0.4, 0.4])],
  // the blades chop
  helicopter: [h('helicopter', 4, 0.9)],
  // the bell
  tram: [h('tram', 6, 0.9, [-0.3, 0.3])],
  // the sail fills
  sailboat: [h('sailboat', 6, 0.9)],
  // the burner
  'hot-air-balloon': [h('hot-air-balloon', 10, 0.9)],
  // its wheels on the tiles
  suitcase: [h('suitcase', 6, 0.9, [-0.3, 0.3])],
  // zipped
  backpack: [h('backpack', 5, 0.9)],
  // flicked open
  passport: [h('passport', 6, 0.9)],
  // turned
  'steering-wheel': [h('steering-wheel', 6, 0.9)],
  // it comes to rest
  tire: [h('tire', 22, 0.9, [-0.2, 0.2])],
  // the strap snaps
  helmet: [h('helmet', 16, 0.95)],
  // it calls home
  satellite: [h('satellite', 7, 0.9, 0.3), h('satellite', 13, 0.6, 0.5, 1.1)],
  // up it goes
  drone: [h('drone', 10, 0.9)],
  // the door slides shut
  van: [h('van', 6, 0.9)],
  // chug-chug
  tractor: [h('tractor', 6, 0.9)],
  // nee-naw
  ambulance: [h('ambulance', 6, 0.9, [-0.4, 0.4])],
  // the mast goes up
  forklift: [h('forklift', 6, 0.9, 0.3)],
  // the winch runs
  crane: [h('crane', 6, 0.9, 0.3)],
  // popped
  skateboard: [h('skateboard', 6, 0.95)],
  // the canopy opens
  parachute: [h('parachute', 10, 0.9)],
  // ---------- media and devices, second set ----------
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
  // ---------- design and shapes ----------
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
  // ---------- weather and nature, second set ----------
  // a warm gust as the sun comes out
  'cloud-sun': [h('cloud-sun', 8, 0.85, [-0.3, 0.3])],
  // an owl
  'cloud-moon': [h('cloud-moon', 8, 0.85)],
  // a step in the snow
  'cloud-snow': [h('cloud-snow', 4, 0.9)],
  // thunder
  'cloud-lightning': [h('cloud-lightning', 5, 0.95)],
  // the wind in the fog
  'cloud-fog': [h('cloud-fog', 10, 0.8, [-0.4, 0.4])],
  // up the bars
  rainbow: [h('rainbow', 5, 0.9, [-0.5, 0.5])],
  // the howl
  tornado: [h('tornado', 8, 0.9, [-0.3, 0.3])],
  // patted into shape
  snowman: [h('snowman', 4, 0.9)],
  // it streaks past
  'shooting-star': [h('shooting-star', 6, 0.9, [-0.5, 0.6])],
  // the hum of space
  planet: [h('planet', 8, 0.85)],
  // it breaks
  wave: [h('wave', 5, 0.9, [-0.5, 0.3])],
  // it erupts
  volcano: [h('volcano', 6, 0.9)],
  // a dry rattle
  cactus: [h('cactus', 8, 0.85)],
  // the fronds rustle
  'palm-tree': [h('palm-tree', 8, 0.85)],
  // a cone falls
  'pine-tree': [h('pine-tree', 20, 0.9)],
  // up it pops
  mushroom: [h('mushroom', 5, 0.9)],
  sprout: [h('sprout', 6, 0.9)],
  // plucked
  clover: [h('clover', 6, 0.9)],
  // snipped
  tulip: [h('tulip', 8, 0.9)],
  // two crackles
  campfire: [h('campfire', 6, 0.9, -0.2), h('campfire', 18, 0.7, 0.2, 1.1)],
  // a flutter
  butterfly: [h('butterfly', 5, 0.9)],
  // buzz
  bee: [h('bee', 4, 0.9, [-0.4, 0.4])],
  // plop
  fish: [h('fish', 8, 0.9)],
  // a tweet
  bird: [h('bird', 5, 0.9)],
  // two shells
  shell: [h('shell', 6, 0.9)],
  // ---------- health, food and life, second set ----------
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
  burger: [h('tick', 18, 0.3), h('burger', 22, 0.9)],
  // the scoop lands
  'ice-cream': [h('ice-cream', 14, 0.9)],
  // a bite
  donut: [h('donut', 10, 0.9)],
  // cheers
  wine: [h('wine', 12, 0.9, 0.3)],
  // opened
  beer: [h('beer', 16, 0.9, -0.3)],
  // the hammer falls
  hammer: [h('hammer', 14, 0.95)],
  // the ratchet turns
  wrench: [h('wrench', 6, 0.9)],
  // the screw goes in
  screwdriver: [h('screwdriver', 6, 0.9)],
  // the latch flips
  toolbox: [h('toolbox', 10, 0.95, -0.3), h('toolbox', 16, 0.9, 0.3, 1.08)],
  // a match is struck
  candle: [h('candle', 6, 0.9)],
  // set down
  cheese: [h('cheese', 14, 0.9)],
  // ---------- badges: each file starts at once; the player places it on the badge's pop ----------
  'badge--plus': [h('badge--plus', 0, 0.9)],
  'badge--minus': [h('badge--minus', 0, 0.9)],
  'badge--check': [h('badge--check', 0, 0.9)],
  'badge--x': [h('badge--x', 0, 0.9)],
  'badge--alert': [h('badge--alert', 0, 0.9)],
  'badge--dot': [h('badge--dot', 0, 0.9)],
  'badge--text': [h('badge--text', 0, 0.9)],
};

/**
 * Recordings made for one icon alone. An icon's main sound must be its own: `OWN[icon][src]` replaces the shared
 * one-shot `src` in that icon's score with a recording of what that object itself sounds like. A twin uses its plain
 * icon's recording and adds its own extra.
 */
const OWN: Record<string, Record<string, [string, number, number]>> = {
  'video-message': { blip: [`A video message starting to play: one short soft upward 'bloop'. ${DRY}`, 0.5, 0.2] },
  image: { blip: [`A photo appearing on a screen: one short glassy 'pling'. ${DRY}`, 0.5, 0.22], tick: [`A camera autofocus locking on: one tiny crisp click. ${DRY}`, 0.5, 0.12] },
  info: { blip: [`A helpful tip appearing: one gentle short bell-like 'ding'. ${DRY}`, 0.5, 0.25] },
  database: { blip: [`A hard disk writing a block of data: one short low soft 'thunk'. ${DRY}`, 0.5, 0.18] },
  wifi: { blip: [`A wireless device connecting: one short clean sonar-like 'ping'. ${DRY}`, 0.5, 0.2] },
  cpu: { blip: [`A computer chip processing: one very short high data chirp. ${DRY}`, 0.5, 0.12] },
  smile: { blip: [`A happy cartoon face: one short cheerful rising 'boing' note. ${DRY}`, 0.5, 0.22] },
  'social-post': { thump: [`A double-tap like on a phone screen: one short soft finger tap on glass. ${DRY}`, 0.5, 0.16] },
  eye: { tick: [`An eye blinking: one tiny, very soft, muted flick. ${DRY}`, 0.5, 0.1] },
  menu: { tick: [`A small wooden drawer sliding out: one short soft slide and click. ${DRY}`, 0.5, 0.14] },
  close: { tick: [`A small window snapping shut: one short soft clunk. ${DRY}`, 0.5, 0.14] },
  'volume-off': { tick: [`A loudspeaker being muted: one tiny abrupt cut-off click. ${DRY}`, 0.5, 0.1] },
  compass: { tick: [`A compass needle tapping its glass: one tiny delicate metallic tick. ${DRY}`, 0.5, 0.1] },
  crop: { tick: [`A paper guillotine blade locking down: one small precise metal click. ${DRY}`, 0.5, 0.12] },
  collapse: { tick: [`A small paper fan folding shut: one tiny soft snap. ${DRY}`, 0.5, 0.12] },
  'align-left': { tick: [`A stack of paper tapped once against a desk to straighten it: one small soft tap. ${DRY}`, 0.5, 0.12] },
  presentation: { mallet: [`One single soft note on a vibraphone: warm, mellow, short. ${DRY}`, 0.5, 0.3] },
  star: { mallet: [`One single bright note on a glockenspiel: high, shiny, short. ${DRY}`, 0.5, 0.35] },
  grid: { mallet: [`One single plucked note on a kalimba thumb piano: round and short. ${DRY}`, 0.5, 0.28] },
  briefcase: { thud: [`A leather briefcase set down on a wooden desk: one soft leathery thud. ${DRY}`, 0.5, 0.22] },
  location: { thud: [`A map pin pushed into a cork board: one short soft thunk. ${DRY}`, 0.5, 0.16] },
  inbox: { thud: [`A letter dropped into a metal mail tray: one soft papery thump. ${DRY}`, 0.5, 0.22] },
  bookmark: { thud: [`A book closed gently on a ribbon bookmark: one soft flat paper pat. ${DRY}`, 0.5, 0.2] },
  map: { envelope: [`A folded paper road map shaken open: one short crisp paper snap. ${DRY}`, 0.5, 0.3] },
  checklist: { pop: [`A checkbox ticked with a pen: one short firm pen tap on paper. ${DRY}`, 0.5, 0.14] },
  'person-chat': { pop: [`A speech bubble popping up in a chat app: one soft rubbery 'bwop'. ${DRY}`, 0.5, 0.18] },
  user: { pop: [`A profile card appearing: one short soft muted 'pff' pop. ${DRY}`, 0.5, 0.16] },
  calendar: { pop: [`A page torn off a desk calendar: one short crisp paper flick. ${DRY}`, 0.5, 0.16] },
  gift: { pop: [`The lid of a gift box popping off: one short hollow cardboard pop. ${DRY}`, 0.5, 0.18] },
  'chevron-right': { pop: [`A turn signal lever clicked once: one short plastic tick. ${DRY}`, 0.5, 0.12] },
  'chevron-down': { pop: [`A dropdown menu opening: one short soft downward 'bloop'. ${DRY}`, 0.5, 0.16] },
  'chevron-left': { pop: [`The corner of a page flicked back: one short soft paper flick. ${DRY}`, 0.5, 0.14] },
  'chevron-up': { pop: [`A dropdown menu closing: one short soft upward 'blip'. ${DRY}`, 0.5, 0.16] },
  minus: { pop: [`Something being taken away: one short soft descending 'boop'. ${DRY}`, 0.5, 0.18] },
  users: { pop: [`People joining a call: one short soft double 'bip-bip'. ${DRY}`, 0.5, 0.22] },
  'pie-chart': { pop: [`A wedge sliding out of a wooden puzzle: one short soft wooden slide. ${DRY}`, 0.5, 0.2] },
  share: { pop: [`Something sent out to others: one short bright 'pip'. ${DRY}`, 0.5, 0.14] },
  percent: { pop: [`A price sticker stamped onto a product: one short soft rubber stamp tap. ${DRY}`, 0.5, 0.16] },
  code: { pop: [`Two plastic brackets snapped apart: one short crisp snap. ${DRY}`, 0.5, 0.14] },
  'git-branch': { pop: [`A small twig snapping into place: one short soft woody click. ${DRY}`, 0.5, 0.14] },
  'thumbs-up': { pop: [`A firm approving pat of a hand: one short soft clap-like pat. ${DRY}`, 0.5, 0.16] },
  'thumbs-down': { pop: [`A soft dull 'bonk' of disapproval: one short low round knock. ${DRY}`, 0.5, 0.2] },
  'id-card': { pop: [`A plastic ID card slapped onto a desk: one short flat plastic tap. ${DRY}`, 0.5, 0.14] },
  quote: { pop: [`A rubber ink stamp pressed onto paper: one short soft thump. ${DRY}`, 0.5, 0.16] },
  news: { pop: [`A folded newspaper dropped on a doorstep: one soft papery thwap. ${DRY}`, 0.5, 0.2] },
  copy: { paper: [`A photocopier pushing out one sheet: one short soft paper slide. ${DRY}`, 0.5, 0.3] },
  note: { paper: [`A sticky note peeled off its pad: one short soft sticky peel. ${DRY}`, 0.5, 0.24] },
  layers: { flap: [`A sheet of acetate laid onto a stack: one soft flat plastic slap. ${DRY}`, 0.5, 0.2] },
  edit: { swish: [`A pencil writing one short line on paper: a soft scratchy stroke. ${DRY}`, 0.5, 0.28] },
  'chart-line': { swish: [`A marker pen drawing one line on a whiteboard: a short squeaky stroke. ${DRY}`, 0.5, 0.3] },
  table: { swish: [`A fine pen drawing one ruled line along a ruler: a short even scratch. ${DRY}`, 0.5, 0.2] },
  'eye-off': { swish: [`A thick marker striking through a word: one short firm stroke. ${DRY}`, 0.5, 0.24] },
  'at-sign': { swish: [`A pen drawing one quick loop on paper: a short curling stroke. ${DRY}`, 0.5, 0.34] },
  reply: { swish: [`A message bouncing back: one short soft reversing 'zwip'. ${DRY}`, 0.5, 0.22] },
  forward: { swish: [`A message passed along: one short soft forward 'fwip'. ${DRY}`, 0.5, 0.22] },
  swap: { swish: [`Two playing cards slid past each other on a table: one short soft slide. ${DRY}`, 0.5, 0.24] },
  chat: { key: [`One soft typing tick from a phone touchscreen keyboard. ${DRY}`, 0.5, 0.1] },
  calculator: { key: [`One press of a rubber button on a pocket calculator: a short soft dull click. ${DRY}`, 0.5, 0.1] },
  list: { key: [`One bullet point dabbed onto paper with a felt pen: a tiny soft dab. ${DRY}`, 0.5, 0.1] },
  hash: { key: [`One press of a telephone keypad button: a short muted plastic click. ${DRY}`, 0.5, 0.1] },
  text: { key: [`One strike of an old typewriter key: a short sharp clack. ${DRY}`, 0.5, 0.12] },
  'arrow-right': { whoosh: [`An arrow shot from a bow passing by: one short fast whip of air. ${DRY}`, 0.5, 0.3] },
  'arrow-left': { whoosh: [`A boomerang passing quickly: one short spinning whip of air. ${DRY}`, 0.5, 0.3] },
  'external-link': { whoosh: [`Something zipping out through an open window: one short quick airy zip. ${DRY}`, 0.5, 0.3] },
  'log-out': { whoosh: [`Someone slipping out of a room: one short soft swoosh of a coat. ${DRY}`, 0.5, 0.35] },
  shield: { chime: [`A sword tapping a metal shield lightly: one short muted ringing ting. ${DRY}`, 0.5, 0.4] },
  moon: { chime: [`One soft lullaby music-box note, gentle and dreamy. ${DRY}`, 0.5, 0.5] },
  crown: { chime: [`One short regal shimmer: a single brief bright harp glissando upward. ${DRY}`, 0.5, 0.45] },
  refresh: { rise: [`A rope winding once quickly round a spool: one short spinning whir. ${DRY}`, 0.5, 0.36] },
  'arrow-up': { rise: [`A paper rocket launched upward by a puff of air: one short soft upward 'fwoop'. ${DRY}`, 0.5, 0.3] },
  globe: { rise: [`A desk globe spun once on its stand: one short soft rolling whir. ${DRY}`, 0.5, 0.4] },
  thermometer: { rise: [`Mercury rising in a thermometer: one short smooth rising electronic glide. ${DRY}`, 0.5, 0.36] },
  undo: { rise: [`A cassette tape rewinding briefly: one short fast backward squeal. ${DRY}`, 0.5, 0.3] },
  redo: { rise: [`A cassette tape fast-forwarding briefly: one short fast forward whir. ${DRY}`, 0.5, 0.3] },
  expand: { rise: [`A small accordion stretched open quickly: one short airy rising wheeze. ${DRY}`, 0.5, 0.3] },
  sort: { rise: [`A deck of playing cards riffled once: one short quick ripple of cards. ${DRY}`, 0.5, 0.3] },
  snowflake: { sparkle: [`Ice crystals forming on glass: one short delicate icy crackle and tinkle. ${DRY}`, 0.5, 0.4] },
  'magic-wand': { sparkle: [`A magic wand cast: one short burst of fairy-dust glitter, tiny chimes. ${DRY}`, 0.5, 0.45] },
  paperclip: { clink: [`A metal paper clip slid onto a sheet of paper: one short soft wiry scrape and click. ${DRY}`, 0.5, 0.22] },
  utensils: { clink: [`A fork and a knife touching: one short bright cutlery clink. ${DRY}`, 0.5, 0.2] },
  medal: { clink: [`A medal knocking against a jacket button: one short dull metallic clack. ${DRY}`, 0.5, 0.16] },
  filter: { fall: [`Water draining through a funnel: one short soft gurgling pour. ${DRY}`, 0.5, 0.34] },
  building: { switch: [`An office window lighting up: one tiny fluorescent tube 'tink'. ${DRY}`, 0.5, 0.1] },
  toggle: { switch: [`A small toggle switch flipped: one short soft snappy click. ${DRY}`, 0.5, 0.1] },
  pin: { dart: [`A pushpin pressed into a cork board: one short soft squeaky push and tap. ${DRY}`, 0.5, 0.18] },
  invoice: { printer: [`A cash register ringing up a sale: one short bright 'ka-ching'. ${DRY}`, 0.5, 0.4] },
  move: { fader: [`A computer mouse dragged a short way across a desk: one short soft slide. ${DRY}`, 0.5, 0.28] },
  pause: { button: [`A tape deck pause button pressed: one short clunky mechanical click. ${DRY}`, 0.5, 0.12] },
  video: { button: [`A video camera starting to record: one short soft electronic 'bee-boop'. ${DRY}`, 0.5, 0.2] },
  stopwatch: { button: [`A stopwatch button pressed: one short sharp metallic click. ${DRY}`, 0.5, 0.1] },
  cursor: { button: [`One click of a computer mouse button. ${DRY}`, 0.5, 0.1] },
  server: { tone: [`A server drive spinning up: one short soft rising hum. ${DRY}`, 0.5, 0.22] },
  sad: { tone: [`One short sad descending 'wah' note on a muted trombone. ${DRY}`, 0.5, 0.3] },
  rss: { tone: [`A radio signal pulse: one short soft electronic 'bip'. ${DRY}`, 0.5, 0.18] },
  laptop: { latch: [`A laptop lid closing shut: one soft plastic clap. ${DRY}`, 0.5, 0.16] },
  unlock: { latch: [`A padlock shackle springing open: one short metallic pop and click. ${DRY}`, 0.5, 0.16] },
  'log-in': { latch: [`A door latch clicking shut behind someone: one short solid click. ${DRY}`, 0.5, 0.16] },
  cloud: { breeze: [`A soft puff of air, like a pillow gently squeezed: one short airy 'pff'. ${DRY}`, 0.5, 0.4] },
  archive: { cardboard: [`The lid of a cardboard archive box pushed down: one soft hollow thump. ${DRY}`, 0.5, 0.22] },
  palette: { drip: [`A paintbrush dabbed into wet paint: one short soft wet dab. ${DRY}`, 0.5, 0.16] },
  save: { socket: [`A floppy disk pushed into a disk drive: one short plastic click and clunk. ${DRY}`, 0.5, 0.2] },
  'zoom-out': { lens: [`A camera lens zooming out: one short smooth mechanical whir that falls in pitch. ${DRY}`, 0.5, 0.36] },
  tick: { own: [`A felt-tip pen making one tick mark on a sheet of paper. One single quick stroke in two parts, a short scratch down and a longer flick up, about a fifth of a second. ${DRY}`, 0.5, 0.22] },
  tap: { own: [`A fingertip tapping once on the glass screen of a phone. One single very short soft dull tap, less than a tenth of a second. ${DRY}`, 0.5, 0.1] },
  swipe: { own: [`A dry fingertip swiping quickly across the glass screen of a phone. One single short soft 'fssp', about a fifth of a second. ${DRY}`, 0.5, 0.22] },
  button: { own: [`A large arcade push button pressed down and released. One single short deep springy click, about a sixth of a second. ${DRY}`, 0.5, 0.18] },
  // @own
};
const baseOf = (n: string) => ({ coins: 'coin', chats: 'chat', documents: 'document', 'credit-cards': 'credit-card' } as Record<string, string>)[n] ?? n.replace(/-(dashed|ring|burst|trail|sparkle|drop|file)$/, '');
const ALL: Record<string, [string, number, number]> = { ...SOURCES, ...Object.fromEntries(Object.entries(OWN).flatMap(([icon, m]) => Object.entries(m).map(([src, v]) => [`${icon}.${src}`, v]))) };
const resolve = (icon: string, src: string) => (OWN[icon]?.[src] ? `${icon}.${src}` : OWN[baseOf(icon)]?.[src] ? `${baseOf(icon)}.${src}` : src);
const scoreOf = (icon: string) => SCORES[icon].map((x) => ({ ...x, src: resolve(icon, x.src) }));
/** The recording that carries an icon: its loudest hit (the earliest, on a tie). */
const leadOf = (icon: string) => scoreOf(icon).reduce((a, b) => ((b.gain ?? 1) > (a.gain ?? 1) ? b : a)).src;
/** Icons outside one family that share a lead recording: there must be none. */
function shared() {
  const by = new Map<string, Set<string>>();
  for (const n of names()) { const k = leadOf(n); by.set(k, (by.get(k) ?? new Set()).add(baseOf(n))); }
  return [...by].filter(([, f]) => f.size > 1).map(([k, f]) => `${k}: ${[...f].join(' ')}`);
}

const sh = (cmd: string) => execFileSync('sh', ['-c', cmd], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const retried = new Set<string>();
async function record(key: string): Promise<Buffer> {
  const [text, seconds] = ALL[key];
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY!, 'content-type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: seconds, prompt_influence: 0.7 }),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status} for ${key}: ${(await res.text()).slice(0, 200)}`);
  return Buffer.from(await res.arrayBuffer());
}
/** One of several takes of a new recording, kept aside until the best is chosen (scripts/soundmatch.py --pick). */
async function take(key: string, t: number) {
  const file = `scripts/out/takes/${key}.${t}.mp3`;
  if (existsSync(file)) return;
  writeFileSync(file, await record(key));
  if (peak(file, '') < -24) writeFileSync(file, await record(key));
}
async function source(key: string): Promise<string> {
  const file = `sound/src/${key}.mp3`;
  if (existsSync(file)) return file;
  writeFileSync(file, await record(key));
  // a recording that came back nearly silent would only be noise once raised: ask again, once
  if (peak(file, '') < -24 && !retried.has(key)) { retried.add(key); rmSync(file); return source(key); }
  console.log('made', key);
  return file;
}
const peak = (file: string, filter: string) => Number(/max_volume: (-?[\d.]+) dB/.exec(sh(`ffmpeg -hide_banner -nostdin -i "${file}" -af "${filter}volumedetect" -f null - 2>&1`))?.[1] ?? NaN);
const raw = new Map<string, number>();
/** A one-shot from its first sound to the end of its kept part, faded out so it never clicks or trails. */
const clip = (key: string) => {
  const keep = ALL[key][2], file = `sound/src/${key}.mp3`;
  // recordings arrive at any level: bring each to full scale first, so "its first sound" means the same for all
  if (!raw.has(key)) raw.set(key, -1 - peak(file, ''));
  return `aformat=sample_rates=44100:channel_layouts=mono,volume=${raw.get(key)!.toFixed(1)}dB,silenceremove=start_periods=1:start_threshold=-34dB:start_silence=0.003,atrim=0:${keep},afade=t=out:st=${(keep * 0.5).toFixed(3)}:d=${(keep * 0.5).toFixed(3)}`;
};
const levels = new Map<string, string>();
/** The gain in dB that brings a clip's peak to -3 dBFS, so every one-shot starts from the same level. */
function level(key: string, file: string) {
  if (!levels.has(key)) levels.set(key, (-3 - peak(file, `${clip(key)},`)).toFixed(1));
  return levels.get(key)!;
}

mkdirSync('sound/src', { recursive: true });
const missing = names().filter((n) => !SCORES[n]);
if (missing.length) throw new Error(`no score for: ${missing.join(', ')}`);
if (process.argv.includes('--prompts')) { console.log(JSON.stringify(Object.fromEntries(names().map((n) => [n, ALL[leadOf(n)][0].replace(DRY, '').trim()])))); process.exit(0); }
if (process.argv.includes('--audit')) { const sh2 = shared(); console.log(sh2.join('\n')); console.log(`${sh2.length} recordings lead more than one icon; ${sh2.reduce((n, l) => n + l.split(': ')[1].split(' ').length, 0)} icons affected`); process.exit(0); }
/** Every sound that is mixed: one per icon, and one per badge (`badge--plus`: two hyphens, so it can never be an icon's name). */
const everything = [...names(), ...Object.keys(SCORES).filter((k) => k.startsWith('badge--'))];
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : everything;
// no two icons outside one family may lead with the same recording
const dup = shared();
if (dup.length) throw new Error(`icons share a lead recording:\n${dup.join('\n')}`);
// what is missing is made first, a few at a time
const need = [...new Set(only.flatMap((n) => scoreOf(n).map((x) => x.src)))].filter((k) => !existsSync(`sound/src/${k}.mp3`));
// `--takes`: new recordings are made twice and kept aside; the take that best matches its description is chosen next
if (process.argv.includes('--takes')) {
  mkdirSync('scripts/out/takes', { recursive: true });
  for (let i = 0; i < need.length; i += 3) await Promise.all(need.slice(i, i + 3).flatMap((k) => [1, 2].map((t) => take(k, t))));
  writeFileSync('scripts/out/takes/prompts.json', JSON.stringify(Object.fromEntries(need.map((k) => [k, ALL[k][0].replace(DRY, '').trim()]))));
  console.log(`${need.length} new recordings, two takes each`);
  process.exit(0);
}
for (let i = 0; i < need.length; i += 5) await Promise.all(need.slice(i, i + 5).map(source));
let bytes = 0;
for (const icon of only) {
  const hits = scoreOf(icon).sort((a, b) => a.at - b.at);
  const inputs: string[] = [], graph: string[] = [];
  let end = 0;
  for (const [i, hit] of hits.entries()) {
    const file = await source(hit.src), keep = ALL[hit.src][2] / (hit.rate ?? 1);
    inputs.push('-i', file);
    const [p0, p1] = Array.isArray(hit.pan) ? hit.pan : [hit.pan ?? 0, hit.pan ?? 0];
    const p = `(${p0}+(${p1 - p0})*min(t/${keep.toFixed(3)}\\,1))`;
    const ms = Math.round((hit.at / FPS) * 1000);
    end = Math.max(end, hit.at / FPS + keep);
    graph.push(`[${i}:a]${clip(hit.src)},volume=${level(hit.src, file)}dB,${hit.rate && hit.rate !== 1 ? `asetrate=${Math.round(44100 * hit.rate)},aresample=44100,` : ''}` +
      `aeval=exprs=val(0)*cos((${p}+1)*PI/4)|val(0)*sin((${p}+1)*PI/4):c=stereo,volume=${hit.gain ?? 1},adelay=${ms}|${ms}[h${i}]`);
  }
  const length = Math.min(MAX, end + TAIL).toFixed(3);
  // a very short room, so the left and right placements sit in one space; then trimmed to where the motion's sound ends
  graph.push(`${hits.map((_, i) => `[h${i}]`).join('')}amix=inputs=${hits.length}:normalize=0,aecho=0.9:0.45:13|23:0.12|0.07,alimiter=limit=0.9,apad=whole_dur=${length},atrim=0:${length},afade=t=out:st=${(Number(length) - 0.08).toFixed(3)}:d=0.08[out]`);
  // mixed once to measure it, then brought up towards one level (by 8 dB at most, so a blink stays quieter than a bell)
  const wav = `sound/src/.mix-${icon}.wav`;
  execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...inputs, '-filter_complex', graph.join(';'), '-map', '[out]', '-ac', '2', wav], { stdio: ['ignore', 'ignore', 'pipe'] });
  const lift = Math.max(0, Math.min(8, -6 - peak(wav, ''))).toFixed(1);
  execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', '-i', wav, '-af', `volume=${lift}dB,alimiter=limit=0.9`, '-ac', '2', '-codec:a', 'libmp3lame', '-b:a', '64k', '-joint_stereo', '1', `sound/${icon}.mp3`], { stdio: ['ignore', 'ignore', 'pipe'] });
  rmSync(wav);
  bytes += statSync(`sound/${icon}.mp3`).size;
}
// what was aimed at, for the check: each icon's first hit and the end of its last
writeFileSync('sound/scores.json', JSON.stringify(Object.fromEntries(everything.map((n) => { const s = SCORES[n]; return [n, { first: Math.min(...s.map((x) => x.at)) / FPS, hits: s.length, at: s.map((x) => x.at), src: scoreOf(n).map((x) => x.src) }]; }))));
writeFileSync('src/sound-starts.ts', `/** Generated by scripts/sounds.ts: when each icon's first sound is aimed to start, in seconds. */\nexport const SOUND_STARTS: Record<string, number> = ${JSON.stringify(Object.fromEntries(everything.map((n) => [n, +(Math.min(...SCORES[n].map((x) => x.at)) / FPS).toFixed(3)])))};\n`);
console.log(`mixed ${only.length} icons, ${(bytes / 1024).toFixed(0)} KB in all, ${(bytes / 1024 / only.length).toFixed(1)} KB each`);
