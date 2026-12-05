<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  item: { type: Object, required: true },
})

const statusStyle = {
  Tersedia: { bg: '#16a34a', label: 'Tersedia' },
  'Ter-DP': { bg: '#eab308', label: 'Ter-DP' },
  Terjual: { bg: '#dc2626', label: 'Terjual' },
}

function formatHarga(n) {
  return new Intl.NumberFormat('id-ID').format(n)
}

const isSold = computed(() => props.item.status === 'Terjual')
const isDp = computed(() => props.item.status === 'Ter-DP')
const st = computed(() => statusStyle[props.item.status] || statusStyle.Tersedia)
</script>

<template>
  <RouterLink
    :to="`/beli/${item.kode}`"
    class="group relative block overflow-hidden rounded-2xl border border-app bg-surface transition-transform duration-300 hover:-translate-y-1"
  >
    <div class="relative aspect-[3/4] overflow-hidden bg-surface-2">
      <img
        :src="item.poster"
        :alt="item.kode"
        loading="lazy"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        :class="isSold ? 'grayscale contrast-90 brightness-75' : ''"
      />
      <!-- Silang tebal untuk terjual -->
      <div v-if="isSold" class="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" class="h-3/5 w-3/5 opacity-90" fill="none" stroke="#ef4444" stroke-width="8">
          <line x1="15" y1="15" x2="85" y2="85" stroke-linecap="round" />
          <line x1="85" y1="15" x2="15" y2="85" stroke-linecap="round" />
        </svg>
      </div>
      <!-- Badge status -->
      <span
        class="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow"
        :style="{ backgroundColor: st.bg }"
      >
        {{ st.label }}
      </span>
      <!-- Penanda khusus Ter-DP -->
      <span
        v-if="isDp"
        class="absolute right-2.5 top-2.5 rounded-full bg-amber-400 px-2 py-1 text-[10px] font-bold text-black shadow"
      >
        DP
      </span>
    </div>
    <div class="p-3 sm:p-4">
      <div class="text-sm font-semibold text-app">{{ item.kode }}</div>
      <p class="mt-1 line-clamp-2 text-xs text-app-muted">{{ item.spekRingkas }}</p>
      <div class="mt-2 font-display text-base font-semibold sm:text-lg" style="color: var(--accent)">
        Rp{{ formatHarga(item.harga) }}
      </div>
    </div>
  </RouterLink>
</template>
