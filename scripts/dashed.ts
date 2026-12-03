// Each -dashed icon next to its plain twin in Colour, large, to judge whether the dashed hint means anything.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
const dashed = names().filter((n) => n.endsWith('-dashed'));
let i = 0;
const cell = (n: string) => `<figure><div>${renderSVG(n, { variant: 'color', size: 120, id: `d${++i}` })}</div><figcaption>${n}</figcaption></figure>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:20px;background:#fff;font:500 13px Inter,system-ui;display:grid;grid-template-columns:repeat(4,1fr);gap:10px 20px}.pair{display:flex;gap:16px;padding:10px;border-radius:14px;background:#f6f6f7}figure{margin:0;text-align:center}figcaption{color:#666;margin-top:4px}</style>${dashed.map((d) => `<div class="pair">${cell(d.replace(/-dashed$/, ''))}${cell(d)}</div>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 600 }, deviceScaleFactor: 1.5 });
await p.setContent(html); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
console.log(dashed.join(' '));
