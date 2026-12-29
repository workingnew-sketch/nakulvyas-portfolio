import { defineConfig } from 'vite';
import { SLOTS } from './src/render.js';

// Project and service text goes into the HTML at build time, so search engines see it without JavaScript.
const content = {
  name: 'portfolio-content',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<!--(\w+)-->/g, (m, key) => (SLOTS[key] ? SLOTS[key]() : m)) },
};

// The opening ring shows real progress. A normal script tag cannot report its download, so the built page fetches
// the site code itself, sets --load as bytes arrive, then runs it from the browser cache.
const progress = {
  name: 'loading-progress',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) => {
      if (!bundle) return html; // dev server: normal script tag
      const tag = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/);
      if (!tag) throw new Error('loading-progress: script tag not found');
      const total = Buffer.byteLength(bundle[tag[1]].code);
      // The download starts at once. The module script waits for the page and styles, as every module script does.
      return html.replace(tag[0], `<script>
    window.__code = (async () => {
      const reader = (await fetch('./${tag[1]}')).body.getReader();
      for (let got = 0, part; !(part = await reader.read()).done;) document.documentElement.style.setProperty('--load', Math.min(1, (got += part.value.length) / ${total}) * 0.8);
    })().catch(() => {}); // no progress to show: the import below still loads the site
  </script>
  <script type="module">
    await window.__code;
    import('./${tag[1]}').catch((e) => { console.error(e); document.documentElement.classList.remove('js'); }); // open the doors on the plain page
  </script>`);
    },
  },
};

export default defineConfig({
  base: './', // works on any host or sub-folder
  plugins: [content, progress],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
