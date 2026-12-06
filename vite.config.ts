import { defineConfig } from 'vitest/config'
import wasm from 'vite-plugin-wasm'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: './',
  server: { port: 3000 },
  plugins: [wasm()],
  optimizeDeps: { exclude: ['@dimforge/rapier3d'] },
  build: { target: 'esnext', assetsInlineLimit: 0, chunkSizeWarningLimit: 4600, sourcemap: false },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Vitest runs tests in plain Node, which can't resolve @dimforge/rapier3d's bundler-only
    // "module" field (no "main"/"exports"); point it straight at the real entry file instead.
    alias: { '@dimforge/rapier3d': fileURLToPath(new URL('./node_modules/@dimforge/rapier3d/rapier.js', import.meta.url)) },
  },
})
