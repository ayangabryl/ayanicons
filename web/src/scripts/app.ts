// The page's only script: re-draws the grid with renderSVG when the style, colour or motion changes, opens an
// icon's sheet, switches tabs, copies code, and runs the hero arc.
import { renderSVG, backdropHTML, names, type IconName, type IconVariant, type Trigger } from '@ayanicons/index';
import { animate, play, stop, replay } from '@ayanicons/play';
import { enableSound, disableSound, soundBase, preloadSound } from '@ayanicons/sound';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const state = { variant: 'outline' as IconVariant, trigger: 'hover' as Trigger, color: '' };
const ownColours = (v: IconVariant) => v === 'duotone' || v === 'glass';
const label = (v: string) => (v === 'color' ? 'Colour' : v[0].toUpperCase() + v.slice(1));
// glass gets its real blur layer under it, as the package's components draw it
const draw = (n: string, id: string, o: { variant?: IconVariant; ready?: boolean; still?: boolean; title?: string } = {}) => {
  const opts = { variant: o.variant ?? state.variant, color: state.color || undefined, animate: !o.still && (o.ready || state.trigger !== 'none') ? 'ready' as const : 'none' as const, id, title: o.title };
  const glass = opts.variant === 'glass';
  return (glass ? backdropHTML(n, opts) : '') + renderSVG(n, { ...opts, backdrop: glass });
};

// ---------- Sound: off until asked for. The library plays an icon's sound whenever its motion starts ----------
let soundOn = false;
// the site serves its own copy of the files, for the Sound switch and for an icon with `sound`
soundBase('/sound/');

let announcer: HTMLElement;
const announce = (t: string) => { announcer.textContent = ''; requestAnimationFrame(() => { announcer.textContent = t; }); };

// ---------- Grid ----------
let grid: HTMLUListElement;
let query = '';

// With hundreds of icons, only the ones on screen and near it carry their motion (its keyframes and listeners) and
// have their sounds made ready; the rest are drawn still, or not yet drawn. Every style rule on the page is checked
// on every hover, so 663 icons' worth of keyframes made each hover and each change of style slow.
const near = new Set<string>();
const live = new Map<Element, () => void>();
const still = (n: string) => draw(n, `g-${n}`, { still: true });
function wake(b: HTMLElement) {
  if (live.has(b)) return;
  const ic = $('.ic', b), n = b.dataset.name!;
  ic.innerHTML = draw(n, `g-${n}`);
  live.set(b, animate(ic, state.trigger, b));
}
function rest(b: HTMLElement) {
  const off = live.get(b);
  if (!off) return;
  off();
  live.delete(b);
  $('.ic', b).innerHTML = still(b.dataset.name!);
}
const watcher = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((es) => {
  for (const e of es) {
    const b = e.target as HTMLElement, n = b.dataset.name!;
    if (!e.isIntersecting) { near.delete(n); rest(b); continue; }
    near.add(n);
    wake(b);
    if (soundOn) void preloadSound([n]);
  }
}, { rootMargin: '500px 0px' });

function wireGrid() {
  live.forEach((off) => off());
  live.clear();
  watcher?.disconnect();
  near.clear();
  const cells = $$('.cell', grid);
  if (!watcher) { cells.forEach(wake); return; }
  cells.forEach((b) => watcher.observe(b));
}

function filter() {
  const q = query.trim().toLowerCase().replace(/\s+/g, '-');
  let shown = 0;
  $$<HTMLLIElement>('li', grid).forEach((li) => {
    const hit = !q || ($('.cell', li).dataset.name ?? '').includes(q);
    li.hidden = !hit;
    if (hit) shown++;
  });
  $('[data-count]').textContent = String(shown);
  $('[data-noun]').textContent = shown === 1 ? 'icon' : 'icons';
  $('[data-empty]').hidden = shown > 0;
  $('[data-query]').textContent = query.trim();
}

function drawGrid(wave: boolean) {
  // drawn empty: each icon is drawn as it comes near the screen
  grid.innerHTML = names().map((n) => `<li><button type="button" class="cell" data-name="${n}"><span class="ic" aria-hidden="true"></span><span class="nm">${n}</span></button></li>`).join('');
  filter();
  wireGrid();
  if (!wave || reduce()) return;
  // the change sweeps across the set, a beat per icon, so you see every one take it
  $$('li:not([hidden]) .ic', grid).forEach((ic, i) => ic.animate(
    [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }],
    { duration: 360, delay: Math.min(i, 40) * 9, easing: EASE, fill: 'backwards' },
  ));
}

function press(group: Element, value: string) {
  $$<HTMLButtonElement>('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b.value === value)));
}

function setVariant(v: IconVariant) {
  if (v === state.variant) return;
  state.variant = v;
  press($('[data-variants]'), v);
  $('[data-own]').textContent = ownColours(v) ? 'Own colours' : 'Text colour';
  $('[data-own-dot]').classList.toggle('own', ownColours(v));
  // solid can also wear each icon's own colours (white details); the other styles don't take that choice
  const own = $<HTMLButtonElement>('[data-swatch="own"]');
  own.hidden = v !== 'solid';
  if (state.color === 'own' && v !== 'solid') {
    state.color = '';
    $$<HTMLButtonElement>('[data-swatch]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.swatch === '')));
  }
  drawGrid(true);
}

function toolbar() {
  $$<HTMLButtonElement>('[data-variants] button').forEach((b) => b.addEventListener('click', () => setVariant(b.value as IconVariant)));
  const sw = $<HTMLButtonElement>('[data-sound]');
  sw.addEventListener('click', () => {
    soundOn = !soundOn;
    sw.setAttribute('aria-pressed', String(soundOn));
    // the sounds for what is on screen are fetched and decoded now, inside this press, so the first one plays on time
    const elsewhere = $$<SVGElement>('svg.ay[data-icon]').filter((s) => !grid.contains(s)).map((s) => s.dataset.icon!);
    if (soundOn) void enableSound({ base: '/sound/', preload: [...new Set([...near, ...elsewhere])] }); else disableSound();
    announce(soundOn ? 'Sound on' : 'Sound off');
  });
  $$<HTMLButtonElement>('[data-triggers] button[value]').forEach((b) => b.addEventListener('click', () => {
    if (b.value === state.trigger) return;
    state.trigger = b.value as Trigger;
    press($('[data-triggers]'), b.value);
    drawGrid(false);
  }));

  const swatches = $$<HTMLButtonElement>('[data-swatch]');
  const any = $('.any');
  const picker = $<HTMLInputElement>('[data-picker]');
  swatches.forEach((b) => b.addEventListener('click', () => {
    state.color = b.dataset.swatch ?? '';
    swatches.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    any.classList.remove('on');
    drawGrid(true);
  }));
  let raf = 0;
  picker.addEventListener('input', () => {
    state.color = picker.value;
    any.classList.add('on');
    any.style.setProperty('--c', picker.value);
    swatches.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => drawGrid(false));
  });

  const search = $<HTMLInputElement>('[data-search]');
  search.addEventListener('input', () => { query = search.value; filter(); });
  search.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (search.value) { search.value = ''; query = ''; filter(); } else search.blur();
  });
  $('[data-clear]').addEventListener('click', () => { search.value = ''; query = ''; filter(); search.focus(); });
  addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, select, [contenteditable], dialog')) return;
    e.preventDefault();
    search.focus();
    search.select();
  });

  // a hairline under the bar once it sticks
  const bar = $('[data-bar]');
  let ticking = false;
  const line = () => {
    ticking = false;
    bar.classList.toggle('lined', getComputedStyle(bar).position === 'sticky' && bar.getBoundingClientRect().top <= 0.5);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(line); } }, { passive: true });
  line();
}

// ---------- One icon's sheet ----------
let sheet: HTMLDialogElement;
let current: IconName = 'coin';
let fromGrid = false;
let sheetOffs: (() => void)[] = [];

const attrs = () => {
  const a = [`name="${current}"`];
  if (state.variant !== 'outline') a.push(`variant="${state.variant}"`);
  if (state.trigger !== 'hover') a.push(`trigger="${state.trigger}"`);
  if (state.color) a.push(`color="${state.color}"`);
  return a.join(' ');
};
const snippet = (k: string) => {
  switch (k) {
    case 'react': return `import { AyanIcon } from 'ayanicons/react';\n\n<AyanIcon ${attrs()} />`;
    case 'astro': return `---\nimport Icon from 'ayanicons/astro';\n---\n<Icon ${attrs()} />`;
    case 'svg': return renderSVG(current, { variant: state.variant, color: state.color || undefined, id: current });
    default: return `<script type="module">\n  import 'ayanicons/element';\n</script>\n\n<ayan-icon ${attrs()}></ayan-icon>`;
  }
};

function fillSheet() {
  sheetOffs.forEach((f) => f());
  sheetOffs = [];
  $('[data-sheet-name]').textContent = current;
  const big = $('[data-big]');
  big.innerHTML = `<span class="ic">${draw(current, 'big', { ready: true, title: current })}</span>`;
  // it plays as the sheet opens; pressing it plays it again, as often as you like
  play($('.ic', big));
  $$<HTMLButtonElement>('[data-sheet-styles] button').forEach((b) => {
    const ic = $('.ic', b);
    ic.innerHTML = draw(current, `sv-${b.value}`, { variant: b.value as IconVariant, ready: true });
    b.setAttribute('aria-pressed', String(b.value === state.variant));
    sheetOffs.push(animate(ic, 'hover', b));
  });
  $$('[data-snippet]').forEach((c) => { c.textContent = snippet(c.dataset.snippet!); });
  const dl = $<HTMLAnchorElement>('[data-download]');
  dl.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderSVG(current, { variant: state.variant, color: state.color || undefined, animate: 'loop', id: current }))}`;
  dl.download = `${current}-${state.variant}.svg`;
  sheetOffs.push(animate($('.ic', dl), 'hover', dl));
}

/** The browser can morph one element into another across a DOM change (View Transitions). */
const morphs = () => !reduce() && typeof document.startViewTransition === 'function';
function openSheet(n: IconName, grid = false) {
  const open = () => { current = n; fromGrid = grid; fillSheet(); if (!sheet.open) sheet.showModal(); };
  const from = grid && !sheet.open ? document.querySelector<HTMLElement>(`.cell[data-name="${n}"] .ic`) : null;
  if (!from || !morphs()) { open(); return; }
  // the icon travels from its cell into the sheet
  from.style.viewTransitionName = 'icon';
  sheet.classList.add('vt');
  const t = document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    open();
    $('[data-big] .ic').style.viewTransitionName = 'icon';
  });
  t.finished.finally(() => { document.querySelector<HTMLElement>('[data-big] .ic')?.style.removeProperty('view-transition-name'); sheet.classList.remove('vt'); });
}

let closing = false;
function closeSheet() {
  if (!sheet.open || closing) return;
  if (reduce()) { sheet.close(); return; }
  const big = document.querySelector<HTMLElement>('[data-big] .ic'), cell = fromGrid ? document.querySelector<HTMLElement>(`.cell[data-name="${current}"] .ic`) : null;
  if (big && cell && morphs()) {
    // and back to its cell
    big.style.viewTransitionName = 'icon';
    const t = document.startViewTransition(() => { big.style.viewTransitionName = ''; sheet.close(); cell.style.viewTransitionName = 'icon'; });
    t.finished.finally(() => cell.style.removeProperty('view-transition-name'));
    return;
  }
  closing = true;
  sheet.classList.add('closing');
  setTimeout(() => { sheet.classList.remove('closing'); closing = false; sheet.close(); }, 170);
}

function sheetInit() {
  sheet = $<HTMLDialogElement>('[data-sheet]');
  grid.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.cell');
    if (b) openSheet(b.dataset.name as IconName, true);
  });
  $$<HTMLButtonElement>('[data-sheet-styles] button').forEach((b) => b.addEventListener('click', () => {
    setVariant(b.value as IconVariant);
    fillSheet();
    announce(`${label(b.value)} style`);
  }));
  $('[data-big]').addEventListener('click', () => replay($('[data-big] .ic')));
  $('[data-close]').addEventListener('click', closeSheet);
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('close', () => {
    sheetOffs.forEach((f) => f());
    sheetOffs = [];
    stop($('[data-big]'));
    // the grid may have been re-drawn under the sheet: hand focus back to the same icon's new cell
    if (fromGrid) $(`.cell[data-name="${current}"]`, grid)?.focus();
  });
}

// ---------- Tabs: arrows move between them, the panel follows ----------
function tabs(root: HTMLElement) {
  const list = $$<HTMLButtonElement>('[role="tab"]', root);
  const show = (t: HTMLButtonElement, focus = false) => {
    list.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(x.getAttribute('aria-controls')!)!;
      const was = panel.hidden;
      panel.hidden = !on;
      if (on && was && !reduce()) panel.animate([{ opacity: 0, translate: '0 4px' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: EASE });
    });
    if (focus) t.focus();
  };
  list.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const n = list.length;
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      show(list[(to + n) % n], true);
    });
  });
}

// ---------- Options: every knob re-draws the stage and its line of code ----------
function playground() {
  const root = document.querySelector<HTMLElement>('[data-playground]');
  if (!root) return;
  const stage = $('[data-stage]', root), code = $('[data-code]', root);
  const weight = Number($<HTMLInputElement>('[data-knob="stroke"]', root).value);
  const s: Record<string, string | number> = { name: 'bell', variant: 'outline', trigger: 'hover', color: '', secondary: '', stroke: weight, size: 64, label: '', badge: '', badgeColor: '', sound: '' };
  let off = () => {};
  const render = () => {
    off();
    const variant = s.variant as IconVariant, glass = variant === 'glass';
    const own = s.color === 'own', color = own ? (variant === 'solid' ? 'own' : undefined) : (s.color as string) || undefined;
    const opts = { variant, color, secondary: (s.secondary as string) || undefined, strokeWidth: s.stroke === weight ? undefined : (s.stroke as number), title: (s.label as string) || undefined, badge: (s.badge as string).trim() || undefined, badgeColor: (s.badgeColor as string) || undefined, animate: s.trigger === 'none' ? 'none' as const : 'ready' as const, sound: s.sound ? s.sound === 'on' : undefined, id: 'stage' };
    stage.innerHTML = `<span class="ic" style="width:${s.size}px;height:${s.size}px">${(glass ? backdropHTML(s.name as string, opts) : '') + renderSVG(s.name as string, { ...opts, backdrop: glass })}</span>`;
    off = animate($('.ic', stage), s.trigger as Trigger, stage);
    const a = [`name="${s.name}"`];
    if (variant !== 'outline') a.push(`variant="${variant}"`);
    if (s.trigger !== 'hover') a.push(`trigger="${s.trigger}"`);
    if (s.sound) a.push(s.sound === 'on' ? 'sound' : 'sound="off"');
    if (color) a.push(`color="${color}"`);
    if (s.secondary && variant === 'duotone') a.push(`secondary="${s.secondary}"`);
    if (s.stroke !== weight && variant === 'outline') a.push(`stroke-width="${s.stroke}"`);
    if (s.badge) a.push(`badge="${s.badge}"`);
    if (s.badge && s.badgeColor) a.push(`badge-color="${s.badgeColor}"`);
    a.push(`size="${s.size}"`);
    if (s.label) a.push(`label="${s.label}"`);
    code.textContent = `<ayan-icon ${a.join(' ')}></ayan-icon>`;
    $$('[data-for]', root).forEach((k) => k.classList.toggle('off', k.dataset.for !== variant));
    $$('[data-needs]', root).forEach((k) => k.classList.toggle('off', !s[k.dataset.needs!]));
  };
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-knob] > button');
    if (!b) return;
    const group = b.parentElement!;
    $$('button', group).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$<HTMLInputElement>('input', group).forEach((x) => { x.value = ''; });
    s[group.dataset.knob!] = b.value;
    render();
  });
  root.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement, k = el.dataset.knob;
    if (!k) return;
    s[k] = el.type === 'range' ? Number(el.value) : el.value;
    // typed in beside a row of choices (your own badge text): the typed value takes over from the choice
    const row = el.closest<HTMLElement>('[role="group"]');
    if (row) $$('button', row).forEach((x) => x.setAttribute('aria-pressed', String(x.value === el.value)));
    const out = root.querySelector<HTMLOutputElement>(`[data-out="${k}"]`);
    if (out) out.textContent = el.value;
    render();
  });
  render();
}

// ---------- Copy: a check draws itself in front of "Copied" ----------
async function write(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through to the old way */ }
  const ta = Object.assign(document.createElement('textarea'), { value: text });
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  (sheet.open ? sheet : document.body).append(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  return ok;
}
const timers = new WeakMap<Element, number>();
function copies() {
  document.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy], [data-copy-from]');
    if (!b) return;
    const text = b.dataset.copyFrom ? $(b.dataset.copyFrom).textContent ?? '' : b.dataset.copy ?? '';
    const lbl = $('[data-label]', b);
    const was = (lbl.dataset.was ??= lbl.textContent ?? 'Copy');
    const ok = await write(text);
    clearTimeout(timers.get(b));
    lbl.textContent = ok ? 'Copied' : 'Press Cmd+C';
    b.classList.toggle('done', ok);
    if (ok) { const ic = b.querySelector('.ok'); if (ic) { stop(ic); play(ic); } }
    announce(ok ? 'Copied to the clipboard' : 'Could not copy');
    timers.set(b, window.setTimeout(() => { lbl.textContent = was; b.classList.remove('done'); }, 1800));
  });
}

// ---------- Hero: one icon in the line plays at a time; press one and it plays again, every press ----------
function hero() {
  const el = document.querySelector<HTMLElement>('[data-hero]');
  if (!el) return;
  const words = $$<HTMLButtonElement>('.word', el);
  words.forEach((w) => {
    const ic = $('.ic', w);
    w.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') replay(ic); });
    w.addEventListener('click', () => replay(ic));
  });
  if (reduce()) return;
  let n = -1, seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);
  // its own turns are silent: sound is for what the visitor does
  const turn = () => { if (seen && document.visibilityState === 'visible') play($('.ic', words[(n = (n + 1) % words.length)]), true); };
  setTimeout(turn, 500);
  setInterval(turn, 2400);
}

export function init() {
  announcer = $('[data-announce]');
  grid = $<HTMLUListElement>('[data-grid]');
  wireGrid();
  toolbar();
  sheetInit();
  $$('[data-tabs]').forEach(tabs);
  playground();
  copies();
  hero();
  $$('[data-play]').forEach((el) => animate(el, el.dataset.play as Trigger));
}
