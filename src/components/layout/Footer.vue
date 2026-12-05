<script setup>
import BrandMark from '@/components/ui/BrandMark.vue'
const year = new Date().getFullYear()
const socials = [
  { name: 'TikTok', href: 'https://www.tiktok.com/@yariz.id', icon: '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/></svg>' },
  { name: 'Instagram', href: 'https://www.instagram.com/yariz.id', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>' },
  { name: 'Linktree', href: 'https://linktr.ee/yariz.id', icon: '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M13.5 2.5v7.1l2.4-2.4 1.4 1.4-3.9 3.9-3.9-3.9 1.4-1.4 2.4 2.4V2.5h2.2zM7.5 12.5v2.2H4.3v2.2h3.2v2.2h2.2v-2.2h3.2v-2.2H9.7v-2.2H7.5zm7.3 0v6.6h2.2v-2.4l2.4 2.4 1.4-1.4-2.4-2.4 2.4-2.4-1.4-1.4-2.4 2.4v-1.4h-2.2z"/></svg>' },
]
</script>

<template>
  <footer class="border-t border-app bg-app-soft">
    <div class="mx-auto max-w-6xl px-6 py-12">
      <div class="grid gap-8 md:grid-cols-3">
        <div>
          <div class="flex items-center gap-2 font-display text-lg font-semibold text-app">
            <BrandMark class="w-8" />
            YARIZ.ID
          </div>
          <p class="mt-3 max-w-sm text-sm text-app-muted">
            Katalog jual beli akun Mobile Legends. Transaksi dikawal admin, data akun dicek sebelum diserahkan.
          </p>
        </div>
        <div>
          <div class="text-sm font-medium text-app-muted">Kontak</div>
          <p class="mt-3 text-sm text-app">WhatsApp Admin</p>
          <p class="text-sm text-app-muted">Setiap hari, 09.00–23.00 WIB</p>
        </div>
        <div>
          <div class="text-sm font-medium text-app-muted">Sosial Media</div>
          <div class="mt-3 flex flex-wrap gap-2">
            <a
              v-for="s in socials"
              :key="s.name"
              :href="s.href"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 rounded-full border border-app bg-surface px-3 py-2 text-xs font-medium text-app transition hover:bg-surface-2"
            >
              <span v-html="s.icon" />
              {{ s.name }}
            </a>
          </div>
        </div>
      </div>
      <div class="mt-10 border-t border-app pt-6 text-center text-xs text-app-muted">
        &copy; {{ year }} YARIZ.ID — Verifikasi kembali sebelum transaksi untuk menghindari Clone.
      </div>
    </div>
  </footer>
</template>
