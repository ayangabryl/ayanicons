// What the page says, in one place. Counts, styles and colours come from the library so they never go stale.
import { names, VARIANTS, COLORS, TRIGGERS, BADGES, type IconName, type IconVariant } from '@ayanicons/index';
import { WEIGHT } from '@ayanicons/render';

export const all = names();
export const count = all.length;
export const styleLabel = (v: IconVariant) => (v === 'color' ? 'Colour' : v[0].toUpperCase() + v.slice(1));
export const variants = VARIANTS;

/** The headline's words, each with the icon that sits before it in the line. */
export const words: [string, IconName][] = [['send', 'send-trail'], ['like', 'heart-burst'], ['ring', 'bell-ring'], ['pay', 'coins']];

export const swatches: [string, string][] = [['#2160ff', 'Blue'], ['#14c36a', 'Green'], ['#ff3b5c', 'Rose'], ['#ff8a00', 'Orange'], ['#8338ec', 'Violet']];
export const triggers: [string, string][] = [['hover', 'On hover'], ['loop', 'Loop'], ['none', 'Still']];

export const frameworks: { key: string; name: string; code: string }[] = [
  { key: 'react', name: 'React', code: `npm i ayanicons\n\nimport { AyanIcon } from 'ayanicons/react';\n\n<button>\n  <AyanIcon name="send" variant="duotone" /> Send\n</button>\n<AyanIcon name="bell" trigger="loop" color="#ff8a00" size={32} label="Notifications" />` },
  { key: 'vue', name: 'Vue', code: `npm i ayanicons\n\n<script setup>\nimport { AyanIcon } from 'ayanicons/vue';\n</script>\n\n<template>\n  <button>\n    <AyanIcon name="send" variant="duotone" /> Send\n  </button>\n</template>` },
  { key: 'svelte', name: 'Svelte', code: `npm i ayanicons\n\n<script>\n  import { AyanIcon } from 'ayanicons/svelte';\n</script>\n\n<button>\n  <AyanIcon name="send" variant="duotone" /> Send\n</button>` },
  { key: 'angular', name: 'Angular', code: `npm i ayanicons\n\nimport { Component } from '@angular/core';\nimport { AyanIcon } from 'ayanicons/angular';\n\n@Component({\n  selector: 'app-send',\n  imports: [AyanIcon],\n  template: \`<button><ayan-icon name="send" variant="duotone" /> Send</button>\`,\n})\nexport class SendButton {}` },
  { key: 'astro', name: 'Astro', code: `---\nimport Icon from 'ayanicons/astro';\n---\n<button>\n  <Icon name="send" variant="duotone" /> Send\n</button>` },
  { key: 'html', name: 'HTML', code: `<script type="module">\n  import 'https://cdn.jsdelivr.net/npm/ayanicons/dist/element.js';\n</script>\n\n<button>\n  <ayan-icon name="send" variant="duotone"></ayan-icon> Send\n</button>\n\n<!-- or a file that loops on its own -->\n<img src="node_modules/ayanicons/dist/svg-animated/duotone/coin.svg" width="32" alt="">` },
  { key: 'mobile', name: 'Mobile', code: `Every icon ships as Lottie JSON:\nayanicons/lottie/<variant>/<name>.json\n\n// SwiftUI (lottie-ios)\nLottieView(animation: .named("coin")).playing()\n\n// Android (lottie-android)\n<com.airbnb.lottie.LottieAnimationView app:lottie_rawRes="@raw/coin" app:lottie_autoPlay="true" />\n\n// Flutter (lottie)\nLottie.asset('assets/coin.json')\n\n// React Native (lottie-react-native)\n<LottieView source={require('ayanicons/lottie/solid/coin.json')} autoPlay />\n\nOne-colour styles are drawn in black: recolour the "primary" fill and stroke with your player's value provider.` },
];

export const agentPrompt = `Set up ayanicons in this project.

1. Read https://icons.ayangabryl.com/llms.txt first. It lists every icon with what it is for, the options and the rules.
2. Install it with this project's package manager: npm i ayanicons
3. Use the import that matches this project's framework, as that file shows.
4. Copy node_modules/ayanicons/skills/ayanicons into this project's skills folder (.claude/skills or .agents/skills), so you pick the right icon next time too.
5. Add one icon to an existing screen and show me before changing anything else. Keep one style across the app, and leave icons I didn't mention alone.`;
export const allTriggers = TRIGGERS;
export const badges = Object.keys(BADGES);
export const weight = WEIGHT;
