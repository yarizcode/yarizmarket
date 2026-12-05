import { onMounted, onUnmounted } from 'vue'

/**
 * Directive-like composable: reveal elemen (fade + slide up tipis) saat
 * masuk viewport. Dipakai lewat v-scroll-reveal custom directive (didaftarkan
 * di main.js) atau langsung sebagai ref template dengan IntersectionObserver.
 */
export const vScrollReveal = {
  mounted(el, binding) {
    const delay = binding.value?.delay || 0
    el.style.opacity = '0'
    el.style.transform = 'translateY(16px)'
    el.style.transition = `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          el.style.opacity = '1'
          el.style.transform = 'translateY(0)'
          observer.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    el._scrollRevealObserver = observer
  },
  unmounted(el) {
    el._scrollRevealObserver?.disconnect()
  },
}
