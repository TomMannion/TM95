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

          // Rapier physics (~2MB, mostly base64-embedded WASM) is only used
          // by the login screen's falling monitors. Split it from the shared
          // three chunk so the UFO / fabric easter eggs don't download it.
          // Must be matched before the @react-three rule below.
          if (id.includes('/@react-three/rapier') || id.includes('/@dimforge/')) {
            return 'vendor-rapier'
          }

          // Three.js + 3D ecosystem - only reached via dynamic import()
          // (login screen + easter eggs), so this chunk loads on demand.
          // three-stdlib and suspend-react are pinned here EXPLICITLY: both
          // drei (this chunk) and @react-three/rapier depend on them, and if
          // they're left unassigned Rollup can place them inside
          // vendor-rapier - which makes vendor-three import from
          // vendor-rapier, creating a chunk cycle that crashes with a
          // "Cannot access 'X' before initialization" TDZ error whenever
          // vendor-three happens to be evaluated first (e.g. the UFO easter
          // egg loading before the login rain ever ran).
          if (
            id.includes('/three/') ||
            id.includes('/three-stdlib/') ||
            id.includes('/suspend-react/') ||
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
    // vendor-rapier (~2.3MB base64 WASM) and vendor-three (~0.9MB) are
    // intentionally large but fully code-split / lazy-loaded, so they never
    // affect the initial page load. Keep the limit just above the biggest
    // lazy chunk so the build stays clean while still warning if a genuinely
    // eager chunk regresses in size.
    chunkSizeWarningLimit: 2400
  }
})
