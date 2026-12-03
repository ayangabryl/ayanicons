// The tag's glass and its blur layer frozen at the same moments: if the shapes line up here, the geometry is exact.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const html = `<!doctype html><body style="margin:0;padding:30px;background:repeating-linear-gradient(90deg,#0c0c0c 0 9px,#e8e8e8 9px 20px);font-size:200px;display:flex;gap:30px"><ayan-icon name="bell" variant="glass"></ayan-icon><ayan-icon name="location" variant="glass"></ayan-icon><ayan-icon name="coins" variant="glass"></ayan-icon></body>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 780, height: 260 }, deviceScaleFactor: 2 });
await p.route('**/*', (r) => { const f = new URL(r.request().url()).pathname.slice(1); try { r.fulfill({ body: readFileSync('dist/' + f, 'utf8'), contentType: 'text/javascript' }); } catch { r.fulfill({ body: html, contentType: 'text/html' }); } });
await p.goto('http://x/'); await p.addScriptTag({ url: 'http://x/element.js', type: 'module' }); await p.waitForTimeout(600);
await p.evaluate(() => document.querySelectorAll('ayan-icon').forEach((e) => (e as unknown as { play(): void }).play()));
await p.waitForTimeout(50);
for (const t of [250, 400]) {
  const n = await p.evaluate((t) => { const a = document.getAnimations(); a.forEach((x) => { x.pause(); x.currentTime = t; }); return a.length; }, t);
  await p.waitForTimeout(100);
  await p.screenshot({ path: `scripts/out/blursync-${t}.png` });
  console.log(t, n);
}
await b.close();
