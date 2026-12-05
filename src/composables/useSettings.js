import { ref } from 'vue'
import { getSettings } from '@/lib/api'

const settings = ref({ wa_number: '', wa_number_rekber: '', socials: [], hero_banners: [], kategori_filters: [] })
const loading = ref(true)
let fetched = false

async function fetchSettings(force = false) {
  if (fetched && !force) return
  loading.value = true
  try {
    const res = await getSettings()
    settings.value = res.data
    fetched = true
  } catch {
    // Diamkan — komponen tetap render dengan default kosong,
    // lebih baik daripada halaman blank karena settings gagal load.
  } finally {
    loading.value = false
  }
}

/**
 * Composable shared state untuk site settings (nomor WA, sosmed, banner
 * hero, gambar filter kategori). Dikelola dari Admin -> Pengaturan,
 * dipakai di Home/Jual/Beli/Navbar/Footer.
 */
export function useSettings() {
  fetchSettings()
  return { settings, loading, refetch: () => fetchSettings(true) }
}

export function waLink(number, message = '') {
  const clean = (number || '').replace(/\D/g, '')
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${clean}${text}`
}
