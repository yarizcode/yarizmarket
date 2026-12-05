<script setup>
/**
 * SwipeToast — notifikasi toast yang bisa di-swipe (drag horizontal) untuk
 * ditutup manual, selain auto-dismiss. Terinspirasi
 * vue-bits.dev/micro/swipe-toast.
 */
import { ref } from 'vue'
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

const dragState = ref({}) // { [id]: { startX, deltaX } }

function onPointerDown(e, id) {
  dragState.value[id] = { startX: e.clientX, deltaX: 0 }
}
function onPointerMove(e, id) {
  const state = dragState.value[id]
  if (!state) return
  state.deltaX = e.clientX - state.startX
}
function onPointerUp(id) {
  const state = dragState.value[id]
  if (!state) return
  if (Math.abs(state.deltaX) > 100) {
    dismiss(id)
  } else {
    state.deltaX = 0
  }
}

const typeStyles = {
  success: { background: 'var(--color-violet-deep)' },
  error: { background: '#dc2626' },
  info: { background: 'var(--surface-2)' },
}
</script>

<template>
  <div class="pointer-events-none fixed bottom-6 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 translate-y-3"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto cursor-grab select-none rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-lg active:cursor-grabbing"
        :style="{
          ...typeStyles[t.type],
          transform: `translateX(${dragState[t.id]?.deltaX || 0}px)`,
          opacity: 1 - Math.min(Math.abs(dragState[t.id]?.deltaX || 0) / 200, 0.7),
          transition: dragState[t.id]?.deltaX ? 'none' : 'transform 0.2s ease',
        }"
        @pointerdown="onPointerDown($event, t.id)"
        @pointermove="onPointerMove($event, t.id)"
        @pointerup="onPointerUp(t.id)"
        @pointerleave="onPointerUp(t.id)"
      >
        {{ t.message }}
      </div>
    </TransitionGroup>
  </div>
</template>
