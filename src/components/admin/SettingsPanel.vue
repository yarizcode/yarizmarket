<script setup>
import { ref, computed, watch } from 'vue'
import { changePassword, resetStok, resetTesti, saveSetting } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import { useSettings, waLink } from '@/composables/useSettings'
import BIcon from '@/components/ui/BIcon.vue'
import ImageDropzone from './ImageDropzone.vue'

const toast = useToast()
const { confirm } = useConfirm()
const { settings, refetch } = useSettings()

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// ---------- WhatsApp ----------
const waNumber = ref('')
const savingWa = ref(false)
const waDirty = computed(() => waNumber.value.replace(/\D/g, '') !== (settings.value.wa_number || ''))
async function saveWa() {
  const clean = waNumber.value.replace(/\D/g, '')
  if (clean.length < 10) return toast.error('Nomor WA tidak valid. Format: 628xxxxxxxxxx (tanpa + atau spasi).')
  savingWa.value = true
  try {
    await saveSetting('wa_number', clean)
    toast.success('Nomor WhatsApp disimpan.')
    await refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingWa.value = false
  }
}

// ---------- Sosial media ----------
const socials = ref([])
const savingSocials = ref(false)
const cleanSocials = computed(() => socials.value.filter((s) => s.name?.trim() && s.url?.trim()).map((s) => ({ name: s.name.trim(), url: s.url.trim() })))
const socialsDirty = computed(() => !same(cleanSocials.value, settings.value.socials || []))
async function saveSocials() {
  savingSocials.value = true
  try {
    await saveSetting('socials', cleanSocials.value)
    toast.success('Sosial media disimpan.')
    await refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingSocials.value = false
  }
}

// ---------- Banner ----------
const banners = ref([])
const savingBanners = ref(false)
const bannerUploading = ref(false)
const newBanner = ref('')
const cleanBanners = computed(() => banners.value.map((b) => ({ image: b.image, link: (b.link || '').trim() })))
const bannersDirty = computed(() =>
  !same(cleanBanners.value, (settings.value.hero_banners || []).map((b) => ({ image: b.image || b.url || '', link: b.link || b.href || '' })))
)
watch(newBanner, (url) => {
  if (url) {
    banners.value.push({ image: url, link: '' })
    newBanner.value = ''
  }
})
function moveBanner(i, d) {
  const j = i + d
  if (j < 0 || j >= banners.value.length) return
  ;[banners.value[i], banners.value[j]] = [banners.value[j], banners.value[i]]
}
async function saveBanners() {
  savingBanners.value = true
  try {
    await saveSetting('hero_banners', cleanBanners.value)
    toast.success('Banner disimpan.')
    await refetch()
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingBanners.value = false
  }
}

// Sinkronkan isian dengan data server (saat pertama muat & setelah simpan)
watch(
  settings,
  (s) => {
    waNumber.value = s.wa_number || ''
    socials.value = (s.socials || []).map((x) => ({ ...x }))
    banners.value = (s.hero_banners || []).map((b) => ({ image: b.image || b.url || '', link: b.link || b.href || '' })).filter((b) => b.image)
  },
  { immediate: true, deep: true }
)

// ---------- Password ----------
const newPassword = ref('')
const showPw = ref(false)
const savingPw = ref(false)
async function savePassword() {
  if (newPassword.value.length < 8) return toast.error('Password minimal 8 karakter.')
  savingPw.value = true
  try {
    await changePassword(newPassword.value)
    toast.success('Password diubah.')
    newPassword.value = ''
  } catch (e) {
    toast.error(e.message)
  } finally {
    savingPw.value = false
  }
}

// ---------- Zona berbahaya ----------
async function danger(kind) {
  const isStok = kind === 'stok'
  const ok = await confirm({
    title: isStok ? 'Kosongkan semua stok?' : 'Kosongkan semua testimoni?',
    message: 'Data dihapus permanen dan tidak bisa dikembalikan.',
    confirmText: 'Ya, kosongkan',
    danger: true,
  })
  if (!ok) return
  try {
    await (isStok ? resetStok() : resetTesti())
    toast.success(isStok ? 'Semua stok dikosongkan.' : 'Semua testimoni dikosongkan.')
  } catch (e) {
    toast.error(e.message)
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- WhatsApp -->
    <section class="adm-card adm-setting">
      <div>
        <h2 class="adm-h3">WhatsApp admin</h2>
        <p class="adm-hint">Dipakai semua tombol “Chat Admin” di situs.</p>
      </div>
      <div class="max-w-md">
        <label class="adm-label" for="s-wa">Nomor</label>
        <input id="s-wa" v-model="waNumber" inputmode="numeric" class="adm-input adm-num" placeholder="6281234567890" @keydown.enter.prevent="saveWa" />
        <p class="adm-hint">Awali dengan kode negara, tanpa tanda + atau spasi.</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <button class="adm-btn adm-btn-primary" :disabled="!waDirty || savingWa" @click="saveWa">{{ savingWa ? 'Menyimpan…' : 'Simpan nomor' }}</button>
          <a v-if="waNumber.replace(/\D/g, '').length >= 10" :href="waLink(waNumber, 'Tes dari panel admin')" target="_blank" rel="noopener" class="adm-btn"><BIcon name="whatsapp" :size="15" /> Coba link</a>
        </div>
      </div>
    </section>

    <!-- Banner -->
    <section class="adm-card adm-setting">
      <div>
        <h2 class="adm-h3">Banner Home</h2>
        <p class="adm-hint">Slider di halaman utama. Rasio lebar 16:9 sampai 3:1 paling pas; banner pertama menentukan tinggi kotak.</p>
      </div>
      <div>
        <ul v-if="banners.length" class="space-y-3">
          <li v-for="(b, i) in banners" :key="b.image + i" class="flex gap-3 rounded-xl border p-2.5" style="border-color: var(--a-line)">
            <div class="adm-thumb w-32 shrink-0 self-start sm:w-44" style="aspect-ratio: 16 / 7"><img :src="b.image" :alt="`Banner ${i + 1}`" /></div>
            <div class="min-w-0 flex-1">
              <label class="adm-label !mb-1 !text-xs" :for="`bl-${i}`">Link saat diklik (opsional)</label>
              <input :id="`bl-${i}`" v-model="b.link" type="url" class="adm-input" placeholder="https://…" />
              <div class="mt-2 flex items-center gap-1">
                <span class="mr-auto text-xs" style="color: var(--a-faint)">Urutan {{ i + 1 }}</span>
                <button class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm" :disabled="i === 0" aria-label="Naikkan" @click="moveBanner(i, -1)"><BIcon name="chevron-up" :size="14" /></button>
                <button class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm" :disabled="i === banners.length - 1" aria-label="Turunkan" @click="moveBanner(i, 1)"><BIcon name="chevron-down" :size="14" /></button>
                <button class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm" style="color: var(--a-bad)" aria-label="Hapus banner" @click="banners.splice(i, 1)"><BIcon name="trash3" :size="14" /></button>
              </div>
            </div>
          </li>
        </ul>
        <div class="mt-3 max-w-sm">
          <ImageDropzone v-model="newBanner" aspect="16 / 6" max-width="100%" title="Tambah banner" hint="Tarik gambar atau klik" @uploading="bannerUploading = $event" />
        </div>
        <button class="adm-btn adm-btn-primary mt-4" :disabled="!bannersDirty || savingBanners || bannerUploading" @click="saveBanners">
          {{ savingBanners ? 'Menyimpan…' : 'Simpan banner' }}
        </button>
      </div>
    </section>

    <!-- Sosial media -->
    <section class="adm-card adm-setting">
      <div>
        <h2 class="adm-h3">Sosial media</h2>
        <p class="adm-hint">Tampil sebagai deretan tombol di bawah Home. Ikon dipilih otomatis dari namanya (TikTok, Instagram, Linktree, WhatsApp).</p>
      </div>
      <div>
        <ul class="space-y-2">
          <li v-for="(s, i) in socials" :key="i" class="flex gap-2">
            <input v-model="s.name" class="adm-input !w-28 shrink-0 sm:!w-36" placeholder="Nama" :aria-label="`Nama sosmed ${i + 1}`" />
            <input v-model="s.url" type="url" class="adm-input min-w-0" placeholder="https://…" :aria-label="`Link sosmed ${i + 1}`" />
            <button class="adm-btn adm-btn-ghost adm-btn-icon" style="color: var(--a-bad)" aria-label="Hapus" @click="socials.splice(i, 1)"><BIcon name="x-lg" :size="14" /></button>
          </li>
        </ul>
        <div class="mt-3 flex flex-wrap gap-2">
          <button class="adm-btn" @click="socials.push({ name: '', url: '' })"><BIcon name="plus-lg" :size="14" /> Tambah link</button>
          <button class="adm-btn adm-btn-primary" :disabled="!socialsDirty || savingSocials" @click="saveSocials">{{ savingSocials ? 'Menyimpan…' : 'Simpan sosmed' }}</button>
        </div>
      </div>
    </section>

    <!-- Password -->
    <section class="adm-card adm-setting">
      <div>
        <h2 class="adm-h3">Password admin</h2>
        <p class="adm-hint">Minimal 8 karakter. Sesi login lain tetap aktif sampai habis.</p>
      </div>
      <div class="max-w-md">
        <label class="adm-label" for="s-pw">Password baru</label>
        <div class="relative">
          <input id="s-pw" v-model="newPassword" :type="showPw ? 'text' : 'password'" autocomplete="new-password" class="adm-input !pr-11" @keydown.enter.prevent="savePassword" />
          <button type="button" class="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg" style="color: var(--a-muted)" :aria-label="showPw ? 'Sembunyikan' : 'Tampilkan'" @click="showPw = !showPw">
            <BIcon :name="showPw ? 'eye-slash' : 'eye'" :size="16" />
          </button>
        </div>
        <button class="adm-btn adm-btn-primary mt-3" :disabled="newPassword.length < 8 || savingPw" @click="savePassword">{{ savingPw ? 'Menyimpan…' : 'Ganti password' }}</button>
      </div>
    </section>

    <!-- Zona berbahaya -->
    <section class="adm-card adm-setting" style="border-color: color-mix(in srgb, var(--a-bad) 35%, var(--a-line))">
      <div>
        <h2 class="adm-h3" style="color: var(--a-bad)">Zona berbahaya</h2>
        <p class="adm-hint">Menghapus data secara permanen.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button class="adm-btn adm-btn-danger" @click="danger('stok')"><BIcon name="trash3" :size="14" /> Kosongkan semua stok</button>
        <button class="adm-btn adm-btn-danger" @click="danger('testi')"><BIcon name="trash3" :size="14" /> Kosongkan semua testimoni</button>
      </div>
    </section>
  </div>
</template>
