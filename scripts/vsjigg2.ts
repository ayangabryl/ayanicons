// Ours (glass, real blur) under Jiggicons' glass sampler screenshots (study only), on their white, dark and colour backgrounds.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
import { backdropHTML } from '../src/backdrop';
const R = process.argv[2], out = process.argv[3];
const img = (f: string) => `data:image/png;base64,${readFileSync(`${R}/${f}`).toString('base64')}`;
const rows = [['heart', 'bell', 'camera', 'home', 'send', 'check', 'chats', 'star', 'gift', 'folder'], ['upload', 'clock', 'cart', 'coins', 'location', 'mail', 'download', 'heart-burst', 'folder-file', 'send-trail']];
let n = 0;
const icon = (name: string) => { const id = `v${++n}`; return `<span class="i">${backdropHTML(name, { id })}${renderSVG(name, { variant: 'glass', id, backdrop: true }).replace('<svg xmlns', '<svg style="position:relative;display:block;width:100%;height:100%" xmlns')}</span>`; };
const ours = rows.map((r) => `<div class="r">${r.map(icon).join('')}</div>`).join('');
const sec = (bg: string, theirs: string, ink: string) => `<section style="background:${bg};color:${ink}"><h3>Jiggicons</h3><img src="${img(theirs)}"><h3>ayanicons</h3>${ours}</section>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 14px Inter,system-ui}section{padding:10px 0 26px}h3{margin:10px 40px 0;font-weight:500;opacity:.7}img{width:1281px;display:block}.r{display:flex;gap:28.5px;padding:22px 0 18px 74px}.i{position:relative;display:inline-flex;width:88px;height:88px;flex:none}</style>
${sec('#ffffff', '11-jiggicons-tinted-light-88px.png', '#111')}${sec('#0b0b0c', '07-glass-3rows-dark-88px.png', '#eee')}${sec('linear-gradient(105deg,#ff7a5a,#5f8cfc)', '08-glass-3rows-on-colour-88px.png', '#fff')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1281, height: 600 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(500);
await p.screenshot({ path: out, fullPage: true });
await b.close();
