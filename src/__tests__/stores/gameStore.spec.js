import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { GamesService } from '@/services/gamesService';
import { Game } from '@/models/domain/game';
import { useGameStore } from '@/stores/gameStore';

vi.mock('@/services/gamesService', () => ({
  GamesService: {
    createGameAsync: vi.fn(),
    getMyGameAsync: vi.fn(),
    getMyGamesAsync: vi.fn(),
    updateMyGameAsync: vi.fn(),
    checkGameAsync: vi.fn(),
    deleteMyGameAsync: vi.fn(),
  },
}));

describe('gameStore', () => {
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = useGameStore();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('starts with no game and an empty game list', () => {
    expect(store.getGame).toBeNull();
    expect(store.getGames).toEqual([]);
  });

  it('stores the active game when a game is created', async () => {
    const game = { id: 1 };
    vi.mocked(GamesService.createGameAsync).mockResolvedValue({ isSuccess: true, game });

    const result = await store.createGameAsync(2);

    expect(GamesService.createGameAsync).toHaveBeenCalledWith(2);
    expect(result.isSuccess).toBe(true);
    expect(store.getGame).toBe(game);
  });

  it('keeps the current game when creating a game fails', async () => {
    const game = { id: 1 };
    store.game = game;
    vi.mocked(GamesService.createGameAsync).mockResolvedValue({
      isSuccess: false,
      message: 'Failed',
    });

    const result = await store.createGameAsync(2);

    expect(result.message).toBe('Failed');
    expect(store.getGame).toBe(game);
  });

  it('stores the game list when it is fetched', async () => {
    const games = [{ id: 1 }, { id: 2 }];
    vi.mocked(GamesService.getMyGamesAsync).mockResolvedValue({ isSuccess: true, games });

    await store.getMyGamesAsync();

    expect(store.getGames).toBe(games);
  });

  it('stores the requested game when it is fetched', async () => {
    const game = { id: 4 };
    vi.mocked(GamesService.getMyGameAsync).mockResolvedValue({ isSuccess: true, game });

    await store.getMyGameAsync(4);

    expect(GamesService.getMyGameAsync).toHaveBeenCalledWith(4);
    expect(store.getGame).toBe(game);
  });

  it('replaces the game and its list entry after an update', async () => {
    store.games = [
      { id: 1, score: 0 },
      { id: 2, score: 0 },
    ];
    store.game = store.games[0];
    const updated = { id: 1, score: 10 };
    vi.mocked(GamesService.updateMyGameAsync).mockResolvedValue({ isSuccess: true, game: updated });

    await store.updateMyGameAsync({ gameId: 1, score: 10 });

    expect(store.getGame).toBe(updated);
    expect(store.getGames[0]).toBe(updated);
    expect(store.getGames[1].id).toBe(2);
  });

  it('returns the check result without changing stored games', async () => {
    store.games = [{ id: 1 }];
    vi.mocked(GamesService.checkGameAsync).mockResolvedValue({ isSuccess: true, message: 'ok' });

    const result = await store.checkGameAsync({ gameId: 1 });

    expect(result.message).toBe('ok');
    expect(store.getGames).toEqual([{ id: 1 }]);
  });

  it('removes a deleted game from the list and clears it when it is the active game', async () => {
    store.games = [{ id: 1 }, { id: 2 }];
    store.game = store.games[0];
    vi.mocked(GamesService.deleteMyGameAsync).mockResolvedValue({ isSuccess: true });

    await store.deleteMyGameAsync(1);

    expect(store.getGame).toBeNull();
    expect(store.getGames).toEqual([{ id: 2 }]);
  });

  it('keeps the active game when a different game is deleted', async () => {
    const active = { id: 2 };
    store.games = [{ id: 1 }, active];
    store.game = active;
    vi.mocked(GamesService.deleteMyGameAsync).mockResolvedValue({ isSuccess: true });

    await store.deleteMyGameAsync(1);

    expect(store.getGame).toBe(active);
    expect(store.getGames).toEqual([active]);
  });

  it('keeps state when a delete fails', async () => {
    const active = { id: 1 };
    store.games = [active];
    store.game = active;
    vi.mocked(GamesService.deleteMyGameAsync).mockResolvedValue({ isSuccess: false });

    await store.deleteMyGameAsync(1);

    expect(store.getGame).toBe(active);
    expect(store.getGames).toEqual([active]);
  });

  it('accepts null or a Game when setting the game', () => {
    const game = new Game(3);
    store.setGame(game);
    expect(store.getGame).toEqual(game);

    store.setGame(null);
    expect(store.getGame).toBeNull();
  });

  it('rejects a value that is not null or a Game when setting the game', () => {
    store.setGame(new Game(3));

    expect(() => store.setGame({ id: 3 })).toThrow('Game must be null or an instance of Game');
    expect(() => store.setGame('game')).toThrow('Game must be null or an instance of Game');
    expect(store.getGame.id).toBe(3);
  });

  it('accepts null or an array when setting the games', () => {
    const games = [new Game(1)];
    store.setGames(games);
    expect(store.getGames).toEqual(games);

    store.setGames(null);
    expect(store.getGames).toBeNull();
  });

  it('rejects a value that is not null or an array when setting the games', () => {
    store.setGames([new Game(1)]);

    expect(() => store.setGames({ id: 1 })).toThrow('Games must be null or an array');
    expect(() => store.setGames('games')).toThrow('Games must be null or an array');
    expect(store.getGames).toHaveLength(1);
  });

  it('clears the game and game list when the store is initialized', () => {
    store.game = { id: 1 };
    store.games = [{ id: 1 }];

    store.initializeStore();

    expect(store.getGame).toBeNull();
    expect(store.getGames).toEqual([]);
  });
});
