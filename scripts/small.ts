// Every icon at the sizes people actually use (16, 20, 24, 32), to judge weight and detail like a type designer would.
import { chromium } from 'playwright';
import { renderSVG, names } from '../src/render';
import type { IconVariant } from '../src/types';
const variants = (process.argv[2]?.split(',') ?? ['outline', 'duotone', 'solid']) as IconVariant[];
const sizes = [16, 20, 24, 32];
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:500 11px system-ui;color:#1d1a17;background:#fff}
.g{display:grid;grid-template-columns:repeat(${names().length},36px);gap:4px 0;padding:10px}.g i{display:grid;place-items:center;height:36px}.h{padding:6px 10px 0;color:#8a837c}</style>
${variants.map((v) => sizes.map((z) => `<div class="h">${v} ${z}px</div><div class="g">${names().map((n) => `<i title="${n}">${renderSVG(n, { variant: v, size: z, id: `${n}${v}${z}` })}</i>`).join('')}</div>`).join('')).join('')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 20 + names().length * 36, height: 300 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(300); await p.screenshot({ path: 'scripts/out/small.png', fullPage: true }); await b.close();
