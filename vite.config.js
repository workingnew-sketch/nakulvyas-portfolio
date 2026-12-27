import { defineConfig } from 'vite';
import { SLOTS } from './src/render.js';

// Project and service text goes into the HTML at build time, so search engines see it without JavaScript.
const content = {
  name: 'portfolio-content',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<!--(\w+)-->/g, (m, key) => (SLOTS[key] ? SLOTS[key]() : m)) },
};

export default defineConfig({
  base: './', // works on any host or sub-folder
  plugins: [content],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
