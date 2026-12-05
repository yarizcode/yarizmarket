<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useKatalog } from '@/composables/useKatalog'
import { useSettings, waLink } from '@/composables/useSettings'
import BIcon from '@/components/ui/BIcon.vue'
import StatusMark from '@/components/ui/StatusMark.vue'
import ImageLightbox from '@/components/ui/ImageLightbox.vue'

const route = useRoute()
const { stokList, loading } = useKatalog()
const { settings } = useSettings()

const item = computed(() => stokList.value.find((s) => s.kode === route.params.kode))

// Foto spek pendukung: terpisah dari poster, hanya tampil di halaman detail.
// Data lama sempat otomatis mengisi screenshots dengan poster-nya sendiri — itu diabaikan.
const spekFotos = computed(() => {
  if (!item.value) return []
  return (item.value.screenshots || []).filter((u) => u && u !== item.value.poster)
})

// Semua gambar untuk lightbox: poster dulu, lalu foto spek
const lightboxImages = computed(() => {
  if (!item.value) return []
  return [
    { src: item.value.poster, caption: `Poster ${item.value.kode}` },
    ...spekFotos.value.map((src, i) => ({ src, caption: `Foto spek ${i + 1}` })),
  ]
})
const lightboxIndex = ref(null)

const posterLoaded = ref(false)
watch(
  () => item.value?.poster,
  () => (posterLoaded.value = false)
)

const STATUS = {
  Tersedia: { color: '#22c55e', note: '' },
  'Ter-DP': { color: '#f59e0b', note: 'Akun ini sudah di-DP. Tanyakan ke admin kalau masih ingin mengambil alih antrean.' },
  Terjual: { color: '#ef4444', note: 'Akun ini sudah terjual.' },
}
const st = computed(() => STATUS[item.value?.status] || STATUS.Tersedia)
const isSold = computed(() => item.value?.status === 'Terjual')

function formatHarga(n) {
  return new Intl.NumberFormat('id-ID').format(n)
}

// Baris "Rank: Mythic Glory" ditata sebagai label–nilai; baris lain tampil sebagai paragraf.
const detailRows = computed(() => {
  const text = item.value?.spekLengkap || ''
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^([^:]{1,32}?)\s*:\s*(.+)$/)
      return m ? { label: m[1], value: m[2] } : { text: line }
    })
})
</script>

<template>
  <div class="relative">
    <section class="px-4 pb-20 pt-4 sm:px-6">
      <!-- Loading -->
      <div v-if="loading" class="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,25rem)_1fr]">
        <div class="aspect-[4/5] animate-pulse rounded-2xl bg-surface-2" />
        <div class="space-y-4">
          <div class="h-8 w-1/3 animate-pulse rounded-lg bg-surface-2" />
          <div class="h-24 animate-pulse rounded-2xl bg-surface-2" />
          <div class="h-40 animate-pulse rounded-2xl bg-surface-2" />
        </div>
      </div>

      <!-- Tidak ditemukan -->
      <div v-else-if="!item" class="mx-auto max-w-md pt-12 text-center">
        <div class="font-display text-2xl font-bold text-app">Akun Tidak Ditemukan</div>
        <p class="mt-2 text-sm text-app-muted">Kode akun ini mungkin sudah dihapus atau salah ketik.</p>
        <RouterLink to="/beli" class="btn-brand mt-6 gap-2 px-6 py-3 text-sm">
          <BIcon name="box-arrow-in-left" :size="16" />
          Kembali ke katalog
        </RouterLink>
      </div>

      <div v-else class="mx-auto max-w-6xl">
        <RouterLink
          to="/beli"
          class="glass-chip group inline-flex items-center gap-2 rounded-full border border-app bg-surface py-1.5 pl-2 pr-4 text-sm font-medium text-app transition hover:bg-surface-2"
        >
          <span class="grid h-7 w-7 place-items-center rounded-full bg-surface-2 text-[var(--accent)] transition-transform duration-200 group-hover:-translate-x-0.5">
            <BIcon name="box-arrow-in-left" :size="15" />
          </span>
          Katalog
        </RouterLink>

        <div class="mt-5 grid gap-6 lg:grid-cols-[minmax(0,25rem)_1fr] lg:gap-10">
          <!-- Kolom poster: tampil utuh sesuai rasio aslinya, tidak dipotong -->
          <div class="lg:sticky lg:top-28 lg:self-start">
            <button
              type="button"
              class="group relative block w-full overflow-hidden rounded-2xl border border-app bg-surface-2 text-left shadow-lg"
              :class="posterLoaded ? '' : 'aspect-[4/5]'"
              aria-label="Perbesar poster"
              @click="lightboxIndex = 0"
            >
              <img
                :src="item.poster"
                :alt="`Poster akun ${item.kode}`"
                class="block h-auto w-full transition duration-500"
                :class="[posterLoaded ? 'opacity-100' : 'opacity-0', isSold ? 'grayscale brightness-[0.62]' : item.status === 'Ter-DP' ? 'brightness-[0.8] saturate-[0.85]' : '']"
                @load="posterLoaded = true"
              />
              <StatusMark :status="item.status" />
              <span class="glass absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
                <BIcon name="zoom-in" :size="14" /> Perbesar
              </span>
            </button>
          </div>

          <!-- Kolom info -->
          <div class="min-w-0">
            <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
              <div class="min-w-0">
                <span class="inline-flex items-center gap-1.5 rounded-full border border-app bg-surface px-3 py-1 text-xs font-semibold text-app">
                  <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: st.color }" />
                  {{ item.status }}
                </span>
                <h1 class="mt-3 break-words font-display text-3xl font-bold text-app sm:text-4xl">{{ item.kode }}</h1>
              </div>
              <div class="font-display text-3xl font-bold sm:text-4xl" :style="{ color: isSold ? 'var(--text-muted)' : 'var(--accent)' }">
                Rp{{ formatHarga(item.harga) }}
              </div>
            </div>

            <p v-if="st.note" class="mt-4 rounded-xl border border-app bg-surface px-4 py-3 text-sm text-app-muted" :style="{ borderLeft: `3px solid ${st.color}` }">
              {{ st.note }}
            </p>

            <p class="mt-5 text-base leading-relaxed text-app">{{ item.spekRingkas }}</p>

            <div class="mt-6 overflow-hidden rounded-2xl border border-app bg-surface">
              <div class="border-b border-app px-5 py-3 font-display text-sm font-semibold text-app">Detail akun</div>
              <dl class="divide-y divide-[var(--border)]">
                <template v-for="(row, i) in detailRows" :key="i">
                  <div v-if="row.label" class="grid grid-cols-[7.5rem_1fr] gap-3 px-5 py-3 text-sm sm:grid-cols-[9rem_1fr]">
                    <dt class="text-app-muted">{{ row.label }}</dt>
                    <dd class="min-w-0 break-words font-medium text-app">{{ row.value }}</dd>
                  </div>
                  <div v-else class="px-5 py-3 text-sm text-app-muted">{{ row.text }}</div>
                </template>
                <div class="grid grid-cols-[7.5rem_1fr] gap-3 px-5 py-3 text-sm sm:grid-cols-[9rem_1fr]">
                  <dt class="text-app-muted">Data awal / bind</dt>
                  <dd class="min-w-0 break-words font-medium text-app">{{ item.dataAwal }}</dd>
                </div>
              </dl>
            </div>

            <!-- CTA -->
            <div class="mt-6 rounded-2xl border border-app bg-surface p-5">
              <template v-if="!isSold">
                <div class="font-display text-base font-semibold text-app">Tertarik dengan akun ini?</div>
                <p class="mt-1 text-sm text-app-muted">Chat admin untuk proses lebih lanjut. Disarankan pakai Rekber.</p>
                <div class="mt-4 flex flex-col gap-2 sm:flex-row">
                  <a
                    :href="waLink(settings.wa_number, `Halo admin, saya tertarik dengan akun ${item.kode} seharga Rp${formatHarga(item.harga)}`)"
                    target="_blank"
                    rel="noopener"
                    class="btn-brand gap-2 px-6 py-3 text-sm"
                  >
                    <BIcon name="whatsapp" :size="16" /> Chat Admin
                  </a>
                  <RouterLink to="/rekber" class="btn-ghost gap-2 px-6 py-3 text-sm">
                    <BIcon name="shield-lock" :size="15" /> Pakai Rekber
                  </RouterLink>
                </div>
              </template>
              <template v-else>
                <div class="font-display text-base font-semibold text-app">Cari akun lain?</div>
                <p class="mt-1 text-sm text-app-muted">Masih banyak stok tersedia di katalog.</p>
                <RouterLink to="/beli" class="btn-brand mt-4 gap-2 px-6 py-3 text-sm">
                  <BIcon name="grid-3x3-gap" :size="15" /> Lihat katalog
                </RouterLink>
              </template>
            </div>
          </div>
        </div>

        <!-- Foto spek pendukung: hanya ada di halaman ini -->
        <div v-if="spekFotos.length" class="mt-12">
          <div class="flex items-end justify-between gap-3">
            <div>
              <h2 class="font-display text-xl font-semibold text-app sm:text-2xl">Foto spek pendukung</h2>
              <p class="mt-1 text-sm text-app-muted">Tangkapan layar asli dari akun — ketuk untuk memperbesar.</p>
            </div>
            <span class="shrink-0 text-xs text-app-muted">{{ spekFotos.length }} foto</span>
          </div>
          <div class="mt-4 columns-2 gap-3 sm:columns-3 lg:columns-4">
            <button
              v-for="(src, i) in spekFotos"
              :key="src + i"
              type="button"
              class="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl border border-app bg-surface-2"
              :aria-label="`Perbesar foto spek ${i + 1}`"
              @click="lightboxIndex = i + 1"
            >
              <img :src="src" :alt="`Foto spek ${i + 1} akun ${item.kode}`" loading="lazy" class="block h-auto w-full transition duration-500 group-hover:scale-[1.03]" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <ImageLightbox v-model="lightboxIndex" :images="lightboxImages" />
  </div>
</template>
