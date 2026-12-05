<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import '@/components/admin/admin.css'
import BrandMark from '@/components/ui/BrandMark.vue'
import BIcon from '@/components/ui/BIcon.vue'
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
    router.replace(String(route.query.redirect || '/admin/dashboard'))
  } catch (e) {
    error.value = e.message || 'Login gagal.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="adm adm-root grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
    <!-- Sisi merek (desktop) -->
    <div class="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between" style="background: var(--a-rail); border-right: 1px solid var(--a-line)">
      <BrandMark class="pointer-events-none absolute -bottom-24 -right-24 w-[34rem] opacity-[0.07]" style="color: var(--a-accent)" />
      <div class="flex items-center gap-3 p-10">
        <BrandMark class="w-10" style="color: var(--a-accent)" />
        <span class="adm-display text-lg font-bold">YARIZ.ID</span>
      </div>
      <div class="relative max-w-md p-10 pb-16">
        <h2 class="text-4xl font-bold leading-tight">Atur stok, banner, dan kontak dari satu tempat.</h2>
        <p class="adm-muted mt-4 text-sm leading-relaxed">Akun yang dijual, testimoni transaksi, dan nomor WhatsApp admin semuanya dikelola di sini.</p>
      </div>
    </div>

    <!-- Form -->
    <div class="flex items-center justify-center px-5 py-12">
      <div class="w-full max-w-sm">
        <div class="mb-8 flex items-center gap-3 lg:hidden">
          <BrandMark class="w-9" style="color: var(--a-accent)" />
          <span class="adm-display text-lg font-bold">YARIZ.ID</span>
        </div>
        <h1 class="text-2xl font-bold">Masuk ke panel admin</h1>
        <p class="adm-sub">Pakai password admin untuk melanjutkan.</p>

        <form class="mt-7 space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label for="adm-pw" class="adm-label">Password</label>
            <div class="relative">
              <input
                id="adm-pw"
                v-model="password"
                :type="showPw ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Masukkan password"
                class="adm-input !pr-11"
                autofocus
              />
              <button
                type="button"
                class="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg"
                style="color: var(--a-muted)"
                :aria-label="showPw ? 'Sembunyikan password' : 'Tampilkan password'"
                @click="showPw = !showPw"
              >
                <BIcon :name="showPw ? 'eye-slash' : 'eye'" :size="16" />
              </button>
            </div>
          </div>

          <p v-if="error" class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm" style="background: var(--a-bad-soft); color: var(--a-bad)" role="alert">
            <BIcon name="exclamation-circle" :size="15" /> {{ error }}
          </p>

          <button type="submit" class="adm-btn adm-btn-primary w-full" style="height: 2.75rem" :disabled="loading">
            <span v-if="loading" class="adm-spin" style="border-top-color: #fff" />
            {{ loading ? 'Memeriksa…' : 'Masuk' }}
          </button>
        </form>

        <RouterLink to="/" class="adm-muted mt-8 inline-flex items-center gap-2 text-sm hover:underline">
          <BIcon name="box-arrow-in-left" :size="15" /> Kembali ke situs
        </RouterLink>
      </div>
    </div>
  </div>
</template>
