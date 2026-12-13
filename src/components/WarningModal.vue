<script setup lang="ts">
import Modal from './Modal.vue';

const props = defineProps<{
  title?: string,
  description?: string,
  onClose: Function,
}>();

</script>

<template>
  <Modal :warningMode="true" @close="onClose">
    <template #header>
      <h2 class="modal-title">{{ title || "Error" }}</h2>
    </template>
    <template #body>
      <div class="model-description">{{ description || "There was an error with your request. Please try again later" }}</div>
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