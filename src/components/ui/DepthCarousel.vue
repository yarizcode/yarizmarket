<script setup lang="ts">
/**
 * DepthCarousel — diadaptasi dari Vue Bits (https://vue-bits.dev), varian Vue + TS, dependency: gsap.
 *
 * Perubahan dari versi asli:
 *  - Tumpukan kartu menyebar ke KIRI dan KANAN (simetris) dari kartu tengah,
 *    layer yang menjauh di kedua sisi sama-sama ter-blur & menggelap.
 *  - Slot `card` untuk menaruh konten di atas gambar (kode, harga, status).
 *  - Event `select` saat kartu yang sedang di depan diklik (dipakai untuk buka detail);
 *    klik kartu di samping hanya memindahkan fokus.
 *  - Scroll mouse vertikal TIDAK lagi dibajak (halaman tetap bisa discroll); hanya geser horizontal.
 *  - Klik setelah drag tidak dihitung sebagai klik.
 *  - Layout dihitung ulang setelah DOM ter-render (flush: 'post'), jadi aman kalau data datang belakangan.
 */
import { ref, computed, watch, onMounted, onUnmounted, nextTick, type ComponentPublicInstance } from 'vue'
import gsap from 'gsap'
import BIcon from './BIcon.vue'

export type DepthCarouselItem = string | { image: string; alt?: string; [key: string]: any }

interface DepthCarouselProps {
  items?: DepthCarouselItem[]
  cardWidth?: number
  cardHeight?: number
  radius?: number
  tint?: string
  depth?: number
  spread?: number
  tilt?: number
  perspective?: number
  /** Berapa kartu di tiap sisi yang tetap terlihat sebelum memudar. */
  visibleCards?: number
  falloff?: number
  blur?: number
  duration?: number
  ease?: string
  autoplay?: boolean
  autoplayDelay?: number
  loop?: boolean
  showControls?: boolean
  showIndicators?: boolean
}

interface DragState {
  x: number
  startPos: number
  lastX: number
  lastT: number
  v: number
  moved: boolean
  id: number
}

const clamp = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), max)
const normalizeItem = (it: DepthCarouselItem): any => (typeof it === 'string' ? { image: it, alt: '' } : it)

const props = withDefaults(defineProps<DepthCarouselProps>(), {
  items: () => [],
  cardWidth: 280,
  cardHeight: 350,
  radius: 18,
  tint: '#05060a',
  depth: 200,
  spread: 104,
  tilt: 24,
  perspective: 1400,
  visibleCards: 2,
  falloff: 0.2,
  blur: 6,
  duration: 700,
  ease: 'power3.out',
  autoplay: false,
  autoplayDelay: 3200,
  loop: true,
  showControls: true,
  showIndicators: true,
})

const emit = defineEmits<{
  change: [index: number, item: any]
  select: [item: any, index: number]
}>()

const data = computed(() => (Array.isArray(props.items) ? props.items : []).map(normalizeItem))
const count = computed(() => data.value.length)

const rootRef = ref<HTMLDivElement | null>(null)
const cardRefs: (HTMLDivElement | null)[] = []
const overlayRefs: (HTMLSpanElement | null)[] = []

const setCardRef = (el: Element | ComponentPublicInstance | null, index: number) => {
  cardRefs[index] = el as HTMLDivElement | null
}
const setOverlayRef = (el: Element | ComponentPublicInstance | null, index: number) => {
  overlayRefs[index] = el as HTMLSpanElement | null
}

const active = ref(0)

let pos = 0
let focusIndex = 0
let tween: gsap.core.Tween | null = null
let scale = 1
let drag: DragState | null = null
let justDragged = false
let wheelTimer: ReturnType<typeof setTimeout> | null = null
let reduced = false

/** Posisi tiap kartu relatif ke fokus: d < 0 di kiri, d > 0 di kanan. */
const layout = (p: number) => {
  const n = count.value
  if (!n) return

  for (let i = 0; i < n; i++) {
    const el = cardRefs[i]
    if (!el) continue

    let d = i - p
    if (props.loop && n > 1) {
      d = ((d % n) + n) % n
      if (d > n / 2) d -= n
    }

    const az = Math.abs(d)
    const sign = d < 0 ? -1 : 1
    const shown = az <= props.visibleCards + 0.5

    // Simetris: kedalaman mengikuti |d|, geser lateral & kemiringan mengikuti arah d.
    const tz = -props.depth * az
    const tx = props.spread * d
    const ry = props.tilt * sign * clamp(az, 0, 1)

    let opacity = 1
    if (!shown) opacity = 0
    else if (az > props.visibleCards) opacity = clamp(1 - (az - props.visibleCards) * 2, 0, 1)

    const brightness = Math.max(0.2, 1 - az * props.falloff)
    const blurPx = props.blur > 0 ? Math.min(props.blur, (az / Math.max(1, props.visibleCards)) * props.blur) : 0
    const zi = Math.round(2000 - az * 20)

    el.style.transform = `translate(-50%, -50%) scale(${scale}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`
    el.style.opacity = opacity.toFixed(3)
    el.style.filter = blurPx > 0.05 ? `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)` : `brightness(${brightness.toFixed(3)})`
    el.style.zIndex = String(zi)
    el.style.pointerEvents = shown && opacity > 0.05 ? 'auto' : 'none'

    const ov = overlayRefs[i]
    if (ov) ov.style.opacity = clamp(az * props.falloff * 1.25, 0, 0.86).toFixed(3)
  }
}

const notify = (idx: number) => {
  active.value = idx
  emit('change', idx, data.value[idx])
}

const tweenTo = (target: number, animate: boolean) => {
  tween?.kill()
  const proxy = { p: pos }
  const dur = animate && !reduced ? props.duration / 1000 : 0
  tween = gsap.to(proxy, {
    p: target,
    duration: dur,
    ease: props.ease,
    onUpdate: () => {
      pos = proxy.p
      layout(proxy.p)
    },
    onComplete: () => {
      const n = count.value
      if (n > 0) pos = ((pos % n) + n) % n
      layout(pos)
    },
  })
}

const setFocus = (rawIndex: number, animate = true) => {
  const n = count.value
  if (!n) return
  const idx = props.loop ? ((rawIndex % n) + n) % n : clamp(rawIndex, 0, n - 1)
  let delta = idx - pos
  if (props.loop && n > 1) {
    delta = ((delta % n) + n) % n
    if (delta > n / 2) delta -= n
  }
  tweenTo(pos + delta, animate)
  if (idx !== focusIndex) {
    focusIndex = idx
    notify(idx)
  }
}

const navigateBy = (step: number) => setFocus(focusIndex + step, true)

const onPointerDown = (e: PointerEvent) => {
  if (count.value < 2) return
  if ((e.target as HTMLElement)?.closest('button')) return
  tween?.kill()
  drag = {
    x: e.clientX,
    startPos: pos,
    lastX: e.clientX,
    lastT: performance.now(),
    v: 0,
    moved: false,
    id: e.pointerId,
  }
}

const onPointerMove = (e: PointerEvent) => {
  if (!drag) return
  const stepPx = Math.max(props.cardWidth * 0.55 * scale, 40)
  const dx = e.clientX - drag.x
  if (!drag.moved && Math.abs(dx) > 6) {
    drag.moved = true
    rootRef.value?.setPointerCapture(drag.id)
  }
  if (!drag.moved) return
  const now = performance.now()
  const dt = Math.max(now - drag.lastT, 1)
  drag.v = (e.clientX - drag.lastX) / dt
  drag.lastX = e.clientX
  drag.lastT = now
  pos = drag.startPos - dx / stepPx
  layout(pos)
}

const onPointerEnd = () => {
  const d = drag
  if (!d) return
  drag = null
  if (!d.moved) return
  justDragged = true
  setTimeout(() => (justDragged = false), 60)
  const stepPx = Math.max(props.cardWidth * 0.55 * scale, 40)
  const projected = pos - (d.v * 180) / stepPx
  setFocus(Math.round(projected), true)
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    navigateBy(-1)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    navigateBy(1)
  } else if (e.key === 'Enter' && count.value) {
    emit('select', data.value[focusIndex], focusIndex)
  }
}

const onCardClick = (index: number) => {
  if (justDragged) return
  if (index === focusIndex) emit('select', data.value[index], index)
  else setFocus(index, true)
}

let ro: ResizeObserver | null = null
let removeWheelListener: (() => void) | null = null
let stopAutoplay: (() => void) | null = null

const setupAutoplay = () => {
  reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!props.autoplay || reduced || count.value < 2) return

  const root = rootRef.value
  let hovered = false
  let focused = false
  let timer: ReturnType<typeof setInterval> | null = null

  const stop = () => {
    if (timer) clearInterval(timer)
    timer = null
  }
  const start = () => {
    stop()
    timer = setInterval(
      () => {
        if (!hovered && !focused && !drag && !document.hidden) navigateBy(1)
      },
      Math.max(props.autoplayDelay, 600)
    )
  }
  const onEnter = () => (hovered = true)
  const onLeave = () => (hovered = false)
  const onFocusIn = () => (focused = true)
  const onFocusOut = () => (focused = false)

  root?.addEventListener('mouseenter', onEnter)
  root?.addEventListener('mouseleave', onLeave)
  root?.addEventListener('focusin', onFocusIn)
  root?.addEventListener('focusout', onFocusOut)
  start()

  stopAutoplay = () => {
    stop()
    root?.removeEventListener('mouseenter', onEnter)
    root?.removeEventListener('mouseleave', onLeave)
    root?.removeEventListener('focusin', onFocusIn)
    root?.removeEventListener('focusout', onFocusOut)
  }
}

onMounted(() => {
  const root = rootRef.value
  if (root) {
    ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width
      // Lebar yang dibutuhkan: kartu tengah + sebaran kartu di kedua sisi.
      const side = Math.min(props.visibleCards, 2)
      const needed = props.cardWidth + props.spread * side * 1.7 + 24
      scale = clamp(w / needed, 0.45, 1)
      layout(pos)
    })
    ro.observe(root)

    // Hanya geser horizontal (trackpad / shift+wheel) yang dipakai; scroll vertikal tetap menggulir halaman.
    const onWheel = (e: WheelEvent) => {
      if (count.value < 2) return
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      tween?.kill()
      const delta = e.deltaMode === 1 ? e.deltaX * 24 : e.deltaX
      const step = clamp(delta / (props.cardWidth * 0.9), -0.6, 0.6)
      pos += step
      layout(pos)
      if (wheelTimer) clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => setFocus(Math.round(pos), true), 130)
    }
    root.addEventListener('wheel', onWheel, { passive: false })
    removeWheelListener = () => {
      root.removeEventListener('wheel', onWheel)
      if (wheelTimer) clearTimeout(wheelTimer)
    }
  }

  layout(pos)
  setupAutoplay()
})

onUnmounted(() => {
  tween?.kill()
  if (wheelTimer) clearTimeout(wheelTimer)
  ro?.disconnect()
  removeWheelListener?.()
  stopAutoplay?.()
})

watch(
  () => [props.autoplay, props.autoplayDelay, count.value],
  () => {
    stopAutoplay?.()
    stopAutoplay = null
    setupAutoplay()
  }
)

// Kalau jumlah item berubah, jaga fokus tetap valid lalu susun ulang setelah DOM ter-update.
watch(
  count,
  async (n) => {
    cardRefs.length = n
    overlayRefs.length = n
    if (focusIndex >= n) {
      focusIndex = Math.max(0, n - 1)
      pos = focusIndex
      active.value = focusIndex
    }
    await nextTick()
    layout(pos)
  },
  { flush: 'post' }
)

watch(
  () => [
    props.depth, props.spread, props.tilt, props.visibleCards, props.falloff, props.blur,
    props.cardWidth, props.cardHeight, props.radius,
  ],
  () => {
    // lebar yang dibutuhkan ikut berubah saat visibleCards / spread berubah
    const root = rootRef.value
    if (root) {
      const side = Math.min(props.visibleCards, 2)
      const needed = props.cardWidth + props.spread * side * 1.7 + 24
      scale = clamp(root.clientWidth / needed, 0.45, 1)
    }
    layout(pos)
  },
  { flush: 'post' }
)
</script>

<template>
  <div
    ref="rootRef"
    class="relative flex h-full min-h-80 w-full cursor-grab touch-pan-y select-none items-center justify-center outline-none focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/50 active:cursor-grabbing"
    :style="{ perspective: `${perspective}px`, perspectiveOrigin: '50% 50%' }"
    role="group"
    aria-roledescription="carousel"
    aria-label="Stok terbaru"
    tabindex="0"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
    @keydown="onKeyDown"
  >
    <div class="absolute inset-0" style="transform-style: preserve-3d">
      <div
        v-for="(item, i) in data"
        :key="item.id ?? item.image + i"
        :ref="(el: Element | ComponentPublicInstance | null) => setCardRef(el, i)"
        class="absolute left-1/2 top-1/2 origin-center cursor-pointer overflow-hidden bg-[#0b0d12] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65),0_8px_20px_-10px_rgba(0,0,0,0.5)]"
        :style="{
          width: `${cardWidth}px`,
          height: `${cardHeight}px`,
          borderRadius: `${radius}px`,
          transform: 'translate(-50%, -50%)',
          willChange: 'transform, opacity, filter',
        }"
        aria-roledescription="slide"
        :aria-label="`${i + 1} dari ${count}`"
        :aria-hidden="active !== i"
        @click="onCardClick(i)"
      >
        <img
          class="block h-full w-full object-cover pointer-events-none select-none"
          :src="item.image"
          :alt="item.alt || ''"
          draggable="false"
        />
        <slot name="card" :item="item" :index="i" :active="active === i" />
        <span
          :ref="(el: Element | ComponentPublicInstance | null) => setOverlayRef(el, i)"
          class="pointer-events-none absolute inset-0 opacity-0 mix-blend-multiply"
          :style="{ background: tint }"
        />
      </div>
    </div>

    <template v-if="showControls && count > 1">
      <button
        type="button"
        class="glass absolute left-1 top-1/2 z-[3000] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full transition-[background,transform] duration-200 hover:bg-black/60 active:scale-95 sm:left-4"
        aria-label="Sebelumnya"
        @click="navigateBy(-1)"
      >
        <BIcon name="chevron-left" :size="18" />
      </button>
      <button
        type="button"
        class="glass absolute right-1 top-1/2 z-[3000] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full transition-[background,transform] duration-200 hover:bg-black/60 active:scale-95 sm:right-4"
        aria-label="Berikutnya"
        @click="navigateBy(1)"
      >
        <BIcon name="chevron-right" :size="18" />
      </button>
    </template>

    <div
      v-if="showIndicators && count > 1"
      class="glass absolute bottom-2 left-1/2 z-[3000] flex -translate-x-1/2 gap-2 rounded-full px-3 py-2"
      role="tablist"
      aria-label="Pilih slide"
    >
      <button
        v-for="(_, i) in data"
        :key="i"
        type="button"
        role="tab"
        :aria-selected="active === i"
        :aria-label="`Ke slide ${i + 1}`"
        class="h-1.5 cursor-pointer rounded-full transition-[width,background] duration-300"
        :class="active === i ? 'w-5 bg-white' : 'w-1.5 bg-white/35'"
        @click="setFocus(i, true)"
      />
    </div>
  </div>
</template>
