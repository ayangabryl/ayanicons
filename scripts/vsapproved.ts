import { chromium } from 'playwright';
const [S, out] = [process.argv[2], process.argv[3]];
const list = ['heart', 'bell', 'chats', 'coins', 'check', 'location'];
const bgs = ['#ffffff', '#141210', '#2160ff'];
let rows = '';
for (const [label, path] of [['approved b', `${S}/glook2/r-clear-b.ts`], ['library', `${process.cwd()}/src/render.ts`]]) {
  const { renderSVG } = await import(path);
  rows += `<h3>${label}</h3><div class="r">${bgs.map((bg, i) => `<div class="c" style="background:${bg}">${list.map((n) => renderSVG(n, { variant: 'glass', size: 88, id: `${label.length}${n}${i}` })).join('')}</div>`).join('')}</div>`;
}
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:600 15px system-ui;color:#222;background:#fff}h3{margin:10px 16px 4px}.r{display:flex}.c{display:flex;gap:4px;padding:12px 10px}</style>${rows}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1800, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400); await p.screenshot({ path: `scripts/out/${out}.png`, fullPage: true }); await b.close();
