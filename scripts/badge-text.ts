// A sheet of badges, the six marks and text of every kind, in each style at two sizes on white and on dark. Arg: output.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
import { backdropHTML } from '../src/backdrop';
const out = process.argv[2];
const BADGES = ['plus', 'check', 'dot', '1', '7', '12', '99+', '!', '?', 'A', 'new', '1.2k', '★', '🔥', '<&>'];
const STYLES = ['outline', 'solid', 'duotone', 'glass'] as const;
let n = 0;
const row = (b: string, dark: boolean) => `<tr><td class="l">${b.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</td>${STYLES.flatMap((v) => [undefined, 'own'].map((bc) =>
  { const id = `b${n++}`, o = { variant: v, badge: b, badgeColor: bc, size: 56, id }; return `<td><span style="position:relative;display:inline-flex;width:56px;height:56px">${v === 'glass' ? backdropHTML('mail', o) : ''}${renderSVG(v === 'glass' ? 'mail' : 'bell', { ...o, backdrop: v === 'glass' }).replace('<svg xmlns', '<svg style="position:relative;display:block" xmlns')}</span></td>`; })).join('')}<td>${STYLES.map((v) => renderSVG('bell', { variant: v, badge: b, badgeColor: v === 'outline' ? undefined : 'own', size: 20, id: `b${n++}` })).join(' ')}</td></tr>`;
const table = (dark: boolean) => `<table style="background:${dark ? 'repeating-linear-gradient(45deg,#0d0e12 0 14px,#1d2030 14px 28px)' : 'repeating-linear-gradient(45deg,#fff 0 14px,#e6e9f2 14px 28px)'};color:${dark ? '#f2f3f5' : '#16181d'}">${BADGES.map((b) => row(b, dark)).join('')}</table>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: BADGES.length * 70 + 30 }, deviceScaleFactor: 2 });
await p.setContent(`<style>body{margin:10px;display:flex;gap:10px;font:13px system-ui}td{padding:5px 8px;vertical-align:middle}.l{width:44px;opacity:.6}table{border-radius:10px;padding:6px}</style>${table(false)}${table(true)}`);
await p.screenshot({ path: out });
await b.close();
