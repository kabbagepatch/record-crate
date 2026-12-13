<script setup lang="ts">
import Modal from './Modal.vue';

defineProps<{
  title: string,
  description: string,
  buttonText: string,
  onConfirm: Function,
  onClose?: Function,
}>();

</script>

<template>
  <Modal @close="onClose">
    <template #header>
      <h2 class="modal-title">{{ title }}</h2>
    </template>
    <template #body>
      <div class="model-description">{{ description }}</div>
    </template>
    <template #footer>
      <button class="confirm-button" @click="onConfirm()">{{ buttonText }}</button>
    </template>
  </Modal>
</template>

<style scoped>
  .modal-title {
    margin: 0;
  }

  .model-description {
    padding-bottom: 30px;
  }

  .confirm-button {
    border: 1px solid var(--color-white);
    padding: 0.5em 1em;
  }
</style>