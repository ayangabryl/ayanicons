import { createServer } from 'node:http'; import { readFile, stat } from 'node:fs/promises'; import { join, extname } from 'node:path';
import { chromium } from 'playwright';
const S = process.argv[2]; const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const b = await chromium.launch();
for (const [name, dir] of [['vue', 'vue/dist'], ['svelte', 'svelte/dist'], ['angular', 'ng/dist/ng/browser'], ['react', 'react/dist']]) {
  const root = join(S, dir);
  const srv = createServer(async (q, r) => { let f = join(root, decodeURIComponent(q.url.split('?')[0])); try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } }).listen(0);
  const p = await b.newPage(); const msgs = [];
  await p.addInitScript(() => { window.starts = []; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (w, off) { window.starts.push(off ?? 0); return st.call(this, w, off); }; });
  p.on('pageerror', (e) => msgs.push('error ' + e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && msgs.push(m.text().slice(0, 90)));
  await p.route('https://cdn.jsdelivr.net/npm/ayanicons**', async (route) => { const m = route.request().url().match(/dist\/sound\/(.+\.mp3)$/); try { await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: await readFile(join(S, 'html/node_modules/ayanicons/dist/sound', m[1])) }); } catch { await route.fulfill({ status: 404 }); } });
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForTimeout(700);
  const dom = await p.evaluate(() => {
    const of = (n) => document.querySelector(`svg.ay[data-icon="${n}"]`); const heart = of('heart'), bell = of('bell'), host = heart.parentElement;
    return { tagDefined: !!customElements.get('ayan-icon'), host: host.tagName.toLowerCase(), cls: host.classList.contains('mine'), sound: host.getAttribute('data-ay-sound'), badge: /class="[^"]*kb/.test(heart.outerHTML) || heart.outerHTML.includes('badge'), weight: [...new Set([...heart.outerHTML.matchAll(/stroke-width="([0-9.]+)"/g)].map((m) => m[1]))].join("/"), bellSize: Math.round(bell.getBoundingClientRect().width), title: bell.querySelector('title')?.textContent, keyframes: heart.querySelector('style') !== null || !!document.querySelector('style[data-ay], #ayan-icon-css') || heart.getAnimations === undefined };
  });
  await p.mouse.click(400, 400); await p.waitForTimeout(400);
  const hasHeartSound = name !== 'react';
  if (hasHeartSound) { await p.hover('svg.ay[data-icon="heart"]'); await p.waitForTimeout(400); }
  const starts = await p.evaluate(() => window.starts.length);
  console.log(name.padEnd(8), JSON.stringify({ ...dom, heardAfterPress: hasHeartSound ? starts === (dom.badge ? 2 : 1) : 'n/a', starts, msgs }));
  await p.close(); srv.close();
}
await b.close();
