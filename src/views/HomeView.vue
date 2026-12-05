<script setup>
import { computed } from 'vue'
import TrueFocus from '@/components/vuebits/TrueFocus.vue'
import TextType from '@/components/vuebits/TextType.vue'
import CountUp from '@/components/vuebits/CountUp.vue'
import SocialMarquee from '@/components/ui/SocialMarquee.vue'
import BannerSlider from '@/components/ui/BannerSlider.vue'
import DepthCarousel from '@/components/ui/DepthCarousel.vue'
import StatusMark from '@/components/ui/StatusMark.vue'
import BIcon from '@/components/ui/BIcon.vue'
import { useRouter } from 'vue-router'
import { useDevice } from '@/composables/useDevice'
import { useStats } from '@/composables/useStats'
import { useKatalog } from '@/composables/useKatalog'
import { useSettings, waLink } from '@/composables/useSettings'

const { stats, error: statsError } = useStats()
const { latest, loading: katalogLoading, error: katalogError } = useKatalog()
const { settings } = useSettings()

const router = useRouter()
const { isMobile } = useDevice()

// Banner slider: hanya gambar + link opsional dari Admin -> Pengaturan
const banners = computed(() =>
  (settings.value.hero_banners || [])
    .map((b) => ({ image: b.image || b.url || '', link: b.link || b.href || '' }))
    .filter((b) => b.image)
)

// Carousel Stok Terbaru: 5 stok terbaru, yang Tersedia diutamakan (lihat useKatalog)
const carouselItems = computed(() =>
  latest.value.map((s) => ({
    id: s.id,
    image: s.poster,
    alt: `Poster akun ${s.kode}`,
    kode: s.kode,
    harga: s.harga,
    status: s.status,
  }))
)
const STATUS_DOT = { Tersedia: '#22c55e', 'Ter-DP': '#f59e0b', Terjual: '#ef4444' }
function rupiah(n) {
  return new Intl.NumberFormat('id-ID').format(n)
}
function openStok(item) {
  router.push(`/beli/${item.kode}`)
}

const subtitleTexts = [
  'Marketplace Jual Beli Akun Mobile Legends di Indonesia',
  'Aman, Cepat, dan Terpercaya',
  'Tersedia Layanan Rekber',
]

const ICONS = {
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2z"/></svg>',
  group: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m5-5.13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-5 10v-2a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v2"/></svg>',
  linktree: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2.5v7.1l2.4-2.4 1.4 1.4-3.9 3.9-3.9-3.9 1.4-1.4 2.4 2.4V2.5h2.2zM7.5 12.5v2.2H4.3v2.2h3.2v2.2h2.2v-2.2h3.2v-2.2H9.7v-2.2H7.5zm7.3 0v6.6h2.2v-2.4l2.4 2.4 1.4-1.4-2.4-2.4 2.4-2.4-1.4-1.4-2.4 2.4v-1.4h-2.2z"/></svg>',
}
function iconFor(name) {
  const key = (name || '').toLowerCase()
  if (key.includes('tiktok')) return ICONS.tiktok
  if (key.includes('instagram') || key === 'ig') return ICONS.instagram
  if (key.includes('linktree') || key.includes('link')) return ICONS.linktree
  if (key.includes('grup') || key.includes('group')) return ICONS.group
  return ICONS.whatsapp
}
const socials = computed(() =>
  (settings.value.socials || []).map((s) => ({ ...s, icon: iconFor(s.name) }))
)

const statCards = computed(() => [
  { label: 'Total Stok', value: stats.value.total, color: 'var(--accent)' },
  { label: 'Tersedia', value: stats.value.tersedia, color: '#16a34a' },
  { label: 'Ter-DP', value: stats.value.terDp ?? 0, color: '#eab308' },
  { label: 'Terjual', value: stats.value.terjual, color: '#dc2626' },
])
</script>

<template>
  <div>
    <section class="relative overflow-hidden px-6 pb-8 pt-6">
      <div class="hero-scrim pointer-events-none absolute inset-0" />
      <div class="relative mx-auto max-w-6xl">
        <div class="mx-auto max-w-3xl text-center">
          <h1 class="font-display text-4xl font-bold tracking-tight text-app sm:text-5xl md:text-6xl">
            <TrueFocus
              sentence="YARIZ .ID"
              focus-style="brackets"
              easing="smooth"
              order="sequential"
              :blur-amount="4"
              :focus-scale="1.04"
              :unfocused-opacity="0.85"
              border-color="#a78bfa"
              glow-color="rgba(167,139,250,0.55)"
              :corner-size="14"
              :border-width="3"
              :animation-duration="0.5"
              :pause-between-animations="1.1"
            />
          </h1>
          <p class="mt-4 text-balance text-base text-app-muted sm:text-lg">
            <TextType :text="subtitleTexts" :loop="true" :typing-speed="48" :pause-duration="2200" />
          </p>
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <RouterLink to="/beli" class="px-7 py-3.5 text-sm btn-brand">Lihat Katalog</RouterLink>
            <RouterLink to="/jual" class="btn-ghost px-7 py-3.5 text-sm">Jual Akun</RouterLink>
            <a
              :href="waLink(settings.wa_number, 'Halo admin YARIZ.ID')"
              target="_blank"
              rel="noopener"
              class="btn-ghost gap-2 px-7 py-3.5 text-sm"
            >
              <BIcon name="whatsapp" :size="16" />
              Chat Admin
            </a>
          </div>
        </div>

        <div class="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div
            v-for="(s, i) in statCards"
            :key="s.label"
            v-scroll-reveal="{ delay: i * 80 }"
            class="rounded-2xl border border-app bg-surface px-3 py-4 text-center shadow-sm"
          >
            <div class="font-display text-2xl font-bold sm:text-3xl" :style="{ color: s.color }">
              <span v-if="statsError">–</span>
              <CountUp v-else :to="s.value" :duration="1.3" />
            </div>
            <div class="mt-1 text-[11px] font-medium text-app-muted sm:text-xs">{{ s.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Banner: geser dengan animasi, bisa di-swipe -->
    <section v-if="banners.length" class="px-3 pb-6 pt-2 sm:px-6">
      <BannerSlider :items="banners" :interval="5000" />
    </section>

    <!-- Stok terbaru: judul rata kiri, tombol lihat semua di kanan -->
    <section class="px-4 pb-10 pt-4 sm:px-6">
      <div class="mx-auto flex max-w-6xl items-end justify-between gap-4">
        <div class="min-w-0">
          <h2 class="font-display text-2xl font-semibold text-app sm:text-3xl">Stok Terbaru</h2>
          <p class="mt-1 text-sm text-app-muted">5 akun terbaru, yang tersedia tampil duluan.</p>
        </div>
        <RouterLink to="/beli" class="btn-ghost btn-sm shrink-0 gap-1">
          <span class="hidden sm:inline">Lihat semua stok</span><span class="sm:hidden">Semua</span>
          <BIcon name="arrow-right-short" :size="18" />
        </RouterLink>
      </div>

      <div v-if="carouselItems.length" class="mx-auto mt-4 h-[26rem] max-w-6xl sm:h-[28rem]">
        <DepthCarousel
          :items="carouselItems"
          :card-width="264"
          :card-height="330"
          :spread="isMobile ? 84 : 112"
          :visible-cards="isMobile ? 1 : 2"
          :blur="7"
          autoplay
          :autoplay-delay="3200"
          @select="openStok"
        >
          <template #card="{ item }">
            <StatusMark :status="item.status" />
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-4 pt-12 text-white">
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-white/85">
                <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: STATUS_DOT[item.status] }" />
                {{ item.status }}
              </div>
              <div class="mt-1 flex items-baseline justify-between gap-2">
                <span class="truncate text-sm font-semibold">{{ item.kode }}</span>
                <span class="shrink-0 font-display text-base font-semibold">Rp{{ rupiah(item.harga) }}</span>
              </div>
            </div>
          </template>
        </DepthCarousel>
      </div>
      <p v-else-if="katalogError" class="mt-8 text-center text-sm text-app-muted">Stok gagal dimuat.</p>
      <p v-else-if="!katalogLoading" class="mt-8 text-center text-sm text-app-muted">Belum ada stok baru.</p>
      <div v-else class="mx-auto mt-4 h-[26rem] max-w-6xl animate-pulse rounded-3xl bg-surface-2/60 sm:h-[28rem]" />
    </section>

    <section class="px-6 pb-16 pt-4">
      <div class="mx-auto max-w-4xl text-center">
        <h2 class="font-display text-2xl font-semibold text-app sm:text-3xl">Terhubung Sama Kami</h2>
        <p class="mt-2 text-sm text-app-muted">Follow biar gak ketinggalan info stok baru</p>
      </div>
      <div class="mx-auto mt-8 max-w-3xl">
        <SocialMarquee v-if="socials.length" :socials="socials" />
      </div>
    </section>
  </div>
</template>
