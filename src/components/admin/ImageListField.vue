<script setup>
// Banyak gambar (maks N) dengan urutan bisa diubah. Dipakai untuk foto spek pendukung.
import { ref } from 'vue'
import { uploadImage } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import BIcon from '@/components/ui/BIcon.vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  max: { type: Number, default: 10 },
  aspect: { type: String, default: '3 / 4' },
})
const emit = defineEmits(['update:modelValue', 'uploading'])
const toast = useToast()
const input = ref(null)
const pending = ref(0) // jumlah file yang sedang di-upload
const over = ref(false)

async function handleFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'))
  if (!files.length) return
  const room = props.max - props.modelValue.length
  if (room <= 0) {
    toast.error(`Maksimal ${props.max} foto.`)
    return
  }
  const batch = files.slice(0, room)
  if (files.length > room) toast.info(`Hanya ${room} foto pertama yang diambil (maks ${props.max}).`)
  pending.value = batch.length
  emit('uploading', true)
  const urls = [...props.modelValue]
  try {
    for (const f of batch) {
      const res = await uploadImage(f)
      urls.push(res.data.url)
      emit('update:modelValue', [...urls])
      pending.value--
    }
  } catch (e) {
    toast.error(e.message || 'Upload gagal.')
  } finally {
    pending.value = 0
    emit('uploading', false)
    if (input.value) input.value.value = ''
  }
}
function remove(i) {
  const next = [...props.modelValue]
  next.splice(i, 1)
  emit('update:modelValue', next)
}
function move(i, d) {
  const j = i + d
  if (j < 0 || j >= props.modelValue.length) return
  const next = [...props.modelValue]
  ;[next[i], next[j]] = [next[j], next[i]]
  emit('update:modelValue', next)
}
function onDrop(e) {
  over.value = false
  handleFiles(e.dataTransfer?.files)
}
</script>

<template>
  <div>
    <div class="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      <div v-for="(url, i) in modelValue" :key="url" class="adm-thumb" :style="{ aspectRatio: aspect }">
        <img :src="url" :alt="`Foto spek ${i + 1}`" />
        <span class="absolute left-1.5 top-1.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white">{{ i + 1 }}</span>
        <div class="adm-thumb-actions">
          <div class="flex gap-1">
            <button type="button" class="adm-chipbtn" :disabled="i === 0" aria-label="Geser ke kiri" @click="move(i, -1)"><BIcon name="chevron-left" :size="12" /></button>
            <button type="button" class="adm-chipbtn" :disabled="i === modelValue.length - 1" aria-label="Geser ke kanan" @click="move(i, 1)"><BIcon name="chevron-right" :size="12" /></button>
          </div>
          <button type="button" class="adm-chipbtn" data-danger="true" aria-label="Hapus foto" @click="remove(i)"><BIcon name="trash3" :size="12" /></button>
        </div>
      </div>

      <div v-for="n in pending" :key="'p' + n" class="adm-thumb grid place-items-center" :style="{ aspectRatio: aspect }"><span class="adm-spin" /></div>

      <button
        v-if="modelValue.length + pending < max"
        type="button"
        class="adm-drop !p-2"
        :data-over="over"
        :style="{ aspectRatio: aspect }"
        @click="input.click()"
        @dragover.prevent="over = true"
        @dragleave="over = false"
        @drop.prevent="onDrop"
      >
        <BIcon name="plus-lg" :size="20" />
        <span class="text-xs font-semibold" style="color: var(--a-text)">Tambah foto</span>
      </button>
    </div>
    <input ref="input" type="file" accept="image/*" multiple class="hidden" @change="handleFiles($event.target.files)" />
    <p class="adm-hint">{{ modelValue.length }} dari {{ max }} foto · urutan di sini = urutan di halaman detail.</p>
  </div>
</template>
