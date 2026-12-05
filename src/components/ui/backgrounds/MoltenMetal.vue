<script setup>
/**
 * MoltenMetal — gradient blur bergerak, background halaman non-Home.
 */
import { useTheme } from '@/composables/useTheme'

const { theme } = useTheme()
</script>

<template>
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <div
      class="molten-layer"
      :style="{
        background: theme === 'dark'
          ? 'radial-gradient(circle at 20% 15%, rgba(109,40,217,0.40), transparent 42%), radial-gradient(circle at 85% 25%, rgba(167,139,250,0.28), transparent 48%), radial-gradient(circle at 50% 90%, rgba(24,24,27,0.85), transparent 55%)'
          : 'radial-gradient(circle at 20% 15%, rgba(233,213,255,0.7), transparent 42%), radial-gradient(circle at 85% 25%, rgba(167,139,250,0.3), transparent 48%), radial-gradient(circle at 50% 90%, rgba(255,255,255,0.9), transparent 55%)'
      }"
    />
  </div>
</template>

<style scoped>
.molten-layer {
  position: absolute;
  inset: -25%;
  filter: blur(64px);
  animation: molten-drift 18s ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes molten-drift {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(4%, -3%) scale(1.06); }
  100% { transform: translate(-3%, 4%) scale(1.02); }
}
@media (prefers-reduced-motion: reduce) {
  .molten-layer { animation: none; }
}
</style>
