// Loads each framework test app and checks the icons render, play on hover, loop and take colour.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const S = process.argv[2];
const apps: [string, string][] = [['react', 'react/dist'], ['vue', 'vue/dist'], ['svelte', 'svelte/dist'], ['angular', 'ng/dist/ng/browser'], ['astro', 'astro/dist'], ['html', 'html']];
const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const b = await chromium.launch();
for (const [name, dir] of apps) {
  const root = join(S, dir);
  const srv = createServer(async (req, res) => {
    let f = join(root, decodeURIComponent(req.url!.split('?')[0]));
    try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); res.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  }).listen(0);
  const port = (srv.address() as { port: number }).port;
  const p = await b.newPage();
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(700);
  const before = await p.evaluate(() => document.querySelectorAll('svg.ay').length);
  await p.hover('#b'); await p.waitForTimeout(100);
  const r = await p.evaluate(() => {
    const svgs = [...document.querySelectorAll('svg.ay')];
    const coin = svgs.find((s) => s.getAttribute('data-icon') === 'coin')!;
    const bell = svgs.find((s) => s.getAttribute('data-icon') === 'bell')!;
    const heart = svgs.find((s) => s.getAttribute('data-icon') === 'heart')!;
    const moving = coin.getAnimations({ subtree: true }).length;
    return { svgs: svgs.length, coinPlays: coin.classList.contains('ay-play') && moving > 0, bellLoops: bell.classList.contains('ay-loop'), heartRed: heart.outerHTML.includes('#ff3b5c'), coinSize: Math.round(coin.getBoundingClientRect().width) };
  });
  const img = name === 'html' ? await p.evaluate(() => (document.querySelector('img') as HTMLImageElement).naturalWidth > 0) : undefined;
  console.log(name.padEnd(8), JSON.stringify({ before, ...r, ...(img === undefined ? {} : { animatedSvgFile: img }) }), errs.join(' | ') || 'no errors');
  await p.close(); srv.close();
}
await b.close();
