import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderLottie } from '../src/lottie';
const n = process.argv[2];
const lot = readFileSync('node_modules/lottie-web/build/player/lottie_svg.min.js', 'utf8');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 500, height: 320 }, deviceScaleFactor: 2 });
await p.setContent(`<body style="margin:0;background:#fff"><div id=c style="width:240px;height:240px;margin:40px;outline:1px dashed #ccc"></div><script>${lot}</script><script>lottie.loadAnimation({container:c,renderer:'svg',autoplay:false,loop:false,animationData:${JSON.stringify(renderLottie(n as never, { variant: 'glass' }))}}).goToAndStop(0,true)</script></body>`);
await p.waitForTimeout(400); await p.screenshot({ path: `scripts/out/onel-${n}.png` }); await b.close();
