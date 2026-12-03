import { readFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

const common = { format: ['esm', 'cjs'] as ('esm' | 'cjs')[], dts: true, treeshake: true, minify: true, target: 'es2020', external: ['react', 'vue'], define: { __AY_VERSION__: JSON.stringify(version) } };
export default defineConfig([
  { ...common, entry: { index: 'src/index.ts', element: 'src/element.ts', lottie: 'src/lottie-entry.ts', sound: 'src/sound.ts', vue: 'src/vue.ts' }, clean: true },
  // hooks run in the browser: Next's App Router needs the directive at the top of the file (tree-shaking would drop it)
  { ...common, treeshake: false, entry: { react: 'src/react.tsx' }, banner: { js: "'use client';" } },
]);
