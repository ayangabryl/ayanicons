// Every icon in its own-colour solid next to glass, large, to catch details glass loses.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
const list = (process.argv[3]?.split(',') ?? names().filter((x) => !x.endsWith('-dashed')));
let i = 0;
const cell = (n: string) => `<div class="p"><span>${renderSVG(n, { variant: 'color', size: 76, id: `c${++i}` })}</span><span>${renderSVG(n, { variant: 'glass', size: 76, id: `g${++i}` })}</span><b>${n}</b></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;background:#fff;font:500 11px Inter,system-ui;display:grid;grid-template-columns:repeat(7,1fr);gap:8px}.p{display:grid;grid-template-columns:1fr 1fr;justify-items:center;padding:8px 4px;border-radius:10px;background:#f5f5f6}b{grid-column:1/3;font-weight:500;color:#666;margin-top:2px}</style>${list.map(cell).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 600 }, deviceScaleFactor: 1.5 });
await p.setContent(html); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
