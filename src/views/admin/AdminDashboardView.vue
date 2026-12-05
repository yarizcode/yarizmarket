<script setup>
import { ref } from 'vue'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import DashboardPanel from '@/components/admin/DashboardPanel.vue'
import StokPanel from '@/components/admin/StokPanel.vue'
import TestimoniPanel from '@/components/admin/TestimoniPanel.vue'
import SettingsPanel from '@/components/admin/SettingsPanel.vue'

const active = ref('dashboard')
</script>

<template>
  <div class="min-h-screen bg-app">
    <AdminSidebar :active="active" @change="active = $event" />
    <main class="mx-auto max-w-5xl p-4 md:ml-60 md:p-8">
      <div class="mb-6">
        <h1 class="font-display text-2xl font-bold text-app">
          {{
            {
              dashboard: 'Dashboard',
              stok: 'Kelola Stok',
              testimoni: 'Testimoni',
              settings: 'Pengaturan',
            }[active] || 'Admin'
          }}
        </h1>
        <p class="mt-1 text-sm text-app-muted">Panel admin YARIZ.ID</p>
      </div>
      <div class="rounded-3xl border border-app bg-surface p-4 shadow-sm sm:p-6">
        <DashboardPanel v-if="active === 'dashboard'" />
        <StokPanel v-else-if="active === 'stok'" />
        <TestimoniPanel v-else-if="active === 'testimoni'" />
        <SettingsPanel v-else-if="active === 'settings'" />
      </div>
    </main>
  </div>
</template>
