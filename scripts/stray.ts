// Looks for paint outside an icon's box in every frame: a 48px icon centred in a 240px white page, frames 0..80.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const list = process.argv[2].split(','), v = (process.argv[3] ?? 'glass') as never;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 240, height: 240 } });
for (const n of list) {
  await p.setContent(`<body style="margin:0;background:#fff;display:grid;place-items:center;height:240px">${renderSVG(n as never, { variant: v, size: 48, id: 'x', animate: 'ready' })}</body>`);
  await p.evaluate(() => document.querySelector('svg')!.classList.add('ay-play'));
  let worst = 0, at = 0;
  for (let fr = 0; fr <= 80; fr += 4) {
    await p.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), (fr * 1000) / 60);
    const buf = await p.screenshot();
    const far = await p.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0;
      for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) { if (Math.abs(xx - 120) < 44 && Math.abs(y - 120) < 44) continue; const i = (y * c.width + xx) * 4; if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) n++; }
      return n;
    }, 'data:image/png;base64,' + buf.toString('base64'));
    if (far > worst) { worst = far; at = fr; }
  }
  console.log(n.padEnd(14), 'stray pixels far outside:', worst, worst ? `(frame ${at})` : '');
}
await b.close();
