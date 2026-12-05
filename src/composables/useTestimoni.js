import { ref } from 'vue'
import { getTesti } from '@/lib/api'

export function useTestimoni() {
  const testiList = ref([])
  const loading = ref(true)
  const error = ref(null)

  async function fetchTesti() {
    loading.value = true
    error.value = null
    try {
      const res = await getTesti()
      testiList.value = res.data
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  fetchTesti()
  return { testiList, loading, error, refetch: fetchTesti }
}
