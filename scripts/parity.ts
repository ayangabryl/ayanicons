// Draws the CSS-animated SVG and the Lottie side by side at the same frames, to check they match.
import { readFileSync } from 'node:fs';
import { chromium, webkit } from 'playwright';
import { renderSVG, names, VARIANTS } from '../src/render';
import { renderLottie } from '../src/lottie';

const list = process.argv[2]?.split(',') ?? names();
const styles = (process.argv[3]?.split(',') ?? VARIANTS) as typeof VARIANTS;
const frames = [0, 16, 30];
const engine = process.argv[4] === 'webkit' ? webkit : chromium;
const lottieSrc = readFileSync('node_modules/lottie-web/build/player/lottie_svg.min.js', 'utf8');
const data = Object.fromEntries(list.flatMap((n) => styles.map((s) => [`${n}|${s}`, renderLottie(n, { variant: s })])));
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 10px system-ui;color:#24201d}
.r{display:grid;grid-template-columns:120px repeat(${styles.length * frames.length * 2},50px);align-items:center}.c{width:48px;height:48px;color:#24201d}.l{background:#f3f0ed}</style>
<div class="r"><b></b>${styles.map((s) => frames.map((f) => `<b>${s[0]}${f} svg</b><b>lottie</b>`).join('')).join('')}</div>
${list.map((n) => `<div class="r"><span>${n}</span>${styles.map((s) => frames.map((f) => `<div class="c" data-f="${f}">${renderSVG(n, { variant: s, animate: 'ready', size: 48 })}</div><div class="c l" data-k="${n}|${s}" data-f="${f}"></div>`).join('')).join('')}</div>`).join('')}
<script>${lottieSrc}</script><script>
const data=${JSON.stringify(data)};
document.querySelectorAll('svg.ay').forEach(s=>s.classList.add('ay-play'));
document.getAnimations().forEach(a=>{a.pause();const f=+a.effect.target.closest('[data-f]').dataset.f;a.currentTime=f*1000/60;});
document.querySelectorAll('[data-k]').forEach(el=>{const an=lottie.loadAnimation({container:el,renderer:'svg',loop:false,autoplay:false,animationData:data[el.dataset.k]});an.goToAndStop(+el.dataset.f,true);});
</script>`;
const b = await engine.launch();
const p = await b.newPage({ viewport: { width: 120 + styles.length * frames.length * 100, height: 300 }, deviceScaleFactor: 2 });
const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
await p.setContent(html); await p.waitForTimeout(800);
await p.screenshot({ path: `scripts/out/parity-${process.argv[4] ?? 'chromium'}-${list[0]}.png`, fullPage: true });
console.log(errs.join('\n') || 'no errors');
await b.close();
