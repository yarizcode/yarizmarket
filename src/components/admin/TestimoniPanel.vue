<script setup>
import { ref } from 'vue'
import { useTestimoni } from '@/composables/useTestimoni'
import { saveTesti, deleteTesti } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import BIcon from '@/components/ui/BIcon.vue'
import ImageDropzone from './ImageDropzone.vue'

const { testiList, loading, refetch } = useTestimoni()
const toast = useToast()
const { confirm } = useConfirm()

const poster = ref('')
const keterangan = ref('')
const uploading = ref(false)
const submitting = ref(false)

async function handleSubmit() {
  if (!poster.value) return toast.error('Upload poster transaksi dulu.')
  if (!keterangan.value.trim()) return toast.error('Keterangan wajib diisi.')
  submitting.value = true
  try {
    await saveTesti({ poster: poster.value, keterangan: keterangan.value.trim() })
    toast.success('Testimoni ditambahkan.')
    poster.value = ''
    keterangan.value = ''
    refetch()
  } catch (err) {
    toast.error(err.message)
  } finally {
    submitting.value = false
  }
}

async function handleDelete(item) {
  const ok = await confirm({ title: 'Hapus testimoni ini?', message: item.keterangan, confirmText: 'Hapus', danger: true })
  if (!ok) return
  try {
    await deleteTesti(item.id)
    toast.success('Testimoni dihapus.')
    refetch()
  } catch (err) {
    toast.error(err.message)
  }
}
</script>

<template>
  <div class="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start">
    <form class="adm-card adm-card-pad lg:sticky lg:top-6" @submit.prevent="handleSubmit">
      <h2 class="adm-h3">Tambah testimoni</h2>
      <p class="adm-hint mb-3">Pakai screenshot chat atau bukti transaksi.</p>
      <ImageDropzone v-model="poster" aspect="3 / 4" max-width="100%" title="Upload bukti transaksi" @uploading="uploading = $event" />
      <label class="adm-label mt-4" for="t-ket">Keterangan</label>
      <textarea id="t-ket" v-model="keterangan" rows="3" class="adm-textarea" placeholder="Contoh: Pembeli akun YARIZ-004, transaksi lewat rekber" />
      <button type="submit" class="adm-btn adm-btn-primary mt-4 w-full" :disabled="submitting || uploading">
        <span v-if="submitting || uploading" class="adm-spin" style="border-top-color: #fff" />
        {{ submitting ? 'Menyimpan…' : uploading ? 'Menunggu upload…' : 'Tambah testimoni' }}
      </button>
    </form>

    <section>
      <div class="mb-3 flex items-baseline justify-between">
        <h2 class="adm-h3">Semua testimoni</h2>
        <span class="adm-num text-sm" style="color: var(--a-muted)">{{ testiList.length }}</span>
      </div>
      <div v-if="loading" class="grid grid-cols-2 gap-3 sm:grid-cols-3"><div v-for="i in 6" :key="i" class="adm-skel aspect-[3/4]" /></div>
      <div v-else-if="!testiList.length" class="adm-card adm-empty">Belum ada testimoni. Tambahkan dari form di samping.</div>
      <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <article v-for="t in testiList" :key="t.id" class="adm-card overflow-hidden">
          <div class="relative aspect-[3/4]" style="background: var(--a-panel-2)">
            <img :src="t.poster" :alt="t.keterangan" class="h-full w-full object-cover" loading="lazy" />
          </div>
          <div class="flex items-start gap-2 p-2.5">
            <p class="line-clamp-2 min-w-0 flex-1 text-xs leading-snug" style="color: var(--a-muted)">{{ t.keterangan }}</p>
            <button class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm !h-7 !w-7" style="color: var(--a-bad)" aria-label="Hapus testimoni" @click="handleDelete(t)"><BIcon name="trash3" :size="13" /></button>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
