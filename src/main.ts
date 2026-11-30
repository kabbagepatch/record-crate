import { createApp, watch } from 'vue'
import { createWebHistory, createRouter } from 'vue-router'

import { auth, currentUser, userLoaded } from './firebaseApp';
import App from './App.vue'
import './style.css';

import VinylActivity from './pages/VinylActivity.vue'
import VinylCatalog from './pages/VinylCatalog.vue'
import VinylPage from './pages/VinylPage.vue';
import SearchVinyl from './pages/SearchVinyl.vue'
import Login from './pages/Login.vue';
import AddVinyl from './pages/AddVinyl.vue';
import VinylStats from './pages/VinylStats.vue';

const routes = [
  { path: '/login', component: Login },
  { path: '/verify-email', component: Login },
  { path: '/stats', component: VinylStats, meta: { requiresAuth: true }, },
  { path: '/add', component: SearchVinyl, meta: { requiresAuth: true }, },
  { path: '/add/:id', component: AddVinyl, meta: { requiresAuth: true }, },
  { path: '/:id', component: VinylPage, meta: { requiresAuth: true }, },
  { path: '/activity', component: VinylActivity, meta: { requiresAuth: true }, },
  { path: '/', component: VinylCatalog, meta: { requiresAuth: true }, },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  if (!userLoaded.value) {
    if (to.meta.requiresAuth && localStorage.getItem('signed-in')) return;
    await auth.authStateReady();
  }

  if (to.meta.requiresAuth && !currentUser.value) {
    return '/login';
  }
  if (to.meta.requiresAuth && currentUser.value && !currentUser.value.emailVerified && !currentUser.value.isAnonymous) {
    return '/verify-email';
  }
});

watch(userLoaded, () => {
  if (!router.currentRoute.value.meta.requiresAuth) return;
  if (!currentUser.value) router.replace('/login');
  else if (!currentUser.value.emailVerified && !currentUser.value.isAnonymous) router.replace('/verify-email');
});

createApp(App).use(router).mount('#app')
