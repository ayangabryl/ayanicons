// A few icons in glass, large, on white and dark, to judge their details.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const list = process.argv[3].split(',');
let i = 0;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;display:grid;grid-template-columns:1fr 1fr}div{display:flex;gap:28px;padding:28px}</style>${['#fff', '#0b0b0c'].map((bg) => `<div style="background:${bg}">${list.map((n) => renderSVG(n, { variant: 'glass', size: 160, id: `z${++i}` })).join('')}</div>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 200 * list.length * 2 + 120, height: 300 }, deviceScaleFactor: 1.5 });
await p.setContent(html); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
