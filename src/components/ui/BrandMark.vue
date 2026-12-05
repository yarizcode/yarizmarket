<script setup>
// Logo YAR1Z (tanda "Y" bersudut). Diwarnai lewat currentColor, jadi putih di
// tema gelap dan hitam di tema terang tanpa perlu dua file gambar.
defineProps({
  label: { type: String, default: 'YAR1Z' },
})
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 844 519"
    fill="currentColor"
    role="img"
    :aria-label="label"
    class="block h-auto"
  >
    <path d="M731 127 L602 127 L346 347 L152 519 L298 453 L391 417Z M844 0 L610 1 L531 69 L276 278 L204 325 L332 325 L599 98 L717 98Z M0 0 L250 209 L258 219 L260 251 L392 141 L233 0Z" />
  </svg>
</template>
