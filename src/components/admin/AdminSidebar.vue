<script setup>
// Navigasi admin: rail kiri (desktop), top bar + tab bawah (HP).
import { useRouter } from 'vue-router'
import BrandMark from '@/components/ui/BrandMark.vue'
import BIcon from '@/components/ui/BIcon.vue'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { useToast } from '@/composables/useToast'

defineProps({ active: { type: String, required: true }, title: { type: String, default: '' } })
const emit = defineEmits(['change'])

const router = useRouter()
const { logout } = useAuth()
const { theme, toggle } = useTheme()
const toast = useToast()

const menu = [
  { key: 'dashboard', label: 'Ringkasan', icon: 'speedometer2' },
  { key: 'stok', label: 'Stok', icon: 'box-seam' },
  { key: 'testimoni', label: 'Testimoni', icon: 'chat-quote' },
  { key: 'settings', label: 'Pengaturan', icon: 'gear' },
]

async function handleLogout() {
  try {
    await logout()
  } finally {
    toast.info('Kamu sudah keluar.')
    router.push('/admin')
  }
}
</script>

<template>
  <!-- Desktop -->
  <aside class="adm-rail">
    <div class="flex items-center gap-3 px-5 pb-5 pt-6">
      <BrandMark class="w-9" style="color: var(--a-accent)" />
      <div class="leading-tight">
        <div class="adm-display text-[15px] font-bold">YARIZ.ID</div>
        <div class="text-xs" style="color: var(--a-faint)">Panel admin</div>
      </div>
    </div>

    <nav class="flex-1 space-y-1 px-3" aria-label="Menu admin">
      <button
        v-for="m in menu"
        :key="m.key"
        class="adm-nav-item"
        :aria-current="active === m.key ? 'page' : undefined"
        @click="emit('change', m.key)"
      >
        <BIcon :name="m.icon" :size="17" />
        {{ m.label }}
      </button>
    </nav>

    <div class="space-y-1 border-t px-3 py-4" style="border-color: var(--a-line)">
      <RouterLink to="/" target="_blank" class="adm-nav-item">
        <BIcon name="box-arrow-up-right" :size="16" /> Lihat situs
      </RouterLink>
      <button class="adm-nav-item" @click="toggle">
        <BIcon :name="theme === 'dark' ? 'sun' : 'moon-stars'" :size="16" />
        {{ theme === 'dark' ? 'Mode terang' : 'Mode gelap' }}
      </button>
      <button class="adm-nav-item" style="color: var(--a-bad)" @click="handleLogout">
        <BIcon name="box-arrow-right" :size="16" /> Keluar
      </button>
    </div>
  </aside>

  <!-- HP: top bar -->
  <header class="adm-topbar">
    <div class="flex min-w-0 items-center gap-2.5">
      <BrandMark class="w-7" style="color: var(--a-accent)" />
      <span class="adm-display truncate text-[15px] font-bold">{{ title }}</span>
    </div>
    <div class="flex shrink-0 items-center gap-1">
      <RouterLink to="/" target="_blank" class="adm-btn adm-btn-ghost adm-btn-icon" aria-label="Lihat situs"><BIcon name="box-arrow-up-right" :size="16" /></RouterLink>
      <button class="adm-btn adm-btn-ghost adm-btn-icon" :aria-label="theme === 'dark' ? 'Mode terang' : 'Mode gelap'" @click="toggle">
        <BIcon :name="theme === 'dark' ? 'sun' : 'moon-stars'" :size="16" />
      </button>
      <button class="adm-btn adm-btn-ghost adm-btn-icon" style="color: var(--a-bad)" aria-label="Keluar" @click="handleLogout"><BIcon name="box-arrow-right" :size="16" /></button>
    </div>
  </header>

  <!-- HP: tab bawah -->
  <nav class="adm-tabbar" aria-label="Menu admin">
    <button v-for="m in menu" :key="m.key" class="adm-tab" :aria-current="active === m.key ? 'page' : undefined" @click="emit('change', m.key)">
      <BIcon :name="m.icon" :size="20" />
      {{ m.label }}
    </button>
  </nav>
</template>
