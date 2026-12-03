// Builds the gallery into site/dist/index.html: one page, its script and styles inline, the grid drawn ahead of time.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { renderSVG, names, VARIANTS } from '../src/index';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const js = (await build({ entryPoints: ['site/src/app.ts'], bundle: true, minify: true, format: 'esm', write: false, target: 'es2020' })).outputFiles[0].text;
const css = readFileSync('site/src/tokens.css', 'utf8') + readFileSync('site/src/site.css', 'utf8');
const count = names().length;

const fw: [string, string, string][] = [
  ['react', 'React', `npm i ayanicons\n\nimport { AyanIcon } from 'ayanicons/react';\n\n<button>\n  <AyanIcon name="send" variant="duotone" /> Send\n</button>\n<AyanIcon name="bell" trigger="loop" color="#ff8a00" size={32} label="Notifications" />`],
  ['vue', 'Vue', `// main.ts\nimport 'ayanicons/element';\n// vite.config.ts: vue({ template: { compilerOptions: { isCustomElement: (t) => t === 'ayan-icon' } } })\n\n<button>\n  <ayan-icon name="send" variant="duotone" /> Send\n</button>`],
  ['svelte', 'Svelte', `<script>\n  import 'ayanicons/element';\n</script>\n\n<button>\n  <ayan-icon name="send" variant="duotone"></ayan-icon> Send\n</button>`],
  ['angular', 'Angular', `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';\nimport 'ayanicons/element';\n\n@Component({\n  selector: 'app-send',\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  template: \`<button><ayan-icon name="send" variant="duotone"></ayan-icon> Send</button>\`,\n})\nexport class SendButton {}`],
  ['astro', 'Astro', `---\nimport Icon from 'ayanicons/astro';\n---\n<button>\n  <Icon name="send" variant="duotone" /> Send\n</button>`],
  ['html', 'HTML', `<script type="module">\n  import 'https://cdn.jsdelivr.net/npm/ayanicons/dist/element.js';\n</script>\n\n<button>\n  <ayan-icon name="send" variant="duotone"></ayan-icon> Send\n</button>\n\n<!-- or a file that loops on its own -->\n<img src="node_modules/ayanicons/dist/svg-animated/color/coin.svg" width="32" alt="">`],
  ['mobile', 'iOS, Android, Flutter', `Every icon ships as Lottie JSON:\nayanicons/lottie/<variant>/<name>.json\n\n// SwiftUI (lottie-ios)\nLottieView(animation: .named("coin")).playing()\n\n// Android (lottie-android)\n<com.airbnb.lottie.LottieAnimationView app:lottie_rawRes="@raw/coin" app:lottie_autoPlay="true" />\n\n// Flutter (lottie)\nLottie.asset('assets/coin.json')\n\n// React Native (lottie-react-native)\n<LottieView source={require('ayanicons/lottie/solid/coin.json')} autoPlay />\n\nOne-colour styles are drawn in black: recolour the "primary" fill and stroke with your player's value provider.`],
];

const label = (v: string) => (v === 'color' ? 'Colour' : v[0].toUpperCase() + v.slice(1));
const variantBtns = VARIANTS.map((v, i) => `<button type="button" value="${v}" aria-pressed="${i === 0}">${label(v)}</button>`).join('');
const swatches: [string, string][] = [['', 'Text colour'], ['#2160ff', 'Blue'], ['#14c36a', 'Green'], ['#ff3b5c', 'Rose'], ['#ff8a00', 'Orange'], ['#8338ec', 'Violet']];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ayan Icons</title>
<meta name="description" content="${count} animated icons in five styles. Any colour, motion on or off. SVG for the web, Lottie for iOS, Android and Flutter.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:opsz,wght@6..72,500&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body data-variant="outline">
<header class="top">
  <a class="brand" href="#"><span class="mark" data-mark aria-hidden="true"></span>Ayan Icons</a>
  <nav><a href="#frameworks">Frameworks</a><a href="#options">Options</a></nav>
</header>
<main>
  <section class="intro">
    <div class="copy-col">
      <h1>Icons that move</h1>
      <p>${count} icons in five styles, every one animated. Any colour, and motion you can switch off.</p>
      <button type="button" class="install" data-copy="npm i ayanicons"><code>npm i ayanicons</code><span class="cp" data-label>Copy</span></button>
    </div>
    <div class="stage" data-stage data-seenry-product aria-label="One icon in all five styles">
      ${VARIANTS.map((v) => `<button type="button" value="${v}"><span class="ic">${renderSVG('coin', { variant: v, animate: 'loop', id: `st-${v}` })}</span>${label(v)}</button>`).join('')}
      <p class="now"><span><b data-stage-name>coin</b> in every style</span><span>Pick one to browse in it</span></p>
    </div>
  </section>

  <section class="browse" aria-label="Icons">
    <div class="bar">
      <div class="seg" data-variants role="group" aria-label="Style">${variantBtns}</div>
      <div class="seg" data-trigger role="group" aria-label="Motion"><button type="button" value="hover" aria-pressed="true">On hover</button><button type="button" value="loop" aria-pressed="false">Loop</button><button type="button" value="none" aria-pressed="false">Still</button></div>
      <div class="colours" role="group" aria-label="Colour">
        ${swatches.map(([c, n], i) => `<button type="button" class="sw" data-swatch="${c}" aria-pressed="${i === 0}" aria-label="${n}" title="${n}"><span class="dot" style="${c ? `background:${c}` : ''}"></span>${i === 0 ? `<span>${n}</span>` : ''}</button>`).join('')}
        <label class="pick" title="Any colour"><input type="color" data-picker value="#24201d" aria-label="Any colour"><span>Any</span></label>
      </div>
      <label class="search"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5 14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input type="search" data-search placeholder="Search icons" aria-label="Search icons"><kbd>/</kbd></label>
    </div>
    <p class="meta"><span data-count>${count}</span> icons. Hover one to see it move; open it for code.</p>
    <ul class="grid" data-grid>${names().map((n) => `<li><button type="button" class="cell" data-name="${n}"><span class="ic">${renderSVG(n, { animate: 'ready', id: `g-${n}` })}</span><span class="nm">${n}</span></button></li>`).join('')}</ul>
    <p class="empty" data-empty hidden>No icon by that name yet.</p>
  </section>

  <section class="frameworks" id="frameworks">
    <h2>In your framework</h2>
    <p class="lede">One package. A component for React and Astro, a tag for everything else, files for the rest.</p>
    <div data-frameworks>
      <div class="tabs" role="tablist" aria-label="Framework">${fw.map(([k, l], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${l}</button>`).join('')}</div>
      ${fw.map(([k, , code], i) => `<div class="panel" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}"${i ? ' hidden' : ''}><pre id="c-${k}"><code>${esc(code)}</code></pre><button type="button" class="copy" data-copy-code="c-${k}"><span data-label>Copy</span></button></div>`).join('')}
    </div>
  </section>

  <section class="options" id="options">
    <h2>Options</h2>
    <table>
      <thead><tr><th scope="col">Option</th><th scope="col">Values</th><th scope="col">What it does</th></tr></thead>
      <tbody>
        <tr><td><code>name</code></td><td>${count} names, typed</td><td>Which icon.</td></tr>
        <tr><td><code>variant</code></td><td>${VARIANTS.join(', ')}</td><td>The style. Duotone and color start from each icon's own colour.</td></tr>
        <tr><td><code>trigger</code></td><td>hover, view, click, loop, none</td><td>When it moves. Hover also plays on keyboard focus, from the nearest link or button. <code>none</code> draws a still icon with no CSS.</td></tr>
        <tr><td><code>color</code></td><td>any CSS colour</td><td>One-colour styles follow the text colour by default.</td></tr>
        <tr><td><code>secondary</code></td><td>any CSS colour</td><td>The fill in duotone; the lighter piece in color.</td></tr>
        <tr><td><code>stroke-width</code></td><td>number, default 3.4</td><td>Line weight of the outline style, on a 48 grid.</td></tr>
        <tr><td><code>size</code></td><td>number or CSS length</td><td>Defaults to 1em, so it sizes with the text.</td></tr>
        <tr><td><code>label</code></td><td>text</td><td>Accessible name. Leave it out when the text beside the icon says the same.</td></tr>
      </tbody>
    </table>
    <p class="note">Motion stops for anyone who has asked their system for reduced motion. In code, <code>renderSVG(name, options)</code> returns the SVG as a string, and <code>renderLottie</code> from <code>ayanicons/lottie</code> returns the animation as JSON.</p>
  </section>
</main>
<footer class="foot"><span>MIT licensed.</span><span>Designed by <a href="https://ayangabryl.com">ayangabryl</a></span></footer>

<dialog class="sheet" data-sheet aria-labelledby="sheet-title">
  <div class="sheet-in">
    <header><h2 id="sheet-title" data-sheet-name>coin</h2><button type="button" class="x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></header>
    <div class="big" data-sheet-big></div>
    <div class="variants" data-sheet-variants role="group" aria-label="Style">${VARIANTS.map((v) => `<button type="button" value="${v}" aria-pressed="false"></button>`).join('')}</div>
    <div data-sheet-tabs>
      <div class="tabs" role="tablist" aria-label="Code">${[['html', 'Tag'], ['react', 'React'], ['astro', 'Astro'], ['svg', 'SVG']].map(([k, l], i) => `<button type="button" role="tab" id="st-${k}" aria-controls="sp-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${l}</button>`).join('')}</div>
      ${['html', 'react', 'astro', 'svg'].map((k, i) => `<div class="panel" role="tabpanel" id="sp-${k}" aria-labelledby="st-${k}"${i ? ' hidden' : ''}><pre><code data-snippet="${k}"></code></pre><button type="button" class="copy" data-copy-snippet="${k}"><span data-label>Copy</span></button></div>`).join('')}
    </div>
    <a class="dl" data-dl-svg href="#" download>Download animated SVG</a>
  </div>
</dialog>
<script type="module">${js}</script>
</body>
</html>`;
mkdirSync('site/dist', { recursive: true });
for (const f of ['MOTION.md', 'DESIGN.md']) writeFileSync(`site/dist/${f}`, readFileSync(`site/${f}`, 'utf8'));
writeFileSync('site/dist/index.html', html);
console.log(`site/dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
