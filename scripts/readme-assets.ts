// The README's pictures, made from the set itself: icons looping in each style, badges, and the mark. Light and dark.
import { mkdirSync, writeFileSync } from 'node:fs';
import { renderSVG } from '../src/render';
import type { RenderOptions } from '../src/types';

mkdirSync('assets', { recursive: true });
let n = 0;
/** One looping icon placed at x, y. Its keyframes are renamed, so two styles of one icon never share a name in one file. */
const put = (name: string, x: number, y: number, size: number, o: RenderOptions) => {
  const id = `i${++n}`;
  return renderSVG(name, { ...o, animate: 'loop', size, id }).replace('<svg ', `<svg x="${x}" y="${y}" `).replaceAll(`ay-${name}-`, `ay-${id}-`);
};
const file = (w: number, h: number, inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">${inner}</svg>\n`;
const label = (t: string, x: number, y: number, ink: string) => `<text x="${x}" y="${y}" font-family="ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" font-size="14" fill="${ink}">${t}</text>`;

const ICONS = ['bell', 'send', 'heart', 'coin', 'rocket', 'music', 'gift', 'trophy'];
const STEP = 92, SIZE = 52, LEFT = 104, ROW = 84;
for (const [mode, ink, soft] of [['light', '#16181d', '#6b7280'], ['dark', '#f2f3f5', '#9aa0aa']] as const) {
  n = 0;
  const rows: [string, RenderOptions][] = [['Outline', { variant: 'outline', color: ink }], ['Solid', { variant: 'solid', color: 'own' }], ['Duotone', { variant: 'duotone' }], ['Glass', { variant: 'glass' }]];
  writeFileSync(`assets/styles-${mode}.svg`, file(LEFT + ICONS.length * STEP, rows.length * ROW, rows.map(([t, o], r) =>
    label(t, 0, r * ROW + ROW / 2 + 5, soft) + ICONS.map((name, c) => put(name, LEFT + c * STEP + (STEP - SIZE) / 2, r * ROW + (ROW - SIZE) / 2, SIZE, o)).join('')).join('')));

  n = 0;
  const badged: [string, RenderOptions][] = [
    ['bell', { variant: 'outline', color: ink, badge: 3, badgeColor: 'own' }], ['mail', { variant: 'duotone', badge: '99+', badgeColor: 'own' }],
    ['user', { variant: 'solid', color: 'own', badge: 'plus', badgeColor: 'own' }], ['cart', { variant: 'outline', color: ink, badge: 'check', badgeColor: 'own' }],
    ['folder', { variant: 'duotone', badge: 'x', badgeColor: 'own' }], ['chat', { variant: 'solid', color: 'own', badge: 'new', badgeColor: '#2160ff' }],
    ['calendar', { variant: 'outline', color: ink, badge: 'dot', badgeColor: 'own' }], ['shield', { variant: 'duotone', badge: 'alert', badgeColor: 'own' }],
  ];
  writeFileSync(`assets/badges-${mode}.svg`, file(badged.length * STEP, ROW, badged.map(([name, o], c) => put(name, c * STEP + (STEP - SIZE) / 2, (ROW - SIZE) / 2, SIZE, o)).join('')));

  const [tile, a] = mode === 'light' ? ['#16181d', '#fff'] : ['#f4f3f1', '#16181d'];
  writeFileSync(`assets/mark-${mode}.svg`, file(48, 48, `<rect width="48" height="48" rx="12" fill="${tile}"/><g fill="none" stroke="${a}" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g>`).replace('width="48" height="48" fill="none"', 'width="72" height="72" fill="none"'));
}
console.log('written: assets/styles, badges and mark, light and dark');
