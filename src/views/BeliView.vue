<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import StokCard from '@/components/ui/StokCard.vue'
import BIcon from '@/components/ui/BIcon.vue'
import { useKatalog } from '@/composables/useKatalog'

const { stokList, loading, error, refetch } = useKatalog()

const search = ref('')
const activeStatus = ref('all')

const statuses = ['all', 'Tersedia', 'Ter-DP', 'Terjual']
const STATUS_ORDER = { Tersedia: 0, 'Ter-DP': 1, Terjual: 2 }

// ---------------------------------------------------------------------------
// Selector harga: pilihan cepat + rentang kustom (Min / Maks) di dalam satu dropdown
// ---------------------------------------------------------------------------
const hargaRanges = [
  { key: 'all', label: 'Semua Harga' },
  { key: 'lt500', label: '< Rp500rb', test: (h) => h < 500000 },
  { key: '500-1jt', label: 'Rp500rb – 1jt', test: (h) => h >= 500000 && h <= 1000000 },
  { key: '1-3jt', label: 'Rp1jt – 3jt', test: (h) => h > 1000000 && h <= 3000000 },
  { key: 'gt3jt', label: '> Rp3jt', test: (h) => h > 3000000 },
]

const hargaOpen = ref(false)
const hargaRef = ref(null)
const activeHarga = ref('all') // key pilihan cepat
const appliedMin = ref(null) // rentang kustom yang sedang dipakai
const appliedMax = ref(null)
const draftMin = ref('') // isi kolom input (masih diketik)
const draftMax = ref('')

const hasCustom = computed(() => appliedMin.value !== null || appliedMax.value !== null)

// Angka ringkas untuk label selector: 500000 -> "500rb", 1500000 -> "1,5jt"
function ringkas(n) {
  if (n >= 1000000) return `${String(+(n / 1000000).toFixed(2)).replace('.', ',')}jt`
  if (n >= 1000) return `${String(+(n / 1000).toFixed(1)).replace('.', ',')}rb`
  return String(n)
}

const hargaLabel = computed(() => {
  if (hasCustom.value) {
    const a = appliedMin.value
    const b = appliedMax.value
    if (a !== null && b !== null) return `Rp${ringkas(a)} – Rp${ringkas(b)}`
    if (a !== null) return `Min Rp${ringkas(a)}`
    return `Maks Rp${ringkas(b)}`
  }
  return hargaRanges.find((r) => r.key === activeHarga.value)?.label || 'Semua Harga'
})

// Input angka dengan pemisah ribuan (1.000.000), simpan hanya digit
function onMoneyInput(e, which) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
  const text = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''
  if (which === 'min') draftMin.value = text
  else draftMax.value = text
  e.target.value = text
}
const digitsOf = (t) => (t ? Number(String(t).replace(/\D/g, '')) : null)

const draftInvalid = computed(() => {
  const a = digitsOf(draftMin.value)
  const b = digitsOf(draftMax.value)
  return a !== null && b !== null && a > b
})

function pickHarga(key) {
  activeHarga.value = key
  appliedMin.value = null
  appliedMax.value = null
  draftMin.value = ''
  draftMax.value = ''
  hargaOpen.value = false
}
function applyCustom() {
  if (draftInvalid.value) return
  const a = digitsOf(draftMin.value)
  const b = digitsOf(draftMax.value)
  if (a === null && b === null) {
    pickHarga('all')
    return
  }
  appliedMin.value = a
  appliedMax.value = b
  activeHarga.value = 'all'
  hargaOpen.value = false
}
function toggleHarga() {
  hargaOpen.value = !hargaOpen.value
  if (hargaOpen.value) {
    draftMin.value = appliedMin.value !== null ? new Intl.NumberFormat('id-ID').format(appliedMin.value) : ''
    draftMax.value = appliedMax.value !== null ? new Intl.NumberFormat('id-ID').format(appliedMax.value) : ''
  }
}

function onDocClick(e) {
  if (hargaRef.value && !hargaRef.value.contains(e.target)) hargaOpen.value = false
}
function onEsc(e) {
  if (e.key === 'Escape') hargaOpen.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onEsc)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onEsc)
})

const filtersActive = computed(
  () => activeStatus.value !== 'all' || activeHarga.value !== 'all' || hasCustom.value || !!search.value.trim()
)
function resetAll() {
  search.value = ''
  activeStatus.value = 'all'
  pickHarga('all')
}

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim()
  const range = hargaRanges.find((r) => r.key === activeHarga.value)
  return stokList.value
    .filter((item) => {
      const h = Number(item.harga) || 0
      if (activeStatus.value !== 'all' && item.status !== activeStatus.value) return false
      if (q && !((item.kode || '').toLowerCase().includes(q) || (item.spekRingkas || '').toLowerCase().includes(q))) return false
      if (range?.test && !range.test(h)) return false
      if (appliedMin.value !== null && h < appliedMin.value) return false
      if (appliedMax.value !== null && h > appliedMax.value) return false
      return true
    })
    .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9))
})
</script>

<template>
  <div class="relative">
    <section class="relative overflow-hidden px-6 pb-6 pt-6">
      <div class="relative mx-auto max-w-6xl text-center">
        <h1 class="font-display text-3xl font-bold text-app sm:text-4xl">Katalog Akun</h1>
        <p class="mt-2 text-sm text-app-muted">Semua akun sudah dicek admin — data polos, no minus, siap bind.</p>
      </div>
    </section>

    <section class="relative px-4 pb-20 sm:px-6">
      <div class="mx-auto max-w-6xl">
        <!-- Pencarian + selector harga -->
        <div class="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row">
          <label class="relative block flex-1">
            <BIcon name="search" :size="15" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-app-muted" />
            <input
              v-model="search"
              type="text"
              placeholder="Cari kode akun atau spek..."
              class="w-full rounded-2xl border border-app bg-surface py-3 pl-10 pr-4 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
              style="--tw-ring-color: var(--color-violet-medium)"
            />
          </label>

          <div ref="hargaRef" class="relative w-full sm:w-56">
            <button
              type="button"
              class="flex w-full items-center justify-between gap-2 rounded-2xl border bg-surface px-4 py-3 text-left text-sm text-app transition"
              :class="hasCustom || activeHarga !== 'all' ? 'border-[var(--accent)]' : 'border-app'"
              :aria-expanded="hargaOpen"
              aria-haspopup="true"
              @click.stop="toggleHarga"
            >
              <span class="truncate" :class="hasCustom ? 'font-semibold' : ''">{{ hargaLabel }}</span>
              <BIcon name="chevron-down" :size="13" class="text-app-muted transition-transform duration-200" :class="hargaOpen ? 'rotate-180' : ''" />
            </button>

            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 -translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <div
                v-if="hargaOpen"
                class="absolute right-0 z-30 mt-2 w-full min-w-[17rem] overflow-hidden rounded-2xl border border-app bg-pop p-1.5 shadow-2xl sm:w-72"
                @click.stop
              >
                <button
                  v-for="r in hargaRanges"
                  :key="r.key"
                  type="button"
                  class="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm"
                  :class="activeHarga === r.key && !hasCustom ? 'bg-surface-2 font-semibold text-app' : 'text-app-muted hover:bg-surface-2'"
                  @click="pickHarga(r.key)"
                >
                  {{ r.label }}
                  <BIcon v-if="activeHarga === r.key && !hasCustom" name="check-lg" :size="14" class="text-[var(--accent)]" />
                </button>

                <!-- Rentang kustom -->
                <div class="mt-1.5 border-t border-app px-2.5 pb-2 pt-3">
                  <div class="mb-2 text-xs font-medium text-app-muted">Rentang kustom</div>
                  <div class="flex items-center gap-2">
                    <label class="min-w-0 flex-1">
                      <span class="sr-only">Harga minimum</span>
                      <input
                        :value="draftMin"
                        inputmode="numeric"
                        placeholder="Min"
                        class="w-full rounded-xl border border-app bg-app-soft px-3 py-2 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
                        style="--tw-ring-color: var(--color-violet-medium)"
                        @input="onMoneyInput($event, 'min')"
                        @keydown.enter.prevent="applyCustom"
                      />
                    </label>
                    <span class="text-app-muted">–</span>
                    <label class="min-w-0 flex-1">
                      <span class="sr-only">Harga maksimum</span>
                      <input
                        :value="draftMax"
                        inputmode="numeric"
                        placeholder="Maks"
                        class="w-full rounded-xl border border-app bg-app-soft px-3 py-2 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
                        style="--tw-ring-color: var(--color-violet-medium)"
                        @input="onMoneyInput($event, 'max')"
                        @keydown.enter.prevent="applyCustom"
                      />
                    </label>
                  </div>
                  <p v-if="draftInvalid" class="mt-2 text-xs text-red-500">Harga minimum tidak boleh lebih besar dari maksimum.</p>
                  <div class="mt-3 flex gap-2">
                    <button type="button" class="btn-ghost btn-sm flex-1" @click="pickHarga('all')">Reset</button>
                    <button type="button" class="btn-brand btn-sm flex-1 disabled:opacity-50" :disabled="draftInvalid" @click="applyCustom">
                      Terapkan
                    </button>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Status -->
        <div class="mt-5 flex flex-wrap justify-center gap-2">
          <button
            v-for="status in statuses"
            :key="status"
            type="button"
            class="filter-chip px-4 py-2.5 text-xs font-semibold sm:px-5 sm:text-sm"
            :class="activeStatus === status ? 'filter-chip-active' : 'filter-chip-idle'"
            @click="activeStatus = status"
          >
            {{ status === 'all' ? 'Semua' : status }}
          </button>
        </div>

        <div v-if="!loading && !error" class="mt-6 flex items-center justify-between text-xs text-app-muted">
          <span>{{ filtered.length }} akun{{ filtersActive ? ' cocok dengan filter' : '' }}</span>
          <button v-if="filtersActive" type="button" class="inline-flex items-center gap-1 font-medium text-[var(--accent)]" @click="resetAll">
            <BIcon name="x-circle" :size="13" /> Hapus filter
          </button>
        </div>

        <div v-if="loading" class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          <div v-for="i in 8" :key="i" class="aspect-[4/6] animate-pulse rounded-2xl bg-surface-2" />
        </div>
        <div v-else-if="error" class="mt-12 text-center">
          <p class="text-sm text-app-muted">Katalog gagal dimuat.</p>
          <button type="button" class="btn-ghost mt-4 px-5 py-2.5 text-sm" @click="refetch">Muat ulang</button>
        </div>
        <div v-else-if="!filtered.length" class="mt-12 text-center text-sm text-app-muted">
          Tidak ada akun yang cocok dengan filter.
        </div>
        <div v-else class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          <StokCard v-for="item in filtered" :key="item.id || item.kode" :item="item" />
        </div>
      </div>
    </section>
  </div>
</template>
