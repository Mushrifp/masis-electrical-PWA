import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      manifest: {
        id: '/',
        name: 'MASIS ELECTRICAL Bill Generator',
        short_name: 'Masis Bills',
        description: 'Record electrical work expenses and generate branded bills.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#242321',
        background_color: '#f6f5f2',
        icons: [
          { src: '/masis-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/masis-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/masis-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        // Include lazy image export code, every font subset, and all local image assets.
        globPatterns: ['**/*.{html,js,css,png,woff2,webmanifest}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
