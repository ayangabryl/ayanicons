// Icons large, in every style, to inspect joins, gaps and overlaps up close.
import { chromium } from 'playwright';
import { renderSVG, VARIANTS } from '../src/render';
const list = process.argv[2].split(',');
const out = process.argv[3] ?? 'zoom';
const z = Number(process.argv[4] ?? 120);
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 12px system-ui;color:#1d1a17}.r{display:flex;align-items:center;gap:10px;padding:6px 10px}.r span{width:110px}.r i{display:grid;place-items:center;width:${z + 10}px;height:${z + 10}px}.d{background:#161412;color:#f3f0ed}</style>
${list.map((n) => `<div class="r"><span>${n}</span>${VARIANTS.map((v) => `<i>${renderSVG(n as never, { variant: v, size: z, id: `${n}${v}` })}</i>`).join('')}<i class="d">${renderSVG(n as never, { variant: 'duotone', size: z, id: `${n}dd` })}</i></div>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 140 + 5 * (z + 20), height: 200 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(300); await p.screenshot({ path: `scripts/out/${out}.png`, fullPage: true }); await b.close();
