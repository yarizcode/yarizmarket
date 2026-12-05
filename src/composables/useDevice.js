import { ref, onMounted, onUnmounted, computed } from 'vue'

// Breakpoint standar Tailwind: mobile < 768px, tablet 768-1024px, desktop > 1024px
const width = ref(typeof window !== 'undefined' ? window.innerWidth : 1280)

let listenerCount = 0
function handleResize() {
  width.value = window.innerWidth
}

/**
 * Composable untuk deteksi ukuran layar secara reaktif.
 * Dipakai untuk conditional rendering komponen yang benar-benar
 * berbeda struktur antara mobile/tablet/desktop (bukan cuma resize CSS).
 *
 * Contoh pemakaian di komponen:
 *   const { device, isMobile } = useDevice()
 *   <HeroDesktop v-if="device === 'desktop'" />
 *   <HeroMobile v-else-if="device === 'mobile'" />
 */
export function useDevice() {
  onMounted(() => {
    if (listenerCount === 0) {
      window.addEventListener('resize', handleResize)
    }
    listenerCount++
  })

  onUnmounted(() => {
    listenerCount--
    if (listenerCount === 0) {
      window.removeEventListener('resize', handleResize)
    }
  })

  const device = computed(() => {
    if (width.value < 768) return 'mobile'
    if (width.value < 1024) return 'tablet'
    return 'desktop'
  })

  return {
    width,
    device,
    isMobile: computed(() => device.value === 'mobile'),
    isTablet: computed(() => device.value === 'tablet'),
    isDesktop: computed(() => device.value === 'desktop'),
  }
}
