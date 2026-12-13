<script setup lang="ts">
import { onMounted, ref } from 'vue';

defineProps<{
  warningMode?: boolean
  onClose?: any
}>()

const dialog = ref<HTMLDialogElement>();
onMounted(() => dialog.value?.showModal());
</script>

<template>
  <dialog ref="dialog" aria-labelledby="modal-header" @close="onClose" @click.self="onClose">
    <div class="modal">
      <header :class="`modal-header ${warningMode ? 'modal-header-warning' : ''}`">
        <slot name="header">
          This is the default title!
        </slot>
      </header>

      <section class="modal-body">
        <slot name="body">
          This is the default body!
        </slot>
      </section>

      <footer class="modal-footer">
        <button v-if="warningMode" @click="onClose">Ok</button>
        <button v-else class="cancel-button" @click="onClose">Cancel</button>
        <slot name="footer" />
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
dialog::backdrop {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: var(--color-overlay);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

dialog {
  border: 2px solid var(--color-bg-deeper);
  padding: 0;
  border-radius: 10px;
}

.modal {
  background-color: var(--color-bg);
  color: var(--color-text);
  box-shadow: 2px 2px 5px 1px var(--color-black);
  overflow-x: auto;
  display: flex;
  flex-direction: column;
  min-width: min(350px, calc(100vw - 40px));
}

.modal-header, .modal-footer {
  min-height: 40px;
  padding: 15px;
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 12px;
}

.modal-header {
  color: var(--color-white);
  background-color: var(--color-bg-deeper);
  margin-bottom: 15px;
  padding-bottom: 5px;
}

.modal-header-warning {
  background-color: var(--color-error);
}

.modal-header h2 {
  font-size: 1.5em;
}

.modal-footer {
  justify-content: end;
}

.cancel-button {
  border: 1px solid var(--color-text);
  background-color: var(--color-bg);
  color: var(--color-text);
  padding: 0.5em 1em;
}

.modal-body {
  padding: 0 15px;
}
</style>