<script setup>
// Wrapper di atas SwipeToast asli (src/components/vuebits/SwipeToast.vue).
// Import ini akan gagal sampai kamu menaruh file aslinya di folder itu —
// lihat src/components/vuebits/README.md.
import SwipeToast from '@/components/vuebits/SwipeToast.vue'
import { useToastQueue } from '@/composables/useToast'

const { current, dismissCurrent } = useToastQueue()

const COLORS = {
  success: { background: '#18181b', color: '#f5f5f5', fuseColor: '#a78bfa' },
  error: { background: '#18181b', color: '#f5f5f5', fuseColor: '#ef4444' },
  info: { background: '#18181b', color: '#f5f5f5', fuseColor: '#71717a' },
}
</script>

<template>
  <SwipeToast
    v-if="current"
    :open="!!current"
    :title="current.type === 'error' ? 'Gagal' : current.type === 'success' ? 'Berhasil' : 'Info'"
    :description="current.message"
    v-bind="COLORS[current.type] || COLORS.info"
    @close="dismissCurrent"
  />
</template>
