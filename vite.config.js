import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { defineConfig } from 'vite';
import { SITE, UPDATED } from './src/content.js';
import { NOT_FOUND, PAGES, llms, sitemap } from './src/pages.js';
import { SLOTS, esc } from './src/render.js';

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
    handler: (html, { bundle, path }) => {
      if (!bundle || path !== '/index.html') return html; // dev server: normal script tag. Text pages: no site code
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

// The text pages. page.html is the shared frame; src/pages.js holds what goes in it.
const fill = (frame, p) => {
  const url = SITE + p.path, title = `${p.title} | Nakul Vyas`.replace(/^(.*Nakul Vyas.*) \| Nakul Vyas$/, '$1');
  const head = [`<title>${esc(title)}</title>`, `<meta name="description" content="${esc(p.description)}">`,
    ...(p === NOT_FOUND ? ['<meta name="robots" content="noindex">'] : [
      `<link rel="canonical" href="${url}">`,
      ...Object.entries({ type: 'website', site_name: 'Nakul Vyas', locale: 'en_IN', title, description: p.description, url, image: `${SITE}og.jpg`, 'image:width': 1200, 'image:height': 630, 'image:alt': 'Nakul Vyas, video editor and web developer, in front of a 3D castle' }).map(([k, v]) => `<meta property="og:${k}" content="${esc(v)}">`),
      '<meta name="twitter:card" content="summary_large_image">',
      `<script type="application/ld+json">${JSON.stringify(p.schema).replace(/</g, '\\u003c')}</script>`])].join('\n  ');
  const date = new Date(UPDATED).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Links are written from the home folder. The 404 page can appear at any address, so it needs full paths.
  const up = p === NOT_FOUND ? '/' : '../'.repeat(p.path.split('/').length - 1);
  return html(frame, { head, main: p.main, updated: `Updated <time datetime="${UPDATED}">${date}</time>.` })
    .replace(/\b(href|src|poster)="\.\//g, `$1="${up}`)
    .replace(`<a href="${up}${p.path.split('/')[0]}/">`, (m) => `${m.slice(0, -1)} aria-current="${p.path.split('/').length > 2 ? 'true' : 'page'}">`);
};
const html = (frame, slots) => frame.replace(/<!--(head|main|updated)-->/g, (m, key) => slots[key]);

const pages = {
  name: 'text-pages',
  configureServer: (server) => { server.middlewares.use(async (req, res, next) => {
    const path = req.url.split('?')[0].slice(1), p = PAGES.find((x) => x.path === path);
    if (!p) return next();
    res.setHeader('Content-Type', 'text/html').end(await server.transformIndexHtml(req.url, fill(readFileSync('page.html', 'utf8'), p)));
  }); },
  writeBundle: ({ dir }, bundle) => {
    // Ask for the two fonts early, so the text does not jump when they arrive.
    const fonts = Object.keys(bundle).filter((f) => /(dela-gothic-one-latin-400|anek-latin-latin-wdth)-normal.*woff2$/.test(f));
    if (fonts.length !== 2) throw new Error(`text-pages: expected 2 fonts to preload, found ${fonts.length}`);
    const frame = readFileSync(join(dir, 'page.html'), 'utf8').replace('<link rel="stylesheet"', (m) => fonts.map((f) => `<link rel="preload" href="./${f}" as="font" type="font/woff2" crossorigin>\n  `).join('') + m);
    const write = (file, text) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text); };
    for (const p of PAGES) write(`${p.path}index.html`, fill(frame, p));
    write('404.html', fill(frame, NOT_FOUND));
    write('sitemap.xml', sitemap());
    write('llms.txt', llms());
    rmSync(join(dir, 'page.html')); // the empty frame is not a page
  },
};

export default defineConfig({
  base: './', // works on any host or sub-folder
  plugins: [content, progress, pages],
  build: { target: 'es2022', chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', 'page.html'] } },
});
