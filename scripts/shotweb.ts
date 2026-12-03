import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n, vp] of [['d', { width: 1440, height: 900 }], ['p', { width: 390, height: 844 }]] as const) {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('https://icon.ayangabryl.com/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  await p.screenshot({ path: `scripts/out/web-${n}.png` });
  await p.screenshot({ path: `scripts/out/web-${n}-full.png`, fullPage: true });
  const btn = p.locator('button', { hasText: 'Glass' }).first();
  if (await btn.count()) { await btn.click(); await p.waitForTimeout(600); await p.locator('text=Glass').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: `scripts/out/web-${n}-glass.png` }); }
  console.log(n, errs.join(' | ') || 'no errors', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.close();
}
await b.close();
