import { ref, computed } from 'vue'
import { getStok } from '@/lib/api'

const stokList = ref([])
const loading = ref(true)
const error = ref(null)
let fetched = false

async function fetchStok(force = false) {
  if (fetched && !force) return
  loading.value = true
  error.value = null
  try {
    const res = await getStok()
    stokList.value = res.data
    fetched = true
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

/**
 * Composable shared state untuk katalog stok. Dipakai di Home (preview
 * terbaru) dan Beli (full grid + search + filter).
 */
export function useKatalog() {
  fetchStok()

  // 5 stok terbaru untuk carousel Home. Yang masih Tersedia diutamakan,
  // lalu Ter-DP, lalu Terjual; di dalam tiap kelompok urut dari yang terbaru.
  const STATUS_RANK = { Tersedia: 0, 'Ter-DP': 1, Terjual: 2 }
  const latest = computed(() =>
    [...stokList.value]
      .sort((a, b) => {
        const ra = STATUS_RANK[a.status] ?? 9
        const rb = STATUS_RANK[b.status] ?? 9
        if (ra !== rb) return ra - rb
        const byDate = new Date(b.tanggal) - new Date(a.tanggal)
        if (byDate) return byDate
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      })
      .slice(0, 5)
  )

  return { stokList, latest, loading, error, refetch: () => fetchStok(true) }
}
