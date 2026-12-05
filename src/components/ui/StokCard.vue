<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import StatusMark from './StatusMark.vue'

const props = defineProps({
  item: { type: Object, required: true },
})

const STATUS = {
  Tersedia: { color: '#22c55e', label: 'Tersedia' },
  'Ter-DP': { color: '#f59e0b', label: 'Ter-DP' },
  Terjual: { color: '#ef4444', label: 'Terjual' },
}

function formatHarga(n) {
  return new Intl.NumberFormat('id-ID').format(n)
}

const st = computed(() => STATUS[props.item.status] || STATUS.Tersedia)
const isSold = computed(() => props.item.status === 'Terjual')
const isDp = computed(() => props.item.status === 'Ter-DP')
</script>

<template>
  <RouterLink
    :to="`/beli/${item.kode}`"
    class="group relative block overflow-hidden rounded-2xl border border-app bg-surface transition-transform duration-300 hover:-translate-y-1"
  >
    <div class="relative aspect-[4/5] overflow-hidden bg-surface-2">
      <img
        :src="item.poster"
        :alt="`Poster akun ${item.kode}`"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        :class="isSold ? 'grayscale brightness-[0.62]' : isDp ? 'brightness-[0.8] saturate-[0.85]' : ''"
      />
      <StatusMark :status="item.status" />
      <span
        class="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white"
      >
        <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: st.color }" />
        {{ st.label }}
      </span>
    </div>
    <div class="p-3 sm:p-4">
      <div class="text-sm font-semibold text-app">{{ item.kode }}</div>
      <p class="mt-1 line-clamp-2 min-h-[2rem] text-xs leading-4 text-app-muted">{{ item.spekRingkas }}</p>
      <div
        class="mt-2 font-display text-base font-semibold sm:text-lg"
        :style="{ color: isSold ? 'var(--text-muted)' : 'var(--accent)' }"
      >
        Rp{{ formatHarga(item.harga) }}
      </div>
    </div>
  </RouterLink>
</template>
