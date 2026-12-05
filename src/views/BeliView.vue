<script setup>
import { ref, computed } from 'vue'
import StokCard from '@/components/ui/StokCard.vue'
import { useKatalog } from '@/composables/useKatalog'

const { stokList, loading, error, refetch } = useKatalog()

const search = ref('')
const activeStatus = ref('all')
const activeHarga = ref('all')
const hargaOpen = ref(false)
const minHarga = ref('')
const maxHarga = ref('')

const statuses = ['all', 'Tersedia', 'Ter-DP', 'Terjual']
const STATUS_ORDER = { Tersedia: 0, 'Ter-DP': 1, Terjual: 2 }

const hargaRanges = [
  { key: 'all', label: 'Semua Harga' },
  { key: 'lt500', label: '< Rp500rb', test: (h) => h < 500000 },
  { key: '500-1jt', label: 'Rp500rb – 1jt', test: (h) => h >= 500000 && h <= 1000000 },
  { key: '1-3jt', label: 'Rp1jt – 3jt', test: (h) => h > 1000000 && h <= 3000000 },
  { key: 'gt3jt', label: '> Rp3jt', test: (h) => h > 3000000 },
]

const hargaLabel = computed(() => hargaRanges.find((r) => r.key === activeHarga.value)?.label || 'Semua Harga')
function pickHarga(key) {
  activeHarga.value = key
  hargaOpen.value = false
}

const filtered = computed(() => {
  const min = minHarga.value === '' ? null : Number(minHarga.value)
  const max = maxHarga.value === '' ? null : Number(maxHarga.value)
  return stokList.value
    .filter((item) => {
      const matchStatus = activeStatus.value === 'all' || item.status === activeStatus.value
      const q = search.value.toLowerCase().trim()
      const matchSearch =
        !q ||
        (item.kode || '').toLowerCase().includes(q) ||
        (item.spekRingkas || '').toLowerCase().includes(q)
      const rangeDef = hargaRanges.find((r) => r.key === activeHarga.value)
      const h = Number(item.harga) || 0
      const matchHarga = activeHarga.value === 'all' || !rangeDef?.test || rangeDef.test(h)
      const matchMin = min === null || Number.isNaN(min) || h >= min
      const matchMax = max === null || Number.isNaN(max) || h <= max
      return matchStatus && matchSearch && matchHarga && matchMin && matchMax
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

    <section class="relative px-6 pb-20">
      <div class="mx-auto max-w-6xl">
        <div class="mx-auto flex max-w-2xl flex-col gap-3">
          <div class="flex flex-col gap-3 sm:flex-row">
            <input
              v-model="search"
              type="text"
              placeholder="Cari kode akun atau spek..."
              class="w-full rounded-2xl border border-app bg-surface px-5 py-3 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
              style="--tw-ring-color: var(--color-violet-medium);"
            />
            <div class="relative w-full sm:w-48">
              <button
                type="button"
                class="flex w-full items-center justify-between rounded-2xl border border-app bg-surface px-4 py-3 text-left text-sm text-app"
                @click="hargaOpen = !hargaOpen"
              >
                <span>{{ hargaLabel }}</span>
                <span class="text-app-muted">▾</span>
              </button>
              <div
                v-if="hargaOpen"
                class="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-app bg-surface p-1 shadow-xl"
              >
                <button
                  v-for="r in hargaRanges"
                  :key="r.key"
                  type="button"
                  class="block w-full rounded-xl px-3 py-2.5 text-left text-sm"
                  :class="activeHarga === r.key ? 'bg-surface-2 font-semibold text-app' : 'text-app-muted hover:bg-surface-2'"
                  @click="pickHarga(r.key)"
                >
                  {{ r.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- Min / max harga -->
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              v-model="minHarga"
              type="number"
              min="0"
              placeholder="Min harga (Rp)"
              class="w-full rounded-2xl border border-app bg-surface px-4 py-2.5 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
              style="--tw-ring-color: var(--color-violet-medium);"
            />
            <span class="hidden text-app-muted sm:inline">—</span>
            <input
              v-model="maxHarga"
              type="number"
              min="0"
              placeholder="Maks harga (Rp)"
              class="w-full rounded-2xl border border-app bg-surface px-4 py-2.5 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
              style="--tw-ring-color: var(--color-violet-medium);"
            />
          </div>
        </div>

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

        <div v-if="loading" class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          <div v-for="i in 8" :key="i" class="aspect-[3/4] animate-pulse rounded-2xl bg-surface-2" />
        </div>
        <div v-else-if="error" class="mt-12 text-center">
          <p class="text-sm text-app-muted">Katalog gagal dimuat.</p>
          <button type="button" class="mt-4 px-5 py-2.5 text-sm btn-ghost" @click="refetch">Muat ulang</button>
        </div>
        <div v-else-if="!filtered.length" class="mt-12 text-center text-sm text-app-muted">
          Tidak ada akun yang cocok dengan filter.
        </div>
        <div v-else class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          <StokCard v-for="item in filtered" :key="item.id || item.kode" :item="item" />
        </div>
      </div>
    </section>
  </div>
</template>
