<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';

import VinylList from '../components/VinylList.vue';
import VinylTiles from '../components/VinylTiles.vue';
import { getVinyls } from '../services/vinyls';
import type { Vinyl } from '../types';
import { getMe } from '../services/users.ts';

const vinyls = ref<Vinyl[]>(JSON.parse(localStorage.getItem('catalog-data') || "[]") || []);
const loading = ref(false);
const error = ref(false);
let vinylData: Vinyl[] = [];

onMounted(() => window.scrollTo(0, 0));

onMounted(async () => {
  loading.value = vinyls.value.length === 0;
  try {
    const data = await getVinyls();
    vinyls.value = data;
    localStorage.setItem('catalog-data', JSON.stringify(data));
    vinylData = ([] as Vinyl[]).concat(data);
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
});

const user = ref<any>(null);
const isGuest = ref(false);
onMounted(() => {
  getMe().then((me) => {
    user.value = me;
    isGuest.value = (me && !me.email);
  });
});

const search = ref('');
const onSearch = () => {
  if (search.value)
    vinyls.value = vinylData.filter(v => (
      v.album.toLowerCase().includes(search.value.toLowerCase().trim())
      || v.artist.toLowerCase().includes(search.value.toLowerCase().trim())
    ));
  else {
    vinyls.value = ([] as Vinyl[]).concat(vinylData)
  }
}

const view = ref(localStorage.getItem('vinyl-catalog-view') || 'tile');
const toggleView = (v : 'tile' | 'list') => {
  view.value = v;
  localStorage.setItem('vinyl-catalog-view', v);
}

</script>

<template>
  <div class="content">
    <div class="action-bar">
      <label for="album-search">Search Input</label>
      <input id="album-search" v-model="search" type="text" placeholder="Search crate..." @input="onSearch" :disabled="loading" />
      <button :class="`view-toggle ${view === 'tile' ? 'selected' : ''}`" @click="toggleView('tile')">
        <img class="icon" src="../assets/icons/catalog.png" />
      </button>
      <button :class="`view-toggle ${view === 'list' ? 'selected'  : ''}`" @click="toggleView('list')">
        <img class="icon" src="../assets/icons/list.png" />
      </button>
    </div>
    <div v-if="error" class="message error">There was an error loading your vinyls. Please try again later</div>
    <div v-else-if="loading" class="message">Loading...</div>
    <div v-else-if="!vinyls.length" class="message">Your crate is empty. Add a new vinyl <RouterLink to="/add">here</RouterLink></div>
    <VinylList v-else-if="view == 'list'" :vinyls="vinyls" v-on:vinyl-select="(vinyl : Vinyl) => $router.push(`/${vinyl.id}`)" />
    <VinylTiles v-else :vinyls="vinyls" />
    <div v-if="!loading && user && isGuest" class="guest">
      <div v-if="vinyls.length < user.vinylLimit">You can add up to {{ user.vinylLimit }} vinyls as a guest.</div>
      <div v-else>You have reached the guest limit of {{ user.vinylLimit }} vinyls.</div>
      <div><a @click="$router.push('/login')">Sign up</a> to add more.</div>
    </div>
    <div v-if="!error && !loading && vinyls.length > 0" class="subtext">
      Data provided by <a href="https://www.discogs.com" target="_blank">Discogs</a>
    </div>
  </div>
</template>

<style scoped>
  .content {
    width: 100%;
    margin-bottom: 50px;
  }

  .action-bar {
    display: flex;
    align-items: center;
    margin: 4px 0 12px 0;
  }

  .message {
    padding: 32px 0;
    text-align: center;
    color: var(--color-text-muted);
  }

  .error {
    color: var(--color-error)
  }

  .guest {
    text-align: center;
    color: var(--color-text);
    padding: 16px;
  }

  label[for="album-search"]
  {
      display:none;
  }

  #album-search {
    width: 100%;
    height: 19px;
    padding: 8px 16px;
    font-size: 16px;
    border-radius: 10px;
    border: none;
    background-color: var(--color-secondary);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  #album-search::placeholder {
    color: var(--color-secondary-light);
    opacity: 1;
  }

  .view-toggle {
    height: 35px;
    padding: 10px 12px;
    background-color: var(--color-secondary);
  }

  .icon {
    width: 15px;
  }

  .view-toggle.selected {
    background-color: var(--color-secondary-deep);
  }

  .view-toggle:nth-of-type(1) {
    border-radius: 0;
  }

  .view-toggle:nth-of-type(2) {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }

  .subtext {
    font-size: 10px;
    text-align: right;
    margin-right: 4px;
    margin-bottom: 16px;
  }
</style>
