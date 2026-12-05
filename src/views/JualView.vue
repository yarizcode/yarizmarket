<script setup>
import FoldText from '@/components/vuebits/FoldText.vue'
import { useSettings, waLink } from '@/composables/useSettings'

const { settings } = useSettings()

const steps = [
  { title: 'Kirim data akun', desc: 'Screenshot rank, hero, skin, dan bind (email/FB) ke admin lewat WhatsApp.' },
  { title: 'Admin cek & tawar harga', desc: 'Admin nilai akun berdasarkan rank, kelengkapan skin, dan histori win rate.' },
  { title: 'Deal & transfer', desc: 'Setelah harga cocok, akun dipindah dan pembayaran masuk ke rekeningmu.' },
]

const requirements = [
  'Akun tidak dalam sanksi / banned / minus rank.',
  'Bisa diganti bind (email / FB / Moonton ID).',
  'Screenshot profil + history rank terbaru wajib.',
  'Tidak sedang dipakai party / rank push aktif.',
  'Harga final mengikuti penilaian admin (bukan harga pasar spekulatif).',
]
</script>

<template>
  <div class="relative">
    <section class="relative overflow-hidden px-6 pb-16 pt-6">
      <div class="relative mx-auto max-w-3xl text-center">
        <h1 class="font-display text-3xl font-bold text-app sm:text-4xl">
          <FoldText text="Titip Jual Akun ML Kamu" hinge="top" color="currentColor" :font-size="'clamp(2.25rem, 7vw, 3.75rem)'" :font-weight="700" />
        </h1>
        <p class="mt-4 text-sm text-app-muted sm:text-base">
          Gak perlu ribet nunggu pembeli sendiri. Kirim data akunmu, admin bantu nilai harga wajar dan proses transaksinya aman.
        </p>
      </div>

      <div class="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3">
        <div
          v-for="(step, i) in steps"
          :key="step.title"
          v-scroll-reveal="{ delay: i * 100 }"
          class="rounded-2xl border border-app bg-surface p-6 shadow-sm"
        >
          <div class="flex h-9 w-9 items-center justify-center rounded-xl font-display text-sm font-bold text-white" style="background: var(--brand-fill)">
            {{ i + 1 }}
          </div>
          <div class="mt-4 font-display text-base font-semibold text-app">{{ step.title }}</div>
          <p class="mt-2 text-sm text-app-muted">{{ step.desc }}</p>
        </div>
      </div>

      <!-- Persyaratan -->
      <div class="mx-auto mt-10 max-w-2xl rounded-2xl border border-app bg-surface p-6" v-scroll-reveal>
        <div class="font-display text-lg font-semibold text-app">Persyaratan akun diterima</div>
        <ul class="mt-4 space-y-2.5">
          <li v-for="r in requirements" :key="r" class="flex gap-2 text-sm text-app-muted">
            <span class="mt-0.5 text-[var(--accent)]">✓</span>
            <span>{{ r }}</span>
          </li>
        </ul>
      </div>

      <div
        class="mx-auto mt-10 max-w-xl rounded-3xl border border-app bg-surface p-8 text-center shadow-lg"
        style="box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 25%, transparent), 0 20px 50px rgba(0,0,0,0.25)"
        v-scroll-reveal
      >
        <div class="font-display text-xl font-semibold text-app">Siap jual akunmu?</div>
        <p class="mt-2 text-sm text-app-muted">
          Klik tombol di bawah, langsung terhubung ke WhatsApp admin — gratis, tanpa komitmen.
        </p>
        <a
          :href="waLink(settings.wa_number, 'Halo admin YARIZ.ID, aku mau jual akun ML.')"
          target="_blank"
          rel="noopener"
          class="mt-6 inline-flex items-center gap-2 px-7 py-3.5 text-sm btn-brand"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2z" />
          </svg>
          Chat Admin di WhatsApp
        </a>
      </div>
    </section>
  </div>
</template>
