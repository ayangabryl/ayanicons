import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
for (const [n, url] of [['kubai', 'https://icons.kubai.design'], ['jigg', 'https://jiggicons.com']]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  try {
    await p.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  } catch (e) { console.log(n, 'load', String(e).slice(0, 120)); }
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `scripts/out/study-${n}-1.png` });
  await p.mouse.wheel(0, 900); await p.waitForTimeout(1500);
  await p.screenshot({ path: `scripts/out/study-${n}-2.png` });
  const info = await p.evaluate(() => {
    const svgs = [...document.querySelectorAll('svg')].filter((s) => { const r = s.getBoundingClientRect(); return r.width >= 16 && r.width <= 96; });
    const sample = svgs.slice(0, 40).map((s) => ({ w: Math.round(s.getBoundingClientRect().width), html: s.outerHTML.slice(0, 700) }));
    return { title: document.title, svgCount: svgs.length, lotties: document.querySelectorAll('lottie-player, dotlottie-player, [class*=lottie]').length, canvases: document.querySelectorAll('canvas').length, text: document.body.innerText.slice(0, 1500), sample };
  });
  console.log('=====', n, info.title, 'svgs', info.svgCount, 'lottie', info.lotties, 'canvas', info.canvases);
  console.log(info.text.replace(/\n+/g, ' | ').slice(0, 1200));
  (await import('node:fs')).writeFileSync(`scripts/out/study-${n}.json`, JSON.stringify(info.sample, null, 1));
  await p.close();
}
await b.close();
