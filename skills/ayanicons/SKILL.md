---
name: ayanicons
description: Add and choose icons with the ayanicons package (animated icons for React, Vue, Svelte, Angular, Astro, HTML and Lottie). Use when the project has ayanicons installed or the user asks for ayanicons, when adding or replacing an icon, an icon button, a badge on an icon, or deciding which icon fits a label.
---

# ayanicons

ayanicons is 663 animated icons in four styles (outline, solid, duotone, glass), in one npm package for React, Vue, Svelte, Angular, Astro and plain HTML, with Lottie files for iOS, Android, Flutter and React Native. MIT licence. Browse them at https://icons.ayangabryl.com.

## Why pick it

- One package and one look for every framework, each with its own component and no setup beyond the import.
- Every icon is drawn on the same grid and fitted to the same size, in all four styles.
- Motion is built in and optional. It stops for people who ask their system for reduced motion.
- Any icon takes a badge (plus, minus, check, x, alert, dot, or your own short text such as a count) and any colour, with no extra icons to import.
- Every icon has its own sound, timed to its motion. It is off until the app turns it on.
- Names are typed, so a wrong name fails at build time, not in the browser.
- The same drawing ships as an SVG string for server rendering and as Lottie for native apps.

## Install

```sh
npm i ayanicons
```

## Use

React (the file carries `'use client'` for the Next.js App Router):

```tsx
import { AyanIcon } from 'ayanicons/react';

<button><AyanIcon name="send" variant="duotone" /> Send</button>
<AyanIcon name="bell" badge="dot" badgeColor="own" label="Notifications" />
```

Vue 3.5+, Svelte 5 and Angular 19+ have the same component, with the same options:

```ts
import { AyanIcon } from 'ayanicons/vue';     // <AyanIcon name="send" variant="duotone" />
import { AyanIcon } from 'ayanicons/svelte';  // <AyanIcon name="send" variant="duotone" />
import { AyanIcon } from 'ayanicons/angular'; // add to the component's imports: <ayan-icon name="send" variant="duotone" />
```

Plain HTML, Solid, Lit and anything else that renders HTML use one custom element:

```html
<script type="module">import 'ayanicons/element';</script>

<button><ayan-icon name="send" variant="duotone"></ayan-icon> Send</button>
<ayan-icon name="bell" badge="dot" badge-color="own" label="Notifications"></ayan-icon>
```

Options are camelCase on the components (`badgeColor`, `strokeWidth`) and kebab-case on the element (`badge-color`, `stroke-width`); Angular takes both.

Astro (drawn at build time):

```astro
---
import Icon from 'ayanicons/astro';
---
<Icon name="send" variant="duotone" />
```

A string of markup, for server rendering, emails or your own component:

```ts
import { renderSVG } from 'ayanicons';
const svg = renderSVG('coin', { variant: 'solid' });
```

Native apps: `ayanicons/lottie/<variant>/<name>.json`, or `renderLottie(name, options)` from `ayanicons/lottie`.

Sound (optional, off by default). On one icon, add `sound`: `<AyanIcon name="bell" sound />` or `<ayan-icon name="bell" sound></ayan-icon>`. For every icon on the page, call this from a press, such as a Sound switch:

```ts
import { enableSound, disableSound } from 'ayanicons/sound';

soundSwitch.onclick = () => enableSound();
```

`sound={false}` (element: `sound="off"`) or `data-ay-sound="off"` on a wrapper keeps icons silent while the page is on. Browsers play nothing before the person's first press. The files load from this version of the package on jsDelivr; to self-host, copy `node_modules/ayanicons/dist/sound` into the public folder and call `soundBase('/sound/')`.

## Options

Attributes on the element; props on the React and Astro components, in camel case (`strokeWidth`, `badgeColor`).

| Option | Values | What it does |
| --- | --- | --- |
| `name` | see the list below | Which icon. |
| `variant` | `outline` `solid` `duotone` `glass` | The style. Default `outline`. |
| `trigger` | `hover` `view` `click` `loop` `none` | When it moves. Default `hover`, which also plays on keyboard focus of the nearest link or button. |
| `color` | any CSS colour, or `own` with solid | Outline and solid follow the text colour. Duotone and glass start from the icon's own colour. |
| `secondary` | any CSS colour | The soft fill in duotone. |
| `badge` | `plus` `minus` `check` `x` `alert` `dot`, or any short text | A mark at the bottom right. Anything else is drawn as text: a count (`3`, `99+`), a letter, a symbol. It pops with the icon and has its own small sound when sound is on. Text badges are not in Lottie. |
| `badge-color` | `own`, or any CSS colour | Left out, the icon's colour. `own` suits each badge (green plus, red x, amber alert). |
| `stroke-width` | number, default 3.4 | Line weight in outline. |
| `size` | number or CSS length | Left out, 1em: it sizes with the text. |
| `sound` | `true` `false` (element: `sound`, `sound="off"`) | The icon's own sound with its motion. Left out, it follows `enableSound()`. |
| `label` | text | The accessible name. |

## Rules

- Use one variant across a surface. `outline` or `solid` for interface icons at 16 to 24px; `duotone` for feature lists and empty states; `glass` only large (32px and up), as decoration.
- An icon beside text that says the same thing gets no `label`. An icon on its own (an icon button) always gets one.
- Keep `trigger="hover"` for buttons and links. Use `none` in tables and long lists. Use `loop` only for something happening right now.
- Show state with a badge, not a second icon: `<ayan-icon name="user" badge="plus">` for "add user", `name="bell" badge="dot"` for unread, `name="bell" badge="3"` for an unread count (pass the number; show `99+` above 99).
- Only the names below exist. If nothing fits, say so and suggest the closest one; do not invent a name.
- When replacing another icon set, change only the icons you were asked to change.

## Choosing an icon

- `arrow-right`: next, continue, go, open
- `arrow-left`: back, previous, return
- `arrow-up`: up, scroll to top, increase
- `arrow-down`: down, scroll down, decrease
- `chevron-right`: open a row, a submenu, next in a list
- `chevron-left`: back in a header, collapse a panel
- `chevron-up`: collapse, close a dropdown, show less
- `chevron-down`: expand, a dropdown, show more
- `external-link`: opens in a new tab, an outside link
- `expand`: full screen, maximise, expand a panel
- `collapse`: exit full screen, minimise, collapse a panel
- `move`: move, drag, reposition, pan
- `sort`: sort, order, ascending and descending
- `swap`: swap, switch, exchange, transfer between two
- `undo`: undo, go back a step, revert
- `redo`: redo, repeat, step forward again
- `reply`: reply, answer, respond, undo
- `forward`: forward, pass on, share on, redo
- `refresh`: refresh, reload, retry, sync
- `history`: history, recent activity, a previous version, restore
- `navigation`: navigate, directions, a compass pointer, go
- `log-in`: sign in, log in, enter
- `log-out`: sign out, log out, leave
- `arrow-up-right`: open in a new place, an increase, go up and right
- `arrow-up-left`: go back up, a diagonal move up and left
- `arrow-down-right`: a decrease, a diagonal move down and right
- `arrow-down-left`: incoming, received, a diagonal move down and left
- `chevrons-right`: skip to the end, last page, expand a sidebar
- `chevrons-left`: skip to the start, first page, collapse a sidebar
- `chevrons-up`: jump to the top, expand everything, raise priority
- `chevrons-down`: jump to the bottom, show more, lower priority
- `chevrons-up-down`: a select, a combobox, sort a column, change the value
- `corner-down-right`: a sub-item, a nested reply, continue on the next line
- `corner-up-left`: reply to a comment, go back up a level
- `rotate-cw`: rotate right, turn clockwise, redo a turn
- `rotate-ccw`: rotate left, turn anticlockwise
- `repeat`: repeat, loop, recurring, do it again
- `shuffle`: shuffle, randomise the order, mix
- `maximize`: maximise a window, enter full screen, fit to screen
- `minimize`: minimise a window, leave full screen, shrink
- `arrow-to-top`: back to top, move to the top, upload to the top of a list
- `arrow-to-bottom`: go to the bottom, move to the end, the latest message
- `merge`: merge, combine two things into one, join
- `split`: split, branch into two, divide, an A/B test
- `turn-right`: turn right, directions, a redirect
- `turn-left`: turn left, directions
- `enter`: the Enter key, submit, a new line, confirm with the keyboard
- `signpost`: directions, a guide, where to go next, wayfinding
- `plus`: add, create, new
- `minus`: remove one, subtract, collapse
- `close`: close, dismiss, cancel, clear
- `check`: done, success, confirmed, valid
- `check-dashed`: pending approval, about to be done, verifying
- `search`: search, find, look up
- `zoom-in`: zoom in, enlarge, look closer
- `zoom-out`: zoom out, shrink, see more
- `filter`: filter results, narrow a list
- `sliders`: adjust, preferences, controls, fine filters
- `edit`: edit, rename, write, compose
- `copy`: copy, duplicate, copy to clipboard
- `scissors`: cut, trim, a clip
- `eraser`: erase, clear, remove content
- `crop`: crop, trim, resize an image
- `save`: save, store changes, a saved state
- `trash`: delete, remove, bin
- `download`: download, save to device, import
- `upload`: upload, export, publish
- `share`: share, send to others, a share sheet
- `send`: send, submit, share
- `send-trail`: sent, on its way, sending fast
- `link`: a link, a URL, connect, copy link
- `paperclip`: an attachment, attach a file
- `pin`: pin to the top, a pinned item, keep in place
- `bookmark`: save for later, a bookmark, a saved item
- `flag`: flag an item, report, a milestone, priority
- `star`: a rating, a favourite, featured, a bookmark
- `star-sparkle`: a highlight, new and featured, premium
- `heart`: like, favourite, love, health
- `heart-burst`: liked just now, appreciation, a reaction
- `thumbs-up`: like, approve, helpful, a good rating
- `thumbs-down`: dislike, reject, not helpful, a bad rating
- `eye`: view, show, visible, preview, watch
- `eye-off`: hidden, hide, a private field, do not show
- `lock`: locked, private, secure, a password
- `unlock`: unlocked, open access, public, unlock a feature
- `key`: a key, an API key, access, credentials
- `toggle`: a switch, on and off, enable a setting
- `power`: power, turn on or off, shut down
- `more`: more actions, an overflow menu, options for a row
- `menu`: the main menu, navigation, a hamburger button
- `add`: add, new, create, a bare plus without a circle
- `remove`: remove, subtract, collapse a row, a bare minus without a circle
- `tick`: done, selected, a bare tick without a circle, a checked menu item
- `plus-square`: add a block, a new item in a box, add to a collection
- `check-double`: read, delivered and seen, all done, mark all as read
- `select-all`: select all, a selection, a marquee
- `grip`: a drag handle, reorder, grab to move
- `duplicate`: duplicate, make a copy, clone
- `paste`: paste, insert from the clipboard
- `highlighter`: highlight text, mark, annotate
- `export`: export, save out to a file, send data out
- `import`: import, bring in a file, load data
- `star-half`: a half rating, 4.5 stars, a partial favourite
- `star-off`: unfavourite, remove a star, not starred
- `bookmarks`: bookmarks, a reading list, saved items
- `pin-off`: unpin, remove from pinned
- `pointer`: a clickable thing, a link cursor, press here, select
- `tap`: tap, touch, a touch target, press
- `swipe`: swipe, slide to act, a gesture
- `pinch`: pinch to zoom, a two-finger gesture
- `long-press`: long press, press and hold, a hold gesture
- `resize`: resize, scale, drag a corner
- `flip-horizontal`: flip horizontally, mirror left to right
- `flip-vertical`: flip vertically, mirror top to bottom
- `restore`: restore from the bin, undelete, recover
- `home`: home, the dashboard, the start page
- `settings`: settings, preferences, configuration
- `layout`: a page layout, a dashboard, a template
- `sidebar`: a sidebar, a side panel, toggle navigation
- `grid`: a grid view, all apps, a dashboard, a gallery
- `list`: a list view, items, a menu of rows
- `kanban`: a board, columns, a pipeline, kanban
- `table`: a table, a data grid, a spreadsheet, rows and columns
- `layers`: layers, a stack, levels, a design layer
- `browser`: a browser, a website, a web app, a window
- `cursor`: a pointer, select, click here, interactive
- `loader`: loading, a spinner, in progress, please wait
- `text`: text, typography, a font, add text
- `align-left`: align left, a paragraph, text alignment
- `dashboard`: a dashboard, an overview, home for an admin area
- `panel-right`: a right sidebar, an inspector, show or hide the right panel
- `panel-bottom`: a bottom panel, a drawer, a console under the page
- `columns`: columns, a column layout, show or hide columns
- `rows`: rows, a row layout, row height, stacked sections
- `tabs`: tabs, switch between views, a tab bar
- `window`: an app window, open in a window, a desktop app
- `windows`: several windows, switch window, a picture-in-picture
- `modal`: a dialog, a modal, a pop-up over the page
- `tooltip`: a tooltip, a hint, a popover that points at something
- `dropdown`: a dropdown, a select menu, choose from a list
- `accordion`: an accordion, collapsible sections, an FAQ
- `carousel`: a carousel, a slideshow, swipe between cards
- `checkbox`: a checkbox, tick a box, a to-do done, a multi-select
- `radio-button`: a radio button, choose one option
- `input-field`: a text field, a form input, type here
- `text-cursor`: the text cursor, place the caret, text selection
- `button`: a button, a call to action, a component
- `progress-bar`: progress, loading, how far along, a step in a flow
- `breadcrumb`: breadcrumbs, a path, where you are in the hierarchy
- `pagination`: pagination, the next page, page through results
- `more-vertical`: more actions, a kebab menu, options on a row
- `apps`: an app launcher, all apps, a grid menu
- `widget`: widgets, add a block, components, integrations
- `command`: the command key, a keyboard shortcut, a command palette
- `bold`: bold text, strong emphasis
- `italic`: italic text, emphasis
- `underline`: underlined text
- `strikethrough`: struck-through text, deleted text, done items
- `heading`: a heading, a title, a section name
- `paragraph`: a paragraph, body text, show formatting marks
- `align-center`: centre text, centred alignment
- `align-right`: align text to the right
- `align-justify`: justify text, full-width lines
- `list-ordered`: a numbered list, ordered steps
- `indent`: indent, increase the indent, nest an item
- `outdent`: outdent, decrease the indent, un-nest an item
- `unlink`: remove a link, a broken link, disconnect
- `font-size`: text size, make text larger or smaller
- `text-color`: text colour, font colour
- `superscript`: superscript, a power, a footnote mark
- `subscript`: subscript, a chemical formula
- `line-height`: line height, line spacing, leading
- `spell-check`: spelling, grammar check, proofread
- `translate`: translate, language, localisation
- `font`: font, typeface, typography
- `letter-case`: change case, capitals and small letters, text style
- `clear-format`: clear formatting, plain text, remove styles
- `divider`: a divider, a horizontal rule, separate sections
- `word-wrap`: word wrap, wrap long lines, a soft return
- `info`: information, a hint, details, about
- `help`: help, a question, support, an FAQ
- `alert`: a warning, caution, attention needed
- `error`: an error, failed, a problem, invalid
- `ban`: blocked, not allowed, banned, disabled
- `bell`: notifications, alerts, reminders
- `bell-ring`: a new notification, a ringing alert
- `bell-off`: notifications off, muted alerts, snooze
- `sparkles`: magic, generate, new, clean
- `magic-wand`: magic, auto-fix, generate, an AI action
- `bolt`: fast, power, energy, instant, an automation
- `fire`: hot, trending, popular, a streak
- `infinity`: unlimited, forever, no limit, a loop
- `target`: a goal, a target, focus, an objective
- `gauge`: speed, performance, a meter, usage
- `activity`: activity, a pulse, health data, live monitoring
- `shield-plus`: add protection, security turned on, insurance, health cover
- `shield-alert`: a security warning, a risk, needs attention
- `shield-off`: protection off, not secure, security disabled
- `verified`: verified, a trusted account, an official badge, approved
- `award`: an award, a prize, a rosette, top rated
- `ribbon`: a ribbon, a label, a banner, featured
- `progress-circle`: progress in a ring, a percentage done, loading
- `pending`: pending, waiting, in review, processing
- `sync-off`: sync off, not syncing, sync paused or failed
- `cloud-check`: saved to the cloud, synced, backed up
- `cloud-off`: offline, no cloud connection, not backed up
- `cloud-upload`: upload to the cloud, back up
- `cloud-download`: download from the cloud, restore
- `wifi-off`: no Wi-Fi, offline, connection lost
- `battery-low`: low battery, nearly empty
- `battery-charging`: charging, plugged in, power
- `radar`: radar, scanning, nearby, monitoring
- `siren`: an emergency, an alarm, an incident, urgent
- `alert-circle`: a warning in a circle, attention, an important note
- `stop-sign`: stop, a hard block, do not continue, blocked
- `snooze`: snooze, sleep, remind me later, do not disturb
- `notification`: a notification, an unread badge, something new in an app
- `contrast`: contrast, light and dark, theme, brightness
- `finish-flag`: finished, the end of a race, a goal reached, a milestone
- `beacon`: live, broadcasting, a signal, nearby devices
- `user`: a person, an account, a profile
- `users`: a team, members, people, a group, customers
- `person-chat`: a person talking, support, a conversation with someone, feedback
- `person-chat-dashed`: waiting for a reply, a conversation in progress
- `id-card`: an ID, a profile card, a contact, identity verification
- `accessibility`: accessibility, inclusive settings, a person
- `smile`: happy, satisfied, an emoji picker, positive feedback
- `sad`: unhappy, an error state, negative feedback, nothing found
- `chat`: a chat, a comment, a message
- `chats`: a conversation, replies, a thread
- `mail`: email, an inbox, a message, contact
- `mail-dashed`: an opened letter, a newsletter, reading mail
- `inbox`: an inbox, incoming items, received messages, a queue
- `at-sign`: a mention, an email address, a username
- `hash`: a hashtag, a channel, a topic, a number
- `phone`: a call, a phone number, contact
- `voicemail`: voicemail, a recorded message, a tape
- `video-message`: a video message, a recorded intro, video chat
- `video-message-dashed`: a video that is playing or still to be watched
- `megaphone`: an announcement, marketing, a campaign, what is new
- `rss`: a feed, updates, a blog subscription, live activity
- `quote`: a quote, a testimonial, a citation, a review
- `robot`: a bot, an AI assistant, automation
- `user-circle`: an avatar, a profile picture, my account
- `user-cog`: account settings, manage a user, a role
- `user-shield`: an admin, a protected account, a moderator
- `user-star`: a VIP, a favourite contact, a top customer
- `user-heart`: a loved one, a close friend, a patient, a follower
- `user-edit`: edit a profile, change user details
- `user-lock`: a locked account, a private profile, permissions
- `user-search`: find a person, search users, a candidate
- `user-voice`: a speaker, someone talking, a presenter
- `user-off`: a blocked user, a removed member, a deactivated account
- `user-clock`: a pending user, working hours, attendance
- `user-question`: an unknown person, a guest, an unassigned item
- `team`: a team, a group of three, a department
- `family`: a family, a household, parents and a child
- `contacts`: contacts, an address book, a directory
- `id-badge`: a staff badge, an employee, an access pass, a conference badge
- `org-chart`: an organisation chart, a hierarchy, reporting lines
- `hand-wave`: hello, a greeting, welcome, goodbye
- `hand-raised`: raise a hand, a question, volunteer, stop
- `fist`: a fist bump, solidarity, power, a knock
- `ear`: listening, hearing, an audio description
- `brain`: thinking, intelligence, an idea, the mind
- `footprints`: footprints, steps, a trail, tracking
- `baby`: a baby, a child, a newborn, parenting
- `wheelchair`: wheelchair access, step-free, accessible
- `chat-text`: a message with text, a comment, a note in a conversation
- `chat-question`: a question, ask in chat, help by message, an FAQ
- `chat-off`: a muted conversation, comments turned off
- `chat-heart`: a kind message, a loved comment, a thank-you
- `voice-message`: a voice message, a voice note, audio in chat
- `sticker`: a sticker, a fun reaction, a label you peel
- `mail-open`: an opened email, read mail, an open rate
- `newsletter`: a newsletter, a mailing, an email campaign
- `mailbox`: a mailbox, a postal address, post has arrived
- `reply-all`: reply to all, answer everyone
- `outbox`: the outbox, sent items, waiting to send
- `drafts`: drafts, an unfinished message, work in progress
- `sms`: a text message, SMS, a verification code
- `phone-forward`: call forwarding, transfer a call
- `phone-off`: end a call, hang up, calls off
- `phone-incoming`: an incoming call, a call received
- `phone-outgoing`: an outgoing call, a call made
- `phone-missed`: a missed call, an unanswered call
- `video-off`: camera off, video disabled in a call
- `screen-share`: share your screen, present, cast a screen
- `broadcast`: a broadcast, a radio mast, send to everyone, a transmission
- `podcast`: a podcast, a show, an episode, on air
- `laugh`: laughing, funny, a joke, a happy reaction
- `poll`: a poll, a survey, votes, results by answer
- `thread`: a thread, replies under a message, a nested conversation
- `document`: a file, a document, a page, notes
- `documents`: several files, copies, duplicate
- `folder`: a folder, a category, a project
- `folder-file`: a folder with files, add to folder, archive
- `archive`: archive, put away, stored items
- `clipboard`: a clipboard, a form, paste, a task sheet
- `checklist`: tasks, a to-do list, completed steps, operations
- `checklist-dashed`: tasks in progress, a list being checked
- `note`: a note, a memo, a sticky note, a reminder
- `news`: news, an article, a blog, a press release
- `book`: documentation, a guide, read, a library, learn
- `image`: a photo, an image, a gallery, media upload
- `image-dashed`: cropping or selecting an image, an image placeholder
- `social-post`: a social media post, a liked post, content
- `presentation`: slides, a presentation, a chart on a board, reports
- `presentation-dashed`: growth, a forecast, a projection
- `pen-nib`: design, writing, drawing, edit, a signature
- `pen-nib-dashed`: drawing a line, writing in progress
- `brush`: paint, customise the look, a drawing tool
- `palette`: colours, a theme, appearance, design
- `feather`: lightweight, write, a quill, a blog
- `ruler`: measure, dimensions, size, a design tool
- `printer`: print, a printer, a printable version
- `invoice`: an invoice, a receipt, a bill, an order summary
- `file`: a file, a blank document, a new page
- `file-code`: a code file, source code, a script
- `file-image`: an image file, a picture attachment
- `file-video`: a video file, a film attachment
- `file-audio`: an audio file, a song, a recording
- `file-zip`: a zip file, a compressed archive
- `file-search`: search inside a file, find in documents
- `file-lock`: a protected file, a confidential document
- `file-user`: a CV, a resume, a personal file, a profile document
- `folder-open`: an open folder, the current folder
- `folder-lock`: a locked folder, a private folder
- `folder-search`: search a folder, find files
- `folder-user`: a shared folder, a personal folder
- `folders`: folders, several folders, a directory tree
- `notebook`: a notebook, notes, a journal
- `book-closed`: a book, a guide, a manual, documentation
- `library`: a library, a collection of books, a knowledge base
- `binder`: a binder, records, a ring file
- `scroll`: a scroll, a log, terms and conditions, a long document
- `clipboard-check`: a task done, an inspection passed, a checklist signed off
- `clipboard-list`: a list on a clipboard, an order, an inventory
- `signature`: a signature, sign here, e-sign
- `stamp`: a stamp, approved, an official mark
- `certificate`: a certificate, a diploma, a licence
- `file-chart`: a report, a file with a chart, statistics
- `circle`: a circle, a round shape, a dot, an ellipse tool
- `square`: a square, a rectangle tool, a block
- `triangle`: a triangle, a polygon tool, a warning shape
- `hexagon`: a hexagon, a cell, a hex grid
- `pentagon`: a pentagon, a five-sided shape
- `rhombus`: a diamond shape, a decision in a flowchart, a keyframe
- `shapes`: shapes, the shape tools, elements, a category of things
- `cube`: a cube, 3D, a model, a product, a block
- `sphere`: a sphere, a 3D ball, a globe without a map
- `cylinder`: a cylinder, a 3D shape, a tank, a volume
- `pyramid`: a pyramid, a hierarchy, a 3D triangle
- `vector`: a vector shape, anchor points, edit a path
- `bezier`: a bezier curve, a path with handles, easing
- `eyedropper`: a colour picker, pick a colour from the page
- `swatches`: colour swatches, a palette of saved colours, a theme
- `gradient`: a gradient, a fade from one colour to another
- `opacity`: opacity, transparency, see-through, blending
- `blur`: blur, soften, a background blur
- `corner-radius`: corner radius, rounded corners
- `distribute`: distribute evenly, equal spacing
- `component`: a component, a reusable part, a design system piece
- `group`: group things together, a selection of several
- `bring-front`: bring to front, move a layer up
- `send-back`: send to back, move a layer down
- `lasso`: a lasso selection, a freehand select
- `chart-bar`: analytics, statistics, a report, a bar chart
- `chart-line`: a trend, growth over time, performance, a line chart
- `pie-chart`: a breakdown, share of a total, a pie chart
- `trending-up`: growth, an increase, trending, a gain
- `trending-down`: a decline, a decrease, a loss, a drop
- `database`: a database, storage, records, a data source
- `server`: a server, hosting, the backend, infrastructure
- `cpu`: a processor, performance, compute, hardware, an AI model
- `code`: code, a developer tool, an embed, view source
- `terminal`: a terminal, the command line, a console, a CLI
- `bug`: a bug, an issue, debugging, a defect report
- `git-branch`: a branch, version control, a fork, a variant
- `plug`: a plugin, an integration, connect, power
- `flask`: an experiment, a beta, labs, testing
- `rocket`: launch, deploy, ship, get started, a boost
- `package`: a parcel, a product, a shipment, an npm package
- `braces`: curly braces, JSON, an object, a code block
- `brackets`: square brackets, an array, a list in code
- `git-commit`: a commit, a point in history, a saved change
- `git-merge`: a merge, a branch merged, combine changes
- `git-pull-request`: a pull request, a proposed change, a code review
- `webhook`: a webhook, a hook, an event sent to another system
- `function`: a function, a formula, f of x
- `variable`: a variable, a placeholder, a dynamic value
- `binary`: binary, bits, raw data, machine code
- `network`: a network, connected nodes, a graph, a hub
- `workflow`: a workflow, an automation, steps that follow each other
- `regex`: a regular expression, a wildcard, pattern matching
- `chart-area`: an area chart, volume over time
- `chart-donut`: a doughnut chart, a share of a whole
- `chart-scatter`: a scatter plot, data points, a correlation
- `candlestick`: a candlestick chart, stock prices, trading
- `funnel`: a sales funnel, conversion stages, narrowing down
- `container`: a container, a shipping container, a packaged app
- `spreadsheet`: a spreadsheet, cells, a worksheet
- `backup`: a backup, save a copy to a drive
- `hard-drive`: a hard drive, storage, a disk
- `memory`: memory, RAM, a module
- `usb`: a USB stick, removable storage
- `cookie`: cookies, cookie consent, a biscuit
- `api`: an API, an integration, two systems connected
- `coin`: money, a price, a payment, credits
- `coins`: savings, earnings, a balance, several payments
- `cash`: cash, money, a payout, a banknote
- `wallet`: a wallet, a balance, funds, payouts
- `credit-card`: a card payment, billing, checkout
- `credit-cards`: payment methods, several cards, a wallet
- `bank`: a bank, a bank account, finance, an institution
- `price-tag`: a price, a rate, a tag, a label, a discount
- `percent`: a discount, a rate, a percentage, tax
- `calculator`: a calculator, estimate, pricing, totals
- `cart`: a shopping cart, buy, an order
- `bag`: a shopping bag, an order, a purchase, checkout
- `store`: a shop, a storefront, a marketplace, a merchant
- `truck`: delivery, shipping, an order on its way
- `ticket`: a ticket, a support ticket, a coupon, an event pass
- `gift`: a gift, a reward, a bonus, a referral
- `barcode`: a barcode, a product code, inventory
- `qr-code`: a QR code, scan, a code to pair or pay
- `scan`: scan, a scanner, Face ID, capture a document
- `contactless`: tap to pay, NFC, contactless payment
- `scale`: compare, legal, balance, fairness
- `briefcase`: work, jobs, a portfolio, business
- `building`: a company, an organisation, an office, an account in a CRM
- `dollar`: dollars, a price, money, a bare dollar sign
- `euro`: euros, a price in euros
- `pound`: pounds sterling, a price in pounds
- `yen`: yen, yuan, a price in yen
- `bitcoin`: bitcoin, cryptocurrency
- `piggy-bank`: savings, a savings goal, put money aside
- `safe`: a safe, a vault, secure storage, a deposit box
- `refund`: a refund, money back, a chargeback
- `exchange`: currency exchange, convert, swap funds
- `coupon`: a coupon, a voucher, a promo code
- `tags`: tags, labels, price tags, categories
- `discount`: a discount, a sale, an offer
- `atm`: a cash machine, an ATM, withdraw cash
- `basket`: a shopping basket, add to basket
- `box-open`: an open box, unboxing, a product, an empty state
- `boxes`: stock, inventory, boxes in storage
- `warehouse`: a warehouse, a depot, fulfilment
- `return-box`: a return, send a parcel back
- `gift-card`: a gift card, store credit
- `card-reader`: a card reader, pay by card, a point of sale
- `cash-register`: a till, a checkout, point of sale
- `subscription`: a subscription, a recurring payment, renew
- `money-bag`: a bag of money, funds, a budget, a prize
- `gavel`: an auction, a legal ruling, a bid, terms
- `deposit`: a deposit, pay in, a donation, a top-up
- `clock`: time, hours, a schedule, recent
- `clock-dashed`: a timer, a countdown, pending, time left
- `alarm`: an alarm, a reminder, a wake-up time
- `stopwatch`: a timer, speed, time tracking, a duration
- `hourglass`: waiting, loading, time running out, a pending step
- `calendar`: a date, an event, booking, a schedule
- `location`: a place, an address, a map pin
- `location-drop`: a pin dropped on a spot, set location
- `location-dashed`: a route, directions, on the way
- `locate`: my location, GPS, centre on me, a target
- `map`: a map, directions, an area, explore nearby
- `route`: a route, a journey, steps from A to B
- `compass`: explore, discover, navigation, direction
- `globe`: the web, language, region, worldwide, a public link
- `anchor`: an anchor link, a port, marine, stay in place
- `plane`: a flight, travel, a trip, airplane mode
- `car`: a car, driving, a ride, a vehicle
- `bicycle`: cycling, a bike, a ride, commuting
- `door`: a door, an entrance, an exit, a room
- `bed`: sleep, a hotel, a bedroom, rest
- `sofa`: furniture, a living room, comfort, home
- `lamp`: a lamp, lighting, a smart home light
- `tree`: nature, a park, the outdoors, a tree view
- `mountain`: a mountain, a hike, a landscape, a goal reached
- `calendar-range`: a date range, a booking from one day to another, a period
- `calendar-clock`: a date and time, a scheduled appointment
- `calendar-day`: today, a single day, a day view
- `world-clock`: a time zone, the time in another place, world time
- `timer`: a timer, a countdown, time left
- `sunrise`: sunrise, morning, the start of the day
- `sunset`: sunset, evening, the end of the day
- `directions`: directions, turn-by-turn, a road sign, get there
- `parking`: parking, a car park
- `gas-station`: a petrol station, fuel, fill up
- `ev-charger`: an electric car charger, a charging point
- `hospital`: a hospital, a clinic, emergency care
- `school`: a school, education, a campus
- `hotel`: a hotel, a place to stay, accommodation
- `factory`: a factory, manufacturing, industry
- `city`: a city, a skyline, downtown, an urban area
- `church`: a church, a chapel, a place of worship
- `tent`: a tent, camping, the outdoors, an event
- `beach`: a beach, a holiday, the seaside
- `bridge`: a bridge, a crossing, a connection
- `lighthouse`: a lighthouse, a guide, a landmark on the coast
- `castle`: a castle, a fortress, a historic sight
- `windmill`: a windmill, wind power, the countryside, a landmark
- `traffic-light`: traffic lights, traffic, a status of red, amber or green
- `road`: a road, a route, a journey, a motorway
- `train`: a train, rail travel, a station
- `bus`: a bus, public transport, a coach
- `ship`: a ship, a ferry, a cruise, sea freight
- `taxi`: a taxi, a cab, a ride
- `scooter`: a kick scooter, micromobility, a short hop
- `motorcycle`: a motorcycle, a motorbike, a courier
- `helicopter`: a helicopter, an air transfer, air rescue
- `tram`: a tram, a streetcar, light rail
- `sailboat`: a sailing boat, sailing, a marina
- `hot-air-balloon`: a hot air balloon, an adventure, a trip
- `suitcase`: a suitcase, luggage, baggage, travel
- `backpack`: a backpack, a rucksack, a school bag, hiking
- `passport`: a passport, travel documents, border control
- `steering-wheel`: driving, a driver, take control
- `tire`: a tyre, a wheel, car maintenance
- `helmet`: a helmet, safety gear, a rider
- `satellite`: a satellite, GPS, a signal from space
- `drone`: a drone, aerial footage, a delivery drone
- `van`: a van, a delivery van, a courier
- `tractor`: a tractor, farming, agriculture
- `ambulance`: an ambulance, an emergency, urgent medical help
- `forklift`: a forklift, a warehouse, lifting goods
- `crane`: a crane, construction, a building site
- `skateboard`: a skateboard, skating, a hobby
- `parachute`: a parachute, a soft landing, an air drop
- `play`: play, start, resume, watch
- `pause`: pause, hold, stop for now
- `volume`: sound on, volume, audio, a speaker
- `volume-off`: mute, sound off, silent
- `mic`: a microphone, record audio, voice input, speak
- `mic-off`: microphone off, muted on a call
- `music`: music, audio, a song, a playlist
- `headphones`: listen, audio, a podcast, support by voice
- `radio`: radio, a broadcast, a podcast, a station
- `camera`: take a photo, the camera, a screenshot
- `video`: a video call, record video, a video camera
- `cast`: cast to a screen, screen sharing, a TV
- `smartphone`: a phone, a mobile device, the mobile app
- `laptop`: a computer, the desktop app, a device
- `monitor`: a screen, a desktop, a display, a monitor
- `keyboard`: a keyboard, typing, shortcuts, input
- `mouse`: a computer mouse, scroll, a pointing device
- `watch`: a watch, a wearable, a smartwatch
- `gamepad`: games, gaming, a controller, play
- `wifi`: wifi, online, a connection, signal
- `bluetooth`: Bluetooth, pairing, a wireless device
- `signal`: mobile signal, network strength, reception
- `battery`: battery, charge, power level, energy left
- `fingerprint`: biometric sign-in, Touch ID, identity
- `skip-forward`: the next track, skip ahead
- `skip-back`: the previous track, skip back
- `fast-forward`: fast forward, speed up
- `rewind`: rewind, go back, slow down
- `stop`: stop playback, end
- `record`: record, a screen recording, live capture
- `playlist`: a playlist, a queue, up next
- `equalizer`: an equaliser, sound levels, now playing
- `waveform`: a waveform, audio, a voice note, speech
- `vinyl`: a record, an album, music
- `cassette`: a cassette, a tape, a mixtape, retro audio
- `film`: film, a movie, a reel, video frames
- `clapperboard`: a clapperboard, a scene, action, video production
- `tv`: a television, a show, streaming on a big screen
- `projector`: a projector, a presentation on a wall, a cinema
- `speaker`: a loudspeaker, audio output, a sound system
- `camera-off`: camera off, no photos, a camera that is disabled
- `headset`: a headset, customer support, a call agent, gaming audio
- `aperture`: an aperture, a shutter, exposure, a photo setting
- `images`: images, a gallery, several photos
- `webcam`: a webcam, a video call camera
- `tablet`: a tablet, a slate, a large touch screen
- `router`: a router, a modem, home Wi-Fi
- `sim-card`: a SIM card, a mobile plan, a carrier
- `vr-headset`: a VR headset, virtual reality, an immersive view
- `sun`: light mode, brightness, day, weather
- `moon`: dark mode, night, do not disturb, sleep
- `cloud`: the cloud, sync, online storage, weather
- `cloud-rain`: rain, weather, a rainy forecast
- `snowflake`: snow, cold, freeze, winter, air conditioning
- `wind`: wind, air, a breeze, fast and light
- `umbrella`: insurance, protection, cover, rain
- `thermometer`: temperature, heat, a fever, the climate
- `droplet`: water, a drop, liquid, hydration, humidity
- `leaf`: eco, nature, plant-based, green, growth
- `flower`: a flower, spring, a gift, wellbeing
- `paw`: pets, animals, a vet, a pet-friendly place
- `cloud-sun`: partly cloudy, sun and cloud, a fair day
- `cloud-moon`: a cloudy night, night weather
- `cloud-snow`: snow, a snowy forecast, winter weather
- `cloud-lightning`: a thunderstorm, lightning, a storm warning
- `cloud-fog`: fog, mist, low visibility
- `rainbow`: a rainbow, after the rain, pride, colour
- `tornado`: a tornado, a severe wind, a whirlwind
- `snowman`: a snowman, winter, the holidays
- `shooting-star`: a shooting star, a wish, a highlight
- `planet`: a planet, space, astronomy, another world
- `wave`: a wave, the sea, surf, water
- `volcano`: a volcano, an eruption, a hot topic
- `cactus`: a cactus, the desert, a dry climate, a house plant
- `palm-tree`: a palm tree, the tropics, a holiday
- `pine-tree`: a pine tree, a forest, the outdoors, a Christmas tree
- `mushroom`: a mushroom, fungi, foraging, a power-up
- `sprout`: a sprout, growth, a new start, eco-friendly
- `clover`: a clover, luck, a lucky draw
- `tulip`: a tulip, a flower, spring, a garden
- `campfire`: a campfire, camping, an evening outdoors
- `butterfly`: a butterfly, nature, a transformation
- `bee`: a bee, honey, pollination, busy
- `fish`: a fish, fishing, seafood, an aquarium
- `bird`: a bird, wildlife, a tweet, birdsong
- `shell`: a seashell, the beach, a souvenir
- `medical`: a medical kit, healthcare, emergency care
- `pill`: medicine, a prescription, a supplement, a pharmacy
- `bandage`: first aid, a fix, a patch, healing
- `dumbbell`: fitness, a workout, the gym, strength
- `ball`: sport, a game, basketball, play
- `glasses`: glasses, reading mode, accessibility, a viewer
- `graduation-cap`: education, a course, a degree, students, learning
- `lightbulb`: an idea, a tip, a suggestion, an insight
- `shield`: security, protected, verified, privacy
- `lifebuoy`: support, help centre, rescue, safety
- `crown`: premium, a pro plan, the top, an owner
- `trophy`: an achievement, a win, an award, a leaderboard
- `medal`: a medal, a rank, a badge earned, first place
- `gem`: premium, a gem, a reward, a valuable item
- `party`: a celebration, success, congratulations, a launch
- `balloon`: a birthday, a celebration, a party, an anniversary
- `cake`: a birthday, a celebration, dessert
- `coffee`: coffee, a break, a cafe, buy me a coffee
- `utensils`: a restaurant, food, a meal, dining
- `apple`: food, fruit, health, nutrition
- `pizza`: pizza, fast food, a delivery order
- `dice`: random, a game, chance, shuffle
- `heart-pulse`: heart rate, a pulse, health, vital signs
- `stethoscope`: a doctor, a check-up, a diagnosis, primary care
- `syringe`: a vaccine, an injection, a blood test
- `tooth`: a tooth, a dentist, dental care
- `lungs`: lungs, breathing, respiratory health
- `dna`: DNA, genetics, a lab test, ancestry
- `microscope`: a microscope, research, a laboratory, look closely
- `virus`: a virus, an infection, a threat, malware
- `mask`: a face mask, protection, hygiene
- `weight-scale`: weight, a bathroom scale, body measurements
- `blood`: blood, a blood donation, a blood type
- `hospital-bed`: a hospital bed, an inpatient, a ward, recovery
- `running`: running, exercise, a workout, activity
- `water-bottle`: water, hydration, a drink bottle
- `burger`: a burger, fast food, a meal
- `ice-cream`: ice cream, a dessert, a treat
- `donut`: a doughnut, a sweet snack, a bakery
- `wine`: wine, a drink, a bar, a celebration
- `beer`: beer, a pub, a drink with friends
- `hammer`: a hammer, build, repair, a tool
- `wrench`: a spanner, a fix, maintenance, a setting for experts
- `screwdriver`: a screwdriver, assemble, repair, tools
- `toolbox`: a toolbox, tools, utilities, a kit
- `candle`: a candle, light, calm, remembrance
- `cheese`: cheese, dairy, a deli, food
