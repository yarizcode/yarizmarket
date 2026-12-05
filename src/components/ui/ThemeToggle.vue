<script setup>
import { useTheme } from '@/composables/useTheme'

const { theme, toggle } = useTheme()
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="theme === 'dark'"
    aria-label="Ganti mode gelap/terang"
    class="relative h-8 w-14 shrink-0 rounded-full border border-app bg-surface-2 transition-colors duration-300"
    @click="toggle"
  >
    <span
      class="absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-app text-app shadow-sm transition-transform duration-300 ease-out"
      :class="theme === 'dark' ? 'translate-x-6' : 'translate-x-0'"
    >
      <svg v-if="theme === 'dark'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke-linecap="round"/>
      </svg>
    </span>
  </button>
</template>
