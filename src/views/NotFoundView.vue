<script setup></script>

<template>
  <div class="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
    <div class="font-display text-6xl font-bold" style="color: var(--accent);">404</div>
    <p class="mt-3 text-app-muted">Halaman yang kamu cari tidak ditemukan.</p>
    <RouterLink to="/" class="mt-6 px-6 py-3 text-sm font-semibold btn-brand">
      Kembali ke Home
    </RouterLink>
  </div>
</template>
