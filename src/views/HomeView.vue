<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import TrueFocus from '@/components/vuebits/TrueFocus.vue'
import TextType from '@/components/vuebits/TextType.vue'
import CountUp from '@/components/vuebits/CountUp.vue'
import SocialMarquee from '@/components/ui/SocialMarquee.vue'
import StackedCarousel from '@/components/ui/StackedCarousel.vue'
import { useStats } from '@/composables/useStats'
import { useKatalog } from '@/composables/useKatalog'
import { useSettings, waLink } from '@/composables/useSettings'

const { stats, error: statsError } = useStats()
const { latest, loading: katalogLoading, error: katalogError } = useKatalog()
const { settings } = useSettings()

const STATUS_ORDER = { Tersedia: 0, 'Ter-DP': 1, Terjual: 2 }

const sortedLatest = computed(() =>
  [...latest.value].sort((a, b) => {
    const sa = STATUS_ORDER[a.status] ?? 9
    const sb = STATUS_ORDER[b.status] ?? 9
    if (sa !== sb) return sa - sb
    return new Date(b.tanggal) - new Date(a.tanggal)
  })
)

const banners = computed(() =>
  (settings.value.hero_banners || [])
    .map((b) => ({ image: b.image || b.url || '', link: b.link || b.href || '' }))
    .filter((b) => b.image)
)

const bannerIndex = ref(0)
let bannerTimer = null
function nextBanner(d = 1) {
  if (!banners.value.length) return
  bannerIndex.value = (bannerIndex.value + d + banners.value.length) % banners.value.length
}
onMounted(() => {
  bannerTimer = setInterval(() => nextBanner(1), 5000)
})
onUnmounted(() => bannerTimer && clearInterval(bannerTimer))

function openBanner(b) {
  if (b?.link) window.open(b.link, '_blank', 'noopener')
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
              class="px-7 py-3.5 text-sm btn-brand"
              style="background: #16a34a; box-shadow: 0 8px 24px rgba(22,163,74,0.35)"
            >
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

    <!-- Banner fixed wide ratio + arrows -->
    <section v-if="banners.length" class="px-6 pb-6 pt-2">
      <div class="relative mx-auto max-w-5xl">
        <div class="overflow-hidden rounded-2xl border border-app shadow-lg" style="aspect-ratio: 3.2 / 1">
          <button
            type="button"
            class="block h-full w-full"
            :class="banners[bannerIndex].link ? 'cursor-pointer' : 'cursor-default'"
            @click="openBanner(banners[bannerIndex])"
          >
            <img
              :src="banners[bannerIndex].image"
              alt="Banner"
              class="h-full w-full object-cover"
            />
          </button>
        </div>
        <template v-if="banners.length > 1">
          <button
            type="button"
            class="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur sm:left-3"
            @click.stop="nextBanner(-1)"
          >‹</button>
          <button
            type="button"
            class="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur sm:right-3"
            @click.stop="nextBanner(1)"
          >›</button>
          <div class="mt-3 flex justify-center gap-1.5">
            <button
              v-for="(_, i) in banners"
              :key="i"
              type="button"
              class="h-1.5 rounded-full transition-all"
              :class="i === bannerIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/40'"
              @click="bannerIndex = i"
            />
          </div>
        </template>
      </div>
    </section>

    <!-- Stok terbaru stacked -->
    <section class="px-6 pb-10 pt-4">
      <div class="mx-auto max-w-6xl text-center">
        <h2 class="font-display text-2xl font-semibold text-app sm:text-3xl">Stok Terbaru</h2>
        <p class="mt-1 text-sm text-app-muted">Tersedia diutamakan — geser atau biarkan auto-play</p>
      </div>
      <div v-if="sortedLatest.length" class="mt-6">
        <StackedCarousel :items="sortedLatest" :interval="2000" />
      </div>
      <p v-else-if="katalogError" class="mt-6 text-center text-sm text-app-muted">Stok gagal dimuat.</p>
      <p v-else-if="!katalogLoading" class="mt-6 text-center text-sm text-app-muted">Belum ada stok baru.</p>
      <div class="mt-6 text-center">
        <RouterLink to="/beli" class="px-6 py-3 text-sm btn-brand">Lihat semua stok →</RouterLink>
      </div>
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
