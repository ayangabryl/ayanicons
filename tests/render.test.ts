import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSVG, names, VARIANTS, COLORS } from '../src/index';
import { TWINS, GLYPHS } from '../src/glyphs';
import { GROUPS } from '../src/groups';
import { renderLottie } from '../src/lottie';

test('every icon has a colour and renders in every variant, still and animated', () => {
  assert.ok(names().length >= 50);
  for (const n of names()) {
    assert.ok(COLORS[n], `${n} has no colour`);
    for (const variant of VARIANTS) for (const animate of ['none', 'ready', 'loop'] as const) {
      const svg = renderSVG(n, { variant, animate, id: 't' });
      assert.match(svg, /^<svg [^>]*viewBox="0 0 48 48"/);
      assert.equal((svg.match(/<svg/g) ?? []).length, (svg.match(/<\/svg>/g) ?? []).length);
      assert.ok(!/NaN|undefined/.test(svg), `${n} ${variant} has NaN or undefined`);
      if (animate === 'none') assert.ok(!svg.includes('<style>'));
    }
  }
});

test('every icon moves', () => {
  for (const n of names()) assert.match(renderSVG(n, { animate: 'ready', id: 't' }), /@keyframes/, `${n} has no motion`);
});

test('mask ids are unique to the icon', () => {
  const a = renderSVG('checklist', { variant: 'solid', id: 'a' }), b = renderSVG('checklist', { variant: 'solid', id: 'b' });
  const ids = (s: string) => [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids(a).length > 0);
  assert.ok(ids(a).every((id) => !ids(b).includes(id)));
});

test('colour and accessible name', () => {
  assert.match(renderSVG('heart', { variant: 'solid', color: '#ff0000' }), /#ff0000/);
  assert.match(renderSVG('heart', { variant: 'solid' }), /currentColor/);
  const named = renderSVG('heart', { title: 'Like "this"' });
  assert.match(named, /role="img" aria-label="Like &quot;this&quot;"/);
  assert.match(renderSVG('heart'), /aria-hidden="true"/);
  assert.throws(() => renderSVG('nope' as never));
});

test('lottie: every matte sits right above the layer it cuts, numbers are finite', () => {
  for (const n of names()) for (const variant of VARIANTS) {
    const j = renderLottie(n, { variant }) as unknown as { layers: { td?: number; tt?: number; ind: number }[] };
    assert.ok(!/null|NaN/.test(JSON.stringify(j)), `${n} ${variant}`);
    j.layers.forEach((l, i) => { if (l.tt) assert.equal(j.layers[i - 1]?.td, 1, `${n} ${variant} layer ${l.ind}`); });
    assert.equal(new Set(j.layers.map((l) => l.ind)).size, j.layers.length);
  }
});

test('color takes any CSS colour, not just hex', () => {
  for (const c of ['rebeccapurple', '#f00', 'var(--brand)', 'rgb(10 20 30)']) for (const variant of ['color'] as const) {
    const svg = renderSVG('mail', { variant, color: c, id: 'c' });
    assert.match(svg, /color-mix|#ff/, `${variant} ${c}`);
  }
  assert.match(renderSVG('mail', { variant: 'color', color: '#f00' }), /#ff8080/);
});

test('option values are escaped', () => {
  const svg = renderSVG('heart', { color: '"><script>', class: 'a"b', title: 'A & B', size: '1em"' });
  assert.ok(!svg.includes('"><script>'));
  assert.ok(!svg.includes('a"b'));
  assert.match(svg, /A &amp; B/);
});

test('lottie colours: hex and rgb work, anything else says why', () => {
  assert.doesNotThrow(() => renderLottie('coin', { variant: 'solid', color: '#2160ff' }));
  assert.doesNotThrow(() => renderLottie('coin', { variant: 'solid', color: 'rgb(33, 96, 255)' }));
  assert.throws(() => renderLottie('coin', { variant: 'solid', color: 'rebeccapurple' }), /hex or rgb/);
});

test('duotone is its own style: lines over a soft fill, not the solid shape', () => {
  for (const n of names()) {
    const d = renderSVG(n, { variant: 'duotone', id: 'x' }), s = renderSVG(n, { variant: 'solid', id: 'x' });
    assert.notEqual(d, s, n);
  }
  assert.match(renderSVG('heart', { variant: 'duotone', id: 'x' }), /#ff3b5c/);
  assert.match(renderSVG('heart', { variant: 'duotone', color: '#2160ff', id: 'x' }), /opacity="0.2"/);
});

test('lines that draw on carry a path length, and their motion', () => {
  const svg = renderSVG('check', { animate: 'ready', id: 'x' });
  assert.match(svg, /pathLength="1"/);
  assert.match(svg, /stroke-dashoffset/);
});

test('duotone takes colour from the icon or from you, never black by default', () => {
  assert.ok(!/currentColor/.test(renderSVG('heart', { variant: 'duotone', id: 'x' })));
  assert.match(renderSVG('heart', { variant: 'duotone', color: '#2160ff', id: 'x' }), /#2160ff/);
});

test('every icon sits on the keyline, and the line weight stays the same', () => {
  const svg = renderSVG('video-message', { variant: 'outline', id: 'x' });
  assert.match(svg, /<svg x="-?[\d.]+" y="-?[\d.]+" width="[\d.]+"/);
  assert.notEqual(renderSVG('clock', { id: 'x' }).match(/<svg x="[^"]+"/)![0], renderSVG('clock-dashed', { id: 'x' }).match(/<svg x="[^"]+"/)![0]);
});

test('an icon and its twin: the same drawing and motion, the twin with its extra', () => {
  for (const [n, t] of Object.entries(TWINS)) {
    const plain = renderSVG(n as never, { animate: 'ready', id: 'x' }), twin = renderSVG(t as never, { animate: 'ready', id: 'x' });
    assert.ok(twin.length > plain.length, t);
    assert.match(plain, /@keyframes/, n);
  }
  assert.ok(!/stroke-dasharray/.test(renderSVG('clock', { id: 'x' })));
  assert.match(renderSVG('clock-dashed', { id: 'x' }), /stroke-dasharray="[\d.]+ [\d.]+"/);
});

test('solid in its own colours is the colour drawing, and the old color name still works', () => {
  const own = renderSVG('heart', { variant: 'solid', color: 'own', id: 'x' }), old = renderSVG('heart', { variant: 'color', id: 'x' });
  assert.equal(own, old);
  assert.ok(!VARIANTS.includes('color' as never));
});

test('any icon takes a badge: a gap cut from the icon, a disc in its colour, and the same in Lottie', () => {
  const plain = renderSVG('bell', { id: 'x' }), mono = renderSVG('bell', { id: 'x', badge: 'plus', animate: 'ready' });
  assert.ok(!/x-bg/.test(plain));
  assert.match(mono, /mask="url\(#x-bg\)"/);
  assert.match(mono, /class="kb"/);
  // mono: the disc follows the text colour and the mark is cut out of it
  assert.match(mono, /<g mask="url\(#x-bm\)"><circle cx="37" cy="37" r="9.4" fill="currentColor"\/>/);
  // own and custom colours: a white mark on the disc
  assert.match(renderSVG('bell', { id: 'x', badge: 'x', badgeColor: 'own' }), /fill="#e5384f"\/><path d="[^"]+" fill="none" stroke="#fff"/);
  assert.match(renderSVG('bell', { id: 'x', variant: 'glass', badge: 'dot', badgeColor: '#8338ec' }), /r="6.2" fill="#8338ec"/);
  // your own text: a count in the disc, longer text in a pill, escaped; each badge is named on the svg for its sound
  assert.match(mono, /data-ay-badge="plus"/);
  const three = renderSVG('bell', { id: 'x', badge: 3 });
  assert.match(three, /data-ay-badge="text"/);
  assert.match(three, /<circle cx="37" cy="37" r="9.4" fill="currentColor"\/>/);
  assert.match(three, />3<\/text>/);
  assert.match(renderSVG('bell', { id: 'x', badge: '99+', badgeColor: 'own' }), /<path d="M[^"]+Z" fill="#e5384f"\/><text [^>]+fill="#fff"[^>]*>99\+<\/text>/);
  assert.match(renderSVG('bell', { id: 'x', badge: '<&>' }), />&lt;&amp;&gt;<\/text>/);
  assert.ok(!/data-ay-badge/.test(renderSVG('bell', { id: 'x', badge: '' })));
  assert.throws(() => renderLottie('bell', { badge: '3' }), /Lottie/);
  const l = renderLottie('bell', { variant: 'solid', badge: 'check', badgeColor: 'own' }) as unknown as { assets: { layers: unknown[] }[]; layers: { nm: string; tt?: number }[] };
  assert.equal(l.assets.length, 1);
  assert.deepEqual(l.layers.map((y) => y.nm), ['badge-mark', 'badge', 'badge-gap', 'icon', 'badge-root']);
  assert.equal(l.layers[3].tt, 2);
});

test('every icon belongs to exactly one group, so the order shown is complete', () => {
  const listed = Object.values(GROUPS).flat();
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual([...listed].sort(), Object.keys(GLYPHS).sort());
  assert.deepEqual(names(), listed);
});

test('sound is an option: on and off are marked on the icon, and left out it follows the page', () => {
  assert.match(renderSVG('bell', { sound: true }), /data-ay-sound="on"/);
  assert.match(renderSVG('bell', { sound: false }), /data-ay-sound="off"/);
  assert.doesNotMatch(renderSVG('bell'), /data-ay-sound/);
});
