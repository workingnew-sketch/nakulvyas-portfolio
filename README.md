# nakulvyas.in portfolio

A 3D castle with five rooms: About, Work, Skills, Tools and Contact. Built with Vite, Three.js and Lenis.

| Task | Command |
|---|---|
| Install | `npm install` |
| Edit with live reload | `npm run dev` |
| Build the site into `dist/` | `npm run build` |
| View the build | `npm run preview` |
| Click-through test (needs Chrome) | `node tests/check.mjs http://localhost:4173/` |

## Where to change things

- `src/content.js`: contact details, projects, services and tools.
- `src/answers.js`: what the guide knows, its jokes and its tour. New projects, services and tools are picked up from `content.js`.
- `src/brain.js`: how the guide understands a question. Test it with `node tests/guide.mjs`.
- `index.html`: headings and the story text.
- `public/sitemap.xml`: the pages search engines should visit. Add a line for every new page.
- `src/style.css`: page colours and type (`:root` is the dark theme, `[data-theme=light]` the light one).
- `THEMES` in `src/castle.js`: castle, sky and room colours for both themes.
- `src/castle.js`: castle and rooms. `src/journey.js`: camera path and room props.
- `public/icon.png` and `public/favicon.ico`: the face from the logo, for browser tabs and Google results. Keep these names: Google wants a fixed address.
- `public/`: photo, pose cut-outs, project images and videos. A new project needs `public/work/<id>.webp`; reels also need `<id>.mp4` and `<id>-loop.mp4`.

## Publishing

The live site is https://www.nakulvyas.in/, served by GitHub Pages from this repo. Every push to `main` builds the site
and publishes `dist/` (see `.github/workflows/publish.yml`). It takes about two minutes.

Three settings must stay as they are, or the site stops:
- The repo stays public. On a free GitHub plan, making it private turns Pages off.
- Settings > Pages > Custom domain stays `www.nakulvyas.in`. Browsers remember that `nakulvyas.in` forwards to it, so
  swapping the two sends returning visitors into a loop.
- Settings > Pages > Source stays on "GitHub Actions". "Deploy from a branch" serves the unbuilt source, which shows broken.

Panchbhasha used to be the home page of this domain. It now lives at `/panchbhasha/`, from `public/panchbhasha/`.
