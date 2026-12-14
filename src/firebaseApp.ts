import { ref } from 'vue';
import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: "tracker-services-508200.firebaseapp.com",
  projectId: "tracker-services-508200",
  storageBucket: "tracker-services-508200.firebasestorage.app",
  messagingSenderId: "425540880944",
  appId: "1:425540880944:web:105860928390b790c93bf5",
  measurementId: "G-E59M8W8GVK"
};

const firebaseApp = initializeApp(firebaseConfig);
if (import.meta.env.DEV) {
  // @ts-ignore
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN;
}
export const appCheck = initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaEnterpriseProvider(import.meta.env.VITE_RECAPTCHA_KEY),
  isTokenAutoRefreshEnabled: true,
});
export const auth = initializeAuth(firebaseApp, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
});

export const currentUser = ref<User | null>(null);
export const userLoaded = ref(false)
onAuthStateChanged(auth, user => {
  const previousUid = currentUser.value?.uid;
  currentUser.value = user;
  if (user && (user.emailVerified || user.isAnonymous)) {
    localStorage.setItem('signed-in', '1');
  } else {
    localStorage.removeItem('signed-in');
    localStorage.removeItem('catalog-data');
  }
  if (previousUid && previousUid !== user?.uid) {
    localStorage.removeItem('catalog-data');
    window.location.replace('/');
  }
  userLoaded.value = true;
});

export default firebaseApp;
