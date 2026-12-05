<script setup>
import { ref, watch } from 'vue'
import { saveStok, uploadImage } from '@/lib/api'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  editItem: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue', 'saved'])
const toast = useToast()

const STATUSES = ['Tersedia', 'Ter-DP', 'Terjual']
const MAX_SHOTS = 10

const form = ref(emptyForm())
const uploadingPoster = ref(false)
const uploadingShots = ref(false)
const submitting = ref(false)

function emptyForm() {
  return {
    kode: '', harga: '', status: 'Tersedia',
    spekRingkas: '', spekLengkap: '', dataAwal: '',
    poster: '', screenshots: [],
  }
}

watch(
  () => props.editItem,
  (val) => {
    if (val) {
      form.value = {
        kode: val.kode, harga: val.harga, status: val.status,
        spekRingkas: val.spekRingkas, spekLengkap: val.spekLengkap,
        dataAwal: val.dataAwal, poster: val.poster,
        screenshots: [...(val.screenshots || [])],
      }
    } else {
      form.value = emptyForm()
    }
  },
  { immediate: true }
)

async function handlePosterUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploadingPoster.value = true
  try {
    const res = await uploadImage(file)
    form.value.poster = res.data.url
    toast.success('Poster utama berhasil diupload.')
  } catch (err) {
    toast.error(err.message || 'Upload poster gagal.')
  } finally {
    uploadingPoster.value = false
    e.target.value = ''
  }
}

async function handleShotsUpload(e) {
  const files = Array.from(e.target.files || [])
  if (!files.length) return
  const room = MAX_SHOTS - form.value.screenshots.length
  if (room <= 0) {
    toast.error(`Maksimal ${MAX_SHOTS} foto spek.`)
    e.target.value = ''
    return
  }
  const batch = files.slice(0, room)
  uploadingShots.value = true
  try {
    for (const file of batch) {
      const res = await uploadImage(file)
      form.value.screenshots.push(res.data.url)
    }
    toast.success(`${batch.length} foto spek ditambahkan.`)
  } catch (err) {
    toast.error(err.message || 'Upload foto spek gagal.')
  } finally {
    uploadingShots.value = false
    e.target.value = ''
  }
}

function removeShot(i) {
  form.value.screenshots.splice(i, 1)
}

async function handleSubmit() {
  if (!form.value.poster) {
    toast.error('Poster utama wajib diupload.')
    return
  }
  submitting.value = true
  try {
    const shots = form.value.screenshots.length ? form.value.screenshots : [form.value.poster]
    const payload = {
      ...form.value,
      screenshots: shots.slice(0, MAX_SHOTS),
      harga: Number(form.value.harga),
      isEdit: !!props.editItem,
      id: props.editItem?.id,
    }
    await saveStok(payload)
    toast.success(props.editItem ? 'Stok berhasil diperbarui!' : 'Stok berhasil ditambahkan!')
    emit('saved')
    emit('update:modelValue', false)
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan stok.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="modelValue"
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
      @click.self="emit('update:modelValue', false)"
    >
      <div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-app bg-surface p-6 shadow-2xl">
        <h2 class="font-display text-lg font-semibold text-app">
          {{ editItem ? 'Edit Stok' : 'Tambah Stok Baru' }}
        </h2>

        <form class="mt-5 space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label class="text-xs font-medium text-app-muted">Kode Akun</label>
            <input v-model="form.kode" :disabled="!!editItem" type="text" required class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app disabled:opacity-60" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs font-medium text-app-muted">Harga (Rp)</label>
              <input v-model="form.harga" type="number" required min="1" class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app" />
            </div>
            <div>
              <label class="text-xs font-medium text-app-muted">Status</label>
              <select v-model="form.status" class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app">
                <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>
          </div>
          <div>
            <label class="text-xs font-medium text-app-muted">Spek Ringkas</label>
            <input v-model="form.spekRingkas" type="text" required class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app" />
          </div>
          <div>
            <label class="text-xs font-medium text-app-muted">Spek Lengkap (teks)</label>
            <textarea v-model="form.spekLengkap" required rows="3" class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app"></textarea>
          </div>
          <div>
            <label class="text-xs font-medium text-app-muted">Data Awal (email/bind)</label>
            <input v-model="form.dataAwal" type="text" required class="mt-1 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app" />
          </div>

          <div>
            <label class="text-xs font-medium text-app-muted">Poster utama (wajib)</label>
            <input type="file" accept="image/*" class="mt-1 w-full text-sm text-app-muted" @change="handlePosterUpload" />
            <div v-if="uploadingPoster" class="mt-1 text-xs text-app-muted">Mengupload poster…</div>
            <img v-if="form.poster" :src="form.poster" class="mt-2 h-28 w-auto rounded-lg object-cover" />
          </div>

          <div>
            <label class="text-xs font-medium text-app-muted">
              Foto spek lengkap (maks {{ MAX_SHOTS }}) — {{ form.screenshots.length }}/{{ MAX_SHOTS }}
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              class="mt-1 w-full text-sm text-app-muted"
              :disabled="form.screenshots.length >= MAX_SHOTS"
              @change="handleShotsUpload"
            />
            <div v-if="uploadingShots" class="mt-1 text-xs text-app-muted">Mengupload foto spek…</div>
            <div v-if="form.screenshots.length" class="mt-2 flex flex-wrap gap-2">
              <div v-for="(url, i) in form.screenshots" :key="url + i" class="relative">
                <img :src="url" class="h-16 w-16 rounded-lg object-cover" />
                <button
                  type="button"
                  class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white"
                  @click="removeShot(i)"
                >✕</button>
              </div>
            </div>
          </div>

          <div class="flex gap-3 pt-2">
            <button type="button" class="flex-1 py-2.5 text-sm btn-ghost" @click="emit('update:modelValue', false)">Batal</button>
            <button type="submit" :disabled="submitting || uploadingPoster || uploadingShots" class="flex-1 py-2.5 text-sm disabled:opacity-50 btn-brand">
              {{ submitting ? 'Menyimpan…' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>
