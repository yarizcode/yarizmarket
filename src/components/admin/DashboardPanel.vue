<script setup>
import { ref, onMounted } from 'vue'
import { getDashboard } from '@/lib/api'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const loading = ref(true)
const data = ref({ totalPendapatan: 0, totalTerjual: 0, bulanan: [] })

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID').format(n)
}

function formatBulan(yyyyMm) {
  const [y, m] = yyyyMm.split('-')
  const nama = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  return `${nama[Number(m) - 1]} ${y.slice(2)}`
}

const maxPendapatan = ref(1)

async function load() {
  loading.value = true
  try {
    const res = await getDashboard()
    data.value = res.data
    maxPendapatan.value = Math.max(1, ...res.data.bulanan.map((b) => b.pendapatan))
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <h2 class="font-display text-xl font-semibold text-app">Dashboard</h2>

    <div v-if="loading" class="mt-6 grid gap-4 sm:grid-cols-2">
      <div class="h-24 animate-pulse rounded-2xl bg-surface-2" />
      <div class="h-24 animate-pulse rounded-2xl bg-surface-2" />
    </div>

    <template v-else>
      <!-- Ringkasan -->
      <div class="mt-6 grid gap-4 sm:grid-cols-2">
        <div class="rounded-2xl border border-app bg-surface p-5">
          <div class="text-xs font-medium text-app-muted">Total Pendapatan</div>
          <div class="mt-2 font-display text-2xl font-bold" style="color: var(--accent);">
            Rp{{ formatRupiah(data.totalPendapatan) }}
          </div>
          <p class="mt-1 text-xs text-app-muted">Dari semua stok berstatus Terjual</p>
        </div>
        <div class="rounded-2xl border border-app bg-surface p-5">
          <div class="text-xs font-medium text-app-muted">Total Akun Terjual</div>
          <div class="mt-2 font-display text-2xl font-bold text-app">
            {{ data.totalTerjual }}
          </div>
          <p class="mt-1 text-xs text-app-muted">Akun sepanjang waktu</p>
        </div>
      </div>

      <!-- Grafik pendapatan per bulan -->
      <div class="mt-4 rounded-2xl border border-app bg-surface p-5">
        <div class="text-sm font-semibold text-app">Pendapatan per Bulan</div>
        <p class="mt-0.5 text-xs text-app-muted">6 bulan terakhir</p>

        <div v-if="!data.bulanan.length" class="mt-8 py-8 text-center text-sm text-app-muted">
          Belum ada data penjualan.
        </div>

        <div v-else class="mt-6 flex items-end gap-2 pb-2 sm:gap-3">
          <div
            v-for="b in data.bulanan"
            :key="b.bulan"
            class="flex min-w-0 flex-1 flex-col items-center gap-2"
          >
            <div class="flex h-32 w-full items-end">
              <div
                class="w-full rounded-t-lg transition-all"
                style="background: linear-gradient(180deg, var(--color-violet-medium), var(--color-violet-deep));"
                :style="{ height: `${Math.max(6, (b.pendapatan / maxPendapatan) * 100)}%` }"
                :title="`Rp${formatRupiah(b.pendapatan)}`"
              />
            </div>
            <div class="text-center text-[10px] leading-tight text-app-muted">
              {{ formatBulan(b.bulan) }}
            </div>
            <div class="text-center text-[10px] font-medium text-app">
              {{ b.jumlah }}x
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
