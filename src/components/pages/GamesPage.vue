<template>
  <v-container max-width="720">
    <v-card
      class="pa-4"
      title="Saved games">
      <v-form
        class="mb-4"
        @submit.prevent="createGame">
        <v-select
          v-model="difficultyLevel"
          label="Difficulty"
          :items="difficulties"
          :disabled="isCreating"></v-select>
        <v-btn
          type="submit"
          color="primary"
          :loading="isCreating"
          :disabled="isCreating">
          New game
        </v-btn>
        <v-alert
          v-if="createError"
          class="mt-4"
          type="error"
          :text="createError"></v-alert>
      </v-form>
      <div
        v-if="isLoading"
        class="text-center pa-6">
        <v-progress-circular
          indeterminate
          color="primary"></v-progress-circular>
      </div>
      <v-alert
        v-else-if="errorMessage"
        type="error"
        :text="errorMessage"></v-alert>
      <v-alert
        v-else-if="games.length === 0"
        type="info"
        text="You have no saved games yet."></v-alert>
      <v-list
        v-else
        lines="two">
        <v-list-item
          v-for="game in games"
          :key="game.id"
          :title="`Game ${game.id}`"
          :subtitle="subtitleFor(game)">
          <template #append>
            <v-btn
              variant="text"
              color="primary"
              :loading="loadingGameId === game.id"
              :disabled="loadingGameId !== null"
              @click="loadGame(game.id)">
              Load
            </v-btn>
          </template>
        </v-list-item>
      </v-list>
    </v-card>
  </v-container>
</template>

<script setup lang="js">
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { useGameStore } from '@/stores/gameStore';

  const router = useRouter();
  const gameStore = useGameStore();

  const isLoading = ref(true);
  const errorMessage = ref(null);
  const loadingGameId = ref(null);
  const isCreating = ref(false);
  const createError = ref(null);
  const difficultyLevel = ref(2);
  const difficulties = [
    { title: 'Easy', value: 2 },
    { title: 'Medium', value: 3 },
    { title: 'Hard', value: 4 },
    { title: 'Evil', value: 5 },
  ];
  const games = computed(() => gameStore.getGames ?? []);

  const createGame = async () => {
    if (isCreating.value) return;
    createError.value = null;
    isCreating.value = true;
    try {
      const result = await gameStore.createGameAsync(difficultyLevel.value);
      if (!result.isSuccess) {
        createError.value = result.message;
        return;
      }
      if (!Number.isInteger(result.game?.id) || result.game.id <= 0) {
        createError.value = 'The new game did not have a valid ID.';
        return;
      }
      await router.push({ name: 'game', params: { gameId: result.game.id } });
    } catch (error) {
      console.error('Unable to create the game', error);
      createError.value = 'Unable to create the game. Please try again.';
    } finally {
      isCreating.value = false;
    }
  };

  const subtitleFor = (game) => {
    const difficulty = game.sudokuMatrix?.difficulty?.displayName ?? 'Unknown difficulty';
    const updated = game.dateUpdated ? new Date(game.dateUpdated).toLocaleString() : 'unknown';
    return `${difficulty} · Score ${game.score} · Last played ${updated}`;
  };

  const loadGame = async (gameId) => {
    errorMessage.value = null;
    loadingGameId.value = gameId;
    try {
      const result = await gameStore.getMyGameAsync(gameId);
      if (!result.isSuccess) {
        errorMessage.value = result.message;
        return;
      }
      await router.push({ name: 'game', params: { gameId } });
    } finally {
      loadingGameId.value = null;
    }
  };

  onMounted(async () => {
    try {
      const result = await gameStore.getMyGamesAsync();
      if (!result.isSuccess) {
        errorMessage.value = result.message;
      }
    } finally {
      isLoading.value = false;
    }
  });
</script>
