<template>
  <v-container max-width="720">
    <v-card
      class="pa-4"
      :title="`Game ${gameId}`">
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
        v-else-if="cells.length !== 81"
        type="error"
        text="Unable to display this game: the Sudoku matrix must contain 81 cells."></v-alert>
      <fieldset
        v-else
        class="board-fieldset"
        :disabled="isChecking">
        <div class="sudoku-board">
          <SudokuCell
            v-for="cell in cells"
            :key="cell.id"
            :sudoku-cell="cell" />
        </div>
      </fieldset>
      <v-alert
        v-if="checkResult"
        class="mt-4"
        :type="checkResult.isSuccess ? 'info' : 'error'"
        :text="checkResult.message"
        role="status"></v-alert>
      <div class="d-flex flex-wrap ga-3 mt-4">
        <v-btn
          color="primary"
          :loading="isChecking"
          :disabled="isLoading || !!errorMessage || cells.length !== 81 || isChecking"
          @click="checkGame">
          Check game
        </v-btn>
        <v-btn
          color="primary"
          :disabled="isChecking"
          :to="{ name: 'games' }">
          Main Screen
        </v-btn>
      </div>
    </v-card>
  </v-container>
</template>

<script setup lang="js">
  import { computed, onMounted, ref, watch } from 'vue';
  import SudokuCell from '@/components/widgets/SudokuCell.vue';
  import { useGameStore } from '@/stores/gameStore';

  const props = defineProps({
    gameId: {
      type: Number,
      required: true,
    },
  });

  const gameStore = useGameStore();

  const isLoading = ref(true);
  const isChecking = ref(false);
  const errorMessage = ref(null);
  const checkResult = ref(null);
  const cells = computed(() => gameStore.game?.sudokuMatrix?.sudokuCells ?? []);

  watch(
    () => cells.value.map((cell) => cell.displayedValue),
    () => {
      checkResult.value = null;
    },
  );

  const checkGame = async () => {
    if (isChecking.value) return;
    checkResult.value = null;
    isChecking.value = true;
    try {
      checkResult.value = await gameStore.checkGameAsync({
        gameId: props.gameId,
        sudokuCells: cells.value.map((cell) => ({ ...cell })),
      });
    } catch (error) {
      console.error('Unable to check the game', error);
      checkResult.value = {
        isSuccess: false,
        message: 'Unable to check the game. Please try again.',
      };
    } finally {
      isChecking.value = false;
    }
  };

  onMounted(async () => {
    try {
      if (gameStore.getGame?.id !== props.gameId) {
        const result = await gameStore.getMyGameAsync(props.gameId);
        if (!result.isSuccess) {
          errorMessage.value = result.message;
        }
      }
    } finally {
      isLoading.value = false;
    }
  });
</script>

<style scoped>
  .board-fieldset {
    min-width: 0;
    padding: 0;
    border: 0;
    margin: 0;
  }

  .sudoku-board {
    display: grid;
    grid-template-columns: repeat(9, minmax(0, 1fr));
    border: 2px solid currentColor;
  }

  .sudoku-board > * {
    position: relative;
  }

  .sudoku-board > :nth-child(9n + 3),
  .sudoku-board > :nth-child(9n + 6) {
    border-right-color: currentColor;
  }

  .sudoku-board > :nth-child(n + 19):nth-child(-n + 27),
  .sudoku-board > :nth-child(n + 46):nth-child(-n + 54) {
    border-bottom-color: currentColor;
  }

  .sudoku-board > :nth-child(9n + 3)::after,
  .sudoku-board > :nth-child(9n + 6)::after,
  .sudoku-board > :nth-child(n + 19):nth-child(-n + 27)::before,
  .sudoku-board > :nth-child(n + 46):nth-child(-n + 54)::before {
    content: '';
    position: absolute;
    background: currentColor;
    pointer-events: none;
    z-index: 1;
  }

  .sudoku-board > :nth-child(9n + 3)::after,
  .sudoku-board > :nth-child(9n + 6)::after {
    inset: 0 0 0 auto;
    width: 2px;
  }

  .sudoku-board > :nth-child(n + 19):nth-child(-n + 27)::before,
  .sudoku-board > :nth-child(n + 46):nth-child(-n + 54)::before {
    inset: auto 0 0;
    height: 2px;
  }
</style>
