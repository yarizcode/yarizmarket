import { ref } from 'vue'
import { checkSession, login as apiLogin, logout as apiLogout } from '@/lib/api'

// Module-level: state ini persisten selama satu session browser.
// Kalau didefinisikan di dalam fungsi, setiap pemanggil useAuth() dapat
// instance baru yang kosong — menyebabkan re-verify di setiap navigasi
// bahkan setelah login berhasil.
const isLoggedIn = ref(false)
const checked = ref(false)
let verifying = null // cegah race condition: verify tidak dipanggil dua kali bersamaan

export function useAuth() {
  async function verify() {
    // Kalau sudah pernah dicek dalam session ini, langsung pakai hasilnya
    if (checked.value) return
    // Kalau sedang dalam proses verify, tunggu proses yang sudah jalan
    if (verifying) return verifying
    verifying = (async () => {
      try {
        const res = await checkSession()
        isLoggedIn.value = !!res.data?.logged_in
      } catch {
        isLoggedIn.value = false
      } finally {
        checked.value = true
        verifying = null
      }
    })()
    return verifying
  }

  async function login(password) {
    const res = await apiLogin(password)
    isLoggedIn.value = true
    checked.value = true
    return res
  }

  async function logout() {
    await apiLogout()
    isLoggedIn.value = false
    checked.value = false // Reset supaya verify ulang kalau login lagi
  }

  return { isLoggedIn, checked, verify, login, logout }
}
