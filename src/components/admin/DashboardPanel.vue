<script setup>
import { ref, computed, onMounted } from 'vue'
import { getDashboard } from '@/lib/api'
import { useKatalog } from '@/composables/useKatalog'
import { useToast } from '@/composables/useToast'
import BIcon from '@/components/ui/BIcon.vue'

const emit = defineEmits(['go'])
const toast = useToast()
const { stokList, loading: stokLoading } = useKatalog()

const loading = ref(true)
const data = ref({ totalPendapatan: 0, totalTerjual: 0, bulanan: [] })

const rupiah = (n) => new Intl.NumberFormat('id-ID').format(n || 0)
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const bulanLabel = (ym) => BULAN[Number(ym.split('-')[1]) - 1]
function ringkas(n) {
  if (n >= 1e6) return `${String(+(n / 1e6).toFixed(1)).replace('.', ',')}jt`
  if (n >= 1e3) return `${Math.round(n / 1e3)}rb`
  return String(n)
}

const maxP = computed(() => Math.max(1, ...data.value.bulanan.map((b) => b.pendapatan)))
const counts = computed(() => {
  const c = { Tersedia: 0, 'Ter-DP': 0, Terjual: 0 }
  stokList.value.forEach((s) => (c[s.status] = (c[s.status] || 0) + 1))
  return c
})
const total = computed(() => stokList.value.length)
const pct = (n) => (total.value ? (n / total.value) * 100 : 0)

const terDp = computed(() => stokList.value.filter((s) => s.status === 'Ter-DP'))
const terbaru = computed(() => stokList.value.slice(0, 5))

const STATUS_ROWS = [
  { key: 'Tersedia', tone: 'ok', color: 'var(--a-ok)' },
  { key: 'Ter-DP', tone: 'warn', color: 'var(--a-warn)' },
  { key: 'Terjual', tone: 'bad', color: 'var(--a-bad)' },
]

onMounted(async () => {
  try {
    data.value = (await getDashboard()).data
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
    <!-- Pendapatan -->
    <section class="adm-card adm-card-pad">
      <div class="adm-muted text-sm">Pendapatan dari akun terjual</div>
      <div v-if="loading" class="adm-skel mt-3 h-10 w-56" />
      <div v-else class="adm-num mt-1 text-4xl font-bold tracking-tight sm:text-[2.75rem]">
        <span class="mr-1 text-xl font-semibold" style="color: var(--a-accent)">Rp</span>{{ rupiah(data.totalPendapatan) }}
      </div>
      <p v-if="!loading" class="adm-muted mt-1 text-sm">{{ data.totalTerjual }} akun terjual sepanjang waktu</p>

      <div class="mt-6">
        <div v-if="loading" class="adm-skel h-40 w-full" />
        <div v-else-if="!data.bulanan.length" class="rounded-xl border border-dashed px-4 py-8 text-center" style="border-color: var(--a-line-2)">
          <p class="adm-muted text-sm">Belum ada penjualan tercatat.</p>
          <button class="adm-btn adm-btn-sm mt-3" @click="emit('go', 'stok')">Buka daftar stok</button>
        </div>
        <div v-else>
          <div class="mb-2 text-xs" style="color: var(--a-faint)">6 bulan terakhir</div>
          <div class="flex h-44 items-end gap-2 sm:gap-3">
            <div v-for="b in data.bulanan" :key="b.bulan" class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" :title="`Rp${rupiah(b.pendapatan)} · ${b.jumlah} akun`">
              <span class="adm-num text-[11px] font-semibold" style="color: var(--a-muted)">{{ ringkas(b.pendapatan) }}</span>
              <div class="w-full max-w-[3.25rem] rounded-t-md" :style="{ height: `${Math.max(4, (b.pendapatan / maxP) * 78)}%`, background: b.pendapatan === maxP ? 'var(--a-accent-strong)' : 'var(--a-accent-soft)', boxShadow: b.pendapatan === maxP ? 'none' : 'inset 0 0 0 1px var(--a-line-2)' }" />
              <span class="text-[11px]" style="color: var(--a-faint)">{{ bulanLabel(b.bulan) }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Komposisi stok -->
    <section class="adm-card adm-card-pad">
      <div class="flex items-baseline justify-between">
        <h2 class="adm-h3">Komposisi stok</h2>
        <span class="adm-num text-sm" style="color: var(--a-muted)">{{ total }} akun</span>
      </div>
      <div v-if="stokLoading" class="adm-skel mt-4 h-40 w-full" />
      <template v-else>
        <div class="mt-4 flex h-2.5 overflow-hidden rounded-full" style="background: var(--a-panel-2)">
          <div v-for="r in STATUS_ROWS" :key="r.key" :style="{ width: pct(counts[r.key]) + '%', background: r.color }" class="transition-[width] duration-500" />
        </div>
        <ul class="mt-4 space-y-3">
          <li v-for="r in STATUS_ROWS" :key="r.key" class="flex items-center justify-between text-sm">
            <span class="flex items-center gap-2.5"><span class="adm-dot" :data-tone="r.tone" />{{ r.key }}</span>
            <span class="adm-num font-semibold">{{ counts[r.key] }}</span>
          </li>
        </ul>
        <button class="adm-btn adm-btn-sm mt-5 w-full" @click="emit('go', 'stok')"><BIcon name="box-seam" :size="14" /> Kelola stok</button>
      </template>
    </section>

    <!-- Ter-DP: perlu ditindaklanjuti -->
    <section class="adm-card">
      <div class="flex items-center justify-between px-4 pt-4">
        <h2 class="adm-h3">Ter-DP, menunggu pelunasan</h2>
        <span class="adm-pill" data-tone="warn">{{ terDp.length }}</span>
      </div>
      <div v-if="!terDp.length" class="adm-empty">Tidak ada akun yang sedang di-DP.</div>
      <ul v-else class="mt-2 pb-2">
        <li v-for="s in terDp.slice(0, 5)" :key="s.id" class="flex items-center gap-3 px-4 py-2.5">
          <img :src="s.poster" alt="" class="h-11 w-9 rounded-md object-cover" style="background: var(--a-panel-2)" />
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-semibold">{{ s.kode }}</div>
            <div class="adm-num text-xs" style="color: var(--a-muted)">Rp{{ rupiah(s.harga) }}</div>
          </div>
        </li>
      </ul>
    </section>

    <!-- Terbaru -->
    <section class="adm-card">
      <div class="px-4 pt-4"><h2 class="adm-h3">Baru ditambahkan</h2></div>
      <div v-if="stokLoading" class="space-y-2 p-4"><div v-for="i in 3" :key="i" class="adm-skel h-11" /></div>
      <div v-else-if="!terbaru.length" class="adm-empty">Belum ada stok.</div>
      <ul v-else class="mt-2 pb-2">
        <li v-for="s in terbaru" :key="s.id">
          <RouterLink :to="`/beli/${s.kode}`" target="_blank" class="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--a-panel-2)]">
            <img :src="s.poster" alt="" class="h-11 w-9 rounded-md object-cover" style="background: var(--a-panel-2)" />
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-semibold">{{ s.kode }}</div>
              <div class="adm-num text-xs" style="color: var(--a-muted)">Rp{{ rupiah(s.harga) }}</div>
            </div>
            <span class="adm-dot" :data-tone="s.status === 'Tersedia' ? 'ok' : s.status === 'Ter-DP' ? 'warn' : 'bad'" :title="s.status" />
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
