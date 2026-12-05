<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useKatalog } from '@/composables/useKatalog'
import { deleteStok, quickStatus } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import BIcon from '@/components/ui/BIcon.vue'
import StokFormDrawer from './StokFormDrawer.vue'

const { stokList, loading, error, refetch } = useKatalog()
const toast = useToast()
const { confirm } = useConfirm()

const search = ref('')
const filter = ref('all')
const FILTERS = ['all', 'Tersedia', 'Ter-DP', 'Terjual']
const TONE = { Tersedia: 'ok', 'Ter-DP': 'warn', Terjual: 'bad' }
const rupiah = (n) => new Intl.NumberFormat('id-ID').format(n)

const counts = computed(() => {
  const c = { all: stokList.value.length, Tersedia: 0, 'Ter-DP': 0, Terjual: 0 }
  stokList.value.forEach((s) => (c[s.status] = (c[s.status] || 0) + 1))
  return c
})
const rows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return stokList.value.filter(
    (s) => (filter.value === 'all' || s.status === filter.value) && (!q || s.kode.toLowerCase().includes(q) || (s.spekRingkas || '').toLowerCase().includes(q))
  )
})

// Form
const drawerOpen = ref(false)
const editItem = ref(null)
function openAdd() {
  editItem.value = null
  drawerOpen.value = true
}
function openEdit(item) {
  editItem.value = item
  drawerOpen.value = true
}

async function handleDelete(item) {
  const ok = await confirm({
    title: `Hapus stok ${item.kode}?`,
    message: 'Akun ini hilang dari katalog. Gambar yang sudah diupload tidak ikut terhapus dari penyimpanan.',
    confirmText: 'Hapus stok',
    danger: true,
  })
  if (!ok) return
  try {
    await deleteStok(item.id)
    toast.success(`Stok ${item.kode} dihapus.`)
    refetch()
  } catch (e) {
    toast.error(e.message)
  }
}

// Menu ganti status
const menuFor = ref(null)
async function setStatus(item, status) {
  menuFor.value = null
  if (item.status === status) return
  const before = item.status
  item.status = status // tampil langsung, dikembalikan kalau gagal
  try {
    await quickStatus(item.id, status)
    toast.success(`${item.kode} → ${status}.`)
    refetch()
  } catch (e) {
    item.status = before
    toast.error(e.message)
  }
}
const closeMenu = () => (menuFor.value = null)
onMounted(() => document.addEventListener('click', closeMenu))
onUnmounted(() => document.removeEventListener('click', closeMenu))
</script>

<template>
  <div>
    <div class="adm-toolbar">
      <label class="adm-affix min-w-[11rem] flex-1 sm:max-w-xs">
        <span><BIcon name="search" :size="14" /></span>
        <input v-model="search" type="search" class="adm-input" placeholder="Cari kode atau spek" />
      </label>
      <div class="adm-seg" role="group" aria-label="Filter status">
        <button v-for="f in FILTERS" :key="f" :aria-pressed="filter === f" @click="filter = f">
          {{ f === 'all' ? 'Semua' : f }} <span class="adm-count">{{ counts[f] }}</span>
        </button>
      </div>
      <button class="adm-btn adm-btn-primary ml-auto" @click="openAdd"><BIcon name="plus-lg" :size="15" /> Tambah stok</button>
    </div>

    <div class="adm-card" style="overflow: visible">
      <div v-if="loading" class="space-y-2 p-4"><div v-for="i in 5" :key="i" class="adm-skel h-14" /></div>
      <div v-else-if="error" class="adm-empty">
        Stok gagal dimuat. <button class="adm-btn adm-btn-sm ml-2" @click="refetch">Coba lagi</button>
      </div>
      <div v-else-if="!rows.length" class="adm-empty">
        <template v-if="!stokList.length">
          Belum ada stok. <button class="adm-btn adm-btn-primary adm-btn-sm ml-2" @click="openAdd">Tambah stok pertama</button>
        </template>
        <template v-else>Tidak ada stok yang cocok dengan filter.</template>
      </div>
      <template v-else>
        <div class="adm-list-head"><span /><span>Akun</span><span>Harga</span><span>Status</span><span class="text-right">Aksi</span></div>
        <div v-for="s in rows" :key="s.id" class="adm-row">
          <img :src="s.poster" :alt="`Poster ${s.kode}`" class="adm-row-thumb" loading="lazy" />
          <div class="min-w-0">
            <div class="truncate text-sm font-semibold">{{ s.kode }}</div>
            <div class="truncate text-xs" style="color: var(--a-muted)">{{ s.spekRingkas }}</div>
          </div>
          <div class="adm-row-actions">
            <RouterLink :to="`/beli/${s.kode}`" target="_blank" class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm" title="Lihat di situs" aria-label="Lihat di situs"><BIcon name="box-arrow-up-right" :size="14" /></RouterLink>
            <button class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm" title="Ubah" aria-label="Ubah stok" @click="openEdit(s)"><BIcon name="pencil-square" :size="14" /></button>
            <button class="adm-btn adm-btn-ghost adm-btn-icon adm-btn-sm" style="color: var(--a-bad)" title="Hapus" aria-label="Hapus stok" @click="handleDelete(s)"><BIcon name="trash3" :size="14" /></button>
          </div>
          <div class="adm-row-meta">
            <span class="adm-num text-sm font-semibold">Rp{{ rupiah(s.harga) }}</span>
            <span class="relative">
              <button class="adm-pill" :data-tone="TONE[s.status]" :aria-expanded="menuFor === s.id" aria-haspopup="menu" @click.stop="menuFor = menuFor === s.id ? null : s.id">
                {{ s.status }} <BIcon name="chevron-down" :size="10" />
              </button>
              <div v-if="menuFor === s.id" class="adm-menu" style="top: calc(100% + 0.3rem); left: 0" role="menu" @click.stop>
                <button v-for="st in ['Tersedia', 'Ter-DP', 'Terjual']" :key="st" role="menuitem" @click="setStatus(s, st)">
                  <span class="adm-dot" :data-tone="TONE[st]" /> {{ st }}
                  <BIcon v-if="st === s.status" name="check-lg" :size="13" class="ml-auto" />
                </button>
              </div>
            </span>
          </div>
        </div>
      </template>
    </div>

    <StokFormDrawer v-model="drawerOpen" :edit-item="editItem" @saved="refetch" />
  </div>
</template>
