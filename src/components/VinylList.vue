<script setup lang="ts">
import type { Vinyl } from '../types';

const props = defineProps<{
  vinyls: Vinyl[],
  onVinylSelect?: (vinyl: Vinyl) => void,
  onAdd?: (vinyl: Vinyl) => void,
}>()

const addClick = (e: PointerEvent, vinyl: Vinyl) => {
  e.stopPropagation();
  if (props.onAdd) props.onAdd(vinyl);
}

const selectClick = (vinyl: Vinyl) => {
  if (props.onVinylSelect) props.onVinylSelect(vinyl)
}

</script>

<template>
  <div class="albums">
    <div
      class="album-item"
      v-for="vinyl in vinyls"
      @click="selectClick(vinyl)"
      :style="{
        backgroundColor: vinyl?.albumColors?.[1] ? vinyl.albumColors[1] + '70' : 'var(--color-tile-hi)',
      }"
    >
      <div class="album-info">
        <img v-if="vinyl.imageUrl" class="album-art" :src="vinyl.imageUrl" :alt="vinyl.album">
        <div v-else class="album-art" :style="{ backgroundColor: 'var(--color-black)' }" />
        <div class="album-name">
          <div class="album">{{ vinyl.album }}</div>
          <div class="artist">{{ vinyl.artist }}</div>
        </div>
      </div>
      <div v-if="vinyl.favorite" class="icon-container"><img class="icon" src="../assets/icons/heart-filled.png" /></div>
      <button v-if="onAdd" class="add-button" @click="(e) => addClick(e, vinyl)">+</button>
    </div>
  </div>
</template>

<style scoped>
  .albums {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 8px 0;
  }

  .album-item {
    background-color: var(--color-tile);
    padding: 2px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .album-info {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .album-art {
    width: 75px;
    height: 75px;
    border-radius: 5px;
  }

  .album {
    font-weight: bold;
    line-height: 1.2em;
  }

  .artist {
    font-size: 15px;
  }

  .icon-container {
    display: flex;
    align-items: center;
    padding-right: 10px;
  }

  .icon {
    width: 20px;
  }

  .add-button {
    font-size: 24px;
    line-height: 0.9em;
    padding: 8px 12px;
    margin-right: 8px;
  }
</style>
