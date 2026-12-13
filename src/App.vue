<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import PWABadge from './components/PWABadge.vue';
import { currentUser, userLoaded } from './firebaseApp';
import { getMe, signOut } from './services/users';
import NavBar from './components/NavBar.vue';
import ConfirmationModal from './components/ConfirmationModal.vue';

const router = useRouter();

const isGuest = ref(false);
watch(currentUser, (newValue) => {
  if (newValue) {
    getMe().then((me) => {
      isGuest.value = (me && !me.email);
    }).catch((e) => {
      if (e?.status !== 404) console.error(e);
      isGuest.value = true;
    });
  }
});

const showModal = ref(false);
const logoutUser = async () => {
  try {
    await signOut();
    localStorage.removeItem('catalog-data');
    router.replace('/login');
  } catch (e) {
    console.error(e);
  } finally {
    showModal.value = false;
  }
}
const onLogout = () => {
  if (isGuest.value) {
    showModal.value = true;
  } else {
    logoutUser();
  }
}

</script>

<template>
  <div class="header">
    <ConfirmationModal
      v-if="showModal"
      title="Before you go"
      description="You are in guest mode. Logging out will end your guest session, and you will lose any vinyls you have saved in your catalog. Are you sure you want to log out?"
      button-text="Logout"
      @confirm="logoutUser"
      @close="showModal = false"
    />
    <a href="/" :style="{ color: 'var(--color-white)' }">
      <div class="title">
        <img :style="{ width: '32px', height: '32px' }" src="./assets/vinyl.png" />
        <h1>{{ $route.path.includes('/stats') ? 'Vinyl Stats' : ($route.path.includes('/activity') ? 'Turntable Activity' : 'Record Crate') }}</h1>
      </div>
    </a>
    
    <div class="icon-buttons" v-if="userLoaded && currentUser">
      <button v-if="$route.path !== '/' && $route.path !== '/login' && $route.path !== '/verify-email'" class="icon-button" @click="$router.back()">
        <img class="icon" src="./assets/icons/back.png" />
      </button>
      <button v-if="isGuest" class="icon-button" @click="$router.push('/login')">
        <img class="icon" src="./assets/icons/login.png" />
      </button>
      <button class="icon-button" @click="onLogout">
        <img class="icon" src="./assets/icons/logout.png" />
      </button>
    </div>
  </div>
  <div class="app-content">
    <RouterView :key="$route.fullPath" />
    <PWABadge />
  </div>
  <NavBar />
</template>

<style scoped>
  a {
    text-decoration: none;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 8px;
    height: 32px;
    background-color: var(--color-bg-deeper);
  }

  .title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .title h1 {
    font-size: 20px;
  }

  .icon-button {
    margin-right: -4px;
  }
</style>
