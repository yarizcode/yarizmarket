import { ref } from 'vue'
import { getStats } from '@/lib/api'

/**
 * Composable untuk ambil statistik realtime (jumlah stok per status)
 * dari backend. Dipakai di Home (CountUp) dan About.
 */
export function useStats() {
  const stats = ref({ total: 0, terjual: 0, tersedia: 0, terDp: 0 })
  const loading = ref(true)
  const error = ref(null)

  async function fetchStats() {
    loading.value = true
    error.value = null
    try {
      const res = await getStats()
      stats.value = res.data
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  fetchStats()

  return { stats, loading, error, refetch: fetchStats }
}
