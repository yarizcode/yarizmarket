<script setup>
/**
 * FoldText — teks muncul dengan efek "lipat" 3D per kata (rotateX dari 90deg
 * ke 0deg), staggered antar kata. Terinspirasi
 * vue-bits.dev/text-animations/fold-text.
 */
import { ref, onMounted, computed } from 'vue'

const props = defineProps({
  text: { type: String, required: true },
  staggerMs: { type: Number, default: 60 },
})

const words = computed(() => props.text.split(' '))
const visible = ref(false)
const el = ref(null)

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        visible.value = true
        observer.disconnect()
      }
    },
    { threshold: 0.3 }
  )
  if (el.value) observer.observe(el.value)
})
</script>

<template>
  <span ref="el" class="inline-flex flex-wrap justify-center gap-x-2" style="perspective: 600px;">
    <span
      v-for="(word, i) in words"
      :key="i"
      class="inline-block transition-all ease-out"
      :style="{
        transitionDuration: '600ms',
        transitionDelay: `${i * staggerMs}ms`,
        transform: visible ? 'rotateX(0deg)' : 'rotateX(90deg)',
        opacity: visible ? 1 : 0,
        transformOrigin: 'bottom',
      }"
    >
      {{ word }}
    </span>
  </span>
</template>
