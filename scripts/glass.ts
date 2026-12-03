// Glass on light, dark and a busy background, large and small.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const list = (process.argv[2] ?? 'bell,coin,coins,chat,folder-file,settings,arrow-right,check-dashed,person-chat,heart').split(',');
const out = process.argv[3] ?? 'glass';
const bgs: [string, string][] = [['light', '#fbfaf8'], ['dark', '#141210'], ['photo', 'linear-gradient(135deg,#ffd6a5,#bde0fe 45%,#cdb4db)']];
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 11px system-ui}.r{display:flex;align-items:center}.r span{width:90px;padding-left:8px}.c{display:grid;place-items:center;width:120px;height:120px}.s{width:44px;height:44px}</style>
${list.map((n) => `<div class="r"><span>${n}</span>${bgs.map(([, bg], i) => `<div class="c" style="background:${bg}">${renderSVG(n as never, { variant: 'glass', size: 96, id: n + '-L' + i })}</div>`).join('')}${bgs.map(([, bg], i) => `<div class="c s" style="background:${bg}">${renderSVG(n as never, { variant: 'glass', size: 24, id: n + '-S' + i })}</div>`).join('')}</div>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 640, height: 300 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(300); await p.screenshot({ path: `scripts/out/${out}.png`, fullPage: true }); await b.close();
