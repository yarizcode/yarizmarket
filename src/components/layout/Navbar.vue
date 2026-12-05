<script setup>
import BrandMark from '@/components/ui/BrandMark.vue'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import { useSettings, waLink } from '@/composables/useSettings'

const { settings } = useSettings()
const route = useRoute()
const dropdownOpen = ref(false)
const scrolled = ref(false)

const primaryLinks = [
  { name: 'home', label: 'Home', to: '/' },
  { name: 'beli', label: 'Beli', to: '/beli' },
  { name: 'jual', label: 'Jual', to: '/jual' },
]

const secondaryLinksAll = [
  { name: 'rekber', label: 'Rekber', to: '/rekber' },
  { name: 'testimoni', label: 'Testimoni', to: '/testimoni' },
  { name: 'about', label: 'About', to: '/about' },
]

const activeSecondary = computed(() => secondaryLinksAll.find((l) => l.name === route.name))
const dropdownLinks = computed(() => secondaryLinksAll.filter((l) => l.name !== route.name))

function handleScroll() {
  scrolled.value = window.scrollY > 8
}
onMounted(() => window.addEventListener('scroll', handleScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

function closeDropdown() {
  dropdownOpen.value = false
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
  <header class="fixed inset-x-0 top-4 z-50 mx-auto w-[94%] max-w-3xl">
    <nav
      class="nav-glass grid grid-cols-[1fr_auto_1fr] items-center gap-1 rounded-full px-3 py-2 transition-shadow duration-300"
      :class="scrolled ? 'shadow-xl' : ''"
    >
      <RouterLink
        to="/"
        class="flex shrink-0 items-center gap-2 justify-self-start rounded-full px-1 font-display font-semibold tracking-tight"
        style="color: var(--nav-text)"
        @click="closeDropdown"
      >
        <BrandMark class="w-8" style="color: var(--nav-text)" />
        <span class="hidden sm:inline" style="color: var(--nav-text)">YARIZ.ID</span>
      </RouterLink>

      <ul class="flex min-w-0 items-center justify-center gap-0.5">
        <li v-for="link in primaryLinks" :key="link.name">
          <RouterLink
            :to="link.to"
            class="nav-link relative whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium sm:px-4 sm:text-sm"
            :class="route.name === link.name ? 'nav-link-active' : ''"
          >
            {{ link.label }}
          </RouterLink>
        </li>
        <li v-if="activeSecondary">
          <RouterLink
            :to="activeSecondary.to"
            class="nav-link nav-link-active whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium sm:px-4 sm:text-sm"
          >
            {{ activeSecondary.label }}
          </RouterLink>
        </li>
      </ul>

      <div ref="dropdownRef" class="relative shrink-0 justify-self-end">
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
          style="color: var(--nav-muted)"
          :aria-expanded="dropdownOpen"
          aria-label="Menu lainnya"
          @click.stop="dropdownOpen = !dropdownOpen"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <circle cx="5" cy="12" r="1.6" />
            <circle cx="12" cy="12" r="1.6" />
            <circle cx="19" cy="12" r="1.6" />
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
          <div
            v-if="dropdownOpen"
            class="absolute right-0 top-12 w-56 origin-top-right overflow-hidden rounded-2xl border p-1.5 shadow-2xl"
            style="background: var(--nav-bg); border-color: var(--nav-border); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);"
          >
            <RouterLink
              v-for="link in dropdownLinks"
              :key="link.name"
              :to="link.to"
              class="block rounded-xl px-3 py-2.5 text-sm transition-colors"
              style="color: var(--nav-muted)"
              @click="closeDropdown"
            >
              {{ link.label }}
            </RouterLink>
          </div>
        </Transition>
      </div>
    </nav>
  </header>
</template>
