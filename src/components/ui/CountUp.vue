<script setup>
/**
 * CountUp — angka menghitung naik saat elemen masuk viewport.
 * Terinspirasi komponen "Count Up" di vue-bits.dev/text-animations/count-up.
 * Ditulis ulang sederhana di sini (tanpa dependency tambahan) supaya
 * tetap ringan; kamu bisa ganti dengan versi asli vue-bits via jsrepo
 * kalau mau animasi easing yang lebih niat.
 */
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  to: { type: Number, required: true },
  duration: { type: Number, default: 1400 },
  suffix: { type: String, default: '' },
})

const display = ref(0)
const el = ref(null)
let observer = null
let hasAnimated = false

function animate() {
  if (hasAnimated) return
  hasAnimated = true
  const start = performance.now()
  const from = 0
  const to = props.to

  function tick(now) {
    const elapsed = now - start
    const progress = Math.min(elapsed / props.duration, 1)
    // easeOutExpo — cepat di awal, melambat di akhir
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
    display.value = Math.round(from + (to - from) * eased)
    if (progress < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) animate()
    },
    { threshold: 0.4 }
  )
  if (el.value) observer.observe(el.value)
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <span ref="el">{{ display }}{{ suffix }}</span>
</template>
