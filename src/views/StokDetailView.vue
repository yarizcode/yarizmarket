<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useKatalog } from '@/composables/useKatalog'
import { useSettings, waLink } from '@/composables/useSettings'

const route = useRoute()
const { stokList, loading } = useKatalog()
const { settings } = useSettings()

const item = computed(() => stokList.value.find((s) => s.kode === route.params.kode))
const activeImage = ref(0)
const lightboxOpen = ref(false)
const zoomed = ref(false)

const gallery = computed(() => {
  if (!item.value) return []
  const shots = item.value.screenshots?.length ? item.value.screenshots : [item.value.poster]
  return shots
})

const statusColor = { Tersedia: '#16a34a', 'Ter-DP': '#eab308', Terjual: '#dc2626' }

function formatHarga(n) {
  return new Intl.NumberFormat('id-ID').format(n)
}

function openLightbox(i) {
  activeImage.value = i
  lightboxOpen.value = true
  zoomed.value = false
}

function closeLightbox() {
  lightboxOpen.value = false
  zoomed.value = false
}

function toggleZoom() {
  zoomed.value = !zoomed.value
}

function onKey(e) {
  if (!lightboxOpen.value) return
  if (e.key === 'Escape') closeLightbox()
  if (e.key === 'ArrowLeft') activeImage.value = (activeImage.value - 1 + gallery.value.length) % gallery.value.length
  if (e.key === 'ArrowRight') activeImage.value = (activeImage.value + 1) % gallery.value.length
  if (e.key === 'f' || e.key === 'F') {
    const el = document.documentElement
    if (!document.fullscreenElement) el.requestFullscreen?.()
    else document.exitFullscreen?.()
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="relative">
    <section class="relative overflow-hidden px-6 pb-16 pt-6">
      <div v-if="loading" class="mx-auto max-w-3xl">
        <div class="aspect-[16/10] animate-pulse rounded-2xl bg-surface-2" />
      </div>

      <div v-else-if="!item" class="mx-auto max-w-md pt-12 text-center">
        <div class="font-display text-2xl font-bold text-app">Akun Tidak Ditemukan</div>
        <p class="mt-2 text-sm text-app-muted">Kode akun ini mungkin sudah dihapus atau salah ketik.</p>
        <RouterLink to="/beli" class="mt-6 inline-block px-6 py-3 text-sm font-semibold btn-brand">
          Kembali ke Katalog
        </RouterLink>
      </div>

      <div v-else class="relative mx-auto max-w-3xl">
        <RouterLink to="/beli" class="inline-flex items-center gap-1 text-sm text-app-muted hover:text-app">
          ← Kembali ke Katalog
        </RouterLink>

        <!-- Galeri utama: klik untuk lightbox / zoom -->
        <div class="mt-4 overflow-hidden rounded-2xl border border-app bg-surface-2">
          <button type="button" class="group relative block w-full" @click="openLightbox(activeImage)">
            <img :src="gallery[activeImage]" :alt="item.kode" class="aspect-[16/10] w-full object-cover transition group-hover:scale-[1.02]" />
            <span class="absolute bottom-3 right-3 rounded-full bg-black/50 px-3 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
              Klik untuk perbesar
            </span>
          </button>
        </div>
        <div v-if="gallery.length > 1" class="mt-2 flex gap-2 overflow-x-auto pb-1">
          <button
            v-for="(img, i) in gallery"
            :key="i"
            type="button"
            class="h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors"
            :class="i === activeImage ? 'border-[var(--accent)]' : 'border-transparent opacity-70'"
            @click="activeImage = i"
          >
            <img :src="img" class="h-full w-full object-cover" />
          </button>
        </div>

        <div class="mt-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <span
              class="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white"
              :style="{ backgroundColor: statusColor[item.status] }"
            >
              {{ item.status }}
            </span>
            <h1 class="mt-2 font-display text-2xl font-bold text-app">{{ item.kode }}</h1>
          </div>
          <div class="font-display text-2xl font-bold" style="color: var(--accent);">
            Rp{{ formatHarga(item.harga) }}
          </div>
        </div>

        <div class="mt-4 rounded-xl border border-app bg-surface p-4">
          <div class="text-sm font-medium text-app-muted">Ringkasan</div>
          <p class="mt-1 text-sm text-app">{{ item.spekRingkas }}</p>
        </div>

        <div class="mt-4 rounded-xl border border-app bg-surface p-4">
          <div class="text-sm font-medium text-app-muted">Detail Lengkap</div>
          <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-app-muted">{{ item.spekLengkap }}</p>
        </div>

        <div class="mt-4 rounded-xl border border-app bg-surface p-4">
          <div class="text-sm font-medium text-app-muted">Data Awal / Bind</div>
          <p class="mt-1 text-sm text-app">{{ item.dataAwal }}</p>
        </div>

        <div class="mt-8 rounded-2xl border border-app bg-surface p-6 text-center">
          <div class="font-display text-base font-semibold text-app">Tertarik dengan akun ini?</div>
          <p class="mt-1 text-sm text-app-muted">Chat admin untuk proses lebih lanjut. Disarankan pakai Rekber.</p>
          <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <a
              :href="waLink(settings.wa_number, `Halo admin, saya tertarik dengan akun ${item.kode} seharga Rp${formatHarga(item.harga)}`)"
              target="_blank"
              rel="noopener"
              class="px-6 py-3 text-sm font-semibold btn-brand"
            >
              Chat Admin
            </a>
            <RouterLink to="/rekber" class="btn-ghost px-6 py-3 text-sm font-semibold">
              Pakai Rekber
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Lightbox: zoom + fullscreen + keyboard -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="lightboxOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4"
        @click.self="closeLightbox"
      >
        <div class="absolute right-4 top-4 flex gap-2">
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            title="Zoom"
            @click="toggleZoom"
          >
            <svg v-if="!zoomed" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3M8 11h6"/></svg>
          </button>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            title="Fullscreen (F)"
            @click="document.documentElement.requestFullscreen?.()"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </button>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            @click="closeLightbox"
          >
            ✕
          </button>
        </div>
        <img
          :src="gallery[activeImage]"
          class="max-h-[85vh] max-w-full rounded-lg object-contain transition-transform duration-200"
          :class="zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'"
          @click="toggleZoom"
        />
        <button
          v-if="gallery.length > 1"
          type="button"
          class="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white sm:left-6"
          @click.stop="activeImage = (activeImage - 1 + gallery.length) % gallery.length"
        >‹</button>
        <button
          v-if="gallery.length > 1"
          type="button"
          class="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white sm:right-6"
          @click.stop="activeImage = (activeImage + 1) % gallery.length"
        >›</button>
        <p class="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/60">
          {{ activeImage + 1 }} / {{ gallery.length }} · Esc tutup · ← → navigasi · klik zoom
        </p>
      </div>
    </Transition>
  </div>
</template>
