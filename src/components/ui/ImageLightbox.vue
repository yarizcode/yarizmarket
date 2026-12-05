<script setup>
/**
 * ImageLightbox — penampil gambar layar penuh.
 *  - Di-teleport ke <body>, jadi selalu di atas navbar & footer (sebelumnya terpotong footer / ketimpa navbar).
 *  - Zoom (klik gambar / tombol), geser gambar saat zoom, fullscreen, keyboard, swipe kiri-kanan, strip thumbnail.
 *
 * images: [{ src, caption? }]   modelValue: index yang tampil, atau null kalau tertutup.
 */
import { ref, computed, watch, onUnmounted, nextTick } from 'vue'
import BIcon from './BIcon.vue'

const props = defineProps({
  images: { type: Array, default: () => [] },
  modelValue: { type: Number, default: null },
})
const emit = defineEmits(['update:modelValue'])

const open = computed(() => props.modelValue !== null && props.images.length > 0)
const idx = computed(() => props.modelValue ?? 0)
const current = computed(() => props.images[idx.value])
const many = computed(() => props.images.length > 1)

const zoomed = ref(false)
const scroller = ref(null)
const isFs = ref(false)

function setIndex(i) {
  const n = props.images.length
  emit('update:modelValue', ((i % n) + n) % n)
}
const prev = () => setIndex(idx.value - 1)
const next = () => setIndex(idx.value + 1)
const close = () => {
  if (document.fullscreenElement) document.exitFullscreen?.()
  emit('update:modelValue', null)
}

async function toggleZoom() {
  zoomed.value = !zoomed.value
  await nextTick()
  const el = scroller.value
  if (zoomed.value && el) {
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
    el.scrollTop = 0
  }
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.()
  else document.documentElement.requestFullscreen?.()
}
function onFsChange() {
  isFs.value = !!document.fullscreenElement
}

function onKey(e) {
  if (!open.value) return
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowLeft' && many.value) prev()
  else if (e.key === 'ArrowRight' && many.value) next()
  else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
  else if (e.key === '+' || e.key === '=' || e.key === '-') toggleZoom()
}

// Pan (drag) saat zoom + swipe saat tidak zoom
let pan = null
let moved = false
function onPointerDown(e) {
  pan = { x: e.clientX, y: e.clientY, sl: scroller.value?.scrollLeft || 0, st: scroller.value?.scrollTop || 0 }
  moved = false
}
function onPointerMove(e) {
  if (!pan || !zoomed.value) return
  const dx = e.clientX - pan.x
  const dy = e.clientY - pan.y
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true
  scroller.value.scrollLeft = pan.sl - dx
  scroller.value.scrollTop = pan.st - dy
}
function onPointerUp(e) {
  if (!pan) return
  const dx = e.clientX - pan.x
  const dy = e.clientY - pan.y
  if (!zoomed.value && many.value && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    dx < 0 ? next() : prev()
    moved = true
  }
  pan = null
}
function onImgClick() {
  if (moved) return
  toggleZoom()
}

watch(open, (v) => {
  document.documentElement.classList.toggle('no-scroll', v)
  if (v) {
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFsChange)
  } else {
    window.removeEventListener('keydown', onKey)
    document.removeEventListener('fullscreenchange', onFsChange)
    zoomed.value = false
  }
})
watch(idx, () => {
  zoomed.value = false
})
onUnmounted(() => {
  document.documentElement.classList.remove('no-scroll')
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('fullscreenchange', onFsChange)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-[200] flex flex-col bg-black/92 text-white"
        role="dialog"
        aria-modal="true"
        aria-label="Penampil gambar"
      >
        <!-- Bar atas -->
        <div class="flex items-center justify-between gap-3 px-3 py-3 sm:px-5" style="padding-top: max(0.75rem, env(safe-area-inset-top))">
          <div class="min-w-0 text-sm text-white/70">
            <span v-if="many" class="tabular-nums">{{ idx + 1 }} / {{ images.length }}</span>
            <span v-if="current?.caption" :class="many ? 'ml-2' : ''" class="truncate text-white/90">{{ current.caption }}</span>
          </div>
          <div class="flex shrink-0 gap-2">
            <button type="button" class="lb-btn" :aria-label="zoomed ? 'Perkecil' : 'Perbesar'" @click="toggleZoom">
              <BIcon :name="zoomed ? 'zoom-out' : 'zoom-in'" :size="18" />
            </button>
            <button type="button" class="lb-btn hidden sm:grid" :aria-label="isFs ? 'Keluar layar penuh' : 'Layar penuh'" @click="toggleFullscreen">
              <BIcon :name="isFs ? 'fullscreen-exit' : 'fullscreen'" :size="18" />
            </button>
            <button type="button" class="lb-btn" aria-label="Tutup" @click="close">
              <BIcon name="x-lg" :size="16" />
            </button>
          </div>
        </div>

        <!-- Area gambar -->
        <div
          ref="scroller"
          class="relative min-h-0 flex-1 overflow-auto"
          :class="zoomed ? 'cursor-grab active:cursor-grabbing' : ''"
          @click.self="close"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
        >
          <div class="flex min-h-full min-w-full items-center justify-center p-3 sm:p-6" @click.self="close">
            <img
              :key="current.src"
              :src="current.src"
              :alt="current.caption || 'Gambar'"
              draggable="false"
              class="select-none rounded-lg"
              :class="zoomed ? 'max-w-none cursor-zoom-out' : 'max-h-[calc(100dvh-12.5rem)] max-w-full cursor-zoom-in object-contain'"
              :style="zoomed ? { width: 'min(190vw, 1800px)', height: 'auto' } : {}"
              @click.stop="onImgClick"
            />
          </div>
        </div>

        <button v-if="many" type="button" class="lb-btn absolute left-2 top-1/2 -translate-y-1/2 sm:left-5" aria-label="Sebelumnya" @click.stop="prev">
          <BIcon name="chevron-left" :size="18" />
        </button>
        <button v-if="many" type="button" class="lb-btn absolute right-2 top-1/2 -translate-y-1/2 sm:right-5" aria-label="Berikutnya" @click.stop="next">
          <BIcon name="chevron-right" :size="18" />
        </button>

        <!-- Strip thumbnail -->
        <div v-if="many" class="flex justify-center gap-2 overflow-x-auto px-3 py-3" style="padding-bottom: max(0.75rem, env(safe-area-inset-bottom))">
          <button
            v-for="(img, i) in images"
            :key="i"
            type="button"
            class="h-12 w-10 shrink-0 overflow-hidden rounded-md border-2 transition sm:h-14 sm:w-11"
            :class="i === idx ? 'border-white' : 'border-transparent opacity-55 hover:opacity-90'"
            :aria-label="`Gambar ${i + 1}`"
            @click.stop="setIndex(i)"
          >
            <img :src="img.src" alt="" class="h-full w-full object-cover" draggable="false" />
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lb-btn {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  transition: background-color 0.15s ease, transform 0.15s ease;
}
.lb-btn:hover { background: rgba(255, 255, 255, 0.24); }
.lb-btn:active { transform: scale(0.94); }
</style>
