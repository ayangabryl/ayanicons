// Every icon in one style at 52px with a true 20px copy beside it (shown at 3x), to catch what breaks small.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
const [out, variant] = process.argv.slice(2);
const color = variant === 'outline' || variant === 'solid' ? '#16181d' : undefined;
let i = 0;
const cell = (n: string) => `<figure><span>${renderSVG(n, { variant: variant as never, size: 52, id: `q${++i}`, color })}<i>${renderSVG(n, { variant: variant as never, size: 20, id: `s${++i}`, color })}</i></span><figcaption>${n}</figcaption></figure>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:14px;background:#fff;font:500 10px Inter,system-ui;display:grid;grid-template-columns:repeat(9,1fr);gap:12px 4px}figure{margin:0;text-align:center}span{display:inline-flex;align-items:flex-end;gap:8px}figcaption{color:#777;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}i{display:inline-flex}</style>${names().map(cell).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1180, height: 600 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close();
