# nakulvyas.in portfolio

A 3D castle with five rooms: Kahani, Kaam, Hunar, Auzaar and Baat. Built with Vite, Three.js and Lenis.

| Task | Command |
|---|---|
| Install | `npm install` |
| Edit with live reload | `npm run dev` |
| Build the site into `dist/` | `npm run build` |
| View the build | `npm run preview` |
| Click-through test (needs Chrome) | `node tests/check.mjs http://localhost:4173/` |

## Where to change things

- `src/content.js`: contact details, projects, services, tools, guide answers.
- `index.html`: headings and the story text.
- `src/style.css`: colours and type (the `:root` block).
- `src/castle.js`: castle and rooms. `src/journey.js`: camera path and room props.
- `public/`: photo, pose cut-outs, project images and videos. A new project needs `public/work/<id>.webp`; reels also need `<id>.mp4` and `<id>-loop.mp4`.

## Publishing

Upload the contents of `dist/` to any static host. `nakulvyas.in` currently serves Panchbhasha, so a copy of
it ships at `/panchbhasha/` and keeps working after the switch.
