// Writes every icon as files, for any platform that takes SVG or Lottie: dist/svg, dist/svg-animated, dist/lottie.
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { renderSVG, names, VARIANTS, BADGES } from '../src/render';
import { renderLottie } from '../src/lottie';
import { guide, skill, USES } from '../src/guide';

for (const dir of ['svg', 'svg-animated', 'lottie']) rmSync(`dist/${dir}`, { recursive: true, force: true });
let files = 0;
for (const v of VARIANTS) {
  for (const dir of ['svg', 'svg-animated', 'lottie']) mkdirSync(`dist/${dir}/${v}`, { recursive: true });
  for (const n of names()) {
    writeFileSync(`dist/svg/${v}/${n}.svg`, renderSVG(n, { variant: v, id: `${n}-${v}` }));
    writeFileSync(`dist/svg-animated/${v}/${n}.svg`, renderSVG(n, { variant: v, id: `${n}-${v}`, animate: 'loop' }));
    writeFileSync(`dist/lottie/${v}/${n}.json`, JSON.stringify(renderLottie(n, { variant: v })));
    files += 3;
  }
}
writeFileSync('dist/icons.json', JSON.stringify({ names: names(), variants: VARIANTS, uses: USES }, null, 2));
// for coding agents: the guide beside the files, and the same guide as a skill they can copy into a project
writeFileSync('dist/llms.txt', `# ayanicons\n\n${guide()}`);
mkdirSync('skills/ayanicons', { recursive: true });
writeFileSync('skills/ayanicons/SKILL.md', skill());
// each icon's sound, for `ayanicons/sound` and for anyone serving the files themselves
mkdirSync('dist/sound', { recursive: true });
for (const n of [...names(), ...[...Object.keys(BADGES), 'text'].map((b) => `badge--${b}`)]) if (existsSync(`sound/${n}.mp3`)) { copyFileSync(`sound/${n}.mp3`, `dist/sound/${n}.mp3`); files++; }
console.log(`${files} files`);
