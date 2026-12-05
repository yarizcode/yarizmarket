<script setup>
// Satu gambar: klik atau tarik-lepas file. Dipakai untuk poster stok & poster testimoni.
import { ref } from 'vue'
import { uploadImage } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import BIcon from '@/components/ui/BIcon.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  aspect: { type: String, default: '4 / 5' },
  title: { type: String, default: 'Tarik gambar ke sini' },
  hint: { type: String, default: 'atau klik untuk memilih file' },
  maxWidth: { type: String, default: '14rem' },
})
const emit = defineEmits(['update:modelValue', 'uploading'])
const toast = useToast()
const input = ref(null)
const busy = ref(false)
const over = ref(false)

async function handle(file) {
  if (!file) return
  if (!file.type.startsWith('image/')) {
    toast.error('File harus berupa gambar.')
    return
  }
  busy.value = true
  emit('uploading', true)
  try {
    const res = await uploadImage(file)
    emit('update:modelValue', res.data.url)
  } catch (e) {
    toast.error(e.message || 'Upload gagal.')
  } finally {
    busy.value = false
    emit('uploading', false)
    if (input.value) input.value.value = ''
  }
}
function onDrop(e) {
  over.value = false
  handle(e.dataTransfer?.files?.[0])
}
</script>

<template>
  <div :style="{ maxWidth }">
    <div v-if="modelValue" class="adm-thumb" :style="{ aspectRatio: aspect }">
      <img :src="modelValue" alt="Pratinjau gambar" />
      <div v-if="busy" class="absolute inset-0 grid place-items-center bg-black/55"><span class="adm-spin" /></div>
      <div class="adm-thumb-actions">
        <button type="button" class="adm-chipbtn" title="Ganti gambar" aria-label="Ganti gambar" @click="input.click()"><BIcon name="arrow-repeat" :size="13" /></button>
        <button type="button" class="adm-chipbtn" data-danger="true" title="Hapus gambar" aria-label="Hapus gambar" @click="emit('update:modelValue', '')"><BIcon name="trash3" :size="13" /></button>
      </div>
    </div>
    <button
      v-else
      type="button"
      class="adm-drop"
      :data-over="over"
      :style="{ aspectRatio: aspect }"
      :disabled="busy"
      @click="input.click()"
      @dragover.prevent="over = true"
      @dragleave="over = false"
      @drop.prevent="onDrop"
    >
      <span v-if="busy" class="adm-spin" />
      <template v-else>
        <BIcon name="cloud-arrow-up" :size="24" />
        <span class="font-semibold" style="color: var(--a-text)">{{ title }}</span>
        <span class="text-xs">{{ hint }}</span>
      </template>
    </button>
    <input ref="input" type="file" accept="image/*" class="hidden" @change="handle($event.target.files?.[0])" />
  </div>
</template>
