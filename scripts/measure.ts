// Ink bounds and ink coverage of each icon at rest (solid), on the 48 grid.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 96, height: 96 } });
const rows: string[] = [];
for (const n of names()) {
  await p.setContent(`<body style="margin:0;background:#fff">${renderSVG(n, { variant: 'solid', size: 96, color: '#000', id: 'm' })}</body>`);
  const r = await p.evaluate(() => {
    const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d')!;
    return new Promise<number[]>((res) => { const img = new Image(); img.onload = () => { x.drawImage(img, 0, 0, 96, 96); const d = x.getImageData(0, 0, 96, 96).data; let a = 0, x0 = 96, y0 = 96, x1 = 0, y1 = 0; for (let i = 0; i < 96 * 96; i++) if (d[i * 4 + 3] > 128) { a++; const px = i % 96, py = (i / 96) | 0; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } res([x0 / 2, y0 / 2, (x1 + 1) / 2, (y1 + 1) / 2, a / 4]); }; img.src = 'data:image/svg+xml,' + encodeURIComponent(document.querySelector('svg')!.outerHTML); });
  });
  const [x0, y0, x1, y1, area] = r; rows.push(`${n.padEnd(14)} w ${(x1 - x0).toFixed(1).padStart(5)} h ${(y1 - y0).toFixed(1).padStart(5)} box ${x0},${y0}-${x1},${y1} ink ${area.toFixed(0)}`);
}
console.log(rows.join('\n')); await b.close();
