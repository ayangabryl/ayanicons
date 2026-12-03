// Ours in glass next to Jiggicons' tinted glass sampler (reference screenshot, study only), on white and dark.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const ref = readFileSync(process.argv[2]).toString('base64');
const list = ['heart-burst', 'bell', 'camera', 'home', 'send-trail', 'check', 'chats', 'star-sparkle', 'gift', 'folder-file', 'clock', 'upload', 'cart', 'coins', 'location', 'mail-dashed'];
const out = process.argv[3] ?? 'vs-jigg';
const row = (bg: string) => `<div class="r" style="background:${bg}">${list.map((n, i) => `<i>${renderSVG(n as never, { variant: 'glass', size: 88, id: n + bg.length + i })}</i>`).join('')}</div>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff;font:500 13px system-ui;color:#555}.r{display:flex;flex-wrap:wrap;gap:40px 50px;padding:24px 60px;width:1180px}i{display:inline-flex}h3{margin:14px 60px 0;font-weight:500}img{width:1281px;display:block}</style>
<h3>Jiggicons glass (theirs)</h3><img src="data:image/png;base64,${ref}"><h3>ayanicons glass (ours), white</h3>${row('#ffffff')}<h3>ours, dark</h3>${row('#141210')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 600 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400); await p.screenshot({ path: `scripts/out/${out}.png`, fullPage: true }); await b.close();
