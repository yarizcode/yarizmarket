<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import StokCard from '@/components/ui/StokCard.vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  interval: { type: Number, default: 2000 },
})

const index = ref(0)
let timer = null

const len = computed(() => props.items.length)

function go(delta) {
  if (!len.value) return
  index.value = (index.value + delta + len.value) % len.value
  restart()
}

function restart() {
  if (timer) clearInterval(timer)
  if (len.value > 1) {
    timer = setInterval(() => {
      index.value = (index.value + 1) % len.value
    }, props.interval)
  }
}

onMounted(restart)
onUnmounted(() => timer && clearInterval(timer))
watch(() => props.items.length, restart)

/** 3 slots: center (0), next behind (1), next-next (2) */
function slot(offset) {
  if (!len.value) return null
  const i = (index.value + offset) % len.value
  return props.items[i]
}
</script>

<template>
  <div class="relative mx-auto w-full max-w-md select-none">
    <div class="relative mx-auto h-[22rem] w-full max-w-[16rem] sm:h-[26rem] sm:max-w-[18rem]">
      <!-- layer 3 (paling belakang) -->
      <div
        v-if="slot(2)"
        class="absolute inset-x-0 top-8 scale-[0.82] opacity-40 transition-all duration-500"
        style="z-index: 1; transform: translateY(28px) scale(0.78)"
      >
        <StokCard :item="slot(2)" />
      </div>
      <!-- layer 2 -->
      <div
        v-if="slot(1)"
        class="absolute inset-x-0 transition-all duration-500"
        style="z-index: 2; transform: translateY(14px) scale(0.9); opacity: 0.7"
      >
        <StokCard :item="slot(1)" />
      </div>
      <!-- layer 1 depan -->
      <div
        v-if="slot(0)"
        class="absolute inset-x-0 transition-all duration-500"
        style="z-index: 3; transform: translateY(0) scale(1)"
      >
        <StokCard :item="slot(0)" />
      </div>
    </div>

    <div v-if="len > 1" class="mt-4 flex items-center justify-center gap-3">
      <button
        type="button"
        class="flex h-10 w-10 items-center justify-center rounded-full border border-app bg-surface text-app shadow hover:bg-surface-2"
        aria-label="Sebelumnya"
        @click="go(-1)"
      >
        ‹
      </button>
      <div class="flex gap-1.5">
        <button
          v-for="(_, i) in items"
          :key="i"
          type="button"
          class="h-1.5 rounded-full transition-all"
          :class="i === index ? 'w-5 bg-[var(--brand-fill)]' : 'w-1.5 bg-app-muted/40'"
          @click="index = i; restart()"
        />
      </div>
      <button
        type="button"
        class="flex h-10 w-10 items-center justify-center rounded-full border border-app bg-surface text-app shadow hover:bg-surface-2"
        aria-label="Berikutnya"
        @click="go(1)"
      >
        ›
      </button>
    </div>
  </div>
</template>
