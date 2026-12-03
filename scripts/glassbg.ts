// Glass on every kind of background: light, dark, strong colours, the icon's own hue, gradients, busy patterns, text.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const list = (process.argv[2] ?? 'heart,bell,chats,coins,check,folder-file,send-trail,location,camera,upload').split(',');
const out = process.argv[3] ?? 'glassbg';
const size = Number(process.argv[4] ?? 64);
const words = 'the quick brown fox jumps over the lazy dog '.repeat(12);
const only = process.argv[5]?.split(',');
const bgsAll: [string, string][] = [
  ['white', '#ffffff'], ['paper', '#f3f1ee'], ['grey', '#8e8e93'], ['charcoal', '#2c2c2e'], ['black', '#000000'],
  ['blue', '#2160ff'], ['red', '#ff3b30'], ['green', '#14c36a'], ['yellow', '#ffcc00'], ['purple', '#8338ec'],
  ['pastel', 'linear-gradient(135deg,#ffd6a5,#bde0fe 45%,#cdb4db)'], ['sunset', 'linear-gradient(135deg,#ff5e62,#ff9966)'],
  ['night', 'linear-gradient(160deg,#0f2027,#2c5364)'], ['stripes', 'repeating-linear-gradient(45deg,#111 0 10px,#fff 10px 20px)'],
  ['conic', 'conic-gradient(from 30deg,#ff3b30,#ffcc00,#14c36a,#2160ff,#8338ec,#ff3b30)'], ['text', `#fff`],
];
const bgs = only ? bgsAll.filter(([k]) => only.includes(k)) : bgsAll;
const cell = (n: string, [k, bg]: [string, string], i: number) =>
  `<div class="c" style="background:${bg}">${k === 'text' ? `<p>${words}</p>` : ''}<i>${renderSVG(n as never, { variant: 'glass', size, id: `${n}-${i}` })}</i></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 11px system-ui;background:#fff}.h,.r{display:flex}.h span,.r span{width:84px;flex:none;padding:4px 6px}
.h b{width:${size + 28}px;font-weight:500;color:#666;text-align:center}.c{position:relative;width:${size + 28}px;height:${size + 28}px;display:grid;place-items:center;overflow:hidden}
.c p{position:absolute;inset:0;margin:0;font:600 9px/10px system-ui;color:#222;word-break:break-all}.c i{position:relative;display:inline-flex}</style>
<div class="h"><span></span>${bgs.map(([k]) => `<b>${k}</b>`).join('')}</div>
${list.map((n) => `<div class="r"><span>${n}</span>${bgs.map((b, i) => cell(n, b, i)).join('')}</div>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 84 + bgs.length * (size + 28), height: 300 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400); await p.screenshot({ path: `scripts/out/${out}.png`, fullPage: true }); await b.close();
