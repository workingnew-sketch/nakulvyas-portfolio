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
- `src/style.css`: page colours and type (`:root` is the dark theme, `[data-theme=light]` the light one).
- `THEMES` in `src/castle.js`: castle, sky and room colours for both themes.
- `src/castle.js`: castle and rooms. `src/journey.js`: camera path and room props.
- `public/`: photo, pose cut-outs, project images and videos. A new project needs `public/work/<id>.webp`; reels also need `<id>.mp4` and `<id>-loop.mp4`.

## Publishing

The live site is https://www.nakulvyas.in/, served by GitHub Pages from the public repo `workingnew-sketch/Index`.
To publish: run `npm run build`, replace the files in that repo with the contents of `dist/`, keep its `CNAME`
and `.nojekyll` files, commit and push. The page updates within a few minutes.

Panchbhasha used to be the home page there. It now lives at `/panchbhasha/`, from `public/panchbhasha/`.
