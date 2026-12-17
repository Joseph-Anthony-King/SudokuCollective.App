import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SolutionsPort } from '@/ports/solutionsPort';
import { StaticServiceMethods } from '@/services/common';
import { SolutionsService } from '@/services/solutionsService';

vi.mock('@/ports/solutionsPort', () => ({
  SolutionsPort: { postSolveAsync: vi.fn(), getGenerateAsync: vi.fn() },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));

const rows = [
  [1, 2, 3, 4, 5, 6, 7, 8, 9],
  [4, 5, 6, 7, 8, 9, 1, 2, 3],
  [7, 8, 9, 1, 2, 3, 4, 5, 6],
  [2, 3, 4, 5, 6, 7, 8, 9, 1],
  [5, 6, 7, 8, 9, 1, 2, 3, 4],
  [8, 9, 1, 2, 3, 4, 5, 6, 7],
  [3, 4, 5, 6, 7, 8, 9, 1, 2],
  [6, 7, 8, 9, 1, 2, 3, 4, 5],
  [9, 1, 2, 3, 4, 5, 6, 7, 8],
];

describe('SolutionsService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('solveAsync', () => {
    it('sends the matrix as named rows and returns the solution as strings', async () => {
      vi.mocked(SolutionsPort.postSolveAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Solved', payload: [{ rows }] },
      });
      const matrix = rows.map((row) => row.map((value) => (value === 1 ? '' : value.toString())));

      const result = await SolutionsService.solveAsync(matrix);

      expect(SolutionsPort.postSolveAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          firstRow: [0, 2, 3, 4, 5, 6, 7, 8, 9],
          ninthRow: [9, 0, 2, 3, 4, 5, 6, 7, 8],
        }),
      );
      expect(result.isSuccess).toBe(true);
      expect(result.message).toBe('Solved');
      expect(result.solution[0]).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    });

    it.each([
      ['not an array', 'abc'],
      ['fewer than 9 rows', rows.slice(0, 8)],
      [
        'a row with fewer than 9 cells',
        rows.map((row, index) => (index === 0 ? row.slice(0, 8) : row)),
      ],
    ])('rejects a matrix that is %s without calling the port', async (_, matrix) => {
      await expect(SolutionsService.solveAsync(matrix)).resolves.toEqual({
        isSuccess: false,
        message: 'Matrix must be a 9x9 array',
      });
      expect(SolutionsPort.postSolveAsync).not.toHaveBeenCalled();
    });

    it('extracts and processes a returned HTTP error response', async () => {
      const response = { status: 500, data: { isSuccess: false, message: 'Solver failed' } };
      vi.mocked(SolutionsPort.postSolveAsync).mockResolvedValue({ response });

      await expect(SolutionsService.solveAsync(rows)).resolves.toEqual({
        isSuccess: false,
        message: 'Solver failed',
      });
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });
  });

  describe('generateAsync', () => {
    it('returns a generated solution as strings', async () => {
      vi.mocked(SolutionsPort.getGenerateAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Generated', payload: [{ rows }] },
      });

      const result = await SolutionsService.generateAsync();

      expect(result.isSuccess).toBe(true);
      expect(result.solution[8]).toEqual(['9', '1', '2', '3', '4', '5', '6', '7', '8']);
    });

    it('reports a port error without processing it as an HTTP failure', async () => {
      vi.stubEnv('NODE_ENV', 'development');
      const error = new Error('Generator unavailable');
      vi.mocked(SolutionsPort.getGenerateAsync).mockResolvedValue(error);
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      await expect(SolutionsService.generateAsync()).resolves.toEqual({
        isSuccess: false,
        message: 'Generator unavailable',
      });
      expect(consoleError).toHaveBeenCalledWith('error: ', error);
      expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
    });
  });
});
