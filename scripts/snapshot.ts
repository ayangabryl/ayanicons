// Every icon in every non-glass style as one JSON file, to prove glass-only edits leave the other styles untouched.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { renderSVG, names } from '../src/render';
const file = process.argv[2], mode = process.argv[3] ?? 'check';
const now: Record<string, string> = {};
for (const n of names()) for (const v of ['outline', 'solid', 'duotone', 'color'] as const) now[`${n}|${v}`] = renderSVG(n, { variant: v, id: 's', animate: 'ready' });
if (mode === 'save' || !existsSync(file)) { writeFileSync(file, JSON.stringify(now)); console.log('saved', Object.keys(now).length); }
else { const was = JSON.parse(readFileSync(file, 'utf8')); const diff = Object.keys(now).filter((k) => now[k] !== was[k]); console.log(diff.length ? `CHANGED ${diff.length}: ${diff.slice(0, 12).join(' ')}` : `unchanged ${Object.keys(now).length}`); }
