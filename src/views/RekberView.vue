<script setup>
import { useSettings, waLink } from '@/composables/useSettings'

const { settings } = useSettings()

const steps = [
  {
    title: 'Hubungi Admin Rekber',
    desc: 'Kirim pesan ke nomor rekber resmi, sebutkan kode akun dan harga yang sudah disepakati dengan penjual/pembeli.',
  },
  {
    title: 'Pembeli Transfer ke Rekber',
    desc: 'Dana dikirim ke rekening/e-wallet rekber, BUKAN langsung ke penjual. Rekber akan konfirmasi dana diterima.',
  },
  {
    title: 'Penjual Serahkan Akun',
    desc: 'Setelah dana dikonfirmasi rekber, penjual serahkan data akun (email, password, kode OTP) ke pembeli lewat rekber.',
  },
  {
    title: 'Pembeli Cek Akun',
    desc: 'Pembeli diberi waktu untuk mengecek kelengkapan akun sesuai deskripsi sebelum dana diteruskan ke penjual.',
  },
  {
    title: 'Dana Diteruskan ke Penjual',
    desc: 'Setelah pembeli konfirmasi akun sesuai, rekber meneruskan dana ke penjual. Transaksi selesai.',
  },
]

const rules = [
  'Rekber hanya menjembatani transaksi, bukan menjamin kualitas akun secara sepihak — deskripsi akun tetap tanggung jawab penjual.',
  'Kedua belah pihak wajib menyertakan bukti (screenshot chat kesepakatan harga) saat menghubungi rekber.',
  'Biaya jasa rekber ditanggung sesuai kesepakatan (default: dibagi dua kecuali disepakati lain).',
  'Waktu pengecekan akun oleh pembeli maksimal 15 menit sejak data diterima, kecuali ada kesepakatan lain.',
  'Rekber berhak membatalkan transaksi jika ada indikasi penipuan dari salah satu pihak.',
  'Dana yang sudah diteruskan ke penjual tidak dapat ditarik kembali kecuali ada bukti pelanggaran nyata.',
]
</script>

<template>
  <div class="relative">
    <section class="relative overflow-hidden px-6 pb-16 pt-6">

      <div class="relative mx-auto max-w-2xl text-center" v-scroll-reveal>
        <div
          class="mx-auto flex h-14 w-14 items-center justify-center text-2xl badge-brand"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
            <path d="m9 12 2.2 2.2L15.5 10" />
          </svg>
        </div>
        <h1 class="mt-4 font-display text-3xl font-bold text-app sm:text-4xl">Rekber Aman</h1>
        <p class="mt-3 text-sm text-app-muted sm:text-base">
          Transaksi jual-beli akun ML lewat pihak ketiga tepercaya. Uang dan akun sama-sama aman sampai transaksi tuntas.
        </p>
      </div>

      <!-- Step by step -->
      <div class="relative mx-auto mt-14 max-w-2xl">
        <div class="absolute left-5 top-2 bottom-2 w-px bg-[var(--border)] sm:left-6" aria-hidden="true" />
        <div class="space-y-6">
          <div
            v-for="(step, i) in steps"
            :key="step.title"
            v-scroll-reveal="{ delay: i * 100 }"
            class="relative flex gap-4 pl-0"
          >
            <div
              class="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center text-sm font-bold sm:h-12 sm:w-12 badge-brand"
            >
              {{ i + 1 }}
            </div>
            <div class="flex-1 rounded-2xl border border-app bg-surface p-4">
              <div class="font-display text-base font-semibold text-app">{{ step.title }}</div>
              <p class="mt-1 text-sm text-app-muted">{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Aturan rekber -->
      <div class="mx-auto mt-14 max-w-2xl" v-scroll-reveal>
        <h2 class="text-center font-display text-xl font-semibold text-app">Aturan Rekber</h2>
        <div class="mt-6 space-y-3">
          <div
            v-for="(rule, i) in rules"
            :key="i"
            class="flex items-start gap-3 rounded-xl border border-app bg-surface p-3.5"
          >
            <span
              class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style="background: var(--color-violet-medium);"
            >✓</span>
            <p class="text-sm text-app-muted">{{ rule }}</p>
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div class="mx-auto mt-14 max-w-md rounded-3xl border border-app bg-surface p-8 text-center" v-scroll-reveal>
        <div class="font-display text-lg font-semibold text-app">Mau transaksi pakai Rekber?</div>
        <p class="mt-2 text-sm text-app-muted">Hubungi admin rekber sebelum transfer dana ke siapa pun.</p>
        <a
          :href="waLink(settings.wa_number_rekber || settings.wa_number, 'Halo, saya mau pakai jasa rekber YARIZ.ID')"
          target="_blank"
          rel="noopener"
          class="mt-5 inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold btn-brand"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2z" />
          </svg>
          Chat Admin Rekber
        </a>
      </div>
    </section>
  </div>
</template>
