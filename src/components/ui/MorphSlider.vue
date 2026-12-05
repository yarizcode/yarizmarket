<script setup>
/**
 * MorphSlider — slider banner dengan transisi morph/blend antar slide
 * (bukan slide geser biasa, tapi cross-fade + scale halus).
 * Terinspirasi vue-bits.dev/components/morph-slider.
 */
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  slides: { type: Array, required: true }, // [{ image, title, subtitle }]
  interval: { type: Number, default: 4500 },
})

const active = ref(0)
let timer = null

function next() {
  active.value = (active.value + 1) % props.slides.length
}

onMounted(() => {
  if (props.slides.length > 1) timer = setInterval(next, props.interval)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-app">
    <TransitionGroup name="morph">
      <div
        v-for="(slide, i) in slides"
        v-show="i === active"
        :key="slide.image"
        class="absolute inset-0"
      >
        <img :src="slide.image" :alt="slide.title" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div class="absolute bottom-0 left-0 p-6 text-white">
          <div class="font-display text-xl font-semibold">{{ slide.title }}</div>
          <div class="text-sm text-white/80">{{ slide.subtitle }}</div>
        </div>
      </div>
    </TransitionGroup>

    <div class="absolute bottom-4 right-4 flex gap-1.5">
      <button
        v-for="(_, i) in slides"
        :key="i"
        class="h-1.5 rounded-full transition-all duration-300"
        :class="i === active ? 'w-6 bg-white' : 'w-1.5 bg-white/40'"
        :aria-label="`Slide ${i + 1}`"
        @click="active = i"
      />
    </div>
  </div>
</template>

<style scoped>
.morph-enter-active,
.morph-leave-active {
  transition: opacity 1s ease, transform 1s ease;
}
.morph-enter-from {
  opacity: 0;
  transform: scale(1.06);
}
.morph-leave-to {
  opacity: 0;
  transform: scale(0.98);
}
</style>
