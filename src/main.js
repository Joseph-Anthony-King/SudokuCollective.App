import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import { EncryptStorageNoble } from 'encrypt-storage';
import vuetify from '@/plugins/vuetify';
import App from './App.vue';
import router from './router';

const encryptStorage = new EncryptStorageNoble(import.meta.env.VITE_APP_CACHE_SECRET, {
  storageType: 'localStorage',
});

const pinia = createPinia();

// Persistence is opt-in per store (see adminStore's `persist` option).
pinia.use(
  createPersistedState({
    storage: {
      getItem: (key) => encryptStorage.getItem(key),
      setItem: (key, value) => encryptStorage.setItem(key, value),
    },
  }),
);

const app = createApp(App);

app.use(pinia).use(router).use(vuetify).mount('#app');
