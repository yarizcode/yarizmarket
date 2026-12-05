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

  const latest = computed(() =>
    [...stokList.value]
      .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
      .slice(0, 8)
  )

  return { stokList, latest, loading, error, refetch: () => fetchStok(true) }
}
