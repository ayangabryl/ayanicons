import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto('file://' + process.cwd() + '/site/dist/index.html'); await p.waitForTimeout(800);
await p.screenshot({ path: 'scripts/out/site-glass0.png' });
await p.click('[data-variants] button[value="glass"]'); await p.locator('.browse').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
await p.screenshot({ path: 'scripts/out/site-glass.png' });
console.log(errs.join('|') || 'no errors'); await b.close();
