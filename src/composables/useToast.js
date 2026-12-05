import { ref } from 'vue'

// State global (module-level, shared di semua komponen). SwipeToast asli
// vue-bits adalah komponen single-toast (prop `open` boolean), jadi di sini
// kita kelola sebagai antrian sederhana: satu toast tampil di satu waktu,
// yang berikutnya baru muncul setelah yang sebelumnya ditutup/di-swipe.
const queue = ref([])
const current = ref(null)
let idCounter = 0

function showNext() {
  if (current.value || !queue.value.length) return
  current.value = queue.value.shift()
}

function push(message, type = 'info') {
  queue.value.push({ id: ++idCounter, message, type })
  showNext()
}

function dismissCurrent() {
  current.value = null
  showNext()
}

/**
 * Dipakai di komponen manapun untuk memicu toast: toast.success(...),
 * toast.error(...), toast.info(...).
 */
export function useToast() {
  return {
    success: (msg) => push(msg, 'success'),
    error: (msg) => push(msg, 'error'),
    info: (msg) => push(msg, 'info'),
  }
}

/**
 * Dipakai SATU KALI oleh komponen tampilan toast (lihat
 * src/components/ui/ToastHost.vue) untuk merender toast yang sedang aktif.
 */
export function useToastQueue() {
  return { current, dismissCurrent }
}
