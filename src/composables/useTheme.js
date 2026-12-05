import { ref, watch } from 'vue'

const STORAGE_KEY = 'yariz-theme'

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark'
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  // Default ikut preferensi sistem, fallback dark (brand ini lebih kuat di dark mode)
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

const theme = ref(getInitialTheme())

function applyTheme(value) {
  document.documentElement.setAttribute('data-theme', value)
  localStorage.setItem(STORAGE_KEY, value)
}

// Terapkan segera saat modul di-load pertama kali (hindari flash tema salah)
if (typeof document !== 'undefined') {
  applyTheme(theme.value)
}

watch(theme, (value) => applyTheme(value))

/**
 * Composable global untuk toggle dark/light mode.
 * State di-share lintas komponen (module-level ref), jadi tombol
 * di Navbar mana pun akan sinkron.
 */
export function useTheme() {
  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function setTheme(value) {
    theme.value = value
  }

  return { theme, toggle, setTheme }
}
