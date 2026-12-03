// The whole set in glass, with the real blur, on white and dark: through-strength as given.
import { chromium } from 'playwright';
import { renderSVG, names, GLASS } from '../src/render';
import { backdropHTML } from '../src/backdrop';
const through = Number(process.argv[3] || GLASS.through);
Object.assign(GLASS, { through });
let n = 0;
const icon = (name: string) => { const id = `g${++n}`; return `<figure><span class="i">${backdropHTML(name, { id })}${renderSVG(name, { variant: 'glass', id, backdrop: true }).replace('<svg xmlns', '<svg style="position:relative;display:block;width:100%;height:100%" xmlns')}</span><figcaption>${name}</figcaption></figure>`; };
const all = names().filter((x) => (process.argv[4] === 'dashed') === x.endsWith('-dashed'));
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 11px Inter,system-ui}section{display:grid;grid-template-columns:repeat(11,1fr);gap:14px 6px;padding:24px}figure{margin:0;text-align:center}figcaption{opacity:.55;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.i{position:relative;display:inline-flex;width:64px;height:64px}</style>${[['#fff', '#111'], ['#0b0b0c', '#ddd']].map(([bg, ink]) => `<section style="background:${bg};color:${ink}">${all.map(icon).join('')}</section>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 600 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(500); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
console.log(all.length, 'through', through);
