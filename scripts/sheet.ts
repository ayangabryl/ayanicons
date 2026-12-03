// A contact sheet: every icon in every style, at rest and part way through its motion, on light and dark.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderSVG, names, VARIANTS } from '../src/render';

const frame = Number(process.argv[2] ?? 0);
const only = process.argv[3]?.split(',');
const list = only ?? names();
const cell = (n: string, s: (typeof VARIANTS)[number], dark: boolean) =>
  `<div class="c ${dark ? 'd' : ''}">${renderSVG(n, { variant: s, animate: 'ready', size: 56 })}</div>`;
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;font:500 11px Inter,system-ui;background:#fff;color:#24201d}
.row{display:grid;grid-template-columns:110px repeat(${VARIANTS.length * 2},76px);align-items:center}
.c{display:grid;place-items:center;height:76px;color:#24201d}.c.d{background:#191715;color:#f3f0ed}
svg .k0,svg [class^=k]{animation-play-state:paused!important}
</style>
<div class="row"><b></b>${VARIANTS.map((s) => `<b>${s}</b><b>${s} dark</b>`).join('')}</div>
${list.map((n) => `<div class="row"><span>${n}</span>${VARIANTS.map((s) => cell(n, s, false) + cell(n, s, true)).join('')}</div>`).join('')}
<script>
const t=${frame};
document.querySelectorAll('svg.ay').forEach(s=>{ if(t){ s.classList.add('ay-play'); } });
if(t) document.getAnimations().forEach(a=>{a.pause();a.currentTime=t*1000/60;});
</script>`;
writeFileSync('/tmp/ayan-sheet.html', html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 110 + VARIANTS.length * 152, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(300);
await p.screenshot({ path: `scripts/out/sheet-${frame}${only ? "-" + only[0] : ""}.png`, fullPage: true });
await b.close();
