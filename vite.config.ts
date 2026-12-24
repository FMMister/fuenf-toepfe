import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Im Build erzwingt die CSP, dass die App keine Daten an fremde Server senden kann.
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'",
    },
    injectTo: 'head-prepend',
  }],
}

export default defineConfig({
  base: './', // laeuft dadurch auch in einem Unterordner, z. B. GitHub Pages
  plugins: [
    react(),
    csp,
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: ['apple-touch-icon.png', 'icon.svg'],
      manifest: {
        name: 'Fünf Töpfe',
        short_name: 'Fünf Töpfe',
        description: 'Einnahmen, Ausgaben und das Fünf-Töpfe-System',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f9f9f9',
        theme_color: '#f9f9f9',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
