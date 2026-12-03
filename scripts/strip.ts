// A filmstrip per icon: every 4th frame from 0 to 72, in a few styles, so motion can be judged like an animator would.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
import type { IconVariant } from '../src/types';

const list = process.argv[2]?.split(',') ?? names();
const variants = (process.argv[3]?.split(',') ?? ['outline', 'solid', 'duotone', 'color']) as IconVariant[];
const frames = Array.from({ length: 19 }, (_, i) => i * 4);
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 10px system-ui;color:#24201d;background:#fff}
.r{display:grid;grid-template-columns:110px repeat(${frames.length},52px);align-items:center}.c{width:48px;height:48px}.h{color:#8a837c}</style>
<div class="r"><b></b>${frames.map((f) => `<span class="h">${f}</span>`).join('')}</div>
${list.map((n) => variants.map((v) => `<div class="r"><span>${n} ${v[0]}</span>${frames.map((f) => `<div class="c" data-f="${f}">${renderSVG(n, { variant: v, animate: 'ready', size: 48, id: `${n}${v}${f}` })}</div>`).join('')}</div>`).join('')).join('')}
<script>
document.querySelectorAll('svg.ay').forEach(s=>s.classList.add('ay-play'));
document.getAnimations().forEach(a=>{a.pause();a.currentTime=+a.effect.target.closest('[data-f]').dataset.f*1000/60;});
</script>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 110 + frames.length * 52, height: 200 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400);
await p.screenshot({ path: `scripts/out/strip-${list[0]}.png`, fullPage: true });
await b.close();
