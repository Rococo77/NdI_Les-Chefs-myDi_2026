import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
    // Pas d'image : tout petit, on inline jusqu'à 2 Ko pour économiser des requêtes.
    assetsInlineLimit: 2048,
    // three.js (~140 Ko gzip) n'est chargé que sur /immersion : le reste du site n'en télécharge rien.
    chunkSizeWarningLimit: 600
  }
})
