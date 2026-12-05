<script setup>
import { computed } from 'vue'
import { ICONS } from './bicons'

// Icon Bootstrap Icons (inline SVG, tanpa dependency tambahan).
// Pakai: <BIcon name="box-arrow-in-left" :size="18" />
const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 16 },
})
const inner = computed(() => ICONS[props.name] || '')
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    fill="currentColor"
    :width="size"
    :height="size"
    aria-hidden="true"
    class="inline-block shrink-0 align-[-0.125em]"
    v-html="inner"
  />
</template>
