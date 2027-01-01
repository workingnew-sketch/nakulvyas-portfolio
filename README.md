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
- `src/brain.js`: how the guide understands a question. Test it with `node tests/guide.mjs`. Test the phone layouts, swipes and turning the phone with `node tests/phone.mjs <url>`.
- `index.html`: headings and the story text.
- `public/sitemap.xml`: the pages search engines should visit. Add a line for every new page.
- `src/style.css`: page colours and type (`:root` is the dark theme, `[data-theme=light]` the light one).
- `THEMES` in `src/castle.js`: castle, sky and room colours for both themes.
- `src/castle.js`: castle and rooms. `src/journey.js`: camera path and room props.
- `src/model.js`: connects the guide to his 3D model, `public/character.glb`. It picks a face for each pose name; his arms stay folded. `src/guide3d.js` draws the model: shading, ink lines, eyes, blinking.
- `src/lips.js`: lip sync. The browser says when each word starts, and the mouth shapes come from the spelling. Add names that are said differently from their spelling to `WORDS`.
- `src/nakul.js`: the earlier guide figure, built in code. The site no longer loads it. To go back, import it in place of `./model.js` in `src/main.js`. It has clothes, poses and movement. `src/head.js` is the head, `src/expression.js` paints blinking, looking and talking, `src/shapes.js` has the shape tools.
- `public/face-front.webp` and `public/face-side.webp`: the drawings of Nakul that colour the head. The head's measurements in `src/head.js` belong to these two pictures.
- `guide.html`: a page to look at the figure while working (`npm run dev`, then `/guide.html`). It is not published.
- `public/guide.webp`: a still picture of the 3D model, shown until the 3D is ready or when 3D is off. It is taken with the same camera as the chat window, so the change is not visible.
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
