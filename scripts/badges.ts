// Every badge in every style, mono, own and custom colour, on white and dark; then SVG beside Lottie.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderSVG, VARIANTS, BADGES } from '../src/render';
import { renderLottie } from '../src/lottie';
import { backdropHTML } from '../src/backdrop';
import type { Badge } from '../src/types';
const icons = ['bell', 'mail', 'user', 'calendar', 'folder', 'heart'], kinds = Object.keys(BADGES) as Badge[];
let i = 0;
const one = (n: string, v: string, badge: Badge, badgeColor?: string, size = 56) => { const id = `b${++i}`, o = { variant: v as never, badge, badgeColor, id, size }; return `<span class="i" style="width:${size}px;height:${size}px">${v === 'glass' ? backdropHTML(n, o) : ''}${renderSVG(n, { ...o, backdrop: v === 'glass' }).replace('<svg xmlns', '<svg style="position:relative;display:block" xmlns')}</span>`; };
const row = (v: string, mode: string, color?: string) => `<div class="r"><b>${v} · ${mode}</b>${icons.map((n, k) => one(n, v, kinds[k % kinds.length], color)).join('')}${one('bell', v, 'dot', color, 20)}${one('mail', v, 'check', color, 20)}</div>`;
const block = VARIANTS.map((v) => row(v, 'mono') + row(v, 'own', 'own')).join('') + row('solid', 'custom', '#8338ec');
const lot = [['bell', 'outline', 'plus', undefined], ['mail', 'solid', 'check', 'own'], ['heart', 'glass', 'x', 'own'], ['user', 'duotone', 'alert', undefined]] as const;
const data = lot.map(([n, v, b, c]) => renderLottie(n, { variant: v, badge: b, badgeColor: c }));
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 12px Inter,system-ui}section{padding:14px 24px;color:var(--ink)}.r{display:flex;gap:22px;align-items:center;margin:8px 0}.r b{width:110px;font-weight:500;opacity:.7}.i{position:relative;display:inline-flex}.l{width:56px;height:56px}</style>
<section style="background:#fff;--ink:#16181d;color:#16181d">${block}<div class="r"><b>svg, then lottie</b>${lot.map(([n, v, b, c], k) => `${one(n, v, b, c)}<span class="l" data-l="${k}"></span>`).join('')}</div></section><section style="background:#0b0b0c;--ink:#f2f2f2;color:#f2f2f2">${block}</section>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 600 }, deviceScaleFactor: 2 });
const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
await p.setContent(html);
await p.addScriptTag({ content: readFileSync('node_modules/lottie-web/build/player/lottie_svg.min.js', 'utf8') });
await p.evaluate((data) => document.querySelectorAll<HTMLElement>('[data-l]').forEach((el) => { const a = (window as never as { lottie: { loadAnimation(o: object): { goToAndStop(f: number, isFrame: boolean): void } } }).lottie.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: false, animationData: data[Number(el.dataset.l)] }); a.goToAndStop(0, true); }), data);
await p.waitForTimeout(500); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
console.log(errs.join(' | ') || 'no errors');
