<script setup>
import { ref } from 'vue'
import { useTestimoni } from '@/composables/useTestimoni'

const { testiList, loading } = useTestimoni()

const lightboxIndex = ref(null)

function openLightbox(i) {
  lightboxIndex.value = i
}
function closeLightbox() {
  lightboxIndex.value = null
}
function prev() {
  if (lightboxIndex.value === null) return
  lightboxIndex.value = (lightboxIndex.value - 1 + testiList.value.length) % testiList.value.length
}
function next() {
  if (lightboxIndex.value === null) return
  lightboxIndex.value = (lightboxIndex.value + 1) % testiList.value.length
}
</script>

<template>
  <div class="relative">
    <section class="relative overflow-hidden px-6 pb-16 pt-6">
      <div class="relative mx-auto max-w-2xl text-center">
        <h1 class="font-display text-3xl font-bold text-app sm:text-4xl">Kata Mereka yang Sudah Transaksi</h1>
        <p class="mt-3 text-sm text-app-muted">Bukti nyata dari pembeli & penjual — bukan cuma testimoni tulisan.</p>
      </div>

      <div v-if="loading" class="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        <div v-for="i in 8" :key="i" class="aspect-[3/4] animate-pulse rounded-2xl bg-surface-2" />
      </div>

      <div v-else-if="testiList.length" class="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        <button
          v-for="(t, i) in testiList"
          :key="t.id"
          type="button"
          v-scroll-reveal="{ delay: (i % 4) * 80 }"
          class="group overflow-hidden rounded-2xl border border-app bg-surface text-left"
          @click="openLightbox(i)"
        >
          <div class="aspect-[3/4] overflow-hidden bg-surface-2">
            <img :src="t.poster" :alt="t.keterangan" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
          <p class="line-clamp-2 p-3 text-xs text-app-muted">{{ t.keterangan }}</p>
        </button>
      </div>

      <div v-else class="mt-16 text-center text-sm text-app-muted">
        Belum ada testimoni. Nantikan transaksi berikutnya!
      </div>
    </section>

    <!-- Lightbox: lihat selengkapnya -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="lightboxIndex !== null"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
        @click.self="closeLightbox"
      >
        <button type="button" class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white" @click="closeLightbox">✕</button>

        <div class="max-w-lg text-center">
          <img :src="testiList[lightboxIndex].poster" class="max-h-[70vh] w-full rounded-xl object-contain" />
          <p class="mt-4 text-sm text-white/90">{{ testiList[lightboxIndex].keterangan }}</p>
          <p class="mt-1 text-xs text-white/50">{{ testiList[lightboxIndex].tanggal }}</p>
        </div>

        <button v-if="testiList.length > 1" type="button" class="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white sm:left-6" @click.stop="prev">‹</button>
        <button v-if="testiList.length > 1" type="button" class="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white sm:right-6" @click.stop="next">›</button>
      </div>
    </Transition>
  </div>
</template>
