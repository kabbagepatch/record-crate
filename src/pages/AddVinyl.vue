<script setup lang="ts">
import { AxiosError } from 'axios';
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router';

import VinylDetails from '../components/VinylDetails.vue';
import * as service from '../services/vinyls';
import type { Vinyl } from '../types';
import WarningModal from '../components/WarningModal.vue';

const route = useRoute();
const router = useRouter();
const vinylId = route.params.id as string;

const vinyl = ref<Vinyl>();

const showWarning = ref(false);
const warningDescription = ref('');

const getDiscogsVinyl = async (id: string) => {
  try {
    vinyl.value = await service.getDiscogsVinyl(id);
  } catch (e) {
    console.error(e);
    showWarning.value = true;
  }
}
watch(() => vinylId, getDiscogsVinyl);
onMounted(() => getDiscogsVinyl(vinylId));

const onAddVinyl = async () => {
  if (!vinyl.value) return;

  try {
    const res = await service.createVinyl(vinyl.value.id);
    router.push(res.data.id ? `/${res.data.id}` : '/');
  } catch (e) {
    console.error(e);
    if (e instanceof AxiosError) {
      if (e.response?.status === 403) {
        showWarning.value = true;
        warningDescription.value = 'You have reached your vinyl limit. Please complete sign up to add more vinyls.';
      } else {
        showWarning.value = true;
        warningDescription.value = 'An error occurred while adding the vinyl. Please try again.';
      }
    }
  }
}

</script>

<template>
  <VinylDetails :vinyl="vinyl" :on-add="onAddVinyl" />
  <WarningModal v-if="showWarning" @close="showWarning=false" :description="warningDescription" />
</template>

<style scoped>
</style>
