import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { useAdminStore } from '@/stores/adminStore';

vi.mock('axios');
vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));

const cells = Array.from({ length: 81 }, (_, index) => ({ id: index + 1, value: (index % 9) + 1 }));

const methods = [
  {
    name: 'createGameAsync',
    invoke: (port, forced) => port.createGameAsync(3, forced),
    method: 'POST',
    path: 'api/v1/games',
    payload: { difficultyLevel: 3 },
  },
  {
    name: 'getMyGameAsync',
    invoke: (port, forced) => port.getMyGameAsync(23, forced),
    method: 'POST',
    path: 'api/v1/games/23/getMyGame',
    payload: {},
  },
  {
    name: 'getMyGamesAsync',
    invoke: (port, forced) => port.getMyGamesAsync(forced),
    method: 'POST',
    path: 'api/v1/games/getMyGames',
    payload: {},
  },
  {
    name: 'updateMyGameAsync',
    invoke: (port, forced) => port.updateMyGameAsync({ id: 23, sudokuCells: cells }, forced),
    method: 'PUT',
    path: 'api/v1/games/23/updateMyGame',
    payload: { sudokuCells: cells },
  },
  {
    name: 'deleteMyGameAsync',
    invoke: (port, forced) => port.deleteMyGameAsync(23, forced),
    method: 'DELETE',
    path: 'api/v1/games/23/deleteMyGame',
    payload: {},
  },
  {
    name: 'checkGameAsync',
    invoke: (port, forced) => port.checkGameAsync({ id: 23, sudokuCells: cells }, forced),
    method: 'PUT',
    path: 'api/v1/games/23/check',
    payload: { sudokuCells: cells },
  },
];

describe('GamesPort', () => {
  let GamesPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('VITE_APP_LICENSE', 'request-license');
    vi.stubEnv('VITE_APP_ID', '42');
    vi.stubEnv('NODE_ENV', 'production');
    vi.mocked(useAdminStore).mockReturnValue({
      getToken: vi.fn(() => 'token'),
      getUser: vi.fn(() => ({ id: 7 })),
    });
    vi.resetModules();
    const portModule = await import('@/ports/gamesPort');
    GamesPort = portModule.GamesPort;
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe.each(methods)('$name', ({ invoke, method, path, payload }) => {
    it('sends the authenticated request and returns the axios response', async () => {
      const response = { data: { id: 23 } };
      vi.mocked(axios).mockResolvedValue(response);

      await expect(invoke(GamesPort)).resolves.toBe(response);
      expect(axios).toHaveBeenCalledOnce();
      expect(axios).toHaveBeenCalledWith({
        method,
        url: `https://api.example.test/${path}`,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: 'Bearer token',
        },
        data: {
          license: 'request-license',
          requestorId: 7,
          appId: '42',
          paginator: {},
          payload,
        },
      });
    });

    it('returns the requested test error without making a request', async () => {
      await expect(invoke(GamesPort, true)).resolves.toEqual(
        new Error('testErrorHandling is true, testing error handling...'),
      );
      expect(useAdminStore).not.toHaveBeenCalled();
      expect(axios).not.toHaveBeenCalled();
    });

    it.each([
      ['development', true],
      ['production', false],
    ])('returns request errors in %s mode', async (environment, shouldLog) => {
      vi.stubEnv('NODE_ENV', environment);
      const error = new Error('Request failed');
      vi.mocked(axios).mockRejectedValue(error);
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      await expect(invoke(GamesPort)).resolves.toBe(error);
      expect(axios).toHaveBeenCalledOnce();
      expect(consoleError.mock.calls).toEqual(shouldLog ? [['error: ', error]] : []);
    });
  });

  it.each([
    {
      description: 'a nonnumeric difficulty',
      invoke: (port) => port.createGameAsync('invalid'),
      message: 'difficultyLevel must be a number',
    },
    {
      description: 'a nonnumeric game id',
      invoke: (port) => port.getMyGameAsync('invalid'),
      message: 'gameId must be a number',
    },
    {
      description: 'missing update data',
      invoke: (port) => port.updateMyGameAsync(null),
      message: 'No data provided for updateMyGameAsync',
    },
    {
      description: 'too few cells',
      invoke: (port) => port.updateMyGameAsync({ id: 23, sudokuCells: cells.slice(0, 80) }),
      message: 'Invalid number of sudoku cells provided for updateMyGameAsync',
    },
    {
      description: 'too many cells',
      invoke: (port) => port.updateMyGameAsync({ id: 23, sudokuCells: [...cells, { id: 82 }] }),
      message: 'Invalid number of sudoku cells provided for updateMyGameAsync',
    },
    {
      description: 'a missing delete id',
      invoke: (port) => port.deleteMyGameAsync(null),
      message: 'No gameId provided for deleteMyGameAsync',
    },
    {
      description: 'missing check data',
      invoke: (port) => port.checkGameAsync(null),
      message: 'No data provided for checkGameAsync',
    },
    {
      description: 'an incomplete check board',
      invoke: (port) => port.checkGameAsync({ id: 23, sudokuCells: cells.slice(0, 80) }),
      message: 'Invalid number of sudoku cells provided for checkGameAsync',
    },
  ])('returns a validation error for $description', async ({ invoke, message }) => {
    await expect(invoke(GamesPort)).resolves.toEqual(new Error(message));
    expect(useAdminStore).not.toHaveBeenCalled();
    expect(axios).not.toHaveBeenCalled();
  });
});
