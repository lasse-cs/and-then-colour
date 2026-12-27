import { cpSync } from 'node:fs';
import { build } from 'vite';

await build({ base: './', build: { outDir: '_site' } });

// Preserve discovery URLs, social metadata and paths relative to the web manifest.
for (const path of [
  'favicon.ico',
  'apple-touch-icon.png',
  'assets/icons',
  'assets/images/social.jpg',
  'assets/fonts/Caveat-LICENSE.txt',
]) {
  cpSync(path, `_site/${path}`, { recursive: true });
}
