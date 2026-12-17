<template>
  <GamePage :game-id="gameId" />
</template>

<script setup lang="js">
  import GamePage from '@/components/pages/GamePage.vue';

  defineProps({
    gameId: {
      type: Number,
      required: true,
    },
  });
</script>
