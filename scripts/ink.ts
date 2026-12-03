import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
import { renderLottie } from '../src/lottie';
const list = ['heart', 'clock', 'video-message', 'search', 'settings'];
const lot = readFileSync('node_modules/lottie-web/build/player/lottie_svg.min.js', 'utf8');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 200 } });
const ink = () => p.evaluate(() => new Promise<number>((res) => { const s = document.querySelector('#c svg') as SVGSVGElement; s.setAttribute('width', '192'); s.setAttribute('height', '192'); const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d')!; const i = new Image(); i.onload = () => { x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, 192, 192).data; let a = 0; for (let k = 3; k < d.length; k += 4) a += d[k] / 255; res(Math.round(a)); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); }));
for (const n of list) {
  await p.setContent(`<div id=c style="width:192px;height:192px">${renderSVG(n, { variant: 'outline', color: '#000', id: 'a', size: 192 })}</div>`);
  const a = await ink();
  await p.setContent(`<div id=c style="width:192px;height:192px"></div><script>${lot}</script><script>lottie.loadAnimation({container:c,renderer:'svg',autoplay:false,loop:false,animationData:${JSON.stringify(renderLottie(n, { variant: 'outline', color: '#000000' }))}}).goToAndStop(0,true)</script>`);
  await p.waitForTimeout(200);
  console.log(n.padEnd(14), 'svg', a, 'lottie', await ink());
}
await b.close();
