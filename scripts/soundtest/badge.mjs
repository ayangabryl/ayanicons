// A badged icon with sound: its own sound at once, the badge's sound booked for the pop. Args: pages folder, package folder.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path';
import { chromium } from 'playwright';
const [pages, pkg] = process.argv.slice(2); const types = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg' };
const srv = createServer(async (q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); try { const f = u.startsWith('/dist/') ? join(pkg, u) : join(pages, u); r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } }).listen(0);
const at = `http://localhost:${srv.address().port}`; const b = await chromium.launch(); const p = await b.newPage();
const reqs = [], errs = [];
p.on('response', (r) => /\.mp3/.test(r.url()) && reqs.push(`${r.status()} ${r.url().split('/').pop()}`));
p.on('pageerror', (e) => errs.push(e.message));
await p.route('https://cdn.jsdelivr.net/npm/ayanicons**', async (route) => { const m = route.request().url().match(/dist\/sound\/(.+\.mp3)$/); try { await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: await readFile(join(pkg, 'dist/sound', m[1])) }); } catch { await route.fulfill({ status: 404 }); } });
await p.goto(at + '/badge.html'); await p.waitForTimeout(700);
const fetchedBeforePress = [...reqs];
const take = async (id) => { await p.evaluate(() => { window.starts.length = 0; }); await p.click(id); await p.waitForTimeout(900); return p.evaluate(() => [...window.starts]); };
await p.click('#rest'); await p.waitForTimeout(400);
const count = await take('#n'), plus = await take('#p'), silent = await take('#q'), plain = await take('#o');
await p.evaluate(() => { window.starts.length = 0; }); await p.click('#n'); await p.waitForTimeout(120); await p.click('#n'); await p.waitForTimeout(900);
const twice = await p.evaluate(() => [...window.starts]);
console.log(JSON.stringify({ fetchedBeforePress, count, plus, silent, plain, twice, errs }, null, 1));
await b.close(); srv.close();
