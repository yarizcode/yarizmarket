<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import '@/components/admin/admin.css'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import DashboardPanel from '@/components/admin/DashboardPanel.vue'
import StokPanel from '@/components/admin/StokPanel.vue'
import TestimoniPanel from '@/components/admin/TestimoniPanel.vue'
import SettingsPanel from '@/components/admin/SettingsPanel.vue'
import ConfirmHost from '@/components/admin/ConfirmHost.vue'

const route = useRoute()
const router = useRouter()

const TITLES = {
  dashboard: ['Ringkasan', 'Gambaran stok dan penjualan.'],
  stok: ['Stok akun', 'Tambah, ubah, dan atur status akun yang dijual.'],
  testimoni: ['Testimoni', 'Bukti transaksi yang tampil di halaman Testimoni.'],
  settings: ['Pengaturan', 'Kontak, banner, sosial media, dan keamanan.'],
}

// Tab aktif disimpan di hash (#stok) supaya tetap sama setelah refresh
const active = ref(TITLES[route.hash.slice(1)] ? route.hash.slice(1) : 'dashboard')
watch(active, (v) => router.replace({ hash: `#${v}` }))
const title = computed(() => TITLES[active.value][0])
</script>

<template>
  <div class="adm adm-root">
    <AdminSidebar :active="active" :title="title" @change="active = $event" />
    <main class="adm-main">
      <div class="adm-content">
        <div class="adm-pagehead">
          <h1 class="adm-title">{{ TITLES[active][0] }}</h1>
          <p class="adm-sub">{{ TITLES[active][1] }}</p>
        </div>
        <DashboardPanel v-if="active === 'dashboard'" @go="active = $event" />
        <StokPanel v-else-if="active === 'stok'" />
        <TestimoniPanel v-else-if="active === 'testimoni'" />
        <SettingsPanel v-else-if="active === 'settings'" />
      </div>
    </main>
    <ConfirmHost />
  </div>
</template>
