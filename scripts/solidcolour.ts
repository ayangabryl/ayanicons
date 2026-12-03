// Solid (in each icon's own colour) next to Colour, on white, grey and dark. Counts icons whose two renders differ on white.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
import { COLORS } from '../src/glyphs';
const list = names();
const pair = (n: string, bg: string, i: number) => `<i style="background:${bg}">${renderSVG(n as never, { variant: 'solid', color: (COLORS as Record<string, string>)[n], size: 32, id: `s${n}${i}` })}</i><i style="background:${bg}">${renderSVG(n as never, { variant: 'color', size: 32, id: `c${n}${i}` })}</i>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 10px system-ui}.g{display:grid;grid-template-columns:repeat(6,auto);gap:2px 20px;padding:10px;width:fit-content}.r{display:flex;align-items:center;gap:2px}.r span{width:96px}i{display:grid;place-items:center;width:40px;height:40px}</style>
<div class="g">${list.map((n) => `<div class="r"><span>${n}</span>${pair(n, '#fff', 0)}${pair(n, '#2c2c2e', 1)}</div>`).join('')}</div>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(300); await p.screenshot({ path: 'scripts/out/solid-vs-colour.png', fullPage: true });
// pixel diff on white, per icon
let differ: string[] = [];
for (const n of list) {
  const shot = async (v: 'solid' | 'color') => {
    await p.setContent(`<body style="margin:0;background:#fff">${renderSVG(n as never, { variant: v, color: v === 'solid' ? (COLORS as Record<string, string>)[n] : undefined, size: 64, id: 'q' })}</body>`);
    return (await p.locator('svg.ay').screenshot()).toString('base64');
  };
  const [a, c] = [await shot('solid'), await shot('color')];
  const d = await p.evaluate(async ([x, y]) => {
    const load = async (s: string) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d')!; g.drawImage(i, 0, 0); return g.getImageData(0, 0, cv.width, cv.height).data; };
    const [p1, p2] = [await load(x), await load(y)]; let n = 0;
    for (let k = 0; k < p1.length; k += 4) if (Math.abs(p1[k] - p2[k]) + Math.abs(p1[k + 1] - p2[k + 1]) + Math.abs(p1[k + 2] - p2[k + 2]) > 60) n++;
    return n / (p1.length / 4);
  }, [a, c]);
  if (d > 0.01) differ.push(`${n} ${(d * 100).toFixed(1)}%`);
}
console.log(`differ on white: ${differ.length} of ${list.length}`); console.log(differ.join(', '));
await b.close();
