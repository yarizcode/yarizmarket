import { ref } from 'vue'

// Dialog konfirmasi bergaya admin (pengganti window.confirm).
// Pakai: const { confirm } = useConfirm(); if (!(await confirm({ title, message, confirmText, danger }))) return
const state = ref(null)

export function useConfirm() {
  function confirm(options = {}) {
    return new Promise((resolve) => {
      state.value = { title: 'Yakin?', message: '', confirmText: 'Ya', cancelText: 'Batal', danger: false, ...options, resolve }
    })
  }
  return { confirm }
}

export function useConfirmState() {
  function answer(value) {
    state.value?.resolve(value)
    state.value = null
  }
  return { state, answer }
}
