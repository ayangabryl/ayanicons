// One icon across its motion in a style, frozen at even steps.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const [out, name, variant = 'color'] = process.argv.slice(2);
const times = [0, 80, 180, 280, 380, 480, 580, 700, 900];
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;padding:16px;background:#fff;display:flex;gap:14px">${times.map((t, i) => `<span data-t="${t}">${renderSVG(name, { variant: variant as never, size: 110, id: `f${i}`, animate: 'ready' }).replace('class="ay ', 'class="ay ay-play ')}</span>`).join('')}</body>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1180, height: 150 }, deviceScaleFactor: 1.5 });
await p.setContent(html); await p.waitForTimeout(150);
await p.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = Number((((a as CSSAnimation).effect as KeyframeEffect).target as Element).closest<HTMLElement>('[data-t]')!.dataset.t); }));
await p.waitForTimeout(120); await p.screenshot({ path: out }); await b.close();
