// A batch of icons, one row each: outline, solid, duotone, own colour and glass at 64px, then 20px, on white and dark.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const [out, list] = [process.argv[2], process.argv[3].split(',')];
let i = 0;
const styles: [string, object][] = [['outline', {}], ['solid', {}], ['duotone', {}], ['color', {}], ['glass', {}]];
const row = (n: string) => `<div class="r"><b>${n}</b>${styles.map(([v, o]) => `<span>${renderSVG(n, { variant: v as never, size: 64, id: `b${++i}`, ...o })}</span>`).join('')}<i>${['outline', 'solid', 'color'].map((v) => renderSVG(n, { variant: v as never, size: 20, id: `s${++i}` })).join('')}</i></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 13px Inter,system-ui;display:grid;grid-template-columns:1fr 1fr}section{padding:14px 18px;color:var(--c)}.r{display:flex;align-items:center;gap:18px;height:78px}b{width:104px;font-weight:500;opacity:.75}span{display:inline-flex}i{display:inline-flex;gap:10px;margin-left:8px}</style>${[['#fff', '#16181d'], ['#0b0b0c', '#f2f2f2']].map(([bg, c]) => `<section style="background:${bg};--c:${c}">${list.map(row).join('')}</section>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 600 }, deviceScaleFactor: 1 });
await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close();
