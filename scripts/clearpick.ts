import { chromium } from 'playwright';
const S = process.argv[2];
const list = ['heart', 'bell', 'chats', 'coins', 'check', 'location'];
const bgs = ['#ffffff', '#141210', '#2160ff', 'linear-gradient(135deg,#ffd6a5,#bde0fe 45%,#cdb4db)', 'repeating-linear-gradient(45deg,#111 0 10px,#fff 10px 20px)'];
let rows = '';
for (const k of ['a', 'b', 'c']) {
  const { renderSVG } = await import(`${S}/glook2/r-clear-${k}.ts`);
  rows += `<h3>${k}</h3><div class="r">${bgs.map((bg, i) => `<div class="c" style="background:${bg}">${list.map((n) => renderSVG(n, { variant: 'glass', size: 56, id: `${k}${n}${i}` })).join('')}</div>`).join('')}</div>`;
}
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:600 15px system-ui;color:#222;background:#fff}h3{margin:10px 16px 4px}.r{display:flex}.c{display:flex;gap:4px;padding:12px 10px}</style>${rows}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1900, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400); await p.screenshot({ path: 'scripts/out/clear-pick.png', fullPage: true }); await b.close();
