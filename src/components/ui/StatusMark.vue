<script setup>
// Tanda di atas poster:
//   Terjual -> tanda silang (X) tebal merah
//   Ter-DP  -> tanda minus (garis datar) tebal kuning
//   Tersedia -> tidak ada tanda
// Garis diberi lapisan gelap di bawahnya supaya tetap terbaca di poster yang terang.
defineProps({
  status: { type: String, default: 'Tersedia' },
})
</script>

<template>
  <div
    v-if="status === 'Terjual' || status === 'Ter-DP'"
    class="pointer-events-none absolute inset-0 grid place-items-center"
    aria-hidden="true"
  >
    <svg viewBox="0 0 100 100" class="h-[62%] w-[62%] drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]" fill="none" stroke-linecap="round">
      <template v-if="status === 'Terjual'">
        <g stroke="rgba(0,0,0,0.45)" stroke-width="17">
          <line x1="16" y1="16" x2="84" y2="84" />
          <line x1="84" y1="16" x2="16" y2="84" />
        </g>
        <g stroke="#ef4444" stroke-width="11">
          <line x1="16" y1="16" x2="84" y2="84" />
          <line x1="84" y1="16" x2="16" y2="84" />
        </g>
      </template>
      <template v-else>
        <line x1="14" y1="50" x2="86" y2="50" stroke="rgba(0,0,0,0.45)" stroke-width="17" />
        <line x1="14" y1="50" x2="86" y2="50" stroke="#f59e0b" stroke-width="11" />
      </template>
    </svg>
  </div>
</template>
