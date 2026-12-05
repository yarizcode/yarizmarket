<script setup>
import { ref } from 'vue'
import { useKatalog } from '@/composables/useKatalog'
import { deleteStok, quickStatus } from '@/lib/api'
import { useToast } from '@/composables/useToast'
import StokFormModal from './StokFormModal.vue'

const { stokList, loading, refetch } = useKatalog()
const toast = useToast()

const modalOpen = ref(false)
const editItem = ref(null)

function openAdd() {
  editItem.value = null
  modalOpen.value = true
}
function openEdit(item) {
  editItem.value = item
  modalOpen.value = true
}
async function handleDelete(item) {
  if (!confirm(`Hapus stok ${item.kode}?`)) return
  try {
    await deleteStok(item.id)
    toast.success('Stok berhasil dihapus.')
    refetch()
  } catch (e) {
    toast.error(e.message)
  }
}
async function handleQuickStatus(item) {
  try {
    await quickStatus(item.id)
    toast.success(`Status ${item.kode} diperbarui.`)
    refetch()
  } catch (e) {
    toast.error(e.message)
  }
}

const statusColor = { Tersedia: 'var(--color-violet-medium)', 'Ter-DP': '#f59e0b', Terjual: '#71717a' }
</script>

<template>
  <div>
    <div class="flex items-center justify-between">
      <h2 class="font-display text-xl font-semibold text-app">Kelola Stok</h2>
      <button class="px-4 py-2 text-sm font-semibold btn-brand" @click="openAdd">
        + Tambah Stok
      </button>
    </div>

    <div v-if="loading" class="mt-6 space-y-2">
      <div v-for="i in 4" :key="i" class="h-16 animate-pulse rounded-xl bg-surface-2" />
    </div>

    <div v-else class="mt-6 overflow-x-auto rounded-2xl border border-app">
      <table class="w-full text-left text-sm">
        <thead class="bg-surface-2 text-xs text-app-muted">
          <tr>
            <th class="px-2 py-3 sm:px-4">Kode</th>
            <th class="px-2 py-3 sm:px-4">Harga</th>
            <th class="px-2 py-3 sm:px-4">Status</th>
            <th class="px-2 py-3 sm:px-4">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--border)]">
          <tr v-for="item in stokList" :key="item.id">
            <td class="whitespace-nowrap px-2 py-3 font-medium text-app sm:px-4">{{ item.kode }}</td>
            <td class="whitespace-nowrap px-2 py-3 text-xs text-app-muted sm:px-4 sm:text-sm">Rp{{ new Intl.NumberFormat('id-ID').format(item.harga) }}</td>
            <td class="px-2 py-3 sm:px-4">
              <button
                class="rounded-full px-3 py-1 text-xs font-semibold text-white"
                :style="{ backgroundColor: statusColor[item.status] }"
                @click="handleQuickStatus(item)"
                title="Klik untuk ganti status"
              >
                {{ item.status }}
              </button>
            </td>
            <td class="px-2 py-3 sm:px-4">
              <div class="flex gap-1">
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-surface-2"
                  style="hover:color: var(--accent);"
                  title="Edit stok"
                  aria-label="Edit stok"
                  @click="openEdit(item)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-500/10"
                  title="Hapus stok"
                  aria-label="Hapus stok"
                  @click="handleDelete(item)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!stokList.length">
            <td colspan="4" class="px-4 py-8 text-center text-app-muted">Belum ada stok.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <StokFormModal v-model="modalOpen" :edit-item="editItem" @saved="refetch" />
  </div>
</template>
