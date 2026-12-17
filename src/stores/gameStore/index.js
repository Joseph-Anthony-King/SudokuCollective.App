import { computed, ref, toRaw } from 'vue';
import { defineStore } from 'pinia';
import { GamesService } from '@/services/gamesService';
import { Game } from '@/models/domain/game';

export const useGameStore = defineStore('gameStore', () => {
  //#region State
  const game = ref(null);
  const games = ref([]);
  //#endregion

  //#region Getters
  const getGame = computed(() => (game.value !== null ? toRaw(game.value) : null));
  const getGames = computed(() => toRaw(games.value));
  //#endregion

  //#region Mutations
  const setGame = (value = null) => {
    if (value !== null && !(value instanceof Game)) {
      throw new Error('Game must be null or an instance of Game');
    }
    game.value = value;
  };

  const setGames = (value = null) => {
    if (value !== null && !Array.isArray(value)) {
      throw new Error('Games must be null or an array');
    }
    games.value = value;
  };
  //#endregion

  //#region Actions
  const createGameAsync = async (difficultyLevel) => {
    const result = await GamesService.createGameAsync(difficultyLevel);

    if (result.isSuccess) {
      game.value = result.game;
    }

    return result;
  };

  const getMyGameAsync = async (gameId) => {
    const result = await GamesService.getMyGameAsync(gameId);

    if (result.isSuccess) {
      game.value = result.game;
    }

    return result;
  };

  const getMyGamesAsync = async () => {
    const result = await GamesService.getMyGamesAsync();

    if (result.isSuccess) {
      games.value = result.games;
    }

    return result;
  };

  const updateMyGameAsync = async (data) => {
    const result = await GamesService.updateMyGameAsync(data);

    if (result.isSuccess) {
      game.value = result.game;
      games.value = games.value.map((item) => (item.id === result.game.id ? result.game : item));
    }

    return result;
  };

  const checkGameAsync = async (data) => GamesService.checkGameAsync(data);

  const deleteMyGameAsync = async (gameId) => {
    const result = await GamesService.deleteMyGameAsync(gameId);

    if (result.isSuccess) {
      if (game.value !== null && game.value.id === gameId) {
        game.value = null;
      }
      games.value = games.value.filter((item) => item.id !== gameId);
    }

    return result;
  };

  const initializeStore = () => {
    game.value = null;
    games.value = [];
  };
  //#endregion

  return {
    game,
    games,
    getGame,
    getGames,
    setGame,
    setGames,
    createGameAsync,
    getMyGameAsync,
    getMyGamesAsync,
    updateMyGameAsync,
    checkGameAsync,
    deleteMyGameAsync,
    initializeStore,
  };
});
