# nakulvyas.in portfolio

A 3D castle with five rooms: About, Work, Skills, Tools and Contact. Built with Vite, Three.js and Lenis.

| Task | Command |
|---|---|
| Install | `npm install` |
| Edit with live reload | `npm run dev` |
| Build the site into `dist/` | `npm run build` |
| View the build | `npm run preview` |
| Click-through test (needs Chrome) | `node tests/check.mjs http://localhost:4173/` |
| Loading ring test (needs Chrome) | `node tests/loading.mjs http://localhost:4173/` |
| Search and AI crawler test, after a build | `node tests/seo.mjs` |

## Where to change things

- `src/content.js`: contact details, projects, services and tools.
- `src/answers.js`: what the guide knows, its jokes and its tour. New projects, services and tools are picked up from `content.js`.
- `src/brain.js`: how the guide understands a question. Test it with `node tests/guide.mjs`.
- `src/pages.js`: the text pages (`/services/`, `/projects/`, `/about/`, `/faq/`), the sitemap and `llms.txt`. A new service needs a `slug` in `content.js` and an entry here.
- `UPDATED` in `src/content.js`: the date on the text pages and in the sitemap. Change it when the text changes.
- `page.html`, `src/page.css`: frame and look of the text pages. `src/base.css` is shared with the castle.
- `index.html`: headings and the story text.
- `src/style.css`: page colours and type (`:root` is the dark theme, `[data-theme=light]` the light one).
- `THEMES` in `src/castle.js`: castle, sky and room colours for both themes.
- `src/castle.js`: castle and rooms. `src/journey.js`: camera path and room props.
- `public/`: photo, pose cut-outs, project images and videos. A new project needs `public/work/<id>.webp`; reels also need `<id>.mp4` and `<id>-loop.mp4`.

## Publishing

The live site is https://www.nakulvyas.in/, served by GitHub Pages from this repo. Every push to `main` builds the site
and publishes `dist/` (see `.github/workflows/publish.yml`). It takes about two minutes.

Three settings must stay as they are, or the site stops:
- The repo stays public. On a free GitHub plan, making it private turns Pages off.
- Settings > Pages > Custom domain stays `www.nakulvyas.in`. Browsers remember that `nakulvyas.in` forwards to it, so
  swapping the two sends returning visitors into a loop.
- Settings > Pages > Source stays on "GitHub Actions". "Deploy from a branch" serves the unbuilt source, which shows broken.

After each publish, the workflow sends the page addresses to IndexNow, which passes them to Bing and other search engines.
Google does not use it: submit `sitemap.xml` once in Google Search Console. The key file in `public/` proves the site is ours
and is meant to be public.

Panchbhasha used to be the home page of this domain. It now lives at `/panchbhasha/`, from `public/panchbhasha/`.
