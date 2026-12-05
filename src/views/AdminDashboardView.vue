<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import StokPanel from '@/components/admin/StokPanel.vue'
import TestimoniPanel from '@/components/admin/TestimoniPanel.vue'
import SettingsPanel from '@/components/admin/SettingsPanel.vue'

const router = useRouter()
const { isLoggedIn, checked, verify } = useAuth()
const active = ref('stok')
const ready = ref(false)

onMounted(async () => {
  await verify()
  if (!isLoggedIn.value) {
    router.replace('/admin')
    return
  }
  ready.value = true
})
</script>

<template>
  <div v-if="!ready || !checked" class="flex min-h-screen items-center justify-center bg-app text-app-muted">
    Memuat...
  </div>
  <div v-else class="min-h-screen bg-app">
    <AdminSidebar :active="active" @change="active = $event" />
    <div class="px-4 py-6 sm:px-6 lg:px-8">
      <StokPanel v-if="active === 'stok'" />
      <TestimoniPanel v-else-if="active === 'testimoni'" />
      <SettingsPanel v-else-if="active === 'settings'" />
    </div>
  </div>
</template>
