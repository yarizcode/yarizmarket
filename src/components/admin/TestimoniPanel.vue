<script setup>
import { ref } from 'vue'
import { useTestimoni } from '@/composables/useTestimoni'
import { saveTesti, deleteTesti, uploadImage } from '@/lib/api'
import { useToast } from '@/composables/useToast'

const { testiList, loading, refetch } = useTestimoni()
const toast = useToast()

const poster = ref('')
const keterangan = ref('')
const uploading = ref(false)
const submitting = ref(false)

async function handleUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const res = await uploadImage(file)
    poster.value = res.data.url
  } catch (err) {
    toast.error(err.message || 'Upload gagal.')
  } finally {
    uploading.value = false
  }
}

async function handleSubmit() {
  if (!poster.value || !keterangan.value) {
    toast.error('Poster dan keterangan wajib diisi.')
    return
  }
  submitting.value = true
  try {
    await saveTesti({ poster: poster.value, keterangan: keterangan.value })
    toast.success('Testimoni ditambahkan!')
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
  if (!confirm('Hapus testimoni ini?')) return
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
  <div>
    <h2 class="font-display text-xl font-semibold text-app">Testimoni</h2>

    <form class="mt-5 max-w-md space-y-3 rounded-2xl border border-app bg-surface p-5" @submit.prevent="handleSubmit">
      <div>
        <label class="text-xs font-medium text-app-muted">Poster Transaksi</label>
        <input type="file" accept="image/*" class="mt-1 w-full text-sm text-app-muted" @change="handleUpload" />
        <div v-if="uploading" class="mt-1 text-xs text-app-muted">Mengupload...</div>
        <img v-if="poster" :src="poster" class="mt-2 h-32 w-24 rounded-lg object-cover" />
      </div>
      <div>
        <label class="text-xs font-medium text-app-muted">Keterangan</label>
        <textarea v-model="keterangan" rows="2" class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app"></textarea>
      </div>
      <button type="submit" :disabled="submitting || uploading" class="w-full py-2.5 text-sm font-semibold disabled:opacity-50 btn-brand">
        {{ submitting ? 'Menyimpan...' : 'Tambah Testimoni' }}
      </button>
    </form>

    <div v-if="loading" class="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
      <div v-for="i in 4" :key="i" class="aspect-[3/4] animate-pulse rounded-xl bg-surface-2" />
    </div>
    <div v-else class="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
      <div v-for="item in testiList" :key="item.id" class="group relative overflow-hidden rounded-xl border border-app">
        <img :src="item.poster" class="aspect-[3/4] w-full object-cover" />
        <button
          class="absolute right-1 top-1 rounded-full bg-red-500 px-2 py-1 text-[10px] font-semibold text-white opacity-100 transition-opacity focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
          @click="handleDelete(item)"
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
</template>
