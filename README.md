# drawingbook-demo

The Drawing Book site: every component of `@sarvika/drawingbook` with a live demo, its code, props, design tokens and the
guidance from the design docs.

The site uses `@sarvika/drawingbook` from the folder next to it (`file:../drawingbook-react`), and reads the component
sources and docs from its `dist/meta.json`. Build the library first:

```sh
cd ../drawingbook-react && npm install && npm run build
cd ../drawingbook-demo && npm install
npm run dev        # http://localhost:5180, or PORT=…
```

After changing the library, run `npm run build` there again (or `npm run dev` there, which rebuilds on change).

## Layout

- `src/examples/`: the demos, one file per family. The Code tab shows each function as written.
- `src/site/registry.ts`: the pages, their examples, components and doc sections.
- `src/shell/`: the app shell preview, shown in a frame (`shell.html`) so it can take the whole viewport.
- `src/sample.ts`: the sample brand, person, pages and data.
- `src/site/pageMarkdown.ts`: the Markdown version of every page. Each page is also served at its path with `.md`
  added (`/components/select.md`), the home page at `/index.md`, and `/llms.txt` lists them all. A component page's
  file holds all four tabs; `/components/select/code.md` and the other tabs have their own files too.

## Build and hosting

Pages have real paths (`/components/select`), not `#` addresses. `npm run build` writes a copy of `index.html` at the
path of every page and a `404.html`, so a static host serves each page directly, and writes the Markdown files next to
them. For a site served under a path, set `BASE_PATH`, such as `BASE_PATH=/drawingbook-demo/ npm run build`; the
GitHub Pages workflow sets it.

## Checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
```
