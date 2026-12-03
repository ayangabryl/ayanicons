// Duotone in its own colours and in a chosen colour, on light and dark, at 32px.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
const row = (dark: boolean, color?: string) => `<div class="r ${dark ? 'd' : ''}">${names().map((n) => `<i>${renderSVG(n, { variant: 'duotone', size: 32, color, id: `${n}${dark}${color}` })}</i>`).join('')}</div>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0}.r{display:flex;flex-wrap:wrap;gap:14px;padding:16px;width:820px;background:#fff}.r.d{background:#161412}i{display:inline-flex}</style>${row(false)}${row(true)}${row(false, '#2160ff')}${row(true, '#a855f7')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 852, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(300); await p.screenshot({ path: 'scripts/out/duo.png', fullPage: true }); await b.close();
