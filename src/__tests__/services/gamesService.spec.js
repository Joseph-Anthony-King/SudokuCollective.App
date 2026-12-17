import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GamesPort } from '@/ports/gamesPort';
import { StaticServiceMethods } from '@/services/common';
import { GamesService } from '@/services/gamesService';
import { JobsService } from '@/services/jobsService';

vi.mock('@/ports/gamesPort', () => ({
  GamesPort: {
    createGameAsync: vi.fn(),
    getMyGameAsync: vi.fn(),
    getMyGamesAsync: vi.fn(),
    updateMyGameAsync: vi.fn(),
    checkGameAsync: vi.fn(),
    deleteMyGameAsync: vi.fn(),
  },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));
vi.mock('@/services/jobsService', () => ({
  JobsService: { waitForJobAsync: vi.fn() },
}));

const gamePayload = {
  id: 11,
  userId: 7,
  sudokuMatrixId: 2,
  sudokuSolutionId: 3,
  appId: 1,
  continueGame: true,
  score: 40,
  keepScore: true,
  dateCreated: '2024-01-01',
  dateUpdated: '2024-01-02',
};

describe('GamesService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('createGameAsync', () => {
    it('maps the game returned by a synchronous create', async () => {
      vi.mocked(GamesPort.createGameAsync).mockResolvedValue({
        status: 201,
        data: { isSuccess: true, message: 'Created', payload: [gamePayload] },
      });

      const result = await GamesService.createGameAsync(2);

      expect(GamesPort.createGameAsync).toHaveBeenCalledWith(2);
      expect(JobsService.waitForJobAsync).not.toHaveBeenCalled();
      expect(result.isSuccess).toBe(true);
      expect(result.game.id).toBe(11);
      expect(result.game.score).toBe(40);
    });

    it('waits for the job when the create is accepted asynchronously', async () => {
      vi.mocked(GamesPort.createGameAsync).mockResolvedValue({
        status: 202,
        data: { isSuccess: true, message: 'Accepted', payload: [{ jobId: 'job-9' }] },
      });
      vi.mocked(JobsService.waitForJobAsync).mockResolvedValue({
        isSuccess: true,
        message: 'Job complete',
        payload: [gamePayload],
      });

      const result = await GamesService.createGameAsync(2);

      expect(JobsService.waitForJobAsync).toHaveBeenCalledWith('job-9');
      expect(result.isSuccess).toBe(true);
      expect(result.message).toBe('Job complete');
      expect(result.game.id).toBe(11);
    });

    it('reports a failed job without a game', async () => {
      vi.mocked(GamesPort.createGameAsync).mockResolvedValue({
        status: 202,
        data: { isSuccess: true, message: 'Accepted', payload: [{ jobId: 'job-9' }] },
      });
      vi.mocked(JobsService.waitForJobAsync).mockResolvedValue({
        isSuccess: false,
        message: 'Job failed',
      });

      const result = await GamesService.createGameAsync(2);

      expect(result).toEqual({ isSuccess: false, message: 'Job failed' });
    });

    it('rejects a non-numeric difficulty level without calling the port', async () => {
      const result = await GamesService.createGameAsync('2');

      expect(GamesPort.createGameAsync).not.toHaveBeenCalled();
      expect(result).toEqual({ isSuccess: false, message: 'Difficulty level must be a number' });
    });

    it('extracts and processes a returned HTTP error response', async () => {
      const response = { status: 401, data: { isSuccess: false, message: 'Sign in required' } };
      vi.mocked(GamesPort.createGameAsync).mockResolvedValue({ response });

      await expect(GamesService.createGameAsync(2)).resolves.toEqual({
        isSuccess: false,
        message: 'Sign in required',
      });
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });
  });

  describe('getMyGameAsync', () => {
    it('maps the requested game', async () => {
      vi.mocked(GamesPort.getMyGameAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Found', payload: [gamePayload] },
      });

      const result = await GamesService.getMyGameAsync(11);

      expect(GamesPort.getMyGameAsync).toHaveBeenCalledWith(11);
      expect(result.game.userId).toBe(7);
    });

    it('rejects a non-numeric game id without calling the port', async () => {
      const result = await GamesService.getMyGameAsync('11');

      expect(GamesPort.getMyGameAsync).not.toHaveBeenCalled();
      expect(result).toEqual({ isSuccess: false, message: 'Game ID must be a number' });
    });
  });

  describe('getMyGamesAsync', () => {
    it('maps every game in the payload', async () => {
      vi.mocked(GamesPort.getMyGamesAsync).mockResolvedValue({
        data: {
          isSuccess: true,
          message: 'Found',
          payload: [gamePayload, { ...gamePayload, id: 12 }],
        },
      });

      const result = await GamesService.getMyGamesAsync();

      expect(result.isSuccess).toBe(true);
      expect(result.games.map((game) => game.id)).toEqual([11, 12]);
    });

    it('reports a rejected request', async () => {
      vi.mocked(GamesPort.getMyGamesAsync).mockRejectedValue(new Error('Offline'));

      await expect(GamesService.getMyGamesAsync()).resolves.toEqual({
        isSuccess: false,
        message: 'Offline',
      });
    });

    it('treats the API no-games response as an empty list', async () => {
      const message = 'Status Code 404: Games were not found.';
      vi.mocked(GamesPort.getMyGamesAsync).mockResolvedValue({
        response: { status: 404, data: { isSuccess: false, message } },
      });

      await expect(GamesService.getMyGamesAsync()).resolves.toEqual({
        isSuccess: true,
        message,
        games: [],
      });
      expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
    });

    it('preserves other 404 errors instead of treating them as empty lists', async () => {
      const response = {
        status: 404,
        data: { isSuccess: false, message: 'Status Code 404: Request is invalid.' },
      };
      vi.mocked(GamesPort.getMyGamesAsync).mockResolvedValue({ response });

      await expect(GamesService.getMyGamesAsync()).resolves.toEqual(response.data);
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });
  });

  describe('updateMyGameAsync', () => {
    it('maps the updated game', async () => {
      vi.mocked(GamesPort.updateMyGameAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Saved', payload: [{ ...gamePayload, score: 55 }] },
      });

      const result = await GamesService.updateMyGameAsync({ gameId: 11, score: 55 });

      expect(GamesPort.updateMyGameAsync).toHaveBeenCalledWith({ gameId: 11, score: 55 });
      expect(result.game.score).toBe(55);
    });

    it('rejects missing data without calling the port', async () => {
      const result = await GamesService.updateMyGameAsync(undefined);

      expect(GamesPort.updateMyGameAsync).not.toHaveBeenCalled();
      expect(result).toEqual({ isSuccess: false, message: 'Data is required' });
    });

    it('rejects a non-numeric game id without calling the port', async () => {
      const result = await GamesService.updateMyGameAsync({ gameId: '11', score: 55 });

      expect(GamesPort.updateMyGameAsync).not.toHaveBeenCalled();
      expect(result).toEqual({ isSuccess: false, message: 'Game ID must be a number' });
    });
  });

  describe('checkGameAsync', () => {
    it('returns the outcome of the check', async () => {
      vi.mocked(GamesPort.checkGameAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Checked' },
      });

      const request = { gameId: 11, sudokuCells: [{ id: 1, displayedValue: 3 }] };
      await expect(GamesService.checkGameAsync(request)).resolves.toEqual({
        isSuccess: true,
        message: 'Checked',
      });
      expect(GamesPort.checkGameAsync).toHaveBeenCalledWith(request);
    });

    it('rejects missing data without calling the port', async () => {
      await expect(GamesService.checkGameAsync(null)).resolves.toEqual({
        isSuccess: false,
        message: 'Data is required',
      });
      expect(GamesPort.checkGameAsync).not.toHaveBeenCalled();
    });

    it('rejects a non-numeric game id without calling the port', async () => {
      await expect(GamesService.checkGameAsync({ gameId: '11' })).resolves.toEqual({
        isSuccess: false,
        message: 'Game ID must be a number',
      });
      expect(GamesPort.checkGameAsync).not.toHaveBeenCalled();
    });
  });

  describe('deleteMyGameAsync', () => {
    it('returns the outcome of the delete', async () => {
      vi.mocked(GamesPort.deleteMyGameAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Deleted' },
      });

      await expect(GamesService.deleteMyGameAsync(11)).resolves.toEqual({
        isSuccess: true,
        message: 'Deleted',
      });
      expect(GamesPort.deleteMyGameAsync).toHaveBeenCalledWith(11);
    });

    it('reports a port error without processing it as an HTTP failure', async () => {
      vi.mocked(GamesPort.deleteMyGameAsync).mockResolvedValue(new Error('Gone'));

      await expect(GamesService.deleteMyGameAsync(11)).resolves.toEqual({
        isSuccess: false,
        message: 'Gone',
      });
      expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
    });

    it('rejects a non-numeric game id without calling the port', async () => {
      await expect(GamesService.deleteMyGameAsync('11')).resolves.toEqual({
        isSuccess: false,
        message: 'Game ID must be a number',
      });
      expect(GamesPort.deleteMyGameAsync).not.toHaveBeenCalled();
    });
  });
});
