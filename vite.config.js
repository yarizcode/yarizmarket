import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'path'

/**
 * Safety net: lightningcss (dipakai Tailwind v4 saat build) kadang HANYA
 * menyisakan `-webkit-backdrop-filter` dan membuang `backdrop-filter`.
 * Chrome/Brave/Edge/Firefox mengabaikan versi -webkit-, jadi blur navbar
 * (dan semua efek kaca) hilang di browser selain Safari. Plugin ini
 * menambahkan kembali versi tanpa prefix setelah CSS selesai di-build.
 */
function restoreBackdropFilter() {
  return {
    name: 'restore-backdrop-filter',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || !file.fileName.endsWith('.css')) continue
        file.source = String(file.source).replace(/\{[^{}]*\}/g, (block) => {
          if (!block.includes('-webkit-backdrop-filter:')) return block
          if (/[{;]backdrop-filter:/.test(block)) return block
          const m = block.match(/-webkit-backdrop-filter:([^;}]+)/)
          return m ? block.replace(/\}$/, `;backdrop-filter:${m[1]}}`) : block
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss(), restoreBackdropFilter()],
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
