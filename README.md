# drawingbook-demo

The Drawing Book site: every component of `drawingbook-react` with a live demo, its code, props, design tokens and the
guidance from the design docs.

The site uses `drawingbook-react` from the folder next to it (`file:../drawingbook-react`), and reads the component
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

## Checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
```
