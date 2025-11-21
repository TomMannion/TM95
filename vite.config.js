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
        manualChunks: {
          // React vendor chunk - core React libraries
          'vendor-react': ['react', 'react-dom', 'react/jsx-runtime'],

          // Three.js vendor chunk - 3D graphics (only used in easter eggs and login screen)
          'vendor-three': [
            'three',
            '@react-three/fiber',
            '@react-three/drei',
            '@react-three/rapier'
          ],

          // UI vendor chunk - Windows 95 UI components (widespread use)
          'vendor-ui': [
            '@react95/core',
            '@react95/icons',
            'styled-components'
          ],

          // Utility vendor chunk - common utilities
          'vendor-utils': [
            'zustand',
            '@dnd-kit/core'
          ]
        }
      }
    },
    // Increase chunk size warning limit (we're aware of it and optimizing)
    chunkSizeWarningLimit: 600
  }
})
