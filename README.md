# Walter Ambriz — portfolio

A bilingual portfolio for Walter Ambriz, drawn as an engineer's blueprint. System diagrams construct themselves in order: guides, outlines, shading, connections, and handwritten notes. Projects are a horizontal set of technical sheets, each with a diagram of its real architecture.

## Stack

Angular 22, TypeScript, and SCSS. There is no backend, router, translation library, or animation dependency.

## Run locally

Use Node.js 22 or newer and npm.

```bash
npm ci
make
```

`make` (or `make dev`) starts the Angular development server at `http://127.0.0.1:4200/`. To check the build and portfolio configuration:

```bash
npm test
npm run build
```

The production files are written to `dist/portfolio/browser/`.

## Update content

Edit `src/app/profile.ts` for the name, company, email, LinkedIn URL, CV path, and EN/ES copy. The language buttons switch between two local content objects. Keep both translations aligned when changing copy.

Place the finished CV at `public/cv/Walter-Ambriz-CV.pdf`. The CV control checks that a PDF exists before downloading. Until then, it shows “CV not available yet” or “CV no disponible por ahora” without navigating to a missing file.

## Drawings

`src/app/drafting.ts` is a small drafting kit. Its methods (`box`, `cylinder`, `arrow`, `note`, and so on) record SVG marks and the moment each one should appear. `src/app/sketches.ts` uses it to describe the hero, one diagram per project, and three details from the IBICARE work. `src/app/sketch.ts` renders a drawing and plays it with CSS once it is active and on screen.

After it is drawn, a sketch either carries a looping pulse on its links or, if it calls `startRun()`, acts out its flow once with `send`, `light`, and `say`. CaseLens, Sentinel, and Agentic Factory do the latter.

Four crosshairs draw each sketch. In the hero they are placed by hand with `trace`; elsewhere `crew()` shares the block outlines among them. `title-frame.ts` does the same for the footer frame.

The handwritten notes in the hero are made by pencils. Between `pickUp` and `putDown`, lines and notes are drawn one after another with the pencil on each of them.

Color has one meaning in every diagram: lilac for models and agents, orange for backend services, blue for stored data, lime for checks, and red for outside systems and failures. The key under the project sheets explains them. Pass `tone` to a block to set it.

The hero blocks are buttons. `src/app/system-diagram.ts` highlights the chosen block and its links, and shows the matching note from `system.parts` in `profile.ts`.

To add a project, add its copy and links in `profile.ts`, extend `ProjectId`, and add a sketch with the same id. Base the diagram on the project's own documentation or code.

## Product pages

`public/slidewise/` is a static page of its own, served at `https://wallas.dev/slidewise/`. It does not use Angular. The English text is in `index.html` and the Spanish text in `page.js`, under the same keys; a test checks that none is missing. The trackpad in it is a drawing that imitates the app and does not control the visitor's Mac. The project sheet links to it through `productPages` in `profile.ts`.

`public/ythread/` works the same way and is served at `https://wallas.dev/ythread/`. The task in its first screen imitates the app and saves nothing. Further down, `layThread` in `page.js` runs one thread from the tangle past every moment, and the snail follows the reader along it. The outline and the timing of the snail come from the app. The screenshots are taken from the app with its sample data, one `-en` and one `-es` for each `data-shot`.

`public/sky-of-iron/` is served at `https://wallas.dev/sky-of-iron/` in the same way. The game is at `https://sky-of-iron.wallas.dev/`; its repository is private, so its sheet has no repository link. The screenshots are taken from the game. The hangar section loads the game itself in a frame, only when the visitor asks for it.

The fonts in `public/fonts/` are Noto Sans, Architects Daughter, and Atkinson Hyperlegible Next, which only the yThread page uses. All are under the SIL Open Font License.

## Living Forest artwork

The previous version of this site used a Canvas particle landscape. Its code, artwork, and notes are in the git history at [`b8c9e25`](https://github.com/amnotwallas/portfolio/tree/b8c9e25).

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys pushes to `main`. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. The site uses the root path for `https://wallas.dev/`; `public/CNAME` is copied into each deployment artifact to retain the custom domain.

The workflow runs `npm ci`, `npm test`, and a production build before uploading `dist/portfolio/browser/`, including the CV PDF stored in `public/cv/`.

## Accessibility and performance

All text is HTML and readable while the drawings are in progress. Each diagram has a written description in both languages. The project sheets work with touch, the previous and next buttons, and the arrow, Home, and End keys. Nothing advances on its own.

The pause control freezes drawings in progress, and sheets opened while paused appear finished. With reduced motion enabled, every drawing is shown complete. Drawings that are off screen do not animate, and each one reserves its space before it starts.
