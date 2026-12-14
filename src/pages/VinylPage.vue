<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router';

import type { Vinyl, VinylPlay } from '../types';
import * as service from '../services/vinyls';
import VinylDetails from '../components/VinylDetails.vue';
import AddVinylModal from '../components/AddVinylModal.vue';
import ActivityList from '../components/ActivityList.vue';
import ConfirmationModal from '../components/ConfirmationModal.vue';
import WarningModal from '../components/WarningModal.vue';

const router = useRouter();
const route = useRoute();
const vinylId = route.params.id as string;

const vinyl = ref<Vinyl>();
const plays = ref<VinylPlay[]>([]);
const loading = ref(false);
const error = ref(false);
const showEditModal = ref(false);
const showDeleteModal = ref(false);
const showWarning = ref(false);

const fetchVinylPlays = async (id: string) => {
  try {
    plays.value = (await service.getVinylPlays(id)).map(p => {
      return { ...vinyl.value, ...p, vinylId: id }
    });
    plays.value.sort((a, b) => (Date.parse(b.timestamp) - Date.parse(a.timestamp)))
  } catch (e) {
    error.value = true;
  }
}

const fetchVinyl = async (id: string) => {
  loading.value = true;
  try {
    vinyl.value = await service.getVinyl(id);
    fetchVinylPlays(id);
  } catch (e) {
    error.value = true;
  } finally {
    loading.value = false;
  }
}
watch(() => vinylId, fetchVinyl);
onMounted(() => fetchVinyl(vinylId));

const favoriteVinyl = async () => {
  if (!vinyl.value) return;

  try {
    await service.favoriteVinyl(vinylId, !vinyl.value.favorite)
    vinyl.value.favorite = !vinyl.value?.favorite;
  } catch (e) {
    console.error(e);
  }
}

const updateVinyl = async (data: Vinyl) => {
  try {
    vinyl.value = await service.updateVinyl(vinylId, data);
    showEditModal.value = false;
  } catch(e : any) {
    showWarning.value = true;
  }
}

const deleteVinyl = async () => {
  try {
    await service.deleteVinyl(vinylId);
    showDeleteModal.value = false
    router.push('/');
  } catch(e : any) {
    showWarning.value = true;
  }
}

const playVinyl = async () => {
  if (!vinyl.value) return;
  const sides = Array.from({ length: vinyl.value.nSides }, (_, i) => i + 1);
  try {
    await service.playVinyl(vinylId, { sides });
    router.push('/activity');
  } catch(e : any) {
    showWarning.value = true;
  }
}

</script>

<template>
  <AddVinylModal v-if="showEditModal && vinyl" @close="showEditModal = false" :selected-vinyl="vinyl" @save-vinyl="updateVinyl" />
  <ConfirmationModal
    v-if="showDeleteModal && vinyl"
    title="Are you sure?"
    description="Are you sure you want to delete this vinyl from your catalog? This action cannot be undone. Your plays for the vinyl won't be deleted"
    buttonText="Confirm"
    @confirm="deleteVinyl"
    @close="showDeleteModal = false"
  />
  <WarningModal v-if="showWarning" @close="showWarning=false" />
  <div v-if="error" class="message error">There was an error loading the vinyl. Please try again later</div>
  <div v-else-if="loading" class="message">Loading...</div>
  <div v-else>
    <VinylDetails v-if="vinyl" :vinyl="vinyl" :on-play="playVinyl" />
    <div v-if="vinyl" class="buttons">
      <button class="icon-button" @click="favoriteVinyl()">
        <img v-if="vinyl?.favorite" class="icon" src="../assets/icons/heart-filled.png" />
        <img v-else class="icon" src="../assets/icons/heart.png" />
      </button>
      <button class="icon-button" @click="showEditModal = true">
        <img class="icon" src="../assets/icons/edit.png" />
      </button>
      <button class="icon-button" @click="showDeleteModal = true">
        <img class="icon" src="../assets/icons/delete.png" />
      </button>
    </div>
    <h3 v-if="plays && plays.length > 0" class="subheader">Play Activity</h3>
    <ActivityList v-if="plays && plays.length > 0" :vinyl-plays="plays" />
  </div>
</template>

<style scoped>
  .message {
    padding: 32px 0;
    text-align: center;
    color: var(--color-text-muted);
  }

  .error {
    color: var(--color-error)
  }

  .subheader {
    margin: 6px 2px;
  }

  .buttons {
    margin-bottom: 40px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }
</style>
