<script setup>
import { ref } from 'vue'
import { changePassword, resetStok, resetTesti, saveSetting, uploadImage } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import { useSettings } from '@/composables/useSettings'

const toast = useToast()
const { settings, refetch } = useSettings()

// ---------------------------------------------------------------------------
// Nomor WhatsApp
// ---------------------------------------------------------------------------
const waNumber = ref('')
const savingWa = ref(false)

// Sinkronkan input dengan settings begitu ter-fetch (settings.value bisa
// masih kosong saat komponen pertama render sebelum fetch selesai).
function syncWaFromSettings() {
  waNumber.value = settings.value.wa_number || ''
}
syncWaFromSettings()
setTimeout(syncWaFromSettings, 400) // fallback kalau fetch belum selesai saat mount

async function handleSaveWa() {
  const clean = waNumber.value.replace(/\D/g, '')
  if (clean.length < 10) {
    toast.error('Nomor WA tidak valid. Format: 628xxxxxxxxxx (tanpa +/spasi).')
    return
  }
  savingWa.value = true
  try {
    await saveSetting('wa_number', clean)
    toast.success('Nomor WhatsApp berhasil disimpan!')
    refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingWa.value = false
  }
}

// ---------------------------------------------------------------------------
// Sosial media
// ---------------------------------------------------------------------------
const socials = ref([])
function syncSocialsFromSettings() {
  socials.value = (settings.value.socials || []).map((s) => ({ ...s }))
}
syncSocialsFromSettings()
setTimeout(syncSocialsFromSettings, 400)

const savingSocials = ref(false)

function addSocial() {
  socials.value.push({ name: '', url: '' })
}
function removeSocial(i) {
  socials.value.splice(i, 1)
}
async function handleSaveSocials() {
  savingSocials.value = true
  try {
    await saveSetting('socials', socials.value.filter((s) => s.name && s.url))
    toast.success('Link sosial media berhasil disimpan!')
    refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingSocials.value = false
  }
}

// ---------------------------------------------------------------------------
// Banner Hero (untuk MorphSlider di Home)
// ---------------------------------------------------------------------------
const banners = ref([])
function syncBannersFromSettings() {
  banners.value = (settings.value.hero_banners || []).map((b) => ({ image: b.image || b.url || '', link: b.link || b.href || '' }))
}
syncBannersFromSettings()
setTimeout(syncBannersFromSettings, 400)

const savingBanners = ref(false)
const uploadingBannerIndex = ref(null)

function addBanner() {
  banners.value.push({ image: '', link: '' })
}
function removeBanner(i) {
  banners.value.splice(i, 1)
}
async function handleBannerUpload(e, i) {
  const file = e.target.files?.[0]
  if (!file) return
  uploadingBannerIndex.value = i
  try {
    const res = await uploadImage(file)
    banners.value[i].image = res.data.url
  } catch (err) {
    toast.error(err.message || 'Upload gagal.')
  } finally {
    uploadingBannerIndex.value = null
  }
}
async function handleSaveBanners() {
  const invalid = banners.value.some((b) => !b.image)
  if (invalid) {
    toast.error('Semua banner wajib punya gambar.')
    return
  }
  savingBanners.value = true
  try {
    await saveSetting('hero_banners', banners.value)
    toast.success('Banner hero berhasil disimpan!')
    refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingBanners.value = false
  }
}

// ---------------------------------------------------------------------------
// Filter kategori (gambar per status, dipakai di halaman Beli)
// ---------------------------------------------------------------------------
const STATUS_OPTIONS = ['all', 'Tersedia', 'Ter-DP', 'Terjual']
const kategoriFilters = ref([])
function syncKategoriFromSettings() {
  // Pastikan selalu ada slot untuk tiap status, walau belum di-set gambarnya.
  const existing = settings.value.kategori_filters || []
  kategoriFilters.value = STATUS_OPTIONS.map((status) => {
    const found = existing.find((f) => f.status === status)
    return { status, image: found?.image || '' }
  })
}
syncKategoriFromSettings()
setTimeout(syncKategoriFromSettings, 400)

const savingKategori = ref(false)
const uploadingKategoriStatus = ref(null)

async function handleKategoriUpload(e, status) {
  const file = e.target.files?.[0]
  if (!file) return
  uploadingKategoriStatus.value = status
  try {
    const res = await uploadImage(file)
    const item = kategoriFilters.value.find((f) => f.status === status)
    if (item) item.image = res.data.url
  } catch (err) {
    toast.error(err.message || 'Upload gagal.')
  } finally {
    uploadingKategoriStatus.value = null
  }
}
async function handleSaveKategori() {
  savingKategori.value = true
  try {
    // Cuma simpan yang benar-benar sudah diisi gambar (biar BeliView fallback
    // otomatis ke tombol teks untuk status yang belum diset).
    await saveSetting('kategori_filters', kategoriFilters.value.filter((f) => f.image))
    toast.success('Gambar filter kategori berhasil disimpan!')
    refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingKategori.value = false
  }
}

// ---------------------------------------------------------------------------
// Password & zona berbahaya (sudah ada sebelumnya)
// ---------------------------------------------------------------------------
const newPassword = ref('')
const submittingPassword = ref(false)

async function handleChangePassword() {
  if (newPassword.value.length < 8) {
    toast.error('Password minimal 8 karakter.')
    return
  }
  submittingPassword.value = true
  try {
    await changePassword(newPassword.value)
    toast.success('Password berhasil diubah!')
    newPassword.value = ''
  } catch (e) {
    toast.error(e.message)
  } finally {
    submittingPassword.value = false
  }
}

async function handleResetStok() {
  if (!confirm('Yakin kosongkan SEMUA data stok? Aksi ini tidak bisa dibatalkan.')) return
  try {
    await resetStok()
    toast.success('Data stok berhasil dikosongkan.')
  } catch (e) {
    toast.error(e.message)
  }
}

async function handleResetTesti() {
  if (!confirm('Yakin kosongkan SEMUA testimoni? Aksi ini tidak bisa dibatalkan.')) return
  try {
    await resetTesti()
    toast.success('Data testimoni berhasil dikosongkan.')
  } catch (e) {
    toast.error(e.message)
  }
}
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <h2 class="font-display text-xl font-semibold text-app">Pengaturan</h2>

    <!-- Nomor WhatsApp -->
    <div class="rounded-2xl border border-app bg-surface p-5">
      <div class="text-sm font-semibold text-app">Nomor WhatsApp Admin</div>
      <p class="mt-1 text-xs text-app-muted">Dipakai untuk semua tombol "Chat Admin" di seluruh halaman.</p>
      <input
        v-model="waNumber"
        type="text"
        placeholder="Contoh: 6281234567890"
        class="mt-3 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app"
      />
      <button :disabled="savingWa" class="mt-3 px-4 py-2 text-sm font-semibold disabled:opacity-50 btn-brand" @click="handleSaveWa">
        {{ savingWa ? 'Menyimpan...' : 'Simpan Nomor' }}
      </button>
    </div>

    <!-- Sosial media -->
    <div class="rounded-2xl border border-app bg-surface p-5">
      <div class="text-sm font-semibold text-app">Link Sosial Media</div>
      <p class="mt-1 text-xs text-app-muted">Ditampilkan di section sosmed Home. Nama boleh: TikTok, Instagram, WA Channel, Grup WA, dll.</p>
      <div class="mt-3 space-y-2">
        <div v-for="(s, i) in socials" :key="i" class="flex gap-2">
          <input v-model="s.name" placeholder="Nama (TikTok)" class="w-24 min-w-0 shrink-0 rounded-xl border border-app bg-app-soft px-3 py-2 text-sm text-app sm:w-32" />
          <input v-model="s.url" placeholder="https://..." class="min-w-0 flex-1 rounded-xl border border-app bg-app-soft px-3 py-2 text-sm text-app" />
          <button class="shrink-0 rounded-xl px-3 text-sm text-red-500" @click="removeSocial(i)" aria-label="Hapus link">✕</button>
        </div>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="rounded-xl border border-app px-3 py-2 text-xs font-medium text-app" @click="addSocial">+ Tambah</button>
        <button :disabled="savingSocials" class="px-4 py-2 text-sm font-semibold disabled:opacity-50 btn-brand" @click="handleSaveSocials">
          {{ savingSocials ? 'Menyimpan...' : 'Simpan Sosmed' }}
        </button>
      </div>
    </div>

    <!-- Banner Hero -->
    <div class="rounded-2xl border border-app bg-surface p-5">
      <div class="text-sm font-semibold text-app">Banner Hero (Home)</div>
      <p class="mt-1 text-xs text-app-muted">Gambar untuk slider banner di halaman Home.</p>
      <div class="mt-3 space-y-4">
        <div v-for="(b, i) in banners" :key="i" class="rounded-xl border border-app p-3">
          <input type="file" accept="image/*" class="w-full min-w-0 text-xs text-app-muted" @change="handleBannerUpload($event, i)" />
          <input v-model="b.link" type="url" placeholder="Link redirect (opsional) https://..." class="mt-2 w-full rounded-xl border border-app bg-app-soft px-3 py-2 text-sm text-app" />
          <div v-if="uploadingBannerIndex === i" class="mt-1 text-xs text-app-muted">Mengupload...</div>
          <img v-if="b.image" :src="b.image" class="mt-2 h-28 w-full rounded-lg object-cover" />
          <button class="mt-2 text-xs font-medium text-red-500" @click="removeBanner(i)">Hapus banner ini</button>
        </div>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="rounded-xl border border-app px-3 py-2 text-xs font-medium text-app" @click="addBanner">+ Tambah Banner</button>
        <button :disabled="savingBanners" class="px-4 py-2 text-sm font-semibold disabled:opacity-50 btn-brand" @click="handleSaveBanners">
          {{ savingBanners ? 'Menyimpan...' : 'Simpan Banner' }}
        </button>
      </div>
    </div>

    <!-- Filter Kategori -->
    <div class="rounded-2xl border border-app bg-surface p-5">
      <div class="text-sm font-semibold text-app">Gambar Filter Kategori (Beli)</div>
      <p class="mt-1 text-xs text-app-muted">Opsional. Kalau tidak diisi, filter tampil sebagai tombol teks biasa.</p>
      <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="f in kategoriFilters" :key="f.status" class="rounded-xl border border-app p-2 text-center">
          <div class="text-xs font-medium text-app-muted">{{ f.status === 'all' ? 'Semua' : f.status }}</div>
          <img v-if="f.image" :src="f.image" class="mx-auto mt-1 h-16 w-full rounded-lg object-cover" />
          <input type="file" accept="image/*" class="mt-1 w-full text-[10px] text-app-muted" @change="handleKategoriUpload($event, f.status)" />
          <div v-if="uploadingKategoriStatus === f.status" class="mt-1 text-[10px] text-app-muted">Uploading...</div>
        </div>
      </div>
      <button :disabled="savingKategori" class="mt-3 px-4 py-2 text-sm font-semibold disabled:opacity-50 btn-brand" @click="handleSaveKategori">
        {{ savingKategori ? 'Menyimpan...' : 'Simpan Filter Kategori' }}
      </button>
    </div>

    <!-- Password -->
    <div class="rounded-2xl border border-app bg-surface p-5">
      <div class="text-sm font-semibold text-app">Ganti Password Admin</div>
      <input
        v-model="newPassword"
        type="password"
        placeholder="Password baru (min. 8 karakter)"
        class="mt-3 w-full rounded-xl border border-app bg-app-soft px-3 py-2.5 text-sm text-app"
      />
      <button :disabled="submittingPassword" class="mt-3 w-full py-2.5 text-sm font-semibold disabled:opacity-50 btn-brand" @click="handleChangePassword">
        Simpan Password
      </button>
    </div>

    <!-- Zona berbahaya -->
    <div class="rounded-2xl border border-red-500/30 bg-surface p-5">
      <div class="text-sm font-semibold text-red-500">Zona Berbahaya</div>
      <p class="mt-1 text-xs text-app-muted">Aksi berikut menghapus data permanen. Gunakan dengan hati-hati.</p>
      <div class="mt-3 flex flex-col gap-2">
        <button class="rounded-xl border border-red-500/40 py-2 text-sm font-medium text-red-500" @click="handleResetStok">
          Kosongkan Semua Stok
        </button>
        <button class="rounded-xl border border-red-500/40 py-2 text-sm font-medium text-red-500" @click="handleResetTesti">
          Kosongkan Semua Testimoni
        </button>
      </div>
    </div>
  </div>
</template>
