import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const list = process.argv[3].split(','); let i = 0;
const row = (bg: string, c: string) => `<div style="background:${bg};color:${c};display:flex;gap:14px;padding:12px">${list.map((n) => `<figure style="margin:0;text-align:center;font:500 10px Inter,system-ui">${renderSVG(n, { variant: 'glass', size: 64, id: `g${++i}` })}<figcaption>${n}</figcaption></figure>`).join('')}</div>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 200 } });
await p.setContent(row('#fff', '#555') + row('#0b0b0c', '#bbb')); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
