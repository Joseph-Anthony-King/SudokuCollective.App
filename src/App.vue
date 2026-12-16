<template>
  <v-app :theme="theme">
    <v-toolbar>
      <v-toolbar-title>Vue Sudoku</v-toolbar-title>
      <v-btn @click="toggleTheme">
        Switch to {{ theme === 'light' ? 'dark' : 'light' }} mode
      </v-btn>
    </v-toolbar>
    <router-view />
  </v-app>
</template>

<script setup lang="js">
  import { ref } from 'vue';

  const theme = ref('light');
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
  };
</script>
