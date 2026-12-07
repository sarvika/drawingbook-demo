import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['src/test/setup.ts'],
      restoreMocks: true,
      unstubGlobals: true,
      // The linked library resolves to ../drawingbook-react, outside node_modules: matching its path makes Vitest
      // bundle it, so the dedupe of vite.config.ts gives it this project's React
      server: { deps: { inline: [/drawingbook-react/] } },
    },
  }),
)
