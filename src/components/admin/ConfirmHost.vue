<script setup>
import { watch, nextTick, ref } from 'vue'
import { useConfirmState } from '@/composables/useConfirm'
import BIcon from '@/components/ui/BIcon.vue'

const { state, answer } = useConfirmState()
const okBtn = ref(null)

watch(state, async (v) => {
  if (v) {
    await nextTick()
    okBtn.value?.focus()
  }
})
function onKey(e) {
  if (e.key === 'Escape') answer(false)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="adm-fade">
      <div v-if="state" class="adm" @keydown="onKey">
        <div class="adm-overlay" @click="answer(false)" />
        <div class="adm-dialog" role="alertdialog" aria-modal="true" :aria-label="state.title">
          <div class="flex items-start gap-3">
            <span
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full"
              :style="{ background: state.danger ? 'var(--a-bad-soft)' : 'var(--a-accent-soft)', color: state.danger ? 'var(--a-bad)' : 'var(--a-accent)' }"
            >
              <BIcon :name="state.danger ? 'exclamation-triangle' : 'info-circle'" :size="17" />
            </span>
            <div class="min-w-0">
              <h3 class="text-base font-semibold">{{ state.title }}</h3>
              <p v-if="state.message" class="adm-muted mt-1 text-sm leading-relaxed">{{ state.message }}</p>
            </div>
          </div>
          <div class="mt-5 flex justify-end gap-2">
            <button type="button" class="adm-btn" @click="answer(false)">{{ state.cancelText }}</button>
            <button ref="okBtn" type="button" class="adm-btn" :class="state.danger ? 'adm-btn-danger' : 'adm-btn-primary'" @click="answer(true)">
              {{ state.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.adm-fade-enter-active, .adm-fade-leave-active { transition: opacity 0.18s ease; }
.adm-fade-enter-from, .adm-fade-leave-to { opacity: 0; }
</style>
