<script setup>
/**
 * BannerSlider — slider banner Home.
 *  - Perpindahan slide pakai animasi geser (GSAP), gambar di dalamnya ikut bergeser lebih pelan (efek kedalaman).
 *  - Bisa digeser dengan jari / mouse; slide mengikuti jari, lepas = lanjut atau kembali.
 *  - Rasio kotak mengikuti banner pertama (dibatasi 1.6:1 – 3.6:1), banner dengan rasio lain
 *    tidak dipotong: ditampilkan utuh di atas latar blur dari gambarnya sendiri.
 *  - Autoplay berhenti saat disentuh / di-hover / tab tidak aktif / pengguna memilih kurangi gerakan.
 */
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import gsap from 'gsap'
import BIcon from './BIcon.vue'

const props = defineProps({
  items: { type: Array, default: () => [] }, // [{ image, link }]
  interval: { type: Number, default: 5000 },
})

const n = computed(() => props.items.length)
const rootRef = ref(null)
const slideRefs = []
const imgRefs = []
const active = ref(0) // untuk indikator (langsung berubah saat animasi mulai)
let current = 0 // slide yang benar-benar tampil
let busy = false
let drag = null
let justDragged = false
let timer = null
let hovered = false
let reduced = false

// ---- Rasio kotak ----
const DEFAULT_RATIO = 3.2
const ratio = ref(DEFAULT_RATIO)
const natural = ref([]) // rasio asli tiap gambar
function onImgLoad(e, i) {
  const { naturalWidth: w, naturalHeight: h } = e.target
  if (!w || !h) return
  natural.value[i] = w / h
  if (i === 0) ratio.value = Math.min(3.6, Math.max(1.6, w / h))
}
// "cover" kalau rasio gambar dekat dengan kotak, selain itu tampil utuh (contain) di atas latar blur
function fit(i) {
  const r = natural.value[i]
  if (!r) return 'cover'
  return Math.abs(r - ratio.value) / ratio.value < 0.18 ? 'cover' : 'contain'
}

// ---- Posisi awal ----
function placeAll() {
  slideRefs.forEach((el, i) => {
    if (!el) return
    gsap.set(el, { xPercent: i === current ? 0 : 100, autoAlpha: i === current ? 1 : 0, zIndex: i === current ? 2 : 1 })
    if (imgRefs[i]) gsap.set(imgRefs[i], { xPercent: 0 })
  })
}

// ---- Pindah slide ----
const DUR = 0.75
const EASE = 'power3.inOut'

function goTo(target, dir) {
  if (busy || n.value < 2) return
  target = ((target % n.value) + n.value) % n.value
  if (target === current) return
  if (!dir) dir = target > current ? 1 : -1
  busy = true
  active.value = target
  const cur = slideRefs[current]
  const nxt = slideRefs[target]
  const prev = current
  if (reduced) {
    gsap.set(cur, { autoAlpha: 0 })
    gsap.set(nxt, { xPercent: 0, autoAlpha: 1, zIndex: 2 })
    current = target
    busy = false
    return
  }
  gsap.set(nxt, { xPercent: 100 * dir, autoAlpha: 1, zIndex: 2 })
  gsap.set(cur, { zIndex: 1 })
  if (imgRefs[target]) gsap.set(imgRefs[target], { xPercent: -22 * dir })
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(cur, { autoAlpha: 0 })
      current = target
      busy = false
    },
  })
  tl.to(cur, { xPercent: -100 * dir, duration: DUR, ease: EASE }, 0)
  tl.to(nxt, { xPercent: 0, duration: DUR, ease: EASE }, 0)
  if (imgRefs[prev]) tl.to(imgRefs[prev], { xPercent: 22 * dir, duration: DUR, ease: EASE }, 0)
  if (imgRefs[target]) tl.to(imgRefs[target], { xPercent: 0, duration: DUR, ease: EASE }, 0)
  restartTimer()
}
const next = () => goTo(current + 1, 1)
const prevSlide = () => goTo(current - 1, -1)

// ---- Drag / swipe ----
let dragTarget = -1
function onPointerDown(e) {
  if (n.value < 2 || busy) return
  if (e.target.closest('[data-ctrl]')) return
  drag = { x0: e.clientX, id: e.pointerId, w: rootRef.value.clientWidth, moved: false, t0: performance.now(), dir: 0 }
  dragTarget = -1
  stopTimer()
}
function onPointerMove(e) {
  if (!drag) return
  const dx = e.clientX - drag.x0
  if (!drag.moved && Math.abs(dx) > 6) {
    drag.moved = true
    rootRef.value.setPointerCapture(drag.id)
  }
  if (!drag.moved) return
  const pct = Math.max(-100, Math.min(100, (dx / drag.w) * 100))
  const dir = dx < 0 ? 1 : -1
  const target = (current + dir + n.value) % n.value
  if (target !== dragTarget) {
    if (dragTarget >= 0 && slideRefs[dragTarget] && dragTarget !== current) gsap.set(slideRefs[dragTarget], { autoAlpha: 0 })
    dragTarget = target
    drag.dir = dir
    gsap.set(slideRefs[target], { autoAlpha: 1, zIndex: 2 })
  }
  gsap.set(slideRefs[current], { xPercent: pct })
  gsap.set(slideRefs[target], { xPercent: 100 * dir + pct })
}
function onPointerUp(e) {
  const d = drag
  drag = null
  if (!d) return
  if (!d.moved) {
    restartTimer()
    return
  }
  justDragged = true
  setTimeout(() => (justDragged = false), 60)
  const dx = e.clientX - d.x0
  const fast = Math.abs(dx) / Math.max(performance.now() - d.t0, 1) > 0.5
  const commit = Math.abs(dx) > d.w * 0.2 || (fast && Math.abs(dx) > 30)
  const dir = d.dir || (dx < 0 ? 1 : -1)
  const cur = slideRefs[current]
  const tgt = slideRefs[dragTarget]
  busy = true
  if (commit && tgt) {
    const to = dragTarget
    active.value = to
    gsap.to(cur, { xPercent: -100 * dir, duration: 0.45, ease: 'power3.out' })
    gsap.to(tgt, {
      xPercent: 0,
      duration: 0.45,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(cur, { autoAlpha: 0 })
        current = to
        busy = false
        restartTimer()
      },
    })
  } else {
    gsap.to(cur, { xPercent: 0, duration: 0.35, ease: 'power3.out' })
    if (tgt) {
      gsap.to(tgt, {
        xPercent: 100 * dir,
        duration: 0.35,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set(tgt, { autoAlpha: 0 })
          busy = false
          restartTimer()
        },
      })
    } else busy = false
  }
  dragTarget = -1
}

function onClickSlide(item) {
  if (justDragged) return
  if (item.link) window.open(item.link, '_blank', 'noopener')
}

// ---- Autoplay ----
function stopTimer() {
  if (timer) clearInterval(timer)
  timer = null
}
function restartTimer() {
  stopTimer()
  if (reduced || n.value < 2) return
  timer = setInterval(() => {
    if (!hovered && !drag && !busy && !document.hidden) next()
  }, props.interval)
}

onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  placeAll()
  restartTimer()
})
onUnmounted(() => {
  stopTimer()
  gsap.killTweensOf([...slideRefs, ...imgRefs].filter(Boolean))
})

watch(
  n,
  async (len) => {
    slideRefs.length = len
    imgRefs.length = len
    if (current >= len) current = 0
    active.value = current
    await nextTick()
    placeAll()
    restartTimer()
  },
  { flush: 'post' }
)
</script>

<template>
  <div
    v-if="n"
    ref="rootRef"
    class="group relative mx-auto w-full max-w-5xl touch-pan-y select-none overflow-hidden rounded-2xl border border-app shadow-lg"
    :style="{ aspectRatio: String(ratio) }"
    role="region"
    aria-roledescription="carousel"
    aria-label="Banner"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >
    <div
      v-for="(b, i) in items"
      :key="b.image + i"
      :ref="(el) => (slideRefs[i] = el)"
      class="absolute inset-0 overflow-hidden bg-surface-2"
      :class="b.link ? 'cursor-pointer' : 'cursor-grab'"
      role="group"
      aria-roledescription="slide"
      :aria-label="`${i + 1} dari ${n}`"
      @click="onClickSlide(b)"
    >
      <!-- Latar blur: dipakai kalau rasio banner berbeda dari kotak, supaya tidak ada bar kosong -->
      <img
        v-if="fit(i) === 'contain'"
        :src="b.image"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-2xl brightness-75"
        draggable="false"
      />
      <img
        :ref="(el) => (imgRefs[i] = el)"
        :src="b.image"
        :alt="`Banner ${i + 1}`"
        class="pointer-events-none relative block h-full w-full will-change-transform"
        :class="fit(i) === 'contain' ? 'object-contain' : 'object-cover'"
        draggable="false"
        :loading="i === 0 ? 'eager' : 'lazy'"
        @load="onImgLoad($event, i)"
      />
    </div>

    <template v-if="n > 1">
      <button
        type="button"
        data-ctrl
        class="glass absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full opacity-100 transition hover:bg-black/60 active:scale-95 sm:left-3 sm:h-10 sm:w-10 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        aria-label="Banner sebelumnya"
        @click.stop="prevSlide"
      >
        <BIcon name="chevron-left" :size="17" />
      </button>
      <button
        type="button"
        data-ctrl
        class="glass absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full opacity-100 transition hover:bg-black/60 active:scale-95 sm:right-3 sm:h-10 sm:w-10 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        aria-label="Banner berikutnya"
        @click.stop="next"
      >
        <BIcon name="chevron-right" :size="17" />
      </button>
      <div data-ctrl class="glass absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 rounded-full px-2.5 py-1.5">
        <button
          v-for="(_, i) in items"
          :key="i"
          type="button"
          :aria-label="`Ke banner ${i + 1}`"
          :aria-current="active === i"
          class="h-1.5 rounded-full transition-[width,background] duration-300"
          :class="active === i ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'"
          @click.stop="goTo(i)"
        />
      </div>
    </template>
  </div>
</template>
