/* global __dirname */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/apps': path.resolve(__dirname, './src/apps'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/config': path.resolve(__dirname, './src/config'),
      '@/data': path.resolve(__dirname, './src/data'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/stores': path.resolve(__dirname, './src/stores'),
      '@/styles': path.resolve(__dirname, './src/styles'),
      '@/utils': path.resolve(__dirname, './src/utils')
    }
  },
  build: {
    rollupOptions: {
      output: {
        // Function-form manualChunks with explicit priority ordering.
        // Order matters: React core is matched FIRST so that react-dom /
        // scheduler can never be pulled into the (much larger) three chunk.
        // The object form previously leaked react-dom into vendor-three,
        // which forced the entry to eagerly load the whole 3.4MB 3D bundle.
        manualChunks(id) {
          // Vite's dynamic-import preload helper (__vitePreload) is imported
          // by EVERY code-split chunk. If it lands in a lazy vendor chunk it
          // drags that whole chunk into the initial load, so pin it to the
          // always-eager react chunk.
          if (id.includes('preload-helper')) return 'vendor-react'

          if (!id.includes('node_modules')) return

          // React core - kept isolated and small; loaded eagerly by the app.
          if (
            id.includes('/react-dom/') ||
            id.includes('/scheduler/') ||
            id.includes('/react/')
          ) {
            return 'vendor-react'
          }

          // Three.js + 3D ecosystem - only reached via dynamic import()
          // (login screen + easter eggs), so this chunk loads on demand.
          if (
            id.includes('/three/') ||
            id.includes('/@react-three/') ||
            id.includes('/react-reconciler/') ||
            id.includes('/its-fine/') ||
            id.includes('/simplex-noise/')
          ) {
            return 'vendor-three'
          }

          // Windows 95 UI components - widespread use.
          if (
            id.includes('/@react95/') ||
            id.includes('/styled-components/')
          ) {
            return 'vendor-ui'
          }

          // Common utilities.
          if (id.includes('/zustand/') || id.includes('/@dnd-kit/')) {
            return 'vendor-utils'
          }
        }
      }
    },
    // vendor-three (Three.js + drei + rapier WASM physics) is intentionally
    // large but is fully code-split / lazy-loaded, so it never affects the
    // initial page load. Raise the limit so the build stays clean while still
    // warning if a genuinely eager chunk regresses in size.
    chunkSizeWarningLimit: 3500
  }
})
