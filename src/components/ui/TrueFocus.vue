<script setup>
/**
 * TrueFocus — highlight bergantian per kata + bingkai fokus.
 * Ukuran mengikuti parent (h1); jarak antar kata rapat di mobile.
 */
import { ref, onMounted, onUnmounted, computed } from 'vue'

const props = defineProps({
  text: { type: String, default: '' },
  sentence: { type: String, default: '' },
  interval: { type: Number, default: 2000 },
  borderColor: { type: String, default: '#a78bfa' },
  glowColor: { type: String, default: 'rgba(167,139,250,0.6)' },
})

const content = computed(() => (props.sentence || props.text || '').trim())
const words = computed(() => content.value.split(/\s+/).filter(Boolean))
const activeIndex = ref(0)
let timer = null

onMounted(() => {
  if (words.value.length < 2) return
  timer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % words.value.length
  }, props.interval)
})
onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <span class="inline-flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0 sm:gap-x-3">
    <span
      v-for="(word, i) in words"
      :key="i"
      class="relative inline-block transition-all duration-500"
      :class="i === activeIndex ? 'opacity-100' : 'opacity-40'"
      :style="i === activeIndex ? undefined : { filter: 'blur(1.5px)' }"
    >
      {{ word }}
      <span
        v-if="i === activeIndex"
        class="pointer-events-none absolute -inset-x-1 -inset-y-0.5 rounded-md border-2 sm:-inset-x-1.5 sm:-inset-y-1"
        :style="{
          borderColor: borderColor,
          boxShadow: `0 0 12px ${glowColor}`,
        }"
      />
    </span>
  </span>
</template>
