<script setup>
/**
 * InfiniteSpiral — grid item tersusun spiral yang berotasi lambat & infinite,
 * dipakai untuk section "Stok Terbaru" di Home. Terinspirasi
 * vue-bits.dev/components/infinite-spiral.
 * Implementasi: cincin melingkar berotasi kontinu, tiap card sedikit
 * counter-rotate supaya poster tetap terbaca (tidak ikut miring).
 */
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  items: { type: Array, required: true },
})

const positioned = computed(() =>
  props.items.map((item, i) => {
    const angle = (360 / props.items.length) * i
    return { ...item, angle }
  })
)
</script>

<template>
  <div class="spiral-wrap">
    <div class="spiral-ring">
      <RouterLink
        v-for="entry in positioned"
        :key="entry.id"
        :to="`/beli?kode=${entry.kode}`"
        class="spiral-item"
        :style="{ '--angle': entry.angle + 'deg' }"
      >
        <div class="spiral-card">
          <img :src="entry.poster" :alt="entry.kode" loading="lazy" />
          <span class="spiral-label">{{ entry.kode }}</span>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.spiral-wrap {
  position: relative;
  height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spiral-ring {
  position: relative;
  width: 340px;
  height: 340px;
  animation: spin 40s linear infinite;
}

.spiral-item {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 110px;
  height: 140px;
  margin: -70px 0 0 -55px;
  transform: rotate(var(--angle)) translateX(170px) rotate(calc(-1 * var(--angle)));
  animation: counter-spin 40s linear infinite;
}

.spiral-card {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.spiral-card:hover {
  transform: scale(1.08);
}

.spiral-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.spiral-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 4px 6px;
  font-size: 10px;
  font-weight: 600;
  color: white;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes counter-spin {
  from { transform: rotate(var(--angle)) translateX(170px) rotate(calc(-1 * var(--angle))); }
  to { transform: rotate(calc(var(--angle) + 360deg)) translateX(170px) rotate(calc(-1 * var(--angle) - 360deg)); }
}

@media (max-width: 767px) {
  .spiral-ring { width: 260px; height: 260px; animation-duration: 30s; }
  .spiral-item { width: 80px; height: 104px; margin: -52px 0 0 -40px; transform: rotate(var(--angle)) translateX(120px) rotate(calc(-1 * var(--angle))); animation-duration: 30s; }
  .spiral-wrap { height: 320px; }
}

@media (prefers-reduced-motion: reduce) {
  .spiral-ring, .spiral-item { animation: none; }
}
</style>
