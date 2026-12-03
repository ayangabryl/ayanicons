// Every icon in glass, a page at a time, to review that each is still the same object. Args: out prefix, page size.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
const [out, per = '72'] = process.argv.slice(2);
const all = names(), n = Number(per);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1180, height: 400 }, deviceScaleFactor: 1 });
for (let i = 0, k = 0; i < all.length; i += n, k++) {
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:10px;background:#fff;font:500 9.5px Inter,system-ui;display:grid;grid-template-columns:repeat(12,1fr);gap:6px 2px}figure{margin:0;text-align:center}figcaption{color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>${all.slice(i, i + n).map((x, j) => `<figure>${renderSVG(x, { variant: 'glass', size: 60, id: `g${i + j}` })}<figcaption>${x}</figcaption></figure>`).join('')}`;
  await p.setContent(html); await p.screenshot({ path: `${out}-${k}.png`, fullPage: true });
}
await b.close(); console.log(all.length, 'icons');
