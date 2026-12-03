import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n, vp] of [['d', { width: 1440, height: 900 }], ['p', { width: 390, height: 844 }]] as const) {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/site/dist/index.html'); await p.waitForTimeout(900);
  await p.screenshot({ path: `scripts/out/site-${n}.png` });
  await p.click('[data-variants] button[value="duotone"]'); await p.click('[data-swatch="#2160ff"]'); await p.waitForTimeout(200);
  await p.hover('.cell[data-name="coin"]'); await p.waitForTimeout(450);
  await p.screenshot({ path: `scripts/out/site-${n}2.png` });
  await p.click('.cell[data-name="bell"]'); await p.waitForTimeout(700);
  await p.screenshot({ path: `scripts/out/site-${n}3.png` });
  console.log(n, errs.join('|') || 'no errors', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.close();
}
await b.close();
