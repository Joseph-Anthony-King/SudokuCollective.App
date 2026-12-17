<template>
  <v-app :theme="theme">
    <v-app-bar>
      <v-app-bar-title class="app-title">Vue Sudoku</v-app-bar-title>
      <nav
        class="navigation-links"
        aria-label="Main navigation">
        <v-btn to="/">Home</v-btn>
        <v-btn to="/games">Games</v-btn>
        <v-btn to="/login">Sign in</v-btn>
        <v-btn to="/signup">Sign up</v-btn>
      </nav>
      <v-btn
        :aria-label="`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`"
        @click="toggleTheme">
        <v-icon aria-hidden="true">mdi-theme-light-dark</v-icon>
        <span class="d-none d-md-inline ml-2">
          Switch to {{ theme === 'light' ? 'dark' : 'light' }} mode
        </span>
      </v-btn>
    </v-app-bar>
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup lang="js">
  import { ref } from 'vue';

  const theme = ref('light');
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
  };
</script>

<style scoped>
  .app-title {
    flex: 0 0 auto;
  }

  .navigation-links {
    display: flex;
    flex: 1 1 auto;
    min-width: 0;
    overflow-x: auto;
    white-space: nowrap;
  }
</style>
