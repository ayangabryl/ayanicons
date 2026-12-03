// Three glass concepts, large, on four backgrounds.
import { chromium } from 'playwright';
const S = process.argv[2];
const list = ['heart', 'bell', 'chats', 'coins', 'check'];
const bgs = ['#ffffff', '#141210', 'linear-gradient(135deg,#ffd6a5,#bde0fe 45%,#cdb4db)', 'repeating-linear-gradient(45deg,#111 0 10px,#fff 10px 20px)'];
let rows = '';
for (const [label, look] of [['A  Gem', 'gem'], ['B  Clear', 'clear'], ['C  Lantern', 'frost']]) {
  const { renderSVG } = await import(`${S}/glook2/r-${look}.ts`);
  rows += `<h3>${label}</h3><div class="r">${bgs.map((bg, i) => `<div class="c" style="background:${bg}">${list.map((n) => renderSVG(n, { variant: 'glass', size: 70, id: `${look}${n}${i}` })).join('')}</div>`).join('')}</div>`;
}
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:600 15px system-ui;color:#222;background:#fff}h3{margin:14px 16px 6px}.r{display:flex}.c{display:flex;gap:6px;padding:16px 12px}</style>${rows}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1700, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400); await p.screenshot({ path: 'scripts/out/glass-3-concepts.png', fullPage: true }); await b.close();
