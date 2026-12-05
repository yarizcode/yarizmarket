<script setup>
import BrandMark from '@/components/ui/BrandMark.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'

const props = defineProps({
  active: { type: String, required: true },
})
const emit = defineEmits(['change'])

const router = useRouter()
const { logout } = useAuth()
const toast = useToast()
const dropdownOpen = ref(false)

const menu = [
  { key: 'dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11 2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6' },
  { key: 'stok', label: 'Kelola Stok', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
  { key: 'testimoni', label: 'Testimoni', icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
  { key: 'settings', label: 'Pengaturan', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' },
]

function select(key) {
  emit('change', key)
  dropdownOpen.value = false
}

async function handleLogout() {
  await logout()
  toast.info('Kamu sudah logout.')
  router.push('/admin')
}

const dropdownRef = ref(null)
function handleClickOutside(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    dropdownOpen.value = false
  }
}
onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
  <!-- ===== DESKTOP: sidebar kiri, fixed penuh tinggi layar ===== -->
  <aside class="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-app bg-surface md:flex">
    <div class="flex items-center gap-2 px-4 py-4 font-display font-semibold text-app">
      <BrandMark class="w-8" />
      Admin Panel
    </div>

    <nav class="flex-1 space-y-1 px-3">
      <button
        v-for="item in menu"
        :key="item.key"
        class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors"
        :class="active === item.key ? 'bg-surface-2 text-app' : 'text-app-muted hover:text-app hover:bg-surface-2'"
        @click="select(item.key)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path :d="item.icon" stroke-linecap="round" stroke-linejoin="round"/></svg>
        {{ item.label }}
      </button>
    </nav>

    <div class="space-y-2 border-t border-app px-3 py-4">
      <div class="flex items-center justify-between px-1">
        <span class="text-xs text-app-muted">Tema</span>
        <ThemeToggle />
      </div>
      <button class="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-500 hover:bg-red-500/10" @click="handleLogout">
        Logout
      </button>
    </div>
  </aside>

  <!-- ===== MOBILE: topbar fixed + dropdown solid ===== -->
  <header class="fixed inset-x-0 top-0 z-40 border-b border-app bg-surface md:hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3">
      <div class="flex items-center gap-2 font-display font-semibold text-app">
        <BrandMark class="w-8" />
        Admin
      </div>

      <div class="flex items-center gap-2">
        <ThemeToggle />

        <div ref="dropdownRef" class="relative">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full text-app-muted hover:bg-surface-2 hover:text-app"
            @click.stop="dropdownOpen = !dropdownOpen"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" />
            </svg>
          </button>

          <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 -translate-y-1 scale-95"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
          >
            <!-- bg-surface SOLID, tanpa transparansi/blur -->
            <div v-if="dropdownOpen" class="absolute right-0 top-11 w-48 rounded-2xl border border-app bg-surface p-1.5 shadow-xl">
              <button
                v-for="item in menu"
                :key="item.key"
                class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm"
                :class="active === item.key ? 'bg-surface-2 text-app' : 'text-app-muted'"
                @click="select(item.key)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path :d="item.icon" stroke-linecap="round" stroke-linejoin="round"/></svg>
                {{ item.label }}
              </button>
              <div class="my-1 h-px bg-[var(--border)]" />
              <button class="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-red-500 hover:bg-surface-2" @click="handleLogout">
                Logout
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </header>
  <!-- Spacer topbar mobile -->
  <div class="h-[57px] md:hidden" aria-hidden="true" />
</template>
