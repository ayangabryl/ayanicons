// A batch's motion: each icon frozen at a row of moments, to check what moves, when, and that it returns to rest.
// Args: output prefix, names, style (default color), background (default white). Writes <prefix>-1.png, -2.png … of 13 rows.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
import { backdropHTML } from '../src/backdrop';
const [out, list, variant, bg] = [process.argv[2], process.argv[3].split(','), process.argv[4] ?? 'color', process.argv[5] ?? '#fff'];
const times = [0, 100, 200, 267, 333, 433, 533, 667, 800, 1390];
const dark = bg !== '#fff';
let i = 0;
const b = await chromium.launch();
for (let c = 0; c * 13 < list.length; c++) {
  const rows = list.slice(c * 13, c * 13 + 13);
  const cell = (n: string, t: number) => { const id = `m${++i}`, o = { variant: variant as never, size: 56, id, animate: 'ready' as const }; return `<span data-t="${t}">${renderSVG(n, o).replace('class="ay ', 'class="ay ay-play ')}</span>`; };
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:10px 14px;background:${bg};font:500 12px Inter,system-ui}.r{display:flex;align-items:center;gap:10px;height:64px}b{width:112px;font-weight:500;color:${dark ? '#bbb' : '#555'}}span{display:inline-flex;color:${dark ? '#f2f2f2' : '#16181d'}}</style>${rows.map((n) => `<div class="r"><b>${n}</b>${times.map((t) => cell(n, t)).join('')}</div>`).join('')}`;
  const p = await b.newPage({ viewport: { width: 830, height: 300 }, deviceScaleFactor: 1.25 });
  await p.setContent(html); await p.waitForTimeout(150);
  await p.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = Number((((a as CSSAnimation).effect as KeyframeEffect).target as Element).closest<HTMLElement>('[data-t]')!.dataset.t); }));
  await p.waitForTimeout(120); await p.screenshot({ path: `${out}-${c + 1}.png`, fullPage: true }); await p.close();
}
await b.close();
void backdropHTML;
