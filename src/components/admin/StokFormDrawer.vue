<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { saveStok } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import BIcon from '@/components/ui/BIcon.vue'
import ImageDropzone from './ImageDropzone.vue'
import ImageListField from './ImageListField.vue'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  editItem: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue', 'saved'])
const toast = useToast()
const { confirm } = useConfirm()

const STATUSES = [
  { key: 'Tersedia', tone: 'ok' },
  { key: 'Ter-DP', tone: 'warn' },
  { key: 'Terjual', tone: 'bad' },
]
const MAX_SPEK = 10

const empty = () => ({ kode: '', harga: '', status: 'Tersedia', spekRingkas: '', spekLengkap: '', dataAwal: '', poster: '', spek: [] })
const form = ref(empty())
const snapshot = ref('')
const uploading = ref(0)
const submitting = ref(false)

// Muat data setiap drawer dibuka
watch(
  () => [props.modelValue, props.editItem],
  ([open, item]) => {
    if (!open) return
    form.value = item
      ? {
          kode: item.kode,
          harga: new Intl.NumberFormat('id-ID').format(item.harga),
          status: item.status,
          spekRingkas: item.spekRingkas,
          spekLengkap: item.spekLengkap,
          dataAwal: item.dataAwal,
          poster: item.poster,
          // data lama otomatis mengisi foto spek dengan posternya sendiri — dibuang
          spek: (item.screenshots || []).filter((u) => u && u !== item.poster),
        }
      : empty()
    snapshot.value = JSON.stringify(form.value)
  },
  { immediate: true }
)

watch(
  () => props.modelValue,
  (open) => {
    document.documentElement.classList.toggle('no-scroll', open)
    if (open) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  }
)
onUnmounted(() => {
  document.documentElement.classList.remove('no-scroll')
  window.removeEventListener('keydown', onKey)
})
function onKey(e) {
  if (e.key === 'Escape') requestClose()
}

const dirty = computed(() => JSON.stringify(form.value) !== snapshot.value)
async function requestClose() {
  if (submitting.value) return
  if (dirty.value) {
    const ok = await confirm({ title: 'Buang perubahan?', message: 'Isian yang belum disimpan akan hilang.', confirmText: 'Buang', danger: true })
    if (!ok) return
  }
  emit('update:modelValue', false)
}

function onHarga(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 11)
  form.value.harga = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''
}

async function handleSubmit() {
  const harga = Number(String(form.value.harga).replace(/\D/g, ''))
  if (!form.value.poster) return toast.error('Poster wajib diupload.')
  if (!harga) return toast.error('Harga wajib diisi.')
  submitting.value = true
  try {
    await saveStok({
      kode: form.value.kode.trim(),
      harga,
      status: form.value.status,
      spekRingkas: form.value.spekRingkas,
      spekLengkap: form.value.spekLengkap,
      dataAwal: form.value.dataAwal,
      poster: form.value.poster,
      screenshots: form.value.spek, // foto spek pendukung (opsional)
      isEdit: !!props.editItem,
      id: props.editItem?.id,
    })
    toast.success(props.editItem ? 'Stok diperbarui.' : 'Stok ditambahkan.')
    snapshot.value = JSON.stringify(form.value)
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
  <Teleport to="body">
    <Transition name="adm-drawer">
      <div v-if="modelValue" class="adm">
        <div class="adm-overlay" @click="requestClose" />
        <form class="adm-drawer" role="dialog" aria-modal="true" :aria-label="editItem ? 'Ubah stok' : 'Tambah stok'" @submit.prevent="handleSubmit">
          <div class="adm-drawer-head">
            <div class="min-w-0">
              <h2 class="text-lg font-bold">{{ editItem ? `Ubah ${editItem.kode}` : 'Tambah stok baru' }}</h2>
              <p class="adm-muted text-xs">Poster tampil di katalog. Foto spek pendukung hanya di halaman detail.</p>
            </div>
            <button type="button" class="adm-btn adm-btn-ghost adm-btn-icon" aria-label="Tutup" @click="requestClose"><BIcon name="x-lg" :size="15" /></button>
          </div>

          <div class="adm-drawer-body">
            <!-- Info akun -->
            <section class="adm-section">
              <h3 class="adm-section-title">Info akun</h3>
              <div class="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="adm-label" for="f-kode">Kode akun</label>
                  <input id="f-kode" v-model="form.kode" :disabled="!!editItem" required class="adm-input" placeholder="YARIZ-011" autocomplete="off" />
                  <p class="adm-hint">Jadi alamat halaman: /beli/{{ form.kode || 'KODE' }}{{ editItem ? ' · tidak bisa diubah' : '' }}</p>
                </div>
                <div>
                  <label class="adm-label" for="f-harga">Harga</label>
                  <div class="adm-affix">
                    <span>Rp</span>
                    <input id="f-harga" :value="form.harga" inputmode="numeric" required class="adm-input adm-num" placeholder="150.000" @input="onHarga" />
                  </div>
                </div>
              </div>
              <div class="mt-4">
                <span class="adm-label">Status</span>
                <div class="adm-seg" role="group" aria-label="Status">
                  <button v-for="s in STATUSES" :key="s.key" type="button" :aria-pressed="form.status === s.key" @click="form.status = s.key">
                    <span class="adm-dot" :data-tone="s.tone" /> {{ s.key }}
                  </button>
                </div>
              </div>
            </section>

            <!-- Deskripsi -->
            <section class="adm-section">
              <h3 class="adm-section-title">Deskripsi</h3>
              <div class="mt-3 space-y-4">
                <div>
                  <label class="adm-label" for="f-ringkas">Spek ringkas</label>
                  <input id="f-ringkas" v-model="form.spekRingkas" required class="adm-input" placeholder="Mythic Glory · 80+ skin · 45 legend" />
                  <p class="adm-hint">Satu baris, tampil di kartu katalog.</p>
                </div>
                <div>
                  <label class="adm-label" for="f-lengkap">Spek lengkap</label>
                  <textarea id="f-lengkap" v-model="form.spekLengkap" required rows="6" class="adm-textarea" placeholder="Rank: Mythic Glory&#10;Hero: 120+&#10;Skin: 80+&#10;Win rate: 62%" />
                  <p class="adm-hint">Satu info per baris dengan format “Label: isi” — otomatis ditata rapi di halaman detail.</p>
                </div>
                <div>
                  <label class="adm-label" for="f-awal">Data awal / bind</label>
                  <input id="f-awal" v-model="form.dataAwal" required class="adm-input" placeholder="Moonton + Gmail" />
                </div>
              </div>
            </section>

            <!-- Poster -->
            <section class="adm-section">
              <h3 class="adm-section-title">Poster <span class="font-normal" style="color: var(--a-bad)">· wajib</span></h3>
              <p class="adm-hint mb-3">Tampil di katalog, carousel Home, dan sebagai gambar utama di halaman detail. Rasio 4:5 paling pas.</p>
              <ImageDropzone v-model="form.poster" aspect="4 / 5" max-width="13rem" title="Upload poster" @uploading="uploading += $event ? 1 : -1" />
            </section>

            <!-- Foto spek pendukung -->
            <section class="adm-section">
              <h3 class="adm-section-title">Foto spek pendukung <span class="font-normal" style="color: var(--a-faint)">· opsional</span></h3>
              <p class="adm-hint mb-3">Screenshot profil, hero, skin, dan sebagainya. Hanya tampil di halaman detail stok, bukan di katalog.</p>
              <ImageListField v-model="form.spek" :max="MAX_SPEK" @uploading="uploading += $event ? 1 : -1" />
            </section>
          </div>

          <div class="adm-drawer-foot">
            <button type="button" class="adm-btn flex-1" @click="requestClose">Batal</button>
            <button type="submit" class="adm-btn adm-btn-primary flex-[1.4]" :disabled="submitting || uploading > 0">
              <span v-if="submitting || uploading > 0" class="adm-spin" style="border-top-color: #fff" />
              {{ submitting ? 'Menyimpan…' : uploading > 0 ? 'Menunggu upload…' : editItem ? 'Simpan perubahan' : 'Tambah stok' }}
            </button>
          </div>
        </form>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.adm-drawer-enter-active, .adm-drawer-leave-active { transition: opacity 0.2s ease; }
.adm-drawer-enter-active .adm-drawer, .adm-drawer-leave-active .adm-drawer { transition: transform 0.28s cubic-bezier(0.22, 0.8, 0.2, 1); }
.adm-drawer-enter-from, .adm-drawer-leave-to { opacity: 0; }
.adm-drawer-enter-from .adm-drawer, .adm-drawer-leave-to .adm-drawer { transform: translateX(100%); }
@media (max-width: 639px) {
  .adm-drawer { border-left: 0; }
  .adm-drawer-enter-from .adm-drawer, .adm-drawer-leave-to .adm-drawer { transform: translateY(100%); }
}
</style>
