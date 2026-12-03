import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const n = process.argv[2], v = (process.argv[3] ?? 'glass') as never;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 700, height: 300 }, deviceScaleFactor: 2 });
await p.setContent(`<body style="margin:0;background:#fff"><div style="display:flex;gap:20px;padding:40px">${[0, 1].map((i) => `<div style="outline:1px dashed #ccc">${renderSVG(n as never, { variant: v, size: 200, id: 'x' + i, animate: 'ready' })}</div>`).join('')}</div><script>document.querySelectorAll('svg')[1].classList.add('ay-play');document.getAnimations().forEach(a=>{a.pause();a.currentTime=16*1000/60})</script></body>`);
await p.waitForTimeout(300); await p.screenshot({ path: `scripts/out/one-${n}.png` });
const big = await p.evaluate(() => [...document.querySelectorAll('svg *')].map((e) => { const r = (e as SVGGraphicsElement).getBoundingClientRect?.(); return r && r.width > 300 ? e.tagName + ' ' + (e.getAttribute('d') ?? e.getAttribute('width') ?? '').slice(0, 40) : null; }).filter(Boolean));
console.log(big.slice(0, 10)); await b.close();
