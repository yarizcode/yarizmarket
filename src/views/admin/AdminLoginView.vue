<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import BrandMark from '@/components/ui/BrandMark.vue'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const route = useRoute()
const { login } = useAuth()

const password = ref('')
const loading = ref(false)
const error = ref('')
const showPw = ref(false)

async function handleSubmit() {
  error.value = ''
  if (!password.value) {
    error.value = 'Password wajib diisi.'
    return
  }
  loading.value = true
  try {
    await login(password.value)
    const redirect = route.query.redirect || '/admin/dashboard'
    router.replace(String(redirect))
  } catch (e) {
    error.value = e.message || 'Login gagal.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-12">
    <div class="w-full max-w-md">
      <div class="rounded-3xl border border-app bg-surface p-8 shadow-2xl">
        <div class="flex flex-col items-center">
          <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2">
            <BrandMark class="w-9 text-app" />
          </div>
          <h1 class="mt-4 font-display text-xl font-semibold text-app">Admin YARIZ.ID</h1>
          <p class="mt-1 text-center text-sm text-app-muted">Masuk untuk kelola stok, testimoni, dan pengaturan.</p>
        </div>

        <form class="mt-8 space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label class="mb-1.5 block text-xs font-medium text-app-muted">Password</label>
            <div class="relative">
              <input
                v-model="password"
                :type="showPw ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="••••••••"
                class="w-full rounded-2xl border border-app bg-app-soft px-4 py-3 pr-12 text-sm text-app placeholder:text-app-muted focus:outline-none focus:ring-2"
                style="--tw-ring-color: var(--color-violet-medium);"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-app-muted"
                @click="showPw = !showPw"
              >
                {{ showPw ? 'Sembunyi' : 'Lihat' }}
              </button>
            </div>
          </div>

          <p v-if="error" class="text-sm text-red-500">{{ error }}</p>

          <button
            type="submit"
            class="w-full px-4 py-3 text-sm btn-brand disabled:opacity-60"
            :disabled="loading"
          >
            {{ loading ? 'Memproses…' : 'Masuk' }}
          </button>
        </form>

        <p class="mt-6 text-center text-xs text-app-muted">
          <RouterLink to="/" class="underline-offset-2 hover:underline" style="color: var(--accent)">← Kembali ke web</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>
