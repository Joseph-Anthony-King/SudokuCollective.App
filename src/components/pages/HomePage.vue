<template>
  <v-container
    max-width="720"
    class="py-8">
    <h1>Welcome to Sudoku Collective</h1>
    <p class="mt-4">Sign in or create an account to access your Sudoku games.</p>
    <div class="d-flex flex-wrap ga-3 mt-6">
      <v-btn
        to="/login"
        color="primary"
        >Sign in</v-btn
      >
      <v-btn
        to="/signup"
        variant="outlined"
        >Sign up</v-btn
      >
    </div>
  </v-container>
</template>

<script setup lang="js">
  import { onMounted } from 'vue';
  import { useAdminStore } from '@/stores/adminStore';

  const adminStore = useAdminStore();

  onMounted(async () => {
    if (adminStore.getUser()?.isLoggedIn) {
      return;
    }
    try {
      await adminStore.initializeStoreAsync();
    } catch (error) {
      console.error('Unable to initialize the admin store', error);
    }
  });
</script>
