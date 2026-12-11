import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { defineConfig, runnerImport, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

type PageMarkdown = typeof import('./src/site/pageMarkdown')

const PAGE_MARKDOWN = resolve(import.meta.dirname, 'src/site/pageMarkdown.ts')

/**
 * The Markdown version of every page (src/site/pageMarkdown.ts), at the page's address with .md added, and /llms.txt.
 * The dev server answers them from the sources. The build writes them into the output, with a copy of index.html at
 * the address of every page, so a static host such as GitHub Pages serves each page directly; 404.html is the same
 * copy for any other address.
 */
function pageFiles(): Plugin {
  let config: ResolvedConfig
  const type = (path: string) => (path.endsWith('.txt') ? 'text/plain; charset=utf-8' : 'text/markdown; charset=utf-8')
  return {
    name: 'drawingbook-page-files',
    configResolved(c) {
      config = c
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname.startsWith(config.base) ? `/${url.pathname.slice(config.base.length)}` : url.pathname
        if (!path.endsWith('.md') && path !== '/llms.txt') return next()
        try {
          const { markdownFiles } = (await server.ssrLoadModule(PAGE_MARKDOWN)) as PageMarkdown
          const text = markdownFiles().get(path)
          if (text === undefined) return next()
          res.setHeader('Content-Type', type(path))
          res.end(text)
        } catch (e) {
          next(e)
        }
      })
    },
    async closeBundle() {
      if (config.command !== 'build' || config.build.ssr) return
      const out = resolve(config.root, config.build.outDir)
      const { module } = await runnerImport<PageMarkdown>(PAGE_MARKDOWN, { configFile: false, root: config.root, base: config.base, logLevel: 'error' })
      const write = async (path: string, text: string) => {
        await mkdir(dirname(resolve(out, `.${path}`)), { recursive: true })
        await writeFile(resolve(out, `.${path}`), text)
      }
      for (const [path, text] of module.markdownFiles()) await write(path, text)
      const html = await readFile(resolve(out, 'index.html'), 'utf8')
      const llms = `  <link rel="help" type="text/plain" href="${config.base}llms.txt" />\n`
      const withMarkdown = (path: string) => html.replace('</head>', `  <link rel="alternate" type="text/markdown" href="${module.markdownUrl(path)}" />\n${llms}  </head>`)
      await write('/index.html', withMarkdown('/'))
      await write('/404.html', html.replace('</head>', `${llms}  </head>`))
      for (const path of module.pagePaths()) {
        await write(`${path}.html`, withMarkdown(path))
        await write(`${path}/index.html`, withMarkdown(path))
      }
    },
  }
}

// Two pages: the site (index.html) and the app shell preview it shows in frames (shell.html). @sarvika/drawingbook is
// linked from ../drawingbook-react, which has its own node_modules; dedupe keeps one copy of React and the libraries
// the components share with the site. Pages have real paths (/components/select), so the base is absolute: BASE_PATH
// sets it for a site served under a path, such as a GitHub Pages project site (/drawingbook-demo/).
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss(), pageFiles()],
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router', 'lucide-react', 'date-fns', 'cmdk', 'sonner', 'prism-react-renderer', '@tiptap/react', '@tiptap/pm', '@tiptap/starter-kit', '@ag-ui/client', '@ag-ui/core', 'rxjs'],
  },
  build: {
    rollupOptions: { input: { index: resolve(import.meta.dirname, 'index.html'), shell: resolve(import.meta.dirname, 'shell.html') } },
    chunkSizeWarningLimit: 2000,
  },
  server: { port: Number(process.env.PORT ?? 5180) },
})
