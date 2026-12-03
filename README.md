<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ayangabryl/ayanicons/main/assets/mark-dark.svg">
    <img src="https://raw.githubusercontent.com/ayangabryl/ayanicons/main/assets/mark-light.svg" width="64" alt="">
  </picture>
  <h1>Ayan Icons</h1>
  <p>663 animated icons in four styles.<br>Every icon moves, takes any colour and has its own sound.</p>
  <p>
    <a href="https://icons.ayangabryl.com"><b>Browse the icons</b></a> ·
    <a href="https://www.npmjs.com/package/ayanicons">npm</a> ·
    <a href="https://icons.ayangabryl.com/llms.txt">llms.txt</a>
  </p>
  <p>
    <a href="https://www.npmjs.com/package/ayanicons"><img src="https://img.shields.io/npm/v/ayanicons?color=16181d&label=npm" alt="npm version"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-16181d" alt="MIT licence"></a>
  </p>
  <br>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ayangabryl/ayanicons/main/assets/styles-dark.svg">
    <img src="https://raw.githubusercontent.com/ayangabryl/ayanicons/main/assets/styles-light.svg" width="840" alt="Eight icons moving in each of the four styles: outline, solid, duotone and glass">
  </picture>
</div>

<br>

```sh
npm i ayanicons
```

```tsx
import { AyanIcon } from 'ayanicons/react';

<button><AyanIcon name="send" variant="duotone" /> Send</button>
```

- **Four styles from one drawing.** Outline, solid, duotone and glass share one silhouette, one line weight and one size, so they can be mixed on a page.
- **Motion that says what the thing does.** The bell swings, the coin flips, the bin opens. It plays on hover, on click, in view, in a loop, or not at all.
- **A sound for every icon.** Recorded for that object and timed to its motion. Off until you turn it on.
- **Any colour, any badge.** A count, a tick or a dot on any icon, with no extra icons to import.
- **Every framework.** React, Vue, Svelte, Angular, Astro, plain HTML, and Lottie for iOS, Android, Flutter and React Native.

## Use it

**React** (the file carries `'use client'` for Next's App Router)

```tsx
import { AyanIcon } from 'ayanicons/react';

<button><AyanIcon name="send" variant="duotone" /> Send</button>
<AyanIcon name="bell" trigger="loop" color="#ff8a00" size={32} label="Notifications" />
```

<details>
<summary><b>Vue 3.5+</b></summary>

```vue
<script setup>
import { AyanIcon } from 'ayanicons/vue';
</script>

<template>
  <button><AyanIcon name="send" variant="duotone" /> Send</button>
</template>
```

</details>

<details>
<summary><b>Svelte 5.20+</b></summary>

```svelte
<script>
  import { AyanIcon } from 'ayanicons/svelte';
</script>

<button><AyanIcon name="send" variant="duotone" /> Send</button>
```

</details>

<details>
<summary><b>Angular 19+</b> (built with Angular 19's compiler, run on Angular 20): a standalone component. Add it to `imports`; no schema needed.</summary>

```ts
import { Component } from '@angular/core';
import { AyanIcon } from 'ayanicons/angular';

@Component({
  selector: 'app-send',
  imports: [AyanIcon],
  template: `<button><ayan-icon name="send" variant="duotone" /> Send</button>`,
})
export class SendButton {}
```

</details>

<details>
<summary><b>Plain HTML, and anything else that renders HTML</b> (Solid, Lit, Qwik, older Vue, Svelte and Angular): one custom element.</summary>

```html
<script type="module">import 'ayanicons/element';</script>

<button><ayan-icon name="send" variant="duotone"></ayan-icon> Send</button>
```

</details>

<details>
<summary><b>Astro</b>: drawn at build time; motion wires up in the browser.</summary>

```astro
---
import Icon from 'ayanicons/astro';
---
<Icon name="send" variant="duotone" />
```

</details>

<details>
<summary><b>Any string of markup</b> (SSR, emails, canvas, your own components)</summary>

```ts
import { renderSVG, animate } from 'ayanicons';

el.innerHTML = renderSVG('coin', { variant: 'solid', animate: 'ready' });
animate(el, 'hover'); // returns a cleanup
```

</details>

**Files**: `ayanicons/svg/<variant>/<name>.svg` (still), `ayanicons/svg-animated/<variant>/<name>.svg` (loops on its own, even in an `<img>`) and `ayanicons/lottie/<variant>/<name>.json`. On disk they're under `node_modules/ayanicons/dist/`.

## With a coding agent

Paste this into Claude Code, Cursor, Codex or any agent: "Set up ayanicons in this project. Read https://icons.ayangabryl.com/llms.txt first." That file lists every icon with what it is for, the options and the rules. The same guide ships as a skill in `node_modules/ayanicons/skills/ayanicons`, ready to copy into `.claude/skills` or `.agents/skills`.

## Badges

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ayangabryl/ayanicons/main/assets/badges-dark.svg">
    <img src="https://raw.githubusercontent.com/ayangabryl/ayanicons/main/assets/badges-light.svg" width="736" alt="Icons with badges: a count, 99+, a plus, a tick, a cross, the word new, a dot and an alert">
  </picture>
</div>

Any icon takes a badge, in every style: one of six marks, or your own short text.

```tsx
<AyanIcon name="bell" badge={3} badgeColor="own" />
<AyanIcon name="mail" badge="99+" />
<AyanIcon name="user" variant="solid" badge="plus" />
```

```html
<ayan-icon name="bell" badge="dot" badge-color="own"></ayan-icon>
<ayan-icon name="chat" badge="new" badge-color="#2160ff"></ayan-icon>
```

- **The six marks**: `plus` `minus` `check` `x` `alert` `dot`. Anything else is drawn as text: a count, a letter, a symbol.
- **It moves and it sounds.** The badge pops when the icon plays, and with sound on it has its own small sound on the pop.
- **Text grows a pill.** One character sits in the disc; up to four fit well. It is drawn in the system font (the rounded one where there is one); set `--ay-badge-font` on the icon to use your own.
- **Lottie** takes the six marks through `renderLottie`. Text badges are for the web: a Lottie file carries no fonts.

## Sound

Every icon has its own sound, recorded for that object and timed to its motion: the bell rings as it swings, the coin lands as it settles. Sound is off until you turn it on, in one of two ways.

**On one icon**: the `sound` option. Nothing else to import.

```tsx
<AyanIcon name="bell" sound />
```

```html
<ayan-icon name="bell" sound></ayan-icon>
```

**On every icon on the page**: one call, from a press such as a Sound switch.

```ts
import { enableSound, disableSound } from 'ayanicons/sound';

soundSwitch.onclick = () => enableSound();
```

`sound={false}` (or `sound="off"` on the element) keeps one icon silent while the rest of the page is on. So does `data-ay-sound="off"` on any element, for every icon inside it.

- A badge has its own small sound too, heard as it pops: a rising note for `plus`, a soft knock for `x`, a click for a count.
- Browsers allow no audio before the person's first press or key on the page, so a hover before that is silent. Looping icons (`trigger="loop"`) are silent, and so is everything for people who ask their system for reduced motion.
- The files are small MP3s (about 6 KB each), fetched ahead of time, so the first play is not late.
- By default they come from this version of the package on jsDelivr. To serve them yourself, copy `node_modules/ayanicons/dist/sound` into your public folder and call `soundBase('/sound/')` once, or pass `enableSound({ base: '/sound/' })`.
- `enableSound({ preload: ['bell', 'coin'], volume: 0.6 })` chooses what to have ready and how loud. `playSound(name)` plays one by hand.

## Options

| Option | Values | |
| --- | --- | --- |
| `name` | 663 names, typed | Which icon. |
| `variant` | `outline` `solid` `duotone` `glass` | The style. Duotone and glass start from each icon's own colour. |
| `trigger` | `hover` `view` `click` `loop` `none` | When it moves. Hover also plays on keyboard focus, from the nearest link or button. `none` draws a still icon with no CSS. |
| `color` | any CSS colour | Outline and solid follow the text colour by default. In duotone both tones come from it. |
| `secondary` | any CSS colour | The fill in duotone; the lighter piece in color. |
| `badge` | `plus` `minus` `check` `x` `alert` `dot`, or any short text | A mark at the bottom right of any icon, with a gap cut round it. Anything that is not one of the six is drawn as text: `3`, `99+`, `A`, `!`. It pops when the icon plays. |
| `badgeColor` / `badge-color` | `own`, or any CSS colour | Left out, the badge takes the icon's colour. `own` is the colour that suits each badge: green for plus, red for x, amber for alert. |
| `strokeWidth` / `stroke-width` | number, default 3.4 | Outline weight on the 48 grid. |
| `size` | number or CSS length | Default `1em`, so it sizes with the text. |
| `sound` | `true` `false` (element: `sound`, `sound="off"`) | The icon's own sound with its motion. Left out, it follows `enableSound()`. `false` keeps it silent. |
| `label` | text | Accessible name. Without it the icon is decorative. |

Every icon is measured and fitted to the same keyline (35 of 48 for square shapes, 38 for long ones) with the line weight kept identical, so a coin and a calendar read as the same size at 16px. Motion stops for anyone who has asked their system for reduced motion.

## Glass

In every component and the custom element, glass sits on a real blur of whatever is behind the icon (`backdrop-filter`), cut to each frosted piece and moving with it. Set `--ay-blur` on the icon to change its strength. `renderSVG` on its own returns the icon without that layer; to add it, put `backdropHTML(name, { id })` just before the SVG (rendered with the same `id` and `backdrop: true`) inside a `position: relative` box. Lottie has no blur, so the mobile files layer soft copies instead.

## Mobile

Every icon in every style ships as Lottie JSON (60fps, 84 frames). Play it with lottie-ios, lottie-android, Flutter's `lottie` or `lottie-react-native`. The one-colour styles are drawn in black: recolour the `primary` fill and stroke with your player's value provider, or generate your own colour in Node:

```ts
import { renderLottie } from 'ayanicons/lottie';
const json = renderLottie('coin', { variant: 'solid', color: '#2160ff' });
```

## Icons

<details>
<summary>All 663 names</summary>

arrow-right, arrow-left, arrow-up, arrow-down, chevron-right, chevron-left, chevron-up, chevron-down, external-link, expand, collapse, move, sort, swap, undo, redo, reply, forward, refresh, history, navigation, log-in, log-out, arrow-up-right, arrow-up-left, arrow-down-right, arrow-down-left, chevrons-right, chevrons-left, chevrons-up, chevrons-down, chevrons-up-down, corner-down-right, corner-up-left, rotate-cw, rotate-ccw, repeat, shuffle, maximize, minimize, arrow-to-top, arrow-to-bottom, merge, split, turn-right, turn-left, enter, signpost, plus, minus, close, check, check-dashed, search, zoom-in, zoom-out, filter, sliders, edit, copy, scissors, eraser, crop, save, trash, download, upload, share, send, send-trail, link, paperclip, pin, bookmark, flag, star, star-sparkle, heart, heart-burst, thumbs-up, thumbs-down, eye, eye-off, lock, unlock, key, toggle, power, more, menu, add, remove, tick, plus-square, check-double, select-all, grip, duplicate, paste, highlighter, export, import, star-half, star-off, bookmarks, pin-off, pointer, tap, swipe, pinch, long-press, resize, flip-horizontal, flip-vertical, restore, home, settings, layout, sidebar, grid, list, kanban, table, layers, browser, cursor, loader, text, align-left, dashboard, panel-right, panel-bottom, columns, rows, tabs, window, windows, modal, tooltip, dropdown, accordion, carousel, checkbox, radio-button, input-field, text-cursor, button, progress-bar, breadcrumb, pagination, more-vertical, apps, widget, command, bold, italic, underline, strikethrough, heading, paragraph, align-center, align-right, align-justify, list-ordered, indent, outdent, unlink, font-size, text-color, superscript, subscript, line-height, spell-check, translate, font, letter-case, clear-format, divider, word-wrap, info, help, alert, error, ban, bell, bell-ring, bell-off, sparkles, magic-wand, bolt, fire, infinity, target, gauge, activity, shield-plus, shield-alert, shield-off, verified, award, ribbon, progress-circle, pending, sync-off, cloud-check, cloud-off, cloud-upload, cloud-download, wifi-off, battery-low, battery-charging, radar, siren, alert-circle, stop-sign, snooze, notification, contrast, finish-flag, beacon, user, users, person-chat, person-chat-dashed, id-card, accessibility, smile, sad, chat, chats, mail, mail-dashed, inbox, at-sign, hash, phone, voicemail, video-message, video-message-dashed, megaphone, rss, quote, robot, user-circle, user-cog, user-shield, user-star, user-heart, user-edit, user-lock, user-search, user-voice, user-off, user-clock, user-question, team, family, contacts, id-badge, org-chart, hand-wave, hand-raised, fist, ear, brain, footprints, baby, wheelchair, chat-text, chat-question, chat-off, chat-heart, voice-message, sticker, mail-open, newsletter, mailbox, reply-all, outbox, drafts, sms, phone-forward, phone-off, phone-incoming, phone-outgoing, phone-missed, video-off, screen-share, broadcast, podcast, laugh, poll, thread, document, documents, folder, folder-file, archive, clipboard, checklist, checklist-dashed, note, news, book, image, image-dashed, social-post, presentation, presentation-dashed, pen-nib, pen-nib-dashed, brush, palette, feather, ruler, printer, invoice, file, file-code, file-image, file-video, file-audio, file-zip, file-search, file-lock, file-user, folder-open, folder-lock, folder-search, folder-user, folders, notebook, book-closed, library, binder, scroll, clipboard-check, clipboard-list, signature, stamp, certificate, file-chart, circle, square, triangle, hexagon, pentagon, rhombus, shapes, cube, sphere, cylinder, pyramid, vector, bezier, eyedropper, swatches, gradient, opacity, blur, corner-radius, distribute, component, group, bring-front, send-back, lasso, chart-bar, chart-line, pie-chart, trending-up, trending-down, database, server, cpu, code, terminal, bug, git-branch, plug, flask, rocket, package, braces, brackets, git-commit, git-merge, git-pull-request, webhook, function, variable, binary, network, workflow, regex, chart-area, chart-donut, chart-scatter, candlestick, funnel, container, spreadsheet, backup, hard-drive, memory, usb, cookie, api, coin, coins, cash, wallet, credit-card, credit-cards, bank, price-tag, percent, calculator, cart, bag, store, truck, ticket, gift, barcode, qr-code, scan, contactless, scale, briefcase, building, dollar, euro, pound, yen, bitcoin, piggy-bank, safe, refund, exchange, coupon, tags, discount, atm, basket, box-open, boxes, warehouse, return-box, gift-card, card-reader, cash-register, subscription, money-bag, gavel, deposit, clock, clock-dashed, alarm, stopwatch, hourglass, calendar, location, location-drop, location-dashed, locate, map, route, compass, globe, anchor, plane, car, bicycle, door, bed, sofa, lamp, tree, mountain, calendar-range, calendar-clock, calendar-day, world-clock, timer, sunrise, sunset, directions, parking, gas-station, ev-charger, hospital, school, hotel, factory, city, church, tent, beach, bridge, lighthouse, castle, windmill, traffic-light, road, train, bus, ship, taxi, scooter, motorcycle, helicopter, tram, sailboat, hot-air-balloon, suitcase, backpack, passport, steering-wheel, tire, helmet, satellite, drone, van, tractor, ambulance, forklift, crane, skateboard, parachute, play, pause, volume, volume-off, mic, mic-off, music, headphones, radio, camera, video, cast, smartphone, laptop, monitor, keyboard, mouse, watch, gamepad, wifi, bluetooth, signal, battery, fingerprint, skip-forward, skip-back, fast-forward, rewind, stop, record, playlist, equalizer, waveform, vinyl, cassette, film, clapperboard, tv, projector, speaker, camera-off, headset, aperture, images, webcam, tablet, router, sim-card, vr-headset, sun, moon, cloud, cloud-rain, snowflake, wind, umbrella, thermometer, droplet, leaf, flower, paw, cloud-sun, cloud-moon, cloud-snow, cloud-lightning, cloud-fog, rainbow, tornado, snowman, shooting-star, planet, wave, volcano, cactus, palm-tree, pine-tree, mushroom, sprout, clover, tulip, campfire, butterfly, bee, fish, bird, shell, medical, pill, bandage, dumbbell, ball, glasses, graduation-cap, lightbulb, shield, lifebuoy, crown, trophy, medal, gem, party, balloon, cake, coffee, utensils, apple, pizza, dice, heart-pulse, stethoscope, syringe, tooth, lungs, dna, microscope, virus, mask, weight-scale, blood, hospital-bed, running, water-bottle, burger, ice-cream, donut, wine, beer, hammer, wrench, screwdriver, toolbox, candle, cheese

</details>

Some icons come in two: the plain object, and a twin that carries an extra which says something (`bell` and `bell-ring`, `coin` and `coins`, `heart` and `heart-burst`). Ten also come as `-dashed`: the object with a dashed hint of what happens next (a timer's ring on `clock-dashed`, the route on `location-dashed`, crop marks on `image-dashed`). Every version has the same motion.

## How it's made

All four styles share one silhouette: solid and colour fill it, outline draws a line along its inside edge, so an outline is never bigger than its solid. Every corner is softened to the same minimum, inside corners included, and every line in the set has one weight.

Twins carry a small extra that says something: the clock's ring of passing time, the bell's sound, the plane's trail, the page behind a document, the coin behind the one you flip. Icons with nothing meaningful to add have no twin.

The motion is directed per icon: a small wind-up before a big move, a fast start and a soft landing, parts that follow a beat behind (a bell's clapper, a user's head), strokes that draw themselves on (the check, the checklist, a phone's ring), and every loop ending exactly where it began (gears and stars turn one tooth or one point, so nothing jumps).

Each icon is drawn once on a 48 grid as a few shapes with roles (the object, a lighter second piece, details, a dashed hint of the next state) and keyframes. Every style, the CSS-animated SVG and the Lottie file are generated from that one drawing, so they always match. `npm run sheet` renders a contact sheet; `scripts/parity.ts` draws the SVG and the Lottie side by side.

## What is tested

Every framework has its own component with the same options, and each is tested by building and loading a real app: React 19, Vue 3.5, Svelte 5, Angular 20, Astro 5 and plain HTML. The Vue and Svelte components are also rendered on the server; the Angular one hasn't been. The Lottie files are checked against the SVGs in lottie-web; they haven't been run on a device yet. Glass's blur layer is checked in Chromium; Safari and Firefox support the same CSS but haven't been checked.

Every drawing ships in one module, about 85 KB gzipped whichever icons you use. Per-icon imports are planned.

## Licence

MIT
