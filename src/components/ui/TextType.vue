<script setup>
/**
 * TextType — efek mengetik karakter demi karakter dengan cursor berkedip.
 * Terinspirasi vue-bits.dev/text-animations/text-type.
 */
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  texts: { type: Array, default: () => [] },
  typingSpeed: { type: Number, default: 55 },
  pauseDuration: { type: Number, default: 1800 },
  loop: { type: Boolean, default: true },
})

const displayed = ref('')
let textIndex = 0
let charIndex = 0
let deleting = false
let timer = null

function tick() {
  const full = props.texts[textIndex] || ''

  if (!deleting) {
    charIndex++
    displayed.value = full.slice(0, charIndex)
    if (charIndex === full.length) {
      if (!props.loop && textIndex === props.texts.length - 1) return
      deleting = true
      timer = setTimeout(tick, props.pauseDuration)
      return
    }
  } else {
    charIndex--
    displayed.value = full.slice(0, charIndex)
    if (charIndex === 0) {
      deleting = false
      textIndex = (textIndex + 1) % props.texts.length
    }
  }
  timer = setTimeout(tick, deleting ? props.typingSpeed / 2 : props.typingSpeed)
}

onMounted(() => {
  if (props.texts.length) timer = setTimeout(tick, 300)
})
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <span>{{ displayed }}<span class="animate-pulse text-app-muted">|</span></span>
</template>
