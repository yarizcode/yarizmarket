<script setup>
import { RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import ToastHost from '@/components/ui/ToastHost.vue'
import MoltenMetal from '@/components/vuebits/MoltenMetal.vue'
import { useTheme } from '@/composables/useTheme'

const route = useRoute()
const { theme } = useTheme()
const isAdmin = computed(() => route.path.startsWith('/admin'))
const isAdminDashboard = computed(() => route.path.startsWith('/admin/dashboard'))

const moltenColors = computed(() =>
  theme.value === 'light'
    ? { color1: '#7c3aed', color2: '#c4b5fd', color3: '#ffffff' }
    : { color1: '#6d28d9', color2: '#a78bfa', color3: '#e9d5ff' }
)
</script>

<template>
  <div class="relative flex min-h-screen flex-col bg-app text-app">
    <div
      v-if="!isAdmin"
      class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <MoltenMetal
        :color1="moltenColors.color1"
        :color2="moltenColors.color2"
        :color3="moltenColors.color3"
        :opacity="theme === 'light' ? 0.7 : 0.45"
        :speed="0.32"
      />
    </div>

    <Navbar v-if="!isAdmin" />
    <main
      class="relative z-10 flex-1"
      :class="[
        !isAdmin ? 'pt-24' : '',
        isAdminDashboard ? 'lg:pl-60' : '',
      ]"
    >
      <RouterView />
    </main>
    <Footer v-if="!isAdmin" class="relative z-10" />
    <ToastHost />
  </div>
</template>
