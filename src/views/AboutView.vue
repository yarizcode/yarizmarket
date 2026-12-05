<script setup>
import RotatingText from '@/components/vuebits/RotatingText.vue'
import CountUp from '@/components/vuebits/CountUp.vue'
import { useStats } from '@/composables/useStats'
import { useSettings, waLink } from '@/composables/useSettings'

const { stats, error: statsError } = useStats()
const { settings } = useSettings()

const values = ['Terpercaya', 'Aman', 'Cepat', 'Berkualitas']

const paragraphs = [
  'YARIZ.ID hadir untuk komunitas gamer Mobile Legends yang butuh jual beli akun yang cepat dan bisa dipercaya. Harga tertera di katalog dan setiap transaksi dikawal admin.',
  'Setiap akun yang masuk katalog sudah melalui pengecekan admin sebelum ditampilkan ke calon pembeli. Pakai rekber, dan dana baru diteruskan ke penjual setelah pembeli selesai mengecek akun.',
]

const pillars = [
  { title: 'Cek Admin', desc: 'Setiap akun dicek kelengkapan & status sebelum masuk katalog.' },
  { title: 'Rekber', desc: 'Dana ditahan sampai pembeli selesai verifikasi akun.' },
  { title: 'Support', desc: 'Admin siap bantu via WhatsApp setiap hari 09.00–23.00 WIB.' },
]

const statCards = [
  { key: 'total', label: 'Total Stok', color: 'var(--accent)' },
  { key: 'tersedia', label: 'Tersedia', color: '#16a34a' },
  { key: 'terDp', label: 'Ter-DP', color: '#eab308' },
  { key: 'terjual', label: 'Terjual', color: '#dc2626' },
]
</script>

<template>
  <div class="relative">
    <section class="relative overflow-hidden px-6 pb-16 pt-6">
      <div class="relative mx-auto max-w-3xl text-center">
        <h1 class="font-display text-3xl font-bold text-app sm:text-4xl">Tentang YARIZ.ID</h1>
        <p class="mt-4 flex flex-wrap items-center justify-center gap-2 font-display text-xl font-semibold text-app sm:text-2xl">
          <span>100%</span>
          <span class="inline-flex rounded-lg px-2 py-0.5" style="background: color-mix(in srgb, #a78bfa 35%, transparent); color: #fff">
            <RotatingText
              :texts="values"
              :stagger-from="'last'"
              :stagger-duration="0.025"
              split-level-class-name="overflow-hidden pb-0.5"
              :rotation-interval="2000"
              main-class-name="inline-flex font-semibold"
            />
          </span>
        </p>
      </div>

      <div class="mx-auto mt-10 max-w-2xl space-y-4 text-sm leading-relaxed text-app-muted" v-scroll-reveal>
        <p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p>
      </div>

      <div class="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
        <div
          v-for="(p, i) in pillars"
          :key="p.title"
          v-scroll-reveal="{ delay: i * 80 }"
          class="rounded-2xl border border-app bg-surface p-5 text-center shadow-sm"
        >
          <div class="font-display text-base font-semibold text-app">{{ p.title }}</div>
          <p class="mt-2 text-sm text-app-muted">{{ p.desc }}</p>
        </div>
      </div>

      <div class="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4" v-scroll-reveal>
        <div
          v-for="s in statCards"
          :key="s.key"
          class="rounded-2xl border border-app bg-surface px-3 py-4 text-center"
        >
          <div class="font-display text-2xl font-bold" :style="{ color: s.color }">
            <span v-if="statsError">–</span>
            <CountUp v-else :to="stats[s.key] ?? 0" :duration="1.3" />
          </div>
          <div class="mt-1 text-xs text-app-muted">{{ s.label }}</div>
        </div>
      </div>

      <div class="mx-auto mt-12 max-w-md rounded-3xl border border-app bg-surface p-8 text-center shadow-lg" v-scroll-reveal>
        <div class="font-display text-lg font-semibold text-app">Kontak Kami</div>
        <p class="mt-2 text-sm text-app-muted">WhatsApp Admin — setiap hari, 09.00–23.00 WIB</p>
        <a
          :href="waLink(settings.wa_number, 'Halo admin YARIZ.ID')"
          target="_blank"
          rel="noopener"
          class="mt-5 inline-flex px-7 py-3 text-sm btn-brand"
        >
          Chat Sekarang
        </a>
      </div>
    </section>
  </div>
</template>
