import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  publicDir: 'static-src',
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    proxy: {
      // Saat development lokal (npm run dev), request ke /api akan
      // diteruskan ke backend Flask yang jalan di localhost:5328.
      // Jalankan backend terpisah: cd api && python -m flask --app index run -p 5328
      '/api': {
        target: 'http://127.0.0.1:5328',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Output build Vue masuk ke folder public/ di root project ini,
    // yang lalu di-deploy Vercel sebagai static assets.
    outDir: 'public',
    emptyOutDir: true,
  },
})
