<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import VinylList from '../components/VinylList.vue';
import { getVinyls, searchVinyls } from '../services/vinyls';
import { getMe } from '../services/users.ts';
import type { Vinyl } from '../types';

const router = useRouter();
const route = useRoute();

const selectVinyl = (vinyl: Vinyl) => {
  router.push(`/add/${vinyl.releaseId}`);
}

const results = ref<Vinyl[]>([]);
const catalogVinyls = ref<Vinyl[]>([]);
const existingVinyls = ref<Vinyl[]>([]);
const loading = ref(false);
const error = ref(false);
const errorMessage = ref('');
const search = ref(route.query?.search as string);

const searchAlbum = async (term: string, getCatalog = true) => {
  if (!term) return;

  if (getCatalog) catalogVinyls.value = await getVinyls();
  existingVinyls.value = catalogVinyls.value.filter(v => (
      v.album.toLowerCase().includes(term.toLowerCase())
      || v.artist.toLowerCase().includes(term.toLowerCase())
    ));

  loading.value = true;
  try {
    const vinylResults = await searchVinyls(term);
    results.value = vinylResults.map(v => ({
      releaseId: v.releaseId,
      album: v.title,
      artist: v.discColorText,
      imageUrl: v.imageUrl,
    })) as Vinyl[];
  } catch (e: any) {
    console.error(e);
    error.value = true;
    e?.status === 403
      ? errorMessage.value = 'You have reached the guest search limit. Please complete sign up to continue.'
      : errorMessage.value = 'An error occurred while searching for albums. Please try again later.';
  } finally {
    loading.value = false;
  }
}

const onSearch = (e: Event) => {
  e.preventDefault();
  if (!user.value) {
    error.value = true;
    errorMessage.value = 'An error occurred while searching for albums. Please try again later.';
    return;
  }

  if (search.value && search.value.trim()) {
    if (search.value.trim().length <= 2) {
      error.value = true;
      errorMessage.value = 'Please enter at least 3 characters to search';
    } else if (user.value.email || user.value.anonymousDiscogsRequestsRemaining > 0) {
      if (!user.value.email) user.value.anonymousDiscogsRequestsRemaining--;
      router.push({ query: { search: search.value.trim() } });
    }
  } else {
    results.value = [];
  }
}

const user = ref<any>(null);
onMounted(() => {
  getMe().then((me) => {
    user.value = me;
    if (me && (me.email || me.anonymousDiscogsRequestsRemaining > 0) && search.value) {
      searchAlbum(search.value.trim());
    }
  });
});

</script>

<template>
  <form class="action-bar" @submit="onSearch">
    <input
      class="album-search"
      v-model="search"
      type="text"
      placeholder="Search for albums..."
    />
    <button type="submit" class="search-button">
      <img class="icon" src="../assets/icons/search.png" />
    </button>
  </form>
  <div class="subtext">
    Data provided by <a :href="search ? `https://www.discogs.com/search/?q=${encodeURIComponent(search)}&type=release` : 'https://www.discogs.com'" target="_blank">Discogs</a>
  </div>
  <div v-if="error" class="message error">{{ errorMessage }}</div>
  <div v-else-if="loading" class="message">Searching...</div>
  <div v-else-if="!results.length" class="messages">
    <div class="message">Add New Records to your Crate</div>
    <div v-if="user && !user.email" class="message">
      <div>You have {{ user.anonymousDiscogsRequestsRemaining }} searches remaining</div>
      <div><a @click="$router.push('/login')">Sign up</a> to keep searching.</div>
    </div>
  </div>
  <div class="content" v-else>
    <div v-if="existingVinyls.length" >
      <h3 class="section-title">Already in Crate</h3>
      <VinylList :vinyls="existingVinyls" />
      <h3 class="section-title">Results</h3>
    </div>
    <VinylList :vinyls="results" @add="selectVinyl" @vinylSelect="selectVinyl" />
  </div>
</template>

<style scoped>
  .search-header {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
  }

  .section-title {
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
    margin: 10px 0 0 0;
    font-weight: normal;
  }

  .action-bar {
    display: flex;
    align-items: center;
    margin: 4px 0;
  }

  .album-search {
    width: calc(100% - 16px);
    padding: 8px 16px;
    height: 19px;
    font-size: 16px;
    border-radius: 10px;
    border: none;
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    background-color: var(--color-secondary);
  }

  .album-search::placeholder {
    color: var(--color-secondary-light);
    opacity: 1;
  }

  .search-button {
    width: 45px;
    height: 35px;
    padding: 6px 8px;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    background-color: var(--color-secondary-deep);
  }

  .subtext {
    font-size: 10px;
    text-align: right;
    margin-right: 4px;
    margin-bottom: 8px;
  }

  .content {
    padding: 0 4px;
  }

  .messages {
    padding: 16px 0;
  }

  .message {
    text-align: center;
    color: var(--color-text-muted);
    padding: 8px 0;
  }

  .message {
    padding: 32px 0;
    text-align: center;
    color: var(--color-text);
  }

  .error {
    color: var(--color-error)
  }
</style>
