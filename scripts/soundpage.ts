// A page to hear the sounds with their motion: click an icon, it plays and sounds. Self-contained (audio inlined).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { renderSVG } from '../src/render';
const icons = readdirSync('sound').filter((f) => f.endsWith('.mp3')).map((f) => f.replace('.mp3', ''));
const cell = (n: string) => `<button type="button" data-n="${n}">${renderSVG(n, { variant: 'color', animate: 'ready', id: `s-${n}`, size: 88 })}<span>${n}</span><audio preload="auto" src="data:audio/mpeg;base64,${readFileSync(`sound/${n}.mp3`).toString('base64')}"></audio></button>`;
writeFileSync(process.argv[2], `<!doctype html><meta charset="utf-8"><title>ayanicons sounds</title><style>
p{margin:0 0 16px;color:var(--muted-foreground);max-width:34rem}
div{display:grid;grid-template-columns:repeat(auto-fill,minmax(124px,1fr));gap:10px}
button{display:grid;justify-items:center;gap:10px;padding:20px 8px 14px;border:0;border-radius:var(--radius);background:var(--secondary);font:inherit;color:var(--muted-foreground);cursor:pointer;transition:scale .12s ease-out}
button:active{scale:.97}
</style><p>Click an icon. It moves and plays its sound together. Headphones show the left and right movement best.</p><div>${icons.map(cell).join('')}</div>
<script>document.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { var s = b.querySelector('svg'), a = b.querySelector('audio'); s.classList.remove('ay-play'); void s.getBoundingClientRect(); s.classList.add('ay-play'); a.currentTime = 0; a.play(); }); });</script>`);
console.log(icons.join(' '));
