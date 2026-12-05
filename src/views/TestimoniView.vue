<script setup>
import { ref, computed } from 'vue'
import { useTestimoni } from '@/composables/useTestimoni'
import ImageLightbox from '@/components/ui/ImageLightbox.vue'

const { testiList, loading } = useTestimoni()

const lightboxIndex = ref(null)
const lightboxImages = computed(() =>
  testiList.value.map((t) => ({ src: t.poster, caption: [t.keterangan, t.tanggal].filter(Boolean).join(' · ') }))
)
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
          @click="lightboxIndex = i"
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

    <ImageLightbox v-model="lightboxIndex" :images="lightboxImages" />
  </div>
</template>
