// The <ayan-icon> tag in glass with its real blur layer, on reference-style backgrounds, at rest and mid-motion.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const el = readFileSync('dist/element.js', 'utf8');
const chunks = (readFileSync('dist/element.js', 'utf8').match(/from"\.\/([^"]+)"/g) ?? []).map((m) => m.slice(7, -1));
const list = ['heart', 'chats', 'coins', 'check', 'bell', 'location'];
const bgs = [
  ['streaks', `<div style="position:absolute;inset:-40px;background:linear-gradient(160deg,#0b0b0b 0 22%,#d9d9d9 34%,#cfcfcf 40%,#151515 55%,#9a9a9a 70%,#0d0d0d 85%);filter:blur(18px)"></div>`],
  ['stripes', `<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0c0c0c 0 9px,#e8e8e8 9px 20px)"></div>`],
  ['light', `<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,#bdbdbd 0 10px,#f7f7f7 10px 24px)"></div>`],
  ['photo', `<div style="position:absolute;inset:-40px;background:radial-gradient(circle at 30% 30%,#ff9a62,transparent 45%),radial-gradient(circle at 70% 60%,#5b8cff,transparent 50%),#1b1d2a;filter:blur(8px)"></div>`],
];
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0}.row{position:relative;overflow:hidden;display:flex;gap:18px;padding:22px 26px}.in{position:relative;display:flex;gap:18px;font-size:110px}</style>
${bgs.map(([k, bg]) => `<div class="row">${bg}<div class="in">${list.map((n) => `<ayan-icon name="${n}" variant="glass" trigger="none"></ayan-icon>`).join('')}</div></div>`).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 400 }, deviceScaleFactor: 2 });
const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.route('**/*', (r) => { const u = new URL(r.request().url()); const f = u.pathname.slice(1); try { r.fulfill({ body: readFileSync('dist/' + f, 'utf8'), contentType: 'text/javascript' }); } catch { r.fulfill({ body: html, contentType: 'text/html' }); } });
await p.goto('http://x/'); await p.addScriptTag({ url: 'http://x/element.js', type: 'module' }); await p.waitForTimeout(800);
await p.screenshot({ path: 'scripts/out/realglass-rest.png', fullPage: true });
// mid-motion: switch to motion and play every icon, capture partway
await p.evaluate(() => document.querySelectorAll('ayan-icon').forEach((e) => e.setAttribute('trigger', 'hover')));
await p.waitForTimeout(200);
await p.evaluate(() => document.querySelectorAll('ayan-icon').forEach((e) => (e as unknown as { play(): void }).play()));
await p.waitForTimeout(260);
await p.screenshot({ path: 'scripts/out/realglass-move.png', fullPage: true });
console.log(errs.join(' | ') || 'no errors', chunks.length);
await b.close();
