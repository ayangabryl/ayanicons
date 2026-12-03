// The site's share image and its app icons, drawn from the set and the page's own type. Writes into web/public.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';

const font = readFileSync('web/node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2').toString('base64');
const INK = '#1b1a18', INK2 = '#66625d', BLUE = '#2160ff';
const mark = (size: number, rx = 12) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}"><rect width="48" height="48" rx="${rx}" fill="${BLUE}"/><g fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;
const words: [string, string][] = [['send', 'send-trail'], ['like', 'heart-burst'], ['ring', 'bell-ring'], ['pay', 'coins']];
const word = ([w, icon]: [string, string], i: number) => `${i === words.length - 1 ? 'and ' : ''}<span class="w">${renderSVG(icon, { variant: 'color', id: `og-${icon}` })}${w}</span>${i === words.length - 1 ? '.' : i === words.length - 2 ? ' ' : ', '}`;
const og = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#fff;color:${INK};font:500 28px/1.3 Inter,system-ui;letter-spacing:-0.011em;font-feature-settings:"cv11","ss03";padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between}
.brand{display:flex;align-items:center;gap:14px;font-size:30px;letter-spacing:-0.02em}
h1{font-size:104px;line-height:1.14;letter-spacing:-0.04em;font-weight:500;max-width:1060px;font-variation-settings:"opsz" 32}
.w{display:inline-flex;align-items:center;gap:.16em;white-space:nowrap}
.w svg{width:.86em;height:.86em;translate:0 .02em}
.foot{display:flex;align-items:center;justify-content:space-between;color:${INK2}}
.pill{background:${INK};color:#fff;border-radius:999px;padding:14px 30px;font:500 26px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0}
</style><div class="brand">${mark(48)}ayanicons</div><h1>Icons that ${words.map(word).join('')}</h1><div class="foot"><span>${names().length} animated icons in four styles, each with its own sound.</span><span class="pill">npm i ayanicons</span></div>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.setContent(og); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'web/public/og.png' });
// app icons: the tile runs to the edge where the system rounds it itself (Apple), and keeps its own corners elsewhere
for (const [file, size, rx] of [['apple-touch-icon.png', 180, 0], ['icon-192.png', 192, 12], ['icon-512.png', 512, 12], ['favicon-32.png', 32, 12]] as const) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0;background:transparent">${mark(size, rx)}`);
  await p.screenshot({ path: `web/public/${file}`, omitBackground: true });
}
await b.close();
console.log('written: og.png and the app icons');
