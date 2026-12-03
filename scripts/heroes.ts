// Three first-screen directions for the site, drawn with the real icons, to pick from. Stills of things that move.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
import { COLORS } from '../src/glyphs';
const out = process.argv[2];
let i = 0;
const ic = (n: string, o: object = {}, size = 64) => renderSVG(n, { size, id: `h${++i}`, ...o } as never);
const base = `*{box-sizing:border-box;margin:0}body{width:1440px;height:900px;overflow:hidden;font:500 16px/1.5 "Inter Variable",Inter,system-ui,sans-serif;letter-spacing:-0.011em;color:#17181c;background:#fff}.pill{display:inline-flex;align-items:center;gap:16px;height:52px;padding:0 6px 0 22px;border-radius:99px;background:#17181c;color:#fff;font:500 15px ui-monospace,Menlo,monospace}.pill b{display:inline-flex;align-items:center;height:40px;padding:0 16px;border-radius:99px;background:#2c2d33;font:500 14px Inter,system-ui}`;
const plain = names().filter((n) => !n.endsWith('-dashed'));

// A. The wall: the first screen is the set itself. Icons wake up in colour around the pointer and play.
const cols = 12, rows = 6, cw = 1440 / cols, ch = 900 / rows, hot: [number, number] = [930, 330];
const wall = Array.from({ length: cols * rows }, (_, k) => {
  const n = plain[(k * 7) % plain.length], x = (k % cols) * cw + cw / 2, y = Math.floor(k / cols) * ch + ch / 2;
  const d = Math.hypot(x - hot[0], y - hot[1]), near = Math.max(0, 1 - d / 330);
  const svg = near > 0.12 ? ic(n, { variant: 'color' }, 44 + near * 46) : ic(n, { variant: 'outline', color: '#d3d4d9' }, 44);
  return `<span style="position:absolute;left:${x}px;top:${y}px;translate:-50% -50%">${svg}</span>`;
}).join('');
const A = `<style>${base}.veil{position:absolute;inset:auto 0 0 0;height:420px;background:linear-gradient(to top,#fff 34%,transparent)}.t{position:absolute;left:64px;bottom:56px}.t h1{font-size:132px;line-height:.95;letter-spacing:-0.045em;font-weight:500}.t p{margin-top:14px;font-size:20px;color:#5c5e66}.pill{position:absolute;right:64px;bottom:64px}.cur{position:absolute;left:${hot[0] + 26}px;top:${hot[1] + 30}px}</style>${wall}<div class="veil"></div><div class="t"><h1>ayanicons</h1><p>63 animated icons in four styles.</p></div><span class="pill">npm i ayanicons <b>Copy</b></span><svg class="cur" width="22" height="26" viewBox="0 0 22 26"><path d="M2 2l6.5 20 3-8.5 8.5-3z" fill="#17181c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`;

// B. One at a time: one icon fills the screen on its own colour; the whole page changes colour as the set turns.
const hero = 'bell-ring', col = COLORS['bell'];
const strip = ['heart-burst', 'send-trail', 'coins', 'bell-ring', 'camera', 'calendar', 'lock', 'chats', 'star-sparkle'];
const B = `<style>${base}body{background:${col};color:#fff}.big{position:absolute;right:-40px;top:50%;translate:0 -50%}.t{position:absolute;left:64px;top:56px;font-size:20px}.h{position:absolute;left:64px;bottom:150px}.h h1{font-size:96px;line-height:1;letter-spacing:-0.04em;font-weight:500}.h p{margin-top:14px;font-size:20px;opacity:.85}.pill{position:absolute;left:64px;bottom:64px;background:#fff;color:#17181c}.pill b{background:#ececee}.s{position:absolute;right:64px;bottom:60px;display:flex;gap:10px;align-items:center}.s span{display:grid;place-items:center;width:56px;height:56px;border-radius:16px;background:rgb(255 255 255/.16)}.s .on{background:#fff}.n{position:absolute;right:64px;top:56px;font-size:20px;opacity:.85}</style><div class="t">ayanicons</div><div class="n">bell-ring · 4 of 63</div><div class="big">${ic(hero, { variant: 'solid', color: '#ffffff' }, 720)}</div><div class="h"><h1>Icons that<br>move.</h1><p>63 of them, in four styles.</p></div><span class="pill">npm i ayanicons <b>Copy</b></span><div class="s">${strip.map((n) => `<span class="${n === hero ? 'on' : ''}">${ic(n, n === hero ? { variant: 'color' } : { variant: 'solid', color: '#ffffff' }, 30)}</span>`).join('')}</div>`;

// C. In the line: the headline is written with the icons inside it, at text size, each one playing where it sits.
const w = (n: string) => `<i>${ic(n, { variant: 'color' }, 118)}</i>`;
const C = `<style>${base}.top{position:absolute;left:64px;top:52px;font-size:20px}.nav{position:absolute;right:64px;top:52px;font-size:17px;color:#5c5e66;display:flex;gap:28px}h1{position:absolute;left:64px;right:64px;top:176px;font-size:138px;line-height:1.1;letter-spacing:-0.045em;font-weight:500}h1 i{display:inline-block;vertical-align:-0.13em;margin:0 .04em}.b{position:absolute;left:64px;right:64px;bottom:64px;display:flex;justify-content:space-between;align-items:center}.b p{font-size:20px;color:#5c5e66}</style><div class="top">ayanicons</div><div class="nav"><span>Icons</span><span>Use</span><span>Options</span></div><h1>Icons that ${w('send-trail')} send,<br>${w('heart-burst')} like, ${w('bell-ring')} ring<br>and ${w('coins')} pay.</h1><div class="b"><p>63 animated icons in four styles.</p><span class="pill">npm i ayanicons <b>Copy</b></span></div>`;

const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
for (const [k, html] of [['a', A], ['b', B], ['c', C]] as const) { await p.setContent(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://rsms.me/inter/inter.css">${html}`); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/hero-${k}.png` }); }
await b.close();
