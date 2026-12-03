import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

// The page imports the icon engine straight from the repo's source, so it always shows the current icons.
const src = fileURLToPath(new URL('../src', import.meta.url));

export default defineConfig({
  site: 'https://icons.ayangabryl.com',
  output: 'static',
  vite: {
    resolve: { alias: { '@ayanicons': src } },
    server: { fs: { allow: ['..'] } },
  },
});
