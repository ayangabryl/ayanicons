// A few icons drawn large, outline and colour, to inspect a detail. Args: output, names.
import { chromium } from 'playwright';
import { renderSVG } from '../src/render';
const [out, list] = [process.argv[2], process.argv[3].split(',')];
const html = list.map((n) => ['outline', 'color', 'glass'].map((v) => renderSVG(n, { variant: v as never, size: 180, id: n + v })).join('')).join('<br>');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 580, height: 190 * list.length + 20 } });
await p.setContent(`<body style="margin:10px;color:#16181d">${html}`); await p.screenshot({ path: out }); await b.close();
