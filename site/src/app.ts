// The gallery: re-draws the grid when the style, motion or colour changes, opens an icon's sheet, copies code.
import { renderSVG, names, COLORS, type IconName, type IconVariant, type Trigger } from '../../src/index';
import { animate } from '../../src/play';

const $ = <T extends Element>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

const state = { variant: 'outline' as IconVariant, trigger: 'hover' as Trigger, color: '', query: '' };
const grid = $<HTMLUListElement>('[data-grid]');
const one = (v: IconVariant) => v === 'outline' || v === 'solid';
let offs: (() => void)[] = [];

function drawGrid() {
  offs.forEach((f) => f()); offs = [];
  const q = state.query.trim().toLowerCase();
  const list = names().filter((n) => !q || n.includes(q));
  grid.innerHTML = list.map((n) => `<li><button type="button" class="cell" data-name="${n}"><span class="ic">${renderSVG(n, {
    variant: state.variant, animate: state.trigger === 'none' ? 'none' : 'ready', color: state.color || undefined, id: `g-${n}`,
  })}</span><span class="nm">${n}</span></button></li>`).join('');
  $('[data-empty]').toggleAttribute('hidden', list.length > 0);
  $('[data-count]').textContent = String(list.length);
  $$<HTMLElement>('.cell', grid).forEach((b) => offs.push(animate(b.querySelector('.ic')!, state.trigger, b)));
  document.body.dataset.variant = state.variant;
}

function bindSeg(sel: string, key: 'variant' | 'trigger') {
  $$<HTMLButtonElement>(`${sel} button`).forEach((b) => b.addEventListener('click', () => {
    $$<HTMLButtonElement>(`${sel} button`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    (state as Record<string, string>)[key] = b.value;
    if (key === 'variant') syncSwatches();
    drawGrid();
  }));
}
bindSeg('[data-variants]', 'variant');
bindSeg('[data-trigger]', 'trigger');

// colour: outline and solid follow the text colour unless you pick one; duotone and color start from each icon's own
function syncSwatches() {
  const own = $<HTMLButtonElement>('[data-swatch=""]');
  own.querySelector('span:last-child')!.textContent = one(state.variant) ? 'Text colour' : 'Own colours';
}
$$<HTMLButtonElement>('[data-swatch]').forEach((b) => b.addEventListener('click', () => {
  state.color = b.dataset.swatch!;
  $$<HTMLButtonElement>('[data-swatch]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  drawGrid();
}));
const picker = $<HTMLInputElement>('[data-picker]');
picker.addEventListener('input', () => {
  state.color = picker.value;
  $$<HTMLButtonElement>('[data-swatch]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  drawGrid();
});

const search = $<HTMLInputElement>('[data-search]');
search.addEventListener('input', () => { state.query = search.value; drawGrid(); });
addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== search && !(e.target as HTMLElement).closest('input, textarea, dialog')) { e.preventDefault(); search.focus(); }
});

// ---------- copy ----------
async function copy(btn: HTMLButtonElement, text: string) {
  const label = btn.querySelector('[data-label]') ?? btn;
  const was = label.textContent;
  try { await navigator.clipboard.writeText(text); label.textContent = 'Copied'; } catch { label.textContent = 'Press Cmd+C'; }
  setTimeout(() => { label.textContent = was; }, 1400);
}
$$<HTMLButtonElement>('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b, b.dataset.copy!)));
$$<HTMLButtonElement>('[data-copy-code]').forEach((b) => b.addEventListener('click', () => copy(b, $(`#${b.dataset.copyCode}`).textContent!)));

// ---------- framework tabs ----------
function tabs(root: ParentNode) {
  const tl = $$<HTMLButtonElement>('[role=tab]', root);
  const show = (t: HTMLButtonElement) => {
    tl.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $(`#${x.getAttribute('aria-controls')}`).hidden = !on; });
  };
  tl.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tl[(i + d + tl.length) % tl.length]; n.focus(); show(n);
    });
  });
}
tabs($('[data-frameworks]'));

// ---------- an icon's sheet ----------
const sheet = $<HTMLDialogElement>('[data-sheet]');
let current: IconName = 'coin';
const attrs = () => {
  const a: string[] = [`name="${current}"`];
  if (state.variant !== 'outline') a.push(`variant="${state.variant}"`);
  if (state.trigger !== 'hover') a.push(`trigger="${state.trigger}"`);
  if (state.color) a.push(`color="${state.color}"`);
  return a;
};
const snippet = (fw: string) => {
  const a = attrs();
  switch (fw) {
    case 'react': return `import { AyanIcon } from 'ayanicons/react';\n\n<AyanIcon ${a.join(' ')} />`;
    case 'astro': return `---\nimport Icon from 'ayanicons/astro';\n---\n<Icon ${a.join(' ')} />`;
    case 'svg': return renderSVG(current, { variant: state.variant, color: state.color || undefined, id: current });
    default: return `<script type="module">import 'ayanicons/element';</script>\n\n<ayan-icon ${a.join(' ')}></ayan-icon>`;
  }
};
function openSheet(n: IconName) {
  current = n;
  $('[data-sheet-name]').textContent = n;
  const big = $<HTMLElement>('[data-sheet-big]');
  big.innerHTML = renderSVG(n, { variant: state.variant, animate: 'ready', color: state.color || undefined, id: 'big', title: n });
  $$<HTMLButtonElement>('[data-sheet-variants] button').forEach((b) => {
    b.innerHTML = renderSVG(n, { variant: b.value as IconVariant, animate: 'ready', color: state.color || undefined, id: `sv-${b.value}` }) + `<span>${b.value === 'color' ? 'colour' : b.value}</span>`;
    b.setAttribute('aria-pressed', String(b.value === state.variant));
  });
  $$<HTMLElement>('[data-snippet]').forEach((pre) => { pre.textContent = snippet(pre.dataset.snippet!); });
  $<HTMLAnchorElement>('[data-dl-svg]').href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderSVG(n, { variant: state.variant, color: state.color || undefined, id: n, animate: 'loop' }))}`;
  $<HTMLAnchorElement>('[data-dl-svg]').download = `${n}-${state.variant}.svg`;
  if (!sheet.open) sheet.showModal();
  requestAnimationFrame(() => big.querySelector('svg')?.classList.add('ay-loop'));
}
grid.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.cell');
  if (b) openSheet(b.dataset.name as IconName);
});
$$<HTMLButtonElement>('[data-sheet-variants] button').forEach((b) => {
  animate(b, 'hover');
  b.addEventListener('click', () => {
    $$<HTMLButtonElement>(`[data-variants] button`).find((x) => x.value === b.value)?.click();
    openSheet(current);
  });
});
$('[data-close]').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
tabs($('[data-sheet-tabs]'));
$$<HTMLButtonElement>('[data-copy-snippet]').forEach((b) => b.addEventListener('click', () => copy(b, $(`[data-snippet="${b.dataset.copySnippet}"]`).textContent!)));

// the header's own icon plays when you point at the name
const mark = $<HTMLElement>('[data-mark]');
mark.innerHTML = renderSVG('coin', { variant: 'color', animate: 'ready', id: 'mark' });
animate(mark, 'hover', mark.closest('a')!);

// the stage: one icon in all five styles, looping; a new icon every few seconds unless you're pointing at it
const stage = $<HTMLElement>('[data-stage]');
const featured: IconName[] = ['coin', 'bell', 'heart', 'send', 'settings', 'lock', 'checklist', 'gift'];
let fi = 0, hold = false;
const drawStage = (n: IconName) => {
  $$<HTMLButtonElement>('button', stage).forEach((b) => { b.querySelector('.ic')!.innerHTML = renderSVG(n, { variant: b.value as IconVariant, animate: 'loop', id: `st-${b.value}` }); });
  $('[data-stage-name]').textContent = n;
};
stage.addEventListener('pointerenter', () => { hold = true; });
stage.addEventListener('pointerleave', () => { hold = false; });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  if (hold || document.hidden) return;
  fi = (fi + 1) % featured.length;
  stage.classList.add('swap');
  setTimeout(() => { drawStage(featured[fi]); stage.classList.remove('swap'); }, 260);
}, 3600);
$$<HTMLButtonElement>('button', stage).forEach((b) => b.addEventListener('click', () => {
  $$<HTMLButtonElement>('[data-variants] button').find((x) => x.value === b.value)?.click();
  $('.browse').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));

void COLORS;
drawGrid();
