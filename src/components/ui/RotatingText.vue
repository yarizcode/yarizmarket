<script setup>
/**
 * RotatingText — kata berganti dengan animasi slide vertikal.
 * Terinspirasi vue-bits.dev/text-animations/rotating-text.
 */
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  texts: { type: Array, required: true },
  interval: { type: Number, default: 2200 },
})

const index = ref(0)
let timer = null

onMounted(() => {
  timer = setInterval(() => {
    index.value = (index.value + 1) % props.texts.length
  }, props.interval)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <span class="relative inline-block h-[1.2em] overflow-hidden align-bottom">
    <Transition
      mode="out-in"
      enter-active-class="transition duration-400 ease-out"
      enter-from-class="opacity-0 translate-y-full"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-300 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-full"
    >
      <span :key="index" class="inline-block font-semibold" style="color: var(--color-violet-medium);">
        {{ texts[index] }}
      </span>
    </Transition>
  </span>
</template>
