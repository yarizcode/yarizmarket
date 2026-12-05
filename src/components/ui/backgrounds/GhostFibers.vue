<script setup>
/**
 * GhostFibers — background serat animasi (canvas 2d ringan) untuk Home.
 */
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useTheme } from '@/composables/useTheme'

const canvasRef = ref(null)
const { theme } = useTheme()
let raf = null
let fibers = []
let ctx = null
let width = 0
let height = 0

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  const parent = canvas.parentElement
  width = parent ? parent.clientWidth : canvas.offsetWidth
  height = parent ? parent.clientHeight : canvas.offsetHeight
  if (width < 1 || height < 1) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function initFibers() {
  const count = width < 768 ? 16 : 32
  fibers = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    len: 80 + Math.random() * 160,
    angle: Math.random() * Math.PI * 2,
    speed: 0.12 + Math.random() * 0.28,
    drift: (Math.random() - 0.5) * 0.004,
    opacity: 0.08 + Math.random() * 0.16,
  }))
}

function draw() {
  if (!ctx || width < 1) {
    raf = requestAnimationFrame(draw)
    return
  }
  ctx.clearRect(0, 0, width, height)
  const color = theme.value === 'light' ? '109,40,217' : '167,139,250'
  for (const f of fibers) {
    f.angle += f.drift
    f.y -= f.speed
    if (f.y < -f.len) {
      f.y = height + f.len
      f.x = Math.random() * width
    }
    const x2 = f.x + Math.cos(f.angle) * f.len
    const y2 = f.y + Math.sin(f.angle) * f.len
    const gradient = ctx.createLinearGradient(f.x, f.y, x2, y2)
    gradient.addColorStop(0, `rgba(${color}, 0)`)
    gradient.addColorStop(0.5, `rgba(${color}, ${f.opacity})`)
    gradient.addColorStop(1, `rgba(${color}, 0)`)
    ctx.strokeStyle = gradient
    ctx.lineWidth = 1.25
    ctx.beginPath()
    ctx.moveTo(f.x, f.y)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }
  raf = requestAnimationFrame(draw)
}

function handleResize() {
  resize()
  initFibers()
}

onMounted(() => {
  resize()
  initFibers()
  draw()
  window.addEventListener('resize', handleResize)
  // layout kadang belum stabil di frame pertama
  requestAnimationFrame(() => {
    resize()
    initFibers()
  })
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', handleResize)
})

watch(theme, () => {})
</script>

<template>
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <canvas ref="canvasRef" class="block h-full w-full" />
  </div>
</template>
