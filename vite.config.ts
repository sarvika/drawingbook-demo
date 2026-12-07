import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Two pages: the site (index.html) and the app shell preview it shows in frames (shell.html). drawingbook-react is
// linked from ../drawingbook-react, which has its own node_modules; dedupe keeps one copy of React and the libraries
// the components share with the site. The relative base lets the build be served from any path, such as a GitHub
// Pages project site.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router', 'lucide-react', 'date-fns', 'cmdk', 'sonner', '@tiptap/react', '@tiptap/pm', '@tiptap/starter-kit'],
  },
  build: {
    rollupOptions: { input: { index: resolve(import.meta.dirname, 'index.html'), shell: resolve(import.meta.dirname, 'shell.html') } },
    chunkSizeWarningLimit: 2000,
  },
  server: { port: Number(process.env.PORT ?? 5180) },
})
