import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path';
import { chromium } from 'playwright';
const [pages, pkg] = process.argv.slice(2); const types = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg' };
const srv = createServer(async (q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); try { const f = u.startsWith('/dist/') ? join(pkg, u) : join(pages, u); r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } }).listen(0);
const port = srv.address().port, at = `http://localhost:${port}`; const b = await chromium.launch();
const open = async (path) => {
  const p = await b.newPage(); const log = { reqs: [], msgs: [] };
  p.on('response', (r) => /\.mp3|sound/.test(r.url()) && log.reqs.push(`${r.status()} ${r.url().replace(at, '').replace('https://cdn.jsdelivr.net/npm/', 'cdn:')}`));
  p.on('pageerror', (e) => log.msgs.push('error ' + e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && log.msgs.push(`${m.type()} ${m.text()}`));
  // the published files are not on the CDN before a publish: serve this build's own in their place
  await p.route('https://cdn.jsdelivr.net/npm/ayanicons**', async (route) => { const m = route.request().url().match(/dist\/sound\/(.+\.mp3)$/); try { await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: await readFile(join(pkg, 'dist/sound', m[1])) }); } catch { await route.fulfill({ status: 404 }); } });
  await p.goto(at + path); await p.waitForTimeout(600); return [p, log];
};
const n = (p) => p.evaluate(() => window.starts.length), wait = (p, ms = 350) => p.waitForTimeout(ms);
{
  const [p, log] = await open('/element.html');
  const loaded = [...log.reqs]; const ctxBefore = await p.evaluate(() => window.ctxMade);
  await p.hover('#b'); await wait(p); const hoverBeforePress = await n(p); const ctxAfterHover = await p.evaluate(() => window.ctxMade);
  await p.hover('#rest'); await p.click('#t'); await wait(p); const firstClick = await p.evaluate(() => [...window.starts]);
  await p.hover('#b'); await wait(p); const bell = await n(p);
  await p.hover('#c'); await wait(p); const coin = await n(p);
  await p.hover('#h'); await wait(p); const heart = await n(p);
  await p.click('#t'); await p.click('#t'); await wait(p); const spam = await n(p);
  console.log('ELEMENT sound option', JSON.stringify({ loaded, ctxBefore, hoverBeforePress, ctxAfterHover, firstClick, bellHeard: bell === 2, plainSilent: coin === 2, offSilent: heart === 2, twoClicksTwoStarts: spam === 4, msgs: log.msgs, ctx: await p.evaluate(() => window.ctxMade) }));
  await p.close();
}
{
  const [p, log] = await open('/global.html');
  const loaded = [...log.reqs];
  await p.hover('#b'); await wait(p); const before = await n(p);
  await p.click('#on'); await wait(p, 600); await p.hover('#rest');
  await p.hover('#b'); await wait(p); const bell = await p.evaluate(() => [...window.starts]);
  await p.click('#t'); await wait(p); const trash = await n(p);
  await p.hover('#h'); await wait(p); const heart = await n(p);
  await p.hover('#c'); await wait(p); const coin = await n(p);
  await p.evaluate(() => window.off()); await p.hover('#rest'); await p.hover('#b'); await wait(p); const afterOff = await n(p);
  console.log('GLOBAL enableSound', JSON.stringify({ loadedBeforeOn: loaded, silentBefore: before === 0, bell, trashHeard: trash === 2, offAttrSilent: heart === 2, offScopeSilent: coin === 2, disableWorks: afterOff === 2, mp3: log.reqs.filter((r) => r.includes('.mp3')).length, msgs: log.msgs, ctx: await p.evaluate(() => window.ctxMade) }));
  await p.close();
}
await b.close(); srv.close();
